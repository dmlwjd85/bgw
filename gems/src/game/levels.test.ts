import { describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { act, createGame } from './engine';
import type { BotLevel } from './types';

function duelWins(a: BotLevel, b: BotLevel, from: number, to: number): [number, number] {
  let wa = 0;
  let wb = 0;
  for (let s = from; s <= to; s += 1) {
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
  return [wa, wb];
}

function duel(a: BotLevel, b: BotLevel, n: number) {
  const [wa, wb] = duelWins(a, b, 1, n);
  return wa / (wa + wb);
}

// 거상 판은 무거워서 10판씩 나눠 돌린다 (한 테스트가 오래 붙잡으면 CI 일꾼이 끊김)
const tycoon = [0, 0];

describe('AI 수준 (보부상 < 객주 < 거상)', () => {
  it('객주는 보부상을 대부분 이긴다', () => {
    expect(duel(2, 1, 60)).toBeGreaterThan(0.8);
  });
  // 거상 대결은 CPU를 오래 쓴다: 깃허브(CI)에선 건너뛰고 작업 환경에서만 돌린다
  const heavy = !!process.env.CI;
  for (const from of [1, 11, 21, 31]) {
    it.skipIf(heavy)(`거상 대 객주 ${from}~${from + 9}판`, { timeout: 120000 }, () => {
      const [wa, wb] = duelWins(3, 2, from, from + 9);
      tycoon[0] += wa;
      tycoon[1] += wb;
    });
  }
  it.skipIf(heavy)('거상은 객주보다 자주 이긴다', () => {
    expect(tycoon[0] / (tycoon[0] + tycoon[1])).toBeGreaterThan(0.55);
  });
  it.each([1, 2, 3, 4, 5, 6])('3·4명 섞여도 막힘 없이 끝난다 (%i)', { timeout: 120000 }, (s) => {
    {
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
