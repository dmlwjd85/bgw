// 한 판의 진행 기록. 수 목록만 있으면 처음부터 다시 재생해 같은 판을 만들 수 있다.
import {
  type Color, type Move, type Position, type PromoType, type PieceType,
  colorOf, findMove, inCheck, insufficientMaterial, legalMoves, makeMove,
  moveFromUci, moveToSan, moveToUci, startPosition, toFen, typeOf,
} from './engine';

export type DrawKind = 'stalemate' | 'repetition' | 'fifty' | 'material';
export type Outcome =
  | { kind: 'checkmate'; winner: Color }
  | { kind: DrawKind };

export const PIECE_VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** 같은 자리인지 가르는 열쇠. 앙파상은 실제로 잡을 수 있을 때만 포함한다. */
export function positionKey(pos: Position): string {
  const epPossible = pos.ep >= 0 && legalMoves(pos).some((m) => m.ep);
  return `${pos.board.map((p) => p || '.').join('')} ${pos.turn} ${pos.castle} ${epPossible ? pos.ep : '-'}`;
}

export class Game {
  positions: Position[] = [startPosition()];
  moves: Move[] = [];
  sans: string[] = [];
  private keys: string[] = [];

  constructor() {
    this.keys = [positionKey(this.positions[0])];
  }

  get pos(): Position {
    return this.positions[this.positions.length - 1];
  }

  get turn(): Color {
    return this.pos.turn;
  }

  legal(): Move[] {
    return legalMoves(this.pos);
  }

  /** 합법 수만 둔다. 둔 수를 돌려주고, 불법이면 null. */
  play(from: number, to: number, promo?: PromoType): Move | null {
    const m = findMove(this.pos, from, to, promo);
    if (!m) return null;
    this.apply(m);
    return m;
  }

  playUci(uci: string): Move | null {
    const m = moveFromUci(this.pos, uci);
    if (!m) return null;
    this.apply(m);
    return m;
  }

  private apply(m: Move): void {
    this.sans.push(moveToSan(this.pos, m));
    const next = makeMove(this.pos, m);
    this.moves.push(m);
    this.positions.push(next);
    this.keys.push(positionKey(next));
  }

  undo(): Move | null {
    const m = this.moves.pop();
    if (!m) return null;
    this.positions.pop();
    this.keys.pop();
    this.sans.pop();
    return m;
  }

  repetitions(): number {
    const last = this.keys[this.keys.length - 1];
    return this.keys.filter((k) => k === last).length;
  }

  /** 지금 판이 끝났는지(메이트·스테일메이트·반복·50수·기물 부족) */
  outcome(): Outcome | null {
    const pos = this.pos;
    const hasMove = legalMoves(pos).length > 0;
    if (!hasMove) return inCheck(pos) ? { kind: 'checkmate', winner: pos.turn === 'w' ? 'b' : 'w' } : { kind: 'stalemate' };
    if (insufficientMaterial(pos.board)) return { kind: 'material' };
    if (this.repetitions() >= 3) return { kind: 'repetition' };
    if (pos.half >= 100) return { kind: 'fifty' };
    return null;
  }

  /** color가 잡은 상대 말들 */
  capturedBy(color: Color): string[] {
    return this.moves.filter((m) => m.captured && colorOf(m.piece) === color).map((m) => m.captured as string);
  }

  /** 판 위에 남은 말 점수 차이(color 기준, 양수면 color가 앞). 승격도 반영된다. */
  lead(color: Color): number {
    const material = (c: Color) =>
      this.pos.board.reduce((s, p) => (p && colorOf(p) === c ? s + PIECE_VALUE[typeOf(p)] : s), 0);
    return material(color) - material(color === 'w' ? 'b' : 'w');
  }

  uciList(): string[] {
    return this.moves.map(moveToUci);
  }

  fen(): string {
    return toFen(this.pos);
  }

  static fromUci(list: string[]): Game | null {
    const g = new Game();
    for (const u of list) if (!g.playUci(u)) return null;
    return g;
  }
}
