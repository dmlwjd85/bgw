import { paintTheme, THEME } from './theme';
import { boot } from './ui/app';
import '@fontsource/gowun-batang/400.css';
import '@fontsource/gowun-batang/700.css';
import { installStaleGuard } from './stale';
import './style.css';
import { setupFullscreen } from '../../shared/fullscreen.js';

/** 첫 화면 띄우기 (거상·대행수 공용) */
export function start(hero: string) {
  installStaleGuard();
  setupFullscreen();
  const rootStyle = document.documentElement.style;
  paintTheme();
  rootStyle.setProperty('--g5-ink', '#fff3d6');
  document.title = THEME.title;
  rootStyle.setProperty('--hero', `url('${hero}')`);

  const root = document.querySelector<HTMLElement>('#app');
  if (root) boot(root);
}
