import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { lensStorage, songs, seekSongs, loadPrefs, savePrefs, MUSIC_KEY, SONG_KEY } from './songs.js';

const store = (init = {}) => {
  const data = { ...init };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => void (data[k] = String(v)), data };
};

test('배경음악은 곡 3개이고 처음엔 켜져 있다', () => {
  assert.equal(songs.length, 3);
  assert.deepEqual(loadPrefs(store()), { music: true, song: '1' });
});

test('켬/끔과 고른 곡이 저장되고, 이상한 값은 무시한다', () => {
  const s = store();
  savePrefs(s, { music: false, song: '3' });
  assert.deepEqual(loadPrefs(s), { music: false, song: '3' });
  assert.deepEqual(loadPrefs(store({ [MUSIC_KEY]: 'on', [SONG_KEY]: '9' })), { music: true, song: '1' });
  assert.deepEqual(loadPrefs({ getItem() { throw new Error('막힘'); } }), { music: true, song: '1' });
});

test('기존 저장 키(lens-stamps)와 겹치지 않는다', () => {
  assert.ok(![MUSIC_KEY, SONG_KEY].includes('lens-stamps'));
  const s = store({ 'lens-stamps': '{"spot0":3}' });
  savePrefs(s, { music: true, song: '2' });
  assert.equal(s.data['lens-stamps'], '{"spot0":3}');
});

test('소리 파일은 웹에 올릴 만한 mp3이고, 앱 설치용 서비스 워커는 mp3를 저장하지 않는다', () => {
  const dir = new URL('./', import.meta.url);
  const files = readdirSync(dir).filter((f) => /^bgm-\d+\.mp3$/.test(f));
  for (const f of files) {
    const size = statSync(new URL(f, dir)).size;
    assert.ok(size > 500000 && size < 3 * 1024 * 1024, f + ' 크기 ' + size);
    const head = readFileSync(new URL(f, dir)).subarray(0, 4);
    assert.ok((head[0] === 0xff && (head[1] & 0xe0) === 0xe0) || head.toString('latin1').startsWith('ID3'), f + ' mp3 머리');
    assert.ok(songs.some(([id]) => f === 'bgm-' + id + '.mp3'), f + ' 목록에 없는 파일');
  }
  const sw = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
  assert.ok(!/caches\.|cache\.addAll|\.mp3/.test(sw), 'sw.js가 파일을 저장하면 안 돼요');
});

test('배경음악 재생기는 loop 재생·낮은 음량·정리(stop)를 갖추고 있다', () => {
  const src = readFileSync(new URL('./sound.js', import.meta.url), 'utf8');
  assert.match(src, /source\.loop = true/);
  assert.match(src, /MUSIC_LEVEL = 0\.1\d?;/);
  assert.match(src, /export function stopMusic/);
  const main = readFileSync(new URL('./main.jsx', import.meta.url), 'utf8');
  assert.match(main, /addEventListener\('pagehide'/);
  assert.match(main, /pointerdown/);
  assert.ok(existsSync(new URL('./sound.js', import.meta.url)));
});

test('숨은 인물 찾기 배경음악도 곡 3개이고, 틀린 그림 찾기와 저장값이 따로 저장된다', () => {
  assert.equal(seekSongs.length, 3);
  assert.deepEqual(loadPrefs(store(), true), { music: true, song: '1' });
  const s = store({ 'lens-stamps': '{"spot0":3}' });
  savePrefs(s, { music: false, song: '2' }, true);
  assert.deepEqual(loadPrefs(s, true), { music: false, song: '2' });
  assert.deepEqual(loadPrefs(s, false), { music: true, song: '1' });
  assert.equal(s.data['lens-stamps'], '{"spot0":3}');
  const dir = new URL('./', import.meta.url);
  for (const n of [1, 2, 3]) {
    const f = 'seek-bgm-' + n + '.mp3';
    assert.ok(existsSync(new URL(f, dir)), f);
    const size = statSync(new URL(f, dir)).size;
    assert.ok(size > 500000 && size < 3 * 1024 * 1024, f + ' 크기 ' + size);
  }
});

test('교차 사이트 저장소가 차단된 창에서도 한눈탐정이 열리고 현재 판의 설정을 쓴다', () => {
  const scope = { get localStorage() { throw new DOMException('blocked', 'SecurityError'); } };
  const temp = lensStorage(scope);
  assert.equal(loadPrefs(temp).music, true);
  savePrefs(temp, { music: false, song: songs[0][0] });
  assert.equal(loadPrefs(temp).music, false);
  assert.equal(loadPrefs(lensStorage(scope)).music, true);
  const allowed = store();
  assert.equal(lensStorage({ localStorage: allowed }), allowed);
});
