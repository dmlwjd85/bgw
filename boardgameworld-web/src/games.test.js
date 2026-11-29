import test from 'node:test';
import assert from 'node:assert/strict';
import { comingSoon, games } from './games.js';

test('허브 카드는 상대 경로로 스티커북, 마피아, 룰렛에 연결된다', () => {
  assert.deepEqual(games.map((game) => [game.id, game.href]), [
    ['siha', './siha/'],
    ['mafia', './mafia/'],
    ['rr', './rr/']
  ]);
  for (const game of games) {
    assert.equal(game.href.startsWith('./'), true);
    assert.equal(game.href.includes('://'), false);
    assert.ok(game.name && game.blurb && game.meta);
  }
  assert.equal(games.find((game) => game.id === 'mafia').images.length, 2);
  assert.equal(games.find((game) => game.id === 'rr').images.length, 2);
  assert.equal(comingSoon.name, '준비 중');
});
