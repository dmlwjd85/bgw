// Korean janggi. 0 is the lower left crossing, 89 the upper right. Uppercase = 초.
import { colorOf, type Color, type Move, type Position } from './engine';

export const formations = ['마상마상', '상마상마', '마상상마', '상마마상'];
const wings = ['nbnb', 'bnbn', 'nbbn', 'bnnb'];
export const jName: Record<string, string> = {
  K: '초',
  k: '한',
  P: '졸',
  p: '병',
  R: '차',
  r: '차',
  N: '마',
  n: '마',
  B: '상',
  b: '상',
  C: '포',
  c: '포',
  S: '사',
  s: '사',
};
export const values: Record<string, number> = { p: 2, n: 5, b: 3, r: 13, s: 3, c: 7, k: 0 };
export const opponent = (color: Color): Color => (color === 'w' ? 'b' : 'w');
export function jPosition(rows: string[], turn: Color = 'w'): Position {
  const board = rows
    .slice()
    .reverse()
    .join('')
    .split('')
    .map((x) => (x === '.' ? '' : x));
  if (rows.length !== 10 || rows.some((s) => s.length !== 9)) throw Error('장기판 크기를 확인해 주세요.');
  return { board, turn, ep: -1, castle: '', half: 0, full: 1 };
}
export function startJanggi(cho = 2, han = 2) {
  const row = (id: number) => 'r' + wings[id].slice(0, 2) + 's.s' + wings[id].slice(2) + 'r';
  return jPosition([
    row(han).split('').reverse().join(''),
    '....k....',
    '.c.....c.',
    'p.p.p.p.p',
    '.........',
    '.........',
    'P.P.P.P.P',
    '.C.....C.',
    '....K....',
    row(cho).toUpperCase(),
  ]);
}
const at = (x: number, y: number) => (x < 0 || x > 8 || y < 0 || y > 9 ? -1 : y * 9 + x);
const x = (s: number) => s % 9,
  y = (s: number) => Math.floor(s / 9);
const inFort = (q: number) => q >= 0 && x(q) >= 3 && x(q) <= 5 && (y(q) <= 2 || y(q) >= 7);
const middle = (q: number) => q === 13 || q === 76;
const diag = (q: number, r: number) => inFort(q) && inFort(r) && (middle(q) || middle(r));
const lines = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const corners = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const directions = lines.concat(corners);
export const jSquare = (q: number) => 'abcdefghi'[x(q)] + (y(q) + 1);
export function facing(b: string[]) {
  const a = b.indexOf('K'),
    z = b.indexOf('k');
  if (a < 0 || z < 0 || x(a) !== x(z)) return false;
  for (let t = a + 9; t < z; t += 9) if (b[t]) return false;
  return true;
}
// Use the same movement generator for check, legal replies and the search.
// In attack-only mode we stop as soon as the general can be reached.
function generate(b: string[], side: Color, only = -1): Move[] {
  const out: Move[] = [];
  for (let from = 0; from < 90; from++) {
    const piece = b[from];
    if (!piece || colorOf(piece) !== side) continue;
    const kind = piece.toLowerCase(),
      a = x(from),
      h = y(from);
    const offer = (to: number) => {
      if (to < 0 || (only >= 0 && to !== only)) return;
      const target = b[to];
      if (!target || colorOf(target) !== side)
        out.push({ piece, from, to, ...(target ? { captured: target } : {}) });
    };
    if (kind === 'p') {
      const d = side === 'w' ? 1 : -1;
      offer(at(a + 1, h));
      offer(at(a - 1, h));
      offer(at(a, h + d));
      for (const dx of [-1, 1]) {
        const t = at(a + dx, h + d);
        if (diag(from, t) && (side === 'w' ? h >= 7 : h <= 2)) offer(t);
      }
    } else if (kind === 's' || kind === 'k') {
      for (const [dx, dy] of directions) {
        const t = at(a + dx, h + dy);
        if (inFort(t) && (!dx || !dy || diag(from, t))) offer(t);
      }
    } else if (kind === 'b' || kind === 'n') {
      for (const [dx, dy] of lines) {
        const step = at(a + dx, h + dy);
        if (step < 0 || b[step]) continue;
        for (const sign of [-1, 1]) {
          const tx = dx + dy * sign,
            ty = dy + dx * sign;
          const leg = at(a + dx + tx, h + dy + ty);
          if (kind === 'n') offer(leg);
          else if (leg >= 0 && !b[leg]) offer(at(a + dx + 2 * tx, h + dy + 2 * ty));
        }
      }
    } else {
      for (const [dx, dy] of directions) {
        let last = from,
          screen = kind !== 'c';
        for (let i = 1; i <= 9; i++) {
          const t = at(a + dx * i, h + dy * i);
          if (t < 0 || (dx && dy && !diag(last, t))) break;
          last = t;
          if (kind === 'c' && b[t].toLowerCase() === 'c') break;
          if (screen) {
            offer(t);
            if (b[t]) break;
          } else if (b[t]) screen = true;
        }
      }
    }
    if (only >= 0 && out.length) break;
  }
  return out;
}
export function jCheck(pos: Position, side = pos.turn) {
  const king = pos.board.indexOf(side === 'w' ? 'K' : 'k');
  return king < 0 || generate(pos.board, opponent(side), king).length !== 0;
}
export const pass = (p: Position): Move => ({ piece: p.turn === 'w' ? 'K' : 'k', from: -1, to: -1 });
export function jApply(p: Position, m: Move): Position {
  const board = p.board.slice();
  if (m.from >= 0) {
    board[m.from] = '';
    board[m.to] = m.piece;
  }
  return {
    ...p,
    board,
    turn: opponent(p.turn),
    full: p.full + (p.turn === 'b' ? 1 : 0),
    half: m.captured ? 0 : p.half + 1,
  };
}
export function jLegal(pos: Position) {
  const mustBreak = facing(pos.board);
  return generate(pos.board, pos.turn).filter((m) => {
    if (m.captured?.toLowerCase() === 'k') return false;
    const p = jApply(pos, m);
    return !(mustBreak && facing(p.board)) && !jCheck(p, pos.turn);
  });
}
export function jIllegal(pos: Position, from: number, to: number) {
  const b = pos.board,
    kind = b[from]?.toLowerCase(),
    dx = Math.abs(x(to) - x(from)),
    dy = Math.abs(y(to) - y(from));
  if (b[to] && colorOf(b[to]) === pos.turn) return '우리 편이 있는 자리예요. 다른 자리를 찾아봐요.';
  if (generate(b, pos.turn).some((m) => m.from === from && m.to === to)) {
    return jCheck(jApply(pos, { from, to, piece: b[from] }), pos.turn)
      ? '그렇게 두면 우리 궁이 잡혀요. 장군을 막거나 궁을 피하세요.'
      : '두 궁이 마주 보고 있어요. 사이를 막거나 궁을 비켜 주세요.';
  }
  if (kind === 'c' && b[to].toLowerCase() === 'c') return '포는 상대 포를 잡을 수 없어요. 다른 말을 찾아봐요.';
  if (kind === 'n' && dx * dy === 2)
    return '마가 첫발을 디딜 자리가 막혔어요. 바로 옆이나 위아래 한 칸을 먼저 살펴요.';
  if (kind === 'b' && dx * dy === 6) return '상의 길목에 다른 말이 있어요. 첫 두 자리가 모두 비어야 해요.';
  return jRules[kind];
}
export const jRules: Record<string, string> = {
  p: '옆이나 앞으로 한 칸 가요. 뒤로는 못 가요. 상대 궁성에서는 앞쪽 빗금도 따라가요.',
  n: '마는 곧게 한 칸, 그다음 바깥 대각선으로 한 칸 가요. 첫 칸이 비어야 해요.',
  b: '상은 곧게 한 칸, 이어서 같은 대각선으로 두 칸 가요. 중간에 말이 있으면 못 가요.',
  r: '차는 가로세로로 쭉 가요. 궁성에서는 빗금도 따라가요. 다른 말을 뛰어넘지 못해요.',
  s: '사는 우리 궁성 안에서 선을 따라 한 칸만 가요.',
  k: '궁은 우리 궁성 안에서 선을 따라 한 칸만 가요. 상대가 노리는 곳은 피하세요.',
  c: '포는 다른 말 하나를 꼭 넘어야 해요. 포를 넘거나 잡을 수는 없어요. 궁성의 빗금도 쓸 수 있어요.',
};
export function jResult(p: Position, history: Position[], moves: Move[]): string {
  if (jCheck(p) && !jLegal(p).length)
    return (p.turn === 'w' ? '한' : '초') + ' 승리! 외통이에요. 궁을 구할 방법이 없어요.';
  if (moves.at(-1)?.from === -1 && facing(p.board))
    return '빅장으로 비겼어요. 두 궁이 마주 본 채 서로 비기기로 했어요.';
  if (moves.at(-1)?.from === -1 && moves.at(-2)?.from === -1) return '두 편이 연달아 한 수를 쉬어서 비겼어요.';
  if (!p.board.some((v) => v && !['s', 'k'].includes(v.toLowerCase()))) return '궁과 사만 남아서 비겼어요.';
  if (history.filter((h) => h.turn === p.turn && h.board.every((v, i) => v === p.board[i])).length >= 3)
    return '같은 차례에 같은 자리가 세 번 나와 비겼어요.';
  return '';
}
