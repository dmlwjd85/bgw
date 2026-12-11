// 3D 말 모양. 칸 한 칸의 너비가 1인 단위로 만든다. 말은 바닥(y=0)에 서고, 앞(나이트가 보는 쪽)은 -z.
// 몸통(body)·장식(trim)·보석(gem) 세 갈래로 나눠 테마마다 다른 재질을 입힌다.
import {
  BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, OctahedronGeometry,
  Shape, SphereGeometry, TorusGeometry, Vector2,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PieceType } from './engine';

export type ShapeStyle = 'smooth' | 'crystal' | 'armor';

export interface PieceParts {
  body: BufferGeometry;
  trim: BufferGeometry;
  gem: BufferGeometry;
  /** 말 키(칸 단위) */
  height: number;
}

interface Bag {
  body: BufferGeometry[];
  trim: BufferGeometry[];
  gem: BufferGeometry[];
}

function lathe(points: [number, number][], segs: number): BufferGeometry {
  return new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), segs);
}

function at<T extends BufferGeometry>(g: T, x: number, y: number, z: number): T {
  g.translate(x, y, z);
  return g;
}

function ring(r: number, y: number, tube: number, segs: number): BufferGeometry {
  const g = new TorusGeometry(r, tube, 8, segs);
  g.rotateX(Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

/** 모든 말이 공유하는 발판: 둥근 받침과 장식 고리 */
function foot(bag: Bag, segs: number, r = 0.4): void {
  bag.body.push(lathe([[0, 0], [r - 0.02, 0], [r, 0.03], [r, 0.07], [r - 0.04, 0.1], [r - 0.12, 0.14], [r - 0.17, 0.2], [0, 0.2]], segs));
  bag.trim.push(ring(r - 0.01, 0.075, 0.022, segs));
}

function sphere(r: number, segs: number): BufferGeometry {
  return new SphereGeometry(r, segs, Math.max(6, Math.floor(segs / 2)));
}

function pawn(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.34);
  bag.body.push(lathe([[0, 0.2], [0.21, 0.2], [0.16, 0.3], [0.125, 0.42], [0.13, 0.5], [0, 0.5]], segs));
  bag.trim.push(ring(0.17, 0.5, 0.025, segs));
  bag.body.push(lathe([[0, 0.49], [0.2, 0.49], [0.21, 0.53], [0.15, 0.56], [0, 0.56]], segs)); // 칼라
  if (style === 'armor') {
    // 투구: 반구 + 눈 가리개 틈 + 깃
    bag.body.push(at(sphere(0.2, segs), 0, 0.72, 0));
    bag.gem.push(at(new BoxGeometry(0.26, 0.035, 0.1), 0, 0.72, -0.17));
    bag.trim.push(at(new BoxGeometry(0.03, 0.14, 0.34), 0, 0.88, 0));
    bag.gem.push(at(new OctahedronGeometry(0.045), 0, 0.37, -0.15));
  } else {
    bag.body.push(at(sphere(0.2, segs), 0, 0.74, 0));
  }
  return 0.96;
}

function rook(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.38);
  bag.body.push(lathe([[0, 0.2], [0.27, 0.2], [0.24, 0.3], [0.22, 0.62], [0.3, 0.72], [0.31, 0.8], [0.3, 0.84], [0, 0.84]], segs));
  bag.trim.push(ring(0.285, 0.74, 0.022, segs));
  bag.trim.push(ring(0.23, 0.3, 0.02, segs));
  // 성가퀴 6개
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const m = new BoxGeometry(0.17, 0.2, 0.1);
    m.translate(0, 0.94, 0.25);
    m.rotateY(a);
    bag.body.push(m);
  }
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.06), 0, 0.5, -0.215));
  return 1.04;
}

function bishop(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.36);
  bag.body.push(lathe([[0, 0.2], [0.23, 0.2], [0.17, 0.32], [0.12, 0.55], [0.13, 0.7], [0, 0.7]], segs));
  bag.trim.push(ring(0.19, 0.7, 0.024, segs));
  bag.trim.push(ring(0.15, 0.33, 0.02, segs));
  // 주교관: 위가 뾰족한 달걀 모양
  bag.body.push(lathe([[0, 0.7], [0.1, 0.7], [0.21, 0.84], [0.22, 1.0], [0.16, 1.18], [0.07, 1.3], [0, 1.34]], segs));
  bag.trim.push(at(sphere(0.062, segs), 0, 1.38, 0));
  // 비스듬한 틈
  const slit = new BoxGeometry(0.34, 0.035, 0.05);
  slit.rotateZ(Math.PI / 4);
  slit.translate(0, 1.04, -0.15);
  bag.gem.push(slit);
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.05), 0, 0.5, -0.12));
  return 1.44;
}

function crownRing(bag: Bag, style: ShapeStyle, segs: number, y: number, r: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const x = Math.sin(a) * r;
    const z = -Math.cos(a) * r;
    if (style === 'armor' || style === 'crystal') {
      const c = new ConeGeometry(0.055, 0.2, style === 'crystal' ? 4 : 8);
      bag.trim.push(at(c, x, y + 0.1, z));
    } else {
      bag.trim.push(at(sphere(0.052, segs / 2), x, y + 0.03, z));
    }
  }
}

function queen(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.4);
  bag.body.push(lathe([[0, 0.2], [0.29, 0.2], [0.2, 0.34], [0.15, 0.7], [0.17, 0.95], [0.27, 1.1], [0.29, 1.2], [0.2, 1.24], [0, 1.24]], segs));
  bag.trim.push(ring(0.21, 0.32, 0.022, segs));
  bag.trim.push(ring(0.17, 0.95, 0.024, segs));
  bag.trim.push(ring(0.285, 1.2, 0.026, segs));
  crownRing(bag, style, segs, 1.22, 0.255, 8);
  bag.body.push(at(sphere(0.17, segs), 0, 1.3, 0));
  bag.trim.push(at(sphere(0.07, segs), 0, 1.52, 0));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.06), 0, 0.62, -0.15));
  return 1.62;
}

function king(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.42);
  bag.body.push(lathe([[0, 0.2], [0.3, 0.2], [0.21, 0.34], [0.16, 0.72], [0.18, 1.0], [0.29, 1.16], [0.3, 1.26], [0.2, 1.3], [0, 1.3]], segs));
  bag.trim.push(ring(0.22, 0.32, 0.022, segs));
  bag.trim.push(ring(0.18, 1.0, 0.025, segs));
  bag.trim.push(ring(0.295, 1.26, 0.028, segs));
  // 왕관 돔 + 십자가
  bag.body.push(lathe([[0, 1.28], [0.22, 1.28], [0.22, 1.36], [0.14, 1.5], [0, 1.54]], segs));
  bag.trim.push(at(new BoxGeometry(0.08, 0.3, 0.08), 0, 1.7, 0));
  bag.trim.push(at(new BoxGeometry(0.24, 0.08, 0.08), 0, 1.74, 0));
  if (style === 'armor') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bag.trim.push(at(new ConeGeometry(0.05, 0.18, 8), Math.sin(a) * 0.2, 1.4, -Math.cos(a) * 0.2));
    }
    bag.gem.push(at(new OctahedronGeometry(0.07), 0, 0.66, -0.16));
  }
  return 1.86;
}

function knight(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.4);
  bag.body.push(lathe([[0, 0.2], [0.3, 0.2], [0.25, 0.32], [0.2, 0.4], [0, 0.4]], segs));
  bag.trim.push(ring(0.26, 0.31, 0.022, segs));
  // 말 머리 옆모습(앞은 +x)
  const s = new Shape();
  const pts: [number, number][] = [
    [-0.27, 0.34], [-0.3, 0.55], [-0.25, 0.8], [-0.14, 1.0], [-0.08, 1.16], [0.0, 1.06], [0.06, 1.1], [0.1, 0.98],
    [0.26, 0.82], [0.4, 0.66], [0.43, 0.56], [0.37, 0.5], [0.28, 0.52], [0.17, 0.6], [0.1, 0.52], [0.2, 0.4], [0.24, 0.34],
  ];
  s.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) s.lineTo(x, y);
  s.closePath();
  const head = new ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 6 });
  head.translate(0, 0, -0.1);
  head.rotateY(Math.PI / 2); // 앞(+x) → -z
  bag.body.push(head);
  // 갈기 장식과 눈
  const mane = new BoxGeometry(0.05, 0.62, 0.05);
  mane.rotateX(0.28);
  mane.translate(0, 0.74, 0.24);
  bag.trim.push(mane);
  bag.gem.push(at(sphere(0.032, 8), 0.1, 0.84, -0.2));
  bag.gem.push(at(sphere(0.032, 8), -0.1, 0.84, -0.2));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.055), 0, 0.5, -0.19));
  return 1.2;
}

const BUILDERS: Record<PieceType, (bag: Bag, style: ShapeStyle, segs: number) => number> = {
  p: pawn, r: rook, b: bishop, q: queen, k: king, n: knight,
};

function merge(list: BufferGeometry[]): BufferGeometry {
  const flat = list.map((g) => {
    const out = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(out.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') out.deleteAttribute(name);
    return out;
  });
  const merged = mergeGeometries(flat, false);
  if (!merged) throw new Error('말 모양을 합치지 못했습니다');
  return merged;
}

const cache = new Map<string, PieceParts>();

/** 말 종류와 모양 스타일마다 한 번만 만든다. */
export function pieceParts(type: PieceType, style: ShapeStyle): PieceParts {
  const key = `${style}:${type}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const segs = style === 'crystal' ? 10 : 40;
  const bag: Bag = { body: [], trim: [], gem: [] };
  const height = BUILDERS[type](bag, style, segs);
  // 보석 갈래가 비면 아주 작은 점을 하나 넣어 합치기가 되게 한다
  if (!bag.gem.length) bag.gem.push(new CylinderGeometry(0.001, 0.001, 0.001, 3));
  const parts: PieceParts = { body: merge(bag.body), trim: merge(bag.trim), gem: merge(bag.gem), height };
  cache.set(key, parts);
  return parts;
}

export const ALL_TYPES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
