import { boot } from './ui/app';
import { setupInstall } from './ui/install';
import './style.css';

const root = document.querySelector<HTMLElement>('#app');
setupInstall();
if (root) boot(root);
