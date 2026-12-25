import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fullButton, fullSupported, places } from './fullscreen.js';

test('떠 있는 단추는 오른쪽 위부터 찾고, 모든 자리가 화면 안에 있다', () => {
  for (const [w, h] of [[390, 844], [844, 390], [320, 568], [1920, 1080]]) {
    const all = places({ x: 0, y: 0, w, h });
    assert.deepEqual(all[0], [w - 48, 8]);
    assert.ok(all.every(([x, y]) => x >= 0 && y >= 0 && x + 40 <= w && y + 40 <= h));
  }
  assert.deepEqual(places({ x: 100, y: 50, w: 300, h: 200 })[0], [352, 58]);
});

test('줄에 넣는 단추는 누름을 받는 표시와 읽어 줄 이름이 있다', () => {
  const html = fullButton('quiet', '전체 화면');
  assert.match(html, /data-fullscreen/);
  assert.match(html, /aria-label="전체 화면 켜고 끄기"/);
});

test('전체 화면을 못 켜는 기기를 알아본다', () => {
  assert.equal(fullSupported({}), false);
  assert.equal(fullSupported({ webkitFullscreenEnabled: true }), true);
});

test('게임을 여는 모든 첫 파일이 전체 화면 단추를 부른다', () => {
  const web = '../boardgameworld-web/src/';
  for (const file of [web + 'main.jsx', web + 'lens/main.jsx', web + 'mansion/main.js', web + 'hockey/main.js', web + 'pond/main.js', '../chess/src/entry.ts', '../gems/src/start.ts', '../mafia/src/main.ts', '../rr/src/main.ts'])
    assert.match(readFileSync(new URL(file, import.meta.url), 'utf8'), /setupFullscreen\(/, file);
});
