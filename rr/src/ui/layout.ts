/**
 * board-bg.webp (1920×1080) 자리 발판에 맞춘 좌표.
 * 금색 원 중심 (959, 520). 자리 발판 중심은 그 점에서 반지름 400,
 * 12시(1번)부터 시계 방향 60도. 발판 지름은 약 180px이라 아이콘은 168px.
 * 리볼버는 이미지 정중앙이 회전 축이고 총구가 12시를 향한다.
 * 총구 끝이 맞은편 손잡이와 함께 발판 안쪽에 닿고, 자리 아이콘은 덮지 않게 한 변을 700px로 둔다.
 * 퍼센트는 보드판 너비·높이 기준이라, 고정 비율 무대 안에서 보드와 같이 커지고 작아진다.
 */
export const BOARD_PX = { width: 1920, height: 1080 };
export const TABLE_CENTER = { x: 959, y: 520 };
export const PAD_RADIUS = 400;
export const REVOLVER_SIZE = 700;
export const SEAT_SIZE = 168;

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
