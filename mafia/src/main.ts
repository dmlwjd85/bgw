import { setupRolesGuide } from './ui/roles-guide';
import { boot } from './ui/app';
import { initGfx } from './gfx';
import { installStaleGuard } from './stale';
import { setupFullscreen } from '../../shared/fullscreen.js';
import './style.css';
import './ui/together.css';
import './ui/solo-house.css';
import './ui/clue-art.css';
import './ui/controls.css';

// 약한 기기에서는 무거운 연출을 끈다(자동 감지 + 메뉴 단추).
initGfx();
const root = document.querySelector<HTMLElement>('#app');
installStaleGuard();
setupRolesGuide();
setupFullscreen();
if (root) boot(root);

// 웹에서는 받은 파일을 담아 두어 다음에 빨리 연다. 앱에는 파일이 이미 들어 있다.
if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.VITE_BGW_APP !== '1') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => {
      /* 담아 두지 못해도 게임은 그대로 된다 */
    });
  });
}
