/* global manifest */
// Never match outside this build's explicit file list. No room data, network
// credentials, payment responses or other sites enter the offline cache.
const base = new URL('./', self.location.href);
const prefix = 'bgw:' + base.pathname + ':' + manifest.game + ':';
const name = prefix + manifest.revision;
const mediaCache = prefix + 'media';
const urls = new Set(manifest.files.map(file => new URL(file, base).href));
const media = new Map(manifest.media.map(([file, bytes, hash]) => {
  const url = new URL(file, base).href;
  return [url, { url, bytes, key: url + '?bgw=' + hash, hash }];
}));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name);
    await cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== name && k !== mediaCache).map(k => caches.delete(k)));
    const cache = await caches.open(mediaCache);
    const keep = new Set([...media.values()].map(file => file.key));
    for (const request of await cache.keys()) {
      if (!keep.has(request.url)) await cache.delete(request);
    }
    await self.clients.claim();
  })());
});

async function saveFile(cache, file) {
  const response = await fetch(file.url, { cache: 'no-cache' });
  if (!response.ok) throw new Error('download');
  const bytes = await response.clone().arrayBuffer();
  const sha = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hash = Array.from(sha.slice(0, 12), b => b.toString(16).padStart(2, '0')).join('');
  if (bytes.byteLength !== file.bytes || hash !== file.hash) throw new Error('changed');
  await cache.put(file.key, response);
}

// Each completed file survives a lost connection or tab closure. Limit concurrent
// requests so an active game and its sounds can still load on mobile devices.
async function saveMedia(cache, missing, progress) {
  let cursor = 0;
  let failure;
  async function next() {
    while (!failure && cursor < missing.length) {
      const file = missing[cursor++];
      try {
        await saveFile(cache, file);
        progress(file.bytes);
      } catch (err) {
        failure = err;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(6, missing.length) }, next));
  if (failure) throw failure;
}

async function handlePack(save, port) {
  try {
    const core = await caches.open(name);
    const entries = new Set((await core.keys()).map(item => item.url));
    const missingCore = [...urls].filter(url => !entries.has(url));
    if (save && missingCore.length) await core.addAll(missingCore);
    const cache = await caches.open(mediaCache);
    const keys = new Set((await cache.keys()).map(item => item.url));
    const missing = [...media.values()].filter(file => !keys.has(file.key));
    let left = missing.reduce((n, file) => n + file.bytes, 0);
    const ready = !missingCore.length && !missing.length;
    if (!save) {
      port.postMessage({ done: true, ready, left });
      return;
    }
    port.postMessage({ left });
    await saveMedia(cache, missing, bytes => {
      left -= bytes;
      port.postMessage({ left });
    });
    port.postMessage({ done: true, ready: true, left: 0 });
  } catch (err) {
    port.postMessage({ error: err.name === 'QuotaExceededError' ? 'quota' : 'retry' });
  } finally {
    port.close();
  }
}

self.addEventListener('message', event => {
  if (event.data?.type !== 'bgw-pack-v1' || !event.ports[0]) return;
  event.waitUntil(handlePack(event.data.save === true, event.ports[0]));
});

async function readAsset(request, key, file) {
  const cache = await caches.open(file ? mediaCache : name);
  const response = await cache.match(file ? file.key : key);
  if (!response) return fetch(request);
  const range = request.headers.get('range');
  if (!range) return response;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return response;
  const blob = await response.blob();
  const start = Number(match[1]);
  const end = Math.min(blob.size - 1, match[2] ? Number(match[2]) : blob.size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': blob.type,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + blob.size,
    },
  });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  // Match each game's own index. A deep link keeps its original room parameters.
  const key = url.origin + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
  const file = media.get(key);
  if (file || urls.has(key)) event.respondWith(readAsset(request, key, file));
});
