import { describe, expect, it } from 'vitest';
import { stampPhase } from './phase-stamp';
import type { GameState } from '../game/types';

const st = (phase: string, day: number, phaseAt?: number) => ({ public: { roomCode: '1234', phase, day, phaseAt } }) as unknown as GameState;

describe('단계가 바뀐 때 찍기', () => {
  it('단계나 날짜가 바뀔 때만 새로 찍는다', () => {
    const memo = { key: '' };
    const s = st('night', 1);
    stampPhase(s, memo, 1000);
    expect(s.public.phaseAt).toBe(1000);
    stampPhase(s, memo, 2000);
    expect(s.public.phaseAt).toBe(1000);
    (s.public as { phase: string }).phase = 'morning';
    stampPhase(s, memo, 3000);
    expect(s.public.phaseAt).toBe(3000);
    (s.public as { day: number }).day = 2;
    stampPhase(s, memo, 4000);
    expect(s.public.phaseAt).toBe(4000);
  });
  it('되살린 방은 저장돼 있던 시각을 그대로 둔다', () => {
    const memo = { key: '' };
    const s = st('day', 2, 500);
    stampPhase(s, memo, 9000);
    expect(s.public.phaseAt).toBe(500);
    (s.public as { phase: string }).phase = 'vote';
    stampPhase(s, memo, 9500);
    expect(s.public.phaseAt).toBe(9500);
  });
});
