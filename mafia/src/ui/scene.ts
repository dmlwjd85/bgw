import { ART, sceneSrc, type SceneKey } from '../assets';
import type { PublicState } from '../game/types';
import { esc } from './text';
import { isLite } from '../gfx';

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

/** 창가를 스치는 그림자. 두건 쓴 사람의 윗몸 실루엣이다. */
const HAUNT_SVG = `<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 6c-11 0-17 9-17 20 0 7 2 12 5 15-9 4-15 12-17 24L0 100h60l-1-35c-2-12-8-20-17-24 3-3 5-8 5-15C47 15 41 6 30 6z"/></svg>`;

/** table: 폰·태블릿의 탁자 칸. 긴 식탁 대신 양탄자가 깔린 방을 깔고 그 위에 둥근 탁자를 얹는다. */
export function backdropHtml(key: SceneKey, table = false): string {
  const room = table && key !== 'lobby' && key !== 'roulette';
  const src = room ? ART.tableRoom[key === 'night' || key === 'mafia' ? 'night' : 'day'] : sceneSrc(key);
  return `<div class="backdrop${room ? ' is-table' : ''}" data-scene="${key}">
    <div class="backdrop-frame">
      <img class="backdrop-art" src="${esc(src)}" alt="">
      <i class="glow glow-fire"></i>
      <i class="glow glow-candle"></i>
      <i class="glow glow-sconce"></i>
      <i class="glow glow-lamp"></i>
      <i class="bolt"></i>
      <i class="haunt">${HAUNT_SVG}</i>
    </div>
  </div>`;
}

/**
 * 배경의 움직임: 가끔 번개가 번쩍이고, 가끔 창가에 그림자가 스친다.
 * 화면이 자주 다시 그려져도 타이머는 하나만 돌고, 그 순간의 배경에 표시만 붙인다.
 */
let ambienceStarted = false;
export function startAmbience() {
  if (ambienceStarted || typeof window === 'undefined') return;
  ambienceStarted = true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const pulse = (cls: string, ms: number, scenes: string[]) => {
    document.querySelectorAll<HTMLElement>('.backdrop').forEach((node) => {
      if (!scenes.includes(node.dataset.scene ?? '')) return;
      node.classList.remove(cls);
      void node.offsetWidth;
      node.classList.add(cls);
      window.setTimeout(() => node.classList.remove(cls), ms);
    });
  };
  const bolt = () => {
    pulse('is-bolt', 900, ['lobby', 'night', 'mafia', 'day', 'reveal']);
    window.setTimeout(bolt, 9000 + Math.random() * 14000);
  };
  const haunt = () => {
    pulse('is-haunt', 5200, ['lobby', 'night', 'mafia', 'day', 'reveal', 'morning']);
    window.setTimeout(haunt, 16000 + Math.random() * 22000);
  };
  window.setTimeout(bolt, 4000 + Math.random() * 5000);
  window.setTimeout(haunt, 9000 + Math.random() * 9000);
}

export function runMosaic(parent: HTMLElement) {
  if (isLite()) return;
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
