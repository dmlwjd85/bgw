/**
 * AdMob 설정. 기본값은 실제 ID이고, 개발 중 테스트 광고가 필요하면
 * 빌드할 때 아래 환경 변수에 Google 공식 테스트 ID를 준다.
 *
 *   VITE_ADMOB_APP_ID            앱 ID (물결표 ~)
 *   VITE_ADMOB_REWARDED_ID       보상형 광고 단위 ID (슬래시 /)
 *   VITE_ADMOB_INTERSTITIAL_ID   전면 광고 단위 ID (슬래시 /)
 *   VITE_ADMOB_FAMILY_SAFE       0 이면 가족 안전 설정을 끈다. 기본은 켜짐.
 *
 * 안드로이드 매니페스트의 앱 ID는 app/scripts/sync-admob.mjs 가 이 값을 읽어
 * strings.xml 에 넣는다. 웹(GitHub Pages)에는 광고 SDK가 없다.
 *
 * Google 공식 테스트 ID (개발·심사용. 출시 전에 반드시 실제 ID로 교체):
 *   앱     ca-app-pub-3940256099942544~3347511713
 *   보상형 ca-app-pub-3940256099942544/5224354917
 *   전면   ca-app-pub-3940256099942544/1033173712
 *
 * 교실·가족 사용이 많으므로 기본값은 아동/가족 안전이다.
 * - tagForChildDirectedTreatment / tagForUnderAgeOfConsent
 * - 최대 광고 등급 G
 * - 비맞춤형 광고(npa)
 * 성인만 쓰는 배포로 바꾸려면 familySafe 를 false 로 두거나
 * VITE_ADMOB_FAMILY_SAFE=0 을 준다. 가족 정책·인증 광고 SDK 요건은
 * 출시 전에 Play Console 안내를 다시 확인한다.
 */

const env = typeof import.meta !== 'undefined' ? import.meta.env ?? {} : {};

/** Google 샘플 앱 ID. 실제 AdMob 앱을 만들면 이 값을 교체한다. */
export const TEST_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
/** Google 샘플 보상형 광고 단위. 실제 단위를 만들면 이 값을 교체한다. */
export const TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';
/** Google 샘플 전면 광고 단위. */
export const TEST_INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';

/** 실제 AdMob 앱 ID (게시자 pub-4596820159935939, com.jjaem.boardgameworld). */
export const LIVE_APP_ID = 'ca-app-pub-4596820159935939~2911802317';
/** 실제 AdMob 보상형 광고 단위 (bgw_rewarded_main). */
export const LIVE_REWARDED_ID = 'ca-app-pub-4596820159935939/4496860071';
/**
 * 전면 광고 단위 (bgw_interstitial_break).
 * TODO: AdMob 에 bgw_interstitial_break 전면 광고 단위를 만든 뒤 이 값을 실제 ID 로 바꾼다.
 * 지금은 Google 공식 테스트 ID 라서 시험 광고만 나오고 수익이 생기지 않는다.
 */
export const LIVE_INTERSTITIAL_ID = TEST_INTERSTITIAL_ID;

function flag(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  return !(value === '0' || value === 'false' || value === false);
}

export const adsConfig = {
  appId: env.VITE_ADMOB_APP_ID || LIVE_APP_ID,
  rewardedAdUnitId: env.VITE_ADMOB_REWARDED_ID || LIVE_REWARDED_ID,
  interstitialAdUnitId: env.VITE_ADMOB_INTERSTITIAL_ID || LIVE_INTERSTITIAL_ID,
  /** 아동·가족 안전. 주석을 참고해 끄고 켤 수 있다. */
  familySafe: flag(env.VITE_ADMOB_FAMILY_SAFE, true),
  /** 테스트 ID를 쓰는 동안에는 테스트 광고로 요청한다. */
  get testing() {
    return this.appId === TEST_APP_ID || this.rewardedAdUnitId === TEST_REWARDED_ID;
  },
  /** 전면 광고 단위가 아직 테스트 ID 이면 테스트 광고로 요청한다. */
  get interstitialTesting() {
    return this.appId === TEST_APP_ID || this.interstitialAdUnitId === TEST_INTERSTITIAL_ID;
  },
};

export function requestOptions(config = adsConfig) {
  const family = config.familySafe === true;
  return {
    adId: config.rewardedAdUnitId,
    isTesting: config.testing === true,
    npa: family,
    immersiveMode: true,
  };
}

/** 전면 광고 요청 값. 아동·가족 안전이면 비맞춤 광고만 받는다. */
export function interstitialRequestOptions(config = adsConfig) {
  const family = config.familySafe === true;
  return {
    adId: config.interstitialAdUnitId,
    isTesting: config.interstitialTesting === true,
    npa: family,
    immersiveMode: true,
  };
}

export function initializeOptions(config = adsConfig) {
  const family = config.familySafe === true;
  return {
    initializeForTesting: config.testing === true,
    tagForChildDirectedTreatment: family,
    tagForUnderAgeOfConsent: family,
    maxAdContentRating: family ? 'General' : 'Teen',
  };
}
