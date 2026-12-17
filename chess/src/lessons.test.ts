import { expect, it } from 'vitest';
import { puzzle, solution, chessLessons, janggiLessons } from './lessons';
import { apply, legal, check, result } from './table';
import { opponent } from './janggi';
for (const j of [false, true]) {
  const course = j ? janggiLessons : chessLessons;
  for (const [name, board, ...steps] of course)
    it((j ? '장기' : '체스') + ' 수업 · ' + name, () => {
      let pos = puzzle(j, board);
      expect(check({ ...pos, turn: opponent(pos.turn) })).toBe(false);
      const history = [pos],
        moves = [];
      for (const [idx, step] of steps.entries()) {
        const m = solution(pos, step);
        expect(!!step[1]).toBe(pos.turn === 'w');
        expect(m, step[0]).toBeDefined();
        expect(legal(pos).length).toBeGreaterThan(0);
        pos = apply(pos, m!);
        history.push(pos);
        moves.push(m!);
        if (idx < steps.length - 1) expect(result(pos, history, moves)).toBe('');
      }
    });
}
