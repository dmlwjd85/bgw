/* global manifest */
// The hub and Mafia share an origin with other apps. Only own our exact URL set.
const base = new URL('./', self.location.href);
const prefix = 'bgw:' + base.pathname + ':' + manifest.game + ':';
const name = prefix + manifest.revision;
const urls = new Set(manifest.files.map(file => new URL(file, base).href));
const index = new URL('index.html', base).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name);
    // addAll commits atomically. A failed update leaves the working version intact.
    await cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== name).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  // The URL bar keeps the actual room number. Only the static HTML is shared.
  let key = url.href;
  if (request.mode === 'navigate' && (url.pathname === base.pathname || url.pathname === base.pathname + 'index.html')) {
    key = index;
  }
  if (!urls.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(name);
    const response = await cache.match(key);
    if (!response) return fetch(request);
    const range = request.headers.get('range');
    if (!range) return response;
    // Audio elements request partial content even for short voice clips.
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
  })());
});
