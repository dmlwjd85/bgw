import { botAction } from '../game/bots';
import { act, createGame, type Seat } from '../game/engine';
import type { Action, ActionResult, GameState } from '../game/types';

/** 화면이 보는 판. 혼자 대전·방 대전·TV 모두 같은 모양으로 준다. */
export interface Table {
  /** 내 자리 (TV 공개판은 null) */
  readonly me: number | null;
  state(): GameState;
  send(action: Action): ActionResult;
  subscribe(listener: (state: GameState) => void): () => void;
  restart?(): void;
  leave(): void;
}

export const BOT_DELAY_MS = 1100;

/** 폰 한 대로 AI와 하는 판 */
export class SoloTable implements Table {
  readonly me = 0;
  private current: GameState;
  private listeners = new Set<(state: GameState) => void>();
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private seats: Seat[],
    private delay = BOT_DELAY_MS,
  ) {
    this.current = createGame(seats, Math.floor(Math.random() * 2 ** 31));
    this.schedule();
  }

  state() {
    return this.current;
  }

  send(action: Action): ActionResult {
    const res = act(this.current, this.me, action);
    if (!res.ok) return { ok: false, error: res.error };
    this.set(res.state);
    return { ok: true };
  }

  subscribe(listener: (state: GameState) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  restart() {
    this.stop();
    this.set(createGame(this.seats, Math.floor(Math.random() * 2 ** 31)));
  }

  leave() {
    this.stop();
    this.listeners.clear();
  }

  private stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private set(state: GameState) {
    this.current = state;
    for (const fn of this.listeners) fn(state);
    this.schedule();
  }

  private schedule() {
    this.stop();
    const s = this.current;
    if (s.phase === 'over' || !s.players[s.turn].bot) return;
    // 버리기·귀족 고르기는 짧게, 본 행동은 사람이 따라볼 수 있게 천천히
    const wait = s.phase === 'play' ? this.delay : this.delay / 3;
    this.timer = setTimeout(() => {
      this.timer = null;
      const res = act(this.current, this.current.turn, botAction(this.current));
      if (res.ok) this.set(res.state);
    }, wait);
  }
}
