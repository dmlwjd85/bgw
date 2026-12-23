// 한 판의 진행 상태: 수 기록 + 대국 시계 + 기권·무승부·무르기 제안 + 저장/복원.
import type { AiSeat } from './ai';
import { canMateOpponent, type Color, type Move, type PromoType } from './engine';
import { Game, type DrawKind } from './game';

export interface ClockMode {
  id: string;
  label: string;
  /** 각자에게 주어지는 시간(ms). 0이면 시계 없음 */
  base: number;
  /** 한 수 둘 때마다 더해지는 시간(ms) */
  inc: number;
}

export const CLOCK_MODES: ClockMode[] = [
  { id: 'none', label: '시계 없음', base: 0, inc: 0 },
  { id: '10m', label: '10분', base: 600_000, inc: 0 },
  { id: '5m3s', label: '5분 + 3초', base: 300_000, inc: 3_000 },
  { id: '3m2s', label: '3분 + 2초', base: 180_000, inc: 2_000 },
  { id: '15m10s', label: '15분 + 10초', base: 900_000, inc: 10_000 },
];

export const modeById = (id: string): ClockMode => CLOCK_MODES.find((m) => m.id === id) ?? CLOCK_MODES[0];

export type ResultKind = 'checkmate' | 'resign' | 'timeout' | 'agreed' | DrawKind;
export interface Result {
  kind: ResultKind;
  /** 이긴 쪽. 무승부면 없음 */
  winner?: Color;
}

export interface Offer {
  by: Color;
  kind: 'draw' | 'undo';
}

export interface Saved {
  v: 1;
  mode: string;
  moves: string[];
  snaps: { w: number; b: number }[];
  remaining: { w: number; b: number };
  result: Result | null;
  offer: Offer | null;
  hardUndoUsed?: boolean;
}

const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');

export class Match {
  game = new Game();
  mode: ClockMode;
  remaining: { w: number; b: number };
  /** snaps[i] = i번째 수를 둔 직후의 남은 시간 */
  snaps: { w: number; b: number }[] = [];
  result: Result | null = null;
  offer: Offer | null = null;
  private hardUndoUsed = false;
  private lastTick: number | null = null;

  constructor(mode: ClockMode = CLOCK_MODES[0], readonly ai: AiSeat | null = null) {
    this.mode = mode;
    this.remaining = { w: mode.base, b: mode.base };
  }

  get timed(): boolean {
    return this.mode.base > 0;
  }

  get turn(): Color {
    return this.game.turn;
  }

  /** 시계는 백이 첫 수를 둔 뒤부터 흐른다 */
  clockRunning(): boolean {
    return this.timed && !this.result && this.game.moves.length >= 1;
  }

  /** 시계가 도는 동안만 now까지의 시간을 차례인 쪽에서 깎는다. 시간이 다하면 결과를 정한다. */
  tick(now: number): void {
    if (!this.clockRunning()) {
      this.lastTick = now;
      return;
    }
    if (this.lastTick !== null) {
      const side = this.turn;
      this.remaining[side] = Math.max(0, this.remaining[side] - Math.max(0, now - this.lastTick));
      if (this.remaining[side] <= 0) this.flag(side);
    }
    this.lastTick = now;
  }

  /** 화면이 가려졌다 돌아올 때 그 사이 시간은 세지 않는다 */
  pause(): void {
    this.lastTick = null;
  }

  resume(now: number): void {
    this.lastTick = now;
  }

  private flag(loser: Color): void {
    this.offer = null;
    this.result = canMateOpponent(this.game.pos.board, other(loser))
      ? { kind: 'timeout', winner: other(loser) }
      : { kind: 'material' };
  }

  /** 합법 수를 두고, 끝났는지 확인한다. 불법이거나 이미 끝났으면 null. */
  move(from: number, to: number, promo: PromoType | undefined, now: number): Move | null {
    if (this.result) return null;
    this.tick(now);
    if (this.result) return null;
    const mover = this.turn;
    const m = this.game.play(from, to, promo);
    if (!m) return null;
    if (this.timed) this.remaining[mover] += this.mode.inc;
    this.snaps.push({ ...this.remaining });
    this.offer = null;
    const o = this.game.outcome();
    if (o) this.result = o.kind === 'checkmate' ? { kind: 'checkmate', winner: o.winner } : { kind: o.kind };
    this.lastTick = now;
    return m;
  }

  resign(color: Color): void {
    if (this.result) return;
    this.offer = null;
    this.result = { kind: 'resign', winner: other(color) };
  }

  offerDraw(by: Color): boolean {
    if (this.result || this.offer) return false;
    this.offer = { by, kind: 'draw' };
    return true;
  }

  /** 제한이 없는 상대는 null. 어려움에서는 한 판에 한 번만 무른다. */
  get undosLeft(): number | null {
    if (this.ai?.level !== 'king') return null;
    return this.hardUndoUsed ? 0 : 1;
  }

  /** 광고 보상으로 어려운 단계의 무르기 한 번을 다시 연다. */
  allowRewardUndo(): void {
    this.hardUndoUsed = false;
  }

  canUndo(): boolean {
    if (!this.game.moves.length || this.undosLeft === 0) return false;
    // 컴퓨터가 백으로 첫 수만 둔 경우에는 아직 내 수가 없다.
    if (this.undosLeft === 1 && this.ai?.color === 'w' && this.game.moves.length === 1) return false;
    const k = this.result?.kind;
    return !k || k === 'checkmate' || k === 'stalemate' || k === 'repetition' || k === 'fifty' || k === 'material' && this.game.outcome() !== null;
  }

  /** 컴퓨터가 이미 응수했다면 내 수와 응수를 한 번에 무른다. */
  undo(now: number): boolean {
    if (!this.canUndo()) return false;
    do {
      this.game.undo();
      this.snaps.pop();
    } while (this.ai && this.turn === this.ai.color && this.game.moves.length > 0);
    if (this.undosLeft === 1) this.hardUndoUsed = true;
    const prev = this.snaps[this.snaps.length - 1];
    this.remaining = prev ? { ...prev } : { w: this.mode.base, b: this.mode.base };
    this.result = null;
    this.offer = null;
    this.lastTick = now;
    return true;
  }

  requestUndo(by: Color): boolean {
    if (this.ai || !this.canUndo() || this.offer) return false;
    this.offer = { by, kind: 'undo' };
    return true;
  }

  /** 상대가 받은 제안을 받아들임 */
  acceptOffer(now: number): boolean {
    const o = this.offer;
    if (!o) return false;
    if (o.kind === 'draw') {
      this.offer = null;
      this.result = { kind: 'agreed' };
      return true;
    }
    return this.undo(now);
  }

  declineOffer(): void {
    this.offer = null;
  }

  serialize(): Saved {
    return {
      v: 1,
      mode: this.mode.id,
      moves: this.game.uciList(),
      snaps: this.snaps.map((s) => ({ ...s })),
      remaining: { ...this.remaining },
      result: this.result,
      offer: this.offer,
      ...(this.hardUndoUsed ? { hardUndoUsed: true } : {}),
    };
  }

  static restore(data: unknown, now: number, ai: AiSeat | null = null): Match | null {
    try {
      const d = data as Saved;
      if (!d || d.v !== 1 || !Array.isArray(d.moves)) return null;
      const match = new Match(modeById(String(d.mode)), ai);
      match.hardUndoUsed = d.hardUndoUsed === true;
      const game = Game.fromUci(d.moves.map(String));
      if (!game) return null;
      match.game = game;
      const okSnaps = Array.isArray(d.snaps) && d.snaps.length === d.moves.length
        && d.snaps.every((s) => Number.isFinite(s?.w) && Number.isFinite(s?.b));
      match.snaps = okSnaps ? d.snaps.map((s) => ({ w: s.w, b: s.b })) : d.moves.map(() => ({ w: match.mode.base, b: match.mode.base }));
      const rem = d.remaining;
      if (rem && Number.isFinite(rem.w) && Number.isFinite(rem.b)) match.remaining = { w: Math.max(0, rem.w), b: Math.max(0, rem.b) };
      match.result = d.result && typeof d.result.kind === 'string' ? d.result : null;
      const o = d.offer;
      match.offer = o && (o.kind === 'draw' || o.kind === 'undo') && (o.by === 'w' || o.by === 'b') ? o : null;
      match.lastTick = now;
      return match;
    } catch {
      return null;
    }
  }
}

export function resultText(r: Result): { title: string; detail: string } {
  const who = (c?: Color) => (c === 'w' ? '백' : '흑');
  switch (r.kind) {
    case 'checkmate': return { title: `${who(r.winner)} 승리!`, detail: '체크메이트' };
    case 'resign': return { title: `${who(r.winner)} 승리!`, detail: `${who(r.winner === 'w' ? 'b' : 'w')}이 기권했어요` };
    case 'timeout': return { title: `${who(r.winner)} 승리!`, detail: `${who(r.winner === 'w' ? 'b' : 'w')}의 시간이 다 됐어요` };
    case 'agreed': return { title: '무승부', detail: '둘이 합의했어요' };
    case 'stalemate': return { title: '무승부', detail: '스테일메이트: 둘 곳이 없지만 체크는 아니에요' };
    case 'repetition': return { title: '무승부', detail: '같은 모양이 세 번 나왔어요' };
    case 'fifty': return { title: '무승부', detail: '50수 동안 폰 이동·잡기가 없었어요' };
    case 'material': return { title: '무승부', detail: '남은 말로는 체크메이트를 만들 수 없어요' };
  }
}
