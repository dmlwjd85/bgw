import { describe, expect, it } from 'vitest';
import { parseSq, startPosition, makeMove, moveFromUci } from './engine';
import { planSync, type Existing } from './sync';

const targetsOf = (board: string[]) => board.map((p, sq) => ({ char: p, sq })).filter((t) => t.char);
const existingOf = (board: string[]): Existing[] => targetsOf(board).map((t, id) => ({ id, ...t }));

describe('3D 말 맞추기', () => {
  it('처음에는 전부 새로 놓인다', () => {
    const plan = planSync([], targetsOf(startPosition().board));
    expect(plan.add.length).toBe(32);
    expect(plan.keep.length + plan.move.length + plan.remove.length).toBe(0);
  });
  it('한 수 두면 그 말만 움직인다', () => {
    const p0 = startPosition();
    const p1 = makeMove(p0, moveFromUci(p0, 'g1f3')!);
    const ex = existingOf(p0.board);
    const plan = planSync(ex, targetsOf(p1.board));
    expect(plan.keep.length).toBe(31);
    expect(plan.move).toEqual([{ id: ex.find((e) => e.sq === parseSq('g1'))!.id, to: parseSq('f3') }]);
    expect(plan.add.length + plan.remove.length).toBe(0);
  });
  it('잡으면 잡힌 말이 사라지고 잡은 말이 옮겨 간다', () => {
    let p = startPosition();
    for (const u of ['e2e4', 'd7d5']) p = makeMove(p, moveFromUci(p, u)!);
    const ex = existingOf(p.board);
    const after = makeMove(p, moveFromUci(p, 'e4d5')!);
    const plan = planSync(ex, targetsOf(after.board));
    expect(plan.remove).toEqual([ex.find((e) => e.sq === parseSq('d5'))!.id]);
    expect(plan.move).toEqual([{ id: ex.find((e) => e.sq === parseSq('e4'))!.id, to: parseSq('d5') }]);
  });
  it('캐슬링은 킹과 룩이 같이 움직인다', () => {
    let p = startPosition();
    for (const u of ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6']) p = makeMove(p, moveFromUci(p, u)!);
    const ex = existingOf(p.board);
    const after = makeMove(p, moveFromUci(p, 'e1g1')!);
    const plan = planSync(ex, targetsOf(after.board));
    expect(plan.move.length).toBe(2);
    expect(plan.add.length + plan.remove.length).toBe(0);
  });
  it('승격하면 폰이 사라지고 새 말이 나타난다', () => {
    const board = new Array(64).fill('') as string[];
    board[parseSq('a7')] = 'P';
    board[parseSq('e1')] = 'K';
    board[parseSq('e8')] = 'k';
    const ex = existingOf(board);
    const after = board.slice();
    after[parseSq('a7')] = '';
    after[parseSq('a8')] = 'Q';
    const plan = planSync(ex, targetsOf(after));
    expect(plan.add).toEqual([{ char: 'Q', sq: parseSq('a8') }]);
    expect(plan.remove).toEqual([ex.find((e) => e.char === 'P')!.id]);
  });
  it('무르기: 옮겨 간 말이 되돌아오고 잡혔던 말이 다시 생긴다', () => {
    let p = startPosition();
    for (const u of ['e2e4', 'd7d5']) p = makeMove(p, moveFromUci(p, u)!);
    const captured = makeMove(p, moveFromUci(p, 'e4d5')!);
    const plan = planSync(existingOf(captured.board), targetsOf(p.board));
    expect(plan.add).toEqual([{ char: 'p', sq: parseSq('d5') }]);
    expect(plan.move.length).toBe(1);
  });
});
