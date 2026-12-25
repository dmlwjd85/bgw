import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { guideDone, guideFaces, guideOn, reloadGuide } from './first-guide';

const box = new Map<string, string>();
beforeEach(() => {
  box.clear();
  vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v) });
  reloadGuide();
});
afterEach(() => vi.unstubAllGlobals());

describe('첫 판 손가락 안내', () => {
  it('해 본 자리는 다시 짚지 않고, 새로 들어와도 기억한다', () => {
    expect(guideOn('book') && guideOn('mark') && guideOn('vote')).toBe(true);
    guideDone('book');
    expect(guideOn('book')).toBe(false);
    reloadGuide();
    expect(guideOn('book')).toBe(false);
    expect(guideOn('mark')).toBe(true);
  });
  it('한 판이라도 끝까지 해 본 사람에게는 나오지 않는다', () => {
    box.set('mafia-case-archive-v1', JSON.stringify({ games: 1, wins: 0, solved: 0, missions: 0, chapters: [], portraits: [], daily: '', recent: [], roles: {} }));
    reloadGuide();
    expect(guideOn('book') || guideOn('mark') || guideOn('vote')).toBe(false);
  });
  it('저장된 값이 깨져 있거나 저장소를 못 써도 멈추지 않는다', () => {
    box.set('mafia-first-guide-v1', '{');
    reloadGuide();
    expect(guideOn('vote')).toBe(true);
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('막힘'); }, setItem: () => { throw new Error('막힘'); } });
    reloadGuide();
    guideDone('vote');
    expect(guideOn('vote')).toBe(false);
  });
  it('한 사람만 가리키지 않고 자리 순서로 셋을 돌아가며 짚는다', () => {
    expect(guideFaces([1, 2, 3, 4, 5, 6])).toEqual([1, 4, 6]);
    expect(guideFaces([1, 2, 3])).toEqual([1, 2, 3]);
    expect(guideFaces([])).toEqual([]);
  });
});
