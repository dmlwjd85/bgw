import { CARDS, NOBLES, card, noble } from './cards';
import {
  GOLD,
  type Action,
  type BotLevel,
  type Color,
  type Five,
  type GameState,
  type Gem,
  type Player,
  type Six,
  type Tier,
} from './types';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
export const TOKEN_LIMIT = 10;
export const RESERVE_LIMIT = 3;
export const MARKET_SLOTS = 4;
export const DEFAULT_GOAL = 15;
/** 고를 수 있는 목표 명성 */
export const GOALS = [15, 16, 21] as const;

export function cleanGoal(n: unknown): number {
  const v = Number(n);
  return (GOALS as readonly number[]).includes(v) ? v : DEFAULT_GOAL;
}

/** 인원별 색 토큰 수 (황금은 언제나 5개) */
export function tokensFor(count: number): number {
  if (count <= 2) return 4;
  if (count === 3) return 5;
  return 7;
}

/** 같은 씨앗이면 같은 판이 나오는 난수 (mulberry32) */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: T[], rand: () => number): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface Seat {
  id: string;
  name: string;
  bot: boolean;
  level?: BotLevel;
}

export function createGame(seats: Seat[], seed: number, goal = DEFAULT_GOAL, first = 0): GameState {
  if (seats.length < MIN_PLAYERS || seats.length > MAX_PLAYERS) throw new Error('players');
  const rand = rng(seed);
  const each = tokensFor(seats.length);
  const deck = (tier: Tier) => shuffle(CARDS.filter((c) => c.tier === tier).map((c) => c.id), rand);
  const decks: [string[], string[], string[]] = [deck(1), deck(2), deck(3)];
  const market: GameState['market'] = [[], [], []];
  for (let t = 0; t < 3; t += 1) {
    for (let s = 0; s < MARKET_SLOTS; s += 1) market[t].push(decks[t].shift() ?? null);
  }
  const nobles = shuffle(NOBLES.map((n) => n.id), rand).slice(0, seats.length + 1);
  return {
    version: 1,
    seed,
    players: seats.map((s) => ({
      id: s.id,
      name: s.name,
      bot: s.bot,
      ...(s.bot ? { level: s.level ?? 2 } : {}),
      tokens: [0, 0, 0, 0, 0, 0],
      cards: [],
      reserved: [],
      hidden: [],
      nobles: [],
    })),
    bank: [each, each, each, each, each, 5],
    decks,
    market,
    nobles,
    turn: first,
    first,
    round: 1,
    phase: 'play',
    lastRound: false,
    nobleChoices: [],
    winners: [],
    log: [],
    goal,
  };
}

export function bonuses(player: Player): Five {
  const out: Five = [0, 0, 0, 0, 0];
  for (const id of player.cards) out[card(id).color] += 1;
  return out;
}

export function points(player: Player): number {
  let sum = 0;
  for (const id of player.cards) sum += card(id).points;
  for (const id of player.nobles) sum += noble(id).points;
  return sum;
}

export function tokenCount(player: Player): number {
  return player.tokens.reduce((a, b) => a + b, 0);
}

/** 낼 토큰 (보너스 먼저, 모자라면 황금). 못 사면 null */
export function payment(player: Player, cardId: string): Six | null {
  const cost = card(cardId).cost;
  const bonus = bonuses(player);
  const pay: Six = [0, 0, 0, 0, 0, 0];
  let goldNeed = 0;
  for (let c = 0; c < 5; c += 1) {
    const need = Math.max(0, cost[c] - bonus[c]);
    const use = Math.min(need, player.tokens[c]);
    pay[c] = use;
    goldNeed += need - use;
  }
  if (goldNeed > player.tokens[GOLD]) return null;
  pay[GOLD] = goldNeed;
  return pay;
}

/** 귀족이 찾아올 수 있는지 */
export function nobleFits(player: Player, nobleId: string): boolean {
  const need = noble(nobleId).need;
  const have = bonuses(player);
  return need.every((n, c) => have[c] >= n);
}

export function marketTier(state: GameState, cardId: string): { tier: number; slot: number } | null {
  for (let t = 0; t < 3; t += 1) {
    const slot = state.market[t].indexOf(cardId);
    if (slot >= 0) return { tier: t, slot };
  }
  return null;
}

export function playerScore(state: GameState, seat: number): number {
  return points(state.players[seat]);
}

export interface Outcome {
  ok: boolean;
  error?: string;
  state: GameState;
}

function fail(state: GameState, error: string): Outcome {
  return { ok: false, error, state };
}

function clone(state: GameState): GameState {
  return structuredClone(state);
}

/** 고를 수 있는 색 (은행에 남은 색) */
function availableColors(state: GameState): Color[] {
  return ([0, 1, 2, 3, 4] as Color[]).filter((c) => state.bank[c] > 0);
}

/** 이번 차례에 할 수 있는 일이 하나라도 있나 (없으면 넘기기 허용) */
export function hasMove(state: GameState, seat: number): boolean {
  const p = state.players[seat];
  if (availableColors(state).length > 0) return true;
  if (p.reserved.length < RESERVE_LIMIT) {
    if (state.market.some((row) => row.some((id) => id))) return true;
    if (state.decks.some((d) => d.length > 0)) return true;
  }
  const buyable = [...state.market.flat(), ...p.reserved].filter((id): id is string => !!id);
  return buyable.some((id) => payment(p, id));
}

function refill(state: GameState, tier: number, slot: number) {
  state.market[tier][slot] = state.decks[tier].shift() ?? null;
}

function checkTake(state: GameState, gems: Color[]): string | null {
  if (!Array.isArray(gems) || gems.length < 1 || gems.length > 3) return '토큰은 1~3개만 가져올 수 있어요.';
  if (gems.some((g) => !Number.isInteger(g) || g < 0 || g > 4)) return '그 토큰은 가져올 수 없어요.';
  const unique = new Set(gems);
  if (gems.length === 2 && unique.size === 1) {
    if (state.bank[gems[0]] < 4) return '같은 색 2개는 그 색이 4개 이상 남았을 때만 돼요.';
    return null;
  }
  if (unique.size !== gems.length) return '서로 다른 색 3개, 또는 같은 색 2개만 돼요.';
  if (gems.some((g) => state.bank[g] < 1)) return '다 떨어진 색이 있어요.';
  if (gems.length < 3 && availableColors(state).length > gems.length) return '남은 색이 있으면 서로 다른 색 3개를 골라야 해요.';
  return null;
}

/** 차례를 마무리: 토큰 초과 → 버리기, 귀족 → 방문, 그다음 다음 사람 */
function finishTurn(state: GameState) {
  const seat = state.turn;
  const p = state.players[seat];
  if (tokenCount(p) > TOKEN_LIMIT) {
    state.phase = 'discard';
    return;
  }
  const fits = state.nobles.filter((id) => nobleFits(p, id));
  if (fits.length > 1) {
    state.phase = 'noble';
    state.nobleChoices = fits;
    return;
  }
  if (fits.length === 1) welcomeNoble(state, seat, fits[0]);
  advance(state);
}

function welcomeNoble(state: GameState, seat: number, nobleId: string) {
  state.nobles = state.nobles.filter((id) => id !== nobleId);
  state.players[seat].nobles.push(nobleId);
  state.log.push({ seat, kind: 'noble', noble: nobleId });
}

function advance(state: GameState) {
  const seat = state.turn;
  state.nobleChoices = [];
  if (!state.lastRound && points(state.players[seat]) >= state.goal) {
    state.lastRound = true;
    state.log.push({ seat, kind: 'last' });
  }
  const next = (seat + 1) % state.players.length;
  const first = state.first ?? 0;
  if (next === first && state.lastRound) {
    state.phase = 'over';
    state.winners = winnersOf(state);
    return;
  }
  if (next === first) state.round += 1;
  state.turn = next;
  state.phase = 'play';
}

/** 점수 최고 → 같으면 산 카드가 적은 사람 */
export function winnersOf(state: GameState): number[] {
  const rows = state.players.map((p, seat) => ({ seat, pts: points(p), cards: p.cards.length }));
  const best = Math.max(...rows.map((r) => r.pts));
  const top = rows.filter((r) => r.pts === best);
  const fewest = Math.min(...top.map((r) => r.cards));
  return top.filter((r) => r.cards === fewest).map((r) => r.seat);
}

export function act(input: GameState, seat: number, action: Action): Outcome {
  if (input.phase === 'over') return fail(input, '게임이 끝났어요.');
  if (seat !== input.turn) return fail(input, '내 차례가 아니에요.');
  const state = clone(input);
  const p = state.players[seat];

  if (state.phase === 'discard') {
    if (action.type !== 'discard') return fail(input, '토큰을 10개로 맞춰 주세요.');
    const back: Six = [0, 0, 0, 0, 0, 0];
    for (const g of action.gems ?? []) {
      if (!Number.isInteger(g) || g < 0 || g > GOLD) return fail(input, '그 토큰은 버릴 수 없어요.');
      back[g] += 1;
    }
    if (back.some((n, g) => n > p.tokens[g])) return fail(input, '가진 것보다 많이 버릴 수 없어요.');
    if (tokenCount(p) - action.gems.length !== TOKEN_LIMIT) return fail(input, `딱 ${TOKEN_LIMIT}개가 되게 버려 주세요.`);
    for (let g = 0; g < 6; g += 1) {
      p.tokens[g] -= back[g];
      state.bank[g] += back[g];
    }
    state.log.push({ seat, kind: 'discard', gems: action.gems.slice() });
    state.phase = 'play';
    finishTurn(state);
    return { ok: true, state };
  }

  if (state.phase === 'noble') {
    if (action.type !== 'noble' || !state.nobleChoices.includes(action.noble)) return fail(input, '찾아올 손님을 골라 주세요.');
    welcomeNoble(state, seat, action.noble);
    advance(state);
    return { ok: true, state };
  }

  switch (action.type) {
    case 'take': {
      const err = checkTake(state, action.gems);
      if (err) return fail(input, err);
      for (const g of action.gems) {
        state.bank[g] -= 1;
        p.tokens[g] += 1;
      }
      state.log.push({ seat, kind: 'take', gems: action.gems.slice() });
      break;
    }
    case 'reserve': {
      if (p.reserved.length >= RESERVE_LIMIT) return fail(input, `찜은 ${RESERVE_LIMIT}장까지예요.`);
      let id: string | null = null;
      let tier: Tier;
      if (action.card) {
        const at = marketTier(state, action.card);
        if (!at) return fail(input, '그 카드는 지금 진열대에 없어요.');
        id = action.card;
        tier = (at.tier + 1) as Tier;
        refill(state, at.tier, at.slot);
      } else if (action.tier && [1, 2, 3].includes(action.tier)) {
        tier = action.tier;
        id = state.decks[tier - 1].shift() ?? null;
        if (!id) return fail(input, '그 더미는 비었어요.');
        p.hidden.push(id);
      } else {
        return fail(input, '찜할 카드를 골라 주세요.');
      }
      p.reserved.push(id);
      const gold = state.bank[GOLD] > 0;
      if (gold) {
        state.bank[GOLD] -= 1;
        p.tokens[GOLD] += 1;
      }
      state.log.push({ seat, kind: 'reserve', card: action.card ? id : null, tier, gold });
      break;
    }
    case 'buy': {
      const fromMarket = marketTier(state, action.card);
      const fromHand = p.reserved.indexOf(action.card);
      if (!fromMarket && fromHand < 0) return fail(input, '살 수 있는 카드가 아니에요.');
      const pay = payment(p, action.card);
      if (!pay) return fail(input, '토큰이 모자라요.');
      for (let g = 0; g < 6; g += 1) {
        p.tokens[g] -= pay[g];
        state.bank[g] += pay[g];
      }
      if (fromMarket) refill(state, fromMarket.tier, fromMarket.slot);
      else {
        p.reserved.splice(fromHand, 1);
        p.hidden = p.hidden.filter((id) => id !== action.card);
      }
      p.cards.push(action.card);
      state.log.push({ seat, kind: 'buy', card: action.card });
      break;
    }
    case 'pass': {
      if (hasMove(state, seat)) return fail(input, '할 수 있는 일이 남아 있어요.');
      state.log.push({ seat, kind: 'pass' });
      break;
    }
    default:
      return fail(input, '지금은 그 행동을 할 수 없어요.');
  }
  finishTurn(state);
  return { ok: true, state };
}

/** 버려야 할 개수 */
export function overflow(state: GameState, seat: number): number {
  return Math.max(0, tokenCount(state.players[seat]) - TOKEN_LIMIT);
}

export function allGems(): Gem[] {
  return [0, 1, 2, 3, 4, GOLD];
}
