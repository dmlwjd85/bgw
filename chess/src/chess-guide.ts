import {
  type Move,
  type Position,
  parseSq,
  fileOf,
  rankOf,
  inCheck,
  kingSquare,
  makeMove,
  legalMoves,
  sqName,
} from './engine';
import { type Tip, particle } from './coach';
import { label, moveLabel } from './table';

export type Mark = 'move' | 'guard' | 'risk' | 'better' | 'target';
export interface Cue {
  kind: Mark;
  title: string;
  say: string;
  active?: number;
  caption?: string;
  board: Position;
  arrows: [number, number][];
  rings: number[];
}
function path(m: Move): [number, number][] {
  const extra = m.castle === 'k' ? [m.from + 3, m.from + 1] : [m.from - 4, m.from - 1];
  return m.castle
    ? [
        [m.from, m.to],
        [extra[0], extra[1]],
      ]
    : [[m.from, m.to]];
}

export function moveCue(p: Position, m: Move, kind: 'better' | 'move' = 'move'): Cue {
  const piece = label(p, m.piece);
  const action = particle(piece, '을', '를');
  const better = kind === 'better';
  const say =
    sqName(m.from) +
    ' 칸의 ' +
    action +
    ' ' +
    sqName(m.to) +
    ' 칸으로 ' +
    (better ? '옮기면 더 좋았어요.' : '옮겼어요.') +
    (m.castle
      ? ' ' + sqName(path(m)[1][0]) + ' 칸의 룩도 ' + sqName(path(m)[1][1]) + ' 칸으로 함께 움직여요.'
      : '');
  return {
    kind,
    title: better ? '추천 수' : '둔 수',
    board: better ? p : makeMove(p, m),
    say,
    arrows: path(m),
    rings: m.ep ? [m.to + (p.turn === 'w' ? -8 : 8)] : [],
  };
}

function ideaCue(p: Position, m: Move, n: Position, text: string): Cue {
  const base = moveCue(p, m);
  const describe = (kind: Mark, title: string, rings: number[], arrows: [number, number][] = []): Cue => ({
    board: n,
    kind,
    title,
    say: text,
    rings,
    arrows,
  });
  if (m.castle || m.promo || m.ep) return { ...base, say: text, board: n };
  if (inCheck(n))
    text = text.replace(
      '상대는 먼저 킹을',
      '상대는 먼저 ' + sqName(kingSquare(n.board, n.turn)) + ' 칸의 킹을',
    );
  if (inCheck(n)) return describe('target', '체크', [kingSquare(n.board, n.turn)], [[m.from, m.to]]);
  if (inCheck(p)) return describe('guard', '지킨 킹', [kingSquare(n.board, p.turn)], [[m.from, m.to]]);
  const threats = legalMoves({ ...n, turn: p.turn, ep: -1 }).filter((a) => a.from === m.to && a.captured);
  const targets = [...new Set(threats.map((a) => a.to))];
  if (targets.length >= 2 || (targets.length && !m.captured)) {
    const spots = targets.slice(0, 2);
    if (spots.length === 2)
      text = text.replace('상대 말 두 개를', sqName(spots[0]) + ' 칸과 ' + sqName(spots[1]) + ' 칸의 말을');
    else text = text.replace('에서 상대 ', '에서 ' + sqName(spots[0]) + ' 칸의 상대 ');
    return describe(
      'target',
      '노리는 말',
      spots,
      spots.map((to) => [m.to, to]),
    );
  }
  if (m.captured) return describe('move', '잡은 자리', [m.to], [[m.from, m.to]]);
  if (m.piece.toLowerCase() === 'p') {
    const dir = p.turn === 'w' ? 8 : -8;
    const king = p.turn === 'w' ? 4 : 60;
    if (m.from === king + dir + 1 && p.board[king].toLowerCase() === 'k') {
      const line = [king];
      for (let i = 1; i <= 3; i++) {
        const sq = king + i * (dir + 1);
        line.push(sq);
        if (n.board[sq]) break;
      }
      return describe('risk', '킹 옆 대각선', line);
    }
    const squares = [m.to + dir - 1, m.to + dir + 1].filter(
      (x) => x >= 0 && x < 64 && Math.abs(fileOf(x) - fileOf(m.to)) === 1,
    );
    const watched = squares.map((sq) => sqName(sq) + ' 칸').join('과 ');
    text = text
      .replace('앞쪽 대각선 두 칸을', watched + '을')
      .replace(
        '폰이 비운 칸과 새로 지키는 앞쪽 대각선을 비교해 봐요.',
        '폰은 이제 ' + watched + '을 지켜요.',
      );
    return describe(
      'guard',
      '지키는 칸',
      squares,
      squares.map((to) => [m.to, to]),
    );
  }
  return { ...base, board: n, say: text };
}

// Each sentence owns the board it refers to. An alternative always starts
// before the move, even on a replay after the opponent has already answered.
export function commentary(p: Position, m: Move, n: Position, tip: Tip): Cue[] {
  const moved = { ...moveCue(p, m), board: n };
  const cues = [moved];
  const alt = tip.alternative;
  const title = tip.title.replace(/[!.]+$/, '') + '. ';
  const plain = tip.text;
  if (tip.danger) {
    const d = tip.danger;
    const attacked = makeMove(n, d);
    const king = inCheck(attacked) ? [kingSquare(attacked.board, p.turn)] : [];
    const rings = d.captured ? [d.ep ? d.to + (n.turn === 'w' ? -8 : 8) : d.to, ...king] : king;
    const response =
      sqName(d.from) + ' 칸의 ' + particle(label(n, d.piece), '을', '를') + ' ' + sqName(d.to) + ' 칸으로';
    let say = plain
      .replace(moveLabel(n, d) + ' 수를 두면', response + ' 옮기면')
      .replace('상대가 체크를 부를 수 있어요.', '상대가 ' + response + ' 옮겨 체크할 수 있어요.');
    if (!say.includes(sqName(d.from))) say = '상대가 ' + response + ' 옮길 수 있어요. ' + say;
    cues.push({
      board: n,
      kind: 'risk',
      title: '상대의 위협',
      arrows: [[d.from, d.to]],
      rings,
      say: title + say,
    });
  } else if (!tip.explainsAlternative) {
    cues.push(ideaCue(p, m, n, title + plain));
  }
  if (alt) {
    const better = moveCue(p, alt, 'better');
    better.say = (tip.explainsAlternative ? title : '') + '한 수 전이에요. ' + better.say;
    if (tip.explainsAlternative && alt.captured)
      better.say += ' 상대 ' + particle(label(p, alt.captured), '을', '를') + ' 먼저 잡을 기회였어요.';
    cues.push(better);
  }
  return cues;
}

// Korean TTS engines do not consistently implement word boundaries. Start a
// separate utterance at every square, including repeated squares and a1 (0).
export function spokenSteps(cues: Cue[]): Cue[] {
  return cues.flatMap((cue) => {
    const words = cue.say.replace(/ +→ +/g, ' 칸에서 ').trim();
    const chunks = words.split(/(?=\b[a-h][1-8]\b)/i);
    if (chunks.length === 1 && !/^[a-h][1-8]\b/i.test(words)) return [cue];
    return chunks.map((chunk) => {
      const say = chunk.trim();
      const token = say.match(/^[a-h][1-8]\b/i);
      const active = token ? parseSq(token[0].toLowerCase()) : undefined;
      return {
        ...cue,
        say,
        caption: words,
        active,
        rings: active === undefined ? [] : [active],
        arrows: cue.arrows.filter(([, to]) => to === active),
      };
    });
  });
}
export function activeLabel(cue: Cue) {
  return cue.active === undefined ? cue.title : cue.title + ' · ' + sqName(cue.active);
}
const xy = (sq: number) => [fileOf(sq) * 100 + 50, (7 - rankOf(sq)) * 100 + 50];
export function guideSvg(cue?: Cue, turnLabel = false) {
  if (!cue) return '';
  const { kind, rings, arrows } = cue;
  const ring = (sq: number) => {
    const [x, y] = xy(sq);
    return `<rect data-focus="${sqName(sq)}" x="${x - 45}" y="${y - 45}" width="90" height="90" rx="15"/>`;
  };
  const line = ([a, b]: [number, number]) => {
    const [x, y] = xy(a),
      [u, v] = xy(b),
      length = Math.hypot(u - x, v - y);
    const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI;
    const end = length - 18;
    return `<g transform="translate(${x},${y}) rotate(${angle})" data-route="${sqName(a)}${sqName(b)}"><circle r="10"/><path class="shaft" d="M12 0H${end - 13}"/><path class="tip" d="M${end} 0l-25 -17 4 17 -4 17 Z"/></g>`;
  };
  const targets = [...new Set([...rings, ...arrows.map((a) => a[1])])];
  let badge = '';
  if (cue.active !== undefined) {
    const [x, y] = xy(cue.active);
    const name = sqName(cue.active);
    const top = arrows.some(([a, b]) => (turnLabel ? rankOf(a) > rankOf(b) : rankOf(a) < rankOf(b)));
    badge = `<g class="guide-coordinate" data-spoken-square="${name}" transform="translate(${x},${y}) rotate(${turnLabel ? 180 : 0}) translate(0,${top ? -30 : 30})"><rect x="-29" y="-15" width="58" height="30" rx="9"/><text x="0" y="10" text-anchor="middle">${name}</text></g>`;
  }
  return `<svg class="chess-cues mark-${kind}" viewBox="0 0 800 800" aria-hidden="true">${targets.map(ring).join('')}${arrows.map(line).join('')}${badge}</svg>`;
}
