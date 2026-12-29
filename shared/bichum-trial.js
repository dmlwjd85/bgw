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

  // Do not start the game until this tab has received its own save.
  const channel = crypto.randomUUID();
  let active = false;
  let start;
  window.bichumReady = new Promise(resolve => { start = resolve; });
  const send = (type, extra) => parent.postMessage({ type, game, play, channel, ...extra }, site);
  const themed = play === 'lens' || play === 'mansion';
  let approval;
  function mountThemes(data) {
    const hearts = data.hearts || {};
    let trialKey;
    window.bichumThemes = {
      paid: data.stars === true,
      trial: data.trial === true,
      left: key => hearts[key] || 0,
      async begin(key, title) {
        if (approval) return false;
        if (!data.stars) {
          if (data.trial && trialKey && key !== trialKey) {
            throw Error('무료 체험은 처음 고른 테마에서 이어 가요.');
          }
          trialKey = key;
          hearts[key] ||= 3;
          return true;
        }
        const request = crypto.randomUUID();
        return new Promise(resolve => {
          approval = { request, resolve, hearts };
          send('bichum:theme', { key, title, request });
        });
      },
      lose(key, remaining) {
        if (!hearts[key] || remaining >= hearts[key]) return;
        hearts[key] = remaining;
        if (data.stars) send('bichum:heart', { key, remaining });
      },
    };
  }
  const slots = new Map();
  let dirty = false;
  let timer;
  function publish(finished = false, detail = '') {
    if (!active || (!dirty && !finished)) return;
    clearTimeout(timer);
    dirty = false;
    send(finished ? 'bichum:finish' : 'bichum:save', { slots: Object.fromEntries(slots), detail });
  }
  function changed() {
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(publish, 160);
  }
  // The frame receives game fields only. Other settings, lobby identities,
  // network session keys and backups never leave this document.
  function mount(data) {
    const allowed = new Set(data.keys);
    const transient = new Map();
    const values = key => allowed.has(key) ? slots : transient;
    for (const [key, value] of Object.entries(data.slots)) {
      if (allowed.has(key) && typeof value === 'string') slots.set(key, value);
    }
    const storage = {
      get length() { return slots.size + transient.size; },
      key(n) { return [...slots.keys(), ...transient.keys()][n] ?? null; },
      getItem(key) { return values(key).get(key) ?? null; },
      setItem(key, value) {
        value = String(value);
        if (values(key).get(key) === value) return;
        values(key).set(key, value);
        if (allowed.has(key)) {
          changed();
          if (themed && key === play + '-perfect-v1') publish();
        }
      },
      removeItem(key) {
        if (values(key).delete(key) && allowed.has(key)) changed();
      },
      clear() { transient.clear(); if (slots.size) { slots.clear(); changed(); } },
    };
    Object.defineProperty(window, 'localStorage', { configurable: true, value: storage });
    window.bichumGuest = data.guest === true;
  }
  addEventListener('message', event => {
    const data = event.data;
    if (event.source !== parent || parent !== top || event.origin !== site) return;
    if (active && approval && data?.type === 'bichum:theme-result' && data.game === game &&
        data.play === play && data.channel === channel && data.request === approval.request) {
      const { resolve, hearts } = approval;
      approval = null;
      Object.assign(hearts, data.hearts);
      resolve(data.ok === true);
      return;
    }
    if (data?.type !== 'bichum:enter' || data.game !== game || data.play !== play || active) return;
    if (data.channel && data.channel !== channel) return;
    if (start) {
      if (data.channel && Array.isArray(data.keys) && data.slots) mount(data);
      if (themed && data.themePlay === 1) mountThemes(data);
      start();
      start = null;
    }
    active = true;
    root.inert = false;
    root.style.removeProperty('visibility');
  });
  addEventListener('pagehide', () => {
    publish();
    active = false;
    root.inert = true;
    root.style.visibility = 'hidden';
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) publish(); });
  addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  addEventListener('bichum:finish', event => {
    // Settlement may write rewards synchronously after announcing the result.
    queueMicrotask(() => publish(true, event.detail));
  });
  if (parent === top) send('bichum:ready', themed ? { themePlay: 1 } : {});
})();
