import { card } from './cards';
import { fameOf, specialOf } from './daehaengsu';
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
  | 'slim'
  /** 맞수보다 명성 앞서기 */
  | 'lead'
  /** 물산 나누기 */
  | 'share'
  /** 현판 달린 가게 */
  | 'signs'
  /** 물산도 돈도 내지 않고 들인 가게 */
  | 'free'
  /** 앞의 열네 길을 조금씩 다시 */
  | 'master';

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
    case 'lead':
      return Math.max(0, fameOf(p) - Math.max(...state.players.filter((_, i) => i !== seat).map(fameOf)));
    case 'share':
      return p.shares ?? 0;
    case 'signs':
      return p.cards.filter((id) => specialOf(id)).length;
    case 'free':
      return state.log.filter((e) => e.kind === 'buy' && e.seat === seat && e.free).length;
    case 'master':
      return state.mastered?.length ?? 0;
  }
}

/** 에도 달인의 길: 지나온 열네 길을 조금씩. 한 번 채운 길은 뒤에 줄어도 남는다 */
export const MASTER: { id: Exclude<PathId, 'master'>; seal: string; name: string; need: number; text: string }[] = [
  { id: 'five', seal: '具', name: '구색', need: 5, text: '다섯 색 가게 1곳씩' },
  { id: 'orders', seal: '信', name: '약속', need: 2, text: '납품 2번' },
  { id: 'lines', seal: '人', name: '사람', need: 2, text: '명사 2명에게 줄대기' },
  { id: 'coins', seal: '流', name: '흐름', need: 5, text: '동전 5개 벌기' },
  { id: 'crown', seal: '大', name: '대행수', need: 1, text: '대상점 가게 1곳' },
  { id: 'mono', seal: '專', name: '한 우물', need: 4, text: '같은 물산 가게 4곳' },
  { id: 'swift', seal: '速', name: '바람', need: 6, text: '14바퀴 안에 명성 6점' },
  { id: 'tops', seal: '關', name: '큰 문', need: 3, text: '도매점·대상점 3곳' },
  { id: 'deeds', seal: '券', name: '문서', need: 2, text: '계약해 둔 가게 2곳 들이기' },
  { id: 'slim', seal: '精', name: '알짜', need: 1, text: '명성 4점 이상 가게 1곳' },
  { id: 'lead', seal: '先', name: '앞바람', need: 4, text: '맞수보다 명성 4점 앞서기' },
  { id: 'share', seal: '分', name: '나눔', need: 2, text: '물산 나누기 2번' },
  { id: 'signs', seal: '額', name: '간판', need: 3, text: '현판 달린 가게 3곳' },
  { id: 'free', seal: '空', name: '빈손', need: 1, text: '빈손으로 1곳 들이기' },
];
export const SWIFT_BY = 14;

/** 달인의 길 한 칸을 얼마나 채웠나 */
export function masterHave(state: GameState, id: PathId, seat = 0): number {
  const p = state.players[seat];
  if (state.mastered?.includes(id)) return MASTER.find((m) => m.id === id)!.need;
  switch (id) {
    case 'five':
      return colorCounts(p).filter((n) => n > 0).length;
    case 'crown':
      return p.cards.filter((x) => card(x).tier === 3).length;
    case 'deeds':
      return state.log.filter((e) => e.kind === 'buy' && e.seat === seat && e.deed).length;
    case 'slim':
      return p.cards.filter((x) => card(x).points >= 4).length;
    case 'swift':
      return state.round <= SWIFT_BY ? fameOf(p) : 0;
    default:
      return pathHave(state, { id, need: 0 }, seat);
  }
}

/** 이번 차례로 새로 채운 길을 적는다 */
export function noteMastered(state: GameState) {
  if (state.path?.id !== 'master') return;
  for (const m of MASTER) {
    if (state.mastered?.includes(m.id) || masterHave(state, m.id) < m.need) continue;
    state.mastered = [...(state.mastered ?? []), m.id];
    state.log.push({ seat: 0, kind: 'mastered', way: m.id, round: state.round });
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
