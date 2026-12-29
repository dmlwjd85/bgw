import test from 'node:test';
import assert from 'node:assert/strict';

function memoryStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

const store0 = memoryStorage();
globalThis.localStorage = store0;

const shown = [];
let prepared = 0;
globalThis.Capacitor = {
  Plugins: {
    AdMob: {
      initialize: async () => {},
      prepareInterstitial: async (o) => {
        prepared++;
        shown.push(['prepare', o.adId, o.npa]);
      },
      showInterstitial: async () => {
        shown.push(['show']);
      },
      prepareRewardVideoAd: async () => {},
      showRewardVideoAd: async () => {},
    },
  },
};

const breaks = await import('./breaks.js');
const { FREQ_KEY, CLASS_KEY, RULES } = breaks;
const MIN = 60 * 1000;

function reset(firstLaunchDone = true) {
  store0.map.clear();
  if (firstLaunchDone) store0.setItem(FREQ_KEY, JSON.stringify({ day: '', launched: true }));
  breaks.resetBreaksForTest();
  shown.length = 0;
}

const shows = () => shown.filter((x) => x[0] === 'show').length;

test('규칙은 3판에 1회, 4분 간격, 하루 6회, 무료 5판', () => {
  assert.deepEqual({ ...RULES }, { everyMatches: 3, minGapMs: 4 * MIN, dailyCap: 6, freePlays: 5 });
});

test('설치 뒤 첫 실행에는 전면 광고를 띄우지 않는다', async () => {
  reset(false);
  breaks.initBreakAds(1000);
  await new Promise((r) => setTimeout(r, 0));
  let t = 10 * MIN;
  for (let i = 0; i < 6; i++) {
    await breaks.afterSoloResult({ solo: true }, t);
    t += 5 * MIN;
  }
  assert.equal(shows(), 0);
});

test('앱을 켠 뒤 첫 판은 건너뛰고, 3판마다 4분 간격으로 띄운다', async () => {
  reset();
  breaks.initBreakAds(0);
  await new Promise((r) => setTimeout(r, 0));
  const t0 = 100 * MIN;
  assert.equal((await breaks.afterSoloResult({ solo: true }, t0)).shown, false); // 1판: 시작 직후
  assert.equal((await breaks.afterSoloResult({ solo: true }, t0 + MIN)).shown, false); // 2판
  assert.equal((await breaks.afterSoloResult({ solo: true }, t0 + 2 * MIN)).shown, true); // 3판
  assert.equal((await breaks.afterSoloResult({ solo: true }, t0 + 3 * MIN)).shown, false);
  assert.equal((await breaks.afterSoloResult({ solo: true }, t0 + 4 * MIN)).shown, false);
  // 6판이지만 마지막 광고(2분)에서 4분이 안 지났다
  assert.equal((await breaks.afterSoloResult({ solo: true }, t0 + 4 * MIN)).shown, false);
  assert.equal((await breaks.afterSoloResult({ solo: true }, t0 + 7 * MIN)).shown, true);
  assert.equal(shows(), 2);
  assert.ok(prepared >= 1);
  assert.ok(shown.some((x) => x[0] === 'prepare' && x[1] === 'ca-app-pub-3940256099942544/1033173712' && x[2] === true));
});

test('하루 최대 6회', async () => {
  reset();
  breaks.initBreakAds(0);
  await new Promise((r) => setTimeout(r, 0));
  let t = new Date(2026, 11, 29, 8).getTime();
  for (let i = 0; i < 40; i++) {
    await breaks.afterSoloResult({ solo: true }, t);
    t += 5 * MIN;
  }
  assert.equal(shows(), 6);
});

test('여럿이 하는 모드, 수업 모드, 광고 제거 구매자는 전면 광고와 안내를 건너뛴다', async () => {
  reset();
  breaks.initBreakAds(0);
  await new Promise((r) => setTimeout(r, 0));
  let t = 100 * MIN;
  for (let i = 0; i < 9; i++) {
    assert.equal((await breaks.afterSoloResult({ solo: false }, t)).shown, false);
    t += 5 * MIN;
  }
  assert.equal(shows(), 0);
  breaks.setClassMode(true, t);
  assert.equal(breaks.classModeOn(t), true);
  assert.equal(breaks.classModeOn(t + 24 * 60 * MIN), false);
  for (let i = 0; i < 9; i++) {
    assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, false);
    t += 5 * MIN;
  }
  assert.equal(shows(), 0);
  assert.equal(breaks.gateNeeded({ solo: true }, t), false);
  breaks.setClassMode(false, t);
  store0.setItem('bgw.store.owned.v1', JSON.stringify([{ productId: 'bgw_full_pass' }]));
  for (let i = 0; i < 9; i++) {
    assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, false);
    t += 5 * MIN;
  }
  assert.equal(shows(), 0);
  assert.equal(breaks.gateNeeded({ solo: true }, t), false);
});

test('하루 무료 5판을 끝내면 새 판 전에 안내가 필요하다', async () => {
  reset();
  breaks.initBreakAds(0);
  const t = new Date(2026, 11, 29, 9).getTime();
  for (let i = 0; i < 4; i++) await breaks.afterSoloResult({ solo: true }, t + i);
  assert.equal(breaks.gateNeeded({ solo: true }, t), false);
  await breaks.afterSoloResult({ solo: true }, t + 5);
  assert.equal(breaks.gateNeeded({ solo: true }, t), true);
  assert.equal(breaks.gateNeeded({ solo: false }, t), false);
  // 다음 날에는 다시 무료
  assert.equal(breaks.gateNeeded({ solo: true }, t + 24 * 60 * MIN), false);
});

test('기존 저장 키는 건드리지 않는다', async () => {
  reset();
  store0.setItem('bgw.store.trial.v1', 'keep');
  store0.setItem('hockey-best', '7');
  breaks.initBreakAds(0);
  await breaks.afterSoloResult({ solo: true }, 100 * MIN);
  breaks.setClassMode(true, 0);
  assert.equal(store0.getItem('bgw.store.trial.v1'), 'keep');
  assert.equal(store0.getItem('hockey-best'), '7');
  assert.equal(CLASS_KEY, 'bgw.ads.class.v1');
});

test('게임을 옮겨도 설치 뒤 첫 실행과 실행 직후 첫 판 기준을 유지한다', async () => {
  globalThis.sessionStorage = memoryStorage();
  try {
    reset(false);
    const reopen = () => {
      // 같은 실행에서 다른 게임 화면으로 이동한 상황
      const saved = globalThis.sessionStorage.getItem(breaks.SESSION_KEY);
      breaks.resetBreaksForTest();
      globalThis.sessionStorage.setItem(breaks.SESSION_KEY, saved);
    };
    let t = new Date(2026, 11, 29, 9).getTime();
    breaks.initBreakAds(t);
    await new Promise((r) => setTimeout(r, 0));
    reopen();
    breaks.initBreakAds(t);
    await new Promise((r) => setTimeout(r, 0));
    for (let i = 0; i < 4; i++) {
      await breaks.afterSoloResult({ solo: true }, t);
      t += 5 * MIN;
    }
    assert.equal(shows(), 0);

    // 앱을 새로 실행하면 첫 판만 제외하고, 다른 게임에서 이어 센다.
    globalThis.sessionStorage = memoryStorage();
    breaks.resetBreaksForTest();
    breaks.initBreakAds(t);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, false);
    reopen();
    breaks.initBreakAds(t);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, true);
  } finally {
    breaks.resetBreaksForTest();
    delete globalThis.sessionStorage;
  }
});
