import { THEME } from './theme';
import { boot } from './ui/app';
import '@fontsource/gowun-batang/400.css';
import '@fontsource/gowun-batang/700.css';
import { installStaleGuard } from './stale';
import './style.css';

installStaleGuard();
const rootStyle = document.documentElement.style;
THEME.colors.forEach((c, i) => {
  rootStyle.setProperty(`--g${i}`, c.hex);
  rootStyle.setProperty(`--g${i}-ink`, c.ink);
});
rootStyle.setProperty('--g5', THEME.goldHex);
rootStyle.setProperty('--g5-ink', '#fff3d6');
document.title = THEME.title;
rootStyle.setProperty('--hero', `url('${import.meta.env.BASE_URL}art/hero.webp')`);

const root = document.querySelector<HTMLElement>('#app');
if (root) boot(root);
