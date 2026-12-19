import { describe, expect, it } from 'vitest';
import { buildCase, type Deal, draftCase, thiefCount } from './case';
import { verify } from './verify';

const ICONS = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
export function deal(n: number, seed: number, simple = false): Deal {
  const seats = Array.from({ length: n }, (_, i) => i);
  const icons = Array.from({ length: 16 }, (_, i) => ICONS[(i * 7 + seed) % ICONS.length]);
  const seen = new Set<number>();
  for (let i = 0; i < 16; i++) {
    while (seen.has(icons[i])) icons[i] = ICONS[(ICONS.indexOf(icons[i]) + 1) % ICONS.length];
    seen.add(icons[i]);
  }
  return { seed, seats, icons, names: seats.map((i) => '친구' + (i + 1)), simple };
}

describe('사건 생성', () => {
  it('4~15인 모두 자동 검사를 통과하는 사건이 나온다', () => {
    for (let n = 4; n <= 15; n++)
      for (let seed = 1; seed <= 40; seed++) {
        const c = buildCase(deal(n, seed * 977 + n), verify);
        expect(verify(c)).toEqual([]);
        expect(c.thieves.length).toBe(thiefCount(n));
      }
  });
  it('첫 시도의 통과율이 너무 낮지 않다', () => {
    let ok = 0, total = 0;
    const why: Record<string, number> = {};
    for (let n = 4; n <= 15; n++)
      for (let seed = 1; seed <= 30; seed++) {
        total++;
        const c = draftCase(deal(n, seed * 31 + n), seed * 31 + n);
        const bad = c ? verify(c) : ['막힘'];
        if (!bad.length) ok++;
        else why[n + ':' + bad[0].replace(/\(.*/, '')] = (why[n + ':' + bad[0].replace(/\(.*/, '')] ?? 0) + 1;
      }
    console.log(ok, total, why);
    expect(ok / total).toBeGreaterThan(0.3);
  });
});
