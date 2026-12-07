import { describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { act, createGame, tokenCount } from './engine';
import { COURTS, rumorIds } from './daehaengsu';
import type { BotLevel, GameState } from './types';

function bots(levels: BotLevel[]) {
  return levels.map((level, i) => ({ id: `b${i}`, name: `b${i}`, bot: true, level }));
}

function total(g: GameState): number {
  const held = g.players.reduce((a, p) => a + tokenCount(p), 0);
  return held + g.bank.reduce((a, b) => a + b, 0);
}

function play(levels: BotLevel[], seed: number): GameState {
  let g = createGame(bots(levels), seed, undefined, 0, 'daehaengsu');
  const start = total(g);
  let k = 0;
  while (g.phase !== 'over' && k < 4000) {
    const a = botAction(g);
    const r = act(g, g.turn, a);
    if (!r.ok) throw new Error(`${JSON.stringify(a)} → ${r.error}`);
    g = r.state;
    expect(total(g)).toBe(start);
    k += 1;
  }
  expect(g.phase).toBe('over');
  return g;
}

describe('조선 대행수 규칙', () => {
  it('판 준비: 측근 n+2명, 소문 더미, 지방 특산', () => {
    const g = createGame(bots([1, 1, 1]), 7, undefined, 0, 'daehaengsu');
    expect(g.variant).toBe('daehaengsu');
    expect(g.courts?.length).toBe(5);
    expect(g.nobles.length).toBe(0);
    expect(g.rumor).toBeTruthy();
    expect(new Set(g.players.map((p) => p.prov)).size).toBe(3);
    expect(COURTS.length).toBe(12);
    expect(rumorIds().length).toBe(24);
  });

  it('한 번에 3색은 못 가져온다 (2개까지)', () => {
    const g = createGame(bots([1, 1]), 3, undefined, 0, 'daehaengsu');
    const open = [0, 1, 2, 3, 4].filter((c) => g.bank[c] > 0 && !(g.event && g.event.startsWith('sink')));
    const r = act(g, 0, { type: 'take', gems: open.slice(0, 3) as never });
    expect(r.ok).toBe(false);
  });

  it('AI끼리 끝까지 둔다 (토큰 보존, 판이 끝남)', () => {
    for (let s = 1; s <= 6; s += 1) play(s % 2 ? [1, 2] : [2, 3, 1], s * 37 + 5);
  });

  it('거상 AI가 보부상보다 대체로 낫다', () => {
    let win = 0;
    for (let s = 1; s <= 12; s += 1) {
      const g = play(s % 2 ? [3, 1] : [1, 3], s * 53 + 1);
      if (g.winners.some((w) => g.players[w].level === 3)) win += 1;
    }
    expect(win).toBeGreaterThanOrEqual(7);
  });
});
