import { card } from './game/cards';

/** 그림: public/art/ (제미나이로 그리고 배경을 오려 낸 것) */
const BASE = import.meta.env.BASE_URL ?? '/';

/** 귀인 10명: 선비·암행어사·사또·의녀·화원 / 대행수·상궁·역관·장군·세자 */
const NOBLE_ART: Record<string, number> = {
  'n-pair-0': 0,
  'n-pair-1': 1,
  'n-pair-2': 2,
  'n-pair-3': 3,
  'n-pair-4': 4,
  'n-trio-0': 5,
  'n-trio-1': 6,
  'n-trio-2': 7,
  'n-trio-3': 8,
  'n-trio-4': 9,
};

export const NOBLE_NAMES = ['선비', '암행어사', '사또', '의녀', '화원', '대행수', '상궁', '역관', '장군', '세자'];

export function cardArt(id: string): string {
  if (id.startsWith('h')) return '';
  const c = card(id);
  return `${BASE}art/card-t${c.tier}-c${c.color}.webp`;
}

export function nobleArt(id: string): string {
  const n = NOBLE_ART[id];
  return n === undefined ? '' : `${BASE}art/noble-${n}.webp`;
}

export function nobleName(id: string): string {
  const n = NOBLE_ART[id];
  return n === undefined ? '귀인' : NOBLE_NAMES[n];
}
