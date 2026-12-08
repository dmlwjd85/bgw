import { describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { act, cleanGoal, createGame, finalPoints, points } from './engine';
import type { BotLevel } from './types';

describe('목표 명성 (15·16·21)', () => {
  it('고를 수 없는 값은 15로', () => {
    expect(cleanGoal(21)).toBe(21);
    expect(cleanGoal('16')).toBe(16);
    expect(cleanGoal(99)).toBe(15);
    expect(cleanGoal(undefined)).toBe(15);
  });

  for (const goal of [16, 21]) {
    it(`${goal}점제: 2~4명 AI 판이 끝나고, 누군가 목표에 닿았고 이긴 사람은 최종 점수 1등이다`, () => {
      for (let s = 1; s <= 12; s += 1) {
        const n = 2 + (s % 3);
        const seats = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `p${i}`, bot: true, level: ((i % 2) + 1) as BotLevel }));
        let g = createGame(seats, s * 31, goal);
        expect(g.goal).toBe(goal);
        let k = 0;
        while (g.phase !== 'over' && k < 6000) {
          const r = act(g, g.turn, botAction(g));
          expect(r.ok, r.error).toBe(true);
          g = r.state;
          k += 1;
        }
        expect(g.phase).toBe('over');
        // 목표에 닿아 끝났고, 못 들인 찜(−1점)까지 따진 최종 점수로 1등이 이긴다
        expect(Math.max(...g.players.map((p) => points(p)))).toBeGreaterThanOrEqual(goal);
        const best = Math.max(...g.players.map((p) => finalPoints(g, p)));
        for (const w of g.winners) expect(finalPoints(g, g.players[w])).toBe(best);
      }
    });
  }
});
