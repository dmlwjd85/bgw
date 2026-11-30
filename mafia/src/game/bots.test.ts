import { describe, expect, it } from 'vitest';
import { addBot, botSeats, clearBots, runBots } from './bots';
import { createRoom, joinSeat, setSeatReady, startGame, tick } from './engine';
import type { GameState } from './types';

function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('시험용 AI', () => {
  it('대기실에 AI를 넣고 빼며, 넣으면 바로 준비한다', () => {
    let state: GameState = createRoom('1234');
    for (let i = 0; i < 3; i++) state = addBot(state).state;
    expect(botSeats(state)).toEqual([0, 1, 2]);
    expect(state.public.seats.slice(0, 3).every((s) => s.ready)).toBe(true);
    expect(state.public.seats[0].name).toBe('AI 1');
    state = clearBots(state);
    expect(botSeats(state)).toEqual([]);
  });

  it('사람 한 명과 AI 다섯이 끝까지 게임을 마친다', () => {
    const rng = seeded();
    let state: GameState = createRoom('1234');
    state = joinSeat(state, 0, 'human', '나').state;
    state = setSeatReady(state, 0, true).state;
    for (let i = 0; i < 5; i++) state = addBot(state, rng).state;
    const started = startGame(state, rng, 1_000_000);
    expect(started.error).toBeUndefined();
    state = started.state;
    let now = 1_000_000;
    const seen = new Set<string>();
    for (let i = 0; i < 40000 && state.public.phase !== 'ended'; i++) {
      now += 250;
      state = runBots(tick(state, now, rng), now, rng);
      seen.add(state.public.phase);
    }
    expect(state.public.phase).toBe('ended');
    expect(seen.has('vote')).toBe(true);
    expect((state.public.botTalk ?? []).length).toBeGreaterThan(0);
  });
});
