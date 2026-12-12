// 3D 말 모양. 칸 한 칸의 너비가 1인 단위로 만든다. 말은 바닥(y=0)에 서고, 앞(나이트가 보는 쪽)은 -z.
// 몸통(body)·장식(trim)·보석(gem)·윗면 문양(mark) 네 갈래로 나눠 테마마다 다른 재질을 입힌다.
// 판을 위에서 수직으로 내려다보므로, 말 꼭대기에 종류별 문양을 띄워 종류를 한눈에 알 수 있게 한다.
import {
  BufferAttribute, BufferGeometry, CapsuleGeometry, EdgesGeometry, IcosahedronGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry,
  OctahedronGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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

/**
 * 수정(crystal) 말은 보석처럼 깎는다: 팔각 기둥, 모서리마다 한 번 깎은 면(챔퍼), 공 대신 이십면체 보석.
 * 나머지는 모서리를 둥글린다.
 */
let soft = true;

/**
 * 꺾인 선의 모서리를 깎아 부드럽게(차이킨 방식). 양 끝점은 그대로 둔다.
 * 돌림판(lathe)의 옆모습이 꺾이는 곳마다 생기던 딱딱한 띠 그림자를 없앤다.
 */
export function smoothLine(points: [number, number][], iters = 2): [number, number][] {
  let pts = points;
  for (let k = 0; k < iters; k++) {
    const out: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      if (i > 0) out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25]);
      if (i < pts.length - 2) out.push([ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
}

/** 닫힌 모양의 모서리를 깎아 부드럽게(차이킨 방식) */
export function smoothLoop(points: [number, number][], iters = 2): [number, number][] {
  let pts = points;
  for (let k = 0; k < iters; k++) {
    const out: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    pts = out;
  }
  return pts;
}

function lathe(points: [number, number][], segs: number): BufferGeometry {
  const pts = soft ? smoothLine(points, 1) : points;
  return new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), segs);
}

/** 모서리가 둥근 상자 */
function box(w: number, h: number, d: number, round = 0.3): BufferGeometry {
  if (!soft) return new RoundedBoxGeometry(w, h, d, 1, Math.min(w, h, d) * 0.24); // 모서리를 한 번 깎은 면
  return new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * round);
}

/** 위아래로 선 둥근 막대(양 끝이 반구) */
function capsule(r: number, len: number, segs: number): BufferGeometry {
  if (!soft) return box(r * 2, len, r * 2);
  return new CapsuleGeometry(r, Math.max(0.001, len - r * 2), 6, Math.max(8, Math.round(segs / 2)));
}

function at<T extends BufferGeometry>(g: T, x: number, y: number, z: number): T {
  g.translate(x, y, z);
  return g;
}

function ring(r: number, y: number, tube: number, segs: number): BufferGeometry {
  const g = new TorusGeometry(r, tube, soft ? 12 : 4, segs); // 수정: 단면이 마름모인 각진 띠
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
  if (!soft) {
    // 수정: 위가 평평한 팔각 보석(테이블·크라운·거들·파빌리온)
    if (r < 0.05) return new IcosahedronGeometry(r, 0);
    return new LatheGeometry(
      [[0, -r], [r * 0.62, -r * 0.62], [r, -r * 0.08], [r, r * 0.12], [r * 0.66, r * 0.62], [r * 0.42, r * 0.74], [0, r * 0.74]].map(([x, y]) => new Vector2(x, y)),
      8,
    );
  }
  return new SphereGeometry(r, segs, Math.max(6, Math.floor(segs / 2)));
}

/** 납작한 판을 눕혀(xz 평면) 윗면 문양으로 쓴다. 모양의 +y가 말의 앞(-z)이 된다. */
function plate(shape: Shape, thick: number, y: number): BufferGeometry {
  const bevel = Math.min(thick * 0.45, 0.02);
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.002, thick - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: soft ? 4 : 1, curveSegments: soft ? 10 : 2,
  });
  g.rotateX(-Math.PI / 2); // 모양의 +y(코끝) → 말의 앞(-z)
  g.translate(0, y, 0);
  return g;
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
    bag.gem.push(at(box(0.26, 0.035, 0.1), 0, 0.72, -0.17));
    bag.trim.push(at(box(0.03, 0.12, 0.3), 0, 0.9, 0.03));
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
/** 고리 조각(성가퀴 한 칸)을 위에서 본 모양 */
function sector(rIn: number, rOut: number, a0: number, a1: number): Shape {
  const sh = new Shape();
  sh.absarc(0, 0, rOut, a0, a1, false);
  sh.absarc(0, 0, rIn, a1, a0, true);
  sh.closePath();
  return sh;
}

function rook(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.38);
  // 몸통에서 탑 머리까지 한 번에 돌려 깎는다: 위로 갈수록 벌어지는 둥근 탑
  bag.body.push(lathe([[0, 0.2], [0.27, 0.2], [0.24, 0.3], [0.225, 0.6], [0.29, 0.7], [0.325, 0.78], [0.33, 0.86], [0.31, 0.9], [0.2, 0.92], [0, 0.92]], segs));
  bag.trim.push(ring(0.29, 0.72, 0.022, segs));
  bag.trim.push(ring(0.235, 0.3, 0.02, segs));
  bag.trim.push(ring(0.325, 0.86, 0.02, segs));
  const top = 0.9;
  // 성가퀴 4칸: 둥근 고리를 넷으로 나눈 조각. 모서리를 둥글려 부드럽게, 위에서 보면 성곽 고리
  const n = 4;
  const gap = 0.42; // 칸 사이 틈(라디안)
  const bevel = 0.03;
  for (let k = 0; k < n; k++) {
    const mid = Math.PI / 4 + (k * Math.PI * 2) / n;
    const half = Math.PI / n - gap / 2;
    const sh = sector(0.17 + bevel, 0.325 - bevel, mid - half, mid + half);
    const g = new ExtrudeGeometry(sh, {
      depth: 0.18 - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: soft ? 4 : 1, curveSegments: soft ? 12 : 2,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, top + bevel, 0);
    bag.body.push(g);
    // 윗면 문양: 성가퀴마다 얹은 금빛 덮개
    bag.mark.push(plate(sector(0.2, 0.295, mid - half + 0.06, mid + half - 0.06), 0.035, top + 0.18 + 0.004));
  }
  // 가운데: 탑 안쪽 바닥과 금빛 둥근 단추
  bag.body.push(lathe([[0, top], [0.19, top], [0.19, top + 0.05], [0, top + 0.05]], segs));
  bag.mark.push(lathe([[0, top + 0.05], [0.085, top + 0.05], [0.095, top + 0.075], [0.075, top + 0.1], [0, top + 0.108]], segs));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.06), 0, 0.5, -0.215));
  return top + 0.22;
}

// ---------- 비숍 ----------
function bishop(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.36);
  bag.body.push(lathe([[0, 0.2], [0.23, 0.2], [0.17, 0.32], [0.12, 0.55], [0.13, 0.7], [0, 0.7]], segs));
  bag.trim.push(ring(0.19, 0.7, 0.024, segs));
  bag.trim.push(ring(0.15, 0.33, 0.02, segs));
  // 주교관: 위가 뾰족한 달걀 모양
  const mitre: [number, number][] = [[0, 0.7], [0.1, 0.7], [0.21, 0.84], [0.225, 1.0], [0.17, 1.18], [0.08, 1.3], [0, 1.34]];
  bag.body.push(lathe(mitre, segs));
  // 윗면 문양: 주교관을 비스듬히 넘어가는 금빛 띠. 주교관 표면을 따라 휘어, 위에서 보면 사선 한 줄
  const prof = soft ? smoothLine(mitre, 1) : mitre;
  const up = prof.filter(([r, y]) => y >= 0.96 && r > 0.01);
  const d = new Vector3(Math.SQRT1_2, 0, Math.SQRT1_2); // 45도
  const lift = 0.018;
  const side = (sgn: number) => up.map(([r, y]) => new Vector3(d.x * (r + lift) * sgn, y + lift * 0.6, d.z * (r + lift) * sgn));
  const path = [...side(1), new Vector3(0, 1.34 + lift, 0), ...side(-1).reverse()];
  const curve = new CatmullRomCurve3(path);
  const tubeR = 0.032;
  bag.mark.push(new TubeGeometry(curve, soft ? 64 : 16, tubeR, soft ? 12 : 4, false));
  bag.mark.push(at(sphere(tubeR, 12), path[0].x, path[0].y, path[0].z));
  bag.mark.push(at(sphere(tubeR, 12), path[path.length - 1].x, path[path.length - 1].y, path[path.length - 1].z));
  bag.mark.push(at(sphere(0.07, segs), 0, 1.39, 0));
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
    // 왕관 톱니: 수정은 각진 뿔, 나머지는 끝이 둥근 꽃잎 모양
    const spike = soft
      ? lathe([[0, -0.13], [0.062, -0.13], [0.058, -0.06], [0.042, 0.03], [0.022, 0.1], [0, 0.13]], 16)
      : new ConeGeometry(0.062, 0.26, 4);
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
  // 십자가: 세로 기둥에 가로팔을 앞뒤·좌우로 달아, 옆에서 보면 십자가이고 위에서 보면 큰 십자(+)
  const cy = 1.78;
  const stem = capsule(0.055, 0.44, segs);
  stem.translate(0, 1.5 + 0.22, 0);
  bag.mark.push(stem);
  for (const rot of [0, Math.PI / 2]) {
    const arm = capsule(0.05, 0.42, segs);
    arm.rotateZ(Math.PI / 2);
    arm.rotateY(rot);
    arm.translate(0, cy, 0);
    bag.mark.push(arm);
  }
  bag.mark.push(at(sphere(0.07, segs), 0, cy, 0));
  bag.trim.push(ring(0.085, 1.56, 0.02, segs));
  return 1.96;
}

// ---------- 나이트 ----------
function knight(bag: Bag, style: ShapeStyle, segs: number): number {
  foot(bag, segs, 0.4);
  bag.body.push(lathe([[0, 0.2], [0.3, 0.2], [0.25, 0.32], [0.2, 0.4], [0, 0.4]], segs));
  bag.trim.push(ring(0.26, 0.31, 0.022, segs));
  // 말 머리 옆모습(앞은 +x). 윤곽을 둥글리고, 두툼하게 뽑은 뒤 주둥이 쪽을 좁혀 조각처럼 만든다
  const raw: [number, number][] = [
    [-0.27, 0.34], [-0.3, 0.55], [-0.25, 0.8], [-0.14, 1.0], [-0.08, 1.16], [0.0, 1.06], [0.06, 1.1], [0.1, 0.98],
    [0.26, 0.82], [0.4, 0.66], [0.43, 0.56], [0.37, 0.5], [0.28, 0.52], [0.17, 0.6], [0.1, 0.52], [0.2, 0.4], [0.24, 0.34],
  ];
  const outline = soft ? smoothLoop(raw, 2) : raw;
  const s = new Shape();
  s.moveTo(outline[0][0], outline[0][1]);
  for (const [x, y] of outline.slice(1)) s.lineTo(x, y);
  s.closePath();
  const depth = soft ? 0.12 : 0.14;
  const bev = soft ? 0.085 : 0.08;
  // 수정: 옆면을 한 번 깎아(챔퍼) 보석처럼 빛이 꺾이게
  let head: BufferGeometry = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: soft ? 0.045 : 0.06, bevelSegments: soft ? 8 : 1, curveSegments: 6 });
  head.translate(0, 0, -depth / 2);
  if (soft) {
    // 넓은 옆면을 잘게 나눠야 좁히기가 매끈하게 먹는다(큰 삼각형 그대로면 줄무늬처럼 꺾여 보인다)
    head = new TessellateModifier(0.05, 6).modify(head);
    // 주둥이·머리 위쪽은 좁게, 목은 두툼하게: 옆으로 납작한 판 느낌을 없앤다
    const pos = head.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const muzzle = Math.min(1, Math.max(0, (x - 0.05) / 0.38));
      const crown = Math.min(1, Math.max(0, (y - 0.85) / 0.3));
      pos.setZ(i, pos.getZ(i) * (1 - 0.32 * muzzle - 0.22 * crown));
    }
  }
  // 둥글린 면은 매끈하게, 귀·턱처럼 꺾인 곳만 날을 남겨 빛이 부드럽게 흐르게 한다
  let sculpt = head;
  if (soft) {
    // 모서리를 모두 둥글렸으니 면 방향을 이웃과 고르게 섞어 매끈하게 한다(잘게 나눈 면이 줄무늬로 비치지 않게)
    head.deleteAttribute('uv');
    head.deleteAttribute('normal');
    sculpt = mergeVertices(head, 1e-5);
    sculpt.computeVertexNormals();
    // 대리석 무늬·요철 그림이 앉을 자리(옆에서 비춘 평면 좌표)
    const pos = sculpt.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) + 0.5;
      uv[i * 2 + 1] = pos.getY(i);
    }
    sculpt.setAttribute('uv', new BufferAttribute(uv, 2));
  }
  sculpt.rotateY(Math.PI / 2); // 앞(+x) → -z
  bag.body.push(sculpt);
  // 갈기: 목덜미를 따라 휘는 금빛 줄기
  const tube = (pts: [number, number][], r: number) =>
    new TubeGeometry(new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(0, y, -x))), soft ? 40 : 10, r, soft ? 10 : 4, false);
  const ball = (p: [number, number], r: number) => at(sphere(r, 12), 0, p[1], -p[0]);
  const mane: [number, number][] = [[-0.32, 0.44], [-0.35, 0.6], [-0.305, 0.8], [-0.205, 0.99], [-0.13, 1.17]];
  bag.trim.push(tube(mane, 0.034), ball(mane[0], 0.034));
  // 윗면 문양: 정수리에서 콧등까지 이어지는 금빛 굴레 줄. 위에서 보면 머리를 앞뒤로 가르는 한 줄이라 다른 말과 바로 구별된다
  const bridle: [number, number][] = [[-0.13, 1.17], [-0.03, 1.13], [0.06, 1.13], [0.13, 1.03], [0.22, 0.92], [0.31, 0.82]];
  bag.mark.push(tube(bridle, 0.036), ball(bridle[0], 0.05), ball(bridle[bridle.length - 1], 0.04));
  bag.gem.push(at(sphere(0.028, 12), 0.085, 0.86, -0.19));
  bag.gem.push(at(sphere(0.028, 12), -0.085, 0.86, -0.19));
  if (style === 'armor') bag.gem.push(at(new OctahedronGeometry(0.055), 0, 0.5, -0.19));
  return 1.24;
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
  // 같은 자리·같은 방향의 꼭짓점을 하나로 묶어 그래픽 메모리와 계산을 줄인다(모양은 그대로)
  return mergeVertices(merged, 1e-4);
}

const cache = new Map<string, PieceParts>();

/** 말 종류와 모양 스타일마다 한 번만 만든다. */
export function pieceParts(type: PieceType, style: ShapeStyle): PieceParts {
  const key = `${style}:${type}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const segs = style === 'crystal' ? 8 : 40; // 수정은 팔각: 면이 반듯하게 맞물린다
  const bag: Bag = { body: [], trim: [], gem: [], mark: [] };
  soft = style !== 'crystal';
  const height = BUILDERS[type](bag, style, segs);
  // 보석 갈래가 비면 아주 작은 점을 하나 넣어 합치기가 되게 한다
  if (!bag.gem.length) bag.gem.push(new CylinderGeometry(0.001, 0.001, 0.001, 3));
  if (!bag.mark.length) bag.mark.push(new CylinderGeometry(0.001, 0.001, 0.001, 3));
  const parts: PieceParts = { body: merge(bag.body), trim: merge(bag.trim), gem: merge(bag.gem), mark: merge(bag.mark), height };
  cache.set(key, parts);
  return parts;
}

export const ALL_TYPES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];

const edgeCache = new Map<string, BufferGeometry>();

/** 수정 말의 깎은 모서리 선(빛나는 테두리로 그린다). 면이 꺾이는 곳만 고른다. */
export function pieceEdges(type: PieceType, style: ShapeStyle): BufferGeometry {
  const key = `${style}:${type}`;
  const hit = edgeCache.get(key);
  if (hit) return hit;
  const parts = pieceParts(type, style);
  const g = new EdgesGeometry(parts.body, 24);
  edgeCache.set(key, g);
  return g;
}
