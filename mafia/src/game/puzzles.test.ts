import { describe, expect, it } from 'vitest';
import { puzzleCorrect, puzzleFor } from './puzzles';

describe('자물쇠 퍼즐', () => {
  it('템플릿마다 정답이 하나이고 보기와 겹치지 않는다', () => {
    for (let seed = 0; seed < 60; seed++) {
      const puzzle = puzzleFor(seed);
      const hits = puzzle.choices.filter((_, i) => puzzleCorrect(puzzle, i));
      expect(hits).toHaveLength(1);
      expect(new Set(puzzle.choices).size).toBe(puzzle.choices.length);
      expect(puzzle.hint.length).toBeGreaterThan(0);
    }
  });
});
