import { houseMode } from './trial';
import type { RoomConfig } from './types';

/**
 * 인원·마피아 수별 시민 승률(%). 경찰 1·의사 1로 AI끼리 칸마다 500판을 붙여 잰 값이다(2026-12-30, 최후의 변론 도입 뒤).
 * 사람끼리 하면 달라질 수 있어 방장에게는 숫자 대신 말로만 알린다. 다시 재기: npm run check:balance
 */
type Table = Record<number, Record<number, number>>;
/** 정통 마피아 */
const TOWN_WIN: Table = {
  5: { 1: 46 },
  6: { 1: 53, 2: 18 },
  7: { 1: 59, 2: 29 },
  8: { 2: 39 },
  9: { 2: 44, 3: 20 },
  10: { 2: 48, 3: 27 },
  11: { 2: 55, 3: 36 },
  12: { 2: 53, 3: 34 },
  13: { 2: 58, 3: 45 },
  14: { 3: 44 },
  15: { 3: 47 },
};
/** 저택의 밤: 지령을 어기면 마피아가 스스로 줄어 시민이 3~10%p 유리하다. */
const MANOR_TOWN_WIN: Table = {
  6: { 1: 66 },
  7: { 1: 69, 2: 32 },
  8: { 2: 42 },
  9: { 2: 47 },
  10: { 2: 54 },
  11: { 2: 59, 3: 39 },
  12: { 3: 44 },
};
/** 정통에 사건 현장을 켰을 때. 단서가 하나 더 있어 시민이 대체로 10~25%p 유리해진다. */
const SIGHT_TOWN_WIN: Table = {
  7: { 1: 79, 2: 34 },
  8: { 2: 50 },
  9: { 2: 66 },
  10: { 2: 69, 3: 30 },
  11: { 2: 77, 3: 37 },
  12: { 2: 82, 3: 49 },
};
/** 복수의 화신이 있으면 시민 승률이 8~10%p 올랐다. 탐정(+2)·변호사(+7)는 9명에서만 쟀다. */
const AVENGER_BONUS = 9;

export type Balance = 'town' | 'even' | 'mafia';

export function balanceOf(players: number, config: RoomConfig): Balance | null {
  if (config.police !== 1 || config.doctor !== 1) return null;
  const mode = houseMode(config);
  // 직접 고른 규칙과, 저택의 밤에 사건 현장까지 켠 판은 재지 않았다.
  if (mode === 'custom' || (mode === 'manor' && config.sight)) return null;
  const table = mode === 'manor' ? MANOR_TOWN_WIN : config.sight ? SIGHT_TOWN_WIN : TOWN_WIN;
  const base = table[players]?.[config.mafia];
  if (base == null) return null;
  const rate = base + ((config.avenger ?? 0) > 0 ? AVENGER_BONUS : 0);
  return rate >= 62 ? 'town' : rate < 39 ? 'mafia' : 'even';
}
