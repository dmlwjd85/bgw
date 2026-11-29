import { connectHost, connectPlayer } from '../sync';
import { mountHost } from './host-view';
import { mountPlayer } from './player-view';
import { mansionSvg } from './markup';

export function boot(root: HTMLElement) {
  let cleanup = () => {};

  const go = () => {
    cleanup();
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
    root.onclick = (event) => {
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
  return `<section class="title-screen">
    <div class="mansion">${mansionSvg()}</div>
    <div class="title-copy">
      <p class="eyebrow">삼봉초 6학년 · 12명</p>
      <h1>우리 반<br>마피아</h1>
      <p>비 오는 밤의 낡은 저택. 교실 TV가 사회자이고, 직업은 자기 기기에서만 봅니다.</p>
      <div class="home-actions">
        <button class="primary big" data-act="go-host">교실 화면 (선생님)</button>
        <button class="big" data-act="go-play">학생 입장</button>
      </div>
    </div>
  </section>`;
}
