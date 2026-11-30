import { ART } from '../assets';
import { MansionAudio } from '../audio/mansion';
import { DETECTIVE_KING } from '../game/guess';
import { roleDef } from '../game/roles';
import { canMarkSuspect } from '../game/suspect';
import type { Dossier, MafiaBoard, PlayerAction, PrivateState, PublicState } from '../game/types';
import { ROOM_ENDED } from '../sync/end-game';
import { forgetSeat, loadSavedSeat, rememberSeat, tabIdentity } from '../sync/identity';
import type { PlayerHandle } from '../sync/types';
import { ABSTAIN_TARGET, NIGHT_CONFIRM_TARGET, effectiveActKind, nightConfirmLabel, nightTitleOf, voteConfirmLabel } from './act';
import { ICON_NAMES, iconImage, seatIcon } from './icons';
import { ManualSession, closeManual, manualButtonHtml, manualDialogHtml, openManual, syncManualDialog } from './manual';
import {
  emptyNameUi,
  onNameCommitStart,
  onNameNotice,
  onNamePublic,
  onNameTyped,
  shownSeatName,
} from './name-commit';
import { boardPocket, guessBoardHtml, rouletteSceneHtml, suspectMarksHtml, voteHtml } from './markup';
import { roleName } from '../game/roles';
import { cycleRain, mountRain, rainLabel } from './rain';
import { backdropHtml, runMosaic, sceneKey } from './scene';
import { esc, nightNumber, phaseLabel } from './text';
import { canAgreeNext, clockOf, nextAgreeTally } from '../game/engine';

/** 이 단계가 되면 폰을 깨운다. */
const ALERT_PHASES = ['night', 'morning', 'day', 'vote', 'ended'];

export const LEAVE_CONFIRM = '이 자리를 비우고 나가시겠어요? 다른 친구가 앉을 수 있습니다.';

export function mountPlayer(el: HTMLElement, player: PlayerHandle, initialCode: string | null, returning: boolean): () => void {
  const ident = tabIdentity();
  const saved = loadSavedSeat();
  let code = (initialCode ?? saved?.code ?? '').replace(/\D/g, '').slice(0, 4);
  let pub: PublicState | null = null;
  let self: PrivateState | null = null;
  let dossier: Dossier | null = null;
  let board: MafiaBoard | null = null;
  let notice = '';
  let busy = false;
  let face: 'self' | 'board' = 'self';
  let cardOpen = false;
  let covered = false;
  let nameUi = emptyNameUi();
  let holdTimer = 0;
  let lastScene = '';
  let roleSeenKey = '';
  /** 기록창: 진행 해설·지난밤 일·내 조사 결과·AI 대화를 시간 순서로 모은다. */
  type FeedRow = { at: number; kind: 'sys' | 'me'; text: string };
  const feed: FeedRow[] = [];
  let lastFeedKey = '';
  let lastInvestigation = '';
  let logHidden = (() => {
    try {
      return localStorage.getItem('mafia-log-hidden') === '1';
    } catch {
      return false;
    }
  })();
  let seenWhileHidden = 0;
  function pushFeed(kind: FeedRow['kind'], text: string) {
    if (!text) return;
    const last = feed[feed.length - 1];
    if (last && last.text === text) return;
    feed.push({ at: Date.now(), kind, text });
    if (feed.length > 80) feed.splice(0, feed.length - 80);
  }
  /** 단계가 바뀌거나 결과 문장이 바뀌면 해설 줄을 남긴다. */
  function noteProgress(state: PublicState) {
    const key = `${state.phase}:${state.day}`;
    if (key !== lastFeedKey) {
      lastFeedKey = key;
      if (state.phase !== 'lobby') pushFeed('sys', `${phaseLabel(state)} · ${state.caption}`);
      if (state.phase === 'morning' && state.morningText) pushFeed('sys', state.morningText);
      if (state.phase === 'day' && state.day === 1) pushFeed('sys', '테이블 위에서 의심 가는 사람을 찍으세요.');
      if (state.phase === 'ended' && state.winReason) pushFeed('sys', state.winReason);
    }
    if (state.outcome && state.phase !== 'morning') pushFeed('sys', state.outcome);
    if (state.phase === 'roulette' && state.roulette?.step === 'shot' && state.subcaption) pushFeed('sys', state.subcaption);
  }
  function feedRows(): Array<{ at: number; html: string }> {
    const rows = feed.map((row) => ({
      at: row.at,
      html: `<li class="log-${row.kind}">${esc(row.text)}</li>`,
    }));
    for (const line of pub?.botTalk ?? []) {
      const seat = pub!.seats[line.seat];
      rows.push({
        at: line.at,
        html: `<li class="log-talk"><img src="${seatIcon(seat, line.seat)}" alt=""><b>${esc(seat?.name ?? '')}</b> ${esc(line.text)}</li>`,
      });
    }
    return rows.sort((a, b) => a.at - b.at).slice(-60);
  }
  function logPanel(): string {
    if (logHidden) {
      return `<aside class="me-log is-hidden"><button type="button" class="log-toggle" data-act="log-toggle" aria-expanded="false">기록<br>보기${seenWhileHidden ? `<i>${Math.min(99, seenWhileHidden)}</i>` : ''}</button></aside>`;
    }
    const rows = feedRows();
    return `<aside class="me-log" aria-label="기록">
      <header><b>기록 · 채팅</b><button type="button" class="tiny" data-act="log-toggle" aria-expanded="true">가리기</button></header>
      <ol class="log-feed" data-log-feed>${rows.map((row) => row.html).join('') || '<li class="log-sys">아직 기록이 없어요.</li>'}</ol>
    </aside>`;
  }
  /** 화면 전체를 덮는 연출(밤의 경고·유령 선고)과 작은 경고창. 시간이 지나거나 누르면 사라진다. */
  let omen: { kind: 'night' | 'ghost' | 'danger'; until: number } | null = null;
  let omenTimer = 0;
  let wasDanger = false;
  function showOmen(kind: 'night' | 'ghost' | 'danger', ms: number) {
    // 유령 선고는 다른 연출에 덮이지 않는다.
    if (omen?.kind === 'ghost' && kind !== 'ghost' && omen.until > Date.now()) return;
    omen = { kind, until: Date.now() + ms };
    window.clearTimeout(omenTimer);
    omenTimer = window.setTimeout(() => {
      omen = null;
      draw();
    }, ms + 30);
  }
  function omenHtml(): string {
    if (!omen || omen.until <= Date.now()) return '';
    if (omen.kind === 'night') {
      return `<div class="omen omen-night" style="--omen-art:url('${ART.omenNight}')" data-omen="night" data-act="omen-close" role="alert">
        <p class="omen-big">마피아가 희생자를<br>물색하고 있습니다…</p>
        <p class="omen-sub">쉿. 소리 내지 말고, 각자 화면만 보세요.</p>
      </div>`;
    }
    if (omen.kind === 'ghost') {
      return `<div class="omen omen-ghost" style="--omen-art:url('${ART.omenGhost}')" data-omen="ghost" data-act="omen-close" role="alert">
        <p class="omen-big">쉿…</p>
        <p class="omen-mid">당신은 이제 아무 말도 하지 못하는<br><b>유령</b>입니다….</p>
        <p class="omen-sub">말하거나 손짓하면 안 됩니다. 조용히 지켜보세요.</p>
      </div>`;
    }
    return `<div class="omen-pop" data-omen="danger" data-act="omen-close" role="alert">
      <b>위험합니다!</b>
      <span>내 아이콘에 의심 마크가 ${pub?.suspectCounts?.[self?.seat ?? -1] ?? 3}개입니다. 의심을 털어 내세요.</span>
    </div>`;
  }
  const seenRole = () => {
    try {
      return sessionStorage.getItem('mafia-role-seen') ?? '';
    } catch {
      return roleSeenKey;
    }
  };
  const markRoleSeen = (key: string) => {
    roleSeenKey = key;
    try {
      sessionStorage.setItem('mafia-role-seen', key);
    } catch {
      /* 사생활 보호 모드 */
    }
  };
  const manual = new ManualSession();
  const PHONE_MUTE = 'mafia-phone-muted';
  const audio = new MansionAudio();
  let phoneMuted = localStorage.getItem(PHONE_MUTE) === '1';
  audio.setVolume(0.85);
  audio.setMuted(phoneMuted);

  const onClick = (event: Event) => {
    audio.wake();
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-view], [data-act], [data-seat-pick], [data-icon], [data-target], [data-suspect], [data-seat-card]');
    if (!target) return;
    if (target.dataset.act === 'role-seen') {
      markRoleSeen(gameKey());
      cardOpen = false;
      draw();
      return;
    }
    if (target.dataset.act === 'agree-next') {
      const mine = self && pub ? pub.nextReady?.[self.seat] === true : false;
      player.setReady(!mine);
      return;
    }
    if (target.dataset.act === 'phone-sound') {
      phoneMuted = !phoneMuted;
      audio.setMuted(phoneMuted);
      localStorage.setItem(PHONE_MUTE, phoneMuted ? '1' : '0');
      if (!phoneMuted) audio.thunder();
      draw();
      return;
    }
    if (target.dataset.act === 'toggle-card') {
      cardOpen = !cardOpen;
      draw();
      return;
    }
    if (target.dataset.seatCard != null) {
      tapCard(Number(target.dataset.seatCard));
      return;
    }
    if (target.dataset.view === 'self' || target.dataset.view === 'board') {
      face = target.dataset.view;
      draw();
      return;
    }
    if (target.dataset.act === 'log-toggle') {
      logHidden = !logHidden;
      seenWhileHidden = 0;
      try {
        localStorage.setItem('mafia-log-hidden', logHidden ? '1' : '0');
      } catch {
        /* 사생활 보호 모드 */
      }
      draw();
      return;
    }
    if (target.dataset.act === 'omen-close') {
      omen = null;
      window.clearTimeout(omenTimer);
      draw();
      return;
    }
    if (target.dataset.act === 'cover') {
      covered = true;
      cardOpen = false;
      draw();
      return;
    }
    if (target.dataset.act === 'uncover') {
      covered = false;
      draw();
      return;
    }
    if (target.dataset.act === 'close-card') {
      cardOpen = false;
      draw();
      return;
    }
    if (target.dataset.act === 'rain') {
      cycleRain();
      draw();
      return;
    }
    if (target.dataset.act === 'manual') {
      event.stopPropagation();
      manual.requestOpen();
      openManual(el);
      return;
    }
    if (target.dataset.act === 'manual-close') {
      event.stopPropagation();
      manual.requestClose();
      closeManual(el);
      return;
    }
    if (target.dataset.act === 'name-commit') {
      commitName();
      return;
    }
    if (target.dataset.act === 'ready-on') {
      player.setReady(true);
      return;
    }
    if (target.dataset.act === 'ready-off') {
      player.setReady(false);
      return;
    }
    if (target.dataset.act === 'leave') {
      requestLeave();
      return;
    }
    if (busy || face === 'board' || covered) return;
    if (target.dataset.suspect != null && self) {
      event.stopPropagation();
      player.setSuspect(Number(target.dataset.suspect));
      return;
    }
    if (target.dataset.act === 'night-confirm' && self) {
      busy = true;
      player.submit({ type: 'night', seat: self.seat, target: NIGHT_CONFIRM_TARGET });
      draw();
      return;
    }
    if (target.dataset.icon != null) {
      player.chooseIcon(Number(target.dataset.icon));
      return;
    }
    if (target.dataset.act === 'enter-code') {
      const input = el.querySelector<HTMLInputElement>('#room-code-input');
      code = (input?.value ?? '').replace(/\D/g, '').slice(0, 4);
      void connect(false);
      return;
    }
    if (target.dataset.seatPick != null) {
      void sit(Number(target.dataset.seatPick));
      return;
    }
    if (target.dataset.target != null && self) {
      const kind = effectiveActKind(pub, self);
      const action: PlayerAction =
        kind === 'vote'
          ? { type: 'vote', seat: self.seat, target: Number(target.dataset.target) }
          : { type: 'night', seat: self.seat, target: Number(target.dataset.target) };
      busy = true;
      player.submit(action);
      draw();
    }
  };
  const onDown = (event: Event) => {
    const commit = (event.target as HTMLElement).closest<HTMLElement>('[data-act="name-commit"]');
    if (commit) {
      // 한글 IME가 버튼 탭에서 조합을 취소해도, 누르는 순간의 값을 붙잡는다.
      const input = el.querySelector<HTMLInputElement>('#seat-name');
      if (input) nameUi = onNameTyped(nameUi, input.value);
    }
    const plate = (event.target as HTMLElement).closest<HTMLElement>('[data-hold]');
    if (!plate || cardOpen || covered || face === 'board') return;
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      cardOpen = true;
      draw();
    }, 450);
  };
  const onCancel = () => window.clearTimeout(holdTimer);
  const onInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.dataset.seatName == null) return;
    nameUi = onNameTyped(nameUi, target.value);
  };

  const onKey = (event: KeyboardEvent) => {
    const nameInput = (event.target as HTMLElement).closest('[data-seat-name]');
    if (nameInput && event.key === 'Enter') {
      event.preventDefault();
      commitName();
      return;
    }
    if (cardOpen || covered || face === 'board') return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (!(event.target as HTMLElement).closest('[data-hold]')) return;
    event.preventDefault();
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      cardOpen = true;
      draw();
    }, 450);
  };
  el.addEventListener('click', onClick);
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('keydown', onKey);
  el.addEventListener('pointercancel', onCancel);
  el.addEventListener('input', onInput);
  const offPublic = player.onPublic((state) => {
    if (!state) {
      forgetSeat();
      pub = null;
      self = null;
      dossier = null;
      board = null;
      nameUi = emptyNameUi();
      code = '';
      busy = false;
      if (!notice) notice = ROOM_ENDED;
      draw();
      return;
    }
    if (pub && pub.phase === 'lobby' && state.phase !== 'lobby') notice = '';
    const turned = pub != null && pub.phase !== state.phase && ALERT_PHASES.includes(state.phase);
    const prev = pub;
    const talkBefore = prev?.botTalk?.length ?? 0;
    pub = state;
    noteProgress(state);
    if (logHidden) seenWhileHidden += Math.max(0, (state.botTalk?.length ?? 0) - talkBefore);
    if (turned) window.setTimeout(alertPhase, 0);
    if (self?.joined && prev) {
      const seat = self.seat;
      const iDied = prev.seats[seat]?.alive === true && state.seats[seat]?.alive === false && state.phase !== 'lobby';
      // 밤이 끝나는 순간 누군가 사라졌으면 총소리.
      const nightKill = prev.phase === 'night' && state.phase === 'morning' && state.alive < prev.alive;
      const rouletteShot = state.roulette?.step === 'shot' && prev.roulette?.step !== 'shot';
      if ((nightKill || rouletteShot) && !phoneMuted) audio.gunshot();
      if (iDied) {
        try {
          navigator.vibrate?.([400, 120, 400, 120, 700]);
        } catch {
          /* 진동을 지원하지 않는 기기 */
        }
        showOmen('ghost', 9000);
      } else if (prev.phase !== 'night' && state.phase === 'night' && state.seats[seat]?.alive) showOmen('night', 3600);
      // 의심 마크가 3개 이상으로 올라선 순간 한 번 경고한다.
      const danger = state.seats[seat]?.alive === true && (state.phase === 'day' || state.phase === 'vote') && (state.suspectCounts?.[seat] ?? 0) >= 3;
      if (danger && !wasDanger) {
        try {
          navigator.vibrate?.([120, 60, 120]);
        } catch {
          /* 진동을 지원하지 않는 기기 */
        }
        showOmen('danger', 5000);
      }
      wasDanger = danger;
    }
    busy = false;
    const publicName = self ? state.seats[self.seat]?.name ?? '' : '';
    nameUi = onNamePublic(nameUi, publicName);
    if (nameUi.notice && state.phase === 'lobby') notice = nameUi.notice;
    draw();
  });
  const offSecret = player.onSecret((view) => {
    const wasJoined = self?.joined === true;
    self = view.self;
    const found = self?.investigation;
    const foundKey = found ? `${found.day}:${found.name}:${found.mafia}` : '';
    if (found && foundKey !== lastInvestigation) {
      lastInvestigation = foundKey;
      feed.push({ at: Date.now(), kind: 'me', text: `🔍 내 조사: ${found.name} 님은 ${found.mafia ? '마피아입니다!' : '마피아가 아닙니다.'}` });
    }
    dossier = view.dossier;
    board = view.mafiaBoard;
    busy = false;
    if (wasJoined && self && !self.joined) {
      forgetSeat();
      nameUi = emptyNameUi();
      notice = notice && notice !== '자리를 비우는 중…' ? notice : '';
    }
    remember();
    draw();
  });
  const offNotice = player.onNotice((message) => {
    const publicName = self && pub ? pub.seats[self.seat]?.name ?? '' : '';
    nameUi = onNameNotice(nameUi, message, publicName);
    notice = nameUi.notice || message;
    busy = false;
    draw();
  });
  const onEsc = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !manual.open) return;
    manual.escape();
    closeManual(el);
  };
  window.addEventListener('keydown', onEsc);
  const clock = window.setInterval(() => paintClock(), 200);
  draw();
  // Firebase 기기는 열쇠 없이 토큰만 있어 returning이 거짓으로 온다.
  // 이 방에 앉았던 기록이 있으면 새로고침·화면 잠금 뒤에도 그 자리로 되돌린다.
  const sameRoomSeat = !!saved && saved.token === ident.token && saved.code === code;
  if (code.length === 4) void connect(returning || sameRoomSeat);

  return () => {
    window.clearInterval(clock);
    window.clearTimeout(holdTimer);
    el.removeEventListener('click', onClick);
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('keydown', onKey);
    el.removeEventListener('pointercancel', onCancel);
    el.removeEventListener('input', onInput);
    window.removeEventListener('keydown', onEsc);
    offPublic();
    offSecret();
    offNotice();
    audio.stop();
    player.destroy();
  };

  /** 이번 판을 가리키는 열쇠. 다시 하기를 하면 바뀐다. */
  function gameKey(): string {
    if (!pub || !self) return '';
    return `${pub.roomCode}:${self.seat}:${self.role ?? ''}:${self.directive?.text ?? ''}:${pub.day <= 1 ? 'first' : ''}`;
  }

  function needsRoleCheck(): boolean {
    if (!pub || !self || !self.joined || self.spectate || !self.role) return false;
    if ((pub.phase !== 'day' && pub.phase !== 'night') || pub.day !== 1) return false;
    return seenRole() !== gameKey();
  }

  /** 위쪽 참가자 카드를 누르면 단계에 맞는 일을 한다. */
  function tapCard(seat: number) {
    if (!pub || !self || busy || covered || needsRoleCheck() || !Number.isInteger(seat)) return;
    const kind = effectiveActKind(pub, self);
    if (kind === 'vote') {
      busy = true;
      player.submit({ type: 'vote', seat: self.seat, target: seat });
      draw();
      return;
    }
    if (kind === 'kill' || kind === 'protect' || kind === 'investigate' || kind === 'ack') {
      if (self.ack != null) return;
      busy = true;
      player.submit({ type: 'night', seat: self.seat, target: seat });
      draw();
      return;
    }
    if (self.alive && canMarkSuspect(pub.phase) && seat !== self.seat && pub.seats[seat]?.alive) {
      player.setSuspect(seat);
    }
  }

  /** 다음 단계가 되면 폰에서 번개가 치고 천둥이 울리고 진동한다. */
  function alertPhase() {
    if (!self?.joined) return;
    try {
      navigator.vibrate?.([220, 90, 320]);
    } catch {
      /* 진동을 지원하지 않는 기기 */
    }
    if (!phoneMuted) audio.thunder();
    const flash = el.querySelector<HTMLElement>('[data-flash]');
    if (flash) {
      flash.classList.remove('is-thunder');
      void flash.offsetWidth;
      flash.classList.add('is-thunder');
      window.setTimeout(() => flash.classList.remove('is-thunder'), 950);
    }
  }

  async function connect(autoSeat: boolean) {
    notice = '';
    busy = true;
    draw();
    const error = await player.watch(code);
    busy = false;
    if (error) {
      notice = error;
      draw();
      return;
    }
    if (autoSeat) await sit(saved?.token === ident.token ? saved.seat : 0, saved?.name ?? '');
    else draw();
  }

  async function sit(seat: number, name = '') {
    busy = true;
    notice = '';
    draw();
    const error = await player.join(seat, name);
    busy = false;
    if (error) notice = error;
    draw();
  }

  function remember() {
    if (!self?.joined || !code || !pub) return;
    rememberSeat({
      token: ident.token,
      key: ident.key,
      code,
      seat: self.seat,
      name: pub.seats[self.seat]?.name ?? `${self.seat + 1}번`,
    });
  }

  function commitName() {
    if (!self) return;
    const input = el.querySelector<HTMLInputElement>('#seat-name');
    const raw = nameUi.draft ?? input?.value ?? '';
    nameUi = onNameCommitStart(nameUi, raw, self.seat);
    notice = nameUi.notice;
    if (!nameUi.pending) {
      draw();
      return;
    }
    player.chooseName(nameUi.pending);
    draw();
  }

  function requestLeave() {
    if (!self?.joined || pub?.phase !== 'lobby') return;
    if (typeof window.confirm === 'function' && !window.confirm(LEAVE_CONFIRM)) return;
    notice = '자리를 비우는 중…';
    player.leave();
    draw();
  }

  function draw() {
    const oldFeed = el.querySelector<HTMLElement>('[data-log-feed]');
    const stick = !oldFeed || oldFeed.scrollHeight - oldFeed.scrollTop - oldFeed.clientHeight < 40;
    const oldTop = oldFeed?.scrollTop ?? 0;
    const nameFocus = document.activeElement?.id === 'seat-name' ? (document.activeElement as HTMLInputElement) : null;
    const nameCaret = nameFocus?.selectionStart ?? null;
    const ghost = self?.spectate === true;
    const key = sceneKey(pub);
    // 게임 중에는 배경 그림을 탁자 칸 안에 꽉 채워 그린다(오른쪽·아래 내 화면에 가려 잘리지 않게).
    const split = !!pub && self?.joined === true && pub.phase !== 'lobby';
    el.className = `screen screen-player scene-${key}${ghost ? ' is-ghost' : ''}${split ? ' has-split' : ''}`;
    el.innerHTML = `${split ? '' : backdropHtml(key)}<canvas class="rain" data-rain aria-hidden="true"></canvas><div class="flash" data-flash></div><div class="scan"></div><div class="vignette"></div><div class="player-sheet">${body()}</div>${omenHtml()}${manualDialogHtml()}`;
    if (lastScene && lastScene !== key) runMosaic(el);
    lastScene = key;
    mountRain(el.querySelector('canvas[data-rain]'), key);
    stamp();
    const nameInput = document.getElementById('seat-name') as HTMLInputElement | null;
    if (nameInput && nameUi.draft != null) nameInput.value = nameUi.draft;
    if (nameInput && nameCaret != null) {
      nameInput.focus();
      nameInput.setSelectionRange(nameCaret, nameCaret);
    }
    syncManualDialog(el, manual);
    const newFeed = el.querySelector<HTMLElement>('[data-log-feed]');
    if (newFeed) newFeed.scrollTop = stick ? newFeed.scrollHeight : oldTop;
  }

  function stamp() {
    el.dataset.phase = pub?.phase ?? '';
    el.dataset.seat = self ? String(self.seat) : '';
    el.dataset.spectate = self?.spectate ? 'true' : 'false';
    const kind = effectiveActKind(pub, self);
    el.dataset.canAct = kind !== 'none' ? 'true' : 'false';
    el.dataset.actKind = kind;
    el.dataset.view = pub ? face : '';
    el.dataset.alive = self?.alive ? 'true' : 'false';
    el.dataset.card = cardOpen ? 'open' : 'closed';
    el.dataset.ready = self && pub?.seats[self.seat]?.ready ? 'true' : 'false';
  }

  function body(): string {
    if (!pub) return codeForm();
    if (self?.joined && pub.phase !== 'lobby') return splitView();
    const acting = effectiveActKind(pub, self) !== 'none';
    const main = face === 'board' ? boardPocket(pub, Date.now(), acting ? '<p class="pip">개인 화면에서 고르세요.</p>' : '') : !self?.joined ? seatPicker() : covered ? cover() : personal();
    return `${viewSwitch()}${main}`;
  }

  /** 게임 중 화면: 위(가로면 왼쪽)는 참가자 카드, 아래(가로면 오른쪽)는 내 화면. 전환 없이 둘 다 보인다. */
  function splitView(): string {
    if (!pub || !self) return '';
    const gate = needsRoleCheck();
    // 직업 카드를 읽을 때는 내 화면을 넉넉하게 연다(지령 경고와 확인 단추까지 한눈에).
    return `<div class="split ${gate ? 'is-gate' : cardOpen ? 'is-card' : ''}" data-split>
      <section class="split-board" aria-label="참가자">
        ${backdropHtml(sceneKey(pub))}
        ${pub.phase === 'roulette' ? `<div class="board-roulette">${rouletteSceneHtml(pub)}<p class="board-roulette-cap"><b>${esc(pub.caption)}</b><span>${esc(pub.subcaption)}</span></p></div>` : roundTable()}
      </section>
      <section class="split-me ${logHidden || gate ? 'is-log-hidden' : ''}" aria-label="내 화면">
        ${gate ? '' : logPanel()}
        <div class="me-info" aria-label="내 정보">
          ${gate ? `${meHead()}${roleReveal()}` : covered ? `${meHead()}${cover()}` : myPanel()}
        </div>
      </section>
    </div>`;
  }

  /** 원탁: 나는 맨 아래, 나머지는 시계 방향으로 둘러앉는다. 가운데에 단계와 시간. */
  function roundTable(): string {
    if (!pub || !self) return '';
    const seats = joinedSeats();
    const n = seats.length;
    const mine = Math.max(0, seats.indexOf(self.seat));
    const size = n <= 8 ? 'is-roomy' : n <= 12 ? 'is-mid' : 'is-tight';
    const cards = seats
      .map((index, order) => {
        const angle = Math.PI / 2 + ((order - mine) * 2 * Math.PI) / n;
        const x = 50 + 41 * Math.cos(angle);
        const y = 50 + 40 * Math.sin(angle);
        // 말풍선은 탁자 칸 밖으로 나가지 않게: 위쪽 자리는 아래로, 가장자리 자리는 안쪽으로 연다.
        const bubble = `${y < 45 ? 'is-below' : 'is-above'} ${x < 32 ? 'is-from-left' : x > 68 ? 'is-from-right' : ''}`;
        return seatCard(index, `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`, bubble);
      })
      .join('');
    const clock = clockOf(pub, Date.now());
    const cast =
      pub.phase === 'vote'
        ? `${pub.voteCast ?? 0}/${pub.alive} 투표`
        : pub.phase === 'night'
          ? `${pub.nightCast ?? 0}/${pub.alive} 완료`
          : canAgreeNext(pub.phase)
            ? `넘어가기 ${nextAgreeTally(pub).agree}/${nextAgreeTally(pub).need}`
            : `${pub.alive}명 남음`;
    return `<div class="round-table ${size}" data-count="${n}">
      <div class="table-top">
        <b>${esc(phaseLabel(pub))}</b>
        ${clock ? `<em class="${clock.low ? 'is-low' : ''}"><span data-clock>${clock.text}</span>초</em>` : ''}
        <small>${esc(cast)}</small>
      </div>
      ${cards}
    </div>`;
  }

  function joinedSeats(): number[] {
    if (!pub) return [];
    const seats = Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []);
    return seats.flatMap((seat, index) => (seat?.joined ? [index] : []));
  }

  /** 내 이름과 하루의 흐름을 한 덩어리로. */
  function meHead(): string {
    if (!pub || !self) return '';
    const seat = pub.seats[self.seat];
    return `<header class="me-head">
      <span class="me-name"><img src="${seatIcon(seat, self.seat)}" alt=""><b>${esc(seat?.name ?? '')}</b></span>
      ${stepTrack()}
    </header>`;
  }

  /** 자주 쓰는 단추를 한곳에 모은 묶음. */
  function toolGrid(): string {
    if (!self) return '';
    const role = self.role && !self.spectate
      ? `<button type="button" data-act="toggle-card" aria-pressed="${cardOpen}">${cardOpen ? '직업 접기' : '내 직업·지령'}</button>
         <button type="button" data-act="cover">화면 가리기</button>`
      : '';
    return `<div class="tool-grid">
      ${role}
      <button type="button" data-act="phone-sound" aria-pressed="${!phoneMuted}">${phoneMuted ? '소리 꺼짐' : '소리 켜짐'}</button>
      ${manualButtonHtml()}
    </div>`;
  }

  /** 하루의 흐름. 지금 어디쯤인지 보여 준다. */
  function stepTrack(): string {
    if (!pub || pub.phase === 'ended') return '';
    const steps: Array<[string, string[]]> = [
      ['밤', ['night']],
      ['아침', ['morning']],
      ['낮 토론', ['day']],
      ['투표', ['vote', 'reveal', 'roulette']],
    ];
    const at = steps.findIndex(([, phases]) => phases.includes(pub!.phase));
    return `<ol class="step-track">${steps
      .map(([label], index) => `<li class="${index === at ? 'is-on' : index < at ? 'is-done' : ''}">${label}</li>`)
      .join('')}</ol>`;
  }

  function seatCard(index: number, place = '', bubble = ''): string {
    if (!pub || !self) return '';
    const seat = pub.seats[index];
    const kind = effectiveActKind(pub, self);
    const gone = !seat.alive;
    let pick = false;
    let tag = '';
    if (kind === 'vote' && self.vote === index) {
      pick = true;
      tag = '내 표';
    } else if (pub.phase === 'night' && self.pick === index) {
      pick = true;
      tag = self.ack != null ? '확정' : '고름';
    } else if ((pub.phase === 'day' || pub.phase === 'vote') && self.suspect === index && kind !== 'vote') {
      pick = true;
      tag = '내 의심';
    }
    const fellow = (board?.members ?? self.fellows ?? []).some((f) => f.seat === index) && index !== self.seat;
    const tappable = !gone && !needsRoleCheck() && cardTappable(index);
    const marks = suspectMarksHtml(pub, index);
    return `<button type="button" class="seat-card ${pick ? 'is-pick' : ''} ${gone ? 'is-gone' : ''} ${index === self.seat ? 'is-me' : ''} ${fellow ? 'is-fellow' : ''}" data-seat-card="${index}" style="${place}" ${tappable ? '' : 'disabled'} ${tag ? `data-tag="${tag}"` : ''} aria-pressed="${pick}">
      ${marks}
      ${bubbleFor(index, bubble)}
      ${index === self.seat ? '<i class="me-tag">나</i>' : fellow ? '<i class="me-tag is-fellow">같은 편</i>' : ''}
      <img src="${seatIcon(seat, index)}" alt="">
      <span>${esc(seat.name)}</span>
      ${gone ? '<small>떠남</small>' : ''}
    </button>`;
  }

  /** 방금 말한 AI 카드 옆의 말풍선. 가장 최근 두 마디만, 6초 동안. */
  function bubbleFor(index: number, where: string): string {
    if (!pub) return '';
    const now = Date.now();
    const fresh = (pub.botTalk ?? []).filter((line) => now - line.at <= 5000 && line.key.endsWith(`:${pub!.day}`)).slice(-1);
    const last = [...fresh].reverse().find((line) => line.seat === index);
    if (!last) return '';
    return `<i class="talk-bubble ${where}">${esc(last.text)}</i>`;
  }

  function cardTappable(index: number): boolean {
    if (!pub || !self || !self.alive || self.spectate || busy || covered) return false;
    const kind = effectiveActKind(pub, self);
    if (kind === 'vote') return true;
    if (kind === 'kill' || kind === 'protect' || kind === 'investigate' || kind === 'ack') return self.ack == null;
    if (canMarkSuspect(pub.phase)) return index !== self.seat;
    return false;
  }

  /** 첫 밤: 무엇보다 먼저 내 직업을 확인한다. */
  /** 마피아 지령. 어기면 어떻게 되는지 크게 경고한다. */
  function directiveCard(text: string): string {
    if (!text) return '';
    const fails = self?.directive?.fails ?? 0;
    const oneLeft = fails % 2 === 1;
    return `<div class="directive-card ${oneLeft ? 'is-last' : ''}" data-directive>
      <p class="dc-title">☠ 마피아 공통 지령</p>
      <p class="dc-text directive">오늘의 지령: ${esc(text)}</p>
      <p class="dc-warn">지령을 어기면 <b>실패</b>! 실패가 두 번 쌓이면 러시안 룰렛이 돌고 <b>마피아 한 명이 죽습니다.</b></p>
      <p class="dc-count">지금까지 실패 <b>${fails}</b>번${oneLeft ? ' · <em>한 번만 더 어기면 룰렛!</em>' : ''}</p>
    </div>`;
  }

  function roleReveal(): string {
    if (!self || !self.role) return '';
    const role = roleDef(self.role);
    const directive = board?.directiveText ?? self.directive?.text ?? '';
    const fellows = (board?.members ?? self.fellows ?? []).filter((fellow) => fellow.seat !== self!.seat);
    return `<section class="role-reveal" data-role-reveal>
      <p class="guide"><b>먼저</b>내 직업을 확인하세요. 옆 사람에게 보이지 않게!</p>
      <div class="role-face role-${self.role}">
        <p class="role-name">${esc(role.name)}</p>
        <p>${esc(role.blurb)}</p>
        ${fellows.length ? `<p class="fellow-line">같은 편: ${fellows.map((f) => esc(f.name)).join(', ')}</p>` : ''}
        ${directiveCard(directive)}
      </div>
      <button type="button" class="primary big" data-act="role-seen">확인했어요</button>
    </section>`;
  }

  /** 아래 내 화면: 지금 할 일 한 줄 → 내 선택 → 버튼 → 내 직업 카드. */
  function myPanel(): string {
    if (!pub || !self) return '';
    if (self.spectate) return `${meHead()}${guideLine()}${toolGrid()}${spectator()}`;
    return `${meHead()}
      ${guideLine()}
      ${choiceEcho()}
      ${actionButtons()}
      ${agreeButton()}
      ${roleMini()}
      ${toolGrid()}
      ${newsHtml()}
      ${morningCard()}
      ${nightCard()}
      ${endedBanner()}
      ${endedGuesses()}
      ${note()}`;
  }

  /** TV 없이 폰만으로 해도 알 수 있게, 아침 결과·표 결과·승패 자막을 내 화면에도 보여 준다. */
  function newsHtml(): string {
    if (!pub) return '';
    const show = pub.phase === 'morning' || pub.phase === 'day' || pub.phase === 'vote' || pub.phase === 'reveal' || pub.phase === 'roulette' || pub.phase === 'ended';
    if (!show) return '';
    // 해설·대화는 왼쪽 기록창에 있다. 여기에는 표 숫자와 공개된 직업만 둔다.
    const lines = pub.phase === 'ended' ? `<b>${esc(pub.caption)}</b><span>${esc(pub.winReason)}</span>` : '';
    const votes = pub.phase === 'reveal' ? voteHtml(pub) : '';
    const roles =
      pub.phase === 'ended'
        ? `<ul class="reveal-roles">${(pub.revealedRoles ?? [])
            .map((row) => `<li><span>${esc(pub!.seats[row.seat]?.name ?? '')}</span><em>${esc(roleName(row.role))}</em></li>`)
            .join('')}</ul>`
        : '';
    if (!lines && !votes && !roles) return '';
    return `<section class="news" data-news>${lines}${votes}${roles}</section>`;
  }

  function guideLine(): string {
    const text = guideText();
    return text ? `<p class="guide"><b>지금</b>${esc(text)}</p>` : '';
  }

  function guideText(): string {
    if (!pub || !self) return '';
    if (pub.phase === 'ended') return statusLine();
    if (self.spectate) return '쉿… 당신은 유령입니다. 말하지 말고 지켜보세요.';
    const kind = effectiveActKind(pub, self);
    if (pub.phase === 'night') {
      if (self.ack != null) return '확인 완료! 다른 친구들을 기다려요.';
      const title = nightTitleOf(pub, self);
      return self.pick == null ? `${title} 카드를 누르세요.` : '확인을 누르세요. 바꾸려면 다른 카드.';
    }
    if (pub.phase === 'morning') return '아침 결과를 보고 \'다음 단계로\'.';
    if (pub.phase === 'day') return self.alive ? '테이블 위에서 의심 가는 사람을 찍으세요.' : '조용히 지켜봐요.';
    if (kind === 'vote') return self.vote == null ? '떠나보낼 사람 카드를 누르세요.' : '투표했어요. 다른 카드를 누르면 바뀌어요.';
    if (pub.phase === 'vote') return '투표가 끝나기를 기다려요.';
    if (pub.phase === 'reveal') return '표가 하나씩 공개돼요.';
    if (pub.phase === 'roulette') return '마피아가 지령을 두 번 어겼어요. 러시안 룰렛!';
    return '';
  }

  function choiceEcho(): string {
    if (!pub || !self) return '';
    const name = (seat: number | null | undefined) => (seat == null || seat < 0 ? '' : pub!.seats[seat]?.name ?? '');
    if (pub.phase === 'vote' && effectiveActKind(pub, self) === 'vote') {
      if (self.vote == null) return '<p class="echo is-empty">아직 투표 안 함</p>';
      const who = self.vote === ABSTAIN_TARGET ? '기권' : name(self.vote);
      return `<p class="echo" data-vote-echo>내 표 → <b>${esc(who)}</b></p>`;
    }
    if (pub.phase === 'night' && self.alive) {
      if (self.pick == null) return '';
      return `<p class="echo" data-night-echo>${esc(nightTitleOf(pub, self))} → <b>${esc(name(self.pick))}</b>${self.ack != null ? ' · 확정' : ''}</p>`;
    }
    if ((pub.phase === 'day' || pub.phase === 'vote') && self.alive && self.suspect != null && self.suspect >= 0) {
      return `<p class="echo">내 의심 → <b>${esc(name(self.suspect))}</b><small>같은 카드를 다시 누르면 지워져요</small></p>`;
    }
    return '';
  }

  function agreeButton(): string {
    if (!pub || !self || !self.alive || self.spectate || !canAgreeNext(pub.phase)) return '';
    const mine = pub.nextReady?.[self.seat] === true;
    const tally = nextAgreeTally(pub);
    return `<button type="button" class="agree-next ${mine ? 'is-on' : ''}" data-act="agree-next" aria-pressed="${mine}">
      <b>${mine ? '✓ 다음 단계 동의함' : '다음 단계로 ▶'}</b>
      <small>${tally.agree}/${tally.alive}명 동의 · ${tally.need}명이 누르면 바로 넘어가요${mine ? ' · 다시 누르면 취소' : ''}</small>
    </button>`;
  }

  function actionButtons(): string {
    if (!pub || !self) return '';
    const kind = effectiveActKind(pub, self);
    if (kind === 'vote') {
      return `<button type="button" class="target abstain ${self.vote === ABSTAIN_TARGET ? 'is-on' : ''}" data-target="${ABSTAIN_TARGET}">기권하기</button>`;
    }
    if (kind === 'kill' || kind === 'protect' || kind === 'investigate' || kind === 'ack') {
      const confirmed = self.ack != null;
      const peers = nightPeerLine();
      const order = self.role === 'mafia' && self.alive ? directiveCard(board?.directiveText ?? self.directive?.text ?? '') : '';
      return `${order}${peers !== '&nbsp;' ? `<p class="night-peers">같은 편 고른 것: ${peers}</p>` : ''}
        <button type="button" class="primary big night-confirm" data-act="night-confirm" ${self.pick == null || confirmed ? 'disabled' : ''}>${confirmed ? '확인 완료' : '확인'}</button>`;
    }
    return '';
  }

  function roleMini(): string {
    if (!self || !self.role) return '';
    const role = roleDef(self.role);
    if (!cardOpen) return '';
    const directive = board?.directiveText ?? self.directive?.text ?? '';
    const fellows = (board?.members ?? self.fellows ?? []).filter((fellow) => fellow.seat !== self!.seat);
    return `<section class="role-face role-${self.role}" data-role-card>
      <p class="role-name">${esc(role.name)}</p>
      <p>${esc(role.blurb)}</p>
      ${fellows.length ? `<p class="fellow-line">같은 편: ${fellows.map((f) => esc(f.name)).join(', ')}</p>` : ''}
      ${directiveCard(directive)}
      ${self.investigation && pub?.phase !== 'night' ? `<p class="finding">${esc(self.investigation.name)} 님은 ${self.investigation.mafia ? '마피아입니다' : '마피아가 아닙니다'}.</p>` : ''}
    </section>`;
  }

  function viewSwitch(): string {
    const pip = effectiveActKind(pub, self) !== 'none' && face === 'board' ? '<b class="turn-pip">확인</b>' : '';
    return `<nav class="view-switch" aria-label="화면 전환">
      <button type="button" data-view="self" class="${face === 'self' ? 'is-on' : ''}" aria-pressed="${face === 'self'}">개인 화면${pip}</button>
      <button type="button" data-view="board" class="${face === 'board' ? 'is-on' : ''}" aria-pressed="${face === 'board'}">보드 화면</button>
      <button type="button" data-act="rain">${rainLabel()}</button>
      ${manualButtonHtml()}
    </nav>`;
  }

  function codeForm(): string {
    return `<header class="player-top"><p>입장</p><h1>방 코드</h1></header>
      <input id="room-code-input" inputmode="numeric" maxlength="4" value="${esc(code)}" aria-label="방 코드" placeholder="숫자 4자리">
      <button class="primary big" data-act="enter-code">들어가기</button>
      ${manualButtonHtml()}
      ${note()}`;
  }

  function seatPicker(): string {
    if (!pub) return '';
    const seats = (Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []))
      .map((seat, index) => `<button class="seat-pick" data-seat-pick="${index}" ${seat?.joined ? 'disabled' : ''}>
          <img src="${seatIcon(seat, index)}" alt="">
          <span>${index + 1}번</span>
          <small>${seat.joined ? esc(seat.name) : '빈 자리'}</small>
        </button>`)
      .join('');
    return `<header class="player-top"><p>방 ${esc(pub.roomCode)}</p><h1>자리 고르기</h1></header>
      <div class="seat-grid">${seats}</div>
      ${note()}`;
  }

  function cover(): string {
    return `<section class="cover-screen"><p>내 화면을 가렸어요. 탁자는 그대로 보여요.</p><button class="primary big" data-act="uncover">다시 보기</button></section>`;
  }

  function personal(): string {
    if (!pub || !self) return '';
    if (self.spectate) return spectator();
    const mine = pub.seats[self.seat];
    const lobby = pub.phase === 'lobby';
    const displayName = shownSeatName(nameUi, mine?.name ?? '');
    return `<header class="player-top">
        <img class="chip" src="${seatIcon(mine, self.seat)}" alt="">
        <div><p>${esc(displayName)}</p><h1>${esc(statusLine())}</h1></div>
      </header>
      ${lobby ? seatNameField(mine?.name ?? '') : ''}
      ${lobby ? readyToggle(mine?.ready === true) : ''}
      ${lobby ? iconPicker() : ''}
      ${lobby ? leaveButton() : ''}
      ${lobby ? '' : rolePlate()}
      ${endedBanner()}
      ${morningCard()}
      ${nightCard()}
      ${suspectPrompt()}
      ${nightPrompt()}
      ${votePrompt()}
      ${endedGuesses()}
      ${lobby ? '' : '<button type="button" data-act="cover">화면 가리기</button>'}
      ${note()}`;
  }

  function rolePlate(): string {
    if (!self) return '';
    if (!cardOpen) {
      return `<button type="button" class="role-plate" data-hold>
        <strong>직업 카드</strong>
        <span>길게 누르거나 탭하세요. 같은 시간에 직업이 보입니다. 옆 사람에게 보이지 않게 가리세요.</span>
        ${effectiveActKind(pub, self) !== 'none' && effectiveActKind(pub, self) !== 'vote' ? '<em>지금 고를 수 있습니다.</em>' : ''}
      </button>`;
    }
    const role = self.role ? roleDef(self.role) : null;
    const directive = board?.directiveText ?? self.directive?.text ?? '';
    const fellows = (board?.members ?? self.fellows ?? [])
      .map((fellow) => `<li><img src="${iconImage(fellow.icon)}" alt=""><span>${esc(fellow.name)}</span><em>${fellow.pick == null ? '생각 중' : esc(pub?.seats[fellow.pick]?.name ?? '')}</em></li>`)
      .join('');
    return `<section class="role-plate is-open" data-hold>
      <p class="role-name">${role ? esc(role.name) : '아직 밤이 아닙니다'}</p>
      <p>${role ? esc(role.blurb) : ''}</p>
      ${directive ? `<p class="directive" data-directive>${esc(directive)}</p>` : ''}
      ${self.investigation && pub?.phase !== 'night' ? `<p class="finding">${esc(self.investigation.name)} 님은 ${self.investigation.mafia ? '마피아입니다' : '마피아가 아닙니다'}.</p>` : ''}
      ${fellows ? `<h3>같은 편</h3><ul class="fellows">${fellows}</ul>` : ''}
      <button type="button" data-act="close-card">카드 닫기</button>
    </section>`;
  }

  function phaseCard(card: { title: string; kicker: string; detail: string }, kind: 'morning' | 'night'): string {
    return `<section class="morning-card" data-${kind}-card>
      <h2 class="ask">${esc(card.title)}</h2>
      <p class="morning-kicker">${esc(card.kicker)}</p>
      <p class="morning-detail">${esc(card.detail)}</p>
    </section>`;
  }

  function morningCard(): string {
    if (!pub || !self || pub.phase !== 'morning' || !self.morningCard) return '';
    return phaseCard(self.morningCard, 'morning');
  }

  function nightCard(): string {
    if (!pub || !self || pub.phase !== 'night' || !self.nightCard) return '';
    return phaseCard(self.nightCard, 'night');
  }

  function endedBanner(): string {
    if (!pub || !self || pub.phase !== 'ended') return '';
    if (!(pub.detectiveKings ?? []).includes(self.seat)) return '';
    return `<section class="king-self" data-detective-king>${esc(DETECTIVE_KING)}</section>`;
  }

  function endedGuesses(): string {
    if (!pub || pub.phase !== 'ended') return '';
    return guessBoardHtml(pub, self?.seat ?? -1);
  }

  function suspectPrompt(): string {
    if (!pub || !self || !self.alive || !canMarkSuspect(pub.phase) || pub.phase === 'vote') return '';
    return `<h2 class="ask">의심 표시</h2>
      <p class="quiet">자리를 누르면 물음표가 붙습니다. 한 사람만 고를 수 있고, 다시 누르면 해제됩니다.</p>
      ${suspectButtons()}`;
  }

  function suspectButtons(): string {
    if (!pub || !self) return '';
    const mine = self.seat;
    const seats = Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []);
    const buttons = seats
      .map((seat, index) => {
        if (!seat?.joined || !seat.alive || index === mine) return '';
        const selected = self!.suspect === index;
        return `<button type="button" class="target ${selected ? 'is-on' : ''}" data-suspect="${index}">
          ${suspectMarksHtml(pub!, index)}
          <img src="${seatIcon(seat, index)}" alt="">
          <span>${esc(seat.name)}</span>
        </button>`;
      })
      .join('');
    return `<div class="targets">${buttons}</div>`;
  }

  function nightPrompt(): string {
    if (!pub || !self) return '';
    const kind = effectiveActKind(pub, self);
    if (kind !== 'kill' && kind !== 'protect' && kind !== 'investigate' && kind !== 'ack') return '';
    const title = nightTitleOf(pub, self);
    const echo = nightConfirmLabel(pub, self);
    const peers = nightPeerLine();
    const confirmed = self.ack != null;
    return `<h2 class="ask">${esc(title)}</h2>
      <p class="night-peers">${peers}</p>
      ${echo ? `<p class="vote-echo" data-night-echo>${esc(echo)}</p>` : '<p class="vote-echo is-empty">&nbsp;</p>'}
      ${targetButtons()}
      <button type="button" class="primary night-confirm" data-act="night-confirm" ${self.pick == null || confirmed ? 'disabled' : ''}>확인</button>`;
  }

  function nightPeerLine(): string {
    if (!pub || !self || self.role !== 'mafia') return '&nbsp;';
    const fellows = (board?.members ?? self.fellows ?? []).filter((fellow) => fellow.seat !== self!.seat);
    if (!fellows.length) return '&nbsp;';
    return fellows
      .map((fellow) => {
        const mark = fellow.pick == null ? '생각 중' : pub!.seats[fellow.pick]?.name ?? '';
        return `${esc(fellow.name)} → ${esc(mark)}`;
      })
      .join(' · ');
  }

  function votePrompt(): string {
    if (!pub || !self || effectiveActKind(pub, self) !== 'vote') return '';
    const echo = voteConfirmLabel(pub, self);
    return `<h2 class="ask">누구를 지목할까요</h2>
      ${echo ? `<p class="vote-echo" data-vote-echo>${esc(echo)}</p>` : ''}
      ${targetButtons()}
      <button type="button" class="target abstain ${self.vote === ABSTAIN_TARGET ? 'is-on' : ''}" data-target="${ABSTAIN_TARGET}">기권</button>`;
  }

  function targetButtons(): string {
    if (!pub || !self) return '';
    const mine = self;
    const kind = effectiveActKind(pub, self);
    const seats = Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []);
    const buttons = seats
      .map((seat, index) => {
        if (!seat?.joined || !seat.alive) return '';
        const selected = kind === 'vote' ? mine.vote === index : mine.pick === index;
        const locked = kind !== 'vote' && mine.ack != null;
        const suspect = kind === 'vote' && index !== mine.seat
          ? `<span class="suspect-toggle ${mine.suspect === index ? 'is-on' : ''}" data-suspect="${index}" role="button" aria-label="의심 표시">?</span>`
          : '';
        return `<button type="button" class="target ${selected ? 'is-on' : ''}" data-target="${index}" ${locked ? 'disabled' : ''}>
          ${suspectMarksHtml(pub!, index)}
          <img src="${seatIcon(seat, index)}" alt="">
          <span>${esc(seat.name)}</span>
          ${suspect}
        </button>`;
      })
      .join('');
    return `<div class="targets">${buttons}</div>`;
  }

  function spectator(): string {
    const roles = (dossier?.roles ?? [])
      .map((row) => `<li class="${row.alive ? '' : 'is-gone'}"><img src="${iconImage(row.icon)}" alt=""><span>${esc(row.name)}</span><em>${esc(roleDef(row.role).name)}</em></li>`)
      .join('');
    const nights = (dossier?.nights ?? [])
      .map((row) => `<li>${nightNumber(row.day)}번째 밤 · ${esc(row.roleName)} ${esc(row.actorName)} → ${esc(row.targetName)} ${esc(row.action)}${row.note ? ` · ${esc(row.note)}` : ''}</li>`)
      .join('');
    const orders = (dossier?.directives ?? [])
      .map((row) => `<li>${esc(row.text)} <em>${row.success ? '성공' : '실패'}</em></li>`)
      .join('');
    return `<section class="spectate">
      <p class="warn">이곳은 관전입니다. 직업과 밤의 일을 소리 내어 말하지 마세요.</p>
      <h2>모두의 직업</h2>
      <ul class="fellows">${roles || '<li>기록을 불러오는 중입니다.</li>'}</ul>
      <h2>밤의 일</h2>
      <ul class="log">${nights || '<li>아직 없습니다.</li>'}</ul>
      ${orders ? `<h2>판정된 지령</h2><ul class="log">${orders}</ul>` : ''}
      ${pub?.phase === 'ended' ? guessBoardHtml(pub, self?.seat ?? -1) : ''}
    </section>`;
  }

  function seatNameField(mine: string): string {
    const shown = shownSeatName(nameUi, mine);
    return `<div class="seat-name">
      <label for="seat-name">이름</label>
      <span class="name-row">
        <input id="seat-name" data-seat-name maxlength="8" value="${esc(shown)}" aria-label="이름" autocomplete="off">
        <button type="button" class="primary" data-act="name-commit">정하기</button>
      </span>
    </div>`;
  }

  function readyToggle(ready: boolean): string {
    return ready
      ? `<button type="button" class="primary" data-act="ready-off">준비 취소</button>`
      : `<button type="button" class="primary" data-act="ready-on">준비</button>`;
  }

  function leaveButton(): string {
    return `<button type="button" data-act="leave">나가기</button>`;
  }

  function iconPicker(): string {
    if (!pub || !self || pub.phase !== 'lobby') return '';
    const mine = pub.seats[self.seat]?.icon ?? self.seat + 1;
    const buttons = ICON_NAMES.map((name, index) => {
      const id = index + 1;
      const taken = (Array.isArray(pub!.seats) ? pub!.seats : []).some((seat, seatIndex) => seatIndex !== self!.seat && seat?.icon === id);
      return `<button type="button" class="icon-choice${id === mine ? ' is-mine' : ''}" data-icon="${id}" ${taken ? 'disabled' : ''} aria-label="${name}">
        <img src="${iconImage(id)}" alt=""><small>${name}</small>
      </button>`;
    }).join('');
    return `<section class="icon-picker"><h2>아이콘</h2><div class="icon-grid">${buttons}</div></section>`;
  }

  function statusLine(): string {
    if (!pub || !self) return '';
    if (cardOpen && self.role) return roleDef(self.role).name;
    if (pub.phase === 'lobby') return pub.seats[self.seat]?.ready ? '준비완료' : '선생님을 기다립니다';
    if (pub.phase === 'ended') {
      if ((pub.detectiveKings ?? []).includes(self.seat)) return DETECTIVE_KING;
      return pub.winner === 'mafia' ? '마피아 승리' : '시민 승리';
    }
    const kind = effectiveActKind(pub, self);
    if (kind === 'vote') return self.vote == null ? '투표할 시간' : '투표를 바꿀 수 있습니다';
    if (kind !== 'none') return '지금 확인하세요';
    if (pub.phase === 'night') return '지금 확인하세요';
    if (pub.phase === 'day') return '낮 토론';
    if (pub.phase === 'vote') return '투표를 마쳤습니다';
    if (pub.phase === 'reveal') return '표가 드러납니다';
    if (pub.phase === 'roulette') return '교실 화면을 보세요';
    return '교실 화면을 보세요';
  }

  function note(): string {
    return notice ? `<p class="warning">${esc(notice)}</p>` : '';
  }

  function paintClock() {
    if (!pub) return;
    const node = el.querySelector<HTMLElement>('[data-clock]');
    const bar = el.querySelector<HTMLElement>('[data-clock-bar]');
    if (!node || pub.phaseEndsAt == null || pub.phaseDurationMs <= 0) return;
    const left = Math.max(0, pub.phaseEndsAt - Date.now());
    node.textContent = String(Math.ceil(left / 1000));
    if (bar) bar.style.width = `${Math.min(100, (left / pub.phaseDurationMs) * 100)}%`;
  }
}
