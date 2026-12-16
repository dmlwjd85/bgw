import test from 'node:test';
import assert from 'node:assert/strict';
import { count, remember, duration, hit, layout, start, play, winner, score, expire, gameOver } from './game.js';
import {
  scenes,
  kindOf,
  firstStage,
  lastStage,
  number,
  stamp,
  variantIndex,
  galleryStart,
} from './scenes.js';
import { existsSync } from 'node:fs';
const apart = (p, q) => Math.hypot((p.x - q.x) / (p.hitX + q.hitX), (p.y - q.y) / (p.hitY + q.hitY)) >= 1;
const game = (mode = 'solo') =>
  start(0, mode, mode === 'solo' ? [0] : mode === 'duel' ? [0, 1] : [0, 1, 2, 3], 1000, 24);
test('15개 테마 150장, 조선·중세 인물 찾기 40장과 명화 60장에 정답과 원화가 있고, 재도전하면 다른 문제가 나온다', () => {
  assert.equal(scenes.length, 250);
  assert.equal(new Set(scenes.map((s) => s.image)).size, 250);
  for (const [stage, scene] of scenes.entries()) {
    for (const src of [scene.image, ...scene.layers]) assert.ok(existsSync('public' + src), src);
    assert.ok(scene.spots.length > (scene.seek ? 5 : 20), scene.title);
    let last = [];
    let previous = [];
    for (let seed = 0; seed < 30; seed++) {
      const g = start(stage, 'solo', [0], 0, seed, previous);
      const points = layout(g);
      assert.deepEqual(g.indices, start(stage, 'solo', [0], 0, seed, previous).indices);
      assert.equal(g.found.length, 5);
      assert.equal(points.length, count());
      assert.equal(new Set(points).size, g.found.length);
      if (!scene.seek) {
        for (const p of points) for (const q of last)
          assert.ok(apart(p, q), scene.title);
        last = points;
      }
      assert.ok(g.indices.some((i) => !previous.includes(i)));
      previous = JSON.parse(JSON.stringify(remember(g, previous)));
      let current = g;
      for (const [i, point] of points.entries()) {
        const { x, y, hitX, hitY } = point;
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100 && hitX > 0 && hitY > 0);
        assert.equal(hit(g, x, y), i);
        current = play(current, 0, i, 250);
        assert.equal(current.done, i === 4);
      }
      assert.ok(current.done);
      assert.equal(current.lastFound, g.found.length - 1);
      assert.equal(score(current, 0), g.found.length);
      assert.equal(expire(current, g.end), current);
    }
  }
});
test('오답과 시간 만료는 각각 한 번만 하트를 쓰고 다음 장면까지 이어진다', () => {
  let g = game();
  g = play(g, 0, -1, g.begin);
  assert.equal(expire(g, g.end - 1), g);
  g = expire(g, g.end);
  assert.equal(expire(g, g.end + 1), g);
  assert.equal(play(g, 0, -1, g.end + 2), g);
  assert.ok(g.timedOut && !gameOver(g));
  const next = start(1, 'solo', [0], g.end, 81, [], g.lives);
  assert.deepEqual(next.lives, [1]);
  assert.ok(gameOver(expire(next, next.end)));
  assert.deepEqual(expire(game('team'), Infinity).lives, [2]);
  assert.deepEqual(expire(game('duel'), Infinity).lives, [2, 2]);
  assert.equal(winner({ ...game('duel'), lives: [0, 0] }), -1);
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
  assert.ok(duration(14) < duration(0));
  assert.deepEqual(stop.lives, [2]);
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
  assert.deepEqual(g.found.slice(0, 4), [0, 1, 2, 3]);
  assert.ok(!g.done);
  for (let j = 4; j < g.found.length; j++) g = play(g, j % 4, j, 1230);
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

test('기존 진행 기록을 유지하며 각 시리즈의 첫 장과 마지막 장, 시간과 그림을 따로 계산한다', () => {
  assert.equal(stamp(149), 'spot149');
  assert.equal(stamp(169), 'seek-v2-169');
  assert.equal(new Set(scenes.map((_, i) => stamp(i))).size, scenes.length);
  for (const [from, to, kind] of [
    [0, 149, 'spot'],
    [150, 169, 'seek'],
    [170, 189, 'medieval'],
    [190, 249, 'gallery'],
  ]) {
    for (let i = from; i <= to; i++) {
      assert.equal(kindOf(i), kind);
      assert.equal(firstStage(i), from);
      assert.equal(lastStage(i), to);
      assert.equal(number(i), i - from + 1);
      assert.ok(duration(i) >= 60);
      if (scenes[i].thumb) assert.ok(existsSync('public' + scenes[i].thumb));
    }
  }
});
test('명화는 작가별 10점씩 고유한 출처와 같은 작가의 작품 선택지를 제공한다', () => {
  const paintings = scenes.slice(galleryStart);
  assert.equal(new Set(paintings.map((s) => s.source)).size, 60);
  assert.equal(new Set(paintings.map((s) => s.artist)).size, 6);
  for (let i = galleryStart; i < scenes.length; i++) {
    assert.match(scenes[i].source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    const options = Array.from({ length: 10 }, (_, n) => variantIndex(i, n));
    assert.ok(options.includes(i));
    assert.equal(new Set(options).size, 10);
    assert.ok(options.every((id) => scenes[id].artist === scenes[i].artist));
  }
});

test('테마와 명화의 윤곽은 원화 범위 안에 있고 한 판에 뽑힌 정답끼리 겹치지 않는다', () => {
  for (const [stage, scene] of scenes.entries()) {
    if (scene.seek) continue;
    for (const p of scene.spots) {
      if (!scene.procedural) {
        assert.ok(scene.layers[p.layer]);
        continue;
      }
      const { width, height, left, top, w, h, outline, backdrop } = p.region;
      assert.ok(left >= 0 && top >= 0 && left + w <= width && top + h <= height);
      assert.ok(outline.length >= 8 && outline.length % 2 === 0);
      assert.ok(outline.every((n, i) => n >= 0 && n < (i % 2 ? h : w)));
      assert.ok(!backdrop || (backdrop.length === 3 && backdrop.every((v) => v >= 0 && v <= 255)));
    }
    for (const mode of ['team', 'duel']) {
      let previous = [];
      for (let seed = 0; seed < 10; seed++) {
        const g = start(stage, mode, [0, 1], 0, seed, previous);
        assert.ok(g.indices.every((i) => !previous.slice(0, 5).includes(i)), scene.title);
        previous = remember(g, previous);
        const spots = layout(JSON.parse(JSON.stringify(g)));
        assert.equal(spots.length, 5);
        for (const [i, p] of spots.entries())
          for (const q of spots.slice(i + 1))
            assert.ok(apart(p, q));
      }
    }
  }
});

test('어떤 다섯 곳을 먼저 뽑아도 다음 판에 겹치지 않는 다섯 곳이 남는다', () => {
  for (const { title, seek, spots } of scenes) {
    if (seek) continue;
    // Start with a set of mutually disjoint targets. Overestimate how many of
    // them ANY five prior answers can block, even counting shared neighbours twice.
    const blocked = (p, pool) => pool.filter((q) => !apart(p, q)).length;
    const degree = new Map(spots.map((p) => [p, blocked(p, spots)]));
    const spaced = [];
    for (const p of [...spots].sort((a, b) => degree.get(a) - degree.get(b))) {
      if (spaced.every((q) => apart(p, q))) spaced.push(p);
    }
    const worst = spots.map((p) => blocked(p, spaced)).sort((a, b) => b - a).slice(0, 5);
    assert.ok(spaced.length - worst.reduce((a, b) => a + b, 0) >= 5, title);
  }
});
