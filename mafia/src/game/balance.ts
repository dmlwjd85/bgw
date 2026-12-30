import type { RoomConfig } from './types';

/**
 * 인원·마피아 수별 시민 승률(%). 같이 하기 기본 규칙(경찰 1·의사 1)으로 AI끼리 칸마다 500판을 붙여 잰 값이다(2026-12-30).
 * 사람끼리 하면 달라질 수 있어 방장에게는 숫자 대신 말로만 알린다. 다시 재기: npm run check:balance
 */
const TOWN_WIN: Record<number, Record<number, number>> = {
  7: { 1: 73, 2: 39 },
  8: { 2: 41 },
  9: { 2: 49 },
  10: { 2: 60, 3: 27 },
  11: { 3: 36 },
  12: { 2: 67, 3: 40 },
};
/** 사건 현장을 켰을 때. 단서가 하나 더 있어 대체로 시민이 5~15%p 유리해진다. */
const SIGHT_TOWN_WIN: typeof TOWN_WIN = {
  7: { 1: 89, 2: 34 },
  8: { 2: 54 },
  9: { 2: 64 },
  10: { 2: 69, 3: 28 },
  11: { 3: 41 },
  12: { 2: 87, 3: 52 },
};
/** 복수의 화신이 있으면 시민 승률이 5~13%p 올랐다. 탐정·변호사는 차이가 거의 없었다. */
const AVENGER_BONUS = 10;

export type Balance = 'town' | 'even' | 'mafia';

export function balanceOf(players: number, config: Pick<RoomConfig, 'mafia' | 'police' | 'doctor' | 'avenger' | 'sight'>): Balance | null {
  if (config.police !== 1 || config.doctor !== 1) return null;
  const base = (config.sight ? SIGHT_TOWN_WIN : TOWN_WIN)[players]?.[config.mafia];
  if (base == null) return null;
  const rate = base + ((config.avenger ?? 0) > 0 ? AVENGER_BONUS : 0);
  return rate >= 62 ? 'town' : rate < 39 ? 'mafia' : 'even';
}
