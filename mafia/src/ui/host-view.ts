import { fileWall } from './diamond-view';
import { seekAnimations } from '../clock';
import type { LocalHost } from '../sync/local';
import { makePlan } from '../game/casebook';
import { caseBrief, mountDesk } from './case-desk';
import { tabIdentity } from '../sync/identity';
import { guardHome } from './home';
import { makeOmenFlicker } from './omen-flicker';
import { botSeats } from '../game/bots';
import QRCode from 'qrcode';
import { shareRoot } from '../../../shared/app-shell.js';
import { canOfferReward, rewardButtonLabel, showRewarded } from '../../../shared/ads/rewarded.js';
import { afterSoloResult, beforeSoloStart, initBreakAds } from '../../../shared/ads/breaks.js';
import { backdropHtml } from './scene';
import { END_GAME_CONFIRM } from '../sync/end-game';
import { MansionAudio } from '../audio/mansion';
import { MIN_PLAYERS, SEAT_COUNT, readyTally, startBlockReason, talkSpeedOf, TALK_SPEEDS, tensionOf, validateSeatName, type ConfigPatch, SAVED_MORNING_TEXT, nightHadShot } from '../game/engine';
import { roleName } from '../game/roles';
import { connectPlayer } from '../sync';
import { mountPlayer } from './player-view';
import { seatIcon } from './icons';
import type { GameState, PublicState } from '../game/types';
import type { HostHandle, PlayerHandle } from '../sync/types';
import { ManualSession, manualButtonHtml, manualDialogHtml, openManual, syncManualDialog } from './manual';
import { narrationHtml, nightCastHtml, settingsHtml, stageFrame, survivorHtml, voteCastHtml, voteHtml } from './markup';
import { announceOnce } from './narrate';
import { lineSec, VOICE_LEAD_MS, captionHasVoice, clockLine, isFocusLine, lobbyBlockLine, planVoice, voiceSnap, type VoiceSnap } from '../voice/cues';
import { VoicePlayer } from '../voice/player';
import { cycleRain, mountRain, rainLabel } from './rain';
import { cycleGfx, gfxLabel } from '../gfx';
import { runMosaic } from './scene';
import { esc } from './text';
import { patchHtml } from './patch';
import { newVersionBarHtml, reloadFresh, watchNewVersion } from './version-check';
import { CUT_MS, CUT_RELOAD_AT_MS, DayAmbience, ambienceHtml, cutsceneHtml, dawnSound, judgedSound, type CutExtra, type CutKind } from './cinema';
import { ghostTurn, pleaTalking, trialBpm, trialHtml } from './trial-view';
import { CLASSIC, DAWN_LAND_MS, digOn, eventsOn, JUDGED_AT_MS, MANOR, ordersOn, trialOn } from '../game/trial';
import { withGun } from './gun-icon';

const VOLUME_KEY = 'mafia-volume';
const MODE_KEY = 'mafia-host-mode';

/** 방장이 고르는 방법. tv: 교실 TV로 진행, player: 학생과 똑같이 참가, master: 모두의 직업을 보는 참관. */
export type HostMode = 'tv' | 'player' | 'master';

function savedMode(): HostMode {
  try {
    const mode = sessionStorage.getItem(MODE_KEY);
    if (mode === 'player' || mode === 'master' || mode === 'tv') return mode;
  } catch {
    /* 사생활 보호 모드 */
  }
  return 'tv';
}
const MUTE_KEY = 'mafia-muted';
const VOICE_KEY = 'mafia-voice';

function roomUrl(code: string): string {
  // 스토어 앱 안의 주소(localhost)는 다른 기기에서 열 수 없어, 앱에서는 공개 사이트 주소로 초대한다.
  const url = new URL(shareRoot(import.meta.env.BASE_URL, location.origin));
  url.searchParams.set('room', code);
  if (new URLSearchParams(location.search).get('local') === '1') url.searchParams.set('local', '1');
  url.hash = '#play';
  return url.toString();
}

export function mountHost(el: HTMLElement, host: HostHandle, home: () => void, solo?: { host: LocalHost; player: PlayerHandle; token: string }): () => void {
  const audio = new MansionAudio();
  // 낮 토론 중 TV에서 바람·창문·접시 소리와 흔들림.
  const tvAmbience = new DayAmbience(audio, () => document.documentElement, () => muted);
  let mode: HostMode = solo ? 'player' : savedMode();
  /** 그리는 자리. 참가 모드에서는 방장 메뉴 안쪽이다. */
  let view: HTMLElement = el;
  let playerSlot: HTMLElement | null = null;
  let stopPlayer: (() => void) | null = null;
  let sheetOpen = false;
  let masterOpen = true;
  let leaving = false;
  function endAndReturn() {
    if (leaving) return;
    leaving = true;
    void host.endGame().finally(home);
  }
  const leavePrompt = solo ? '혼자 하기를 끝낼까요? 진행 중인 판은 저장되지 않아요.' : END_GAME_CONFIRM;
  const offHome = guardHome(el, () => host.getState() ? leavePrompt : null, endAndReturn);
  let lastPhase = '';
  let volume = Number(localStorage.getItem(VOLUME_KEY) ?? '70');
  if (!Number.isFinite(volume)) volume = 70;
  let muted = localStorage.getItem(MUTE_KEY) === '1';
  // 안내 음성은 TV·폰 모두 기본으로 켠다(끈 사람만 꺼진 채로 기억).
  let voiceOn = localStorage.getItem(VOICE_KEY) !== '0';
  audio.setVolume(volume / 100);
  audio.setMuted(muted);
  const voice = new VoicePlayer((on) => audio.setDuck(on), audio);
  voice.setEnabled(voiceOn);
  voice.setMuted(muted);
  voice.setVolume(volume / 100);
  let voicePrev: VoiceSnap | null = null;
  let clockLeft: number | null = null;
  let qrCode = '';
  let qrImage = '';
  let notice = '';
  let lastScene = '';
  let lastRoulette = '';
  let lastTrial = '';
  let voiceStep = '';
  let voicePhase = '';
  let lastTrialState: PublicState['trial'] = null;
  let lastBlackout = false;
  let lastShotAt = 0;
  let lastTvDay = 0;
  let lastRevengeOpen = false;
  let tvShotFor = '';
  let lastTvPhase = '';
  /** TV에 크게 띄우는 결과 팝업(투표 결과·밤사이 일). 8초 뒤 또는 누르면 닫힌다. */
  let tvNotice: { kind: 'vote' | 'dawn'; title: string; big: string; counts: Array<{ seat: number; count: number }>; until: number } | null = null;
  let tvNoticeTimer = 0;
  /** TV 죽음 컷신. 결과 팝업 위에 먼저 뜨고, 닫히면 결과 팝업이 보인다. */
  let tvCut: { kind: CutKind; pick: number; line: string; until: number; extra: CutExtra } | null = null;
  /** 직전 공개 상태. 아침 장면의 얼굴들과 재판의 마디를 견줄 때 쓴다. */
  let tvPrev: PublicState | null = null;
  let tvTalking = false;
  let tvCutTimer = 0;
  let lastShown = 0;
  let tvPrevPhase = '';
  let newVersion = false;
  let lastAlive = 0;
  let lastBackdrop = '';
  let lastNarration = '';
  const nameDrafts = new Map<number, string>();
  const manual = new ManualSession();
  const rematchLabel = solo ? '메뉴로' : '다시 하기';
  const rematchButton = `<button type="button" class="primary quick-rematch" data-act="rematch">${solo?'':'↻ '}${rematchLabel}</button>`;

  audio.onFlash = () => {
    el.querySelector('[data-flash]')?.classList.add('is-on');
    window.setTimeout(() => el.querySelector('[data-flash]')?.classList.remove('is-on'), 180);
  };

  // 방장이 참가하는 폰의 대사창 아래 속도 버튼.
  const onTalkSpeed = (event: Event) => host.setConfig({ talkSpeed: Number((event as CustomEvent<number>).detail) });
  el.addEventListener('mafia-talk-speed', onTalkSpeed);
  // 방장이 참가하는 폰: 내 화면의 메뉴에서 방장 메뉴를 연다.
  const onHostMenu = () => {
    sheetOpen = true;
    draw();
  };
  el.addEventListener('mafia-host-menu', onHostMenu);
  const onHostStart = () => {
    const playing = host.getState();
    if (playing && startBlockReason(playing)) {
      // 막힌 까닭은 방장 메뉴에 적혀 있다.
      sheetOpen = true;
      draw();
      return;
    }
    host.start();
  };
  el.addEventListener('mafia-host-start', onHostStart);
  const rematch = () => {
    // 방장도 함께 하는 판에서는 설정 창을 띄우지 않고 대기실로 돌아가 친구들부터 보이게 한다.
    sheetOpen = false;
    notice = '';
    nameDrafts.clear();
    audio.cancelCut();
    tvCut = tvNotice = null;
    window.clearTimeout(tvCutTimer);
    window.clearTimeout(tvNoticeTimer);
    host.rematch(solo?.token ?? (mode === 'player' ? tabIdentity().token : undefined));
  };
  const onHostRematch = () => {
    if (host.getState()?.public.phase === 'ended') rematch();
  };
  el.addEventListener('mafia-host-rematch', onHostRematch);
  const onClick = (event: Event) => {
    if (playerSlot?.contains(event.target as Node)) return;
    if (mode !== 'player') {
      audio.unlock();
      voice.unlock();
    }
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act], [data-release], [data-name-commit]');
    if (!target) return;
    const act = target.dataset.act;
    if (act === 'reload-new') {
      reloadFresh();
      return;
    }
    if (act === 'cut-close') {
      audio.cancelCut();
      tvCut = null;
      window.clearTimeout(tvCutTimer);
      draw();
      return;
    }
    if (act === 'tv-notice-close') {
      tvNotice = null;
      draw();
      return;
    }
    if (act === 'create-room') {
      const picked = target.dataset.mode;
      mode = picked === 'player' || picked === 'master' ? picked : 'tv';
      try {
        sessionStorage.setItem(MODE_KEY, mode);
      } catch {
        /* 사생활 보호 모드 */
      }
      void host.createRoom();
      return;
    }
    if (act === 'host-sheet') {
      sheetOpen = !sheetOpen;
      draw();
      return;
    }
    if (act === 'master-toggle') {
      masterOpen = !masterOpen;
      draw();
      return;
    }
    if (act === 'add-bot') host.addBot();
    if (act === 'clear-bots') host.clearBots();
    if (act === 'talk-speed') host.setConfig({ talkSpeed: Number(target.dataset.speed) });
    if (act === 'cfg-diff') host.setConfig({ difficulty: target.dataset.v as 'easy' | 'normal' | 'hard' });
    if (act === 'cfg-lawyer') host.setConfig({ lawyer: (host.getState()?.public.config.lawyer ?? 0) > 0 ? 0 : 1 });
    if (act === 'cfg-detective') host.setConfig({ detective: (host.getState()?.public.config.detective ?? 0) > 0 ? 0 : 1 });
    if (act === 'cfg-avenger') host.setConfig({ avenger: (host.getState()?.public.config.avenger ?? 0) > 0 ? 0 : 1 });
    if (act === 'cfg-lovers') host.setConfig({ lovers: host.getState()?.public.config.lovers !== true });
    if (act === 'cfg-file') host.setConfig({caseFile:target.dataset.v==='1'});
    if (act === 'cfg-sight') host.setConfig({ sight: host.getState()?.public.config.sight !== true });
    if (act === 'cfg-mode') host.setConfig(target.dataset.v === 'manor' ? MANOR : CLASSIC);
    if (act === 'cfg-orders') host.setConfig({ orders: !ordersOn(host.getState()!.public.config) });
    if (act === 'cfg-events') host.setConfig({ events: !eventsOn(host.getState()!.public.config) });
    if (act === 'cfg-dig') host.setConfig({ dig: !digOn(host.getState()!.public.config) });
    if (act === 'cfg-trial') host.setConfig({ trial: host.getState()?.public.config.trial !== true });
    if (act === 'cfg-slips') host.setConfig({ slips: host.getState()?.public.config.slips !== true });
    if (act === 'start') {
      const playing = host.getState();
      const blocked = playing ? lobbyBlockLine(startBlockReason(playing)) : null;
      if (blocked) {
        if (mode !== 'player' && isFocusLine(blocked)) voice.say(blocked);
        return;
      }
      host.start();
    }
    if (act === 'skip') host.skip();
    if (act === 'end-game') {
      if (typeof window.confirm === 'function' && !window.confirm(leavePrompt)) return;
      // 방장이 나가면 방을 없애고(폭파) 처음 화면으로 돌아간다.
      endAndReturn();
      return;
    }
    if (act === 'cfg-step') {
      const input = el.querySelector<HTMLInputElement>(`[data-cfg="${target.dataset.k}"]`);
      if (!input) return;
      const next = Number(input.value) + Number(target.dataset.d);
      input.value = String(Math.min(Number(input.max), Math.max(Number(input.min), next)));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (act === 'recommend') host.applyRecommendation();
    if (act === 'reward-again' && solo && host.getState()?.public.phase === 'ended') {
      void showRewarded().then((result) => {
        if (!result.rewarded) return;
        host.rematch(solo.token);
      });
      return;
    }
    if (act === 'rematch' && host.getState()?.public.phase === 'ended') {
      rematch();
      return;
    }
    if (act === 'manual') {
      event.stopPropagation();
      manual.requestOpen();
      openManual(el);
      return;
    }
    if (act === 'manual-close') {
      event.stopPropagation();
      manual.requestClose();
      syncManualDialog(el, manual);
      return;
    }
    if (target.dataset.nameCommit != null) {
      applyHostName(Number(target.dataset.nameCommit));
      return;
    }
    if (act === 'mute') {
      muted = !muted;
      audio.setMuted(muted);
      voice.setMuted(muted);
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      draw();
    }
    if (act === 'voice') {
      voiceOn = !voiceOn;
      voice.setEnabled(voiceOn);
      try {
        localStorage.setItem(VOICE_KEY, voiceOn ? '1' : '0');
      } catch {
        /* 사생활 보호 모드 */
      }
      draw();
    }
    if (act === 'rain') {
      cycleRain();
      draw();
    }
    if (act === 'gfx') {
      cycleGfx();
      draw();
    }
    if (target.dataset.release != null) host.release(Number(target.dataset.release));
  };
  const onInput = (event: Event) => {
    if (playerSlot?.contains(event.target as Node)) return;
    const input = event.target as HTMLInputElement;
    if (input.dataset.nameSeat != null) {
      nameDrafts.set(Number(input.dataset.nameSeat), input.value);
      return;
    }
    if (input.dataset.volume != null) {
      volume = Number(input.value);
      audio.setVolume(volume / 100);
      voice.setVolume(volume / 100);
      localStorage.setItem(VOLUME_KEY, String(volume));
      return;
    }
    const key = input.dataset.cfg;
    if (!key) return;
    const value = Number(input.value);
    const patch: ConfigPatch = {};
    if (key === 'mafia') patch.mafia = value;
    if (key === 'police') patch.police = value;
    if (key === 'doctor') patch.doctor = value;
    if (key === 'day') patch.daySeconds = value;
    if (key === 'night') patch.nightStepSeconds = value;
    if (key === 'vote') patch.voteSeconds = value;
    host.setConfig(patch);
  };

  const onKey = (event: KeyboardEvent) => {
    if (playerSlot?.contains(event.target as Node)) return;
    if (event.key === 'Escape' && manual.open) {
      manual.escape();
      syncManualDialog(el, manual);
      return;
    }
    const input = event.target as HTMLInputElement;
    if (event.key !== 'Enter' || input.dataset.nameSeat == null) return;
    event.preventDefault();
    applyHostName(Number(input.dataset.nameSeat));
  };
  el.addEventListener('click', onClick);
  el.addEventListener('input', onInput);
  el.addEventListener('keydown', onKey);
  el.addEventListener('submit', preventSubmit);
  if (solo) {
    initBreakAds();
    // 혼자 하기에서 새 사건을 시작하기 전에 하루 무료 판수를 확인한다.
    const soloHost = solo.host;
    const startMystery = soloHost.startMystery.bind(soloHost);
    const startDiamond = soloHost.startDiamond.bind(soloHost);
    soloHost.startMystery = (plan) => {
      void beforeSoloStart({ solo: true }).then((ok) => { if (ok) startMystery(plan); });
    };
    soloHost.startDiamond = () => {
      void beforeSoloStart({ solo: true }).then((ok) => { if (ok) startDiamond(); });
    };
    // 결말의 다시 하기·다음 사건과 대기실 시작은 내부에서 직접 시작한다.
    // 결과 화면을 대기실로 바꾸기 전에 확인해야 그만하기를 골라도 결과가 남는다.
    const retryMystery = soloHost.retryMystery.bind(soloHost);
    const nextMystery = soloHost.nextMystery.bind(soloHost);
    const start = soloHost.start.bind(soloHost);
    soloHost.retryMystery = async () => {
      if (soloHost.getState()?.public.phase !== 'ended') return;
      if (await beforeSoloStart({ solo: true })) await retryMystery();
    };
    soloHost.nextMystery = async () => {
      if (soloHost.getState()?.public.phase !== 'ended') return;
      if (await beforeSoloStart({ solo: true })) await nextMystery();
    };
    soloHost.start = () => {
      void beforeSoloStart({ solo: true }).then((ok) => { if (ok) start(); });
    };
  }
  const stopDesk = solo ? mountDesk(el,solo.host) : undefined;
  const offState = host.onState((state) => {
    if (solo && !state) {
      if (!leaving) home();
      return;
    }
    draw();
  });
  const offNotice = host.onNotice((message) => {
    notice = message;
    draw();
  });
  const omenFlicker = makeOmenFlicker(el);
  const clock = window.setInterval(() => paintClock(), 200);
  const offVersion = solo ? () => {} : watchNewVersion(() => {
    if (newVersion) return;
    newVersion = true;
    draw();
  });
  draw();

  return () => {
    stopDesk?.();
    offHome();
    // 뒤로 가기·처음 화면 등으로 방장 화면을 떠나면 방도 없앤다. 새로고침·창 닫기는 복원을 위해 남긴다.
    if (!leaving && host.getState()) {
      leaving = true;
      void host.endGame().finally(() => host.destroy());
    } else host.destroy();
    window.clearInterval(clock);
    offVersion();
    el.removeEventListener('click', onClick);
    el.removeEventListener('mafia-talk-speed', onTalkSpeed);
    el.removeEventListener('mafia-host-menu', onHostMenu);
    el.removeEventListener('mafia-host-start', onHostStart);
    el.removeEventListener('mafia-host-rematch', onHostRematch);
    el.removeEventListener('input', onInput);
    el.removeEventListener('keydown', onKey);
    el.removeEventListener('submit', preventSubmit);
    offState();
    offNotice();
    window.clearTimeout(tvCutTimer);
    tvAmbience.stop();
    voice.stop();
    audio.stop();
    stopPlayer?.();
  };

  function applyHostName(seat: number) {
    const input = el.querySelector<HTMLInputElement>(`[data-name-seat="${seat}"]`);
    const raw = nameDrafts.get(seat) ?? input?.value ?? '';
    nameDrafts.set(seat, raw);
    host.rename(seat, raw);
  }

  function draw() {
    const active = document.activeElement as HTMLInputElement | null;
    const focusId = active?.id ?? '';
    const caret = active?.selectionStart ?? null;
    const state = host.getState();
    if (state && mode === 'player') {
      ensureParticipant(state.public.roomCode);
      const phase = state.public.phase;
      if (phase !== lastPhase) {
        if (phase === 'ended' && lastPhase) globalThis.dispatchEvent?.(new Event('bichum:finish'));
        // 혼자 하기 사건이 끝난 결과 화면 뒤에서만 전면 광고를 살핀다
        if (solo && phase === 'ended' && lastPhase) void afterSoloResult({ solo: true });
        // 게임이 시작되면 방장 메뉴를 닫아 내 화면이 보이게 한다.
        if (lastPhase === 'lobby' || phase === 'ended') sheetOpen = false;
        if (phase === 'lobby' && lastPhase === 'ended') view.scrollTop = 0;
        lastPhase = phase;
      }
      el.classList.toggle('is-sheet-open', sheetOpen);
      const again = el.querySelector<HTMLButtonElement>('.quick-rematch');
      if (again) again.hidden = phase !== 'ended' || sheetOpen;
      const fab = el.querySelector<HTMLElement>('[data-act="host-sheet"]');
      if (fab) {
        fab.hidden = !!solo && phase==='lobby' && !sheetOpen;
        const tally = readyTally(state);
        fab.textContent = solo ? (sheetOpen ? '설정 닫기' : '게임 설정') : sheetOpen
          ? '방장 메뉴 닫기'
          : phase === 'lobby'
            ? `방장 메뉴 · 방 ${state.public.roomCode} · ${tally.ready}/${tally.joined} 준비`
            : '방장 메뉴';
      }
    } else {
      leaveParticipant();
      el.className = 'screen screen-host';
    }
    if (state && !state.public.file && mode !== 'player') noteTvNotice(state);
    patchHtml(
      view,
      (state ? (mode === 'player' ? sheetHtml(state) : boardHtml(state)) : createHtml()) +
      (state && mode !== 'player' && state.public.phase === 'day' ? ambienceHtml() : '') +
      (state && mode !== 'player' ? tvNoticeHtml(state) : '') +
      (state && mode !== 'player' && tvCut && tvCut.until > Date.now() ? cutsceneHtml(tvCut.kind, tvCut.pick, tvCut.line, [], tvCut.extra) : state && mode !== 'player' ? tvTrialHtml(state) : '') +
      (newVersion && mode !== 'player' && state?.public.phase !== 'night' ? newVersionBarHtml() : '') +
      (state?.public.phase === 'ended' && mode !== 'player' ? rematchButton : '') +
      manualDialogHtml(),
    );
    if(tvCut) seekAnimations(view.querySelector('.cutscene'),Date.now()+CUT_MS[tvCut.kind]-tvCut.until);
    stamp(state);
    if (mode !== 'player'&&!state?.public.file) syncAudio(state);
    else tvAmbience.stop();
    if (state) {
      const voiceCovers = mode !== 'player' && captionHasVoice(state.public.caption);
      lastNarration = announceOnce(lastNarration, state.public, muted || mode === 'player', voiceCovers);
    }
    for (const [seat, draft] of [...nameDrafts]) {
      const saved = state?.public.seats[seat]?.name;
      const checked = validateSeatName(draft, seat);
      if (!('error' in checked) && saved === checked.name) {
        nameDrafts.delete(seat);
        continue;
      }
      const input = view.querySelector<HTMLInputElement>(`[data-name-seat="${seat}"]`);
      if (input) input.value = draft;
    }
    if (focusId) {
      const next = document.getElementById(focusId) as HTMLInputElement | null;
      next?.focus();
      if (caret != null && next && next.type !== 'number') next.setSelectionRange(caret, caret);
    }
    const painted = view.querySelector<HTMLElement>('.stage, .title-screen');
    const backdrop = painted?.dataset.scene ?? 'lobby';
    if (painted && backdrop !== lastBackdrop) {
      if (lastBackdrop) runMosaic(painted);
      lastBackdrop = backdrop;
    }
    mountRain(view.querySelector('canvas[data-rain]'), backdrop);
    const code = state?.public.roomCode;
    if (!solo && code && code !== qrCode) {
      qrCode = code;
      void QRCode.toDataURL(roomUrl(code), { margin: 1, width: 280, color: { dark: '#1a120c', light: '#e7e1d8' } }).then((url: string) => {
        if (qrCode !== code) return;
        qrImage = url;
        const img = view.querySelector<HTMLImageElement>('[data-qr]');
        if (img) img.src = url;
      });
    } else if (qrImage) {
      const img = view.querySelector<HTMLImageElement>('[data-qr]');
      if (img) img.src = qrImage;
    }
    syncManualDialog(view, manual);
  }

  /** 참가 모드: 방장도 학생 화면으로 같은 자리에 앉는다. 진행 단추는 "방장 메뉴" 안에 있다. */
  function ensureParticipant(code: string) {
    if (playerSlot) return;
    // 방장도 자기 폰으로 참가한다. 소리는 참가 화면이 낸다. 방 만들기에서 켠 TV용 소리(빗소리·심장)를 끄지 않으면 두 겹으로 난다.
    audio.sleep();
    voice.stop();
    lastScene = '';
    el.className = 'screen screen-host is-participant' + (solo ? ' solo-house' : '');
    el.innerHTML = `<div class="participant-me" data-player-slot></div>
      <button type="button" class="host-fab" data-act="host-sheet">방장 메뉴</button>
      ${rematchButton}
      <div class="host-sheet" data-host-sheet></div>`;
    playerSlot = el.querySelector<HTMLElement>('[data-player-slot]');
    view = el.querySelector<HTMLElement>('[data-host-sheet]') ?? el;
    const slot = playerSlot;
    if (slot && solo) {
      stopPlayer = mountPlayer(slot, solo.player, code, true, undefined, () => {
        solo.host.startMystery(makePlan('quick'));
      }, () => caseBrief(solo.host.getState()),()=>solo.host.startDiamond());
      return;
    }
    void connectPlayer().then(({ player, returning }) => {
      if (playerSlot !== slot || !slot) {
        player.destroy();
        return;
      }
      stopPlayer = mountPlayer(slot, player, code, returning);
    });
  }

  function leaveParticipant() {
    if (!playerSlot) return;
    stopPlayer?.();
    stopPlayer = null;
    playerSlot = null;
    view = el;
    el.innerHTML = '';
  }

  /** 마스터 모드: 모두의 직업과 이번 단계의 선택을 본다. 방장 기기에서만 보이게 쓴다. */
  function masterHtml(state: GameState): string {
    if (mode !== 'master' || state.public.phase === 'lobby') return '';
    if (!masterOpen) return '<button type="button" class="master-tab" data-act="master-toggle">역할 보기</button>';
    const pub = state.public;
    const sec = state.secret;
    const name = (seat: number | null | undefined) => (seat == null || seat < 0 ? '' : pub.seats[seat]?.name ?? '');
    const rows = pub.seats
      .map((seat, index) => ({ seat, index }))
      .filter((item) => item.seat.joined)
      .map(({ seat, index }) => {
        const role = sec.roles[index];
        const pick = pub.phase === 'night' ? name(sec.picks?.[index]) : '';
        const vote = sec.votes?.[index];
        const voted = pub.phase === 'vote' && vote ? (vote.target < 0 ? '기권' : name(vote.target)) : '';
        const act = pick ? `→ ${esc(pick)}${sec.acks?.[index] != null ? ' ✓' : ''}` : voted ? `표 → ${esc(voted)}` : '';
        return `<li class="${seat.alive ? '' : 'is-gone'} role-${role ?? 'none'}">
          <img src="${seatIcon(seat, index)}" alt=""><span>${esc(seat.name)}</span>
          <em>${role ? esc(roleName(role)) : ''}</em><small>${act}</small>
        </li>`;
      })
      .join('');
    const directive = sec.directive ? `<p class="master-directive">오늘 지령: ${esc(sec.directive.text)}</p>` : '';
    return `<section class="master-panel" data-master>
      <header><b>마스터 보기</b><span>방장 기기에서만 보세요</span><button type="button" class="tiny" data-act="master-toggle">접기</button></header>
      <ul>${rows}</ul>
      ${directive}
      <p class="quiet">실패한 지령 ${sec.failCount ?? 0}번</p>
    </section>`;
  }

  /** 참가 모드의 방장 메뉴: 폰에서 읽히는 크기로 방 번호·시작·넘어가기만 모았다. */
  function sheetHtml(state: GameState): string {
    const pub = state.public;
    if (pub.phase === 'lobby') {
      const blocked = startBlockReason(state);
      const tally = readyTally(state);
      if(solo) {
        const bots=botSeats(state);
        return `<section class="host-sheet-card solo-rules">
          <h2>규칙 정하기</h2>
          <p class="quiet">나와 AI ${bots.length}명이 함께해요. 내 직업은 뽑기로 정해져요.</p>
          <div class="bot-buttons">
            <button type="button" data-release="${bots[bots.length-1]}" ${pub.joined<=MIN_PLAYERS?'disabled':''}>AI 한 명 빼기</button>
            <button type="button" data-act="add-bot" ${pub.joined>=SEAT_COUNT?'disabled':''}>AI 한 명 추가</button>
          </div>
          <button class="primary big${blocked?' is-blocked':''}" data-act="start" ${blocked?'aria-disabled="true"':''}>이 규칙으로 시작</button>
          ${blocked?`<p class="warning" data-start-block>${esc(blocked)}</p>`:''}
          ${notice?`<p class="warning">${esc(notice)}</p>`:''}
          ${settingsHtml(pub,true)}
          ${talkSpeedHtml(state)}
          ${survivorHtml(pub,true,true)}
        </section>`;
      }
      return `<section class="host-sheet-card">
        <p class="phase">방장 메뉴 · 참가 모드</p>
        <div class="sheet-code"><div><small>방 번호</small><b>${pub.roomCode}</b></div><img data-qr alt="입장 QR" class="qr"></div>
        <p class="quiet">${blocked ? '참가자는 각자 내 화면에서 준비를 눌러 주세요.' : '모두 준비됐어요. 설정을 확인하고 시작하세요.'}</p>
        <p class="ready-count">${tally.ready}/${tally.joined} 준비</p>
          <button class="primary big${blocked ? ' is-blocked' : ''}" data-act="start" ${blocked ? 'aria-disabled="true"' : ''}>시작</button>
        ${blocked ? `<p class="warning" data-start-block>${esc(blocked)}</p>` : ''}
        ${survivorHtml(pub, true)}
        ${settingsHtml(pub)}
        ${botControlsHtml(state)}
        <button type="button" class="leave-room" data-act="end-game">방 닫기</button>
        ${notice ? `<p class="warning">${esc(notice)}</p>` : ''}
      </section>`;
    }
    return `<section class="host-sheet-card">
      <p class="phase">${solo ? (import.meta.env.VITE_BGW_APP === '1' ? '혼자 하기 · 오프라인' : '혼자 하기') : '방장 메뉴 · 참가 모드'}</p>
      <p class="quiet">${solo ? (pub.phase==='ended'?'다음 판은 메뉴에서 골라요.':'지금 단계를 끝내려면 넘어가기를 누르세요.') : '방장도 직업은 내 화면에서만 봅니다. 화면이 멈추면 넘어가기를 누르세요.'}</p>
      ${pub.phase === 'ended' ? `<button class="primary big" data-act="rematch">${rematchLabel}</button>` : '<button class="big" data-act="skip">넘어가기</button>'}
      ${solo && pub.phase === 'ended' && canOfferReward() ? `<button type="button" class="big" data-act="reward-again">${rewardButtonLabel('광고 보고 바로 다시 하기', '바로 다시 하기')}</button>` : ''}
      ${botSeats(state).length ? talkSpeedHtml(state) : ''}
      <button type="button" class="leave-room" data-act="end-game">${solo ? '혼자 하기 종료' : '방 닫기'}</button>
      ${notice ? `<p class="warning">${esc(notice)}</p>` : ''}
    </section>`;
  }

  function createHtml(): string {
    return `<section class="title-screen title-split scene-lobby" data-scene="lobby">
      ${lobbyArt()}
      <canvas class="rain" data-rain aria-hidden="true"></canvas>
      <div class="flash" data-flash></div>
      <div class="scan"></div>
      <div class="vignette"></div>
      <header class="title-head">
        <p class="eyebrow">방 만들기</p>
        <h1>마피아<br>하우스</h1>
        <p>이 화면으로 무엇을 할까요?</p>
      </header>
      <div class="title-dock">
        <div class="mode-picks">
          <button class="primary" data-act="create-room" data-mode="tv"><b>TV로 보여 주기</b><small>모두가 보는 화면이에요</small></button>
          <button data-act="create-room" data-mode="player"><b>나도 같이 하기</b><small>이 휴대폰으로 게임에 참여해요</small></button>
          <button data-act="create-room" data-mode="master"><b>모든 직업 보기</b><small>모두의 직업이 보여요. 혼자만 보세요</small></button>
        </div>
        <div class="dock-tools">
          ${manualButtonHtml()}
          <button type="button" data-act="mute">${muted ? '소리 켜기' : '소리 끄기'}</button>
          <button type="button" class="tiny" data-act="voice" aria-pressed="${voiceOn}">${voiceOn ? '안내 음성 끄기' : '안내 음성 켜기'}</button>
          <button type="button" data-act="rain">${rainLabel()}</button>
          <button type="button" data-act="gfx">${gfxLabel()}</button>
        </div>
        <p class="mode">${host.mode === 'firebase' ? '인터넷에 연결됐어요' : '이 컴퓨터 시험 모드'}</p>
      </div>
    </section>`;
  }

  function boardHtml(state: GameState): string {
    const pub = state.public;
    const now = Date.now();
    if (pub.phase === 'lobby') {
      const blocked = startBlockReason(state);
      const tally = readyTally(state);
      return stageFrame(
        `<aside class="rail">
          <p class="phase">대기실</p>
          <h2>문을 연 사람</h2>
          ${survivorHtml(pub, true)}
          ${notice ? `<p class="warning">${esc(notice)}</p>` : ''}
        </aside>
        <div class="narration lobby-code">
          <p class="phase">방 번호 · ${mode === 'player' ? '참가 모드' : mode === 'master' ? '마스터 모드' : '진행자 모드'}</p>
          <h2 class="code">${pub.roomCode}</h2>
          <img data-qr alt="입장 QR" class="qr">
          <p class="sub">각자 휴대폰에서 이 번호로 들어와요.</p>
          <p class="ready-count">${tally.ready}/${tally.joined} 준비</p>
          <button class="primary big${blocked ? ' is-blocked' : ''}" data-act="start" ${blocked ? 'aria-disabled="true"' : ''}>시작</button>
          ${blocked ? `<p class="warning" data-start-block>${esc(blocked)}</p>` : ''}
          <button type="button" class="leave-room" data-act="end-game">방 닫기</button>
          ${manualButtonHtml()}
        </div>
        <aside class="rail">${settingsHtml(pub)}${botControlsHtml(state)}${soundHtml()}</aside>`,
        pub,
        now,
        false,
      );
    }
    const controls = `<div class="host-actions">
      ${pub.phase === 'ended' ? '' : '<button data-act="skip">넘어가기</button>'}
      <button type="button" class="leave-room" data-act="end-game">방 닫기</button>
      ${pub.phase === 'ended' ? '' : '<p class="quiet">화면이 멈추면 이 단추로 다음 단계로 강제 진행합니다.</p>'}
      ${botSeats(state).length ? talkSpeedHtml(state) : ''}
      ${manualButtonHtml()}
      ${soundHtml()}
      ${notice ? `<p class="warning">${esc(notice)}</p>` : ''}
    </div>`;
    return masterHtml(state) + stageFrame(
      `<aside class="rail">${survivorHtml(pub)}</aside>
      ${pub.file?fileWall(pub):narrationHtml(pub, now)}
      <aside class="rail">${nightCastHtml(pub)}${voteCastHtml(pub)}${voteHtml(pub)}${controls}</aside>`,
      pub,
      now,
      pub.roulette?.step === 'dark',
    );
  }

  /** 사람이 모자랄 때 시험해 볼 수 있게 AI를 앉힌다. */
  function botControlsHtml(state: GameState): string {
    const count = botSeats(state).length;
    return `<div class="bot-controls">
      <p class="phase">AI 친구 ${count ? `· ${count}명` : ''}</p>
      <div class="bot-buttons">
        <button type="button" data-act="add-bot" ${state.public.joined >= 15 ? 'disabled' : ''}>컴퓨터 추가</button>
        ${count ? '<button type="button" data-act="clear-bots">AI 모두 빼기</button>' : ''}
      </div>
      <p class="quiet">${state.public.config.caseFile?'AI도 자기 카드와 공개된 기록으로 조사하고 증언하고 투표해요.':'AI는 알아서 밤에 고르고, 낮에 말하고, 투표합니다.'}</p>
      ${talkSpeedHtml(state)}
    </div>`;
  }

  /** AI 대사 빠르기. 게임 중에도 바꿀 수 있다. */
  function talkSpeedHtml(state: GameState): string {
    const now = talkSpeedOf(state.public.config);
    return `<div class="talk-speed" role="group" aria-label="AI 대사 속도">
      <span>AI 대사 속도</span>
      ${TALK_SPEEDS.map((v) => `<button type="button" data-act="talk-speed" data-speed="${v}" aria-pressed="${v === now}" class="${v === now ? 'is-on' : ''}">${v}배</button>`).join('')}
    </div>`;
  }

  function soundHtml(): string {
    return `<div class="sound">
      <button type="button" data-act="mute">${muted ? '소리 켜기' : '소리 끄기'}</button>
      <button type="button" class="tiny" data-act="voice" aria-pressed="${voiceOn}">${voiceOn ? '안내 음성 끄기' : '안내 음성 켜기'}</button>
      <button type="button" data-act="rain">${rainLabel()}</button>
          <button type="button" data-act="gfx">${gfxLabel()}</button>
      <label>TV 볼륨 <input data-volume type="range" min="0" max="100" value="${volume}"></label>
    </div>`;
  }

  function noteTvNotice(state: GameState) {
    const pub = state.public;
    const prev = tvPrevPhase;
    const before = tvPrev;
    tvPrevPhase = pub.phase;
    tvPrev = pub;
    if (!prev || prev === pub.phase) return;
    let cutKind: CutKind | null = null;
    let line = '';
    let extra: CutExtra = {};
    if ((prev === 'vote' || prev === 'reveal') && pub.phase !== 'vote' && pub.phase !== 'reveal' && pub.phase !== 'lobby' && pub.outcome) {
      if (pub.alive < lastAlive) {
        cutKind = 'exile';
        const judged = before?.trial ? pub.seats[before.trial.seat] : null;
        if (judged && !judged.alive) {
          cutKind = 'judged';
          extra = { identity: { src: seatIcon(judged, before!.trial!.seat), name: judged.name, mafia: judged.deadRole === 'mafia' } };
        }
      }
      line = pub.outcome;
      // 재판을 모두가 지켜봤으면 같은 결과를 또 띄우지 않는다.
      const watched = before?.trial?.step === 'verdict' && (before.trial.result === 'stay' || pub.alive < lastAlive);
      tvNotice = watched ? null : { kind: 'vote', title: '🗳 투표 결과', big: pub.outcome, counts: [...(pub.voteCounts ?? [])], until: 0 };
    } else if (prev === 'night' && pub.phase !== 'night' && pub.phase !== 'lobby' && pub.morningText) {
      const saved = (pub.morningText ?? '').startsWith(SAVED_MORNING_TEXT);
      const kill = !saved && nightHadShot(pub.morningText);
      if (saved || nightHadShot(pub.morningText)) cutKind = saved ? 'night-saved' : 'night-kill';
      // 재판이 있는 판: 불빛이 살아 있던 얼굴들을 훑다가 멈춘다. 멈출 때까지는 산 밤인지 죽은 밤인지 모른다.
      if (cutKind && before && trialOn(pub.config) && !((before.revenge?.endsAt ?? 0) > 0)) {
        const crowd = pub.seats.flatMap((seat, i) => (seat?.joined && before.seats[i]?.alive ? [{ src: seatIcon(seat, i), name: seat.name, gone: !seat.alive }] : []));
        if (crowd.length > 1 && (saved || crowd.some((row) => row.gone))) {
          cutKind = saved ? 'dawn-saved' : 'dawn-kill';
          extra = { crowd };
        }
      }
      line = pub.morningText;
      tvNotice = extra.crowd ? null : { kind: 'dawn', title: saved ? '💉 의사가 살렸습니다!' : kill ? '🔫 밤사이 총성이 울렸습니다' : '🌙 조용한 밤이었습니다', big: pub.morningText, counts: [], until: 0 };
    } else return;
    // 컷신이 있으면 그만큼 결과 팝업을 오래 둔다(컷신이 닫히면 결과가 보인다).
    const cutMs = cutKind ? CUT_MS[cutKind] : 0;
    if (tvNotice) tvNotice.until = Date.now() + 8000 + cutMs;
    if (cutKind) {
      audio.cancelCut();
      tvCut = { kind: cutKind, pick: pub.day, line, until: Date.now() + cutMs, extra };
      if (extra.crowd) dawnSound(audio, extra.crowd, cutKind === 'dawn-saved', pub.day);
      if (extra.identity) judgedSound(audio, extra.identity.mafia);
      window.clearTimeout(tvCutTimer);
      tvCutTimer = window.setTimeout(() => {
        tvCut = null;
        draw();
      }, cutMs + 30);
    }
    window.clearTimeout(tvNoticeTimer);
    tvNoticeTimer = window.setTimeout(() => {
      tvNotice = null;
      draw();
    }, 8050 + cutMs);
  }

  /** 교실 화면의 최후의 변론. 넘어가기는 방장만 누르게 구석에 작게 둔다. */
  function tvTrialHtml(state: GameState): string {
    tvTalking = pleaTalking(state.public, Date.now());
    const html = trialHtml(state.public, Date.now(), null);
    return html ? html + '<button type="button" class="tr-skip" data-act="skip">넘어가기</button>' : '';
  }

  function tvNoticeHtml(state: GameState): string {
    if (!tvNotice || tvNotice.until <= Date.now()) return '';
    const pub = state.public;
    const counts = [...tvNotice.counts].sort((a, b) => b.count - a.count);
    const max = counts[0]?.count ?? 0;
    const rows = counts
      .map((row) => `<li class="${row.count === max && max > 0 ? 'is-top' : ''}"><span>${esc(pub.seats[row.seat]?.name ?? '')}</span><i style="--w:${max ? Math.round((row.count / max) * 100) : 0}%"></i><b>${row.count}표</b></li>`)
      .join('');
    const tone = tvNotice.kind === 'vote' ? 'vote' : tvNotice.big.startsWith(SAVED_MORNING_TEXT) ? 'saved' : nightHadShot(tvNotice.big) ? 'kill' : 'calm';
    return `<div class="notice-veil tv-notice tone-${tone}" data-act="tv-notice-close" data-tv-notice="${tvNotice.kind}" role="alertdialog">
      <div class="notice-card"><p class="nt-title">${withGun(esc(tvNotice.title))}</p><p class="nt-big">${esc(tvNotice.big)}</p>
      ${rows ? `<ol class="nt-votes">${rows}</ol>` : ''}
      <p class="nt-line">${tvNotice.kind === 'vote' ? '누가 누구를 찍었는지는 비밀입니다.' : '이제 낮 토론 시간입니다.'}</p></div></div>`;
  }

  function stamp(state: GameState | null) {
    el.dataset.phase = state?.public.phase ?? '';
    el.dataset.roomCode = state?.public.roomCode ?? '';
    el.dataset.joined = state ? String(state.public.joined) : '';
    el.dataset.nightStep = state?.public.nightStep ?? '';
    el.dataset.roulette = state?.public.roulette?.step ?? '';
    el.dataset.winner = state?.public.winner ?? '';
    el.dataset.alive = state ? String(state.public.alive) : '';
  }

  function syncAudio(state: GameState | null) {
    if (!state) {
      tvAmbience.stop();
      if (lastScene !== 'lobby') {
        lastScene = 'lobby';
        audio.unlock();
        audio.setScene('lobby');
      }
      return;
    }
    const phase = state.public.phase;
    const scene =
      phase === 'lobby'
        ? 'lobby'
        : phase === 'night' || (phase === 'ended' && state.public.winner === 'mafia')
          ? 'night'
          : phase === 'morning' || phase === 'day' || phase === 'vote' || phase === 'reveal'
            ? 'day'
            : phase === 'roulette'
              ? 'roulette'
              : 'ended';
    if (scene !== lastScene) {
      lastScene = scene;
      audio.unlock();
      audio.setScene(scene);
    }
    // 밤 내내 문·구둣발 소리. 마피아가 고르기를 마치면(정적) 멎는다. 밤 시작을 놓쳤어도 다시 돌린다.
    if (phase !== 'night' || state.public.nightHush || state.public.revenge) audio.stopProwl();
    else audio.startProwl(state.public.phaseAt ?? Date.now(), state.public.day);
    // 밤이 끝나는 순간 누군가 사라졌으면 TV에서도 문 쾅 → 철컥 → 탕, 그리고 섬광.
    const aliveNow = state.public.alive;
    const nightOver = lastTvPhase === 'night' && phase !== 'night';
    const nightRevenge = phase === 'night' && (state.public.revenge?.endsAt ?? 0) > 0 && !lastRevengeOpen;
    lastRevengeOpen = (state.public.revenge?.endsAt ?? 0) > 0;
    const shotKey = `${state.public.roomCode}:${nightOver ? lastTvDay : state.public.day}`;
    if (((nightOver && nightHadShot(state.public.morningText)) || nightRevenge) && tvShotFor !== shotKey) {
      tvShotFor = shotKey;
      // 문 끼익 → 철컥(장전) → 탕. 섬광은 총이 울리는 순간에.
      if(nightOver && !tvCut?.extra.crowd && (state.public.morningText??'').startsWith(SAVED_MORNING_TEXT)) audio.cue('safe');
      else audio.nightShot(CUT_RELOAD_AT_MS);
    }
    // 투표로 누군가 떠나면 비명.
    if ((lastTvPhase === 'vote' || lastTvPhase === 'reveal') && phase !== 'vote' && phase !== 'reveal' && phase !== 'lobby' && aliveNow < lastAlive) audio.scream();
    tvAmbience.sync(phase === 'day', `${state.public.roomCode}:${state.public.day}`, state.public.phaseEndsAt);
    lastTvPhase = phase;
    lastTvDay = state.public.day;
    lastAlive = aliveNow;
    // 개표: 표가 하나 열릴 때마다 종이 펴는 소리.
    const shown = phase === 'reveal' ? state.public.revealShown ?? 0 : 0;
    if (shown > lastShown) audio.playSfx('paper', { gain: 0.9, rate: 0.92 + Math.random() * 0.16 });
    lastShown = shown;
    // 정전: 전구가 깨지며 불이 나가고, 어둠 속에서 총성.
    const bo = phase === 'day' ? state.public.blackout ?? null : null;
    if (bo && !lastBlackout) audio.playSfx('plate', { gain: 1, rate: 1.45 });
    if (bo?.shotAt && bo.shotAt !== lastShotAt) audio.gunshot();
    lastBlackout = !!bo;
    lastShotAt = bo?.shotAt ?? lastShotAt;
    const roulette = state.public.roulette?.step ?? '';
    if (roulette !== lastRoulette) {
      if (roulette === 'spin') audio.startCylinder();
      if (roulette === 'shot') {
        audio.stopCylinder();
        audio.gunshot();
      }
      if (roulette === 'dark' || roulette === '') audio.stopCylinder();
      lastRoulette = roulette;
    }
    if (ghostTurn(lastTrialState, state.public.trial)) audio.chill();
    lastTrialState = state.public.trial;
    // 재판의 마디마다: 불이 꺼지고, 정할 차례가 오고, 판결이 내려진다.
    const step = state.public.trial?.step ?? '';
    if (step !== lastTrial) {
      lastTrial = step;
      if (step === 'plea') audio.hush();
      else if (step === 'judge') audio.cue('pin');
      else if (step === 'verdict') audio.playSfx('slam', { gain: state.public.trial?.result === 'out' ? 0.85 : 0.3, rate: 0.75 });
    }
    if (state.public.trial) audio.setHeart(trialBpm(state.public.trial, Date.now()));
    else if (phase === 'day' || phase === 'vote') audio.setHeart(heartBpm(state, Date.now()));
    else if (state.public.revenge && state.public.revenge.endsAt > 0) audio.setHeart(150);
    else audio.setHeart(0);
    const lines = planVoice(voicePrev, state);
    voicePrev = voiceSnap(state);
    // 화면이 드러내기 전에 목소리가 먼저 말해 버리지 않게 한다.
    const hold = tvCut?.extra.crowd ? DAWN_LAND_MS + 900 : tvCut?.extra.identity ? JUDGED_AT_MS : 0;
    const wait = tvCut && hold ? tvCut.until - CUT_MS[tvCut.kind] + hold - Date.now() : 0;
    const key = `${phase}:${state.public.day}`;
    const plea = state.public.trial?.step === 'plea' && voiceStep !== 'plea' ? (state.public.trial.endsAt ?? Date.now()) - state.public.trial.ms : null;
    const start = (plea ?? (voicePhase !== phase ? (state.public.phaseAt ?? Date.now()) + hold : Date.now())) + VOICE_LEAD_MS;
    voiceStep = state.public.trial?.step ?? '';
    voicePhase = phase;
    voice.sync(phase, state.public.day, wait > 0 ? [] : lines, start);
    if (wait > 0 && lines.length) window.setTimeout(() => {
      const now = host.getState()?.public;
      if (now && `${now.phase}:${now.day}` === key) voice.sync(phase, now.day, lines, start);
    }, wait);
  }

  function paintClock() {
    const state = host.getState();
    omenFlicker(state?.public);
    if (!state) return;
    const clock = el.querySelector<HTMLElement>('[data-clock]');
    const bar = el.querySelector<HTMLElement>('[data-clock-bar]');
    const timer = clockOfSafe(state);
    if (clock && timer) clock.textContent = timer.text;
    if (bar && timer) bar.style.width = `${timer.ratio * 100}%`;
    const stage = el.querySelector<HTMLElement>('.stage');
    if (stage) stage.style.setProperty('--gloom', tensionOf(state.public, Date.now()).toFixed(3));
    const trial = state.public.trial;
    // 낮 내내 뛰는 심장은 낮게 깔고, 재판에서만 앞으로 나온다.
    audio.heartGain = trial ? 0.6 : 0.3;
    if (trial && mode !== 'player') {
      audio.setHeart(trialBpm(trial, Date.now()));
      const tc = el.querySelector<HTMLElement>('[data-clock-trial]');
      if (tc && trial.endsAt != null) tc.textContent = String(Math.max(0, Math.ceil((trial.endsAt - Date.now()) / 1000)));
      if (pleaTalking(state.public, Date.now()) !== tvTalking) draw();
    } else if (mode !== 'player' && (state.public.phase === 'day' || state.public.phase === 'vote')) audio.setHeart(heartBpm(state, Date.now()));
    if (mode !== 'player') {
      const ends = state.public.phaseEndsAt;
      const duration = state.public.phaseDurationMs;
      if (ends == null || duration <= 0) clockLeft = null;
      else {
        const left = Math.max(0, ends - Date.now()) / 1000;
        const line = clockLine(state.public.phase, left, clockLeft, duration);
        clockLeft = left;
        if (line && isFocusLine(line) && !trial) voice.say(line, ends - lineSec(line) * 1000 + VOICE_LEAD_MS);
      }
    }
    const rc = el.querySelector<HTMLElement>('[data-clock-revenge]');
    if (rc && state.public.revenge) rc.textContent = String(Math.max(0, Math.ceil((state.public.revenge.endsAt - Date.now()) / 1000)));
  }
}

/** 심장 소리 빠르기. 마지막 밤 카운트다운이면 처음부터 빠르게 뛴다. */
function heartBpm(state: GameState, now: number): number {
  const tension = tensionOf(state.public, now);
  return state.public.lastStand ? 112 + tension * 60 : 56 + tension * 96;
}

function preventSubmit(event: Event) {
  if ((event.target as HTMLElement).closest('[data-manual]')) return;
  event.preventDefault();
}

function clockOfSafe(state: GameState): { text: string; ratio: number } | null {
  const ends = state.public.phaseEndsAt;
  const duration = state.public.phaseDurationMs;
  if (ends == null || duration <= 0) return null;
  const left = Math.max(0, ends - Date.now());
  return { text: String(Math.ceil(left / 1000)), ratio: Math.min(1, left / duration) };
}

function lobbyArt(): string {
  return backdropHtml('lobby');
}
