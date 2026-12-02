import { describe, expect, it } from 'vitest';
import { citizenGuesses, DETECTIVE_KING, guessScoresFromLog, pickDetectiveKings } from './guess';

const living = (n: number) => new Set(Array.from({ length: n }, (_, i) => i));

describe('시민 추리 기록', () => {
  it('살아 있는 시민의 지목이 마피아면 맞고, 아니면 틀린다', () => {
    const roles = ['mafia', 'citizen', 'citizen', 'police', 'doctor'] as const;
    const rows = citizenGuesses([null, 0, 4, 0, 1], [...roles], living(5), 2);
    expect(rows).toEqual([
      { day: 2, seat: 1, target: 0, correct: true },
      { day: 2, seat: 2, target: 4, correct: false },
    ]);
  });

  it('고르지 않았거나 죽은 자리·경찰·의사는 세지 않는다', () => {
    const roles = ['mafia', 'citizen', 'citizen', 'police'] as const;
    const alive = new Set([0, 1, 3]);
    expect(citizenGuesses([null, null, 0, 0], [...roles], alive, 1)).toEqual([]);
  });
});

describe('추리왕', () => {
  it('칭호 글자는 추리왕이다', () => {
    expect(DETECTIVE_KING).toBe('추리왕');
  });

  it('시민 승리에서 맞힌 횟수가 가장 많은 시민이 추리왕이고, 동점이면 모두 받는다', () => {
    const log = [
      { day: 1, seat: 1, target: 0, correct: true },
      { day: 2, seat: 1, target: 0, correct: true },
      { day: 1, seat: 2, target: 0, correct: true },
      { day: 2, seat: 2, target: 3, correct: false },
      { day: 1, seat: 3, target: 4, correct: false },
    ];
    const roles = ['mafia', 'citizen', 'citizen', 'citizen', 'doctor'] as const;
    const scores = guessScoresFromLog(log, [...roles]);
    expect(scores.map((row) => ({ seat: row.seat, total: row.total, n: row.rounds.length }))).toEqual([
      { seat: 1, total: 2, n: 2 },
      { seat: 2, total: 1, n: 2 },
      { seat: 3, total: 0, n: 1 },
    ]);
    expect(pickDetectiveKings('town', scores)).toEqual([1]);

    const tiedLog = [
      { day: 1, seat: 1, target: 0, correct: true },
      { day: 1, seat: 2, target: 0, correct: true },
    ];
    const tied = guessScoresFromLog(tiedLog, [...roles]);
    expect(pickDetectiveKings('town', tied)).toEqual([1, 2]);
  });

  it('0점은 추리왕이 아니고, 마피아가 이겨도 가장 많이 맞힌 시민이 추리왕이다', () => {
    const roles = ['mafia', 'citizen', 'citizen'] as const;
    const zero = guessScoresFromLog([{ day: 1, seat: 1, target: 2, correct: false }], [...roles]);
    expect(pickDetectiveKings('town', zero)).toEqual([]);
    const scored = guessScoresFromLog([{ day: 1, seat: 1, target: 0, correct: true }], [...roles]);
    expect(pickDetectiveKings('mafia', scored)).toEqual([1]);
    expect(pickDetectiveKings(null, scored)).toEqual([]);
  });

  it('죽은 시민도 살아 있을 때 고른 밤만 세어 자격이 있다', () => {
    const roles = ['mafia', 'citizen', 'citizen'] as const;
    const scores = guessScoresFromLog(
      [
        { day: 1, seat: 1, target: 0, correct: true },
        { day: 1, seat: 2, target: 0, correct: true },
        { day: 2, seat: 2, target: 0, correct: true },
      ],
      [...roles],
    );
    expect(scores[0].total).toBe(1);
    expect(scores[0].rounds).toHaveLength(1);
    expect(pickDetectiveKings('town', scores)).toEqual([2]);
  });
});
