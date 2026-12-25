import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addRecord, readRecords } from './records';

describe('내 기록', () => {
  beforeEach(() => {
    const box = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('확장판에서 이긴 판은 본편 기록에 섞이지 않는다', () => {
    addRecord({ seed: 1, won: true, prov: 0, round: 30, rank: 3 });
    addRecord({ seed: 2, won: true, prov: 4, round: 20, rank: 3 }, 'china');
    expect(readRecords()).toMatchObject({ plays: 1, wins: 1, best: 30, byProv: { 0: 1 } });
    expect(readRecords('china')).toMatchObject({ plays: 1, wins: 1, best: 20, byProv: { 4: 1 } });
  });
});
