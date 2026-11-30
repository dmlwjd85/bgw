import { describe, expect, it } from 'vitest';
import {
  aggregateSuspectCounts,
  canMarkSuspect,
  SUSPECT_CLEAR_TARGET,
  suspectMarkLabel,
  toggleSuspectTarget,
} from './suspect';

describe('낮 의심 표시', () => {
  it('같은 자리를 다시 누르면 해제되고, 다른 자리로 옮긴다', () => {
    expect(toggleSuspectTarget(null, 2)).toBe(2);
    expect(toggleSuspectTarget(2, 2)).toBeNull();
    expect(toggleSuspectTarget(2, 4)).toBe(4);
    expect(toggleSuspectTarget(4, SUSPECT_CLEAR_TARGET)).toBeNull();
  });

  it('표시는 숫자만 세고, 1~3개는 물음표, 많으면 곱으로 쓴다', () => {
    expect(suspectMarkLabel(0)).toBe('');
    expect(suspectMarkLabel(1)).toBe('?');
    expect(suspectMarkLabel(3)).toBe('???');
    expect(suspectMarkLabel(4)).toBe('????');
    expect(suspectMarkLabel(15)).toBe('?'.repeat(14));
  });

  it('살아 있는 사람의 표시만 모은다. 자기 자신과 죽은 자리는 세지 않는다', () => {
    const living = new Set([0, 1, 2, 4]);
    const counts = aggregateSuspectCounts([2, 2, 0, 2, null], living, 5);
    expect(counts).toEqual([1, 0, 2, 0, 0]);
    expect(counts).toHaveLength(5);
  });

  it('낮과 투표에서만 표시할 수 있다', () => {
    expect(canMarkSuspect('day')).toBe(true);
    expect(canMarkSuspect('vote')).toBe(true);
    expect(canMarkSuspect('night')).toBe(false);
    expect(canMarkSuspect('morning')).toBe(false);
    expect(canMarkSuspect('ended')).toBe(false);
  });
});
