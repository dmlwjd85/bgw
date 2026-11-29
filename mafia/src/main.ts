import { boot } from './ui/app';
import './style.css';

const root = document.querySelector<HTMLElement>('#app');
if (root) boot(root);
