// The web edition runs inside Bichum's first-party session. No account data is exchanged.
(() => {
  if (location.hostname !== 'dmlwjd85.github.io') return;
  const site = 'https://bichum.net';
  const link = new URL('/playground/', site);
  const game = 'boardgame';
  const play = (() => {
    const parts = location.pathname.split('/').filter(p => p && p !== 'index.html');
    if (parts[1] === 'chess' && location.hash === '#janggi') return 'janggi';
    return parts[2] || parts[1] || '';
  })();
  link.searchParams.set('game', game);
  if (play) link.searchParams.set('play', play);
  const params = new URLSearchParams(location.search);
  for (const key of ['join', 'room']) {
    const code = params.get(key);
    if (code && /^[A-Za-z0-9-]{1,32}$/.test(code)) link.searchParams.set(key, code);
  }
  if (params.get('role') === 'host') link.searchParams.set('role', 'host');
  if (/^#(learn|watch|practice|host|rooms|play|solo|classic)$/.test(location.hash)) {
    link.searchParams.set('view', location.hash.slice(1));
  }
  const root = document.documentElement;
  root.inert = true;
  root.style.visibility = 'hidden';
  if (window === top) {
    location.replace(link.href);
    return;
  }

  let active = false;
  function ready() {
    if (parent === top) parent.postMessage({ type: 'bichum:ready', game, play }, site);
  }
  addEventListener('message', event => {
    const data = event.data;
    if (event.source !== parent || parent !== top || event.origin !== site) return;
    if (data?.type !== 'bichum:enter' || data.game !== game || data.play !== play) return;
    root.inert = false;
    root.style.removeProperty('visibility');
    active = true;
  });
  addEventListener('pagehide', () => {
    active = false;
    root.inert = true;
    root.style.visibility = 'hidden';
  });
  addEventListener('pageshow', ready);
  addEventListener('bichum:finish', () => {
    if (active) parent.postMessage({ type: 'bichum:finish', game, play }, site);
  });
  ready();
})();
