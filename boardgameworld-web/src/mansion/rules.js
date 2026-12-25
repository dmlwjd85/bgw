/** 수상한 그림 찾기 규칙. 화면과 떼어 두어 테스트할 수 있게 한다. */
export const LOOP = 10; // 장면이 되풀이되는 길이(초)
export const LAST_LOOP = 7; // 이만큼 돌아도 못 찾으면 정답을 보여 준다
export const LIMIT = LOOP * LAST_LOOP; // 하나를 찾는 데 주어진 전체 시간(초)
export const STAGES = 5; // 전체 시간을 다섯 토막으로 나누고, 한 토막이 지날 때마다 1점씩 줄어든다
/** 이상한 변화가 다 진행되는 데 걸리는 시간(초). 어려울수록 천천히 변한다. */
export const SLOW = { 1: 30, 2: 38, 3: 46 };
export const QUIET = 3; // 밤이 시작되고 아무 일도 없는 시간(초)
export const ANSWER_TIME = 6; // 멈춘 뒤 짚을 수 있는 시간(초)
export const LIVES = 3;
/** 밤마다 나오는 이상한 점의 어려움(1 쉬움~3 어려움). 둘이면 한꺼번에 일어난다. */
export const PLAN = [[1], [2], [2], [1, 3], [2, 3]];
/** 깊은 밤: 한 장소에서 DEEP_OPENS가지를 찾으면 열린다. 더 어둡고 어려운 것이 많다. */
export const DEEP_PLAN = [[2], [3], [2, 3], [1, 3], [2, 3]];
export const DEEP_OPENS = 20;
export const planOf = (g) => (g.deep ? DEEP_PLAN : PLAN);
export const topScore = (g) => planOf(g).flat().length * STAGES;
export const NIGHTS = PLAN.length;
/** 밤이 깊어지는 정도 0~1 */
export const darkness = (g) => (g.deep ? [0.45, 0.6, 0.75, 0.9, 1] : [0, 0.3, 0.55, 0.8, 1])[g.night];

/** 0~1 난수. 씨앗이 같으면 같은 순서가 나온다. */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 이상한 점이 진행된 정도 0~1. 쳐다보고 있으면 모를 만큼 천천히, 오래 두면 끝까지 간다.
 * always인 것(뒤로 달리는 생쥐처럼 움직임 자체가 이상한 것)은 처음부터 그대로다.
 */
export function progress(o, sec) {
  if (o.always) return 1;
  const x = Math.max(0, Math.min(1, (sec - QUIET) / SLOW[o.level]));
  return x * 0.5 + x * x * (3 - 2 * x) * 0.5;
}

/** 두 이상한 점이 떨어져 있어 짚을 때 헷갈리지 않는가 */
export const apart = (a, b) => Math.hypot((a.x - b.x) / (a.rx + b.rx), (a.y - b.y) / (a.ry + b.ry)) > 1;

/** 다섯 밤의 문제. 겹치지 않게 고르고, 아직 못 찾은 것부터 내며, 지난 판에 나온 것은 되도록 뒤로 미룬다. */
export function deal(oddities, seed, { recent = [], found = [], plan = PLAN } = {}) {
  const next = random(seed);
  const old = new Set(recent),
    known = new Set(found);
  const pool = oddities
    .map((o, i) => ({ o, i, key: next() + (old.has(o.id) ? 1 : 0) + (known.has(o.id) ? 1.5 : 0) }))
    .sort((a, b) => a.key - b.key);
  return plan.map((levels) => {
    const night = [];
    for (const level of levels) {
      const at = pool.findIndex(({ o }) => o.level === level && night.every((i) => apart(o, oddities[i])));
      night.push(pool.splice(at, 1)[0].i);
    }
    return night;
  });
}

/** room: { id, oddities }, past: { recent, found, deep } */
export function newGame(room, players, seed, { recent, found, deep = false } = {}) {
  return dusk({
    room: room.id,
    oddities: room.oddities,
    players,
    solo: players === 1,
    deep,
    nights: deal(room.oddities, seed, { recent, found, plan: deep ? DEEP_PLAN : PLAN }),
    seed,
    night: 0,
    results: [],
    scores: Array(players).fill(0),
    lives: LIVES,
    found: 0,
  });
}

function dusk(g) {
  // 장면을 아무 데서나 시작해서 '몇 초에 무슨 일'을 외우지 못하게 한다.
  const offset = random(g.seed + g.night * 977)() * LOOP;
  return {
    ...g,
    results: [...g.results, g.nights[g.night].map(() => null)],
    phase: 'watch',
    clock: 0,
    since: 0,
    offset,
    locked: Array(g.players).fill(0),
    by: -1,
    left: 0,
    miss: null,
    gain: 0,
    target: -1,
  };
}

/** 이 밤의 결과: null 아직, -1 못 찾음, 0 이상 찾은 사람 */
export const tonight = (g) => g.results[g.night];
/** 아직 못 찾은 이상한 점들의 자리(이 밤의 몇 번째인지) */
export const hiding = (g) => tonight(g).flatMap((v, i) => (v === null ? [i] : []));
export const oddity = (g, i) => g.oddities[g.nights[g.night][i]];
export const sceneTime = (g) => (g.clock + g.offset) % LOOP;
/** 남은 시간을 토막 수로 센 것: 5에서 시작해 0으로 줄어든다. */
export const timeLeft = (g) => Math.max(0, STAGES * (1 - (g.clock - g.since) / LIMIT));
export const points = (g) => Math.max(1, Math.ceil(timeLeft(g) - 1e-9));
export const isLocked = (g, i) => g.locked[i] > g.clock;

function settle(g, target, by, gain) {
  const results = [...g.results];
  results[g.night] = tonight(g).map((v, i) => (i === target ? by : v));
  return { ...g, results, target, by, gain, miss: null, phase: 'reveal' };
}

export function tick(g, dt) {
  if (g.phase === 'watch') {
    const next = { ...g, clock: g.clock + dt };
    return next.clock - g.since >= LIMIT ? settle(next, hiding(g)[0], -1, 0) : next;
  }
  if (g.phase === 'answer') {
    const left = g.left - dt;
    return left <= 0 ? wrong(g, null) : { ...g, left };
  }
  return g;
}

/** 찾았다! 장면을 멈추고 그 사람이 짚을 차례가 된다. */
export function buzz(g, i) {
  if (g.phase !== 'watch' || g.solo || i < 0 || i >= g.players || isLocked(g, i)) return g;
  return { ...g, phase: 'answer', by: i, left: ANSWER_TIME, miss: null };
}

function wrong(g, spot) {
  if (g.solo) {
    const lives = g.lives - 1;
    const next = { ...g, lives, miss: spot, by: -1, gain: 0 };
    return lives > 0 ? next : { ...settle(next, hiding(g)[0], -1, 0), miss: spot };
  }
  // 틀리면 그 자리부터 한 바퀴를 쉰다.
  const locked = g.locked.map((v, i) => (i === g.by ? g.clock + LOOP : v));
  return { ...g, locked, miss: spot, phase: 'watch', by: -1 };
}

const off = (o, x, y) => Math.hypot((x - o.x) / o.rx, (y - o.y) / o.ry);

export function point(g, x, y) {
  if (g.phase !== 'answer' && !(g.solo && g.phase === 'watch')) return g;
  const near = hiding(g)
    .map((i) => ({ i, d: off(oddity(g, i), x, y) }))
    .sort((a, b) => a.d - b.d)[0];
  if (near.d > 1) return wrong(g, { x, y });
  const by = g.solo ? 0 : g.by;
  const gain = points(g);
  const next = settle(g, near.i, by, gain);
  return { ...next, found: g.found + 1, scores: g.scores.map((v, i) => (i === by ? v + gain : v)) };
}

/** 정답을 다 본 뒤: 이 밤에 남은 것이 있으면 이어 가고, 없으면 다음 밤으로 */
export function next(g) {
  if (g.phase !== 'reveal') return g;
  if (g.solo && g.lives <= 0) return { ...g, phase: 'end' };
  const rest = hiding(g);
  if (rest.length && g.by < 0) return settle(g, rest[0], -1, 0);
  if (rest.length) return { ...g, phase: 'watch', since: g.clock, target: -1, by: -1, gain: 0 };
  return g.night + 1 >= NIGHTS ? { ...g, phase: 'end' } : dusk({ ...g, night: g.night + 1 });
}

/** 그 밤의 이상한 일을 모두 찾아야 이야기 한 줄이 풀린다. */
export const pages = (g) => Array.from({ length: NIGHTS }, (_, n) => !!g.results[n]?.every((v) => v !== null && v >= 0));
export const lastOfNight = (g) => hiding(g).length === 0;
/** 이번 판에 찾아낸 이상한 점의 이름표 */
export const caught = (g) => g.results.flatMap((r, n) => r.flatMap((v, i) => (v !== null && v >= 0 ? [g.oddities[g.nights[n][i]].id] : [])));
/** 지난 판에 나온 이상한 점의 이름표 */
export const seen = (g) => g.nights.slice(0, g.night + 1).flat().map((i) => g.oddities[i].id);

export function winners(g) {
  const top = Math.max(...g.scores);
  return top ? g.scores.flatMap((v, i) => (v === top ? [i] : [])) : [];
}
