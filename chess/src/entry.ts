import '@fontsource/gowun-batang/400.css';
import '@fontsource/gowun-batang/700.css';
import './style.css';
import { freshImport, installStaleGuard } from './stale';
installStaleGuard();
const studio = () => ['#learn', '#practice', '#watch', '#janggi'].includes(location.hash);
window.addEventListener('hashchange', () => location.reload());
if (studio()) void freshImport(() => import('./studio'));
else void freshImport(() => import('./main'));
