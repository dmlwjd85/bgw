import { colorOf, fileOf, rankOf, inCheck, pseudoMoves, type Move, type Position } from './engine';
import { jIllegal, jRules } from './janggi';
import { apply, check, isJ, label, legal, moveLabel, same, square, worth, type Reading } from './table';

export interface Tip {
  title: string;
  text: string;
  tone?: 'nice' | 'care' | 'info';
  alternative?: Move;
  // The same legal move used by the explanation drives the visual overlay.
  danger?: Move;
  explainsAlternative?: boolean;
}
export function particle(name: string, closed: string, open: string) {
  return name + ((name.charCodeAt(name.length - 1) - 0xac00) % 28 ? closed : open);
}
const object = (v: string) => particle(v, '을', '를');
const subject = (v: string) => particle(v, '이', '가');
const rules: Record<string, string> = {
  p: '폰은 앞으로 한 칸 가요. 처음에는 앞이 비면 두 칸도 가요. 잡을 때만 앞쪽 대각선으로 가요.',
  n: '나이트는 한쪽으로 두 칸, 옆으로 한 칸 가요. 다른 말을 뛰어넘을 수 있어요.',
  b: '비숍은 모서리끼리 닿은 대각선으로 쭉 가요. 출발한 칸과 같은 색만 밟아요.',
  q: '퀸은 가로, 세로, 대각선으로 쭉 가요. 다른 말을 뛰어넘을 수는 없어요.',
  r: '룩은 가로나 세로로 쭉 가요. 다른 말을 뛰어넘을 수는 없어요.',
  k: '킹은 보통 어느 쪽으로든 한 칸만 가요. 상대가 공격하는 칸에는 갈 수 없어요.',
};
export const ruleFor = (p: Position, token: string) => (isJ(p) ? jRules : rules)[token.toLowerCase()];
export function illegalReason(p: Position, from: number, to: number) {
  if (isJ(p)) return jIllegal(p, from, to);
  const t = p.board[from].toLowerCase(),
    target = p.board[to],
    dx = Math.abs(fileOf(from) - fileOf(to)),
    dy = Math.abs(rankOf(from) - rankOf(to));
  if (target && colorOf(target) === p.turn)
    return '같은 편이 있는 칸에는 갈 수 없어요. 다른 칸을 골라 보세요.';
  if (t === 'k' && dx === 2 && !dy) {
    if (inCheck(p)) return '체크를 받는 동안에는 캐슬링을 할 수 없어요. 먼저 킹을 지켜요.';
    const key = to > from ? 'K' : 'Q';
    if (!p.castle.includes(p.turn === 'w' ? key : key.toLowerCase()))
      return '이미 움직인 킹이나 룩으로는 캐슬링을 할 수 없어요.';
    return '캐슬링하려면 킹과 룩 사이가 비어 있고 킹이 지나는 칸과 도착할 칸이 공격받지 않아야 해요.';
  }
  if (pseudoMoves(p).some((m) => m.from === from && m.to === to)) {
    if (t === 'k') return '그 칸을 상대가 노려요. 킹은 잡힐 곳으로 갈 수 없어요.';
    return inCheck(p)
      ? '아직 체크예요. 킹을 피하거나, 공격을 막거나, 공격한 말을 잡아 보세요.'
      : '이 말이 길을 막아 킹을 지키고 있어요. 비켜 주면 우리 킹이 잡혀요.';
  }
  if (t === 'p') {
    if ((to - from) * (p.turn === 'w' ? 1 : -1) < 0)
      return '폰은 뒤로 갈 수 없어요. 앞으로 갈 길을 찾아봐요.';
    if (dx === 0 && target) return '폰은 바로 앞의 말을 잡거나 뛰어넘을 수 없어요. 앞쪽 대각선으로만 잡아요.';
    if (dx === 1 && dy === 1 && !target)
      return '폰은 상대 말을 잡을 때만 대각선으로 가요. 여기는 빈칸이에요.';
    if (!dx && dy === 2)
      return '두 칸 가기는 처음 자리에 있는 폰만 할 수 있어요. 앞의 두 칸이 모두 비어야 해요.';
  }
  if ((t === 'q' && (!dx || !dy || dx === dy)) || (t === 'r' && (!dx || !dy)) || (t === 'b' && dx === dy))
    return label(p, p.board[from]) + '의 길에 다른 말이 있어요. 뛰어넘을 수 없어요.';
  return rules[t];
}
export function quickPick(p: Position, moves = legal(p)) {
  const rate = (m: Move) => {
    let n =
      (m.captured ? worth(p, m.captured) * 9 - worth(p, m.piece) : 0) +
      (m.promo === 'q' ? 66 : 0) +
      (m.castle ? 4 : 0);
    const size = isJ(p) ? 9 : 8;
    n += 3 - Math.abs((size - 1) / 2 - (m.to % size));
    if (check(apply(p, m))) n += 2;
    return n;
  };
  return moves.map((m) => ({ m, v: rate(m) })).sort((a, b) => b.v - a.v)[0]?.m;
}
function idea(p: Position, m: Move) {
  const j = isJ(p),
    n = apply(p, m),
    who = label(p, m.piece),
    kind = m.piece.toLowerCase(),
    where = square(p, m.to);
  if (m.from < 0) return '한 수를 쉬었어요. 말의 자리는 그대로이고 차례만 바뀌어요.';
  if (m.castle) return '킹과 룩을 함께 옮겼어요. 킹은 구석 쪽으로 가고 룩은 가운데 쪽에 나왔어요.';
  if (m.promo) return '끝까지 간 폰이 ' + particle(label(p, m.promo), '으로', '로') + ' 바뀌었어요.';
  if (m.ep) return '바로 전에 두 칸 온 폰을 비스듬히 지나가며 잡았어요. 지금만 가능한 앙파상이에요.';
  const threat = check(n);
  const take = m.captured ? '상대 ' + object(label(p, m.captured)) + ' 잡았어요. ' : '';
  if (threat)
    return (
      take + (j ? '장군이에요. 이번 수로 상대 궁을 노렸어요.' : '체크예요. 상대는 먼저 킹을 지켜야 해요.')
    );
  if (check(p))
    return (
      take +
      (kind === 'k'
        ? '공격받던 자리를 벗어났어요.'
        : '상대 공격에서 우리 ' + (j ? '궁' : '킹') + '을 지켰어요.')
    );
  const targets = legal({ ...n, ep: -1, turn: p.turn }).filter((x) => x.from === m.to && x.captured);
  if (targets.length >= 2)
    return take + who + ' 하나로 상대 말 두 개를 동시에 노려요. 어느 쪽을 먼저 지킬까요?';
  if (take)
    return (
      take +
      (worth(p, m.captured!) > worth(p, m.piece)
        ? '더 작은 점수의 말로 큰 말을 잡았어요.'
        : '이제 상대가 이 자리로 되잡을 수 있는지 살펴봐요.')
    );
  if (targets.length)
    return (
      where +
      '에서 상대 ' +
      object(label(p, targets[0].captured!)) +
      ' 노려요. 상대가 어떻게 지킬지 생각해 봐요.'
    );
  if (!j && kind === 'p' && [27, 28, 35, 36].includes(m.to))
    return '가운데를 차지했어요. 폰이 앞쪽 대각선 두 칸을 지켜요.';
  if (!j && 'bn'.includes(kind) && [0, 7].includes(rankOf(m.from)))
    return '뒤에 있던 ' + subject(who) + ' 나왔어요. 시작 줄을 비우면 나중에 캐슬링을 준비하기 좋아요.';
  if (j && kind === 'c')
    return '다른 말 하나를 다리로 삼아 포를 옮겼어요. 그 말이 사라지면 포의 길도 달라져요.';
  if (j && kind === 's') return '궁성 안에서 사를 옮겼어요. 비워 둔 길로 차가 들어올 수 있는지 살펴요.';
  if (j && kind === 'p') return '졸과 병은 뒤로 돌아갈 수 없어요. 옆의 친구와 서로 지킬 수 있는지 보세요.';
  if (kind === 'r') return '새로 선 줄을 위아래로 살펴보세요. 앞이 비면 멀리 있는 말까지 노릴 수 있어요.';
  if (kind === 'p') {
    if (
      !j &&
      fileOf(m.from) === 5 &&
      [13, 53].includes(m.from) &&
      p.board[p.turn === 'w' ? 4 : 60].toLowerCase() === 'k'
    )
      return '킹 옆 대각선의 길이 열렸어요. 상대 퀸이나 비숍이 그 길로 체크할 수 있는지 살펴봐요.';
    return '폰이 비운 칸과 새로 지키는 앞쪽 대각선을 비교해 봐요.';
  }
  return where + '에 ' + object(who) + ' 옮겼어요. ' + ruleFor(p, m.piece);
}
export function advice(p: Position, m: Move, before?: Reading | null, after?: Reading | null): Tip {
  const n = apply(p, m),
    replies = legal(n),
    j = isJ(p),
    mate = j ? '외통' : '체크메이트';
  if (!replies.length && check(n))
    return { tone: 'nice', title: mate + '!', text: '공격을 막을 수도, 피할 수도 없게 만들었어요.' };
  if (!replies.length && !j)
    return { tone: 'info', title: '스테일메이트', text: '체크가 아닌데 상대가 움직일 수 없어 비겼어요.' };
  if (m.from < 0) return { title: '한 수 쉬기', text: idea(p, m) };
  const excellent = before && before.depth > 0 && same(before.best, m);
  const loss = before?.depth && after?.depth && !excellent ? before.score + after.score : 0;
  const alt = before && !excellent ? before.best : undefined;
  const bad = (title: string, text: string, danger?: Move, explainsAlternative = false): Tip => ({
    title,
    text,
    tone: 'care',
    alternative: alt,
    danger,
    explainsAlternative,
  });
  const reply = after?.best;
  if (reply && reply.from >= 0 && !excellent) {
    const next = apply(n, reply);
    if (check(next) && !legal(next).length)
      return bad(
        '한 수 뒤가 위험해요',
        '상대가 ' +
          moveLabel(n, reply) +
          ' 수를 두면 바로 ' +
          mate +
          '예요. 먼저 ' +
          (j ? '궁' : '킹') +
          ' 주변을 지켜요.',
        reply,
      );
  }
  if (before && before.score > 29000 && loss > 1000)
    return bad('끝낼 기회가 있었어요', mate + '로 이어지는 길이 있었어요. 상대가 도망갈 칸부터 세어 봐요.');
  const take = reply?.captured
    ? reply
    : !after
      ? replies.find((r) => r.captured && r.to === m.to)
      : undefined;
  if (take?.captured && !excellent) {
    const retake = legal(apply(n, take)).some((r) => r.to === take.to);
    const gain = (m.captured ? worth(p, m.captured) : 0) + (retake ? worth(p, take.piece) : 0);
    if ((loss >= 100 || !after) && worth(n, take.captured) > gain) {
      return bad(
        '잡힐 수 있어요',
        square(n, take.from) +
          '의 상대 ' +
          subject(label(n, take.piece)) +
          ' ' +
          square(n, take.to) +
          '의 ' +
          object(label(n, take.captured)) +
          ' 잡을 수 있어요. ' +
          (retake ? '서로 잡으면 우리가 더 큰 말을 잃어요.' : '바로 되잡을 말도 없어요.'),
        take,
      );
    }
  }
  if (loss >= 115 && alt) {
    const threat = reply && check(apply(n, reply)) ? reply : undefined;
    if (alt.captured)
      return bad(
        '잡을 기회가 있었어요',
        square(p, alt.to) + '의 ' + object(label(p, alt.captured)) + ' 먼저 잡는 편이 더 유리했어요.',
        undefined,
        true,
      );
    return bad(
      '조금 아쉬워요',
      threat
        ? '이 수 뒤에 상대가 ' +
            (j ? '장군을' : '체크를') +
            ' 부를 수 있어요. 먼저 왕을 지킬 방법을 찾아봐요.'
        : '다른 길이 더 유리했어요. ' + idea(p, alt),
      threat,
      !threat,
    );
  }
  const good =
    excellent ||
    (!!before?.depth && !!after?.depth && loss <= 35) ||
    (!after && (m.castle || check(n) || m.captured));
  return {
    title: excellent
      ? '좋은 수를 찾았어요!'
      : good
        ? '잘했어요'
        : loss > 55
          ? '더 좋은 길도 있어요'
          : '이번 수의 뜻',
    text: idea(p, m),
    tone: good ? 'nice' : 'info',
    alternative: loss > 55 ? alt : undefined,
  };
}
export function immediateTask(p: Position) {
  if (check(p)) return isJ(p) ? '장군이에요. 먼저 궁을 지켜요.' : '체크예요. 먼저 킹을 지켜요.';
  if (!isJ(p) && p.full <= 4) return '가운데를 지키고 나이트와 비숍이 나올 길을 열어 보세요.';
  return '잡힐 말이 있는지 보고, 상대가 두면 어디로 갈지 생각해 봐요.';
}
