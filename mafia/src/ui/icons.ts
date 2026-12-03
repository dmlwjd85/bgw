import { ART } from '../assets';
import { effectiveIcon, ICON_COUNT } from '../game/engine';

/** 번호 1~30. 홀수는 남자, 짝수는 여자 도트 초상화다. 그림 속에는 글자가 없어서 화면에서 이 이름을 붙인다. */
export const ICON_NAMES = [
  '집사', '메이드', '탐정', '수녀', '학생', '여학생', '요리사', '제빵사', '의사', '꽃집 주인',
  '선원', '점쟁이', '화가', '교장 선생님', '노병', '책벌레', '귀족', '정비공', '사서', '여의사',
  '소매치기', '바이올리니스트', '권투 선수', '가수', '할아버지', '비행사', '트럼펫 연주자', '할머니', '어부', '선생님',
] as const;

export function iconName(id: number): string {
  return ICON_NAMES[id - 1] ?? `${id}`;
}

export function iconImage(id: number): string {
  const index = Math.min(ICON_COUNT, Math.max(1, id)) - 1;
  return ART.icons[index] ?? ART.icons[0];
}

export function seatIcon(seat: { icon?: number }, index: number): string {
  return iconImage(effectiveIcon(seat, index));
}
