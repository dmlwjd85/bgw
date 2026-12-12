import test from 'node:test';
import assert from 'node:assert/strict';
import { games, hubRows } from './games.js';

test('허브는 배열 순서를 따르고 준비 중은 맨 아래에 남는다', () => {
  assert.deepEqual(hubRows().map((row) => row.id), ['mafia', 'rr', 'gems', 'dhs', 'chess', 'gostop', 'classic', 'soon']);
  for (const game of games) {
    if (game.href.startsWith('#')) continue;
    assert.equal(game.href.startsWith('./'), true);
    assert.equal(game.href.includes('://'), false);
  }
  const withNew = [
    ...games,
    { id: 'omok', name: '오목', blurb: '2명', href: './omok/' }
  ];
  assert.deepEqual(hubRows(withNew).map((row) => row.id), [
    'mafia',
    'rr',
    'gems',
    'dhs',
    'chess',
    'gostop',
    'classic',
    'omok',
    'soon'
  ]);
});
