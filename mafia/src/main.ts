import { setupRolesGuide } from './ui/roles-guide';
import { boot } from './ui/app';
import { setupInstall } from './ui/install';
import { installStaleGuard } from './stale';
import './style.css';

const root = document.querySelector<HTMLElement>('#app');
installStaleGuard();
setupInstall();
setupRolesGuide();
if (root) boot(root);
