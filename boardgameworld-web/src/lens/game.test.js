import test from 'node:test';
import assert from 'node:assert/strict';
import { count, duration, hit, layout, start, play, winner, score } from './game.js';
import { scenes } from './scenes.js';
import { existsSync } from 'node:fs';
const game = (mode = 'solo') =>
  start(0, mode, mode === 'solo' ? [0] : mode === 'duel' ? [0, 1] : [0, 1, 2, 3], 1000, 24);
test('15개 장면에 원본과 수정본이 있고, 모든 정답은 양쪽 같은 위치에서 판정한다', () => {
  assert.equal(scenes.length, 15);
  for (const [stage, scene] of scenes.entries()) {
    for (const src of [scene.image, scene.edited, '/lens/t' + (stage + 1) + '.webp'])
      assert.ok(existsSync('public' + src), src);
    assert.ok(scene.spots.length >= count(stage));
    for (let seed = 0; seed < 35; seed++) {
      const g = start(stage, 'solo', [0], 0, seed);
      const points = layout(stage, seed);
      assert.deepEqual(points, layout(stage, seed));
      assert.equal(points.length, count(stage));
      assert.equal(hit(g, 0, 0), -1);
      let current = g;
      for (const point of scene.spots) {
        const { x, y, rx, ry, hitX, hitY } = point;
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100 && rx > 0 && ry > 0);
        const i = points.indexOf(point);
        assert.equal(hit(g, x, y), i);
        if (i < 0) continue;
        for (const [dx, dy] of [
          [hitX, 0],
          [-hitX, 0],
          [0, hitY],
          [0, -hitY],
        ]) {
          assert.equal(hit(g, x + dx * 0.95, y + dy * 0.95), i, point.label);
        }
        current = play(current, 0, i, 250);
      }
      assert.ok(current.done);
      assert.equal(score(current, 0), count(stage));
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
