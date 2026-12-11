import { describe, expect, it } from 'vitest';
import { AI_LEVELS, aiLevelById, parseBestMove, sanitizeAiSeat, shouldBlunder } from './ai';

describe('AI 대전', () => {
  it('난이도는 세 단계이고 이름이 서로 다르다', () => {
    expect(AI_LEVELS).toHaveLength(3);
    expect(new Set(AI_LEVELS.map((l) => l.name)).size).toBe(3);
  });
  it('가장 센 단계는 실력 제한 없이 가장 오래 생각한다', () => {
    const top = AI_LEVELS[2];
    expect(top.options.UCI_LimitStrength).toBe('false');
    expect(top.options['Skill Level']).toBe(20);
    expect(top.blunder).toBe(0);
    expect(top.go).toMatch(/^movetime (\d+)$/);
    expect(Number(top.go.split(' ')[1])).toBeGreaterThanOrEqual(1500);
  });
  it('새내기만 가끔 아무 수나 둔다', () => {
    expect(shouldBlunder(AI_LEVELS[0], 0.1)).toBe(true);
    expect(shouldBlunder(AI_LEVELS[0], 0.9)).toBe(false);
    expect(shouldBlunder(AI_LEVELS[1], 0)).toBe(false);
    expect(shouldBlunder(AI_LEVELS[2], 0)).toBe(false);
  });
  it('엔진 답에서 수를 꺼낸다', () => {
    expect(parseBestMove('bestmove e2e4 ponder e7e5')).toBe('e2e4');
    expect(parseBestMove('bestmove a7a8q')).toBe('a7a8q');
    expect(parseBestMove('bestmove (none)')).toBeNull();
    expect(parseBestMove('info depth 3')).toBeNull();
  });
  it('저장된 AI 자리를 다듬는다', () => {
    expect(sanitizeAiSeat({ level: 'king', color: 'w' })).toEqual({ level: 'king', color: 'w' });
    expect(sanitizeAiSeat({ level: 'king' })).toEqual({ level: 'king', color: 'b' });
    expect(sanitizeAiSeat({ level: 'nope', color: 'w' })).toBeNull();
    expect(sanitizeAiSeat(null)).toBeNull();
    expect(aiLevelById('pawn')?.name).toBe('새내기 폰');
  });
});
