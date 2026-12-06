import { describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { act, createGame } from './engine';
import type { BotLevel } from './types';

function duel(a: BotLevel, b: BotLevel, n: number) {
  let wa = 0;
  let wb = 0;
  for (let s = 1; s <= n; s += 1) {
    const A = { id: 'a', name: 'a', bot: true, level: a };
    const B = { id: 'b', name: 'b', bot: true, level: b };
    let g = createGame(s % 2 ? [A, B] : [B, A], s * 101 + 3);
    let k = 0;
    while (g.phase !== 'over' && k < 3000) {
      const r = act(g, g.turn, botAction(g));
      expect(r.ok).toBe(true);
      g = r.state;
      k += 1;
    }
    expect(g.phase).toBe('over');
    for (const w of g.winners) {
      if (g.players[w].id === 'a') wa += 1;
      else wb += 1;
    }
  }
  return wa / (wa + wb);
}

describe('AI 수준 (보부상 < 객주 < 거상)', () => {
  it('객주는 보부상을 대부분 이긴다', () => {
    expect(duel(2, 1, 60)).toBeGreaterThan(0.8);
  });
  it('거상은 객주보다 자주 이긴다', { timeout: 300000 }, () => {
    expect(duel(3, 2, 40)).toBeGreaterThan(0.55);
  });
  it('3·4명 섞여도 막힘 없이 끝난다', { timeout: 300000 }, () => {
    for (let s = 1; s <= 6; s += 1) {
      const seats = ([1, 2, 3, 3] as BotLevel[]).slice(0, 3 + (s % 2)).map((lv, i) => ({ id: `p${i}`, name: `p${i}`, bot: true, level: lv }));
      let g = createGame(seats, s * 7);
      let k = 0;
      while (g.phase !== 'over' && k < 4000) {
        g = act(g, g.turn, botAction(g)).state;
        k += 1;
      }
      expect(g.phase).toBe('over');
    }
  });
});
