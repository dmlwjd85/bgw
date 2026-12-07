/** 색 5종 + 황금(와일드). 세계관 이름은 theme.ts가 붙인다. */
export const COLORS = [0, 1, 2, 3, 4] as const;
export type Color = (typeof COLORS)[number];
export const GOLD = 5;
export type Gem = Color | typeof GOLD;

/** 색 5칸 묶음 (비용·보너스·요구치) */
export type Five = [number, number, number, number, number];
/** 색 5칸 + 황금 */
export type Six = [number, number, number, number, number, number];

export type Tier = 1 | 2 | 3;

export interface Card {
  id: string;
  tier: Tier;
  color: Color;
  points: number;
  cost: Five;
}

export interface Noble {
  id: string;
  points: number;
  need: Five;
}

/** AI 수준: 1 보부상(쉬움) · 2 객주(보통) · 3 거상(어려움) */
export type BotLevel = 1 | 2 | 3 | 4;

export interface Player {
  id: string;
  name: string;
  bot: boolean;
  level?: BotLevel;
  tokens: Six;
  cards: string[];
  reserved: string[];
  /** 더미에서 몰래 찜한 카드(남에게는 뒷면만) */
  hidden: string[];
  nobles: string[];
}

export type Phase = 'play' | 'discard' | 'noble' | 'over';

/** 세계관과 무관하게 남기고, 글은 화면이 테마 이름으로 만든다 */
export type LogEntry =
  | { seat: number; kind: 'take'; gems: Color[] }
  | { seat: number; kind: 'reserve'; card: string | null; tier: Tier; gold: boolean }
  | { seat: number; kind: 'buy'; card: string }
  | { seat: number; kind: 'discard'; gems: Gem[] }
  | { seat: number; kind: 'noble'; noble: string }
  | { seat: number; kind: 'pass' }
  | { seat: number; kind: 'last' };

export interface GameState {
  version: 1;
  seed: number;
  players: Player[];
  bank: Six;
  decks: [string[], string[], string[]];
  /** market[tier-1][slot] — 빈칸은 null */
  market: [(string | null)[], (string | null)[], (string | null)[]];
  nobles: string[];
  turn: number;
  /** 첫 차례 자리 (없으면 0). 한 바퀴는 이 자리에서 시작해 이 자리 앞에서 끝난다 */
  first?: number;
  round: number;
  phase: Phase;
  /** 누군가 목표 점수에 닿으면 그 바퀴 끝에 끝난다 */
  lastRound: boolean;
  /** noble 단계에서 고를 수 있는 귀족 */
  nobleChoices: string[];
  winners: number[];
  log: LogEntry[];
  goal: number;
}

export type Action =
  | { type: 'take'; gems: Color[] }
  | { type: 'reserve'; card?: string; tier?: Tier }
  | { type: 'buy'; card: string }
  | { type: 'discard'; gems: Gem[] }
  | { type: 'noble'; noble: string }
  | { type: 'pass' };

export interface ActionResult {
  ok: boolean;
  error?: string;
}
