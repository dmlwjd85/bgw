import { expect, it } from 'vitest';
import { moveFromUci, startPosition, makeMove, sqName, parseSq } from './engine';
import { advice } from './coach';
import { commentary, guideSvg, moveCue, spokenSteps, type Cue } from './chess-guide';
import { spoken, speechRate, setSpeechSpeed } from './voice';
import { puzzle } from './lessons';
import { Game } from './game';
const order = (cues: Cue[]) =>
  spokenSteps(cues).flatMap((step) => (step.active === undefined ? [] : [sqName(step.active)]));
it('읽고 있는 좌표 한 칸만 강조하고 도착지를 읽을 때 화살표를 연결한다', () => {
  const p = startPosition(),
    m = moveFromUci(p, 'e2e4')!,
    n = makeMove(p, m);
  const cues = commentary(p, m, n, advice(p, m));
  expect(order(cues)).toEqual(['e2', 'e4', 'd5', 'f5']);
  const words = spokenSteps(cues);
  expect(guideSvg(words[0])).not.toContain('data-route');
  expect(guideSvg(words[1])).toContain('data-route="e2e4"');
  for (const w of words) {
    const markup = guideSvg(w);
    expect(markup.match(/data-focus=/g)?.length ?? 0).toBe(w.active === undefined ? 0 : 1);
    if (w.active !== undefined) expect(markup).toContain('data-spoken-square="' + sqName(w.active) + '"');
  }
  expect(spoken(words[0].say)).toMatch(/^이 2번/);
});
it('0번 칸과 반복 좌표를 건너뛰지 않고 회전된 화면에서도 같은 칸을 쓴다', () => {
  const cue = {
    ...moveCue(startPosition(), moveFromUci(startPosition(), 'd2d4')!),
    say: 'a1에서 h8로, 다시 a1로 가요.',
  };
  expect(order([cue])).toEqual(['a1', 'h8', 'a1']);
  expect(guideSvg(spokenSteps([cue])[0], true)).toContain('translate(50,750) rotate(180)');
});
it('상대 위협은 수를 둔 직후에, 추천 수는 두기 전의 판에 표시한다', () => {
  const p = Game.fromUci(['f2f3', 'e7e5'])!.pos,
    m = moveFromUci(p, 'g2g4')!,
    n = makeMove(p, m);
  const tip = advice(
    p,
    m,
    { depth: 10, best: moveFromUci(p, 'e2e4')!, score: 0 },
    { depth: 10, best: moveFromUci(n, 'd8h4')!, score: 29999 },
  );
  const cues = commentary(p, m, n, tip);
  expect(order(cues)).toEqual(['g2', 'g4', 'd8', 'h4', 'e2', 'e4']);
  expect(cues[1].board).toBe(n);
  expect(cues[2].board).toBe(p);
  expect(n.board[parseSq('g4')]).toBe('P');
});
it('캐슬링의 킹과 룩, 흑의 폰이 지키는 칸도 차례로 읽는다', () => {
  const p = puzzle(false, 'Ke1 ka8 Rh1 +K');
  expect(order([moveCue(p, moveFromUci(p, 'e1g1')!)])).toEqual(['e1', 'g1', 'h1', 'f1']);
  const before = Game.fromUci(['a2a3'])!.pos,
    m = moveFromUci(before, 'e7e5')!;
  expect(order(commentary(before, m, makeMove(before, m), advice(before, m)))).toEqual([
    'e7',
    'e5',
    'd4',
    'f4',
  ]);
});
it('해설 속도 세 단계와 범위를 벗어난 입력', () => {
  setSpeechSpeed(0);
  expect(speechRate()).toBe(0.68);
  setSpeechSpeed(2);
  expect(speechRate()).toBe(1.2);
  setSpeechSpeed(99);
  expect(speechRate()).toBe(1.2);
  setSpeechSpeed(1);
  expect(speechRate()).toBe(0.88);
});
