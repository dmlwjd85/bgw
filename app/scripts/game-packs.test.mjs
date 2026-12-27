import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { dependencies } from './game-packs.mjs';

test('동적 모듈과 공유 파일은 포함하고 다른 게임은 제외한다', () => {
  const manifest = {
    a: { file: 'a.js', imports: ['common'], dynamicImports: ['multiplayer'] },
    b: { file: 'b.js', imports: ['common'] },
    common: { file: 'shared.js', css: ['shared.css'], assets: ['photo.webp'] },
    multiplayer: { file: 'online.js', imports: ['common', 'a'] },
  };
  assert.deepEqual([...dependencies(manifest, 'a')], ['a.js', 'shared.js', 'shared.css', 'photo.webp', 'online.js']);
  assert.throws(() => dependencies(manifest, 'unknown'));
});

const www = new URL('../www/', import.meta.url);
const feed = new URL('../../pages/mobile/v1/', import.meta.url);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('실제 앱 빌드에 빠진 게임이나 외부 주소, 초대 전용 게임이 없다', () => {
  const index = JSON.parse(readFileSync(new URL('mobile/catalog.json', www)));
  assert.deepEqual(Object.keys(index.games).sort(), ['aquarium', 'chess', 'dhs', 'hockey', 'lens', 'mafia', 'mansion']);
  assert.match(index.compatibility, /^[0-9a-f]{64}$/);
  for (const [id, digest] of Object.entries(index.games)) {
    const bytes = readFileSync(new URL('mobile/' + id + '.json', www));
    assert.equal(hash(bytes), digest);
    const files = JSON.parse(bytes);
    const entry = (id === 'dhs' ? 'gems/dhs' : id) + '/index.html';
    const html = readFileSync(new URL(entry, www), 'utf8');
    assert.ok(files[entry] && html.includes('window.__bgwBoot'));
    assert.ok(!html.includes('bichumReady'));
    for (const [, path] of html.matchAll(/(?:href|src)="\/([^"]+\.(?:js|css))"/g)) assert.ok(files[path], path);
    for (const [path, [sha, size]] of Object.entries(files)) {
      assert.doesNotMatch(path, /(^rr\/|invite-assets|^gems\/index.html|^chess\/engine\/|\.wasm$|\.dex$|\.so$|\.jar$|\.apk$)/);
      const data = readFileSync(new URL(path, www));
      assert.equal(data.length, size);
      assert.equal(hash(data), sha);
    }
  }
});

test('발행할 목록의 모든 파일은 올바른 해시로 열 수 있다', { skip: !existsSync(new URL('catalog.json', feed)) }, () => {
  const catalog = JSON.parse(readFileSync(new URL('catalog.json', feed)));
  const get = digest => {
    const data = readFileSync(new URL('files/' + digest + '.bin', feed));
    assert.equal(hash(data), digest);
    return data;
  };
  for (const digest of Object.values(catalog.games)) {
    const files = JSON.parse(get(digest));
    for (const [path, [sha, size, shared]] of Object.entries(files)) {
      const data = shared ? readFileSync(new URL('../../' + path, feed)) : get(sha);
      assert.equal(data.length, size);
      assert.equal(hash(data), sha);
    }
  }
});
