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

test('스토어 앱에서는 게임 주소가 index.html 로 끝난다', () => {
  const web = hubRows().filter((row) => row.href);
  const app = hubRows(undefined, undefined, true).filter((row) => row.href);
  assert.equal(app.length, web.length);
  for (const row of web) assert.equal(row.href.endsWith('/'), true);
  for (const row of app) assert.equal(row.href.endsWith('/index.html'), true);
  assert.equal(app.find((row) => row.id === 'dhs').href, './gems/dhs/index.html');
});
