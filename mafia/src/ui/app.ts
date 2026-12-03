import { preloadArt } from '../assets';
import { MansionAudio } from '../audio/mansion';
import { connectHost, connectPlayer } from '../sync';
import { mountHost } from './host-view';
import { mountPlayer } from './player-view';
import { mountRain } from './rain';
import { reloadFresh } from './version-check';
import { installButtonHtml } from './install';
import { backdropHtml } from './scene';
import { startAmbience } from './scene';
import { keepScreenAwake } from './wake';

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
    cleanup();
    homeAudio?.stop();
    homeAudio = null;
    cleanup = () => {};
    const params = new URLSearchParams(location.search);
    const room = params.get('room');
    if (location.hash === '#host' || params.get('role') === 'host') {
      void openHost();
      return;
    }
    if (location.hash === '#play' || room) {
      void openPlayer(room);
      return;
    }
    root.className = 'screen screen-home';
    root.innerHTML = homeHtml();
    mountRain(root.querySelector('canvas[data-rain]'), 'lobby');
    homeAudio = new MansionAudio();
    homeAudio.onFlash = () => {
      root.querySelector('[data-flash]')?.classList.add('is-on');
      window.setTimeout(() => root.querySelector('[data-flash]')?.classList.remove('is-on'), 160);
    };
    homeAudio.setScene('lobby');
    root.onclick = (event) => {
      homeAudio?.unlock();
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (target?.dataset.act === 'go-host') location.hash = '#host';
      if (target?.dataset.act === 'go-play') location.hash = '#play';
    };
  };

  async function openHost() {
    root.className = 'screen';
    root.innerHTML = '<p class="loading">교실 화면을 준비하는 중</p>';
    const token = ++opening;
    try {
      const host = await withTimeout(connectHost(), OPEN_TIMEOUT_MS);
      if (token !== opening) return;
      forgetReload();
      cleanup = mountHost(root, host);
    } catch (err) {
      if (token === opening) failOpen(err, '교실');
    }
  }

  async function openPlayer(room: string | null) {
    root.className = 'screen';
    root.innerHTML = '<p class="loading">학생 화면을 준비하는 중</p>';
    const token = ++opening;
    try {
      const { player, returning } = await withTimeout(connectPlayer(), OPEN_TIMEOUT_MS);
      if (token !== opening) return;
      forgetReload();
      cleanup = mountPlayer(root, player, room, returning);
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
        location.hash = '';
        go();
      }
    };
  }

  window.addEventListener('hashchange', go);
  go();
}

function homeHtml(): string {
  return `<section class="title-screen title-split scene-lobby" data-scene="lobby">
    ${backdropHtml('lobby')}
    <canvas class="rain" data-rain aria-hidden="true"></canvas>
    <div class="flash" data-flash></div>
    <div class="scan"></div>
    <div class="vignette"></div>
    <header class="title-head">
      <p class="eyebrow">최대 15명 · 한 사람 한 기기</p>
      <h1>우리 반<br>마피아</h1>
      <p>비 오는 밤, 언덕 위 저택. 직업은 내 기기에서만 봅니다.</p>
    </header>
    <div class="title-dock home-actions">
      <button class="primary" data-act="go-host">방 만들기</button>
      <button data-act="go-play">입장하기</button>
      ${installButtonHtml()}
    </div>
  </section>`;
}
