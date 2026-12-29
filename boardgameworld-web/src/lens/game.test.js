import test from 'node:test';
import assert from 'node:assert/strict';
import { badgeState, recordPicture } from '../detective/perfect.js';
import { badgePicture, themeAt, nextInTheme, initialLives, roomLives, myLives } from './themePlay.js';
import { count, duration, hit, layout, start, play, winner, score, expire, gameOver } from './game.js';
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
const game = (mode = 'solo') =>
  start(0, mode, mode === 'solo' ? [0] : mode === 'duel' ? [0, 1] : [0, 1, 2, 3], 1000, 24);
test('15개 테마 150장, 조선·중세 인물 찾기 40장과 명화 60장에 정답과 원화가 있고, 재도전하면 다른 문제가 나온다', () => {
  assert.equal(scenes.length, 250);
  assert.equal(new Set(scenes.map((s) => s.image)).size, 250);
  for (const [stage, scene] of scenes.entries()) {
    for (const src of [scene.image, ...scene.layers]) assert.ok(existsSync('public' + src), src);
    assert.equal(count(stage), 5);
    assert.ok(scene.spots.length > count(stage));
    let previous = [];
    const dealt = new Set();
    for (let seed = 0; seed < 30; seed++) {
      const g = start(stage, 'solo', [0], 0, seed, previous);
      const points = layout(g);
      assert.deepEqual(g.indices, start(stage, 'solo', [0], 0, seed, previous).indices);
      assert.equal(g.found.length, count(stage));
      assert.equal(new Set(points).size, count(stage));
      assert.ok(g.indices.some((i) => !previous.includes(i)));
      const id = [...g.indices].sort((a, b) => a - b).join(',');
      if (!scene.seek && previous.length === count(stage)) {
        assert.notEqual(id, [...previous].sort((a, b) => a - b).join(','));
      }
      dealt.add(id);
      previous = g.indices;
      let current = g;
      for (const [i, point] of points.entries()) {
        const { x, y, hitX, hitY } = point;
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100 && hitX > 0 && hitY > 0);
        assert.equal(hit(g, x, y), i);
        current = play(current, 0, i, 250);
      }
      assert.ok(current.done);
      assert.equal(current.lastFound, count(stage) - 1);
      assert.equal(score(current, 0), count(stage));
      assert.equal(expire(current, g.end), current);
    }
    if (!scene.seek) assert.ok(dealt.size > 1, scene.title);
  }
});
test('틀린 그림 찾기는 같은 직전 판을 두고 시드만 바꿔도 다른 5곳이 나오고, 그 조합은 방 안 모든 모드가 공유한다', () => {
  const id = (xs) => [...xs].sort((a, b) => a - b).join(',');
  for (const stage of [0, 15, 149, galleryStart, scenes.length - 1]) {
    assert.equal(scenes[stage].seek, undefined);
    assert.ok(scenes[stage].spots.length >= 6);
    const previous = start(stage, 'solo', [0], 0, 7).indices;
    const dealt = new Set();
    for (let seed = 0; seed < 16; seed++) {
      const solo = start(stage, 'solo', [0], 0, seed, previous);
      const duel = start(stage, 'duel', [0, 1], 0, seed, previous);
      const team = start(stage, 'team', [0, 1, 2, 3], 0, seed, previous);
      assert.equal(solo.indices.length, 5);
      assert.deepEqual(duel.indices, solo.indices);
      assert.deepEqual(team.indices, solo.indices);
      assert.notEqual(id(solo.indices), id(previous));
      dealt.add(id(solo.indices));
    }
    assert.ok(dealt.size > 1, scenes[stage].title);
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
test('광고 보상은 힌트를 한 번 더 주고, 게임 오버 뒤 하트 하나로 이어 한다', async () => {
  const { grantExtraHint, revive } = await import('./game.js');
  let g = game();
  g = play(g, 0, 'hint', 1050);
  assert.equal(play(g, 0, 'hint', 1060), g);
  g = grantExtraHint(g);
  assert.equal(g.hint, -1);
  g = play(g, 0, 'hint', 1070);
  assert.ok(g.hint >= 0);
  for (let i = 0; i < 3; i++) g = play(g, 0, -1, 2000 + i);
  assert.ok(g.done);
  g = revive(g, 5000);
  assert.equal(g.done, false);
  assert.deepEqual(g.lives, [1]);
});
test('힌트는 혼자 할 때 한 번만 30초를 쓰고, 오답은 세 번이면 종료된다', () => {
  let g = game();
  const end = g.end;
  g = play(g, 0, 'hint', 1050);
  assert.equal(g.end, end - 30000);
  assert.equal(play(g, 0, 'hint', 1060), g);
  for (let i = 0; i < 3; i++) g = play(g, 0, -1, 2000 + i);
  assert.ok(g.done);
  assert.deepEqual(g.lives, [0]);
});
test('남은 시간이 30초 이하면 힌트를 못 쓰고, 숨은 그림 찾기 힌트는 그대로 5초다', () => {
  const g = game();
  assert.equal(play(g, 0, 'hint', g.end - 30000), g);
  assert.ok(play(g, 0, 'hint', g.end - 30001).hint >= 0);
  const seekStage = scenes.findIndex((s) => s.seek);
  const seek = start(seekStage, 'solo', [0], 1000, 24);
  assert.equal(play(seek, 0, 'hint', 1050).end, seek.end - 5000);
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
  for (let j = 4; j < count(0); j++) g = play(g, j % 4, j, 1230);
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

test('명화의 정답은 화면 밖으로 나가거나 서로 겹치지 않고 형태와 명암만 바꾼다', () => {
  for (const { spots, title } of scenes.slice(galleryStart)) {
    assert.ok(spots.length >= 30, title);
    for (const [i, p] of spots.entries()) {
      assert.ok([0, 3, 4].includes(p.effect), title);
      assert.ok(p.x >= p.hitX && p.x <= 100 - p.hitX && p.y >= p.hitY && p.y <= 100 - p.hitY, title);
      for (const q of spots.slice(i + 1)) {
        assert.ok(Math.hypot((p.x - q.x) / p.hitX, (p.y - q.y) / p.hitY) >= 2, title);
      }
    }
  }
});

test('한 테마에서만 다음 그림으로 넘어가고 끝에서 처음으로 순환한다', () => {
  const groups = new Map();
  for (const [i] of scenes.entries()) {
    const theme = themeAt(i);
    assert.equal(themeAt(nextInTheme(i)).key, theme.key);
    assert.ok(theme.title);
    const group = groups.get(theme.key) || [];
    group.push(i);
    groups.set(theme.key, group);
  }
  assert.equal(groups.size, 23);
  for (const pictures of groups.values()) {
    assert.deepEqual(pictures.map(nextInTheme), [...pictures.slice(1), pictures[0]]);
    assert.ok(pictures.every(i => themeAt(i).first === pictures[0]));
  }
  assert.equal(nextInTheme(0), 15);
  assert.equal(nextInTheme(135), 0);
});
test('오답과 시간 초과 후 같은 테마의 다음 그림에 생명이 이어진다', () => {
  const first = game();
  const missed = play(first, 0, -1, first.begin + 1);
  const failed = expire(missed, first.end);
  assert.equal(gameOver(failed), false);
  const next = start(nextInTheme(0), 'solo', [0], 1000, 27, [], initialLives('solo',failed.lives[0]));
  assert.deepEqual(next.lives,[1]);
  assert.equal(gameOver(play(next,0,-1,next.begin+2)), true);
  assert.deepEqual(initialLives('duel',2),[2,2]);
});

test('각자 휴대폰으로 대결할 때 내 하트만 줄고 함께 찾을 때 남는 하트는 보존한다', () => {
  const players = ['a', 'b'];
  const lives = roomLives('duel', 3, [1]);
  assert.deepEqual(lives, [3,1]);
  const end = { mode:'duel', players, lives:[3,0] };
  assert.equal(myLives({ uid:'a' }, end, 0), 3);
  assert.equal(myLives({ uid:'b' }, end, 0), 0);
  const shared = roomLives('team', 3, [2,1]);
  assert.deepEqual(shared, [1]);
  assert.equal(myLives({ uid:'a' }, { mode:'team', lives:[0] }, 3 - shared[0]), 2);
});

test('완벽한 탐정은 23개 테마의 그림을 하나씩 빠짐없이 완성할 때만 받는다', () => {
  let book = {};
  for (let i = 0; i < scenes.length; i++) {
    const target = badgePicture(i);
    const { key, size, index } = target;
    assert.equal(size, ['seek','medieval'].includes(key) ? 20 : 10);
    const prior = badgeState(book, key, size);
    assert.equal(prior.count, index);
    assert.equal(prior.earned, false);
    book = recordPicture(book, target, 3, true);
    assert.equal(recordPicture(book, target, 3, true), book);
    assert.equal(badgeState(book, key, size).earned, index === size - 1);
    book = JSON.parse(JSON.stringify(book));
  }
  assert.equal(Object.values(book).filter(entry => entry === true).length, 23);
  assert.equal(recordPicture(book, badgePicture(0), 0, false), book);
});

test('마지막 그림에서 오답이나 시간 초과가 나면 도전만 초기화하고 다른 테마 기록은 지킨다', () => {
  let book = recordPicture({}, badgePicture(1), 3, true);
  for (let i = 0; i < 9; i++) book = recordPicture(book, badgePicture(i*15), 3, true);
  const last = badgePicture(135);
  assert.equal(recordPicture(book, last, 3, false), book);
  for (const completed of [true, false]) {
    const missed = recordPicture(book, last, 2, completed);
    assert.deepEqual(missed, { 'spot-1': [0] });
    assert.equal(recordPicture(missed, last, 1, true), missed);
    const retry = recordPicture(missed, last, 3, true);
    assert.deepEqual(retry['spot-0'], [9]);
  }
});
