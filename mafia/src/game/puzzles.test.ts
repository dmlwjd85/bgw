import { describe, expect, it } from 'vitest';
import { LOGIC_PUZZLES, puzzleCorrect, puzzleFor, type Puzzle } from './puzzles';

// 게임이 쓰는 씨앗(쪽지 번호·자리·날짜 조합)보다 넉넉한 범위.
const SEEDS = Array.from({ length: 900 }, (_, seed) => seed);
const drawn = (star: Puzzle['star']) => SEEDS.map(puzzleFor).filter((puzzle) => puzzle.star === star);
const numberOf = (choice: string) => Number.parseInt(choice, 10);

describe('자물쇠 퍼즐', () => {
  it('템플릿마다 정답이 하나이고 보기와 겹치지 않는다', () => {
    for (const seed of SEEDS) {
      const puzzle = puzzleFor(seed);
      const hits = puzzle.choices.filter((_, i) => puzzleCorrect(puzzle, i));
      expect(hits).toHaveLength(1);
      expect(new Set(puzzle.choices).size).toBe(puzzle.choices.length);
      expect(puzzle.hint.length).toBeGreaterThan(0);
    }
  });

  it('진짜·가짜 퍼즐은 모든 경우를 따져도 맞는 답이 하나뿐이고, 그 답이 정답이다', () => {
    for (const puzzle of LOGIC_PUZZLES) {
      expect(puzzle.claims).toHaveLength(puzzle.choices.length);
      // real번이 진짜라면 그 쪽지의 말만 참이고 나머지는 모두 거짓이어야 한다.
      const fits = puzzle.choices
        .map((_, real) => real)
        .filter((real) => puzzle.claims.every((claim, who) => claim(real) === (who === real)));
      expect(fits).toEqual([puzzle.answer]);
    }
  });

  it("보기 이름 '나'가 자기를 가리키는 말로 읽히는 문장이 없다", () => {
    for (const puzzle of LOGIC_PUZZLES) {
      // '하나는'처럼 다른 낱말 끝에 붙은 것은 세지 않는다.
      expect(puzzle.prompt).not.toMatch(/(^|[^가-힣])나는\s/);
      expect(puzzle.hint).not.toMatch(/(^|[^가-힣])나는\s/);
    }
  });

  it('진짜·가짜 퍼즐 세 개가 모두 나오고, 게임 상태에 담기는 값에는 함수가 없다', () => {
    const prompts = new Set(drawn(1).map((puzzle) => puzzle.prompt));
    expect(prompts).toEqual(new Set(LOGIC_PUZZLES.map((puzzle) => puzzle.prompt)));
    for (const puzzle of drawn(1)) expect(JSON.parse(JSON.stringify(puzzle))).toEqual(puzzle);
  });

  it('수열 퍼즐의 정답은 차이가 2씩 커지는 규칙의 다음 수다', () => {
    const puzzles = drawn(2);
    expect(puzzles.length).toBeGreaterThan(0);
    for (const puzzle of puzzles) {
      const shown = puzzle.prompt.split(', ?')[0].split(', ').map(Number);
      expect(shown).toHaveLength(4);
      const gaps = [shown[1] - shown[0], shown[2] - shown[1], shown[3] - shown[2]];
      expect(gaps[1] - gaps[0]).toBe(2);
      expect(gaps[2] - gaps[1]).toBe(2);
      expect(numberOf(puzzle.choices[puzzle.answer])).toBe(shown[3] + gaps[2] + 2);
    }
  });

  it('과일 바꾸기 퍼즐의 정답은 문제에 적힌 수로 셈한 값이고 자연수다', () => {
    const puzzles = drawn(3);
    expect(puzzles.length).toBeGreaterThan(0);
    for (const puzzle of puzzles) {
      const found = puzzle.prompt.match(/사과 (\d+)개는 배 (\d+)개와 바꿀 수 있고, 배 1개는 귤 (\d+)개와 바꿀 수 있다/);
      expect(found).not.toBeNull();
      const [apples, pears, orangesPerPear] = found!.slice(1).map(Number);
      // 사과 1개 = 배 (pears / apples)개 = 귤 (pears / apples × orangesPerPear)개
      const truth = (pears * orangesPerPear) / apples;
      expect(Number.isInteger(pears / apples)).toBe(true);
      expect(numberOf(puzzle.choices[puzzle.answer])).toBe(truth);
      for (const choice of puzzle.choices) expect(numberOf(choice)).toBeGreaterThan(0);
    }
  });

  it('수 퍼즐의 보기는 작은 수부터 놓이고, 정답 자리가 한 곳에 몰리지 않는다', () => {
    for (const star of [2, 3] as const) {
      const puzzles = drawn(star);
      for (const puzzle of puzzles) {
        const values = puzzle.choices.map(numberOf);
        expect(values).toEqual([...values].sort((a, b) => a - b));
        expect(values).toHaveLength(4);
      }
      expect(new Set(puzzles.map((puzzle) => puzzle.answer)).size).toBe(4);
    }
  });
});
