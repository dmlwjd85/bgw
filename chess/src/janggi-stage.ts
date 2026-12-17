import { colorOf, type Color, type Move, type Position } from './engine';
import { jCheck } from './janggi';

// History can include future moves during replay. A teaching diagram may
// start with just a few pieces, so missing pieces are not captures either.
export function trophies(moves: Move[], ply: number) {
  const piles: Record<Color, string[]> = { w: [], b: [] };
  for (const m of moves.slice(0, ply)) {
    if (m.captured) piles[colorOf(m.piece)].push(m.captured);
  }
  return piles;
}

export type BattleCry = 'check' | 'escape';
export function battleCries(before: Position, after: Position): BattleCry[] {
  const calls: BattleCry[] = [];
  if (jCheck(before) && !jCheck(after, before.turn)) calls.push('escape');
  if (jCheck(after)) calls.push('check');
  return calls;
}
