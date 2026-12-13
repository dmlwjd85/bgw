import test from 'node:test';
import assert from 'node:assert/strict';
import { count, duration, hit, layout, start, play, winner, score } from './game.js';
import { scenes, names } from './scenes.js';
import { existsSync } from 'node:fs';
const game = (mode = 'solo') =>
  start(0, 'spot', mode, mode === 'solo' ? [0] : mode === 'duel' ? [0, 1] : [0, 1, 2, 3], 1000, 24);
test('두 모드 15장 모두 정답과 오답의 터치 영역이 겹치지 않는다', () => {
  assert.equal(scenes.length, 15);
  for (let i = 0; i < scenes.length; i++) {
    for (const prefix of ['', 't']) assert.ok(existsSync('public/lens/' + prefix + (i + 1) + '.webp'));
    assert.equal(new Set(scenes[i].spots.map(([id]) => id)).size, 9);
    for (const kind of ['spot', 'seek'])
      for (let seed = 0; seed < 35; seed++) {
        const g = start(i, kind, 'solo', [0], 0, seed);
        const points = layout(i, seed);
        assert.deepEqual(points, layout(i, seed));
        for (const [k, [id, x, y]] of points.entries()) {
          assert.ok(names[id] && x > 5 && x < 95 && y > 7 && y < 93);
          for (const [other, u, v] of points)
            if (id !== other) assert.ok(Math.hypot(x - u, (y - v) / scenes[i].ratio) > 12);
          assert.equal(hit(g, x, y), k < count(i) ? k : -1);
        }
        let current = g;
        for (let n = 0; n < count(i); n++) current = play(current, 0, n, 250);
        assert.ok(current.done);
        assert.equal(score(current, 0), count(i));
      }
  }
});
test('시간 만료와 일찍 누른 터치, 이미 찾은 곳은 점수로 인정하지 않는다', () => {
  const g = game();
  assert.equal(play(g, 0, 2, 999), g);
  const g1 = play(g, 0, 2, 1000);
  assert.equal(play(g1, 0, 2, 1100), g1);
  const stop = play(g1, 0, 3, g1.end);
  assert.ok(stop.done);
  assert.equal(score(stop, 0), 1);
  assert.equal(play(stop, 0, 0, g.end + 1), stop);
  assert.equal(duration(14), 48);
});
test('힌트는 혼자 할 때 한 번만 5초를 쓰고, 오답은 세 번이면 종료된다', () => {
  let g = game();
  const end = g.end;
  g = play(g, 0, 'hint', 1050);
  assert.equal(g.end, end - 5000);
  assert.equal(play(g, 0, 'hint', 1060), g);
  for (let i = 0; i < 3; i++) g = play(g, 0, -1, 2000 + i);
  assert.ok(g.done);
  assert.deepEqual(g.lives, [0]);
});
test('협동은 하트를 공유하고, 같은 정답을 동시에 찾아도 한 사람에게만 점수를 준다', () => {
  let g = game('team');
  assert.equal(play(g, 5, -1, 1001), g);
  assert.equal(play(g, 1, 'hint', 1050), g);
  g = play(g, 1, -1, 1190);
  g = play(g, 3, -1, 1200);
  assert.deepEqual(g.lives, [1]);
  for (let i = 0; i < 4; i++) {
    g = play(g, i, i, 1220);
    g = play(g, 0, i, 1220);
  }
  assert.deepEqual(g.found, [0, 1, 2, 3]);
  assert.ok(g.done);
});
test('대결은 개별 하트, 동점일 때 잔여 하트, 생명 소진 시 즉시 패배', () => {
  let g = game('duel');
  assert.equal(winner(g), -1);
  g = play(g, 1, -1, 1200);
  assert.equal(winner(g), 0);
  g = play(g, 1, 2, 1400);
  assert.equal(winner(g), 1);
  g = play(play(g, 1, -1, 1600), 1, -1, 1800);
  assert.ok(g.done);
  assert.equal(winner(g), 0);
});
