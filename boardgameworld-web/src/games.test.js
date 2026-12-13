import test from 'node:test';
import assert from 'node:assert/strict';
import { games, hubRows } from './games.js';

test('허브는 배열 순서를 따르고 준비 중은 맨 아래에 남는다', () => {
  assert.deepEqual(
    hubRows().map((row) => row.id),
    ['mafia', 'gostop', 'hockey', 'lens', 'aquarium', 'gems', 'dhs', 'chess', 'soon']
  );
  for (const game of games) {
    if (game.href.startsWith('#')) continue;
    assert.equal(game.href.startsWith('./'), true);
    assert.equal(game.href.includes('://'), false);
  }
  const withNew = [...games, { id: 'omok', name: '오목', blurb: '2명', href: './omok/' }];
  assert.deepEqual(
    hubRows(withNew).map((row) => row.id),
    ['mafia', 'gostop', 'hockey', 'lens', 'aquarium', 'gems', 'dhs', 'chess', 'omok', 'soon']
  );
});

test('인원에 맞는 게임만 보여 주고 준비 중인 게임은 전체에서만 보인다', () => {
  const ids = (mode) => hubRows(games, undefined, mode).map((g) => g.id);
  assert.deepEqual(ids('solo'), ['gostop', 'hockey', 'lens', 'aquarium', 'gems', 'dhs', 'chess']);
  assert.deepEqual(ids('pair'), ['gostop', 'hockey', 'lens', 'gems', 'dhs', 'chess']);
  assert.deepEqual(ids('group'), ['mafia', 'gostop', 'lens', 'gems', 'dhs']);
});
