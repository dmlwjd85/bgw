import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APP_BUILD, PUBLIC_SITE, pageHref, shareRoot } from './app-shell.js';

test('테스트와 웹 빌드는 앱용이 아니다', () => {
  assert.equal(APP_BUILD, false);
  assert.equal(PUBLIC_SITE, 'https://dmlwjd85.github.io/bgw/');
});

test('웹에서는 주소를 건드리지 않는다', () => {
  assert.equal(pageHref('./mafia/'), './mafia/');
  assert.equal(pageHref('./mafia/?room=1234#play', false), './mafia/?room=1234#play');
});

test('앱에서는 폴더 주소에 index.html 을 붙인다', () => {
  assert.equal(pageHref('./mafia/', true), './mafia/index.html');
  assert.equal(pageHref('./gems/dhs/', true), './gems/dhs/index.html');
  assert.equal(pageHref('/', true), '/index.html');
  assert.equal(pageHref('/mafia/?room=1234#play', true), '/mafia/index.html?room=1234#play');
  assert.equal(pageHref('/gostop/#lobby', true), '/gostop/index.html#lobby');
  // 이미 파일을 가리키거나 폴더가 아니면 그대로 둔다
  assert.equal(pageHref('/mafia/index.html?room=1', true), '/mafia/index.html?room=1');
  assert.equal(pageHref('#top', true), '#top');
  assert.equal(pageHref('https://example.org/a/?b=/c/', true), 'https://example.org/a/index.html?b=/c/');
});

test('초대 주소: 웹은 지금 사이트, 앱은 공개 사이트', () => {
  assert.equal(shareRoot('/bgw/mafia/', 'https://dmlwjd85.github.io', false), 'https://dmlwjd85.github.io/bgw/mafia/');
  assert.equal(shareRoot('/bgw/gostop/index.html', 'http://192.168.0.5:3000', false), 'http://192.168.0.5:3000/bgw/gostop/');
  assert.equal(shareRoot('/mafia/', 'https://localhost', true), 'https://dmlwjd85.github.io/bgw/mafia/');
  assert.equal(shareRoot('/gems/dhs/index.html', 'https://localhost', true), 'https://dmlwjd85.github.io/bgw/gems/dhs/');
  assert.equal(shareRoot('/rr/', 'capacitor://localhost', true, 'https://example.org/site'), 'https://example.org/site/rr/');
});
