// 체스 규칙 엔진. 화면과 무관한 순수 계산만 한다.
// 칸 번호: 0=a1, 1=b1, … 7=h1, 8=a2, … 63=h8 (rank*8+file).
// 말 글자: 백은 대문자(PNBRQK), 흑은 소문자(pnbrqk), 빈칸은 ''.

export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PromoType = 'q' | 'r' | 'b' | 'n';

export interface Position {
  board: string[];
  turn: Color;
  /** 남은 캐슬링 권리. 'KQkq' 중 일부 */
  castle: string;
  /** 앙파상으로 잡힐 수 있는 칸(없으면 -1) */
  ep: number;
  /** 폰 이동·잡기 없이 지난 반수(50수 규칙은 100) */
  half: number;
  full: number;
}

export interface Move {
  from: number;
  to: number;
  piece: string;
  captured?: string;
  promo?: PromoType;
  ep?: boolean;
  castle?: 'k' | 'q';
  double?: boolean;
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const colorOf = (p: string): Color => (p === p.toUpperCase() ? 'w' : 'b');
export const typeOf = (p: string): PieceType => p.toLowerCase() as PieceType;
export const fileOf = (sq: number) => sq & 7;
export const rankOf = (sq: number) => sq >> 3;
export const sqName = (sq: number) => 'abcdefgh'[fileOf(sq)] + (rankOf(sq) + 1);
export function parseSq(name: string): number {
  const f = name.charCodeAt(0) - 97;
  const r = name.charCodeAt(1) - 49;
  if (f < 0 || f > 7 || r < 0 || r > 7) return -1;
  return r * 8 + f;
}

export function parseFen(fen: string): Position {
  const [placement, turn = 'w', castle = '-', ep = '-', half = '0', full = '1'] = fen.trim().split(/\s+/);
  const board: string[] = new Array(64).fill('');
  const rows = placement.split('/');
  if (rows.length !== 8) throw new Error('FEN 줄 수가 맞지 않습니다');
  rows.forEach((row, i) => {
    let file = 0;
    const rank = 7 - i;
    for (const ch of row) {
      if (/[1-8]/.test(ch)) file += Number(ch);
      else board[rank * 8 + file++] = ch;
    }
  });
  return {
    board,
    turn: turn === 'b' ? 'b' : 'w',
    castle: castle === '-' ? '' : castle,
    ep: ep === '-' ? -1 : parseSq(ep),
    half: Number(half) || 0,
    full: Number(full) || 1,
  };
}

export function toFen(pos: Position): string {
  const rows: string[] = [];
  for (let rank = 7; rank >= 0; rank--) {
    let row = '';
    let empty = 0;
    for (let file = 0; file < 8; file++) {
      const p = pos.board[rank * 8 + file];
      if (!p) empty++;
      else {
        if (empty) row += empty;
        empty = 0;
        row += p;
      }
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return `${rows.join('/')} ${pos.turn} ${pos.castle || '-'} ${pos.ep < 0 ? '-' : sqName(pos.ep)} ${pos.half} ${pos.full}`;
}

export const startPosition = () => parseFen(START_FEN);

const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function step(sq: number, df: number, dr: number): number {
  const f = fileOf(sq) + df;
  const r = rankOf(sq) + dr;
  return f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f;
}

/** sq 칸을 by 색 말이 공격하고 있는지 */
export function isAttacked(board: string[], sq: number, by: Color): boolean {
  const own = (t: string) => (by === 'w' ? t.toUpperCase() : t);
  // 폰: 공격하는 폰은 sq 기준 뒤쪽 대각선에 있다.
  const pr = by === 'w' ? -1 : 1;
  for (const df of [-1, 1]) {
    const s = step(sq, df, pr);
    if (s >= 0 && board[s] === own('p')) return true;
  }
  for (const [df, dr] of KNIGHT) {
    const s = step(sq, df, dr);
    if (s >= 0 && board[s] === own('n')) return true;
  }
  for (const [df, dr] of KING) {
    const s = step(sq, df, dr);
    if (s >= 0 && board[s] === own('k')) return true;
  }
  for (const [df, dr] of DIAG) {
    let s = step(sq, df, dr);
    while (s >= 0) {
      const p = board[s];
      if (p) {
        if (p === own('b') || p === own('q')) return true;
        break;
      }
      s = step(s, df, dr);
    }
  }
  for (const [df, dr] of ORTHO) {
    let s = step(sq, df, dr);
    while (s >= 0) {
      const p = board[s];
      if (p) {
        if (p === own('r') || p === own('q')) return true;
        break;
      }
      s = step(s, df, dr);
    }
  }
  return false;
}

export function kingSquare(board: string[], color: Color): number {
  return board.indexOf(color === 'w' ? 'K' : 'k');
}

export function inCheck(pos: Position, color: Color = pos.turn): boolean {
  const k = kingSquare(pos.board, color);
  return k >= 0 && isAttacked(pos.board, k, color === 'w' ? 'b' : 'w');
}

const PROMOS: PromoType[] = ['q', 'r', 'b', 'n'];

export function pseudoMoves(pos: Position): Move[] {
  const { board, turn } = pos;
  const out: Move[] = [];
  const enemy: Color = turn === 'w' ? 'b' : 'w';
  const push = (from: number, to: number, piece: string, extra: Partial<Move> = {}) => {
    const captured = board[to] || undefined;
    out.push({ from, to, piece, ...(captured ? { captured } : {}), ...extra });
  };
  for (let from = 0; from < 64; from++) {
    const piece = board[from];
    if (!piece || colorOf(piece) !== turn) continue;
    const t = typeOf(piece);
    if (t === 'p') {
      const dir = turn === 'w' ? 1 : -1;
      const startRank = turn === 'w' ? 1 : 6;
      const lastRank = turn === 'w' ? 7 : 0;
      const one = step(from, 0, dir);
      if (one >= 0 && !board[one]) {
        if (rankOf(one) === lastRank) for (const promo of PROMOS) push(from, one, piece, { promo });
        else {
          push(from, one, piece);
          const two = step(from, 0, 2 * dir);
          if (rankOf(from) === startRank && !board[two]) push(from, two, piece, { double: true });
        }
      }
      for (const df of [-1, 1]) {
        const to = step(from, df, dir);
        if (to < 0) continue;
        if (board[to] && colorOf(board[to]) === enemy) {
          if (rankOf(to) === lastRank) for (const promo of PROMOS) push(from, to, piece, { promo });
          else push(from, to, piece);
        } else if (to === pos.ep && !board[to]) {
          out.push({ from, to, piece, captured: enemy === 'w' ? 'P' : 'p', ep: true });
        }
      }
    } else if (t === 'n' || t === 'k') {
      for (const [df, dr] of t === 'n' ? KNIGHT : KING) {
        const to = step(from, df, dr);
        if (to < 0) continue;
        if (!board[to] || colorOf(board[to]) === enemy) push(from, to, piece);
      }
      if (t === 'k') {
        const home = turn === 'w' ? 4 : 60;
        if (from === home && !isAttacked(board, home, enemy)) {
          const k = turn === 'w' ? 'K' : 'k';
          const q = turn === 'w' ? 'Q' : 'q';
          const rook = turn === 'w' ? 'R' : 'r';
          if (pos.castle.includes(k) && board[home + 3] === rook && !board[home + 1] && !board[home + 2]
            && !isAttacked(board, home + 1, enemy) && !isAttacked(board, home + 2, enemy)) {
            push(from, home + 2, piece, { castle: 'k' });
          }
          if (pos.castle.includes(q) && board[home - 4] === rook && !board[home - 1] && !board[home - 2] && !board[home - 3]
            && !isAttacked(board, home - 1, enemy) && !isAttacked(board, home - 2, enemy)) {
            push(from, home - 2, piece, { castle: 'q' });
          }
        }
      }
    } else {
      const dirs = t === 'b' ? DIAG : t === 'r' ? ORTHO : [...DIAG, ...ORTHO];
      for (const [df, dr] of dirs) {
        let to = step(from, df, dr);
        while (to >= 0) {
          if (!board[to]) push(from, to, piece);
          else {
            if (colorOf(board[to]) === enemy) push(from, to, piece);
            break;
          }
          to = step(to, df, dr);
        }
      }
    }
  }
  return out;
}

/** 수를 둔 새 판을 돌려준다(원본은 그대로). */
export function makeMove(pos: Position, m: Move): Position {
  const board = pos.board.slice();
  const piece = board[m.from];
  board[m.from] = '';
  if (m.ep) board[m.to + (pos.turn === 'w' ? -8 : 8)] = '';
  board[m.to] = m.promo ? (pos.turn === 'w' ? m.promo.toUpperCase() : m.promo) : piece;
  if (m.castle) {
    const rank = rankOf(m.from) * 8;
    if (m.castle === 'k') {
      board[rank + 5] = board[rank + 7];
      board[rank + 7] = '';
    } else {
      board[rank + 3] = board[rank];
      board[rank] = '';
    }
  }
  let castle = pos.castle;
  const strip = (chars: string) => {
    for (const c of chars) castle = castle.replace(c, '');
  };
  if (piece === 'K') strip('KQ');
  if (piece === 'k') strip('kq');
  for (const sq of [m.from, m.to]) {
    if (sq === 0) strip('Q');
    else if (sq === 7) strip('K');
    else if (sq === 56) strip('q');
    else if (sq === 63) strip('k');
  }
  return {
    board,
    turn: pos.turn === 'w' ? 'b' : 'w',
    castle,
    ep: m.double ? (m.from + m.to) / 2 : -1,
    half: typeOf(piece) === 'p' || m.captured ? 0 : pos.half + 1,
    full: pos.full + (pos.turn === 'b' ? 1 : 0),
  };
}

export function legalMoves(pos: Position): Move[] {
  const mover = pos.turn;
  return pseudoMoves(pos).filter((m) => {
    const next = makeMove(pos, m);
    const k = kingSquare(next.board, mover);
    return k >= 0 && !isAttacked(next.board, k, mover === 'w' ? 'b' : 'w');
  });
}

export function perft(pos: Position, depth: number): number {
  if (depth === 0) return 1;
  const moves = legalMoves(pos);
  if (depth === 1) return moves.length;
  let n = 0;
  for (const m of moves) n += perft(makeMove(pos, m), depth - 1);
  return n;
}

export function moveToUci(m: Move): string {
  return sqName(m.from) + sqName(m.to) + (m.promo ?? '');
}

export function findMove(pos: Position, from: number, to: number, promo?: PromoType): Move | undefined {
  return legalMoves(pos).find((m) => m.from === from && m.to === to && (m.promo ?? undefined) === (promo ?? undefined));
}

export function moveFromUci(pos: Position, uci: string): Move | undefined {
  const from = parseSq(uci.slice(0, 2));
  const to = parseSq(uci.slice(2, 4));
  const promo = uci.length > 4 ? (uci[4] as PromoType) : undefined;
  return findMove(pos, from, to, promo);
}

const SAN_LETTER: Record<string, string> = { n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };

export function moveToSan(pos: Position, m: Move): string {
  let san: string;
  if (m.castle) san = m.castle === 'k' ? 'O-O' : 'O-O-O';
  else {
    const t = typeOf(m.piece);
    san = '';
    if (t === 'p') {
      if (m.captured) san += 'abcdefgh'[fileOf(m.from)] + 'x';
      san += sqName(m.to);
      if (m.promo) san += '=' + SAN_LETTER[m.promo];
    } else {
      san += SAN_LETTER[t];
      const others = legalMoves(pos).filter((o) => o.piece === m.piece && o.to === m.to && o.from !== m.from);
      if (others.length) {
        const sameFile = others.some((o) => fileOf(o.from) === fileOf(m.from));
        const sameRank = others.some((o) => rankOf(o.from) === rankOf(m.from));
        if (!sameFile) san += 'abcdefgh'[fileOf(m.from)];
        else if (!sameRank) san += rankOf(m.from) + 1;
        else san += sqName(m.from);
      }
      if (m.captured) san += 'x';
      san += sqName(m.to);
    }
  }
  const next = makeMove(pos, m);
  if (inCheck(next)) san += legalMoves(next).length === 0 ? '#' : '+';
  return san;
}

/** 기물이 모자라 어느 쪽도 체크메이트할 수 없는 판인지 */
export function insufficientMaterial(board: string[]): boolean {
  const minors: { t: string; sq: number }[] = [];
  for (let sq = 0; sq < 64; sq++) {
    const p = board[sq];
    if (!p) continue;
    const t = typeOf(p);
    if (t === 'k') continue;
    if (t === 'p' || t === 'r' || t === 'q') return false;
    minors.push({ t, sq });
  }
  if (minors.length <= 1) return true;
  // 비숍만 남았고 전부 같은 색 칸이면 메이트 불가
  if (minors.every((m) => m.t === 'b')) {
    const shade = (sq: number) => (fileOf(sq) + rankOf(sq)) % 2;
    return minors.every((m) => shade(m.sq) === shade(minors[0].sq));
  }
  return false;
}

/** 한 편만 보았을 때, 이 색이 상대를 메이트할 가능성이 남아 있는지(시간 초과 판정용) */
export function canMateOpponent(board: string[], color: Color): boolean {
  let minors = 0;
  for (const p of board) {
    if (!p || colorOf(p) !== color) continue;
    const t = typeOf(p);
    if (t === 'p' || t === 'r' || t === 'q') return true;
    if (t === 'n' || t === 'b') minors++;
  }
  if (minors >= 2) return true;
  // 상대에게 말이 더 있으면(막힌 판 등) 메이트가 날 수 있다. 상대 킹 말고 다른 기물이 있으면 가능성 인정.
  if (minors === 1) {
    for (const p of board) {
      if (p && colorOf(p) !== color && typeOf(p) !== 'k') return true;
    }
  }
  return false;
}
