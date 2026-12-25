import { card } from './cards';
import { fameOf } from './daehaengsu';
import type { GameState, Player } from './types';

/**
 * 승리 길: 여정에서는 고장마다 이기는 방법이 다르다 (나 = 0번 자리에게만).
 * 맞수는 늘 하던 대로 명성을 모아 추천을 노리고, 나는 그 고장의 길로 먼저 닿아야 한다.
 * 고장의 길을 이기면 '비법'이 하나씩 쌓이고, 다 모으면 대행수의 달인.
 */
export type PathId =
  /** 다섯 색 가게를 두 곳씩 */
  | 'five'
  /** 납품 의뢰 */
  | 'orders'
  /** 줄대기 */
  | 'lines'
  /** 물산을 팔아 번 엽전 */
  | 'coins'
  /** 정식: 자격을 갖추고 명성 */
  | 'crown'
  /** 같은 물산 가게 */
  | 'mono'
  /** 정한 바퀴 안에 명성 */
  | 'swift'
  /** 가운데 줄과 맨 윗줄 가게 */
  | 'tops'
  /** 계약해 둔 가게로 쌓은 명성 */
  | 'deeds'
  /** 가게 수를 넘기지 않고 명성 */
  | 'slim';

/** 판에 적어 두는 길 (판 도중에 숫자를 고쳐도 하던 판은 그대로) */
export interface PathRule {
  id: PathId;
  need: number;
  /** swift: 이 바퀴까지 */
  limit?: number;
  /** slim: 가게는 이만큼까지 */
  cap?: number;
  /** 맞수도 같은 길로 겨루는 고장: 맞수(1번 자리)가 채워야 할 수 */
  foe?: number;
}

/** 이 자리가 고장의 길로 겨루는 사람인가 (정식 길은 보통 판과 같다) */
export function onPath(state: GameState, seat: number): PathRule | null {
  const rule = state.path;
  if (!rule || rule.id === 'crown') return null;
  if (seat === 0) return rule;
  return seat === 1 && rule.foe ? { ...rule, need: rule.foe } : null;
}

const colorCounts = (p: Player) => {
  const n = [0, 0, 0, 0, 0];
  for (const id of p.cards) n[card(id).color] += 1;
  return n;
};
const mostOfColor = (p: Player) => Math.max(...colorCounts(p));

/** 길을 얼마나 왔나 */
export function pathHave(state: GameState, rule: PathRule, seat = 0): number {
  const p = state.players[seat];
  switch (rule.id) {
    case 'five':
      return colorCounts(p).reduce((n, c) => n + Math.min(2, c), 0);
    case 'orders':
      return p.orders ?? 0;
    case 'lines':
      return p.lines?.length ?? 0;
    case 'coins':
      return state.log.reduce((n, e) => n + (e.kind === 'sell' && e.seat === seat ? (e.coins ?? 0) : 0), 0);
    case 'mono':
      return mostOfColor(p);
    case 'tops':
      return p.cards.filter((id) => card(id).tier >= 2).length;
    case 'deeds':
      return state.log.reduce((n, e) => n + (e.kind === 'buy' && e.seat === seat && e.deed ? card(e.card).points : 0), 0);
    case 'swift':
    case 'slim':
    case 'crown':
      return fameOf(p);
  }
}

export function pathDone(state: GameState, seat = 0): boolean {
  const rule = onPath(state, seat);
  return !!rule && pathHave(state, rule, seat) >= rule.need;
}

/** 알짜의 길: 가게를 더 못 들이나 */
export const shopsFull = (state: GameState, seat: number): boolean => {
  const rule = onPath(state, seat);
  return rule?.id === 'slim' && rule.cap !== undefined && state.players[seat].cards.length >= rule.cap;
};
