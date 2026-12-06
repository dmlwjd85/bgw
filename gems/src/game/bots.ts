import { card, noble } from './cards';
import { bonuses, hasMove, overflow, payment, points, RESERVE_LIMIT, tokenCount, TOKEN_LIMIT } from './engine';
import { GOLD, type Action, type Color, type Five, type GameState, type Gem, type Player } from './types';

/** 이 카드를 사려면 아직 모자란 토큰 수 (색별) */
function missing(p: Player, cardId: string): Five {
  const cost = card(cardId).cost;
  const bonus = bonuses(p);
  const out: Five = [0, 0, 0, 0, 0];
  for (let c = 0; c < 5; c += 1) out[c] = Math.max(0, cost[c] - bonus[c] - p.tokens[c]);
  return out;
}

function shortBy(p: Player, cardId: string): number {
  const gap = missing(p, cardId).reduce((a, b) => a + b, 0);
  return Math.max(0, gap - p.tokens[GOLD]);
}

/** 귀족에 다가가는 정도: 이 색 보너스가 남은 귀족 요구에 얼마나 보탬이 되나 */
function nobleHelp(state: GameState, p: Player, color: Color): number {
  const have = bonuses(p);
  let help = 0;
  for (const id of state.nobles) {
    const need = noble(id).need[color];
    if (need > have[color]) help += 0.6;
  }
  return help;
}

function value(state: GameState, p: Player, cardId: string): number {
  const c = card(cardId);
  const early = points(p) < 6 ? 1.2 : 0.4; // 초반엔 보너스(할인)가 귀하다
  return c.points * 2.2 + early + nobleHelp(state, p, c.color);
}

function candidates(state: GameState, p: Player): string[] {
  const market = state.market.flat().filter((id): id is string => !!id);
  return [...market, ...p.reserved];
}

function chooseDiscard(state: GameState, p: Player): Gem[] {
  let extra = overflow(state, state.turn);
  const tokens = p.tokens.slice();
  // 목표 카드에 필요 없는 색부터, 많이 가진 색부터 버린다. 황금은 마지막.
  const target = pickTarget(state, p);
  const need: number[] = [0, 0, 0, 0, 0];
  if (target) {
    const cost = card(target).cost;
    const bonus = bonuses(p);
    for (let c = 0; c < 5; c += 1) need[c] = Math.max(0, cost[c] - bonus[c]);
  }
  const out: Gem[] = [];
  while (extra > 0) {
    let best = -1;
    let bestScore = -Infinity;
    for (let g = 0; g < 5; g += 1) {
      if (tokens[g] <= 0) continue;
      const spare = tokens[g] - need[g];
      const score = spare * 10 + tokens[g];
      if (score > bestScore) {
        bestScore = score;
        best = g;
      }
    }
    if (best < 0) best = GOLD;
    tokens[best] -= 1;
    out.push(best as Gem);
    extra -= 1;
  }
  return out;
}

function pickTarget(state: GameState, p: Player): string | null {
  let best: string | null = null;
  let bestScore = -Infinity;
  for (const id of candidates(state, p)) {
    const score = value(state, p, id) / (shortBy(p, id) + 1);
    if (score > bestScore) {
      bestScore = score;
      best = id;
    }
  }
  return best;
}

function takeToward(state: GameState, p: Player, target: string | null): Color[] | null {
  const open = ([0, 1, 2, 3, 4] as Color[]).filter((c) => state.bank[c] > 0);
  if (open.length === 0) return null;
  const miss = target ? missing(p, target) : ([0, 0, 0, 0, 0] as Five);
  // 한 색이 2개 이상 모자라고 그 색이 넉넉하면 같은 색 2개
  const double = ([0, 1, 2, 3, 4] as Color[]).find((c) => miss[c] >= 2 && state.bank[c] >= 4);
  const room = TOKEN_LIMIT - tokenCount(p);
  if (double !== undefined && (room >= 2 || open.length < 3)) return [double, double];
  const ranked = open.slice().sort((a, b) => miss[b] - miss[a] || state.bank[b] - state.bank[a]);
  return ranked.slice(0, Math.min(3, ranked.length));
}

export function botAction(state: GameState): Action {
  const seat = state.turn;
  const p = state.players[seat];
  if (state.phase === 'discard') return { type: 'discard', gems: chooseDiscard(state, p) };
  if (state.phase === 'noble') return { type: 'noble', noble: state.nobleChoices[0] };

  // 1) 살 수 있는 것 중 가장 값진 것
  let buy: string | null = null;
  let buyScore = -Infinity;
  for (const id of candidates(state, p)) {
    if (!payment(p, id)) continue;
    const score = value(state, p, id) - card(id).cost.reduce((a, b) => a + b, 0) * 0.05;
    if (score > buyScore) {
      buyScore = score;
      buy = id;
    }
  }
  const target = pickTarget(state, p);
  if (buy && (buy === target || buyScore >= 1)) return { type: 'buy', card: buy };

  // 2) 토큰이 꽉 차 가면 목표 카드를 찜하고 황금을 받는다
  if (tokenCount(p) >= TOKEN_LIMIT - 1 && p.reserved.length < RESERVE_LIMIT && target && !p.reserved.includes(target)) {
    return { type: 'reserve', card: target };
  }

  // 3) 목표 쪽으로 토큰 가져오기
  const take = takeToward(state, p, target);
  if (take) return { type: 'take', gems: take };

  if (buy) return { type: 'buy', card: buy };
  if (p.reserved.length < RESERVE_LIMIT) {
    const visible = state.market.flat().find((id): id is string => !!id);
    if (visible) return { type: 'reserve', card: visible };
    const tier = ([1, 2, 3] as const).find((t) => state.decks[t - 1].length > 0);
    if (tier) return { type: 'reserve', tier };
  }
  if (!hasMove(state, seat)) return { type: 'pass' };
  return { type: 'pass' };
}
