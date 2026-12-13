import test from 'node:test';
import { readFileSync, statSync } from 'node:fs';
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

test('18마리가 네 모서리에 각각 겹쳐도 급격하게 꺾이거나 갇히지 않는다', () => {
  for (const [w, h] of [
    [390, 844],
    [1280, 720],
  ]) {
    for (const x of [0, w])
      for (const y of [0, h]) {
        const pond = new Pond(w, h);
        for (let i = 0; i < capacity; i++) {
          const f = pond.add(i % kinds.length, true);
          Object.assign(f, {
            x: x ? x - 0.1 * f.length : 0.1 * f.length,
            y: y ? y - 0.1 * f.length : 0.1 * f.length,
            a: Math.atan2(y ? 1 : -1, x ? 1 : -1),
            seed: i * 2.4,
          });
        }
        for (let i = 0; i < 240; i++) {
          const bends = pond.fish.map((f) => f.bend);
          pond.step(1 / 60);
          pond.fish.forEach((f, j) => {
            assert.ok(Math.abs(f.bend - bends[j]) < 0.1);
            assert.ok(Math.abs(f.turn) < 2.5);
          });
        }
        for (const f of pond.fish) assert.ok(Math.hypot(f.x - x, f.y - y) > 0.56 * f.length);
      }
  }
});
test('먹이 한 곳에 세 마리까지만 모이고 다른 물고기로 교체해도 이어 먹는다', () => {
  const pond = new Pond(900, 600);
  for (let i = 0; i < capacity; i++) pond.add(i % kinds.length);
  pond.feed(5, 5);
  const invited = pond.food[0].group.guests;
  assert.equal(invited.length, 3);
  pond.fish = pond.fish.filter((f) => !invited.includes(f));
  pond.step(1 / 60);
  assert.ok(pond.food[0].group.guests.every((f) => pond.fish.includes(f)));
});
test('거북이의 등딱지는 고정되고 네 발은 헤엄에 따라 움직인다', () => {
  const pond = new Pond(900, 600);
  const f = pond.add(
    kinds.findIndex((k) => k.turtle),
    true
  );
  f.phase = 0;
  skin(f);
  const rest = vertices.slice();
  f.phase = Math.PI / 2;
  skin(f);
  const shell = (23 * 21 + 10) * 8;
  assert.deepEqual(rest.slice(shell, shell + 8), vertices.slice(shell, shell + 8));
  const paw = (11 * 21 + 2) * 8;
  assert.ok(Math.hypot(vertices[paw] - rest[paw], vertices[paw + 1] - rest[paw + 1]) > 2);
});

test('물빛정원 배경음악 3곡이 웹에 올릴 만한 크기의 mp3로 들어 있다', () => {
  for (const n of [1, 2, 3]) {
    const url = new URL('./bgm-' + n + '.mp3', import.meta.url);
    const size = statSync(url).size;
    assert.ok(size > 500000 && size < 3 * 1024 * 1024, 'bgm-' + n + ' 크기 ' + size);
    const head = readFileSync(url).subarray(0, 4);
    assert.ok(head[0] === 0xff && (head[1] & 0xe0) === 0xe0, 'bgm-' + n + ' mp3 머리 확인');
  }
});
