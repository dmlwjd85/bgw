import { preloadArt } from '../assets';
import { MansionAudio } from '../audio/mansion';
import { connectHost, connectPlayer } from '../sync';
import { mountHost } from './host-view';
import { mountPlayer } from './player-view';
import { mountRain } from './rain';
import { backdropHtml } from './scene';
import { startAmbience } from './scene';
import { keepScreenAwake } from './wake';

export function boot(root: HTMLElement) {
  preloadArt();
  startAmbience();
  keepScreenAwake();
  let cleanup = () => {};
  let homeAudio: MansionAudio | null = null;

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
    const host = await connectHost();
    cleanup = mountHost(root, host);
  }

  async function openPlayer(room: string | null) {
    root.className = 'screen';
    root.innerHTML = '<p class="loading">학생 화면을 준비하는 중</p>';
    const { player, returning } = await connectPlayer();
    cleanup = mountPlayer(root, player, room, returning);
  }

  window.addEventListener('hashchange', go);
  go();
}

function homeHtml(): string {
  return `<section class="title-screen scene-lobby" data-scene="lobby">
    ${backdropHtml('lobby')}
    <canvas class="rain" data-rain aria-hidden="true"></canvas>
    <div class="flash" data-flash></div>
    <div class="scan"></div>
    <div class="vignette"></div>
    <div class="title-copy">
      <p class="eyebrow">삼봉초 6학년 · 최대 15명</p>
      <h1>우리 반<br>마피아</h1>
      <p>비 오는 밤, 언덕 위 저택. 방장은 진행자·참가자·마스터 중 하나로 함께하고, 직업은 자기 기기에서만 봅니다.</p>
      <div class="home-actions">
        <button class="primary big" data-act="go-host">방 만들기 (방장)</button>
        <button class="big" data-act="go-play">학생 입장</button>
      </div>
    </div>
  </section>`;
}
