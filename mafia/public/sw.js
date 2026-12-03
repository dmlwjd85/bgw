/*
 * 우리 반 마피아 서비스 워커.
 * 늘 인터넷에서 먼저 받아 오고(새 버전이 바로 보이게), 받은 것은 보관해 두었다가
 * 인터넷이 끊겼을 때만 보관본을 보여 준다. 다른 사이트(Firebase 등) 요청은 건드리지 않는다.
 */
const CACHE = 'mafia-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((hit) => hit || (request.mode === 'navigate' ? caches.match(new URL('./', self.registration.scope).href) : undefined) || Response.error()),
      ),
  );
});
