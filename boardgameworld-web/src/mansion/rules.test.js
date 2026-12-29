import { recordPicture } from '../detective/perfect.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { deal, progress, QUIET, SLOW, newGame, tick, buzz, point, next, oddity, hiding, tonight, pages, apart, isLocked, winners, sceneTime, points, timeLeft, seen, LIMIT, STAGES, LOOP, LAST_LOOP, ANSWER_TIME, LIVES, NIGHTS, PLAN, DEEP_PLAN, topScore, caught } from './rules.js';
import { dining } from './rooms/dining.js';
import { hall } from './rooms/hall.js';
import { rooms, themes } from './rooms/index.js';


const solve = (g) => {
  const o = oddity(g, hiding(g)[0]);
  return point(g.solo ? g : buzz(g, 0), o.x, o.y);
};

test('밤마다 정해진 어려움으로 나오고, 한 판에 겹치지 않으며, 한 밤의 둘은 떨어져 있다', () => {
  for (const { oddities } of rooms)
    for (let seed = 0; seed < 300; seed++) {
      const a = deal(oddities, seed);
      assert.equal(new Set(a.flat()).size, PLAN.flat().length);
      assert.deepEqual(a.map((n) => n.map((i) => oddities[i].level)), PLAN);
      for (const [x, y] of a.filter((n) => n.length > 1)) assert.ok(apart(oddities[x], oddities[y]));
      const recent = a.flat().map((i) => oddities[i].id);
      const again = deal(oddities, seed + 1, { recent }).flat().filter((i) => recent.includes(oddities[i].id));
      assert.ok(again.length <= 1, `${seed}: ${again.length}`);
    }
});

test('아직 못 찾은 것부터 나와서, 여덟아홉 판이면 거의 다 모은다', () => {
  for (const { oddities } of rooms) {
    assert.equal(oddities.length, 50);
    const found = new Set();
    let recent = [];
    for (let game = 0; game < 9; game++) {
      const ids = deal(oddities, 77 + game, { recent, found: [...found] }).flat().map((i) => oddities[i].id);
      if (game < 4) assert.ok(ids.every((id) => !found.has(id)), `${game}판째에 벌써 찾은 것이 또 나왔다`);
      ids.forEach((id) => found.add(id));
      recent = ids;
    }
    assert.ok(found.size >= 44, String(found.size));
  }
});

test('테마마다 장소가 있고, 장소의 이름과 번호가 겹치지 않는다', () => {
  assert.deepEqual(themes.map((t) => t.name), ['버려진 저택', '멈춘 놀이공원']);
  assert.ok(themes.every((t) => t.rooms.length && t.secret.length === 2));
  assert.equal(new Set(rooms.map((r) => r.id)).size, rooms.length);
});

test('깊은 밤은 더 어려운 것으로 짜인다', () => {
  for (const room of rooms) {
    const g = newGame(room, 1, 3, { deep: true });
    assert.deepEqual(g.nights.map((n) => n.map((i) => room.oddities[i].level)), DEEP_PLAN);
    assert.equal(topScore(g), DEEP_PLAN.flat().length * 5);
  }
});

test('이상한 점은 모두 그림 안에 있고 일어나는 때가 한 바퀴 안에 들어간다', () => {
  for (const { oddities, story, cues, loops } of rooms) {
    assert.equal(story.length, NIGHTS);
    assert.equal(new Set(oddities.map((o) => o.id)).size, oddities.length);
    for (const o of oddities) {
      assert.ok(o.x > 0 && o.x < 1280 && o.y > 0 && o.y < 720 && o.rx >= 34 && o.ry >= 36, o.id);
      if (o.at) assert.ok(o.at[0] >= 0 && o.at[1] <= LOOP && o.at[1] - o.at[0] >= 1, o.id);
    }
    for (const s of [...cues, ...loops]) for (const id of [s.not, s.only]) assert.ok(!id || oddities.some((o) => o.id === id), id);
  }
});

test('그림 장은 모두 화면 안에 있고, 이름이 맞는 이상한 점이 있다', () => {
  for (const { art, oddities } of rooms) {
    for (const [id, [x, y, w, h, n, per, way]] of Object.entries(art.odd)) {
      assert.ok(oddities.some((o) => o.id === id), id);
      assert.ok(x >= 0 && y >= 0 && x + w <= 960 && y + h <= 540, id);
      // 돌아보거나 움직이는 것은 여러 장(0), 다른 것으로 바뀌는 것은 스며들듯(1), 생기거나 사라지는 것과 물드는 것은 천천히 비치며(2)
      assert.ok(way === 0 ? n >= 8 : [1, 2].includes(way) && n === 1, `${id}: ${n}장`);
      const sheets = way === 1 ? 2 : n;
      assert.ok(per * w <= 4096 && Math.ceil(sheets / per) * h <= 4096, `${id}: 옛 기기는 한쪽이 4096까지인 그림만 쓴다`);
    }
    for (const [name, [x, y, w, h, n]] of Object.entries(art.life)) assert.ok(x >= 0 && y >= 0 && x + w <= 960 && y + h <= 540 && n >= 1, name);
  }
});

test('천천히 변하는 것은 처음에는 그대로이고, 조금씩 쉬지 않고 나아가 시간이 다하기 전에 끝까지 간다', () => {
  for (const { oddities } of rooms)
    for (const o of oddities) {
      if (o.always) {
        assert.equal(progress(o, 0), 1);
        continue;
      }
      assert.ok(!o.at, `${o.id}: 천천히 변하는 것에는 때가 없다`);
      assert.equal(progress(o, QUIET), 0);
      for (let t = 0; t < LOOP * LAST_LOOP; t++) {
        const step = progress(o, t + 1) - progress(o, t);
        assert.ok(step >= 0 && step < 0.045, `${o.id} ${t}: ${step}`); // 1초에 스물두 걸음 가운데 한 걸음도 안 된다
      }
      assert.equal(progress(o, LOOP * LAST_LOOP - 15), 1);
      assert.ok(QUIET + SLOW[o.level] <= LOOP * LAST_LOOP - 15);
    }
});

test('먼저 누른 사람만 짚고, 일찍 찾을수록 점수가 크다', () => {
  let g = buzz(newGame(dining, 3, 5), 1);
  assert.equal(buzz(g, 2), g);
  const o = oddity(g, 0);
  const early = point(g, o.x, o.y);
  assert.deepEqual([early.phase, early.scores], ['reveal', [0, 5, 0]]);
  assert.equal(points(tick(newGame(dining, 3, 5), LOOP * 2.5)), 4);
  assert.equal(point(newGame(dining, 3, 5), o.x, o.y).phase, 'watch');
});

test('전체 시간은 다섯 토막이고, 토막이 바뀔 때마다 점수가 하나씩 줄며, 막대는 다시 차오르지 않는다', () => {
  let g = newGame(dining, 1, 5);
  const seenPoints = [];
  for (let last = STAGES; g.phase === 'watch'; g = tick(g, 0.5)) {
    assert.ok(timeLeft(g) <= last && timeLeft(g) > 0);
    last = timeLeft(g);
    seenPoints.push(points(g));
  }
  assert.deepEqual([5, 4, 3, 2, 1].map((n) => seenPoints.filter((v) => v === n).length), Array(5).fill(LIMIT / STAGES / 0.5));
  assert.equal(g.phase, 'reveal');
});

test('틀리거나 시간이 지나면 그 사람만 한 바퀴를 쉬고, 멈춘 동안 장면 시간은 흐르지 않는다', () => {
  let g = buzz(tick(newGame(hall, 2, 7), 4), 0);
  const t = sceneTime(g);
  g = tick(g, 2);
  assert.equal(sceneTime(g), t);
  g = point(g, 0, 719);
  assert.equal(g.phase, 'watch');
  assert.ok(isLocked(g, 0) && !isLocked(g, 1));
  assert.equal(buzz(g, 0), g);
  assert.equal(isLocked(tick(g, LOOP), 0), false);
  g = tick(buzz(g, 1), ANSWER_TIME + 0.1);
  assert.ok(g.phase === 'watch' && isLocked(g, 1));
});

test('넷째 밤부터는 두 가지를 하나씩 찾고, 하나를 찾으면 바퀴를 새로 센다', () => {
  let g = newGame(hall, 1, 11);
  for (let i = 0; i < 3; i++) g = next(solve(g));
  assert.deepEqual([g.night, hiding(g).length], [3, 2]);
  g = solve(tick(g, LOOP * 2.2));
  assert.deepEqual([g.gain, hiding(g).length, pages(g)[3]], [4, 1, false]);
  g = next(g);
  assert.deepEqual([g.night, g.phase, points(g)], [3, 'watch', 5]);
  g = solve(g);
  assert.ok(pages(g)[3]);
  g = next(solve(next(solve(next(g)))));
  assert.deepEqual([g.phase, g.found, g.scores[0]], ['end', 7, topScore(g) - 1]);
  assert.deepEqual(pages(g), Array(NIGHTS).fill(true));
  assert.equal(seen(g).length, 7);
  assert.deepEqual(new Set(caught(g)), new Set(seen(g)));
});

test('끝까지 못 찾으면 남은 정답을 차례로 보여 주고, 다섯 밤이 지나면 끝난다', () => {
  let g = newGame(dining, 2, 9);
  for (const night of PLAN) {
    g = tick(g, LOOP * LAST_LOOP);
    for (const _ of night) {
      assert.equal(g.phase, 'reveal');
      g = next(g);
    }
  }
  assert.equal(g.phase, 'end');
  assert.deepEqual(winners(g), []);
  assert.deepEqual(pages(g), Array(NIGHTS).fill(false));
});

test('혼자 할 때는 바로 짚고, 촛불 세 개를 다 쓰면 끝난다', () => {
  let g = newGame(dining, 1, 3);
  assert.equal(solve(g).found, 1);
  for (let i = 0; i < LIVES; i++) g = point(g, 1279, 719);
  assert.deepEqual([g.phase, g.lives, tonight(g)], ['reveal', 0, [-1]]);
  assert.equal(next(g).phase, 'end');
});

test('저택과 놀이공원은 각 열 장소에서 촛불을 모두 지키고 다섯 밤을 풀어야 한다', () => {
  let book = {};
  for (const theme of themes) {
    const key = theme.id;
    theme.rooms.forEach((room, index) => {
      const target = { key, size: theme.rooms.length, index };
      let g = newGame(room, 1, 43);
      assert.equal(recordPicture(book, target, g.lives, pages(g).every(Boolean)), book);
      for (let step = 0; step < 20 && g.phase !== 'end'; step++) g = next(solve(g));
      assert.equal(g.phase, 'end');
      book = recordPicture(book, target, g.lives, pages(g).every(Boolean));
      assert.equal(book[key] === true, index === theme.rooms.length - 1);
    });
  }
  assert.deepEqual(book, { mansion:true, park:true });
});
