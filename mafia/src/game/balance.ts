import type { RoomConfig } from './types';

/**
 * 인원·마피아 수별 시민 승률(%). 같이 하기 기본 규칙(경찰 1·의사 1·현장 증언)으로
 * AI끼리 칸마다 300~500판을 붙여 잰 값이다. 사람끼리 하면 달라질 수 있어 방장에게는 숫자 대신 말로만 알린다.
 */
const TOWN_WIN: Record<number, Record<number, number>> = {
  7: { 1: 79, 2: 37 },
  8: { 2: 49 },
  9: { 2: 55 },
  10: { 2: 65, 3: 30 },
  11: { 3: 38 },
  12: { 2: 76, 3: 45 },
};
/** 복수의 화신이 있으면 시민 승률이 5~13%p 올랐다. 탐정·변호사는 차이가 거의 없었다. */
const AVENGER_BONUS = 10;

export type Balance = 'town' | 'even' | 'mafia';

export function balanceOf(players: number, config: Pick<RoomConfig, 'mafia' | 'police' | 'doctor' | 'avenger'>): Balance | null {
  if (config.police !== 1 || config.doctor !== 1) return null;
  const base = TOWN_WIN[players]?.[config.mafia];
  if (base == null) return null;
  const rate = base + ((config.avenger ?? 0) > 0 ? AVENGER_BONUS : 0);
  return rate >= 62 ? 'town' : rate < 39 ? 'mafia' : 'even';
}
