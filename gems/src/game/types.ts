import type { PathRule } from './paths';
import type { WorldId } from './worlds/types';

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
  // ---- 조선 대행수 ----
  /** 도(특산물 색): 그 색 할인 1 */
  prov?: Color;
  /** 측근·동업으로 얻은 명성 */
  extra?: number;
  /** 줄을 댄 측근 */
  lines?: string[];
  /** 납품 의뢰를 해 본 횟수 */
  orders?: number;
  /** 물산을 나눈 횟수 */
  shares?: number;
  /** 지금까지 오른 신분 (0 보부상 ~ 3 대행수 후보) */
  rank?: number;
  /** (예전 판) 동업패를 썼나 */
  partnerUsed?: boolean;
}

/** geosang: 조선의 거상 · daehaengsu: 조선 대행수 */
export type Variant = 'geosang' | 'daehaengsu';

/**
 * prov: 조선 대행수 시작 때 선 차례부터 출신 도 고르기
 * rumor: 명성이 가장 낮은 사람이 다음 장날 소문을 고르는 중 (turn이 그 사람)
 * ban: 육의전 가게를 들인 사람이 금난전권으로 막을 물산을 고르는 중
 */
export type Phase = 'prov' | 'rumor' | 'play' | 'ban' | 'discard' | 'noble' | 'over';

/** 여정의 고장: 본편 팔도 여정 다섯 · 중국편 연행길 다섯 · 일본편 뱃길 다섯 */
export type StageId = 'jeolla' | 'gangwon' | 'hwanghae' | 'pyeongan' | 'gyeonggi' | 'chaekmun' | 'simyang' | 'sanhae' | 'yurichang' | 'yeolha' | 'tsushima' | 'tomo' | 'osaka' | 'kyoto' | 'edo';

/** 세계관과 무관하게 남기고, 글은 화면이 테마 이름으로 만든다 */
export type LogEntry =
  | { seat: number; kind: 'take'; gems: Color[]; round?: number }
  | { seat: number; kind: 'reserve'; card: string | null; tier: Tier; gold: boolean; /** 유리창: 더미 맨 위 가게를 계약 */ top?: boolean }
  | { seat: number; kind: 'buy'; card: string; partner?: number; round?: number; /** 유리창: 더미 맨 위 가게를 들임 */ top?: boolean; /** 계약해 둔 가게를 들임 */ deed?: boolean; /** 물산도 엽전도 내지 않고 들임 */ free?: boolean }
  | { seat: number; kind: 'sell'; gems: Color[]; coins?: number; /** 오사카: 오른 물산을 팖 */ up?: boolean }
  | { seat: number; kind: 'line'; court: string; fame: number; round?: number }
  | { seat: number; kind: 'event'; card: string; round?: number; hit?: number[] }
  /** 납품 의뢰를 채움 */
  | { seat: number; kind: 'order'; id: string; fame: number; coin: number; round: number }
  /** 명성이 가장 낮은 사람이 다음 장날 소문을 퍼뜨림 */
  | { seat: number; kind: 'spread'; card: string; round: number }
  /** 금난전권: 한 바퀴 동안 남이 이 물산을 못 받는다 */
  | { seat: number; kind: 'ban'; color: Color; round: number }
  /** 여정: 고장의 특별 규칙이 벌어짐 (강진 가마 · 책문 팔포 · 심양 눈보라 · 열하 등불 잔치) */
  | { seat: number; kind: 'stage'; stage: StageId; round: number }
  /** 나눔: 서로 다른 물산 3개를 내어 줌 (도모노우라·에도) */
  | { seat: number; kind: 'share'; gems: Color[]; round: number }
  /** 에도: 지나온 길 하나를 다시 밟음 */
  | { seat: number; kind: 'mastered'; way: string; round: number }
  | { seat: number; kind: 'tax'; gems: Gem[]; round?: number }
  /** 신분이 오름 (1 객주 · 2 거상 · 3 대행수 후보) */
  | { seat: number; kind: 'rank'; rank: number; round: number }
  /** 판을 여는 첫 장면: 봇짐 하나 메고 상경 */
  | { seat: number; kind: 'start' }
  | { seat: number; kind: 'discard'; gems: Gem[] }
  | { seat: number; kind: 'noble'; noble: string }
  | { seat: number; kind: 'pass' }
  | { seat: number; kind: 'last'; round?: number }
  | { seat: number; kind: 'prov'; color: Color }
  /** 조선 대행수: 바퀴가 너무 길어지면 장이 파한다 (마지막 바퀴) */
  | { seat: number; kind: 'closing'; round: number }
  /** 마지막 바퀴가 끝났지만 먼저 닿은 사람이 찜을 들고 있어 한 바퀴 더 */
  | { seat: number; kind: 'hold'; left: number }
  /** 먼저 닿은 사람이 찜한 카드를 더미 밑으로 내려놓음 */
  | { seat: number; kind: 'drop'; card: string }
  /** 시간이 다 돼 자동으로 둠 */
  | { seat: number; kind: 'timeout' };

export interface GameState {
  version: 1;
  seed: number;
  /** 사람 차례가 끝나야 하는 시각 (판을 쥔 기기가 정함, ms). 시간 제한이 없으면 없음 */
  deadline?: number;
  /** 방장이 컴퓨터 빠르기를 '빠름'으로 뒀나 (방 손님 화면도 남의 줄대기를 짧게 보여 주려고) */
  fast?: boolean;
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
  /** 목표에 먼저 닿은 자리. 이 사람이 찜한 카드를 다 처리(들이기·내려놓기)해야 판이 끝난다 */
  closer?: number;
  /** noble 단계에서 고를 수 있는 귀족 */
  nobleChoices: string[];
  winners: number[];
  log: LogEntry[];
  goal: number;
  // ---- 조선 대행수 ----
  variant?: Variant;
  /** 시세: 물산별 -1 쌈 · 0 보통 · +1 비쌈 */
  prices?: Five;
  /** 다음 바퀴에 실행될 소문 */
  rumor?: string | null;
  /** 이번 바퀴 장날 */
  event?: string | null;
  rumorDeck?: string[];
  /** 장날 카드 없이 지나간 바퀴 수 (연달아 조용하지 않게, 예전 판용) */
  quiet?: number;
  /** 장날이 서는 바퀴들 (판 전체에 고르게 미리 정함) */
  eventRounds?: number[];
  /** 펼친 납품 의뢰와 남은 의뢰 더미 */
  orders?: string[];
  orderDeck?: string[];
  /** 소문 고르는 중: 두 장 가운데 한 장 */
  rumorPick?: [string, string] | null;
  /** 금난전권이 걸린 물산 (그 사람 차례가 돌아오면 풀린다) */
  ban?: { seat: number; color: Color } | null;
  /** 어느 편의 판인지 (없으면 본편 조선) */
  world?: WorldId;
  /** 여정 판이면 어느 고장인지 */
  stage?: StageId;
  /** 이 고장의 승리 길 (예전에 저장한 판에는 없다: 그때는 보통 판처럼 명성으로 겨룬다) */
  path?: PathRule;
  /** 쓰시마 순풍: 한 번 더 두는 중 */
  again?: boolean;
  /** 에도 달인의 길: 다시 밟은 길들 (한 번 밟으면 남는다) */
  mastered?: string[];
  /** 펼친 측근과 자리(먼저 온 순서대로 자리 번호) */
  courts?: { id: string; slots: number[] }[];
}

export type Action = Move | { type: 'with-discard'; move: Move; gems: Gem[] };

export type Move =
  | { type: 'take'; gems: Color[] }
  | { type: 'reserve'; card?: string; tier?: Tier }
  | { type: 'buy'; card: string; partner?: boolean }
  | { type: 'sell'; gems: Color[] }
  | { type: 'line'; court: string }
  | { type: 'order'; id: string }
  /** 나눔: 서로 다른 물산 3개를 내어 주고 명성 1점 */
  | { type: 'share'; gems: Color[] }
  | { type: 'rumor'; card: string }
  /** 금난전권: 막을 물산 (null이면 쓰지 않음) */
  | { type: 'ban'; color: Color | null }
  | { type: 'discard'; gems: Gem[] }
  | { type: 'noble'; noble: string }
  | { type: 'pass' }
  /** 조선 대행수: 출신 도 고르기 (특산물 색) */
  | { type: 'prov'; color: Color }
  /** 먼저 닿은 사람만: 찜한 카드를 내려놓기(더미 맨 밑으로) */
  | { type: 'drop'; card: string };

export interface ActionResult {
  ok: boolean;
  error?: string;
}
