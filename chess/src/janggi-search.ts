import { type Move, type Position, colorOf } from './engine';
import { jApply, jCheck, jLegal, pass, values } from './janggi';
import type { Reading } from './table';

const val = (s: string) => values[s.toLowerCase()] || 0;
function evaluate(p: Position) {
  let total = 0;
  for (let i = 0; i < 90; i++) {
    const t = p.board[i];
    if (!t) continue;
    const kind = t.toLowerCase(),
      us = colorOf(t) === p.turn;
    const row = Math.floor(i / 9),
      height = t === kind ? 9 - row : row,
      center = 4 - Math.abs((i % 9) - 4);
    let bonus = 0;
    if (kind === 'p') bonus = Math.min(8, height) * 11 + center * 3;
    if ('nbrc'.includes(kind)) bonus = center * 6 + (height > 0 ? 15 : 0) + Math.min(height, 5) * 2;
    total += (us ? 1 : -1) * (100 * val(t) + bonus);
  }
  return total;
}
const rank = (m: Move) => (m.captured ? 200 * val(m.captured) - val(m.piece) : 0);
export function jSearch(root: Position, depth: number, budget: number): Reading {
  const until = performance.now() + budget;
  const options = jLegal(root);
  if (!options.length) return { best: pass(root), score: jCheck(root) ? -30000 : 0, depth: 0 };
  let best: Reading = { best: options[0], score: 0, depth: 0 };
  const timeout = {};
  function search(p: Position, d: number, alpha: number, beta: number, ply: number): number {
    if (performance.now() > until) throw timeout;
    const threatened = jCheck(p);
    if (d <= 0 && !threatened) {
      const stand = evaluate(p);
      if (d <= -2 || stand >= beta) return stand;
      alpha = Math.max(alpha, stand);
    }
    const choices = jLegal(p);
    if (!choices.length) return threatened ? ply - 30000 : 0;
    if (d <= -2) return evaluate(p);
    choices.sort((a, b) => rank(b) - rank(a));
    for (const m of choices) {
      if (d <= 0 && !threatened && !m.captured) break;
      const score = -search(jApply(p, m), d - 1, -beta, -alpha, ply + 1);
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return alpha;
  }
  for (let level = 1; level <= depth; level++) {
    const first = best.best;
    options.sort((a, b) => Number(b === first) - Number(a === first) || rank(b) - rank(a));
    let high = -Infinity,
      pick = first;
    try {
      for (const m of options) {
        const score = -search(jApply(root, m), level - 1, -Infinity, -high, 1);
        if (score > high) {
          high = score;
          pick = m;
        }
      }
    } catch (e) {
      if (e !== timeout) throw e;
      break;
    }
    best = { best: pick, score: high, depth: level };
    if (high >= 29990) break;
  }
  return best;
}
