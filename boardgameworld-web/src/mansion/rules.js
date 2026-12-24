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
  { id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '가운데 창에서만 비가 하늘로 올라가요.', x: 1068, y: 270, rx: 52, ry: 150 },
  { id: 'fire', level: 1, kind: '이치', name: '얼어붙은 불', text: '왼쪽 벽난로 불이 그림처럼 멈춰 있어요.', x: 236, y: 520, rx: 62, ry: 76 },
  { id: 'arch', level: 1, kind: '순간', name: '문 너머의 손님', text: '어두운 문 안에 누가 서 있다 사라져요.', x: 817, y: 395, rx: 66, ry: 125, at: [1.6, 3.6] },
  { id: 'mirror', level: 1, kind: '순간', name: '거울 속 여인', text: '방에는 아무도 없는데 거울에는 비쳐요.', x: 640, y: 306, rx: 58, ry: 80, at: [4.4, 6.2] },
  { id: 'chandelier', level: 1, kind: '이치', name: '흔들리는 샹들리에', text: '아무도 건드리지 않았는데 샹들리에가 흔들려요.', x: 640, y: 118, rx: 118, ry: 98 },
  { id: 'chair', level: 1, kind: '순간', name: '사라지는 의자', text: '맨 앞 오른쪽 의자가 통째로 없어졌다 돌아와요.', x: 938, y: 612, rx: 82, ry: 118, at: [2.4, 4.4] },
  { id: 'portrait', level: 2, kind: '순간', name: '빈 초상화', text: '그림 속 신사가 의자만 남기고 자리를 비워요.', x: 460, y: 330, rx: 72, ry: 90, at: [7.4, 9.2] },
  { id: 'glass', level: 2, kind: '이치', name: '걸어가는 유리잔', text: '식탁 위 유리잔이 혼자 미끄러져요.', x: 672, y: 594, rx: 54, ry: 52, at: [4.6, 7.4] },
  { id: 'candle', level: 2, kind: '순간', name: '꺼졌다 켜지는 촛불', text: '샹들리에 오른쪽 끝 촛불 두 개가 저 혼자 꺼져요.', x: 720, y: 116, rx: 44, ry: 48, at: [3, 4.8] },
  { id: 'flash', level: 2, kind: '짝', name: '번개가 없는 창', text: '번개가 칠 때 맨 앞 창만 어두워요.', x: 1238, y: 270, rx: 72, ry: 240, at: [6.2, 7.4] },
  { id: 'pendulum', level: 2, kind: '이치', name: '멈춘 시계추', text: '똑딱여야 할 큰 시계의 추가 가만히 멈춰 있어요.', x: 106, y: 460, rx: 52, ry: 108 },
  { id: 'helmet', level: 2, kind: '순간', name: '돌아보는 갑옷', text: '갑옷이 고개를 돌려 붉은 눈으로 우리를 봐요.', x: 1084, y: 320, rx: 54, ry: 58, at: [2, 3.6] },
  { id: 'lady', level: 3, kind: '순간', name: '웃는 여인', text: '왼쪽 초상화의 여인이 우리를 보고 씩 웃어요.', x: 236, y: 240, rx: 62, ry: 116, at: [5.2, 6.6] },
  { id: 'clock', level: 3, kind: '순간', name: '건너뛰는 시계', text: '10시 10분이던 시계가 잠깐 12시를 가리켜요.', x: 110, y: 320, rx: 50, ry: 56, at: [3.4, 5] },
  { id: 'cup', level: 3, kind: '순간', name: '사라지는 유리잔', text: '왼쪽 앞 유리잔이 잠깐 없어졌다 돌아와요.', x: 548, y: 605, rx: 44, ry: 52, at: [8, 9.4] },
  { id: 'sway', level: 3, kind: '방향', name: '바람을 거스르는 촛불', text: '모든 촛불이 한쪽으로 쏠릴 때 하나만 반대로 누워요.', x: 668, y: 466, rx: 34, ry: 42 },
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
