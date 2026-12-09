/**
 * board-bg.webp (1280×720): 위에서 내려다본 원탁(중심 641,358 · 반지름 약 278).
 * 자리 6개는 원탁 가장자리를 60°씩 나눈 점이다.
 * 리볼버 그림은 총구가 위이고, 약실이 그림 한가운데라 그 점을 축으로 돌린다.
 */
export const BOARD_PX = { width: 1280, height: 720 };
export const TABLE_CENTER = { x: 641, y: 358 };
export const REVOLVER_HEIGHT = 300;
export const SEAT_SIZE = 118;

const SEAT_PX = [
  { x: 641.0, y: 96.0 },
  { x: 867.9, y: 227.0 },
  { x: 867.9, y: 489.0 },
  { x: 641.0, y: 620.0 },
  { x: 414.1, y: 489.0 },
  { x: 414.1, y: 227.0 },
];

export interface PctPoint {
  x: number;
  y: number;
}

function pctX(px: number): number {
  return (px / BOARD_PX.width) * 100;
}
function pctY(px: number): number {
  return (px / BOARD_PX.height) * 100;
}

export function seatCenter(index: number): PctPoint {
  const seat = SEAT_PX[index] ?? SEAT_PX[0];
  return { x: pctX(seat.x), y: pctY(seat.y) };
}

/** 총구(그림의 위)가 그 자리를 향하는 CSS rotate 각도. */
export function seatAim(index: number): number {
  const seat = SEAT_PX[index] ?? SEAT_PX[0];
  const deg = (Math.atan2(seat.y - TABLE_CENTER.y, seat.x - TABLE_CENTER.x) * 180) / Math.PI;
  return deg + 90;
}

export function seatLabelOffset(index: number): PctPoint {
  const seat = SEAT_PX[index] ?? SEAT_PX[0];
  const dx = seat.x - TABLE_CENTER.x;
  const dy = seat.y - TABLE_CENTER.y;
  const len = Math.hypot(dx, dy) || 1;
  // 맨 위·맨 아래 자리는 바깥으로 빼면 화면 끝에 걸려 잘리므로 오른쪽 모서리에 붙인다.
  if (Math.abs(dx) < 1) return { x: 80, y: dy < 0 ? -46 : 46 };
  return { x: (dx / len) * 92, y: (dy / len) * 92 };
}

export const LAYOUT = {
  centerX: pctX(TABLE_CENTER.x),
  centerY: pctY(TABLE_CENTER.y),
  revolver: pctY(REVOLVER_HEIGHT),
  seat: pctX(SEAT_SIZE),
};

/** 총구가 지금 가리키는 자리. 격발 중에는 방금 밝힌 자리. */
export function aimedSeat(muzzle: number, firingStep: number, firingOrder: number[] | null): number {
  if (firingOrder && firingStep > 0) return firingOrder[Math.min(firingStep, firingOrder.length) - 1];
  return muzzle;
}

/** board-bg.webp 원탁 가장자리 촛대 8개의 자리(%). 촛불 흔들림 빛을 얹는다. */
export const CANDLE_PCT: PctPoint[] = [
  { x: 50, y: 13.2 },
  { x: 64.5, y: 24.3 },
  { x: 69.4, y: 47.9 },
  { x: 64.2, y: 70.8 },
  { x: 50, y: 83.3 },
  { x: 35.8, y: 72.2 },
  { x: 30.5, y: 48.6 },
  { x: 35.9, y: 25 },
];

export function candleGlowHtml(): string {
  return `<div class="board-glow" aria-hidden="true">${CANDLE_PCT.map(
    (c, i) => `<i style="left:${c.x}%;top:${c.y}%;animation-delay:${(-0.37 * i).toFixed(2)}s"></i>`,
  ).join('')}</div>`;
}
