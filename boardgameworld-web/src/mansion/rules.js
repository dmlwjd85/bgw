/** 수상한 저택 규칙. 화면과 떼어 두어 테스트할 수 있게 한다. */
export const LOOP = 10; // 장면이 되풀이되는 길이(초)
export const LAST_LOOP = 6; // 이만큼 돌아도 못 찾으면 정답을 보여 준다
export const ANSWER_TIME = 6; // 멈춘 뒤 짚을 수 있는 시간(초)
export const ROUNDS = 5;
export const LIVES = 3;

/**
 * 이상한 점. x·y·rx·ry는 원화(1280×720) 좌표. at은 장면 안에서 일어나는 때(초), 없으면 내내 이상하다.
 * level: 1 쉬움, 2 보통, 3 어려움
 */
export const oddities = [
  { id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '가운데 창에서만 비가 하늘로 올라가요.', x: 1028, y: 290, rx: 52, ry: 165 },
  { id: 'fire', level: 1, kind: '이치', name: '얼어붙은 불', text: '벽난로 불이 그림처럼 멈춰 있어요.', x: 248, y: 435, rx: 72, ry: 80 },
  { id: 'arch', level: 1, kind: '순간', name: '문 너머의 손님', text: '어두운 문 안에 누가 서 있다 사라져요.', x: 769, y: 300, rx: 62, ry: 90, at: [1.4, 3.4] },
  { id: 'mirror', level: 1, kind: '순간', name: '거울 속 얼굴', text: '방에는 아무도 없는데 거울에는 비쳐요.', x: 642, y: 242, rx: 55, ry: 68, at: [4.4, 6.2] },
  { id: 'chandelier', level: 1, kind: '이치', name: '흔들리는 샹들리에', text: '아무도 건드리지 않았는데 샹들리에가 흔들려요.', x: 640, y: 95, rx: 130, ry: 92 },
  { id: 'portrait', level: 2, kind: '순간', name: '빈 초상화', text: '뒷벽 그림 속 남자가 자리를 비워요.', x: 510, y: 265, rx: 50, ry: 60, at: [7.2, 9.2] },
  { id: 'glass', level: 2, kind: '이치', name: '걸어가는 유리잔', text: '식탁 위 유리잔이 혼자 미끄러져요.', x: 682, y: 556, rx: 48, ry: 52, at: [4.6, 7.6] },
  { id: 'candle', level: 2, kind: '순간', name: '꺼졌다 켜지는 촛불', text: '샹들리에 맨 오른쪽 촛불이 저 혼자 꺼져요.', x: 744, y: 108, rx: 42, ry: 48, at: [3, 5] },
  { id: 'flash', level: 2, kind: '짝', name: '번개가 없는 창', text: '번개가 칠 때 맨 앞 창만 어두워요.', x: 1190, y: 290, rx: 85, ry: 215, at: [6.2, 7.4] },
  { id: 'napkin', level: 2, kind: '이치', name: '숨 쉬는 냅킨', text: '맨 앞 접시의 냅킨이 부풀었다 꺼져요.', x: 640, y: 604, rx: 62, ry: 44 },
  { id: 'lady', level: 3, kind: '순간', name: '고개 돌리는 여인', text: '왼쪽 초상화의 여인이 우리를 내려다봐요.', x: 42, y: 190, rx: 62, ry: 95, at: [2.8, 5] },
  { id: 'sway', level: 3, kind: '방향', name: '바람을 거스르는 촛불', text: '모든 촛불이 한쪽으로 쏠릴 때 하나만 반대로 누워요.', x: 666, y: 405, rx: 34, ry: 42 },
];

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

/** 다섯 밤의 문제: 쉬움 2, 보통 2, 어려움 1. 지난 판에 나온 것은 되도록 뒤로 미룬다. */
export function deal(seed, recent = []) {
  const next = random(seed);
  const old = new Set(recent);
  const pick = (level, n) =>
    oddities
      .map((o, i) => ({ i, key: next() + (old.has(o.id) ? 1 : 0), ok: o.level === level }))
      .filter((o) => o.ok)
      .sort((a, b) => a.key - b.key)
      .slice(0, n)
      .map((o) => o.i);
  return [...pick(1, 2), ...pick(2, 2), ...pick(3, 1)];
}

export function newGame(players, seed, recent) {
  return start({
    players,
    solo: players === 1,
    order: deal(seed, recent),
    seed,
    round: 0,
    scores: Array(players).fill(0),
    lives: LIVES,
    found: 0,
    phase: 'watch',
  });
}

function start(g) {
  // 장면을 아무 데서나 시작해서 '몇 초에 무슨 일'을 외우지 못하게 한다.
  const offset = random(g.seed + g.round * 977)() * LOOP;
  return { ...g, phase: 'watch', clock: 0, offset, locked: Array(g.players).fill(0), by: -1, left: 0, miss: null, gain: 0 };
}

export const current = (g) => oddities[g.order[g.round]];
export const loopOf = (g) => Math.floor(g.clock / LOOP) + 1;
export const sceneTime = (g) => (g.clock + g.offset) % LOOP;
export const points = (g) => Math.max(1, 6 - loopOf(g));
export const isLocked = (g, i) => g.locked[i] > g.clock;

export function tick(g, dt) {
  if (g.phase === 'watch') {
    const clock = g.clock + dt;
    if (clock >= LAST_LOOP * LOOP) return { ...g, clock, phase: 'reveal', by: -1, gain: 0 };
    return { ...g, clock };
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
    return { ...g, lives, miss: spot, phase: lives > 0 ? 'watch' : 'reveal', by: -1, gain: 0 };
  }
  // 틀리면 그 자리부터 한 바퀴를 쉰다.
  const locked = g.locked.map((v, i) => (i === g.by ? g.clock + LOOP : v));
  return { ...g, locked, miss: spot, phase: 'watch', by: -1 };
}

export function hits(o, x, y) {
  return Math.hypot((x - o.x) / o.rx, (y - o.y) / o.ry) <= 1;
}

export function point(g, x, y) {
  if (g.phase !== 'answer' && !(g.solo && g.phase === 'watch')) return g;
  if (!hits(current(g), x, y)) return wrong(g, { x, y });
  const by = g.solo ? 0 : g.by;
  const gain = points(g);
  return {
    ...g,
    by,
    gain,
    found: g.found + 1,
    miss: null,
    scores: g.scores.map((v, i) => (i === by ? v + gain : v)),
    phase: 'reveal',
  };
}

export function next(g) {
  if (g.phase !== 'reveal') return g;
  if (g.round + 1 >= g.order.length || (g.solo && g.lives <= 0)) return { ...g, phase: 'end' };
  return start({ ...g, round: g.round + 1 });
}

export function winners(g) {
  const top = Math.max(...g.scores);
  return top ? g.scores.flatMap((v, i) => (v === top ? [i] : [])) : [];
}
