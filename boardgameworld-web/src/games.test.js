import test from 'node:test';
import assert from 'node:assert/strict';
import { games, hubRows } from './games.js';

test('허브는 배열 순서를 따르고 스티커북은 준비 중 다음, 맨 아래에 남는다', () => {
  assert.deepEqual(hubRows().map((row) => row.id), ['mafia', 'rr', 'classic', 'soon', 'siha']);
  assert.equal(games.find((game) => game.id === 'siha').pinBottom, true);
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
    'classic',
    'omok',
    'soon',
    'siha'
  ]);
});
