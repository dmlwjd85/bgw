import { describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { act, createGame, tokenCount } from './engine';
import { COURTS, eventFor, IMMUNE_TO, isBoon, rumor, startRound } from './daehaengsu';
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
    // 예고 없음: 다음 소문을 펼쳐 두지 않는다. 장날 카드는 앉은 도 수(3) + 좋은 일 2장
    expect(g.rumor).toBeNull();
    expect(g.rumorDeck?.length).toBe(5);
    expect(new Set(g.players.map((p) => p.prov)).size).toBe(3);
    // 나쁜 일 카드는 앉은 도와 1대1로 짝이 맞는다
    const bad = g.rumorDeck!.map((id) => rumor(id).kind).filter((k) => !isBoon(k)).sort();
    expect(bad).toEqual(g.players.map((p) => IMMUNE_TO[p.prov!]).sort());
    expect(COURTS.length).toBe(12);
  });

  it('장날 카드는 한 판에 한 번씩, 한 바퀴만, 짝이 되는 도는 면역', () => {
    const g = createGame(bots([1, 1]), 11, undefined, 0, 'daehaengsu');
    g.event = 'sink-2';
    const sinkProv = Number(Object.entries(IMMUNE_TO).find(([, k]) => k === 'sink')![0]);
    g.players[0].prov = sinkProv as never;
    g.players[1].prov = ((sinkProv + 1) % 5) as never;
    expect(eventFor(g, g.players[0], 'sink')).toBeNull();
    expect(eventFor(g, g.players[1], 'sink')).toBe(2);
    // 바퀴가 넘어가면 장날은 끝난다
    const s = g;
    const seen = new Set<string>();
    for (let r = 0; r < 40; r += 1) {
      s.round += 1;
      startRound(s);
      if (s.event) {
        expect(seen.has(s.event)).toBe(false);
        seen.add(s.event);
      }
    }
    expect(s.rumorDeck?.length).toBe(0);
  });

  it('서로 다른 물산 1개만 받아도 된다', () => {
    const g = createGame(bots([1, 1]), 3, undefined, 0, 'daehaengsu');
    g.event = null;
    expect(act(g, 0, { type: 'take', gems: [0] as never }).ok).toBe(true);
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
