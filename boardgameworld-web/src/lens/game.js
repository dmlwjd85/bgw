import { scenes } from './scenes.js';

export const kinds = { spot: '틀린 그림', seek: '숨은 그림' };
export const duration = (stage) => 90 - stage * 3;
export const count = (stage) => 4 + Math.floor(stage / 5);
export function layout(stage, seed) {
  const spots = [...scenes[stage].spots];
  let n = seed >>> 0;
  for (let i = spots.length - 1; i > 0; i--) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    const j = n % (i + 1);
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  return spots;
}
export function start(stage, kind, mode, players, now, seed) {
  return {
    stage,
    kind,
    mode,
    players,
    seed,
    begin: now,
    end: now + duration(stage) * 1000,
    lives: mode === 'duel' ? [3, 3] : [3],
    found: Array(count(stage)).fill(-1),
    done: false,
    hint: -1,
  };
}
export function score(g, i) {
  return g.found.filter((v) => v === i).length;
}
export function winner(g) {
  const diff = score(g, 0) - score(g, 1) || g.lives[0] - g.lives[1];
  if (!g.lives[0]) return 1;
  if (!g.lives[1]) return 0;
  return diff === 0 ? -1 : diff > 0 ? 0 : 1;
}
export function hit(g, x, y) {
  const spots = layout(g.stage, g.seed);
  const r = scenes[g.stage].ratio;
  let nearest = -1,
    min = 6.0;
  for (let i = 0; i < g.found.length; i++) {
    const [, u, v] = spots[i],
      d = Math.hypot(x - u, (y - v) / r);
    if (d < min) {
      min = d;
      nearest = i;
    }
  }
  return nearest;
}
export function play(g, i, action, now) {
  if (g.done || now < g.begin || i < 0 || i >= g.players.length) return g;
  if (now >= g.end) return { ...g, done: true };
  if (action === 'hint' && g.mode === 'solo' && g.hint === -1 && g.end - now > 5000)
    return { ...g, end: g.end - 5000, hint: g.found.indexOf(-1) };
  if (!Number.isInteger(action) || action < -1 || action >= g.found.length) return g;
  if (action >= 0 && g.found[action] !== -1) return g;
  const next = { ...g, found: [...g.found], lives: [...g.lives] };
  if (action === -1) next.lives[g.mode === 'duel' ? i : 0]--;
  else next.found[action] = i;
  next.done = next.lives.includes(0) || !next.found.includes(-1);
  return next;
}
