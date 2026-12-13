import test from 'node:test';
import assert from 'node:assert/strict';
import { Pond, capacity, kinds } from './simulation.js';
import { Surface } from './water.js';
import { joints, pose, skin, vertices } from './body.js';

test('손이 닿자마자 가까운 물고기만 도망치고 물결은 가라앉는다', () => {
  const field = new Surface(1280, 720);
  const pond = new Pond(1280, 720, (...a) => field.drop(...a));
  const f = pond.add(0, true),
    other = pond.add(4, true);
  const x = f.x;
  pond.touch(f.x - 20, f.y);
  assert.ok(f.fear > 0 && f.speed > 0.5);
  assert.equal(other.fear, 0);
  assert.ok(field.slope.some((v) => v !== 128));
  for (let i = 0; i < 10; i++) pond.step(1 / 60);
  assert.ok(f.x > x + 12);
  for (let i = 0; i < 230; i++) field.step(1 / 60);
  assert.ok(field.slope.every((v) => v === 128));
});
test('정중앙과 구석에 뿌린 먹이를 실제로 먹고 도망치지 않는다', () => {
  for (const [w, h] of [
    [390, 844],
    [1280, 720],
  ]) {
    for (const [x, y] of [
      [0.5, 0.5],
      [0.025, 0.025],
      [0.93, 0.8],
    ]) {
      const pond = new Pond(w, h);
      for (let i = 0; i < kinds.length; i++) pond.add(i, true);
      pond.feed(w * x, h * y);
      assert.equal(pond.food.length, 7);
      assert.ok(pond.fish.every((f) => !f.fear));
      for (let i = 0; i < 900; i++) pond.step(1 / 60);
      assert.equal(pond.food.length, 0);
    }
  }
});
test('몸 바로 밑의 먹이도 한 마리가 헤엄쳐서 먹는다', () => {
  const pond = new Pond(1280, 720);
  const f = pond.add(0, true);
  pond.feed(f.x, f.y);
  for (let i = 0; i < 1200; i++) pond.step(1 / 60);
  assert.equal(pond.food.length, 0);
});
test('빠르게 방향을 바꿔도 척추의 길이와 유효한 입체 좌표를 유지한다', () => {
  const pond = new Pond(820, 1180);
  for (let i = 0; i < kinds.length; i++) {
    const f = pond.add(i, true);
    f.turn = 5;
    f.speed = 1;
    const L = pose(f);
    let distance = 0;
    for (let j = 4; j < joints.length; j += 4)
      distance += Math.hypot(joints[j] - joints[j - 4], joints[j + 1] - joints[j - 3]);
    assert.ok(Math.abs(distance / L - 1) < 0.01);
    skin(f);
    assert.ok(vertices.every(Number.isFinite));
    assert.ok(vertices.some((v, i) => i % 8 === 2 && v > 2));
  }
});
test('여러 손가락으로 연속 입력해도 마릿수와 먹이 수를 제한하고 회전 후 위치를 유지한다', () => {
  const pond = new Pond(800, 400);
  const first = pond.add(0, true);
  for (let i = 0; i < 100; i++) {
    pond.add(i % 6);
    pond.feed(10, 10);
  }
  assert.equal(pond.fish.length, capacity);
  assert.equal(pond.food.length, 56);
  pond.resize(400, 800);
  assert.equal(first.x, 160);
  assert.equal(first.y, 256);
});
