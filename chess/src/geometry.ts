// 3D 말 모양. 칸 한 칸의 너비가 1인 단위로 만든다. 말은 바닥(y=0)에 서고, 앞(나이트가 보는 쪽)은 -z.
// 몸통(body)·장식(trim)·보석(gem)·윗면 문양(mark) 네 갈래로 나눠 테마마다 다른 재질을 입힌다.
// 판을 위에서 수직으로 내려다보므로, 말 꼭대기에 종류별 문양을 띄워 종류를 한눈에 알 수 있게 한다.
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
  /** 말 꼭대기에 띄우는 종류별 문양 */
  mark: BufferGeometry;
  /** 말 키(칸 단위) */
  height: number;
}

interface Bag {
  body: BufferGeometry[];
  trim: BufferGeometry[];
  gem: BufferGeometry[];
  mark: BufferGeometry[];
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
  bag.trim.push(ring(r - 0.01, 0.075, 0.024, segs));
  bag.trim.push(ring(r - 0.15, 0.185, 0.014, segs));
}

function sphere(r: number, segs: number): BufferGeometry {
  return new SphereGeometry(r, segs, Math.max(6, Math.floor(segs / 2)));
}

/** 납작한 판을 눕혀(xz 평면) 윗면 문양으로 쓴다. 모양의 +y가 말의 앞(-z)이 된다. */
function plate(shape: Shape, thick: number, y: number): BufferGeometry {
  const g = new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 8 });
  g.rotateX(-Math.PI / 2); // 모양의 +y(코끝) → 말의 앞(-z)
  g.translate(0, y, 0);
  return g;
}

function poly(pts: [number, number][]): Shape {
  const s = new Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) s.lineTo(x, y);
  s.closePath();
  return s;
}

// ---------- 폰 ----------
function pawn(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.34);
  bag.body.push(lathe([[0, 0.2], [0.21, 0.2], [0.16, 0.3], [0.125, 0.42], [0.13, 0.5], [0, 0.5]], segs));
  bag.trim.push(ring(0.17, 0.5, 0.025, segs));
  bag.body.push(lathe([[0, 0.49], [0.2, 0.49], [0.21, 0.53], [0.15, 0.56], [0, 0.56]], segs)); // 칼라
  if (style === 'armor') {
    // 투구: 반구 + 눈 가리개 틈 + 깃
    bag.body.push(at(sphere(0.2, segs), 0, 0.72, 0));
    bag.gem.push(at(new BoxGeometry(0.26, 0.035, 0.1), 0, 0.72, -0.17));
    bag.trim.push(at(new BoxGeometry(0.03, 0.12, 0.3), 0, 0.9, 0.03));
    bag.gem.push(at(new OctahedronGeometry(0.045), 0, 0.37, -0.15));
  } else {
    bag.body.push(at(sphere(0.2, segs), 0, 0.74, 0));
  }
  // 꼭대기 구슬과 그 둘레 고리: 위에서 보면 작은 동그라미 하나
  const top = style === 'armor' ? 0.95 : 0.93;
  bag.trim.push(ring(0.1, top - 0.045, 0.014, segs));
  bag.mark.push(at(sphere(0.072, segs), 0, top + 0.02, 0));
  return top + 0.1;
}

// ---------- 룩 ----------
function rook(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.38);
  bag.body.push(lathe([[0, 0.2], [0.27, 0.2], [0.24, 0.3], [0.225, 0.62], [0.3, 0.72], [0.32, 0.8], [0.33, 0.84], [0, 0.84]], segs));
  bag.trim.push(ring(0.29, 0.74, 0.022, segs));
  bag.trim.push(ring(0.235, 0.3, 0.02, segs));
  // 성곽: 네모난 탑 머리와 네 귀퉁이 성가퀴
  const top = 0.84;
  bag.body.push(at(new BoxGeometry(0.66, 0.08, 0.66), 0, top + 0.04, 0));
  bag.trim.push(at(new BoxGeometry(0.68, 0.022, 0.68), 0, top + 0.015, 0));
  const m = 0.22;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (0.33 - m / 2);
    const z = sz * (0.33 - m / 2);
    bag.body.push(at(new BoxGeometry(m, 0.17, m), x, top + 0.08 + 0.085, z));
    bag.trim.push(at(new BoxGeometry(m + 0.012, 0.026, m + 0.012), x, top + 0.25 + 0.013, z));
  }
  // 윗면 문양: 네 귀퉁이 성가퀴 위에 얹은 네모 표식과 가운데 둥근 표식(위에서 본 성곽)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (0.33 - m / 2);
    const z = sz * (0.33 - m / 2);
    bag.mark.push(at(new BoxGeometry(m * 0.62, 0.03, m * 0.62), x, top + 0.276 + 0.015, z));
  }
  bag.body.push(at(new CylinderGeometry(0.13, 0.13, 0.03, segs), 0, top + 0.095, 0));
  bag.mark.push(at(new CylinderGeometry(0.085, 0.085, 0.035, segs), 0, top + 0.125, 0));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.06), 0, 0.5, -0.215));
  return top + 0.28;
}

// ---------- 비숍 ----------
function bishop(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.36);
  bag.body.push(lathe([[0, 0.2], [0.23, 0.2], [0.17, 0.32], [0.12, 0.55], [0.13, 0.7], [0, 0.7]], segs));
  bag.trim.push(ring(0.19, 0.7, 0.024, segs));
  bag.trim.push(ring(0.15, 0.33, 0.02, segs));
  // 주교관: 위가 뾰족한 달걀 모양
  bag.body.push(lathe([[0, 0.7], [0.1, 0.7], [0.21, 0.84], [0.225, 1.0], [0.17, 1.18], [0.08, 1.3], [0, 1.34]], segs));
  bag.trim.push(at(sphere(0.062, segs), 0, 1.38, 0));
  // 옆면의 비스듬한 틈
  const slit = new BoxGeometry(0.34, 0.035, 0.05);
  slit.rotateZ(Math.PI / 4);
  slit.translate(0, 1.04, -0.16);
  bag.gem.push(slit);
  // 윗면 문양: 주교관 꼭대기를 비스듬히 가로지르는 굵은 사선 띠
  // 꼭대기 구슬을 사이에 두고 양쪽으로 이어지는 굵은 사선
  for (const side of [-1, 1]) {
    const band = new BoxGeometry(0.13, 0.05, 0.24);
    band.translate(0, 0, side * 0.21);
    band.rotateY(Math.PI / 4);
    band.translate(0, 1.27, 0);
    bag.mark.push(band);
  }
  bag.mark.push(at(sphere(0.075, segs), 0, 1.4, 0));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.05), 0, 0.5, -0.12));
  return 1.45;
}

// ---------- 퀸 ----------
function queen(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.4);
  bag.body.push(lathe([[0, 0.2], [0.29, 0.2], [0.2, 0.34], [0.15, 0.7], [0.17, 0.95], [0.28, 1.1], [0.31, 1.2], [0.22, 1.24], [0, 1.24]], segs));
  bag.trim.push(ring(0.21, 0.32, 0.022, segs));
  bag.trim.push(ring(0.17, 0.95, 0.024, segs));
  bag.trim.push(ring(0.305, 1.2, 0.026, segs));
  // 왕관 톱니 8개: 바깥으로 크게 벌어져 위에서 보면 별 모양
  const count = 8;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const spike = new ConeGeometry(0.062, 0.26, style === 'crystal' ? 4 : 8);
    spike.rotateX(-0.42); // 바깥으로 살짝 기울임
    spike.rotateY(a);
    const r = 0.3;
    bag.trim.push(at(spike, Math.sin(a) * r, 1.36, -Math.cos(a) * r));
    bag.mark.push(at(sphere(0.062, Math.max(8, segs / 3)), Math.sin(a) * (r + 0.055), 1.5, -Math.cos(a) * (r + 0.055)));
  }
  bag.body.push(at(sphere(0.16, segs), 0, 1.3, 0));
  // 윗면 문양: 가운데 보석과 톱니 끝 구슬이 만드는 왕관 별
  bag.mark.push(at(sphere(0.085, segs), 0, 1.47, 0));
  bag.trim.push(ring(0.12, 1.43, 0.016, segs));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.06), 0, 0.62, -0.15));
  return 1.62;
}

// ---------- 킹 ----------
function king(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.42);
  bag.body.push(lathe([[0, 0.2], [0.3, 0.2], [0.21, 0.34], [0.16, 0.72], [0.18, 1.0], [0.29, 1.16], [0.31, 1.26], [0.21, 1.3], [0, 1.3]], segs));
  bag.trim.push(ring(0.22, 0.32, 0.022, segs));
  bag.trim.push(ring(0.18, 1.0, 0.025, segs));
  bag.trim.push(ring(0.305, 1.26, 0.028, segs));
  // 왕관 돔
  bag.body.push(lathe([[0, 1.28], [0.23, 1.28], [0.235, 1.36], [0.17, 1.5], [0.1, 1.55], [0, 1.56]], segs));
  if (style === 'armor') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bag.trim.push(at(new ConeGeometry(0.05, 0.18, 8), Math.sin(a) * 0.2, 1.4, -Math.cos(a) * 0.2));
    }
    bag.gem.push(at(new OctahedronGeometry(0.07), 0, 0.66, -0.16));
  }
  // 옆에서 보이는 십자가(세로로 선 십자)
  bag.trim.push(at(new BoxGeometry(0.075, 0.3, 0.075), 0, 1.7, 0));
  bag.trim.push(at(new BoxGeometry(0.24, 0.075, 0.075), 0, 1.73, 0));
  // 윗면 문양: 위에서 바로 보이는 큰 십자(눕힌 십자). 십자가 꼭대기 위에 평평하게 얹는다.
  const cy = 1.85;
  bag.mark.push(at(new BoxGeometry(0.12, 0.06, 0.5), 0, cy, 0));
  bag.mark.push(at(new BoxGeometry(0.4, 0.06, 0.12), 0, cy, -0.07));
  return 1.9;
}

// ---------- 나이트 ----------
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
  const head = new ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 6 });
  head.translate(0, 0, -0.11);
  head.rotateY(Math.PI / 2); // 앞(+x) → -z
  bag.body.push(head);
  // 갈기 장식과 눈
  const mane = new BoxGeometry(0.05, 0.62, 0.05);
  mane.rotateX(0.28);
  mane.translate(0, 0.74, 0.24);
  bag.trim.push(mane);
  bag.gem.push(at(sphere(0.032, 8), 0.11, 0.84, -0.2));
  bag.gem.push(at(sphere(0.032, 8), -0.11, 0.84, -0.2));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.055), 0, 0.5, -0.19));
  // 윗면 문양: 위에서 본 말머리 실루엣(앞은 -z, 귀 두 개가 뒤쪽). 머리 꼭대기 능선 위에 얹는다.
  const horse = poly([
    [0, 0.4], [0.075, 0.33], [0.11, 0.2], [0.12, 0.05], [0.1, -0.1], [0.15, -0.2], [0.13, -0.34], [0.07, -0.3],
    [0.045, -0.22], [0, -0.25], [-0.045, -0.22], [-0.07, -0.3], [-0.13, -0.34], [-0.15, -0.2], [-0.1, -0.1],
    [-0.12, 0.05], [-0.11, 0.2], [-0.075, 0.33],
  ]);
  bag.mark.push(plate(horse, 0.05, 1.1));
  return 1.22;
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
  const bag: Bag = { body: [], trim: [], gem: [], mark: [] };
  const height = BUILDERS[type](bag, style, segs);
  // 보석 갈래가 비면 아주 작은 점을 하나 넣어 합치기가 되게 한다
  if (!bag.gem.length) bag.gem.push(new CylinderGeometry(0.001, 0.001, 0.001, 3));
  if (!bag.mark.length) bag.mark.push(new CylinderGeometry(0.001, 0.001, 0.001, 3));
  const parts: PieceParts = { body: merge(bag.body), trim: merge(bag.trim), gem: merge(bag.gem), mark: merge(bag.mark), height };
  cache.set(key, parts);
  return parts;
}

export const ALL_TYPES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
