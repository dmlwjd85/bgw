import test from 'node:test';
import { readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { maximum, newPiece, ornaments, placement, restoreLayout } from './layout.js';
import { care, tasks, friends, growth, legacyTank, newDay, restoreGarden, bonusPoints } from './garden.js';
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

test('작은 어항에서 시작해 함께한 날만 세고, 쉬거나 날짜를 되돌려도 다시 받지 않는다', () => {
  const day = 20261201;
  const g = restoreGarden(null, day);
  assert.deepEqual(g.fish, [0, 7, 7]);
  assert.equal(g.days, 0);
  assert.equal(care(g, 'feed', day).arrival, 9);
  assert.equal(care(g, 'feed', day), null);
  assert.equal(care(g, 'unknown', day), null);
  const saved = restoreGarden(JSON.parse(JSON.stringify(g)), day);
  assert.deepEqual(saved, g);
  assert.equal(newDay(saved, day - 1), false);
  assert.equal(care(saved, 'feed', day - 1), null);
  assert.equal(newDay(saved, day + 10), true);
  assert.deepEqual(saved.done, []);
  assert.equal(saved.points, 1);
  assert.deepEqual(saved.fish, [0, 7, 7, 9]);
  care(saved, 'feed', day + 10);
  assert.equal(saved.days, 2);
  assert.equal(saved.points, 2);
});

test('14일 동안 17종이 모두 찾아오고, 꽉 찬 어항에서도 새 친구가 사라지지 않는다', () => {
  const g = restoreGarden(null, 20261201);
  assert.deepEqual([...friends].sort((a,b) => a-b), kinds.map((_,i) => i));
  for (let day = 20261201; day <= 20261214; day++) {
    for (const task of ['feed', 'bubbles', 'call']) {
      care(g, task, day);
      const current = growth(g.points);
      assert.equal(g.fish.length, current.limit);
      assert.deepEqual(new Set(g.fish), new Set(current.unlocked));
      assert.equal(care(g, task, day), null);
    }
  }
  assert.equal(g.days, 14);
  assert.equal(g.points, 42);
  assert.equal(g.fish.length, capacity);
  assert.equal(growth(g.points).next, undefined);
  assert.equal(new Set(g.fish).size, kinds.length);
  assert.deepEqual(restoreGarden(g, 20261214), g);
  care(g, 'call', 20261215);
  assert.equal(g.fish.length, capacity);
});

test('이전 어항과 성장 기록은 독립적이고 잘못된 저장은 안전하게 복구한다', () => {
  const original = [2, 1, 1, 8];
  const copy = legacyTank(original);
  copy.pop();
  assert.deepEqual(original, [2, 1, 1, 8]);
  assert.deepEqual(legacyTank([]), []);
  assert.equal(legacyTank([null, -2]), null);
  assert.deepEqual(restoreGarden({ points: -1, fish: [15, 99] }).fish, [0, 7, 7]);
  assert.deepEqual(restoreGarden({ points: 1, fish: [9] }).fish, [9]);
});

test('먹이를 실제로 먹을 때와 부른 위치에 도착할 때만 돌봄 이벤트가 발생한다', () => {
  for (const [i, k] of kinds.entries()) {
    const pond = new Pond(390, 844);
    const f = pond.add(i, true);
    let meets = 0, bites = 0;
    pond.onMeet = fish => { assert.equal(fish, f); meets++; };
    pond.onEat = () => bites++;
    pond.call(12, 803);
    pond.resize(844, 390);
    assert.equal(meets, 0);
    assert.equal(pond.food.length, 0);
    for (let j = 0; j < 1200; j++) pond.step(1 / 60);
    assert.equal(meets, 1, k.name);
    assert.equal(bites, 0);
    pond.feed(422, 195);
    assert.equal(bites, 0);
    for (let j = 0; j < 1200 && !bites; j++) pond.step(1 / 60);
    assert.ok(bites > 0, k.name);
  }
});

test('보너스 물방울은 하루 한 번이고 기존 돌봄 기록은 그대로다', () => {
  const day = 20261219;
  const garden = restoreGarden({ day, days: 2, points: 4, done: ['feed'] }, day);
  const first = bonusPoints(garden, 3, day);
  assert.equal(garden.points, 7);
  assert.deepEqual(garden.done, ['feed']);
  assert.equal(bonusPoints(garden, 3, day), null);
  assert.ok(first);
  const saved = restoreGarden(JSON.parse(JSON.stringify(garden)), day);
  assert.equal(saved.points, 7);
  assert.equal(saved.bonusDay, day);
});
test('기존 돌봄을 끝낸 날에도 청소는 한 번만 보상하고 다음 날 초기화한다', () => {
  const day = 20261219;
  const garden = restoreGarden({ day, days: 2, points: 4, done: ['feed', 'call', 'bubbles'] }, day);
  assert.equal(care(garden, 'clean', day).arrival, friends[4]);
  assert.deepEqual(garden.done, tasks);
  const saved = restoreGarden(JSON.parse(JSON.stringify(garden)), day);
  assert.equal(care(saved, 'clean', day), null);
  assert.equal(saved.points, 5);
  assert.equal(saved.days, 2);
  care(saved, 'clean', day + 1);
  assert.deepEqual(saved.done, ['clean']);
  assert.equal(saved.days, 3);
  assert.equal(saved.points, 6);
});

test('장식은 손상된 값만 걸러 내고, 저장 개수와 크기 범위를 지킨다', () => {
  assert.deepEqual(restoreLayout({}), []);
  const item = { kind: 3, size: 99, turn: 13, x: 0.2, y: -10 };
  const normal = { kind: 3, size: 8, turn: 1, x: 0.2, y: 0 };
  const stored = [null, { ...item, kind: ornaments.length }, { ...item, x: NaN }, item];
  assert.deepEqual(restoreLayout(stored), [normal]);
  assert.equal(restoreLayout(Array(50).fill(item)).length, maximum);
  assert.equal(item.y, -10);
});

test('새 장식은 빈 곳부터 놓고 기기를 돌려도 화면 안에서 다시 고를 수 있다', () => {
  for (const [w, h] of [[390, 844], [844, 390], [1280, 800], [320, 568]]) {
    const items = [], positions = new Set();
    for (let i = 0; i < maximum; i++) {
      const item = newPiece(i % ornaments.length, items, w, h);
      items.push(item);
      const pos = placement(item, w, h);
      positions.add([pos.x, pos.y].join(','));
      const { x, y, side } = placement({ ...item, size: 8 }, h, w);
      assert.ok(x >= side / 2 && x <= h - side / 2);
      assert.ok(y >= Math.max(100, side / 2) && y <= w - Math.max(100, side / 2));
    }
    assert.equal(positions.size, maximum);
    assert.deepEqual(restoreLayout(items), items);
  }
});
