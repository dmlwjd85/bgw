// The first build also owns air hockey, the aquarium and picture games.
const scopes = ['', 'mafia/', 'gems/', 'chess/'];
const base = new URL(import.meta.env.BASE_URL, location.origin);

function activated(worker) {
  if (worker.state === 'activated') return Promise.resolve(worker);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(false), 90000);
    function finish(ok) {
      clearTimeout(timer);
      worker.removeEventListener('statechange', changed);
      if (ok) resolve(worker);
      else reject(new Error('install'));
    }
    function changed() {
      if (worker.state === 'activated') finish(true);
      if (worker.state === 'redundant') finish(false);
    }
    worker.addEventListener('statechange', changed);
    changed();
  });
}

async function workerFor(path, install) {
  const scope = new URL(path, base).href;
  const service = navigator.serviceWorker;
  let reg = await service.getRegistration(scope);
  // getRegistration also returns a broader parent scope. It cannot serve a child build.
  if (reg?.scope !== scope) reg = null;
  if (install && navigator.onLine) {
    reg = await service.register(scope + 'sw.js', { scope, updateViaCache: 'none' });
  }
  const worker = reg?.installing || reg?.waiting || reg?.active;
  if (!worker) throw new Error('missing');
  return activated(worker);
}

function request(worker, save, progress) {
  return new Promise((resolve, reject) => {
    const { port1, port2 } = new MessageChannel();
    let timer;
    function finish(value, reason) {
      clearTimeout(timer);
      port1.close();
      if (reason) reject(new Error(reason));
      else resolve(value);
    }
    function reset() {
      clearTimeout(timer);
      timer = setTimeout(() => finish(null, 'retry'), save ? 90000 : 8000);
    }
    port1.onmessage = ({ data }) => {
      if (data.error || data.done) return finish(data, data.error);
      reset();
      progress?.(data.left);
    };
    reset();
    worker.postMessage({ type: 'bgw-pack-v1', save }, [port2]);
  });
}

export async function allSaved() {
  const results = await Promise.all(scopes.map(async path => {
    const worker = await workerFor(path, false);
    const state = await request(worker, false);
    return state.ready;
  }));
  return results.every(Boolean);
}

export async function saveAll(onProgress) {
  // Build manifests are generated separately. Activate their exact scopes before
  // computing the total so that a retry counts only missing bytes.
  const workers = await Promise.all(scopes.map(path => workerFor(path, true)));
  const states = await Promise.all(workers.map(worker => request(worker, false)));
  const total = states.reduce((n, state) => n + state.left, 0);
  const remaining = states.map(state => state.left);
  // Finish the smaller games before the large picture collection.
  for (const i of [1, 3, 2, 0]) {
    if (states[i].ready) continue;
    await request(workers[i], true, bytes => {
      remaining[i] = bytes;
      const left = remaining.reduce((sum, n) => sum + n, 0);
      onProgress(Math.max(0, Math.min(99, Math.floor(100 * (total - left) / (total || 1)))));
    });
    remaining[i] = 0;
  }
  if (!(await allSaved())) throw new Error('retry');
}
