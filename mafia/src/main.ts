import { setupRolesGuide } from './ui/roles-guide';
import { boot } from './ui/app';
import { initGfx } from './gfx';
import { setupInstall } from './ui/install';
import { installStaleGuard } from './stale';
import './style.css';
import './ui/together.css';
import './ui/solo-house.css';
import './ui/clue-art.css';
import './ui/controls.css';

// 약한 기기에서는 무거운 연출을 끈다(자동 감지 + 메뉴 단추).
initGfx();
const root = document.querySelector<HTMLElement>('#app');
installStaleGuard();
setupInstall();
setupRolesGuide();
if (root) boot(root);
