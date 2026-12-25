import { boot } from './ui/app';
import './style.css';
import { setupFullscreen } from '../../shared/fullscreen.js';

setupFullscreen();

const root = document.querySelector<HTMLElement>('#app');
if (root) boot(root);
