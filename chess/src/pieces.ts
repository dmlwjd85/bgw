// 말 그림(SVG). 상아색 백 말과 흑단 흑 말을 같은 모양으로 그린다.
// <svg class="pc"><use href="#wk"/></svg> 처럼 부른다. (w/b + 말 종류)
import type { PieceType } from './engine';

const SHAPES: Record<PieceType, string> = {
  p: `
    <circle cx="50" cy="27" r="11.5"/>
    <path d="M37 42 Q50 49 63 42 L64 47 Q50 54 36 47 Z"/>
    <path d="M42 50 Q40 66 31 80 L69 80 Q60 66 58 50 Z"/>`,
  r: `
    <path d="M31 80 L35 46 L65 46 L69 80 Z"/>
    <path d="M28 46 L28 20 L38 20 L38 28 L44 28 L44 20 L56 20 L56 28 L62 28 L62 20 L72 20 L72 46 Z"/>
    <path d="M29 40 L71 40" class="ln"/>`,
  n: `
    <path d="M29 80 C28 62 33 50 43 42 C37 40 32 43 28 49 L23 44 C26 32 36 21 48 18 L50 9 L57 17 C72 21 79 37 76 58 C75 66 74 74 73 80 Z"/>
    <path d="M44 42 C50 38 56 34 58 28" class="ln"/>
    <path d="M52 22 C58 26 62 33 62 41" class="ln"/>
    <circle cx="55" cy="28" r="2.6" class="eye"/>
    <circle cx="31" cy="46" r="1.7" class="eye"/>`,
  b: `
    <circle cx="50" cy="14" r="5"/>
    <path d="M50 19 C64 27 68 40 61 51 L39 51 C32 40 36 27 50 19 Z"/>
    <path d="M50 27 L50 39 M44 33 L56 33" class="ln"/>
    <rect x="33" y="50" width="34" height="7" rx="3.5"/>
    <path d="M40 57 Q39 70 30 80 L70 80 Q61 70 60 57 Z"/>`,
  q: `
    <path d="M31 80 L24 35 L36 55 L38 27 L46 54 L50 22 L54 54 L62 27 L64 55 L76 35 L69 80 Z"/>
    <circle cx="24" cy="31" r="4.6"/><circle cx="38" cy="23" r="4.6"/><circle cx="50" cy="18" r="4.6"/>
    <circle cx="62" cy="23" r="4.6"/><circle cx="76" cy="31" r="4.6"/>
    <rect x="30" y="68" width="40" height="8" rx="4"/>`,
  k: `
    <path d="M45 6 h10 v8 h8 v10 h-8 v8 h-10 v-8 h-8 v-10 h8 z"/>
    <path d="M33 80 Q27 60 36 49 Q29 38 38 33 L62 33 Q71 38 64 49 Q73 60 67 80 Z"/>
    <path d="M36 49 Q50 55 64 49" class="ln"/>
    <rect x="30" y="68" width="40" height="8" rx="4"/>`,
};

const BASE = `<path d="M23 91 Q23 82 33 80 L67 80 Q77 82 77 91 Z"/><path d="M27 85 L73 85" class="ln"/>`;

function symbol(color: 'w' | 'b', t: PieceType): string {
  return `<symbol id="${color}${t}" viewBox="0 0 100 100"><g class="pg ${color}">${BASE}${SHAPES[t]}</g></symbol>`;
}

/** 말 디자인 목록. 3d는 Three.js(scene3d.ts)가, 2d는 아래 SVG 그림이 그린다. */
export interface PieceTheme {
  id: string;
  name: string;
  kind: '3d' | '2d';
}

const CLASSIC_SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">
<defs>
  <linearGradient id="gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#f1e4c6"/><stop offset="1" stop-color="#cdb98f"/></linearGradient>
  <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a6a78"/><stop offset=".5" stop-color="#2b2b33"/><stop offset="1" stop-color="#0f0f14"/></linearGradient>
</defs>
${(['w', 'b'] as const).map((c) => (['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).map((t) => symbol(c, t)).join('')).join('')}
</svg>`;

export const CLASSIC_SPRITE_SVG = CLASSIC_SPRITE;

export const PIECE_THEMES: PieceTheme[] = [
  { id: 'obsidian', name: '흑요석과 상아', kind: '3d' },
  { id: 'neon', name: '네온 크리스털', kind: '3d' },
  { id: 'armor', name: '갑옷 기사', kind: '3d' },
  { id: 'classic', name: '2D 가벼운 말', kind: '2d' },
];

export const DEFAULT_PIECE_THEME = 'obsidian';
export const themeById = (id: string): PieceTheme => PIECE_THEMES.find((t) => t.id === id) ?? PIECE_THEMES[0];
export const is3dId = (id: string): boolean => themeById(id).kind === '3d';

/** 판 위·잡은 말 칸에 놓을 말 하나 */
export function pieceSvg(piece: string, cls = ''): string {
  const color = piece === piece.toUpperCase() ? 'w' : 'b';
  // 그림자(sh)와 말(pc)을 분리해 두어 어떤 말 디자인이든 같은 입체 연출(뜨기·그림자)을 쓴다.
  return `<span class="pw ${color} ${cls}"><i class="sh"></i><svg class="pc ${color}" viewBox="0 0 100 100" aria-hidden="true"><use href="#${color}${piece.toLowerCase()}"/></svg></span>`;
}

export const PIECE_NAME: Record<PieceType, string> = { p: '폰', n: '나이트', b: '비숍', r: '룩', q: '퀸', k: '킹' };
