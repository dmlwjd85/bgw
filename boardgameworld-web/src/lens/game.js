import { scenes, number, galleryStart } from './scenes.js';

export const duration = (stage) => {
  if (scenes[stage].seek) return 120 - (number(stage) - 1) * 3;
  if (stage >= galleryStart) return 220 - ((number(stage) - 1) % 10) * 7;
  return 235 - (stage % 15) * 4 - Math.floor(stage / 15) * 5;
};
export const count = () => 5;

// Remember the last three rounds per picture, including after a page reload.
export function remember(g, previous = []) {
  if (scenes[g.stage].seek) return g.indices;
  return [...new Set([...g.indices, ...previous])].slice(0, count() * 3);
}

function overlaps(a, b) {
  return Math.hypot((a.x - b.x) / (a.hitX + b.hitX), (a.y - b.y) / (a.hitY + b.hitY)) < 1;
}

// Pick a well-spaced set. Prefer unseen details, breaking ties with the round seed.
// Send the chosen indices to guests so their own replay history cannot change the board.
function select(stage, seed, previous) {
  const pool = scenes[stage].spots;
  const target = count();
  const seek = scenes[stage].seek;
  const recent = new Set(previous);
  // Multiple edits can cover one object. Exclude its whole hit area, not only its index.
  const last = seek ? [] : previous.slice(0, target).map((i) => pool[i]).filter(Boolean);
  const order = pool.map((_, i) => i).filter((i) => !last.some((spot) => overlaps(pool[i], spot)));
  let n = seed >>> 0;
  let best = [];
  let bestFresh = -1;
  for (let round = 0; round < 12; round++) {
    for (let i = order.length - 1; i > 0; i--) {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((n / 4294967296) * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    // Leave one wildcard so that two consecutive rounds do not force the third
    // to be a repeat when a crowd has exactly twice as many portraits as targets.
    const wildcard = seek && recent.size ? order.find((i) => recent.has(i)) : -1;
    const weight = (i) => Number(recent.has(i) && i !== wildcard);
    order.sort((a, b) => weight(a) - weight(b));
    // Backtrack when a wide edit would crowd out several smaller neighbours.
    const chosen = [];
    function fill(candidates) {
      if (chosen.length === target) return true;
      while (chosen.length + candidates.length >= target) {
        const i = candidates.shift();
        chosen.push(i);
        if (fill(candidates.filter((j) => !overlaps(pool[i], pool[j])))) return true;
        chosen.pop();
      }
      return false;
    }
    // Search fresh combinations before letting a recent answer fill a gap.
    if (!seek) {
      // Relax older history only. Nothing here can reintroduce a spot from the last game.
      for (let keep = previous.length; keep >= 0; keep -= target) {
        const blocked = new Set(previous.slice(0, keep));
        if (fill(order.filter((i) => !blocked.has(i)))) return chosen;
      }
      break;
    }
    if (!fill([...order])) break;
    const fresh = chosen.filter((i) => !recent.has(i)).length;
    if (fresh > bestFresh) {
      best = chosen;
      bestFresh = fresh;
    }
    if (fresh >= 4) break;
  }
  if (!best.length) throw Error('장면에 정답을 배치할 수 없어요.');
  return best;
}
export function layout(g) {
  return g.indices.map((i) => scenes[g.stage].spots[i]);
}
export function start(stage, mode, players, now, seed, previous = [], lives) {
  const indices = select(stage, seed, previous);
  return {
    stage,
    mode,
    players,
    seed,
    indices,
    begin: now,
    end: now + duration(stage) * 1000,
    lives: lives ? [...lives] : mode === 'duel' ? [3, 3] : [3],
    found: Array(indices.length).fill(-1),
    done: false,
    timedOut: false,
    lastFound: -1,
    hint: -1,
  };
}
export function gameOver(g) {
  return g.lives.includes(0);
}
export function expire(g, now) {
  if (g.done || now < g.end) return g;
  return { ...g, done: true, timedOut: true, lives: g.lives.map((life) => life - 1) };
}
export function score(g, i) {
  return g.found.filter((v) => v === i).length;
}
export function winner(g) {
  const diff = score(g, 0) - score(g, 1) || g.lives[0] - g.lives[1];
  if (g.lives[0] && !g.lives[1]) return 0;
  if (g.lives[1] && !g.lives[0]) return 1;
  return diff === 0 ? -1 : diff > 0 ? 0 : 1;
}
export function hit(g, x, y) {
  let nearest = -1;
  let distance = Infinity;
  for (const [i, spot] of layout(g).entries()) {
    const d = Math.hypot((x - spot.x) / spot.hitX, (y - spot.y) / spot.hitY);
    if (d <= 1 && d < distance) {
      nearest = i;
      distance = d;
    }
  }
  return nearest;
}
export function play(g, i, action, now) {
  if (g.done || now < g.begin || i < 0 || i >= g.players.length) return g;
  if (now >= g.end) return expire(g, now);
  if (action === 'hint' && g.mode === 'solo' && g.hint === -1 && g.end - now > 5000)
    return { ...g, end: g.end - 5000, hint: g.found.indexOf(-1) };
  if (!Number.isInteger(action) || action < -1 || action >= g.found.length) return g;
  if (action >= 0 && g.found[action] !== -1) return g;
  const next = { ...g, found: [...g.found], lives: [...g.lives] };
  if (action === -1) next.lives[g.mode === 'duel' ? i : 0]--;
  else {
    next.found[action] = i;
    next.lastFound = action;
  }
  next.done = gameOver(next) || !next.found.includes(-1);
  return next;
}
