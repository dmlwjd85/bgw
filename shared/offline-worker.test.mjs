import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const worker = readFileSync(new URL('./offline-worker.js', import.meta.url), 'utf8');
const base = 'https://example.org/bgw/';
const abc = 'ba7816bf8f01cfea414140de'; // first 12 bytes of SHA-256("abc")

async function setup(game, files, media = []) {
  const scope = base + (game === 'hub' ? '' : game + '/');
  const listeners = {};
  const stores = new Map([['unrelated', new Map()]]);
  const cacheStorage = {
    keys: async () => [...stores.keys()],
    delete: async key => stores.delete(key),
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const data = stores.get(name);
      return {
        keys: async () => [...data.keys()].map(url => new Request(url)),
        async addAll(list) {
          for (const item of list) {
            const url = item.url || item;
            data.set(url, new Response(url));
          }
        },
        match: async key => data.get(key)?.clone(),
        put: async (key, value) => data.set(key, value),
        delete: async request => data.delete(request.url),
      };
    },
  };
  const self = {
    location: { href: scope + 'sw.js' },
    addEventListener: (key, fn) => { listeners[key] = fn; },
    skipWaiting() {},
    clients: { claim() {} },
  };
  const downloads = [];
  const fetch = async url => {
    downloads.push(url);
    const broken = url === scope + 'bad.mp3' && downloads.filter(u => u === url).length === 1;
    return new Response(broken ? 'xyz' : 'abc');
  };
  const manifest = { game, files, revision: 'test', media };
  new Function('self', 'manifest', 'caches', 'fetch', 'crypto', worker)(self, manifest, cacheStorage, fetch, webcrypto);
  function dispatch(type, event = {}) {
    let task;
    const track = promise => { task = promise; };
    listeners[type]({ ...event, respondWith: track, waitUntil: track });
    return task;
  }
  await dispatch('install');
  await dispatch('activate');
  assert.ok(stores.has('unrelated'));
  return {
    downloads,
    get: (path, options) => dispatch('fetch', { request: new Request(scope + path, options) }),
    async pack(save = false) {
      const messages = [];
      const port = { postMessage: data => messages.push(data), close() {} };
      await dispatch('message', { data: { type: 'bgw-pack-v1', save }, ports: [port] });
      return messages.at(-1);
    },
  };
}

test('six game routes load from their own caches without contacting the network', async () => {
  for (const [game, routes] of Object.entries({
    hub: ['', 'hockey/', 'aquarium/', 'lens/', 'mansion/'],
    mafia: [''], gems: ['dhs/'], chess: [''],
  })) {
    const { get, downloads, pack } = await setup(game, routes.map(path => path + 'index.html'));
    for (const path of routes) {
      const page = await get(path + '?room=1234');
      const scope = base + (game === 'hub' ? '' : game + '/');
      assert.equal(await page.text(), scope + path + 'index.html');
    }
    assert.equal((await pack()).ready, true);
    assert.equal(get('rooms.json'), undefined);
    assert.equal(get('index.html', { method: 'POST' }), undefined);
    if (game === 'gems') assert.equal(get(''), undefined);
    assert.equal(downloads.length, 0);
  }
});

test('a corrupt download is retried alone and audio can seek offline', async () => {
  const { pack, get, downloads } = await setup('hub', ['index.html'], [
    ['ok.mp3', 3, abc], ['bad.mp3', 3, abc],
  ]);
  assert.equal((await pack()).left, 6);
  assert.equal((await pack(true)).error, 'retry');
  assert.equal((await pack()).left, 3);
  assert.equal((await pack(true)).ready, true);
  assert.equal((await pack()).ready, true);
  const chunk = await get('ok.mp3', { headers: { range: 'bytes=1-2' } });
  assert.equal(chunk.status, 206);
  assert.equal(chunk.headers.get('Content-Range'), 'bytes 1-2/3');
  assert.equal(await chunk.text(), 'bc');
  assert.equal((await get('ok.mp3', { headers: { range: 'bytes=3-' } })).status, 416);
  assert.equal(downloads.length, 3);
  assert.equal(downloads.filter(url => url === base + 'ok.mp3').length, 1);
});
