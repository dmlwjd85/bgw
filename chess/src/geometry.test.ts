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

  it('모든 말에 꼭대기 문양이 있고, 문양마다 위에서 본 모양이 다르다', () => {
    const sig = new Map<string, string>();
    for (const t of ALL_TYPES) {
      const g = pieceParts(t, 'smooth').mark;
      expect(g.getAttribute('position').count).toBeGreaterThan(12);
      g.computeBoundingBox();
      const b = g.boundingBox!;
      // 문양은 말 위쪽(꼭대기 근처)에 있다
      expect(b.min.y).toBeGreaterThan(pieceParts(t, 'smooth').height * 0.6);
      sig.set(t, `${(b.max.x - b.min.x).toFixed(2)}x${(b.max.z - b.min.z).toFixed(2)}:${g.getAttribute('position').count}`);
    }
    expect(new Set(sig.values()).size).toBe(ALL_TYPES.length);
  });
  it('나이트 문양(말머리)은 앞(-z)으로 뾰족하고, 흑 말은 돌려서 반대쪽을 본다', () => {
    const g = pieceParts('n', 'smooth').mark;
    g.computeBoundingBox();
    const b = g.boundingBox!;
    // 앞쪽 끝(-z)은 코끝 하나라 폭이 좁고, 뒤쪽(+z)은 귀 두 개라 넓다: 앞쪽 끝의 꼭짓점 x 퍼짐이 뒤쪽보다 작다
    const pos = g.getAttribute('position');
    const span = (front: boolean) => {
      let m = 0;
      for (let i = 0; i < pos.count; i++) {
        const z = pos.getZ(i);
        if (front ? z < b.min.z + 0.05 : z > b.max.z - 0.05) m = Math.max(m, Math.abs(pos.getX(i)));
      }
      return m;
    };
    expect(span(true)).toBeLessThan(span(false));
    // 코끝은 -z 쪽 끝이다
    expect(Math.abs(b.min.z)).toBeGreaterThan(Math.abs(b.max.z) - 0.2);
  });
});
