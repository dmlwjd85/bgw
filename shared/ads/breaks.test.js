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

const tick = () => new Promise((r) => setTimeout(r, 0));

test('규칙은 두 판마다 전면 광고, 무료 5판', () => {
  assert.deepEqual({ ...RULES }, { everyMatches: 2, freePlays: 5 });
  assert.equal(breaks.INTERSTITIAL_COUNT_KEY, 'bgw.ads.interstitial-count.v1');
});

test('설치 뒤 첫 실행부터 1판 없음, 2판 광고, 3판 없음, 4판 광고', async () => {
  reset(false);
  store0.setItem('other-progress', 'keep');
  breaks.initBreakAds(0);
  await tick();
  const t = 100 * MIN;
  for (const [i, expected] of [false, true, false, true].entries()) {
    assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, expected);
    assert.equal(store0.getItem(breaks.INTERSTITIAL_COUNT_KEY), String(i + 1));
    await tick();
  }
  assert.equal(shows(), 2);
  assert.ok(prepared >= 1);
  assert.ok(shown.some((x) => x[0] === 'prepare' && x[1] === 'ca-app-pub-4596820159935939/4054515099' && x[2] === true));
  assert.equal(store0.getItem('other-progress'), 'keep');
});

test('시간 간격이나 이전 하루 최대 횟수와 관계없이 두 판마다 띄운다', async () => {
  reset();
  const t = new Date(2026, 11, 29, 8).getTime();
  store0.setItem(FREQ_KEY, JSON.stringify({ day: '2026-12-29', finished: 2, extra: 1, sinceAd: 1, shownToday: 6, lastAdAt: t, launched: true }));
  breaks.initBreakAds(t);
  await tick();
  for (let i = 0; i < 20; i++) {
    await breaks.afterSoloResult({ solo: true }, t);
    await tick();
  }
  assert.equal(shows(), 10);
  const daily = JSON.parse(store0.getItem(FREQ_KEY));
  assert.equal(daily.finished, 22);
  assert.equal(daily.extra, 1);
});

test('광고가 없는 판은 세지 않고 기존 카운터를 유지한다', async () => {
  reset();
  const t = new Date(2026, 11, 29, 9).getTime();
  breaks.initBreakAds(t);
  await tick();
  assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, false);
  const excluded = async (context) => {
    for (let i = 0; i < 2; i++) assert.equal((await breaks.afterSoloResult(context, t)).shown, false);
    assert.equal(store0.getItem(breaks.INTERSTITIAL_COUNT_KEY), '1');
  };
  await excluded({ solo: false });
  await excluded({ solo: true, classroom: true });
  breaks.setClassMode(true, t);
  await excluded({ solo: true });
  breaks.setClassMode(false, t);
  store0.setItem('bgw.store.owned.v1', JSON.stringify([{ productId: 'bgw_full_pass' }]));
  await excluded({ solo: true });
  store0.removeItem('bgw.store.owned.v1');
  await tick();
  assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, true);
});

test('광고를 불러오지 못하거나 띄우지 못해도 오류 없이 넘어간다', async () => {
  reset();
  const ad = globalThis.Capacitor.Plugins.AdMob;
  const prepare = ad.prepareInterstitial;
  const show = ad.showInterstitial;
  const t = 100 * MIN;
  try {
    ad.prepareInterstitial = async () => { throw new Error('load failed'); };
    breaks.initBreakAds(t);
    await tick();
    assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, false);
    assert.deepEqual(await breaks.afterSoloResult({ solo: true }, t), { shown: false, reason: 'not-loaded' });
    ad.prepareInterstitial = prepare;
    await breaks.preloadInterstitial();
    await tick();
    assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, false);
    ad.showInterstitial = async () => { throw new Error('show failed'); };
    assert.deepEqual(await breaks.afterSoloResult({ solo: true }, t), { shown: false, reason: 'failed' });
  } finally {
    ad.prepareInterstitial = prepare;
    ad.showInterstitial = show;
  }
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

test('앱을 다시 켜거나 게임을 옮겨도 카운터가 이어진다', async () => {
  reset(false);
  const t = new Date(2026, 11, 29, 9).getTime();
  breaks.initBreakAds(t);
  await tick();
  assert.equal((await breaks.afterSoloResult({ solo: true }, t)).shown, false);

  // 저장된 기기 데이터만 남기고 모듈을 새로 불러온다.
  const restarted = await import('./breaks.js?restart=1');
  restarted.initBreakAds(t);
  await tick();
  assert.equal(store0.getItem(breaks.INTERSTITIAL_COUNT_KEY), '1');
  assert.equal((await restarted.afterSoloResult({ solo: true }, t)).shown, true);
  await tick();
  assert.equal((await restarted.afterSoloResult({ solo: true }, t)).shown, false);
  assert.equal(store0.getItem(breaks.INTERSTITIAL_COUNT_KEY), '3');
  restarted.resetBreaksForTest();
});
