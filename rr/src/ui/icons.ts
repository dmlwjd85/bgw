import { ASSET } from '../assets';
import { effectiveIcon, ICON_COUNT } from '../game/engine';
import type { SeatPublic } from '../game/types';

/** 번호 1~18. 그림 속에는 글자가 없어서 화면에서 이 이름을 붙입니다. */
export const ICON_NAMES = [
  '다이아',
  '삼각형',
  '육각형',
  '별',
  '네모',
  '물방울',
  '늑대',
  '여우',
  '독수리',
  '호랑이',
  '용',
  '올빼미',
  '번개',
  '불꽃',
  '왕관',
  '달',
  '해',
  '네잎클로버',
] as const;

export function iconName(id: number): string {
  return ICON_NAMES[id - 1] ?? `${id}`;
}

export function iconImage(id: number): string {
  const index = Math.min(ICON_COUNT, Math.max(1, id)) - 1;
  return ASSET.icons[index] ?? ASSET.icons[0];
}

export function seatIconImage(seat: SeatPublic, index: number): string {
  return iconImage(effectiveIcon(seat, index));
}
