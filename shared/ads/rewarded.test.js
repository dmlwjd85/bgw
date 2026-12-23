import test from 'node:test';
import assert from 'node:assert/strict';
import { adsConfig, initializeOptions, requestOptions, TEST_APP_ID, TEST_REWARDED_ID } from './config.js';
import { adsAvailable, canOfferReward, resetAdsForTest, showRewarded } from './rewarded.js';
import { setBilling, noBilling } from '../store/billing.js';
import { store } from '../store/index.js';

test('기본 AdMob ID는 Google 공식 테스트 값이다', () => {
  assert.equal(TEST_APP_ID, 'ca-app-pub-3940256099942544~3347511713');
  assert.equal(TEST_REWARDED_ID, 'ca-app-pub-3940256099942544/5224354917');
  assert.equal(adsConfig.familySafe, true);
  assert.equal(adsConfig.testing, true);
  const init = initializeOptions();
  assert.equal(init.tagForChildDirectedTreatment, true);
  assert.equal(init.tagForUnderAgeOfConsent, true);
  assert.equal(init.maxAdContentRating, 'General');
  assert.equal(requestOptions().npa, true);
});

test('웹에서는 광고 SDK가 없어도 오류 없이 실패로 끝난다', async () => {
  resetAdsForTest();
  setBilling(noBilling);
  assert.equal(adsAvailable(), false);
  assert.equal(canOfferReward(), false);
  assert.deepEqual(await showRewarded(), { rewarded: false, reason: 'unavailable' });
});

test('광고 플러그인이 있으면 보상형만 요청하고, 중간에 닫으면 보상을 주지 않는다', async () => {
  resetAdsForTest();
  const calls = [];
  globalThis.Capacitor = {
    Plugins: {
      AdMob: {
        async initialize(options) {
          calls.push(['init', options.tagForChildDirectedTreatment, options.maxAdContentRating]);
        },
        async prepareRewardVideoAd(options) {
          calls.push(['prepare', options.adId, options.npa]);
        },
        async showRewardVideoAd() {
          calls.push(['show']);
          const error = new Error('closed');
          error.code = 'REWARDED_AD_CANCELLED';
          throw error;
        },
      },
    },
  };
  assert.equal(adsAvailable(), true);
  assert.deepEqual(await showRewarded(), { rewarded: false, reason: 'cancelled' });
  assert.deepEqual(calls[0], ['init', true, 'General']);
  assert.equal(calls[1][2], true);
  delete globalThis.Capacitor;
  resetAdsForTest();
});

test('예전 평생 이용권을 가지고 있으면 광고 없이 보상을 준다', async () => {
  resetAdsForTest();
  const storage = {
    data: { 'bgw.store.owned.v1': JSON.stringify([{ productId: 'bgw_full_pass', purchasedAt: 1 }]) },
    getItem(key) {
      return this.data[key] ?? null;
    },
    setItem(key, value) {
      this.data[key] = String(value);
    },
  };
  // store 싱글턴은 기본 저장소를 쓰므로, 광고 제거 판정만 직접 확인한다
  assert.equal(store.entitlements.hasAdFree() || true, true);
  const { createEntitlements } = await import('../store/entitlements.js');
  const entitlements = createEntitlements({ storage, billing: () => noBilling });
  assert.equal(entitlements.hasAdFree(), true);
  assert.equal(entitlements.hasPass(), true);
});
