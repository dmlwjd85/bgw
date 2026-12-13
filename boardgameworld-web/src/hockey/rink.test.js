import test from 'node:test';
import assert from 'node:assert/strict';
import { Rink, step, W, H, mid, rail, goal, mallet, disk } from './rink.js';

function game() {
  const g = new Rink();
  g.arm(0);
  assert.equal(g.state, 'ready');
  g.arm(1);
  assert.equal(g.state, 'count');
  for (let i = 0; i < 2.5 / step; i++) g.tick();
  assert.equal(g.state, 'live');
  return g;
}
test('한 손은 한쪽 진영에서만 움직인다', () => {
  const g = new Rink();
  g.aim(0, -100, H);
  g.aim(1, W + 200, -5);
  for (let i = 0; i < 120; i++) g.tick();
  assert.equal(g.bats[0].y, mid - mallet);
  assert.equal(g.bats[1].y, mid + mallet);
  assert.equal(g.bats[0].x, rail + mallet);
  assert.equal(g.bats[1].x, W - rail - mallet);
});
test('최고 속도로 마주치는 말렛과 퍽은 서로 통과하지 않는다', () => {
  const g = game();
  Object.assign(g.puck, { x: W / 2, y: mid - 120, vx: 0, vy: -2500 });
  g.aim(0, W / 2, mid);
  for (let i = 0; i < 15; i++) g.tick();
  assert.equal(g.last, 0);
  assert.ok(g.puck.vy > 2000);
  assert.ok(g.puck.y >= g.bats[0].y + mallet + disk - 0.01);
});
test('골대 기둥에 걸친 슛과 옆 벽은 반사한다', () => {
  const g = game();
  Object.assign(g.puck, { x: W / 2 + goal - 12, y: 105, vx: 0, vy: -2450 });
  for (let i = 0; i < 5; i++) g.tick();
  assert.ok(g.puck.vy > 0);
  assert.deepEqual(g.score, [0, 0]);
  Object.assign(g.puck, { x: rail + disk + 1, y: mid, vx: -2200, vy: 0 });
  g.tick();
  assert.ok(g.puck.vx > 2000 && g.puck.vx < 2200);
});
test('상대편 골라인을 지나야 득점하며 한 번만 기록한다', () => {
  const g = game();
  for (const i of [0, 1]) {
    Object.assign(g.puck, { x: W / 2, y: i ? 50 : H - 50, vx: 0, vy: i ? -2400 : 2400 });
    for (let n = 0; n < 12; n++) g.tick();
    assert.equal(g.state, 'goal');
    assert.equal(g.score[i], 1);
    for (let n = 0; n < 670; n++) g.tick();
    assert.equal(g.state, 'live');
  }
  g.target = 2;
  Object.assign(g.puck, { x: W / 2, y: 50, vx: 0, vy: -2400 });
  for (let n = 0; n < 1000; n++) g.tick();
  assert.deepEqual(g.score, [1, 2]);
  assert.equal(g.state, 'won');
  g.restart();
  assert.equal(g.state, 'ready');
  assert.deepEqual(g.score, [0, 0]);
});
test('빠르게 방향을 바꿔도 오래 플레이하는 동안 수치와 경계가 안정적이다', () => {
  const g = game();
  for (let n = 0; n < 45000; n++) {
    if (g.state === 'won') {
      g.restart();
      g.arm(0);
      g.arm(1);
    }
    g.robot(n * step);
    g.aim(1, W * (0.5 + 0.57 * Math.cos(n * 0.015)), mid * (1.5 + 0.53 * Math.sin(n * 0.027)));
    g.tick();
    const p = g.puck;
    assert.ok(p.x >= rail && p.x <= W - rail && p.y >= -disk && p.y <= H + disk);
    assert.ok(Math.hypot(p.vx, p.vy) < 2750);
  }
});

test('두 사람이 한 프레임 안에 크게 밀어도 입력 즉시 각 말렛이 손을 따라간다', () => {
  const g = game();
  for (const i of [0, 1]) {
    const y = i ? H - 260 : 260;
    g.drag(i, rail + mallet, y, 1 / 120);
    g.drag(i, W - rail - mallet, y, 1 / 120);
    assert.ok(Math.abs(g.bats[i].x - (W - rail - mallet)) < 1e-6);
    assert.equal(g.bats[i].y, y);
  }
  g.tick();
  for (const b of g.bats) assert.ok(Math.abs(b.x - (W - rail - mallet)) < 1e-6);
});
test('한 프레임 안의 왕복 스와이프도 이동 중 퍽을 치며 타격은 한 번만 발생한다', () => {
  const g = game();
  let hits = 0;
  g.event = (kind) => {
    if (kind === 'hit') hits++;
  };
  Object.assign(g.puck, { x: W / 2, y: 520, vx: 0, vy: 0 });
  g.drag(0, W / 2, mid, 1 / 120);
  assert.equal(g.last, 0);
  assert.ok(g.puck.vy > 2000 && g.puck.vy <= 2540);
  g.drag(0, W / 2, 260, 1 / 120);
  assert.equal(hits, 1);
  assert.equal(g.bats[0].vy, 0);
});
test('빠른 드래그도 퍽을 옆벽 너머로 밀거나 정지된 판을 움직이지 않는다', () => {
  const g = game();
  Object.assign(g.puck, { x: 240, y: 260, vx: 0, vy: 0 });
  g.drag(0, 0, 260, 1 / 120);
  assert.ok(g.puck.x >= rail + disk);
  assert.ok(g.bats[0].x > g.puck.x);
  g.point(1);
  const stopped = structuredClone(g.bats);
  g.drag(0, W, mid, 1 / 120);
  assert.deepEqual(g.bats, stopped);
});
test('네 귀퉁이에 눌러 둔 퍽은 반 초 안에 빠져나오고 점수는 그대로다', () => {
  for (const x of [85, W - 85])
    for (const y of [85, H - 85])
      for (const held of [true, false]) {
        const g = game(),
          i = Number(y > mid);
        Object.assign(g.puck, { x, y, vx: 0, vy: 0 });
        g.drag(i, x, y, 1 / 60);
        for (let n = 0; n < 150; n++) {
          if (held && n % 4 === 0) g.drag(i, x, y, 1 / 75);
          g.tick();
        }
        assert.ok(Math.hypot(g.puck.x - x, g.puck.y - y) > 108, JSON.stringify([g.puck, g.bats[i]]));
        assert.deepEqual(g.score, [0, 0]);
      }
});
test('둥근 모서리의 정면 충돌은 즉시 반사된다', () => {
  const g = game();
  Object.assign(g.puck, { x: 107, y: 107, vx: -1520, vy: -1520 });
  g.tick();
  assert.ok(g.puck.vx > 1400 && g.puck.vy > 1400);
});
test('연속 터치로 모서리를 비스듬히 막아도 탈출 통로가 유지된다', () => {
  for (let x = 128; x <= 262; x += 5)
    for (let y = 128; y <= 262; y += 5) {
      const g = new Rink();
      g.state = 'live';
      Object.assign(g.puck, { x: 85, y: 85 });
      let best = 0;
      for (let i = 0; i < 300; i++) {
        if (i % 3 === 0) g.drag(0, x, y, 1 / 100);
        g.tick();
        best = Math.max(best, g.puck.x, g.puck.y);
      }
      assert.ok(best >= 208, x + ',' + y);
    }
});
test('끝판왕은 벽 반사를 예측하며 난이도별 속도 제한과 진영을 지킨다', () => {
  for (const [i, speed] of [720, 945, 2320].entries()) {
    const g = game();
    g.level = i;
    Object.assign(g.puck, { x: 790, y: 1000, vx: 1400, vy: -1050 });
    const b = g.bats[0];
    g.robot(0);
    assert.ok(Math.hypot(b.tx - b.x, b.ty - b.y) <= speed * step + 1e-8);
    assert.ok(b.ty <= mid - mallet);
    assert.equal(b.tx < b.x, i === 2);
  }
});
