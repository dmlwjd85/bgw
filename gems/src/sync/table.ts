import { botAction } from '../game/bots';
import { act, createGame, DEFAULT_GOAL, type Seat } from '../game/engine';
import type { Action, ActionResult, GameState } from '../game/types';
import { VARIANT } from '../variant';

/** 화면이 보는 판. 혼자 대전·방 대전·TV 모두 같은 모양으로 준다. */
export interface Table {
  /** 내 자리 (TV 공개판은 null) */
  readonly me: number | null;
  state(): GameState;
  send(action: Action): ActionResult;
  subscribe(listener: (state: GameState) => void): () => void;
  restart?(): void;
  leave(): void;
  /** 방 코드 (혼자 대전은 없음) */
  readonly code?: string;
}

/** AI가 생각하는 시간(ms): 사람처럼 2~5초 사이에서 그때그때 */
export type BotDelay = number | [number, number];
export const BOT_DELAY_MS: BotDelay = [2000, 5000];

function pickDelay(d: BotDelay): number {
  return typeof d === 'number' ? d : d[0] + Math.random() * (d[1] - d[0]);
}

/** 첫 차례는 제비뽑기: 사람이 늘 먼저 두지 않게 */
export function pickFirst(players: number): number {
  return Math.floor(Math.random() * players);
}

export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

/** 판을 쥐고 규칙대로 바꾸고, AI 차례면 알아서 둔다. 혼자 대전과 방장 기기가 같이 쓴다. */
export class Referee {
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    public state: GameState,
    private onChange: (state: GameState) => void,
    private delay: BotDelay = BOT_DELAY_MS,
  ) {
    this.schedule();
  }

  apply(seat: number, action: Action): ActionResult {
    const res = act(this.state, seat, action);
    if (!res.ok) return { ok: false, error: res.error };
    this.set(res.state);
    return { ok: true };
  }

  reset(state: GameState) {
    this.set(state);
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private set(state: GameState) {
    this.state = state;
    this.onChange(state);
    this.schedule();
  }

  private schedule() {
    this.stop();
    const s = this.state;
    if (s.phase === 'over' || !s.players[s.turn].bot) return;
    // 버리기·귀족 고르기는 짧게, 본 행동은 사람이 따라볼 수 있게 천천히
    const wait = s.phase === 'play' ? pickDelay(this.delay) : 600;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.apply(this.state.turn, botAction(this.state));
    }, wait);
  }
}

/** 폰 한 대로 AI와 하는 판 */
export class SoloTable implements Table {
  readonly me = 0;
  private listeners = new Set<(state: GameState) => void>();
  private ref: Referee;

  constructor(
    private seats: Seat[],
    delay: BotDelay = BOT_DELAY_MS,
    seed = newSeed(),
    private goal = DEFAULT_GOAL,
    /** 튜토리얼은 늘 내가 먼저 */
    private randomFirst = true,
  ) {
    this.ref = new Referee(createGame(seats, seed, goal, this.firstSeat(), VARIANT), (s) => this.listeners.forEach((fn) => fn(s)), delay);
  }

  state() {
    return this.ref.state;
  }

  send(action: Action): ActionResult {
    return this.ref.apply(this.me, action);
  }

  subscribe(listener: (state: GameState) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  restart() {
    this.ref.reset(createGame(this.seats, newSeed(), this.goal, this.firstSeat(), VARIANT));
  }

  private firstSeat() {
    return this.randomFirst ? pickFirst(this.seats.length) : 0;
  }

  leave() {
    this.ref.stop();
    this.listeners.clear();
  }
}
