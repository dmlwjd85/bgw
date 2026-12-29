/**
 * 선택형 보상형 광고. 플레이어가 단추를 눌렀을 때만 보여 준다.
 * 전면·배너 광고는 쓰지 않는다.
 *
 * 웹(GitHub Pages)에는 Capacitor AdMob 플러그인이 없으므로
 * available() 이 false 이고, showRewarded() 는 오류 없이 { rewarded:false } 를 돌려준다.
 * 광고 제거(또는 예전 평생 이용권)를 산 사람은 광고 없이 보상을 받는다.
 */
import { adsConfig, initializeOptions, requestOptions } from './config.js';
import { store } from '../store/index.js';
import { optionalAdsOff } from './breaks.js';

let started = null;

function plugin() {
  try {
    return globalThis.Capacitor?.Plugins?.AdMob ?? null;
  } catch {
    return null;
  }
}

export function adsAvailable() {
  return !!plugin();
}

export function adsRemoved() {
  return store.entitlements.hasAdFree();
}

/** 보상 단추를 보여 줄지. 광고를 볼 수 있거나, 이미 광고 제거 상태일 때. */
export function canOfferReward() {
  // 수업 모드이거나 비춤 수업 연결이면 선택형 광고 단추도 숨긴다(광고 제거 구매자는 광고 없이 받으므로 그대로).
  if (!adsRemoved() && optionalAdsOff()) return false;
  return adsRemoved() || adsAvailable();
}

export function rewardButtonLabel(watchLabel, premiumLabel = '바로 받기') {
  return adsRemoved() ? premiumLabel : watchLabel;
}

async function ensureReady() {
  const AdMob = plugin();
  if (!AdMob) return null;
  if (!started) {
    started = (async () => {
      await AdMob.initialize(initializeOptions(adsConfig));
    })().catch((error) => {
      started = null;
      throw error;
    });
  }
  await started;
  return AdMob;
}

/**
 * 보상형 광고를 보여 주고, 끝까지 보면 rewarded: true.
 * 광고 제거 상태면 광고 없이 바로 지급한다.
 * 웹이거나 광고를 못 불러오면 rewarded: false. 예외를 밖으로 던지지 않는다.
 */
export async function showRewarded() {
  if (adsRemoved()) return { rewarded: true, skipped: 'premium' };
  try {
    const AdMob = await ensureReady();
    if (!AdMob) return { rewarded: false, reason: 'unavailable' };
    await AdMob.prepareRewardVideoAd(requestOptions(adsConfig));
    await AdMob.showRewardVideoAd();
    return { rewarded: true };
  } catch (error) {
    const code = error && typeof error === 'object' ? error.code : '';
    if (code === 'REWARDED_AD_CANCELLED') return { rewarded: false, reason: 'cancelled' };
    return { rewarded: false, reason: 'failed' };
  }
}

/** 테스트에서 초기화 상태를 비운다. */
export function resetAdsForTest() {
  started = null;
}
