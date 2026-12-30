import { houseMode } from './trial';
import type { RoomConfig } from './types';

/**
 * 인원·마피아 수별 시민 승률(%). 경찰 1·의사 1로 AI끼리 칸마다 400판을 붙여 잰 값이다(2026-12-30, 유령의 한 표 도입 뒤, 실제 방과 같은 0.25초 박자).
 * 사람끼리 하면 달라질 수 있어 방장에게는 숫자 대신 말로만 알린다. 다시 재기: npm run check:balance
 */
type Table = Record<number, Record<number, number>>;
/** 정통 마피아 */
const TOWN_WIN: Table = {
  5: { 1: 45 },
  6: { 1: 52, 2: 20 },
  7: { 1: 57, 2: 34 },
  8: { 2: 44 },
  9: { 2: 45 },
  10: { 2: 52, 3: 25 },
  11: { 2: 54, 3: 30 },
  12: { 2: 56, 3: 38 },
  13: { 3: 42 },
  14: { 3: 44 },
  15: { 3: 48, 4: 35 },
};
/** 저택의 밤: 지령을 어기면 마피아가 스스로 줄어 시민이 조금 유리하다. */
const MANOR_TOWN_WIN: Table = {
  6: { 1: 64 },
  7: { 1: 69, 2: 38 },
  8: { 2: 40 },
  9: { 2: 49 },
  10: { 2: 51 },
  11: { 2: 59, 3: 32 },
  12: { 2: 59, 3: 40 },
};
/** 정통에 사건 현장을 켰을 때. 단서가 하나 더 있어 시민이 15~25%p 유리해진다. */
const SIGHT_TOWN_WIN: Table = {
  7: { 1: 83, 2: 34 },
  8: { 2: 49 },
  9: { 2: 63 },
  10: { 2: 67, 3: 35 },
  11: { 2: 79, 3: 46 },
  12: { 2: 83, 3: 47 },
};
/** 복수의 화신이 있으면 시민 승률이 9명 12%p, 11명 7%p 올랐다. */
const AVENGER_BONUS = 9;

export type Balance = 'town' | 'even' | 'mafia';

function rateOf(players: number, mafia: number, config: RoomConfig): number | null {
  if (config.police !== 1 || config.doctor !== 1) return null;
  const mode = houseMode(config);
  // 직접 고른 규칙과, 저택의 밤에 사건 현장까지 켠 판은 재지 않았다.
  if (mode === 'custom' || (mode === 'manor' && config.sight)) return null;
  const table = mode === 'manor' ? MANOR_TOWN_WIN : config.sight ? SIGHT_TOWN_WIN : TOWN_WIN;
  const base = table[players]?.[mafia];
  return base == null ? null : base + ((config.avenger ?? 0) > 0 ? AVENGER_BONUS : 0);
}

export function balanceOf(players: number, config: RoomConfig): Balance | null {
  const rate = rateOf(players, config.mafia, config);
  if (rate == null) return null;
  return rate >= 62 ? 'town' : rate < 39 ? 'mafia' : 'even';
}

/** 마피아를 한 명 늘리거나(1) 줄이면(-1) 절반에 더 가까워지는지. 재 보지 않았으면 0. */
export function balanceStep(players: number, config: RoomConfig): -1 | 0 | 1 {
  const side = balanceOf(players, config);
  if (!side || side === 'even') return 0;
  const step = side === 'town' ? 1 : -1;
  const now = rateOf(players, config.mafia, config)!;
  const next = rateOf(players, config.mafia + step, config);
  return next != null && Math.abs(next - 50) + 4 < Math.abs(now - 50) ? step : 0;
}
