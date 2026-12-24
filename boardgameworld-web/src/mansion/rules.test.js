import test from 'node:test';
import assert from 'node:assert/strict';
import { oddities, deal, newGame, tick, buzz, point, next, current, isLocked, winners, sceneTime, points, LOOP, LAST_LOOP, ANSWER_TIME, LIVES } from './rules.js';

test('한 판은 쉬움 2, 보통 2, 어려움 1이고 겹치지 않으며 지난 판 문제는 뒤로 미룬다', () => {
  for (let seed = 0; seed < 200; seed++) {
    const a = deal(seed);
    assert.equal(new Set(a).size, 5);
    assert.deepEqual(a.map((i) => oddities[i].level), [1, 1, 2, 2, 3]);
    const recent = a.map((i) => oddities[i].id);
    assert.ok(deal(seed + 1, recent).every((i) => !recent.includes(oddities[i].id)));
  }
});

test('이상한 점은 모두 그림 안에 있고 일어나는 때가 한 바퀴 안에 들어간다', () => {
  assert.equal(new Set(oddities.map((o) => o.id)).size, 12);
  for (const o of oddities) {
    assert.ok(o.x > 0 && o.x < 1280 && o.y > 0 && o.y < 720 && o.rx >= 34 && o.ry >= 42, o.id);
    if (o.at) assert.ok(o.at[0] >= 0 && o.at[1] <= LOOP && o.at[1] - o.at[0] >= 1, o.id);
  }
});

test('먼저 누른 사람만 짚고, 일찍 찾을수록 점수가 크다', () => {
  let g = newGame(3, 5);
  g = buzz(g, 1);
  assert.equal(buzz(g, 2), g);
  const o = current(g);
  const early = point(g, o.x, o.y);
  assert.deepEqual([early.phase, early.scores], ['reveal', [0, 5, 0]]);
  g = tick(newGame(3, 5), LOOP * 2.5);
  assert.equal(points(g), 3);
  assert.equal(point(newGame(3, 5), o.x, o.y).phase, 'watch');
});

test('틀리거나 시간이 지나면 그 사람만 한 바퀴를 쉬고, 멈춘 동안 장면 시간은 흐르지 않는다', () => {
  let g = buzz(tick(newGame(2, 7), 4), 0);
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

test('끝까지 못 찾으면 정답을 보여 주고, 다섯 밤이 지나면 끝난다', () => {
  let g = newGame(2, 9);
  for (let i = 0; i < 5; i++) {
    g = tick(g, LOOP * LAST_LOOP);
    assert.equal(g.phase, 'reveal');
    g = next(g);
  }
  assert.equal(g.phase, 'end');
  assert.deepEqual(winners(g), []);
});

test('혼자 할 때는 바로 짚고, 촛불 세 개를 다 쓰면 끝난다', () => {
  let g = newGame(1, 3);
  const o = current(g);
  assert.equal(point(g, o.x, o.y).found, 1);
  for (let i = 0; i < LIVES; i++) g = point(g, 1279, 719);
  assert.deepEqual([g.phase, g.lives], ['reveal', 0]);
  assert.equal(next(g).phase, 'end');
});
