import { scenes, number, galleryStart } from './scenes.js';

export const duration = (stage) => {
  if (scenes[stage].seek) return 120 - (number(stage) - 1) * 3;
  if (stage >= galleryStart) return 220 - ((number(stage) - 1) % 10) * 7;
  return 235 - (stage % 15) * 4 - Math.floor(stage / 15) * 5;
};
// 한 판에 찾는 개수. 숨은 그림 찾기는 사람 5명, 틀린 그림 찾기는 다른 곳 5개.
const seekTargets = 5;
const spotTargets = 5;
export const count = (stage) => (scenes[stage].seek ? seekTargets : spotTargets);

// 힌트를 쓰면 줄어드는 시간(초). 틀린 그림 찾기는 30초, 시간이 짧은 숨은 그림 찾기는 5초.
export const hintCost = (stage) => (scenes[stage].seek ? 5 : 30);

function overlaps(a, b) {
  return Math.hypot((a.x - b.x) / (a.hitX + b.hitX), (a.y - b.y) / (a.hitY + b.hitY)) < 1;
}

function sameSet(a, b) {
  if (a.length !== b.length || !b.length) return false;
  const seen = new Set(b);
  return a.every((i) => seen.has(i));
}

// Pick a well-spaced set. Prefer unseen details, breaking ties with the round seed.
// Send the chosen indices to guests so their own replay history cannot change the board.
function select(stage, seed, previous) {
  const pool = scenes[stage].spots;
  const recent = new Set(previous);
  const order = pool.map((_, i) => i);
  let n = seed >>> 0;
  let best = [];
  let bestFresh = -1;
  let repeat = [];
  const seek = !!scenes[stage].seek;
  const need = count(stage);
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
      if (chosen.length === need) return true;
      while (chosen.length + candidates.length >= need) {
        const i = candidates.shift();
        chosen.push(i);
        if (fill(candidates.filter((j) => !overlaps(pool[i], pool[j])))) return true;
        chosen.pop();
      }
      return false;
    }
    if (!fill([...order])) break;
    const fresh = chosen.filter((i) => !recent.has(i)).length;
    // 틀린 그림 찾기는 후보가 더 있으면 직전 판과 똑같은 5개 조합을 넘긴다.
    if (!seek && sameSet(chosen, previous)) {
      if (!repeat.length) repeat = chosen;
      continue;
    }
    if (fresh > bestFresh) {
      best = chosen;
      bestFresh = fresh;
    }
    if (fresh >= (seek ? 4 : need)) break;
  }
  if (!best.length) best = repeat;
  if (!best.length) throw Error('장면에 정답을 배치할 수 없어요.');
  return best;
}
export function layout(g) {
  return g.indices.map((i) => scenes[g.stage].spots[i]);
}
export function start(stage, mode, players, now, seed, previous = [], lives) {
  return {
    stage,
    mode,
    players,
    seed,
    indices: select(stage, seed, previous),
    begin: now,
    end: now + duration(stage) * 1000,
    lives: lives ? [...lives] : mode === 'duel' ? [3, 3] : [3],
    found: Array(count(stage)).fill(-1),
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
  const cost = hintCost(g.stage) * 1000;
  if (action === 'hint' && g.mode === 'solo' && g.hint === -1 && g.end - now > cost)
    return { ...g, end: g.end - cost, hint: g.found.indexOf(-1) };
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
/** 광고 보상: 이미 쓴 힌트를 한 번 더 쓸 수 있게 한다. */
export function grantExtraHint(g) {
  if (!g || g.mode !== 'solo' || g.done || g.hint < 0) return g;
  return { ...g, hint: -1, extraHint: true };
}
/** 광고 보상: 혼자 하기에서 하트가 떨어졌을 때 하트 하나와 짧은 시간을 돌려 이어 한다. */
export function revive(g, now) {
  if (!g || g.mode !== 'solo' || !gameOver(g) || !g.found.includes(-1)) return g;
  return {
    ...g,
    lives: [1],
    done: false,
    timedOut: false,
    begin: now,
    end: Math.max(g.end, now + 20000),
    revived: true,
  };
}
