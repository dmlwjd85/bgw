import { sceneSrc, type SceneKey } from '../assets';
import type { PublicState } from '../game/types';
import { esc } from './text';

/** 화면 연출용 장면. 승패 규칙은 엔진이 이미 정한 winner만 본다. */
export function sceneKey(pub: PublicState | null): SceneKey {
  if (!pub || pub.phase === 'lobby') return 'lobby';
  if (pub.phase === 'night') return 'night';
  if (pub.phase === 'morning') return 'morning';
  if (pub.phase === 'day' || pub.phase === 'vote') return 'day';
  if (pub.phase === 'reveal') return 'reveal';
  if (pub.phase === 'roulette') return 'roulette';
  if (pub.winner === 'mafia') return 'mafia';
  return 'town';
}

export function backdropHtml(key: SceneKey): string {
  return `<div class="backdrop" data-scene="${key}">
    <img class="backdrop-art" src="${esc(sceneSrc(key))}" alt="">
    <i class="glow glow-fire"></i>
    <i class="glow glow-candle"></i>
    <i class="glow glow-sconce"></i>
  </div>`;
}

export function runMosaic(parent: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'mosaic';
  parent.appendChild(canvas);
  const rect = parent.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }
  const size = w < 700 ? 12 : 18;
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const cells = Array.from({ length: cols * rows }, (_, index) => index);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = cells[i];
    cells[i] = cells[j];
    cells[j] = tmp;
  }
  const ink = ['#100c10', '#241814', '#3a221c', '#0c1018'];
  for (const idx of cells) {
    ctx.fillStyle = ink[idx % ink.length];
    ctx.fillRect((idx % cols) * size, Math.floor(idx / cols) * size, size, size);
  }
  let left = cells.length;
  const reveal = () => {
    if (!canvas.isConnected) return;
    const batch = Math.max(12, Math.floor(cells.length / 9));
    for (let n = 0; n < batch && left > 0; n++) {
      left -= 1;
      const idx = cells[left];
      ctx.clearRect((idx % cols) * size, Math.floor(idx / cols) * size, size, size);
    }
    if (left > 0) requestAnimationFrame(reveal);
    else canvas.remove();
  };
  requestAnimationFrame(reveal);
}
