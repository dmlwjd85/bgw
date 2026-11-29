/**
 * board-bg.webp (1280×720) 식탁 가장자리의 어두운 원형 자리 6개.
 * 좌표는 그 원들의 중심이다. 위·아래 자리는 화면 원근 때문에 가운데에 더 가깝다.
 * 리볼버 그림은 총구가 위이고, 약실이 그림 한가운데라 그 점을 축으로 돌린다.
 */
export const BOARD_PX = { width: 1280, height: 720 };
export const TABLE_CENTER = { x: 639.7, y: 336.8 };
export const REVOLVER_HEIGHT = 300;
export const SEAT_SIZE = 118;

const SEAT_PX = [
  { x: 639.4, y: 99.3 },
  { x: 887.4, y: 207.5 },
  { x: 894.6, y: 470.4 },
  { x: 640.2, y: 566.0 },
  { x: 385.9, y: 470.4 },
  { x: 390.8, y: 207.2 },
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
  return { x: (dx / len) * 62, y: (dy / len) * 62 };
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
