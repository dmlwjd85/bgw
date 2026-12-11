import { describe, expect, it } from 'vitest';
import { addBot, runBots } from './bots';
import { createRoom, REVEAL_STALL_MS, revealStalled, startGame, tick } from './engine';
import type { GameState } from './types';
import { steadyInterval } from '../sync/ticker';

function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** AI만으로 첫 개표 직전까지 돌린다 */
function toReveal(seed: number): { state: GameState; now: number; rng: () => number } {
  const rng = seeded(seed);
  let state: GameState = createRoom('1234');
  for (let i = 0; i < 8; i++) state = addBot(state, rng).state;
  state = startGame(state, rng, 1_000_000).state;
  let now = 1_000_000;
  for (let i = 0; i < 40000 && state.public.phase !== 'reveal'; i++) {
    now += 250;
    state = runBots(tick(state, now, rng), now, rng);
  }
  return { state, now, rng };
}

describe('개표 멈춤', () => {
  it('개표 박자(beatAt)가 사라져도 다음 표를 열고 끝까지 간다', () => {
    let { state, now, rng } = toReveal(11);
    expect(state.public.phase).toBe('reveal');
    state.secret.beatAt = null; // 되살린 방에서 칸이 빠진 경우
    for (let i = 0; i < 400 && state.public.phase === 'reveal'; i++) {
      now += 250;
      state = runBots(tick(state, now, rng), now, rng);
    }
    expect(state.public.phase).not.toBe('reveal');
  });

  it('방장 시계: 개표 중 20초 넘게 변화가 없으면 멈춤으로 본다', () => {
    const { state, now } = toReveal(23);
    expect(revealStalled(state, now, now - 1000)).toBe(false);
    expect(revealStalled(state, now, now - REVEAL_STALL_MS - 1)).toBe(true);
    expect(revealStalled({ ...state, public: { ...state.public, phase: 'day' } }, now, 0)).toBe(false);
  });

  it('진행 시계는 Worker가 없는 곳에서도 돌고 멈출 수 있다', async () => {
    let n = 0;
    const stop = steadyInterval(() => (n += 1), 10);
    await new Promise((r) => setTimeout(r, 80));
    stop();
    const at = n;
    expect(at).toBeGreaterThan(2);
    await new Promise((r) => setTimeout(r, 40));
    expect(n).toBe(at);
  });
});
