/**
 * 조선 대행수: 거상 위에 얹는 규칙 데이터. 이름과 글은 worlds/(조선·중국)에 있고 여기엔 규칙과 숫자만 둔다.
 * 측근 12명 · 장날 카드 24장 · 특수 가게 24장 · 도(특산물).
 * 엔진(engine.ts)이 이 표를 읽어 판을 굴린다.
 */
import { CARDS, card } from './cards';
import { feastDay, highTide, kilnOpens, snowRound, windRound } from './journey';
import { courtTitle, eulReul, eunNeun, euro, iGa, W, type RumorKind, type SpecialKind, type WorldId } from './world';
import { GOLD, type Color, type Five, type GameState, type Player, type Six } from './types';

// ---------------- 출신 ----------------
export function provinceOf(color: Color) {
  const list = W().provinces;
  return list.find((p) => p.color === color) ?? list[0];
}

// ---------------- 특수 가게 ----------------
export type { RumorKind, SpecialKind } from './world';
/**
 * 현판은 4종만 쓴다 (역참·서원은 효과가 작고 외울 것만 늘려서 뺌. 타입은 예전 판을 위해 남김).
 * 네 현판의 힘이 비슷하게 맞춰져 있다: 가게 1곳을 미리 쥔 2명 판 승률이
 * 현판 없음 72%, 객주 74 · 전당포 74 · 포구 80 · 장시 83% (2026-12-25, 거상 AI 550판씩, 오차 ±4).
 * 예전 객주('받기 때 1개 더')는 90%라 혼자 너무 셌다.
 */
const KINDS: SpecialKind[] = ['inn', 'port', 'pawn', 'fair'];

/** 기존 90장 중 1·2단계 24장에 현판을 단다 (색마다 고르게) */
function buildSpecials(): Map<string, SpecialKind> {
  const picked: string[] = [];
  for (let c = 0; c < 5; c += 1) {
    picked.push(`t1-${c}-2`, `t1-${c}-5`, `t2-${c}-0`, `t2-${c}-2`);
  }
  for (let c = 0; c < 4; c += 1) picked.push(`t1-${c}-6`);
  const map = new Map<string, SpecialKind>();
  picked.forEach((id, i) => {
    if (CARDS.some((x) => x.id === id)) map.set(id, KINDS[i % KINDS.length]);
  });
  return map;
}
export const SPECIALS = buildSpecials();

/** 같은 물산 2개를 받으려면 그 더미에 남아 있어야 하는 수 (객주 현판이 있으면 2개만 남아도 된다. 황해는 물때를 따른다) */
export function pairFloor(p: Player, state?: GameState): number {
  if (hasSpecial(p, 'inn')) return 2;
  if (state?.stage === 'hwanghae') return highTide(state.round) ? 2 : 99;
  return 4;
}

/** 한 번에 받을 수 있는 물산 수: 보부상은 발품을 팔아 서로 다른 것 3개까지, 객주부터는 2개 */
export function takeMax(state: GameState, p: Player): number {
  if (state.stage === 'simyang' && snowRound(state.round)) return 1; // 심양 눈보라
  return rankOf(state, p) === 0 ? 3 : 2;
}

/** 심양 수레: 눈보라가 안 치는 바퀴에, 더미에 4개 이상 남은 물산은 같은 것 3개까지 */
export function cartLoad(state: GameState, color: Color): boolean {
  return state.stage === 'simyang' && !snowRound(state.round) && state.bank[color] >= 4;
}

/** 열하 등불 잔치: 이 바퀴엔 모든 귀인이 때를 가리지 않고 만나 주고, 줄을 대면 명성 1점 더 */
export const feastNow = (state: GameState, round = state.round): boolean => state.stage === 'yeolha' && feastDay(round);

/** 산해관 통행세: 2·3단계 가게는 엽전(은자) 1개를 더 내고, 물산은 2개 덜 낸다 */
export const GATE_CUT = 2;
export function gateToll(state: GameState, cardId: string): number {
  return state.stage === 'sanhae' && card(cardId).tier >= 2 ? 1 : 0;
}

/** 쓰시마 순풍: 이 바퀴엔 모두 두 번씩 둔다 */
export const windNow = (state: GameState, round = state.round): boolean => state.stage === 'tsushima' && windRound(round);

/** 나눔: 물산을 내어 줄 수 있는 고장 */
export const canShareHere = (state: GameState): boolean => state.stage === 'tomo' || state.stage === 'edo';
export const SHARE_GOODS = 3;

/** 오사카 시세판: 이 바퀴에 오른 물산과 내린 물산 */
export function boardAt(state: Pick<GameState, 'seed' | 'stage'>, round: number): { up: Color; down: Color } | null {
  if (state.stage !== 'osaka') return null;
  const at = (r: number) => {
    let x = (state.seed ^ Math.imul(r + 71, 0x9e3779b1)) >>> 0;
    x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) >>> 0;
    return (x ^ (x >>> 13)) >>> 0;
  };
  const v = at(round);
  const up = (v % 5) as Color;
  return { up, down: ((up + 1 + ((v >>> 8) % 4)) % 5) as Color };
}
/** 지금 오른 물산을 팔면 1개에 동전 1개 */
export const risen = (state: GameState): Color | null => boardAt(state, state.round)?.up ?? null;
export const fallen = (state: GameState): Color | null => boardAt(state, state.round)?.down ?? null;

/** 팔 때 받는 엽전: 보통 1개, 전당포 현판이 있으면 판 물산마다 1개 */
export function sellCoins(p: Player, count: number): number {
  return hasSpecial(p, 'pawn') ? count : 1;
}

export function specialOf(cardId: string): SpecialKind | null {
  return SPECIALS.get(cardId) ?? null;
}

export function hasSpecial(p: Player, kind: SpecialKind): boolean {
  return p.cards.some((id) => SPECIALS.get(id) === kind);
}

// ---------------- 장날 카드 ----------------
/**
 * 장날 카드: 모두 나쁜 일. 도마다 짝이 되는 카드 하나에 내성(면역)이 있다.
 * 판에 앉은 사람들의 도 수만큼만 카드를 만들고(1대1), 한 판에 한 번씩만, 한 바퀴 동안 적용.
 * 한 바퀴 전에 소문이 돈다: 다음 바퀴에 터질 카드를 미리 보여 줘서 팔아 두거나 세금에 대비할 수 있게 한다.
 */
/** 장날 카드마다 해설 음성 (일레븐랩스 도윤) */
export const RUMOR_VOICE: Record<RumorKind, number> = { fest: 0, dro: 1, sink: 2, trade: 3, insp: 4, calm: 5, har: 6, qing: 7 };

/** 좋은 일 카드인가 */
export const isBoon = (kind: RumorKind) => kind === 'fest' || kind === 'trade';

/** 도(특산물 색) ↔ 면역인 장날 카드 */
export const IMMUNE_TO: Record<number, RumorKind> = {
  1: 'insp', // 경기: 한양 코앞이라 장부가 늘 깨끗
  0: 'dro', // 전라: 벽골제 저수지
  2: 'qing', // 평안: 의주 만상, 청 사신을 다뤄 봄
  3: 'sink', // 강원: 뱃길 대신 산길로 나름
  4: 'har', // 황해: 해주 먹은 풍년에도 값이 안 떨어짐
};
/** 이 장날 카드에 면역인 도 (특산물 색) */
export function immuneProv(kind: RumorKind): Color | null {
  const hit = Object.entries(IMMUNE_TO).find(([, k]) => k === kind);
  return hit ? (Number(hit[0]) as Color) : null;
}

/** 판에 앉은 도마다 나쁜 일 카드 1장 + 좋은 일 카드 2장 (색이 붙는 카드는 색을 무작위로) */
export function rumorDeckFor(provs: Color[], rand: () => number): string[] {
  const bad = provs.map((prov) => {
    const kind = IMMUNE_TO[prov];
    const color = kind === 'insp' || kind === 'qing' ? 0 : Math.floor(rand() * 5);
    return `${kind}-${color}`;
  });
  const good = [`fest-${Math.floor(rand() * 5)}`, `trade-${Math.floor(rand() * 5)}`];
  return [...bad, ...good];
}

/** (예전 판과 시험용) 모든 장날 카드 */
export function rumorIds(): string[] {
  const out: string[] = [];
  for (const k of ['har', 'dro', 'sink'] as RumorKind[]) for (let c = 0; c < 5; c += 1) out.push(`${k}-${c}`);
  out.push('qing-0', 'insp-0');
  for (let c = 0; c < 5; c += 1) out.push(`fest-${c}`, `trade-${c}`);
  return out;
}

export function rumor(id: string): { kind: RumorKind; color: Color } {
  const [k, c] = id.split('-');
  return { kind: k as RumorKind, color: Number(c) as Color };
}

/** 지금 바퀴의 장날 효과 (판 전체 기준) */
export function eventIs(state: GameState, kind: RumorKind): Color | null {
  if (!state.event) return null;
  const r = rumor(state.event);
  return r.kind === kind ? r.color : null;
}

/** 이 사람이 지금 장날 카드에 면역인가: 짝이 되는 도이거나, 상선에게 줄을 댔거나 */
export function isImmune(state: GameState, p: Player): boolean {
  if (!state.event) return true;
  const kind = rumor(state.event).kind;
  if (isBoon(kind)) return false; // 좋은 일은 모두 받는다
  if (p.prov !== undefined && IMMUNE_TO[p.prov] === kind) return true;
  const seat = state.players.indexOf(p);
  return !!state.courts?.some((r) => court(r.id).shield && r.slots.includes(seat));
}

/** 이 장날 카드가 터지면 이 사람도 걸리는가 (소문 미리 보기용: 좋은 일은 모두, 나쁜 일은 면역이면 안 걸림) */
export function cardHits(state: GameState, p: Player, id: string): boolean {
  const kind = rumor(id).kind;
  if (isBoon(kind)) return true;
  if (p.prov !== undefined && IMMUNE_TO[p.prov] === kind) return false;
  const seat = state.players.indexOf(p);
  return !state.courts?.some((r) => court(r.id).shield && r.slots.includes(seat));
}

/** 이 사람에게 걸리는 장날 효과 (면역이면 없음) */
export function eventFor(state: GameState, p: Player, kind: RumorKind): Color | null {
  const c = eventIs(state, kind);
  return c !== null && !isImmune(state, p) ? c : null;
}

/** (예전 판) 장날 카드가 터질 확률 (남은 카드가 있을 때, 바퀴마다). 조용한 바퀴가 연달아 QUIET_MAX번이면 꼭 터진다 */
export const EVENT_CHANCE = 0.7;
export const QUIET_MAX = 1;

/** 판마다 같은 결과가 나오는 바퀴별 주사위 */
function roundRoll(state: GameState, round = state.round): number {
  let x = (state.seed ^ Math.imul(round + 1, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/** 장날이 서는 첫 바퀴와 마지막 바퀴: 판이 보통 30바퀴 안팎이라, 막판 결판 무렵(25바퀴~)엔 장날을 다 치른 뒤가 되게 */
export const EVENT_FIRST = 3;
export const EVENT_LAST = 24;

/**
 * 장날 카드 수만큼 장이 서는 바퀴를 판 전체에 고르게 정한다 (EVENT_FIRST~EVENT_LAST).
 * 간격은 고르되 판마다 ±1바퀴 흔들어 늘 같은 바퀴는 아니게. 이웃한 장날은 2바퀴 이상 떨어진다.
 */
export function planEvents(state: GameState) {
  const n = state.rumorDeck?.length ?? 0;
  if (!n) {
    state.eventRounds = [];
    return;
  }
  const step = n > 1 ? (EVENT_LAST - EVENT_FIRST) / (n - 1) : 0;
  const out: number[] = [];
  for (let i = 0; i < n; i += 1) {
    const base = Math.round(EVENT_FIRST + i * step);
    const jit = i === 0 || i === n - 1 ? 0 : Math.floor(roundRoll(state, 1000 + i) * 3) - 1;
    const prev = out.length ? out[out.length - 1] : EVENT_FIRST - 2;
    out.push(Math.max(prev + 2, base + jit));
  }
  state.eventRounds = out;
}

/** 이 바퀴에 장날 카드가 터지는가 (미리 정해 둔 바퀴라 한 바퀴 앞을 미리 알 수 있다) */
function firesAt(state: GameState, round: number, quiet: number, left: number): boolean {
  if (left <= 0) return false;
  if (state.eventRounds) return state.eventRounds.includes(round);
  // 예전 판(장날 바퀴를 안 정해 둔 판): 바퀴마다 확률로
  return round > 1 && (quiet >= QUIET_MAX || roundRoll(state, round) < EVENT_CHANCE);
}

/** 바퀴가 시작될 때: 지난 장날은 끝나고, 남은 카드 중 하나가 무작위로 터질 수 있다. 다음 바퀴 소문도 정한다 */
export function startRound(state: GameState) {
  if (!state.prices) return;
  state.event = null;
  state.prices = [0, 0, 0, 0, 0];
  state.rumor = null;
  const deck = state.rumorDeck ?? [];
  if (firesAt(state, state.round, state.quiet ?? 0, deck.length)) {
    state.quiet = 0;
    const ev = deck.shift()!;
    state.event = ev;
    const r = rumor(ev);
    if (r.kind === 'dro') state.prices[r.color] = 1;
    if (r.kind === 'fest') state.prices[r.color] = -1;
    const hit = state.players.map((_, i) => i).filter((i) => !isBoon(r.kind) && cardHits(state, state.players[i], ev));
    state.log.push({ seat: -1, kind: 'event', card: ev, round: state.round, hit });
  } else if (state.round > 1) state.quiet = (state.quiet ?? 0) + 1;
  // 소문: 다음 바퀴에 터질 카드. 두 장 넘게 남았으면 명성이 가장 낮은 사람이 두 장 중 하나를 고른다
  const left = state.rumorDeck ?? [];
  const soon = firesAt(state, state.round + 1, state.quiet ?? 0, left.length);
  const choose = soon && left.length >= 2 && !state.lastRound && !!state.eventRounds;
  state.rumorPick = choose ? [left[0], left[1]] : null;
  state.rumor = soon && !choose ? left[0] : null;
  // 전라 강진: 세 바퀴마다 가마가 열려 모두 청자 1개
  if (state.stage === 'jeolla' && kilnOpens(state.round)) {
    const n = state.players.length;
    for (let k = 0; k < n; k += 1) {
      const p = state.players[((state.first ?? 0) + k) % n];
      if (state.bank[0] <= 0) break;
      state.bank[0] -= 1;
      p.tokens[0] += 1;
    }
    state.log.push({ seat: -1, kind: 'stage', stage: 'jeolla', round: state.round });
  }
  // 심양: 눈보라가 치는 바퀴
  if (state.stage === 'simyang' && snowRound(state.round)) state.log.push({ seat: -1, kind: 'stage', stage: 'simyang', round: state.round });
  // 쓰시마: 세 바퀴마다 순풍
  if (windNow(state)) state.log.push({ seat: -1, kind: 'stage', stage: 'tsushima', round: state.round });
  // 열하: 네 바퀴마다 등불 잔치
  if (feastNow(state)) state.log.push({ seat: -1, kind: 'stage', stage: 'yeolha', round: state.round });
}

/** 소문을 퍼뜨릴 사람: 명성이 가장 낮은 사람 (같으면 먼저 두는 사람: 시험해 보니 선 차례가 조금 불리해서 덜어 준다) */
export function rumorSeat(state: GameState, fame: (p: Player) => number): number {
  const n = state.players.length;
  const first = state.first ?? 0;
  let best = first;
  for (let k = 1; k < n; k += 1) {
    const s = (first + k) % n;
    if (fame(state.players[s]) < fame(state.players[best])) best = s;
  }
  return best;
}

// ---------------- 측근 ----------------
export type CourtNeed =
  | { kind: 'any'; n: number }
  | { kind: 'color'; color: Color; n: number }
  | { kind: 'tier'; tier: 1 | 2 | 3; n: number }
  | { kind: 'distinct'; n: number }
  | { kind: 'all5' }
  /** 두 색 가운데 하나라도 */
  | { kind: 'oneof'; colors: Color[]; n: number }
  /** 납품 의뢰를 해 본 횟수 */
  | { kind: 'orders'; n: number }
  /** 먼저 줄을 댄 다른 사람 수 (소개) */
  | { kind: 'lines'; n: number }
  /** 지금 쥐고 있는 계약증 */
  | { kind: 'deeds'; n: number }
  /** 짐이 이만큼 이하로 가벼운 사람만 */
  | { kind: 'light'; n: number };

export type CourtPay = {
  goods?: Partial<Record<Color, number>>;
  coin?: number;
  anyGoods?: number;
  distinct5?: boolean;
  /** 서로 다른 물산 몇 가지를 1개씩 */
  kinds?: number;
  /** 이 가운데 한 가지를 골라 */
  either?: [Color, number][];
  /** 앞사람보다 1개씩 더 (첫 사람이 base개) */
  rising?: { color: Color; base: number };
  /** 한 가지 물산만 (무엇이든) 이만큼 */
  same?: number;
  /** 가진 물산을 몽땅 (이 수 이상일 때만) */
  allGoods?: number;
};

/** 문을 여는 때 (없으면 언제나) */
export type CourtWhen =
  | { kind: 'odd' }
  | { kind: 'even' }
  | { kind: 'every'; n: number }
  | { kind: 'until'; round: number }
  | { kind: 'from'; round: number }
  /** 장날이 선 바퀴에만 */
  | { kind: 'event' }
  /** 혼자 1등인 사람은 빼고 */
  | { kind: 'humble' };

export interface Court {
  /** 이름과 대사는 worlds/의 courts[id] */
  id: string;
  /** 쓰는 초상(귀인 0~11) */
  portrait: number;
  need: CourtNeed;
  pay: CourtPay | null;
  /** 1·2·3번째 자리 명성 */
  fame: [number, number, number];
  /** 상선·표국 총수: 줄을 대면 장날 카드에 면역 */
  shield?: boolean;
  when?: CourtWhen;
  /** 이 신분부터 (보통 1 객주·점주. 0이면 봇짐장수도) */
  from?: Rank;
}

/**
 * 본편의 측근 12명. 사람마다 줄 대는 방식과 문 여는 때가 다르다 (2026-12-26, 예전에는 모두 '가게 조건 + 바칠 것' 한 가지).
 * 이름·대사·목소리는 그대로 두고, 그 사람의 일과 대사에 맞는 방식을 골랐다.
 */
export const COURTS: Court[] = [
  // 가까이 오라, 내 그대를 기억하겠다: 장날이면 몰래 궁을 나온다
  { id: 'seja', portrait: 9, need: { kind: 'distinct', n: 3 }, pay: { kinds: 4 }, fame: [4, 3, 2], when: { kind: 'event' } },
  // 수라간 안주인: 잔칫상 차리는 바퀴마다 물산을 몽땅 들인다
  { id: 'jejo', portrait: 6, need: { kind: 'any', n: 4 }, pay: { allGoods: 5 }, fame: [3, 2, 1], when: { kind: 'every', n: 3 } },
  // 군사에게 나눠 줄 놋그릇: 늦게 올수록 더 달라고 한다
  { id: 'byeong', portrait: 8, need: { kind: 'color', color: 2, n: 1 }, pay: { rising: { color: 2, base: 3 } }, fame: [3, 3, 3] },
  { id: 'daebi', portrait: 3, need: { kind: 'color', color: 1, n: 1 }, pay: { goods: { 1: 3 } }, fame: [3, 2, 1], when: { kind: 'humble' } },
  // 전하의 붓: 문서(계약증)를 쥔 사람만 만난다
  { id: 'doseung', portrait: 0, need: { kind: 'deeds', n: 1 }, pay: { goods: { 3: 1, 4: 1 } }, fame: [3, 2, 1] },
  { id: 'yejo', portrait: 4, need: { kind: 'oneof', colors: [0, 2], n: 1 }, pay: { either: [[0, 3], [2, 3]] }, fame: [3, 2, 1], when: { kind: 'odd' } },
  // 나라 곳간의 열쇠: 곳간은 짝수 바퀴에만 연다
  { id: 'hojo', portrait: 2, need: { kind: 'any', n: 3 }, pay: { coin: 1 }, fame: [3, 2, 1], when: { kind: 'even' } },
  { id: 'sangseon', portrait: 7, need: { kind: 'any', n: 2 }, pay: { coin: 1, anyGoods: 2 }, fame: [2, 1, 1], shield: true },
  { id: 'yeong', portrait: 5, need: { kind: 'tier', tier: 3, n: 1 }, pay: null, fame: [3, 2, 1] },
  // 팔도를 두루 살펴 왔소: 약속(납품)을 지킨 수를 센다
  { id: 'jwa', portrait: 1, need: { kind: 'orders', n: 2 }, pay: null, fame: [3, 2, 1], when: { kind: 'from', round: 8 } },
  { id: 'u', portrait: 10, need: { kind: 'tier', tier: 1, n: 4 }, pay: null, fame: [2, 2, 1], when: { kind: 'until', round: 14 } },
  // 그대의 이름이 궁궐 담장을 넘어왔습니다: 다른 측근의 소개로 만난다
  { id: 'jungjeon', portrait: 11, need: { kind: 'lines', n: 1 }, pay: { anyGoods: 2 }, fame: [3, 2, 1] },
];

/**
 * 중국편의 귀인 12명: 청나라 대신들과 지어낸 중요 인물.
 * 본편처럼 사람마다 줄 대는 방식과 문 여는 때가 다르다.
 */
export const CHINA_COURTS: Court[] = [
  { id: 'hobu', portrait: 0, need: { kind: 'any', n: 3 }, pay: { coin: 1 }, fame: [3, 2, 1] },
  { id: 'yebu', portrait: 1, need: { kind: 'color', color: 0, n: 1 }, pay: { goods: { 0: 2, 2: 2 } }, fame: [3, 2, 1], when: { kind: 'even' } },
  { id: 'byeongbu', portrait: 2, need: { kind: 'color', color: 2, n: 1 }, pay: { rising: { color: 2, base: 3 } }, fame: [3, 3, 3] },
  { id: 'taehu', portrait: 3, need: { kind: 'color', color: 1, n: 1 }, pay: { goods: { 1: 3 } }, fame: [3, 2, 1], when: { kind: 'humble' } },
  { id: 'daehak', portrait: 4, need: { kind: 'oneof', colors: [3, 4], n: 1 }, pay: { either: [[3, 3], [4, 3]] }, fame: [3, 2, 1], when: { kind: 'odd' } },
  { id: 'ibu', portrait: 5, need: { kind: 'orders', n: 2 }, pay: null, fame: [3, 2, 1], when: { kind: 'from', round: 8 } },
  { id: 'gongbu', portrait: 6, need: { kind: 'tier', tier: 1, n: 4 }, pay: null, fame: [2, 2, 1], when: { kind: 'until', round: 14 } },
  { id: 'gungi', portrait: 7, need: { kind: 'tier', tier: 3, n: 1 }, pay: null, fame: [3, 2, 1] },
  { id: 'chinwang', portrait: 8, need: { kind: 'distinct', n: 3 }, pay: { kinds: 4 }, fame: [4, 3, 2], when: { kind: 'event' } },
  { id: 'gongju', portrait: 9, need: { kind: 'lines', n: 1 }, pay: { anyGoods: 2 }, fame: [3, 2, 1] },
  { id: 'pyoguk', portrait: 10, need: { kind: 'any', n: 1 }, pay: { coin: 1, anyGoods: 2 }, fame: [2, 1, 1], shield: true, from: 0 },
  { id: 'joun', portrait: 11, need: { kind: 'any', n: 4 }, pay: { allGoods: 5 }, fame: [3, 2, 1], when: { kind: 'every', n: 3 } },
];

/**
 * 일본편의 명사 12명: 막부 대신과 봉행, 이름난 장인과 배우와 장사.
 * 새 방식 둘: 다도 명인은 짐이 가벼운 사람만, 해녀 대장은 한 가지 물산만 받는다.
 */
export const JAPAN_COURTS: Court[] = [
  { id: 'makbu', portrait: 0, need: { kind: 'tier', tier: 3, n: 1 }, pay: null, fame: [3, 2, 1] },
  { id: 'jaejeong', portrait: 1, need: { kind: 'any', n: 3 }, pay: { coin: 1 }, fame: [3, 2, 1], when: { kind: 'even' } },
  { id: 'dosi', portrait: 2, need: { kind: 'orders', n: 2 }, pay: null, fame: [3, 2, 1], when: { kind: 'from', round: 8 } },
  { id: 'seomju', portrait: 3, need: { kind: 'lines', n: 1 }, pay: { anyGoods: 2 }, fame: [3, 2, 1] },
  { id: 'yuhak', portrait: 4, need: { kind: 'deeds', n: 1 }, pay: { goods: { 2: 2 } }, fame: [3, 2, 1] },
  { id: 'dado', portrait: 5, need: { kind: 'light', n: 4 }, pay: { goods: { 3: 2 } }, fame: [3, 2, 1], when: { kind: 'humble' } },
  { id: 'kabuki', portrait: 6, need: { kind: 'distinct', n: 3 }, pay: { kinds: 4 }, fame: [4, 3, 2], when: { kind: 'event' } },
  { id: 'sumo', portrait: 7, need: { kind: 'any', n: 4 }, pay: { allGoods: 5 }, fame: [3, 2, 1], when: { kind: 'every', n: 3 } },
  { id: 'hwaga', portrait: 8, need: { kind: 'oneof', colors: [0, 1], n: 1 }, pay: { either: [[0, 3], [1, 3]] }, fame: [3, 2, 1], when: { kind: 'odd' } },
  { id: 'bulkkot', portrait: 9, need: { kind: 'color', color: 4, n: 1 }, pay: { rising: { color: 4, base: 3 } }, fame: [3, 3, 3] },
  { id: 'geurimja', portrait: 10, need: { kind: 'any', n: 1 }, pay: { coin: 1, anyGoods: 2 }, fame: [2, 1, 1], shield: true, from: 0 },
  { id: 'haenyeo', portrait: 11, need: { kind: 'any', n: 2 }, pay: { same: 3 }, fame: [2, 2, 1], when: { kind: 'until', round: 14 } },
];

/** 그 편에서 줄을 댈 수 있는 사람들 */
export const courtsOf = (world: WorldId | undefined): Court[] => (world === 'china' ? CHINA_COURTS : world === 'japan' ? JAPAN_COURTS : COURTS);

/** 줄을 대면 장날 면역을 주는 사람 (상선·표국 총수) */
export const shieldCourt = (world: WorldId | undefined): string => courtsOf(world).find((c) => c.shield)!.id;

const COURT_BY_ID = new Map([...COURTS, ...CHINA_COURTS, ...JAPAN_COURTS].map((c) => [c.id, c]));
export function court(id: string): Court {
  const c = COURT_BY_ID.get(id);
  if (!c) throw new Error(`unknown court ${id}`);
  return c;
}

export const fameOf = (p: Player) => p.cards.reduce((n, id) => n + card(id).points, p.extra ?? 0);

/** 지금 문이 열려 있나 (round를 주면 그 바퀴에 열리나) */
export function courtOpen(state: GameState, seat: number, id: string, round = state.round): boolean {
  if (feastNow(state, round)) return true;
  const w = court(id).when;
  switch (w?.kind) {
    case undefined:
      return true;
    case 'odd':
      return round % 2 === 1;
    case 'even':
      return round % 2 === 0;
    case 'every':
      return round % w.n === 0;
    case 'until':
      return round <= w.round;
    case 'from':
      return round >= w.round;
    case 'event':
      return round === state.round ? !!state.event : round === state.round + 1 && !!state.rumor;
    case 'humble':
      return state.players.some((p, i) => i !== seat && fameOf(p) >= fameOf(state.players[seat]));
  }
}

/** 문 여는 때: 짧은 꼬리표와 풀어 쓴 말 */
export function whenText(id: string): { tag: string; long: string } {
  const w = court(id).when;
  switch (w?.kind) {
    case undefined:
      return { tag: '언제나', long: '언제나 만날 수 있어요' };
    case 'odd':
      return { tag: '홀수 바퀴', long: '홀수 바퀴에만 문을 열어요' };
    case 'even':
      return { tag: '짝수 바퀴', long: '짝수 바퀴에만 문을 열어요' };
    case 'every':
      return { tag: `${w.n}·${w.n * 2}·${w.n * 3}바퀴`, long: `${w.n}의 배수 바퀴에만 만날 수 있어요` };
    case 'until':
      return { tag: `${w.round}바퀴까지`, long: `${w.round}바퀴까지만 머물러요. 그 뒤엔 떠나요` };
    case 'from':
      return { tag: `${w.round}바퀴부터`, long: `${w.round}바퀴부터 만날 수 있어요` };
    case 'event':
      return { tag: '장날에만', long: '장날이 선 바퀴에만 나타나요' };
    case 'humble':
      return { tag: '1등 빼고', long: '명성이 혼자 1등인 사람은 안 만나 줘요' };
  }
}

/** 줄 대는 방식의 이름 */
export function wayName(id: string): string {
  const c = court(id);
  if (c.need.kind === 'orders') return '납품 실적';
  if (c.need.kind === 'lines') return '소개받기';
  if (c.need.kind === 'deeds') return '문서 보이기';
  if (c.need.kind === 'light') return '빈손으로 찾기';
  if (!c.pay) return '가게 자랑';
  if (c.pay.rising) return '값 올리기';
  if (c.pay.either) return '골라 바치기';
  if (c.pay.allGoods) return '몽땅 싣기';
  if (c.pay.same) return '한 가지로 채우기';
  if (c.pay.distinct5 || c.pay.kinds) return '고루 갖추기';
  return '선물';
}

/** 줄대기 조건(가게) 설명 */
export function needText(need: CourtNeed, colorName: (c: number) => string): string {
  switch (need.kind) {
    case 'any':
      return `가게 ${need.n}곳`;
    case 'color':
      return `${colorName(need.color)} 가게 ${need.n}곳`;
    case 'tier':
      return `${W().id === 'joseon' ? `${need.tier}단계` : W().tiers[need.tier - 1]} 가게 ${need.n}곳`;
    case 'distinct':
      return `서로 다른 색 가게 ${need.n}곳`;
    case 'all5':
      return '다섯 색 가게 1곳씩';
    case 'oneof':
      return `${need.colors.map(colorName).join('·')} 가게 ${need.n}곳`;
    case 'orders':
      return `납품 의뢰 ${need.n}번`;
    case 'lines':
      return `먼저 줄댄 ${W().w.court} ${need.n}명`;
    case 'deeds':
      return `쥐고 있는 계약증 ${need.n}장`;
    case 'light':
      return `지닌 물산 ${need.n}개 이하`;
  }
}

/** taken: 먼저 줄을 댄 사람 수 (값 올리기에서 얼마를 내야 하는지) */
export function payText(pay: CourtPay | null, colorName: (c: number) => string, taken = 0): string {
  if (!pay) return '보여 주기만';
  const parts: string[] = [];
  if (pay.same) parts.push(`같은 물산 ${pay.same}개`);
  if (pay.kinds) parts.push(`서로 다른 물산 ${pay.kinds}가지`);
  if (pay.either) parts.push(pay.either.map(([c, n]) => `${colorName(c)} ${n}`).join(' 또는 '));
  if (pay.rising) parts.push(`${colorName(pay.rising.color)} ${pay.rising.base + Math.min(taken, 2)}`);
  if (pay.allGoods) parts.push(`가진 물산 몽땅 (${pay.allGoods}개부터)`);
  if (pay.distinct5) parts.push('서로 다른 물산 5개');
  for (const [c, n] of Object.entries(pay.goods ?? {})) parts.push(`${colorName(Number(c))} ${n}`);
  if (pay.anyGoods) parts.push(`아무 물산 ${pay.anyGoods}`);
  if (pay.coin) parts.push(`${W().coin} ${pay.coin}`);
  return parts.join(' · ');
}

/** 가게 조건을 얼마나 채웠나: 가진 수 / 필요한 수 (서원은 '가게 수' 조건을 1곳 덜어 준다) */
export function courtProgress(p: Player, id: string): { have: number; need: number } {
  const need = court(id).need;
  const easy = hasSpecial(p, 'academy') ? 1 : 0;
  const cards = p.cards.map((cid) => card(cid));
  const colors = new Set(cards.map((c) => c.color)).size;
  switch (need.kind) {
    case 'any':
      return { have: cards.length, need: need.n - easy };
    case 'color':
      return { have: cards.filter((c) => c.color === need.color).length, need: need.n };
    case 'tier':
      return { have: cards.filter((c) => c.tier === need.tier).length, need: Math.max(1, need.n - (need.n > 1 ? easy : 0)) };
    case 'distinct':
      return { have: colors, need: need.n - easy };
    case 'all5':
      return { have: colors, need: 5 };
    case 'oneof':
      return { have: cards.filter((c) => need.colors.includes(c.color)).length, need: need.n };
    case 'orders':
      return { have: p.orders ?? 0, need: need.n };
    case 'lines':
      return { have: p.lines?.length ?? 0, need: need.n };
    case 'deeds':
      return { have: p.reserved.length, need: need.n };
    case 'light':
      return { have: goodsCount(p) <= need.n ? 1 : 0, need: 1 };
  }
}

/** 가게 조건을 채웠나 */
export function courtMet(p: Player, id: string): boolean {
  const { have, need } = courtProgress(p, id);
  return have >= need;
}

/** 정해진 물산으로 바칠 것 (고를 수 있으면 내가 더 많이 가진 쪽) */
export function courtGoods(p: Player, id: string, taken = 0): Five {
  const pay = court(id).pay;
  const out: Five = [0, 0, 0, 0, 0];
  if (!pay) return out;
  if (pay.distinct5) for (let c = 0; c < 5; c += 1) out[c] += 1;
  for (const [c, n] of Object.entries(pay.goods ?? {})) out[Number(c)] += n ?? 0;
  if (pay.kinds) {
    // 가진 것부터 고른다
    const best = [0, 1, 2, 3, 4].sort((a, b) => p.tokens[b] - p.tokens[a]).slice(0, pay.kinds);
    for (const c of best) out[c] += 1;
  }
  if (pay.same) out[[0, 1, 2, 3, 4].sort((a, b) => p.tokens[b] - p.tokens[a])[0]] += pay.same;
  if (pay.rising) out[pay.rising.color] += pay.rising.base + taken;
  if (pay.either) {
    const [c, n] = [...pay.either].sort((a, b) => a[1] - p.tokens[a[0]] - (b[1] - p.tokens[b[0]]))[0];
    out[c] += n;
  }
  return out;
}

/** 바칠 것 (모자란 물산은 엽전이 대신). 못 바치면 null */
export function courtPayment(p: Player, id: string, noSubst = false, taken = 0): Six | null {
  const pay = court(id).pay;
  const out: Six = [0, 0, 0, 0, 0, 0];
  if (!pay) return out;
  if (pay.allGoods) {
    if (goodsCount(p) < pay.allGoods) return null;
    for (let c = 0; c < 5; c += 1) out[c] = p.tokens[c];
    return out;
  }
  const left = p.tokens.slice() as Six;
  let gold = 0;
  const takeGood = (c: number, n: number) => {
    const use = Math.min(n, left[c]);
    left[c] -= use;
    out[c] += use;
    gold += n - use;
  };
  courtGoods(p, id, taken).forEach((n, c) => n && takeGood(c, n));
  if (pay.anyGoods) {
    for (let k = 0; k < pay.anyGoods; k += 1) {
      const c = [0, 1, 2, 3, 4].sort((a, b) => left[b] - left[a])[0];
      if (left[c] > 0) takeGood(c, 1);
      else gold += 1;
    }
  }
  // 청나라 사신 접대: 모자란 물산을 엽전으로 메울 수 없다
  if (noSubst && gold > 0) return null;
  gold += pay.coin ?? 0;
  if (gold > left[GOLD]) return null;
  out[GOLD] = gold;
  return out;
}

/** 이 측근 줄대기가 지금 되나 */
export function canLine(state: GameState, seat: number, id: string): string | null {
  const p = state.players[seat];
  const row = state.courts?.find((c) => c.id === id);
  const who = W().w.court;
  if (!row) return `그 ${eunNeun(who)} 지금 없어요.`;
  if (row.slots.includes(seat)) return `한 ${who}에게는 한 번만 줄을 댈 수 있어요.`;
  if (row.slots.length >= 3) return `그 ${eunNeun(who)} 자리가 다 찼어요.`;
  if (rankOf(state, p) < (court(id).from ?? 1)) return `${eunNeun(W().ranks[0])} 문전박대예요. 가게 ${RANK_SHOPS[1]}곳을 들여 ${iGa(W().ranks[1])} 되면 줄을 댈 수 있어요.`;
  if (!courtOpen(state, seat, id)) return `지금은 만날 수 없어요. ${eunNeun(courtTitle(id))} ${whenText(id).long}.`;
  if (!courtMet(p, id)) return `조건이 모자라요: ${needText(court(id).need, (c) => W().goods[c].name)}`;
  if (!courtPayment(p, id, eventFor(state, p, 'qing') !== null, row.slots.length)) return eventFor(state, p, 'qing') !== null ? `${W().rumors.qing.name}: 이번 바퀴엔 ${eulReul(W().coin)} 물산 대신 못 써요.` : `바칠 물산·${iGa(W().coin)} 모자라요.`;
  return null;
}

/** 다음 자리에서 받는 명성 */
export function nextFame(state: GameState, id: string): number {
  const row = state.courts?.find((c) => c.id === id);
  if (!row || row.slots.length >= 3) return 0;
  return court(id).fame[row.slots.length] + (feastNow(state) ? 1 : 0);
}

// ---------------- 값 계산 ----------------
/** 대행수 판의 가게 비용(색별, 할인·시세·계약까지) */
export function dhsNeed(state: GameState, p: Player, cardId: string, partner: Color | null): Five {
  const c = card(cardId);
  const bonus: Five = [0, 0, 0, 0, 0];
  for (const id of p.cards) bonus[card(id).color] += 1;
  if (p.prov !== undefined) bonus[p.prov] += 1;
  if (partner !== null) bonus[partner] += 1;
  const need: Five = [0, 0, 0, 0, 0];
  for (let k = 0; k < 5; k += 1) {
    if (c.cost[k] <= 0) continue;
    const price = (eventFor(state, p, 'dro') === k ? 1 : 0) - (eventIs(state, 'fest') === k ? 1 : 0);
    need[k] = Math.max(0, c.cost[k] + price - bonus[k]);
  }
  // 교토 단골집: 색마다 첫 가게는 가장 많이 드는 물산이 1개 더 들고, 둘째부터는 1개 덜 든다
  let regular = 0;
  if (state.stage === 'kyoto') {
    if (p.cards.some((id) => card(id).color === c.color)) regular = 1;
    else need[c.cost.indexOf(Math.max(...c.cost))] += 1;
  }
  // 깎기: 계약은 1개, 산해관 통행세를 낸 가게는 2개. 가진 물산으로 못 채우는 색부터
  const cuts = (p.reserved.includes(cardId) ? 1 : 0) + (gateToll(state, cardId) ? GATE_CUT : 0) + regular;
  for (let cut = 0; cut < cuts; cut += 1) {
    let at = -1;
    for (let k = 0; k < 5; k += 1) {
      if (need[k] <= 0) continue;
      if (at < 0 || need[k] - p.tokens[k] > need[at] - p.tokens[at]) at = k;
    }
    if (at >= 0) need[at] -= 1;
  }
  return need;
}

/** 동업으로 빌릴 색: 옆자리(다음 차례)에 그 색 가게가 있고, 그 색이 필요한 곳 */
export function partnerColor(state: GameState, seat: number, cardId: string): Color | null {
  const p = state.players[seat];
  if (p.partnerUsed) return null;
  const n = state.players.length;
  const friend = state.players[(seat + 1) % n];
  const fb: Five = [0, 0, 0, 0, 0];
  for (const id of friend.cards) fb[card(id).color] += 1;
  const need = dhsNeed(state, p, cardId, null);
  let best: Color | null = null;
  for (let k = 0; k < 5; k += 1) {
    if (need[k] <= 0 || fb[k] <= 0) continue;
    if (best === null || need[k] - p.tokens[k] > need[best] - p.tokens[best]) best = k as Color;
  }
  return best;
}

/** 관아 세금 기준 (포구 현판이 있으면 2개 더, 강원 산길에선 2개 덜) */
export function taxLimit(state: GameState, p?: Player): number {
  const more = (p && hasSpecial(p, 'port') ? 2 : 0) - (state.stage === 'gangwon' ? 2 : 0);
  if (eventIs(state, 'insp') === null) return 8 + more;
  return (p && isImmune(state, p) ? 8 : 6) + more;
}

export function goodsCount(p: Player): number {
  return p.tokens[0] + p.tokens[1] + p.tokens[2] + p.tokens[3] + p.tokens[4];
}

/** 낼 세금(내려놓을 물산 수) */
export function taxDue(state: GameState, seat: number): number {
  const p = state.players[seat];
  const over = goodsCount(p) - taxLimit(state, p);
  if (over <= 0) return 0;
  return over + 1;
}

// ---------------- 신분 (바닥에서 대행수까지) ----------------
/** 0 보부상 · 1 객주 · 2 거상 · 3 대행수 후보 */
export type Rank = 0 | 1 | 2 | 3;
/** 객주·거상이 되는 가게 수 */
export const RANK_SHOPS = [0, 3, 6] as const;
/** 거상이 되려면 가게와 함께 줄을 댄 측근도 있어야 */
export const RANK_LINES = 1;

/** 지금 신분: 가게 3곳이면 객주, 가게 6곳 + 측근 1명이면 거상, 거기에 육의전 가게 + 측근 2명이면 대행수 후보 */
export function rankOf(state: GameState, p: Player): Rank {
  const shops = p.cards.length;
  if (balanced(state, p)) return 3;
  if (shops >= RANK_SHOPS[2] && (p.lines?.length ?? 0) >= RANK_LINES) return 2;
  if (shops >= RANK_SHOPS[1]) return 1;
  return 0;
}

/** 신분이 올라야 열리는 것: 측근 줄대기는 객주부터 */
export function canCourt(state: GameState, p: Player): boolean {
  return rankOf(state, p) >= 1;
}
/** 맨 윗줄 가게를 바로 들일 수 있는 신분 (산해관에서는 점주부터) */
export const topRank = (state: GameState): Rank => (state.stage === 'sanhae' ? 1 : 2);
/** 미리 계약해 둔 맨 윗줄 가게를 들일 수 있는 신분 */
export const DEED_RANK: Rank = 1;
/** 이 가게가 아직 잠겨 있나: 맨 윗줄(육의전)은 거상이면 바로, 객주는 미리 계약해 둔 것만 들인다 */
export function shopLocked(state: GameState, p: Player, cardId: string): boolean {
  if (card(cardId).tier !== 3) return false;
  const r = rankOf(state, p);
  return r < topRank(state) && !(r >= DEED_RANK && p.reserved.includes(cardId));
}
/** 맨 윗줄 가게를 들이려면 계약부터 해야 하나 (화면 안내) */
export const deedFirst = (state: GameState, p: Player): boolean => rankOf(state, p) < topRank(state) && topRank(state) > DEED_RANK;
/** 다음 신분까지 남은 것 (화면 안내) */
export function rankNext(state: GameState, p: Player): string {
  const r = rankOf(state, p);
  const shops = p.cards.length;
  if (r === 0) return `가게 ${RANK_SHOPS[1] - shops}곳 더 들이면 ${W().ranks[1]} (${W().w.court} 줄대기, ${topRank(state) > DEED_RANK ? '계약한 ' : ''}${W().w.top} 가게가 열려요)`;
  if (r === 1) {
    const need: string[] = [];
    if (shops < RANK_SHOPS[2]) need.push(`가게 ${RANK_SHOPS[2] - shops}곳`);
    if ((p.lines?.length ?? 0) < RANK_LINES) need.push(`${W().w.court} ${RANK_LINES}명`);
    return `${need.join(' · ')} 더 갖추면 ${W().ranks[2]}${topRank(state) > DEED_RANK ? ` (${W().w.top} 가게를 바로 들여요)` : ''}`;
  }
  if (r === 2) {
    const need: string[] = [];
    if (topShops(p) < 1) need.push(`${W().w.top} 가게 1곳`);
    const ln = BALANCE_LINES - (p.lines?.length ?? 0);
    if (ln > 0) need.push(`${W().w.court} ${ln}명`);
    return `${need.join(' · ')} 더 갖추면 ${W().ranks[3]}`;
  }
  return `명성을 채워 ${W().w.guild} 추천을 받으면 ${W().hero}!`;
}

/** 한 길만 파서는 못 이긴다: 거상이 되고, 육의전 가게 1곳 + 측근 줄 2명을 둘 다 갖춰야 추천을 받는다 */
export const BALANCE_LINES = 2;

/** 육의전(3단계) 가게 수 */
export function topShops(p: Player): number {
  return p.cards.filter((id) => card(id).tier === 3).length;
}

/** 대행수 자격(거상의 가게 6곳 + 육의전 가게 + 측근 2명)을 갖췄나. 객주도 육의전 가게를 가질 수 있어서 가게 수까지 본다 */
export function balanced(_state: GameState, p: Player): boolean {
  return p.cards.length >= RANK_SHOPS[2] && (p.lines?.length ?? 0) >= BALANCE_LINES && topShops(p) >= 1;
}

/** 끝까지 가기 판의 안전장치: 이 바퀴가 되면 마지막 바퀴 */
export const ENDLESS_CAP = 50;

/** 측근 한 명당 찰 수 있는 자리 (2명 판이면 2자리) */
const seatsPer = (state: GameState) => Math.min(3, state.players.length);

/** 한 단계 가게가 시장·더미 모두 바닥남 */
function shopsGone(state: GameState): boolean {
  return state.market.some((row, t) => row.every((id) => !id) && state.decks[t].length === 0);
}

function courtsDone(state: GameState): boolean {
  return !!state.courts?.length && state.courts.every((r) => r.slots.length >= seatsPer(state));
}

/** 끝까지 가기 판: 측근 자리가 모두 찼거나 한 단계 가게가 바닥나면 장이 파함 (바퀴 한도는 engine) */
export function fairClosed(state: GameState): boolean {
  return courtsDone(state) || shopsGone(state);
}

/** 끝까지 가기 판에서 장이 파하는 까닭 (안내 글) */
export function closedWhy(state: GameState): string {
  if (shopsGone(state)) return '가게 한 단계가 바닥났어요';
  if (courtsDone(state)) return `${W().w.court} 자리가 모두 찼어요`;
  return `${state.round}바퀴째, 해가 저물어 장이 파해요`;
}

/** 끝까지 가기 판: 아직 남은 측근 자리 수 */
export function courtSeatsLeft(state: GameState): number {
  return (state.courts ?? []).reduce((n, r) => n + Math.max(0, seatsPer(state) - r.slots.length), 0);
}

/** 육의전 추천: 자격(육의전 가게·측근 2명)을 갖추고 명성이 목표에 닿아야 한다 (끝까지 가기 판엔 추천이 없음). 예전엔 목표−3·−5로 깎아 줬지만 판이 너무 빨리 끝나서 뺐다 */
export function recommended(state: GameState, p: Player, fame: number): boolean {
  const n = state.goal;
  if (!n) return false;
  if (!balanced(state, p)) return false;
  if (fame >= n) return true;
  return false;
}

/** 소문을 들었을 때 미리 할 일 */
export const RUMOR_PREP: Record<RumorKind, (c: string) => string> = {
  har: (c) => `대비: 남는 ${eunNeun(c)} 이번 바퀴에 팔아 두세요`,
  dro: (c) => `대비: ${iGa(c)} 드는 가게는 이번 바퀴에 들이세요`,
  sink: (c) => `대비: 필요한 ${eunNeun(c)} 이번 바퀴에 받아 두세요`,
  qing: () => `대비: ${euro(W().coin)} 메울 가게·줄대기는 이번 바퀴에 하세요`,
  insp: () => '대비: 물산을 6개 아래로 줄여 두세요 (가게 들이기·팔기)',
  fest: (c) => `기회: ${iGa(c)} 드는 가게는 다음 바퀴에 들이면 싸요`,
  trade: (c) => `기회: ${c} 1개는 남겨 뒀다 다음 바퀴에 파세요`,
  calm: () => '',
};
/** 장날에 걸렸을 때: 왜 걸렸고 다음엔 어떻게 막나 */
export function rumorLesson(kind: RumorKind): string {
  const how: Partial<Record<RumorKind, string>> = {
    har: '미리 팔아 두면',
    dro: '그 가게를 먼저 들이면',
    sink: '미리 받아 두면',
    qing: `${W().coin} 쓸 일을 먼저 하면`,
    insp: '물산을 6개 아래로 줄이면',
  };
  return how[kind] ? `다음엔 소문이 돌 때 ${how[kind]} 피해요` : '';
}
