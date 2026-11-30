import QRCode from 'qrcode';
import { sceneSrc } from '../assets';
import { END_GAME_CONFIRM } from '../sync/end-game';
import { MansionAudio } from '../audio/mansion';
import { readyTally, startBlockReason, tensionOf, validateSeatName, type ConfigPatch } from '../game/engine';
import type { GameState } from '../game/types';
import type { HostHandle } from '../sync/types';
import { ManualSession, manualButtonHtml, manualDialogHtml, openManual, syncManualDialog } from './manual';
import { narrationHtml, nightCastHtml, settingsHtml, stageFrame, survivorHtml, voteCastHtml, voteHtml } from './markup';
import { announceOnce } from './narrate';
import { cycleRain, mountRain, rainLabel } from './rain';
import { runMosaic } from './scene';
import { esc } from './text';

const VOLUME_KEY = 'mafia-volume';
const MUTE_KEY = 'mafia-muted';

function roomUrl(code: string): string {
  const url = new URL(import.meta.env.BASE_URL, location.origin);
  url.searchParams.set('room', code);
  if (new URLSearchParams(location.search).get('local') === '1') url.searchParams.set('local', '1');
  url.hash = '#play';
  return url.toString();
}

export function mountHost(el: HTMLElement, host: HostHandle): () => void {
  const audio = new MansionAudio();
  let volume = Number(localStorage.getItem(VOLUME_KEY) ?? '70');
  if (!Number.isFinite(volume)) volume = 70;
  let muted = localStorage.getItem(MUTE_KEY) === '1';
  audio.setVolume(volume / 100);
  audio.setMuted(muted);
  let qrCode = '';
  let qrImage = '';
  let notice = '';
  let lastScene = '';
  let lastRoulette = '';
  let lastBackdrop = '';
  let lastNarration = '';
  const nameDrafts = new Map<number, string>();
  const manual = new ManualSession();

  audio.onFlash = () => {
    el.querySelector('[data-flash]')?.classList.add('is-on');
    window.setTimeout(() => el.querySelector('[data-flash]')?.classList.remove('is-on'), 180);
  };

  const onClick = (event: Event) => {
    audio.unlock();
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act], [data-release], [data-name-commit]');
    if (!target) return;
    const act = target.dataset.act;
    if (act === 'create-room') void host.createRoom();
    if (act === 'start') host.start();
    if (act === 'skip') host.skip();
    if (act === 'end-game') {
      if (typeof window.confirm === 'function' && !window.confirm(END_GAME_CONFIRM)) return;
      void host.endGame();
      return;
    }
    if (act === 'recommend') host.applyRecommendation();
    if (act === 'rematch') host.rematch();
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
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      draw();
    }
    if (act === 'rain') {
      cycleRain();
      draw();
    }
    if (target.dataset.release != null) host.release(Number(target.dataset.release));
  };
  const onInput = (event: Event) => {
    const input = event.target as HTMLInputElement;
    if (input.dataset.nameSeat != null) {
      nameDrafts.set(Number(input.dataset.nameSeat), input.value);
      return;
    }
    if (input.dataset.volume != null) {
      volume = Number(input.value);
      audio.setVolume(volume / 100);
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
  const offState = host.onState(() => draw());
  const offNotice = host.onNotice((message) => {
    notice = message;
    draw();
  });
  const clock = window.setInterval(() => paintClock(), 200);
  draw();

  return () => {
    window.clearInterval(clock);
    el.removeEventListener('click', onClick);
    el.removeEventListener('input', onInput);
    el.removeEventListener('keydown', onKey);
    el.removeEventListener('submit', preventSubmit);
    offState();
    offNotice();
    audio.stop();
    host.destroy();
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
    el.className = 'screen screen-host';
    el.innerHTML = (state ? boardHtml(state) : createHtml()) + manualDialogHtml();
    stamp(state);
    syncAudio(state);
    if (state) lastNarration = announceOnce(lastNarration, state.public, muted);
    for (const [seat, draft] of [...nameDrafts]) {
      const saved = state?.public.seats[seat]?.name;
      const checked = validateSeatName(draft, seat);
      if (!('error' in checked) && saved === checked.name) {
        nameDrafts.delete(seat);
        continue;
      }
      const input = el.querySelector<HTMLInputElement>(`[data-name-seat="${seat}"]`);
      if (input) input.value = draft;
    }
    if (focusId) {
      const next = document.getElementById(focusId) as HTMLInputElement | null;
      next?.focus();
      if (caret != null && next && next.type !== 'number') next.setSelectionRange(caret, caret);
    }
    const painted = el.querySelector<HTMLElement>('.stage, .title-screen');
    const backdrop = painted?.dataset.scene ?? 'lobby';
    if (painted && backdrop !== lastBackdrop) {
      if (lastBackdrop) runMosaic(painted);
      lastBackdrop = backdrop;
    }
    mountRain(el.querySelector('canvas[data-rain]'), backdrop);
    const code = state?.public.roomCode;
    if (code && code !== qrCode) {
      qrCode = code;
      void QRCode.toDataURL(roomUrl(code), { margin: 1, width: 280, color: { dark: '#1a120c', light: '#e7e1d8' } }).then((url: string) => {
        if (qrCode !== code) return;
        qrImage = url;
        const img = el.querySelector<HTMLImageElement>('[data-qr]');
        if (img) img.src = url;
      });
    } else if (qrImage) {
      const img = el.querySelector<HTMLImageElement>('[data-qr]');
      if (img) img.src = qrImage;
    }
    syncManualDialog(el, manual);
  }

  function createHtml(): string {
    return `<section class="title-screen scene-lobby" data-scene="lobby">
      ${lobbyArt()}
      <canvas class="rain" data-rain aria-hidden="true"></canvas>
      <div class="flash" data-flash></div>
      <div class="scan"></div>
      <div class="vignette"></div>
      <div class="title-copy">
        <p class="eyebrow">삼봉초 6학년</p>
        <h1>우리 반 마피아</h1>
        <p>교실 TV가 사회자입니다. 학생은 자기 기기에서만 직업을 봅니다.</p>
        <button class="primary big" data-act="create-room">방 만들기</button>
        ${manualButtonHtml()}
        <p class="mode">${host.mode === 'firebase' ? 'Firebase 연결됨' : '이 컴퓨터 시험 모드'}</p>
        ${soundHtml()}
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
          <p class="phase">방 코드</p>
          <h2 class="code">${pub.roomCode}</h2>
          <img data-qr alt="입장 QR" class="qr">
          <p class="sub">학생 기기에서 이 코드로 들어옵니다.</p>
          <p class="ready-count">${tally.ready}/${tally.joined} 준비</p>
          <button class="primary big" data-act="start" ${blocked ? 'disabled' : ''}>시작</button>
          ${blocked ? `<p class="warning" data-start-block>${esc(blocked)}</p>` : ''}
          <button type="button" data-act="end-game">게임 끝내기</button>
          ${manualButtonHtml()}
        </div>
        <aside class="rail">${settingsHtml(pub)}${soundHtml()}</aside>`,
        pub,
        now,
        false,
      );
    }
    const controls = `<div class="host-actions">
      ${pub.phase === 'ended' ? '<button class="primary" data-act="rematch">다시 하기</button>' : '<button data-act="skip">넘어가기</button>'}
      <button type="button" data-act="end-game">게임 끝내기</button>
      ${pub.phase === 'ended' ? '' : '<p class="quiet">화면이 멈추면 이 단추로 다음 단계로 강제 진행합니다.</p>'}
      ${manualButtonHtml()}
      ${soundHtml()}
      ${notice ? `<p class="warning">${esc(notice)}</p>` : ''}
    </div>`;
    return stageFrame(
      `<aside class="rail">${survivorHtml(pub)}</aside>
      ${narrationHtml(pub, now)}
      <aside class="rail">${nightCastHtml(pub)}${voteCastHtml(pub)}${voteHtml(pub)}${controls}</aside>`,
      pub,
      now,
      pub.roulette?.step === 'dark',
    );
  }

  function soundHtml(): string {
    return `<div class="sound">
      <button type="button" data-act="mute">${muted ? '소리 켜기' : '음소거'}</button>
      <button type="button" data-act="rain">${rainLabel()}</button>
      <label>TV 볼륨 <input data-volume type="range" min="0" max="100" value="${volume}"></label>
    </div>`;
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
      if (phase === 'night') audio.creak();
    }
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
    if (phase === 'day' || phase === 'vote') {
      const tension = tensionOf(state.public, Date.now());
      audio.setHeart(56 + tension * 96);
    } else audio.setHeart(0);
  }

  function paintClock() {
    const state = host.getState();
    if (!state) return;
    const clock = el.querySelector<HTMLElement>('[data-clock]');
    const bar = el.querySelector<HTMLElement>('[data-clock-bar]');
    const timer = clockOfSafe(state);
    if (clock && timer) clock.textContent = timer.text;
    if (bar && timer) bar.style.width = `${timer.ratio * 100}%`;
    const stage = el.querySelector<HTMLElement>('.stage');
    if (stage) stage.style.setProperty('--gloom', tensionOf(state.public, Date.now()).toFixed(3));
    if (state.public.phase === 'day' || state.public.phase === 'vote') {
      audio.setHeart(56 + tensionOf(state.public, Date.now()) * 96);
    }
  }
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
  return `<div class="backdrop" data-scene="lobby"><img class="backdrop-art" src="${sceneSrc('lobby')}" alt=""></div>`;
}
