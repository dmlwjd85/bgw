import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { lineIds } from './seekQuips.js';
import { loadVoice, saveVoice, loadPrefs, savePrefs, VOICE_KEY, MUSIC_KEY, SONG_KEY, SEEK_MUSIC_KEY, SEEK_SONG_KEY } from './songs.js';

const store = (init = {}) => {
  const data = { ...init };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => void (data[k] = String(v)), data };
};
const dir = new URL('./voice/', import.meta.url);

test('숨은 인물 멘트 110줄마다 목소리 파일이 하나씩 있고, 남는 파일은 없다', () => {
  const ids = [...lineIds.normal, ...lineIds.quick, ...lineIds.last];
  assert.equal(ids.length, 110);
  const files = readdirSync(dir).filter((f) => f.endsWith('.mp3'));
  assert.deepEqual(files.map((f) => f.replace('.mp3', '')).sort(), [...ids].sort());
});

test('목소리 파일은 짧고 작은 mp3이다(웹에서 한 줄씩 불러온다)', () => {
  let total = 0;
  for (const f of readdirSync(dir)) {
    const size = statSync(new URL(f, dir)).size;
    total += size;
    assert.ok(size > 4000 && size < 60000, f + ' 크기 ' + size);
    const head = readFileSync(new URL(f, dir)).subarray(0, 3);
    assert.ok((head[0] === 0xff && (head[1] & 0xe0) === 0xe0) || head.toString('latin1') === 'ID3', f + ' mp3 머리');
  }
  assert.ok(total < 4 * 1024 * 1024, '전체 ' + total);
});

test('목소리 켬/끔은 새 저장 키를 쓰고 기본은 켜짐이며, 기존 저장값은 건드리지 않는다', () => {
  assert.equal(VOICE_KEY, 'hidden-voice');
  assert.ok(![MUSIC_KEY, SONG_KEY, SEEK_MUSIC_KEY, SEEK_SONG_KEY, 'lens-stamps'].includes(VOICE_KEY));
  assert.equal(loadVoice(store()), true);
  const s = store({ 'lens-stamps': '{"spot0":3}' });
  savePrefs(s, { music: false, song: '2' }, true);
  saveVoice(s, false);
  assert.equal(loadVoice(s), false);
  assert.equal(s.data['lens-stamps'], '{"spot0":3}');
  assert.deepEqual(loadPrefs(s, true), { music: false, song: '2' });
  saveVoice(s, true);
  assert.equal(loadVoice(s), true);
  assert.equal(loadVoice({ getItem() { throw new Error('막힘'); } }), true);
});

test('재생기: 새 목소리는 앞 목소리를 멈추고, 목소리 동안 배경음악을 낮추고, 화면을 나가면 멈춘다', () => {
  const src = readFileSync(new URL('./sound.js', import.meta.url), 'utf8');
  assert.match(src, /export async function playVoice/);
  assert.match(src, /export function stopVoice/);
  assert.match(src, /DUCK_LEVEL = 0\.[3-6]/);
  const play = src.slice(src.indexOf('export async function playVoice'));
  assert.ok(play.indexOf('stopVoice()') < play.indexOf('createBufferSource'), '새 목소리 전에 앞 목소리를 멈춰야 해요');
  assert.match(play, /duck\(true/);
  const main = readFileSync(new URL('./main.jsx', import.meta.url), 'utf8');
  assert.match(main, /pagehide/);
  assert.match(main, /stopVoice\(\);\n\s+stopMusic\(\);/);
  assert.match(main, /import\.meta\.glob\('\.\/voice\/\*\.mp3'/);
});

test('목소리 파일은 서비스 워커가 미리 저장하지 않는다', () => {
  const sw = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
  assert.ok(!/caches\.|cache\.addAll|\.mp3/.test(sw));
});
