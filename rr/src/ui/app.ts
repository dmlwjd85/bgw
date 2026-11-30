import { audioBarHtml, mansion, onAudioControl } from '../audio/mansion';
import { ASSET } from '../assets';
import { connectHost, connectPlayer } from '../sync';
import { mountHost } from './host-view';
import { mountPlayer } from './player-view';
import { mountRain } from './rain';
import { keepScreenAwake } from './wake';

export function boot(root: HTMLElement) {
  mansion.arm();
  keepScreenAwake();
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
    const stopRain = mountRain(root.querySelector('canvas.rain'));
    cleanup = stopRain;
    root.onclick = (event) => {
      if (onAudioControl(event)) {
        const button = root.querySelector<HTMLButtonElement>('[data-audio="mute"]');
        if (button && event.target === button) return;
        return;
      }
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (target?.dataset.act === 'go-host') location.hash = '#host';
      if (target?.dataset.act === 'go-play') location.hash = '#play';
    };
    root.oninput = (event) => {
      onAudioControl(event);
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
    root.innerHTML = '<p class="loading">모둠 화면을 준비하는 중</p>';
    const { player, returning } = await connectPlayer();
    cleanup = mountPlayer(root, player, room, returning);
  }

  window.addEventListener('hashchange', go);
  go();
}

function homeHtml(): string {
  return `<section class="title-screen">
    <img class="title-bg" src="${ASSET.lobby}" alt="">
    <canvas class="rain" aria-hidden="true"></canvas>
    <div class="scanlines"></div>
    <div class="title-copy pixel-panel">
      <p class="eyebrow">6모둠 · 모둠마다 기기 한 대</p>
      <h1>우리 반 러시안 룰렛</h1>
      <p>교실 TV에는 보드판, 모둠 기기에서는 조사와 선택을 합니다.</p>
      <div class="home-actions">
        <button class="primary big" data-act="go-host">교실 화면 (선생님)</button>
        <button class="big" data-act="go-play">모둠 입장</button>
      </div>
      ${audioBarHtml()}
    </div>
  </section>`;
}
