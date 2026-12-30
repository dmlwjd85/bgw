import type { RoleId } from './roles';
import type { GuessLogEntry, GuessScorePublic, Winner } from './types';

/** 결과 화면에 쓰는 칭호. 시민 승리이면서 맞힌 횟수가 가장 많은 시민만 받는다. */
export const DETECTIVE_KING = '추리왕';

/**
 * 살아 있는 시민의 의심 지목을 밤에 기록한다.
 * 맞았는지는 게임이 끝날 때까지 공개하지 않는다.
 * 고르지 않은 밤은 기록하지 않는다. 눈을 뜨지 않은 유령(ghosts)은 떠난 뒤에도 계속 센다.
 */
export function citizenGuesses(
  picks: Array<number | null | undefined>,
  roles: Array<RoleId | null | undefined>,
  living: ReadonlySet<number>,
  day: number,
  ghosts: readonly number[] = [],
): GuessLogEntry[] {
  const rows: GuessLogEntry[] = [];
  for (const seat of [...living, ...ghosts]) {
    if (roles[seat] !== 'citizen') continue;
    const target = picks[seat];
    if (target == null || !living.has(target)) continue;
    rows.push({
      day,
      seat,
      target,
      correct: roles[target] === 'mafia',
    });
  }
  return rows.sort((a, b) => a.seat - b.seat);
}

/** 자리마다 밤별 ✓/✗와 합계. 시민만 넣고, 고르지 않은 밤은 칸을 만들지 않는다. */
export function guessScoresFromLog(
  log: GuessLogEntry[],
  roles: Array<RoleId | null | undefined>,
): GuessScorePublic[] {
  const bySeat = new Map<number, GuessScorePublic>();
  roles.forEach((role, seat) => {
    if (role !== 'citizen') return;
    bySeat.set(seat, { seat, rounds: [], total: 0 });
  });
  const sorted = [...log].sort((a, b) => a.day - b.day || a.seat - b.seat);
  for (const row of sorted) {
    let score = bySeat.get(row.seat);
    if (!score) {
      if (roles[row.seat] !== 'citizen') continue;
      score = { seat: row.seat, rounds: [], total: 0 };
      bySeat.set(row.seat, score);
    }
    score.rounds.push({ day: row.day, correct: row.correct });
    if (row.correct) score.total += 1;
  }
  return [...bySeat.values()].sort((a, b) => a.seat - b.seat);
}

/**
 * 시민 편 승리일 때만 추리왕을 고른다.
 * 맞힌 횟수가 같은 시민은 모두 추리왕이다. 0점은 제외한다.
 * 마을을 떠난 시민도 자격이 있다(유령의 눈을 뜨면 그 뒤로는 고를 수 없다).
 */
export function pickDetectiveKings(winner: Winner | null | undefined, scores: GuessScorePublic[]): number[] {
  // 어느 쪽이 이겨도 가장 많이 맞힌 시민이 MVP 추리왕이다.
  if (!winner) return [];
  let max = 0;
  for (const row of scores) max = Math.max(max, row.total);
  if (max <= 0) return [];
  return scores
    .filter((row) => row.total === max)
    .map((row) => row.seat)
    .sort((a, b) => a - b);
}
