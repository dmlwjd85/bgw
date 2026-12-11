import { isLite } from '../gfx';

export type RainMode = 'on' | 'low' | 'off';

const KEY = 'mafia-rain';
let frame = 0;
let drops: { x: number; y: number; z: number }[] = [];

export function rainMode(): RainMode {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'on' || saved === 'low' || saved === 'off') return saved;
  } catch {
    /* 저장소를 못 열면 기본값 */
  }
  // 화면 가볍게: 화면 전체 캔버스를 매 프레임 올리는 비는 끈다(직접 켠 경우는 위에서 이미 돌아갔다).
  if (isLite()) return 'off';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
  const cores = navigator.hardwareConcurrency || 8;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData || cores <= 4) return 'low';
  return 'on';
}

export function cycleRain(): RainMode {
  const order: RainMode[] = ['on', 'low', 'off'];
  const next = order[(order.indexOf(rainMode()) + 1) % order.length];
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* 저장 실패여도 이번 화면은 바뀐다 */
  }
  return next;
}

export function rainLabel(mode = rainMode()): string {
  if (mode === 'off') return '빗방울 켜기';
  if (mode === 'low') return '빗방울 줄임';
  return '빗방울 끄기';
}

const WET = new Set(['lobby', 'night', 'day', 'reveal', 'mafia']);

export function mountRain(canvas: HTMLCanvasElement | null, scene = 'lobby') {
  cancelAnimationFrame(frame);
  drops = [];
  if (!canvas) return;
  const mode = rainMode();
  if (mode === 'off' || !WET.has(scene)) {
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }
  const count = mode === 'low' ? 26 : scene === 'day' || scene === 'reveal' ? 48 : 84;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const fit = () => {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));
  };
  fit();
  drops = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.6 + Math.random() * 1.4,
  }));
  const draw = () => {
    if (!canvas.isConnected) return;
    if (canvas.width < 2) fit();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(214, 224, 236, 0.72)';
    for (const drop of drops) {
      drop.y += 0.012 * drop.z;
      if (drop.y > 1.05) {
        drop.y = -0.05;
        drop.x = Math.random();
      }
      const x = Math.round(drop.x * canvas.width);
      const y = Math.round(drop.y * canvas.height);
      const w = drop.z > 1.3 ? 3 : 2;
      ctx.fillRect(x, y, w, w * 3);
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
}
