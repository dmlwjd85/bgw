import { clamp, kinds } from './simulation.js';

// Follow the fish's spine from the center of mass in both directions.
// Integrate the tangent, keeping segment lengths constant even on a fast turn.
export const sections = 46,
  pivot = 15;
export const joints = new Float32Array((sections + 1) * 4);
export function pose(f) {
  const k = kinds[f.type],
    L = f.length * (1 - 0.08 * f.depth);
  const bend = clamp(f.turn * 0.52, -1.3, 1.3);
  const beat = 0.32 + Math.min(0.52, f.speed * 0.55);
  for (let i = 0; i <= sections; i++) {
    const u = i / sections;
    const flex = Math.min(1, u / k.tail);
    const angle =
      f.a -
      bend * (u - 0.21) +
      beat * (0.075 + 0.92 * flex * flex) * Math.sin(f.phase - 5.7 * u) +
      0.18 * Math.max(0, (u - k.tail) / (1 - k.tail)) * Math.sin(f.phase * 1.28 - 8 * u);
    const j = i * 4;
    joints[j + 2] = Math.cos(angle);
    joints[j + 3] = Math.sin(angle);
  }
  joints[pivot * 4] = f.x;
  joints[pivot * 4 + 1] = f.y;
  for (const dir of [-1, 1]) {
    for (let j = 4 * (pivot + dir); j >= 0 && j < joints.length; j += 4 * dir) {
      const prev = j - 4 * dir;
      joints[j] = joints[prev] - ((joints[j + 2] + joints[prev + 2]) * dir * 0.5 * L) / sections;
      joints[j + 1] = joints[prev + 1] - ((joints[j + 3] + joints[prev + 3]) * dir * 0.5 * L) / sections;
    }
  }
  return L;
}
const bands = 20;
export const stride = 8;
export const vertices = new Float32Array((sections + 1) * (bands + 1) * stride);
export const indices = new Uint16Array(sections * bands * 6);
for (let i = 0, n = 0; i < sections; i++)
  for (let j = 0; j < bands; j++) {
    const p = i * (bands + 1) + j;
    indices.set([p, p + 1, p + bands + 1, p + 1, p + bands + 2, p + bands + 1], n);
    n += 6;
  }

// Elliptic trunk, narrowing peduncle, flexible pectoral and caudal fin surfaces.
// Attributes: world xyz, local uv, surface normal xyz.
export function skin(f) {
  const L = pose(f),
    k = kinds[f.type],
    phase = f.phase;
  let n = 0;
  for (let i = 0; i <= sections; i++) {
    const u = i / sections,
      j = i * 4;
    const dx = joints[j + 2],
      dy = joints[j + 3];
    const t = Math.min(1, u / k.tail);
    const radius = (0.019 + 0.064 * Math.sin(Math.PI * Math.pow(t, 0.65))) * Math.min(1, Math.sqrt(u * 11));
    const tail = Math.max(0, (u - k.tail) / (1 - k.tail));
    const roll = Math.sin(phase - 4 * u) * 0.12 + clamp(f.turn * 0.13, -0.5, 0.5);
    const finBeat = Math.sin(phase * 1.36 - 7 * u);
    for (let l = 0; l <= bands; l++) {
      const v = (l / bands - 0.5) * 0.318;
      const offset = clamp(v / Math.max(radius, 0.001), -1, 1);
      const h = Math.sqrt(1 - offset * offset);
      const fin = Math.max(0, Math.abs(v) - radius);
      const flutter = fin * finBeat * (1 - tail);
      const side = v + Math.sign(v) * flutter * 0.14;
      const z =
        radius * h * (1 - tail) +
        v * roll * 0.42 +
        flutter * 0.48 +
        tail * 0.026 * Math.sin(5 * tail - phase);
      const sweep = fin * (0.13 + 0.16 * finBeat) * (1 - tail);
      vertices[n++] = joints[j] + L * (dy * side - dx * sweep);
      vertices[n++] = joints[j + 1] - L * (dx * side + dy * sweep);
      vertices[n++] = z * L;
      vertices[n++] = (22 + u * 979) / 1024;
      vertices[n++] = (k.y + v * 979) / 1536;
      const normal = offset * 0.75 + roll * 0.29;
      vertices[n++] = dy * normal;
      vertices[n++] = -dx * normal;
      vertices[n++] = h;
    }
  }
}
