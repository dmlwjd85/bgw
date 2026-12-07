import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGame } from '../game/engine';
import { Referee, setTurnHold } from './table';

describe('장면 중엔 AI 차례 멈춤', () => {
  afterEach(() => {
    setTurnHold(() => false);
    vi.useRealTimers();
  });

  it('귀인 장면이 나오는 동안 AI는 두지 않고, 끝나면 이어서 둔다', () => {
    vi.useFakeTimers();
    let held = true;
    setTurnHold(() => held);
    const seats = [0, 1].map((i) => ({ id: `b${i}`, name: `b${i}`, bot: true, level: 1 as const }));
    const ref = new Referee(createGame(seats, 5), () => {}, 1000);
    vi.advanceTimersByTime(8000);
    expect(ref.state.log.length).toBe(0);
    held = false;
    vi.advanceTimersByTime(1500);
    expect(ref.state.log.length).toBeGreaterThan(0);
    ref.stop();
  });
});
