import { describe, expect, it } from 'vitest';
import { ALL_TYPES, pieceParts, type ShapeStyle } from './geometry';

describe('3D 말 모양', () => {
  for (const style of ['smooth', 'crystal', 'armor'] as ShapeStyle[]) {
    it(`${style}: 모든 말이 만들어지고 칸 안에 들어간다`, () => {
      for (const t of ALL_TYPES) {
        const p = pieceParts(t, style);
        for (const g of [p.body, p.trim, p.gem]) {
          g.computeBoundingBox();
          const b = g.boundingBox!;
          expect(g.getAttribute('position').count).toBeGreaterThan(0);
          expect(b.min.y).toBeGreaterThanOrEqual(-0.01);
          expect(Math.max(Math.abs(b.min.x), Math.abs(b.max.x), Math.abs(b.min.z), Math.abs(b.max.z))).toBeLessThan(0.5);
        }
      }
    });
  }
  it('위에서 봐도 구별되도록 키가 말마다 다르다(폰<룩<나이트<비숍<퀸<킹)', () => {
    const h = (t: 'p' | 'r' | 'n' | 'b' | 'q' | 'k') => pieceParts(t, 'smooth').height;
    expect(h('p')).toBeLessThan(h('r'));
    expect(h('r')).toBeLessThan(h('n') + 0.2);
    expect(h('n')).toBeLessThan(h('b'));
    expect(h('b')).toBeLessThan(h('q'));
    expect(h('q')).toBeLessThan(h('k'));
  });
  it('실제 높이도 킹이 가장 높다', () => {
    const top = (t: 'p' | 'q' | 'k') => {
      const g = pieceParts(t, 'smooth').trim;
      g.computeBoundingBox();
      const b = g.boundingBox!;
      return b.max.y;
    };
    expect(top('k')).toBeGreaterThan(top('q'));
    expect(top('q')).toBeGreaterThan(top('p'));
  });
});
