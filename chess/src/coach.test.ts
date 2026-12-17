import { expect, it } from 'vitest';
import { advice, illegalReason } from './coach';
import { parseInfo } from './reader';
import { moveFromUci, makeMove, startPosition, parseSq } from './engine';
import { Game } from './game';
import { puzzle } from './lessons';
import { solution } from './lessons';
import { spoken } from './voice';
it('이동 불가의 원인을 폰, 장애물, 핀, 체크, 캐슬링으로 구별한다', () => {
  const reason = (setup: string, a: string, b: string) =>
    illegalReason(puzzle(false, setup), parseSq(a), parseSq(b));
  expect(reason('Ka1 kh8 Pe4', 'e4', 'd5')).toContain('빈칸');
  expect(reason('Ka1 kh8 Pe4 pe5', 'e4', 'e5')).toContain('바로 앞');
  expect(reason('Ka1 kh8 Bc1 Pd2', 'c1', 'e3')).toContain('뛰어넘');
  expect(reason('Ke1 kh8 Re2 re8', 'e2', 'd2')).toContain('비켜');
  expect(reason('Ke1 kh8 re8 Bc1', 'c1', 'd2')).toContain('체크');
  expect(reason('Ke1 ka8 Rh1 rf8 +K', 'e1', 'g1')).toContain('지나는 칸');
});
it('엔진 최선 수와 일치하면 칭찬하고 반대쪽 점수의 부호를 바꿔 실수를 가린다', () => {
  const p = startPosition();
  const best = moveFromUci(p, 'e2e4')!,
    alternative = moveFromUci(p, 'f2f3')!;
  const before = { score: 34, best, depth: 11 };
  const after = { score: 135, best: moveFromUci(makeMove(p, alternative), 'e7e5')!, depth: 11 };
  expect(advice(p, best, before).tone).toBe('nice');
  expect(advice(p, alternative, before, after)).toMatchObject({ tone: 'care', alternative: best });
  expect(advice(p, alternative, before, { ...after, score: -38 }).tone).toBe('nice');
});
it('체크메이트를 허용했을 때 잡히는 말보다 킹을 먼저 다룬다', () => {
  const p = Game.fromUci(['f2f3', 'e7e5'])!.pos,
    m = moveFromUci(p, 'g2g4')!,
    n = makeMove(p, m);
  const mate = moveFromUci(n, 'd8h4')!;
  expect(advice(p, m, null, { best: mate, depth: 10, score: 29999 }).text).toContain('체크메이트');
  expect(advice(n, mate).tone).toBe('nice');
});
it('무료로 잃는 말과 바로 되잡는 수를 구분한다', () => {
  const p = puzzle(false, 'Kh1 kh8 Qd2 rc8');
  expect(advice(p, moveFromUci(p, 'd2c2')!).tone).toBe('care');
});
it('기기 음성용 좌표와 장기 조사', () => {
  expect(spoken('초 차 a10 → b9')).toContain('에이 10번');
  const p = puzzle(true, 'Ke2 kd9 Nb1 pc3');
  expect(advice(p, solution(p, ['b1c3', '', ''])!).text).toContain('병을');
});
it('완성된 엔진 계산에서만 평가와 예상 수를 읽는다', () => {
  expect(parseInfo('info depth 11 seldepth 15 multipv 1 score cp -56 nodes 1556 pv e2e4 e7e5')).toEqual({
    score: -56,
    depth: 11,
    first: 'e2e4',
    second: 'e7e5',
  });
  expect(parseInfo('info depth 10 score mate -2 pv g7g8q')?.score).toBe(-29998);
  expect(parseInfo('info depth 2 score cp 56 upperbound pv f2f4')).toBeUndefined();
});
