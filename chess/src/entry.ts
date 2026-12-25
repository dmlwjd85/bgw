import '@fontsource/gowun-batang/400.css';
import '@fontsource/gowun-batang/700.css';
import './style.css';
import { freshImport, installStaleGuard } from './stale';
import { setupFullscreen } from '../../shared/fullscreen.js';
installStaleGuard();
const studio = () => ['#learn', '#practice', '#watch', '#janggi'].includes(location.hash);
// 마주 앉아 두는 판은 가로로만 볼 수 있어, 전체 화면을 켜면 가로로 돌린다.
setupFullscreen({ lock: studio() ? '' : 'landscape' });
window.addEventListener('hashchange', () => location.reload());
if (studio()) void freshImport(() => import('./studio'));
else void freshImport(() => import('./main'));
