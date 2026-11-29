/**
 * board-bg.webp (1920×1080) 위에서 맞춘 좌표.
 * 금색 원 중심 (959, 522), 자리 패드 중심은 그 점에서 반지름 430, 12시부터 시계 방향 60도.
 * 리볼버 이미지는 정중앙이 회전 축이고 총구가 12시를 향한다.
 * 총구 끝이 자리 패드 안쪽에 닿도록 한 변을 795px로 둔다.
 */
export const BOARD_PX = { width: 1920, height: 1080 };
export const TABLE_CENTER = { x: 959, y: 522 };
export const PAD_RADIUS = 430;
export const REVOLVER_SIZE = 795;
export const SEAT_SIZE = 210;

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
  const ang = ((-90 + index * 60) * Math.PI) / 180;
  return {
    x: pctX(TABLE_CENTER.x + PAD_RADIUS * Math.cos(ang)),
    y: pctY(TABLE_CENTER.y + PAD_RADIUS * Math.sin(ang)),
  };
}

/** 이름표가 총구·화면 밖으로 나가지 않게 자리마다 밀어 둔 방향. 자리 아이콘 크기 대비 비율. */
const LABEL_NUDGE: PctPoint[] = [
  { x: 78, y: 8 },
  { x: 8, y: -78 },
  { x: 8, y: 82 },
  { x: -78, y: 18 },
  { x: -78, y: 8 },
  { x: -78, y: -8 },
];

export function seatLabelNudge(index: number): PctPoint {
  return LABEL_NUDGE[index] ?? { x: 0, y: 70 };
}

export const LAYOUT = {
  centerX: pctX(TABLE_CENTER.x),
  centerY: pctY(TABLE_CENTER.y),
  revolver: pctX(REVOLVER_SIZE),
  seat: pctX(SEAT_SIZE),
};

/** 총구가 지금 가리키는 자리. 격발 중에는 방금 밝힌 자리. */
export function aimedSeat(muzzle: number, firingStep: number, firingOrder: number[] | null): number {
  if (firingOrder && firingStep > 0) return firingOrder[Math.min(firingStep, firingOrder.length) - 1];
  return muzzle;
}
