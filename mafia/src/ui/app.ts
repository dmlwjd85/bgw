import { gameNames, hostMode, modeCards } from './modes';
import type { PartyMode } from '../game/types';
import { setupHome } from './home';
import { preloadArt } from '../assets';
import { MansionAudio } from '../audio/mansion';
import { connectHost, connectPlayer } from '../sync';
import { mountHost } from './host-view';
import { mountPlayer } from './player-view';
import { mountRain } from './rain';
import { reloadFresh } from './version-check';
import { installButtonHtml } from './install';
import { rolesGuideButtonHtml } from './roles-guide';
import { lockRooms, roomsLockHtml, roomsUnlocked, tryUnlockRooms } from './rooms-lock';
import { loadFirebaseSettings, wantsLocalMode } from '../sync/config';
import { freshImport } from '../stale';
import { agoText, isStale, leftText, phaseText, STALE_MS, type RoomSummary } from '../sync/room-list';
import { backdropHtml } from './scene';
import { startAmbience } from './scene';
import { keepScreenAwake } from './wake';
import { loadSavedSeat, forgetSeat } from '../sync/identity';
import { forgetMafiaTicket, mountResumeCard, playUrl } from './resume-card';

/** 연결이 이만큼 넘게 걸리면 멈춘 것으로 보고 다시 시도 버튼을 보여 준다. */
const OPEN_TIMEOUT_MS = 20000;
const RELOAD_KEY = 'mafia-open-reloaded';

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('timeout')), ms);
    work.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        window.clearTimeout(timer);
        reject(err);
      },
    );
  });
}
function reloadedOnce(): boolean {
  try {
    return sessionStorage.getItem(RELOAD_KEY) === '1';
  } catch {
    return true;
  }
}
function markReload() {
  try {
    sessionStorage.setItem(RELOAD_KEY, '1');
  } catch {
    /* 저장이 막혀도 새로 고침은 한다 */
  }
}
function forgetReload() {
  try {
    sessionStorage.removeItem(RELOAD_KEY);
  } catch {
    /* 무시 */
  }
}

export function boot(root: HTMLElement) {
  preloadArt();
  startAmbience();
  keepScreenAwake();
  let cleanup = () => {};
  let homeAudio: MansionAudio | null = null;
  let opening = 0;

  const go = () => {
    ++opening;
    root.onclick = null;
    cleanup();
    homeAudio?.stop();
    homeAudio = null;
    cleanup = () => {};
    const params = new URLSearchParams(location.search);
    const room = params.get('room');
    if (location.hash === '#solo') {
      lockRooms();
      void openHost('solo');
      return;
    }
    const party = hostMode(location.hash);
    if (!navigator.onLine && !wantsLocalMode() &&
        (room || party || params.get('role') === 'host' || ['#rooms', '#play'].includes(location.hash))) {
      offlineNotice();
      return;
    }
    if (party || params.get('role') === 'host') {
      void openHost(party ?? 'classic');
      return;
    }
    if (location.hash === '#play' || room) {
      void openPlayer(room);
      return;
    }
    if (location.hash === '#rooms') {
      void openRooms();
      return;
    }
    // 방 목록을 나오면 다시 잠근다(들어갈 때마다 비밀번호).
    lockRooms();
    root.className = 'screen screen-home';
    root.innerHTML = homeHtml();
    mountRain(root.querySelector('canvas[data-rain]'), 'lobby');
    homeAudio = new MansionAudio();
    homeAudio.onFlash = () => {
      root.querySelector('[data-flash]')?.classList.add('is-on');
      window.setTimeout(() => root.querySelector('[data-flash]')?.classList.remove('is-on'), 160);
    };
    homeAudio.setScene('lobby');
    updateNetwork();
    watchDownload();
    if (navigator.onLine && !wantsLocalMode()) void showResumeCard();
    root.onclick = (event) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
      // 화면 전환 직후 닫힐 홈 오디오는 새로 시작하지 않는다.
      if (!target?.dataset.act?.startsWith('go-') && target?.dataset.act !== 'resume-go') homeAudio?.unlock();
      if (target?.dataset.act === 'resume-go') {
        location.href = playUrl(location.pathname, target.dataset.code ?? '');
        return;
      }
      if (target?.dataset.act === 'resume-dismiss') {
        const slot = root.querySelector('[data-resume-slot]');
        if (slot) slot.innerHTML = '';
        return;
      }
      if (target?.dataset.act === 'go-solo') location.hash = '#solo';
      if (target?.dataset.act === 'go-heist') location.hash = '#heist';
      if (target?.dataset.act === 'go-host') location.hash = '#host';
      if (target?.dataset.act === 'go-play') location.hash = '#play';
      if (target?.dataset.act === 'go-rooms') location.hash = '#rooms';
    };
  };

  /** 첫 화면: 이 기기에 하던 게임이 있으면 큰 '이어하기' 카드를 보여 준다(방이 아직 있는지 읽기만 한다). */
  async function showResumeCard() {
    const slot = root.querySelector<HTMLElement>('[data-resume-slot]');
    if (!slot) return;
    let storage: Storage | null = null;
    try {
      storage = localStorage;
    } catch {
      storage = null;
    }
    const saved = loadSavedSeat();
    let databaseURL: string | null = null;
    try {
      databaseURL = (await loadFirebaseSettings())?.databaseURL ?? null;
    } catch {
      databaseURL = null;
    }
    await mountResumeCard(slot, {
      storage,
      fetchImpl: (url, init) => fetch(url, init as RequestInit),
      databaseURL,
      memo: saved ? { code: saved.code, seat: saved.seat, name: saved.name } : null,
      pathname: location.pathname,
      forget: () => {
        forgetSeat();
        forgetMafiaTicket(storage);
      },
    });
  }

  function watchDownload() {
    if (!import.meta.env.PROD || import.meta.env.VITE_BGW_APP === '1' || !('serviceWorker' in navigator)) return;
    const status = root.querySelector<HTMLElement>('[data-offline-status]');
    if (!status) return;
    status.textContent = '오프라인 준비 중';
    const scope = new URL(import.meta.env.BASE_URL, location.href).href;
    const check = async () => {
      const registration = await navigator.serviceWorker.getRegistration(scope);
      if (registration?.scope === scope && registration.active?.state === 'activated') {
        status.textContent = '오프라인 준비 완료';
        return;
      }
      if (status.isConnected && ++attempts < 30) window.setTimeout(() => void check().catch(failed), 1000);
      else failed();
    };
    const failed = () => { status.textContent = '다음 접속 때 다시 저장해요'; };
    let attempts = 0;
    void check().catch(failed);
  }

  function updateNetwork() {
    const offline = !navigator.onLine && !wantsLocalMode();
    const label = root.querySelector<HTMLElement>('[data-network]');
    if (!label) return;
    label.textContent = offline ? '인터넷 없이 AI와 놀 수 있어요. 친구와 하려면 연결해 주세요.' : '친구와 함께라면 각자 휴대폰을 준비해요.';
    root.querySelectorAll<HTMLButtonElement>('[data-online]').forEach(button => { button.disabled = offline; });
    const resume = root.querySelector<HTMLElement>('[data-resume-slot]');
    if (resume) resume.hidden = offline;
  }

  // An offline invitation must never turn into an unrelated local room.
  function offlineNotice() {
    root.className = 'screen';
    root.innerHTML = `<section class="open-fail">
      <p>친구와 함께하려면 인터넷에 연결해 주세요.</p>
      <button class="primary" data-act="solo">사라진 다이아 · 혼자 하기</button>
      <button data-act="retry">다시 연결하기</button>
      <button data-act="home">처음 화면으로</button>
    </section>`;
    root.onclick = (event) => {
      const act = (event.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'retry') go();
      if (act === 'home') home();
      if (act === 'solo') {
        history.replaceState(null, '', location.pathname + '#solo');
        go();
      }
    };
  }

  async function openHost(choice: PartyMode | 'solo') {
    root.className = 'screen';
    root.innerHTML = '<p class="loading">방을 준비하고 있어요</p>';
    const token = ++opening;
    try {
      if (choice === 'solo') {
        const { createSoloGame } = await freshImport(() => import('../sync/local'));
        if (token !== opening) return;
        const game = await createSoloGame();
        if (token !== opening) {
          game.player.destroy();
          game.host.destroy();
          return;
        }
        forgetReload();
        cleanup = mountHost(root, game.host, home, game);
        return;
      }
      const host = await withTimeout(connectHost(), OPEN_TIMEOUT_MS);
      if (token !== opening) return host.destroy();
      forgetReload();
      cleanup = mountHost(root, host, home, undefined, choice);
    } catch (err) {
      if (token === opening) failOpen(err, gameNames[choice]);
    }
  }

  /** 진행 중인 방: 실시간 목록과, 20분 넘게 반응이 없는 방 자동 정리. */
  /** 선생님 비밀번호를 먼저 묻는다(들어갈 때마다 묻고, 기기에 기억하지 않음). */
  function openRoomsLock(wrong = false) {
    root.className = 'screen screen-rooms';
    root.innerHTML = roomsLockHtml(wrong);
    root.querySelector<HTMLInputElement>('[data-rooms-pin]')?.focus();
    root.onclick = (event) => {
      const act = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (act?.dataset.act === 'rooms-home') location.hash = '';
    };
    root.querySelector<HTMLFormElement>('[data-rooms-lock]')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const pin = root.querySelector<HTMLInputElement>('[data-rooms-pin]')?.value ?? '';
      void tryUnlockRooms(pin).then((ok) => (ok ? void openRooms() : openRoomsLock(true)));
    });
  }

  async function openRooms() {
    if (!roomsUnlocked()) {
      openRoomsLock();
      return;
    }
    root.className = 'screen screen-rooms';
    root.innerHTML = '<p class="loading">진행 중인 방을 불러오는 중</p>';
    const token = ++opening;
    let view: { rows: RoomSummary[]; serverNow: number; denied: boolean; at: number } | null = null;
    const paint = () => {
      if (token !== opening) return;
      root.innerHTML = roomsHtml(view);
    };
    root.onclick = (event) => {
      const act = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (act?.dataset.act === 'rooms-home') location.hash = '';
      if (act?.dataset.act === 'rooms-join' && act.dataset.code) location.href = `${location.pathname}?room=${act.dataset.code}`;
      if (act?.dataset.act === 'rooms-lock') {
        lockRooms();
        location.hash = '';
      }
    };
    try {
      const settings = await loadFirebaseSettings();
      if (token !== opening) return;
      if (!settings) {
        view = { rows: [], serverNow: Date.now(), denied: false, at: Date.now() };
        root.innerHTML = roomsHtml(view, '이 화면은 온라인(Firebase) 방에서만 볼 수 있어요.');
        return;
      }
      const { watchRoomList } = await freshImport(() => import('../sync/firebase'));
      const stop = await withTimeout(
        watchRoomList(settings, (next) => {
          view = { ...next, at: Date.now() };
          paint();
        }),
        OPEN_TIMEOUT_MS,
      );
      // '몇 분 전'이 흘러가도록 15초마다 다시 그린다.
      const timer = window.setInterval(paint, 15_000);
      if (token !== opening) {
        stop();
        window.clearInterval(timer);
        return;
      }
      cleanup = () => {
        stop();
        window.clearInterval(timer);
      };
    } catch (err) {
      if (token === opening) failOpen(err, '방 목록');
    }
  }

  async function openPlayer(room: string | null) {
    root.className = 'screen';
    root.innerHTML = '<p class="loading">학생 화면을 준비하는 중</p>';
    const token = ++opening;
    try {
      const { player, returning } = await withTimeout(connectPlayer(), OPEN_TIMEOUT_MS);
      if (token !== opening) return player.destroy();
      forgetReload();
      cleanup = mountPlayer(root, player, room, returning, home);
    } catch (err) {
      if (token === opening) failOpen(err, '학생');
    }
  }

  /**
   * 화면을 열지 못했을 때. 새 버전이 배포된 직후에는 브라우저에 남은 옛 페이지가
   * 이미 지워진 파일을 불러오려다 멈추므로, 한 번은 저절로 새로 고친다.
   * 그래도 안 되면 이유와 함께 다시 시도 버튼을 보여 준다.
   */
  function failOpen(err: unknown, who: string) {
    const message = err instanceof Error ? err.message : String(err ?? '');
    const stale = /dynamically imported module|Importing a module script failed|module script|Failed to fetch|ChunkLoadError|Unable to preload/i.test(message);
    if (stale && !reloadedOnce()) {
      markReload();
      reloadFresh();
      return;
    }
    root.className = 'screen';
    root.innerHTML = `<section class="open-fail" role="alert">
      <p class="open-fail-title">${who} 화면을 열지 못했어요</p>
      <p>${stale ? '새 버전이 나와서 옛 화면이 남아 있었어요. 새로 고치면 됩니다.' : message === 'timeout' ? '연결이 너무 오래 걸려요. 인터넷 연결을 확인하고 다시 시도해 주세요.' : '잠시 후 다시 시도해 주세요.'}</p>
      ${message && message !== 'timeout' ? `<p class="open-fail-why">${message.replace(/[<>&]/g, '')}</p>` : ''}
      <div class="open-fail-buttons">
        <button type="button" class="primary" data-act="open-retry">새로 고쳐서 다시 시도</button>
        ${who === '교실' ? '<button type="button" data-act="open-fresh">저장된 방 지우고 새 방 만들기</button>' : ''}
        <button type="button" data-act="open-home">처음 화면으로</button>
      </div>
    </section>`;
    root.onclick = (event) => {
      const act = (event.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'open-retry') reloadFresh();
      if (act === 'open-fresh') {
        try {
          localStorage.removeItem('mafia-host-code');
        } catch {
          /* 무시 */
        }
        reloadFresh();
      }
      if (act === 'open-home') {
        home();
      }
    };
  }

  const home = setupHome(root, go);
  window.addEventListener('online', updateNetwork);
  window.addEventListener('offline', updateNetwork);
  window.addEventListener('hashchange', go);
  go();
}

function roomsHtml(view: { rows: RoomSummary[]; serverNow: number; denied: boolean; at: number } | null, note = ''): string {
  const now = view ? view.serverNow + (Date.now() - view.at) : Date.now();
  const rows = view?.rows ?? [];
  const live = rows.filter((row) => !isStale(row, now));
  const humans = live.reduce((sum, row) => sum + row.humans, 0);
  const list = live.length
    ? live
        .map(
          (row) => `<li class="room-row ${now - row.activeAt > STALE_MS * 0.75 ? 'is-quiet' : ''}">
        <b class="room-code">${row.code}</b>
        <span class="room-state">${phaseText(row)}</span>
        <span class="room-people">사람 ${row.humans}명${row.bots ? ` · AI ${row.bots}명` : ''}${row.phase !== 'lobby' && row.phase !== 'ended' ? ` · 생존 ${row.alive}명` : ''}</span>
        <small class="room-time">마지막 반응 ${agoText(now - row.activeAt)} · ${leftText(row, now)}</small>
        <button type="button" data-act="rooms-join" data-code="${row.code}">입장</button>
      </li>`,
        )
        .join('')
    : `<li class="room-empty">${view?.denied ? '방 목록을 읽을 권한이 없어요. 데이터베이스 규칙(rr/firebase/database.rules.json)을 Firebase 콘솔에 올려 주세요.' : '지금 열려 있는 방이 없어요.'}</li>`;
  return `<section class="rooms-screen">
    <header class="rooms-head">
      <h1>진행 중인 방</h1>
      <p>${note || `열린 방 ${live.length}개 · 참가한 사람 ${humans}명`}</p>
      <p class="rooms-rule">사람이 20분 동안 아무것도 누르지 않은 방은 저절로 지워져요(AI 말·자동 진행은 세지 않음).</p>
    </header>
    <ul class="room-list">${list}</ul>
    <button type="button" class="primary" data-act="rooms-home">처음 화면으로</button>
    <button type="button" class="rooms-relock" data-act="rooms-lock">이 기기에서 잠그기</button>
  </section>`;
}

function homeHtml(): string {
  return `<section class="title-screen title-split scene-lobby" data-scene="lobby">
    ${backdropHtml('lobby')}
    <canvas class="rain" data-rain aria-hidden="true"></canvas>
    <div class="flash" data-flash></div>
    <div class="scan"></div>
    <div class="vignette"></div>
    <a class="exit-game" href="../" data-act="exit-game" aria-label="보드게임 월드 게임 목록">‹ 게임 목록</a>
    <header class="title-head">
      <p class="eyebrow">혼자 하기 · 여럿이 4~15명</p>
      <h1>마피아<br>하우스</h1>
      <p data-network></p>
    </header>
    <div class="title-dock home-actions">
      <div data-resume-slot></div>
      ${modeCards()}
      <button class="primary join-room" data-online data-act="go-play">방 들어가기</button>
      <div class="home-tools">
        ${rolesGuideButtonHtml()}
        <button data-online data-act="go-rooms">방 관리 · 비밀번호</button>
        ${installButtonHtml()}
      </div>
      ${import.meta.env.PROD && import.meta.env.VITE_BGW_APP !== '1' ? '<small class="mode" aria-live="polite" data-offline-status></small>' : ''}
    </div>
  </section>`;
}
