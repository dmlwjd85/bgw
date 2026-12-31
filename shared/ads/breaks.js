/**
 * 판이 끝난 뒤 쉬는 지점의 전면 광고와, 하루 무료 판수를 다 쓴 뒤의 '한 판 더' 안내.
 *
 * - 전면 광고: 혼자 하기 판이 끝난 결과 화면 뒤에만. 광고가 나올 수 있는 판이 두 판 끝날 때마다 띄운다.
 *   미리 불러 두고, 못 불러오면 그냥 넘어간다.
 * - 한 판 더 안내: 오늘 혼자 하기 판을 FREE_PLAYS_PER_DAY 판 끝낸 뒤 '새 판'을 누르면
 *   '광고 보고 한 판 더 / 오늘은 그만하기 / 광고 제거 구매'를 함께 보여 준다. 광고를 강제하지 않는다.
 *   광고를 못 불러오면 막지 않고 그냥 시작하게 한다.
 * - 광고 제거 구매자(예전 평생 이용권 포함), 수업 모드, 여럿이 하는 모드·TV·참관·비춤 수업 연결에서는 모두 건너뛴다.
 * - 웹(GitHub Pages)에는 광고 SDK가 없으므로 아무 것도 하지 않는다.
 *
 * 기록은 새 저장 키 bgw.ads.interstitial-count.v1, bgw.ads.freq.v1, bgw.ads.class.v1 과 실행 중 임시 키 bgw.ads.session.v1 에만 쓴다.
 * 기존 저장 키, 구매 기록(bgw.store.owned.v1), 게임 기록은 읽지도 쓰지도 않는다.
 */
import { adsConfig, initializeOptions, interstitialRequestOptions } from './config.js';
import { adsRemoved, showRewarded } from './rewarded.js';
import { makeGate, checkGate } from '../store/guardian.js';
import { FULL_PASS } from '../store/catalog.js';
import { store } from '../store/index.js';

export const FREQ_KEY = 'bgw.ads.freq.v1';
export const INTERSTITIAL_COUNT_KEY = 'bgw.ads.interstitial-count.v1';
export const CLASS_KEY = 'bgw.ads.class.v1';
export const SESSION_KEY = 'bgw.ads.session.v1';

export const RULES = Object.freeze({
  everyMatches: 2,
  freePlays: 5,
});

function storage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function dayKey(now) {
  const d = new Date(now);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function blank(now) {
  return { day: dayKey(now), finished: 0, sinceAd: 0, shownToday: 0, lastAdAt: 0, extra: 0, launched: true };
}

function read(now) {
  try {
    const raw = storage()?.getItem(FREQ_KEY);
    if (!raw) return { state: blank(now), firstLaunch: true };
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return { state: blank(now), firstLaunch: false };
    const base = blank(now);
    const sameDay = saved.day === base.day;
    const num = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
    return {
      firstLaunch: false,
      state: {
        day: base.day,
        finished: sameDay ? num(saved.finished) : 0,
        sinceAd: num(saved.sinceAd),
        shownToday: sameDay ? num(saved.shownToday) : 0,
        lastAdAt: num(saved.lastAdAt),
        extra: sameDay ? num(saved.extra) : 0,
        launched: true,
      },
    };
  } catch {
    return { state: blank(now), firstLaunch: false };
  }
}

function write(state) {
  try {
    storage()?.setItem(FREQ_KEY, JSON.stringify(state));
  } catch {
    /* 저장 공간을 못 쓰면 이번 실행 동안만 기억한다 */
  }
}

// 전면 광고용 누적 판수. 하루 무료 판수와 별개인 새 키에 저장한다.
let interstitialMemoryCount = 0;
let interstitialMemoryOnly = false;
function countInterstitialGame() {
  let previous = interstitialMemoryCount;
  try {
    const target = storage();
    if (target && !interstitialMemoryOnly) {
      const raw = target.getItem(INTERSTITIAL_COUNT_KEY);
      previous = raw && /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : 0;
    }
    const next = previous + 1;
    interstitialMemoryCount = next;
    if (target && !interstitialMemoryOnly) target.setItem(INTERSTITIAL_COUNT_KEY, String(next));
    else interstitialMemoryOnly = true;
    return next % RULES.everyMatches === 0;
  } catch {
    // 저장하지 못해도 게임은 계속한다.
    if (interstitialMemoryCount === previous) interstitialMemoryCount = previous + 1;
    interstitialMemoryOnly = true;
    return interstitialMemoryCount % RULES.everyMatches === 0;
  }
}

// 게임마다 화면이 따로 열리므로 같은 앱 실행 동안 화면 사이에서 공유한다.
const session = { finished: 0, firstLaunch: null };

function saveSession() {
  try {
    globalThis.sessionStorage?.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* 임시 저장소를 못 쓰면 현재 화면에서만 기억한다 */
  }
}

function ensureSession(firstLaunch) {
  if (session.firstLaunch !== null) return;
  try {
    const saved = JSON.parse(globalThis.sessionStorage?.getItem(SESSION_KEY) || 'null');
    if (saved && typeof saved.firstLaunch === 'boolean') {
      session.firstLaunch = saved.firstLaunch;
      session.finished = Number.isFinite(saved.finished) && saved.finished >= 0 ? saved.finished : 0;
      return;
    }
  } catch {
    /* 읽을 수 없으면 현재 화면 기준으로 시작한다 */
  }
  session.firstLaunch = firstLaunch;
  saveSession();
}

function plugin() {
  try {
    return globalThis.Capacitor?.Plugins?.AdMob ?? null;
  } catch {
    return null;
  }
}

export function interstitialSupported() {
  const AdMob = plugin();
  return !!AdMob && typeof AdMob.prepareInterstitial === 'function';
}

/** 수업 모드: 보호자가 켜면 그날 하루 모든 광고를 끈다. */
export function classModeOn(now = Date.now()) {
  try {
    return storage()?.getItem(CLASS_KEY) === dayKey(now);
  } catch {
    return false;
  }
}

export function setClassMode(on, now = Date.now()) {
  try {
    if (on) storage()?.setItem(CLASS_KEY, dayKey(now));
    else storage()?.removeItem(CLASS_KEY);
  } catch {
    /* 저장 못 하면 그대로 둔다 */
  }
  if (on) loaded = false;
  else void preloadInterstitial();
  return classModeOn(now);
}

/** 비춤 수업 연결(수업용 입장권)로 열린 화면인지 */
export function bichumLinked() {
  try {
    return !!(globalThis.bichumThemes || globalThis.window?.bichumThemes || globalThis.window?.bichumReady);
  } catch {
    return false;
  }
}

/** 광고를 아예 보여 주면 안 되는 상태인지 */
export function adsBlocked({ solo = true, classroom = false } = {}, now = Date.now()) {
  if (!solo || classroom) return true;
  if (!interstitialSupported() && !plugin()) return true;
  if (adsRemoved()) return true;
  if (classModeOn(now)) return true;
  if (bichumLinked()) return true;
  return false;
}

/** 선택형 보상 광고 단추를 숨겨야 하는지(수업 모드·비춤 수업 연결). rewarded.js 가 쓴다. */
export function optionalAdsOff() {
  return classModeOn() || bichumLinked();
}

let started = null;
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

let loaded = false;
let loading = null;

/** 전면 광고를 미리 불러 둔다. 실패해도 오류를 내지 않는다. */
export function preloadInterstitial() {
  if (loaded || loading || !interstitialSupported()) return loading ?? Promise.resolve(false);
  if (adsRemoved() || classModeOn() || bichumLinked()) return Promise.resolve(false);
  loading = (async () => {
    try {
      const AdMob = await ensureReady();
      if (!AdMob) return false;
      await AdMob.prepareInterstitial(interstitialRequestOptions(adsConfig));
      loaded = true;
      return true;
    } catch {
      loaded = false;
      return false;
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** 앱 화면이 열릴 때 한 번 부른다. 첫 실행 표시를 남기고 미리 불러 둔다. */
export function initBreakAds(now = Date.now()) {
  const { state, firstLaunch } = read(now);
  ensureSession(firstLaunch);
  if (firstLaunch) write(state);
  void preloadInterstitial();
}

/**
 * 혼자 하기 판이 끝났을 때 결과 화면이 나온 뒤 부른다.
 * 조건이 맞으면 전면 광고를 보여 주고, 끝나면 resolve 한다. 어떤 경우에도 오류를 던지지 않는다.
 */
export async function afterSoloResult(context = {}, now = Date.now()) {
  try {
    const { state, firstLaunch } = read(now);
    ensureSession(firstLaunch);
    const eligible = !adsBlocked(context, now);
    if (eligible || (!context.classroom && context.solo !== false)) {
      state.finished += 1;
      state.sinceAd += 1;
      session.finished += 1;
      saveSession();
    }
    const showDue = eligible ? countInterstitialGame() : false;
    let show = showDue;
    if (show && !loaded && loading) {
      // 불러오는 중이면 잠깐(최대 1.5초)만 기다린다
      await Promise.race([loading, new Promise((resolve) => setTimeout(resolve, 1500))]);
    }
    if (show && !loaded) {
      // 아직 못 불러왔으면 이번에는 넘어가고 다음을 위해 불러 둔다
      show = false;
      write(state);
      void preloadInterstitial();
      return { shown: false, reason: 'not-loaded' };
    }
    write(state);
    if (!show) {
      if (eligible) void preloadInterstitial();
      return { shown: false };
    }
    loaded = false;
    try {
      const AdMob = await ensureReady();
      // 광고를 기다리는 동안 구매하거나 수업 모드를 켰으면 띄우지 않는다.
      if (adsBlocked(context, now)) {
        loaded = true;
        return { shown: false, reason: 'blocked' };
      }
      await AdMob.showInterstitial();
      // 기록 시각은 호출할 때 받은 시계(now)를 그대로 쓴다. 실제 현재 시각을 섞으면 주입한 시계와 어긋난다.
      const closedAt = now;
      const after = read(closedAt).state;
      after.sinceAd = 0;
      after.shownToday += 1;
      after.lastAdAt = closedAt;
      write(after);
      void preloadInterstitial();
      return { shown: true };
    } catch {
      void preloadInterstitial();
      return { shown: false, reason: 'failed' };
    }
  } catch {
    return { shown: false, reason: 'error' };
  }
}

/** 오늘 무료 판수를 다 써서 '새 판' 전에 안내가 필요한지 */
export function gateNeeded(context = {}, now = Date.now()) {
  if (adsBlocked(context, now)) return false;
  if (!plugin()) return false;
  const { state } = read(now);
  return state.finished >= RULES.freePlays + state.extra;
}

function styleOnce() {
  if (document.getElementById('bgw-ad-gate-style')) return;
  const style = document.createElement('style');
  style.id = 'bgw-ad-gate-style';
  style.textContent = `
.bgw-ad-gate-shade{position:fixed;inset:0;z-index:2147483000;background:rgba(8,12,24,.72);display:flex;align-items:center;justify-content:center;padding:16px}
.bgw-ad-gate{background:#fffdf7;color:#1f2430;border-radius:18px;max-width:420px;width:100%;padding:22px 20px;box-shadow:0 12px 40px rgba(0,0,0,.35);font:inherit;text-align:center}
.bgw-ad-gate h2{margin:0 0 8px;font-size:1.25rem}
.bgw-ad-gate p{margin:6px 0 14px;line-height:1.5}
.bgw-ad-gate button{display:block;width:100%;margin:8px 0;padding:12px 14px;border-radius:12px;border:2px solid #c9b99a;background:#fff;font:inherit;font-weight:700;cursor:pointer}
.bgw-ad-gate button.main{background:#f2b134;border-color:#d99a1f}
.bgw-ad-gate input{font:inherit;font-size:1.2rem;width:6em;text-align:center;padding:6px;margin:6px}
`;
  document.head.append(style);
}

function dialog(build) {
  styleOnce();
  return new Promise((resolve) => {
    const shade = document.createElement('div');
    shade.className = 'bgw-ad-gate-shade';
    const box = document.createElement('section');
    box.className = 'bgw-ad-gate';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    shade.append(box);
    const done = (value) => {
      shade.remove();
      resolve(value);
    };
    build(box, done, shade);
    document.body.append(shade);
  });
}

function askGate() {
  return dialog((box, done) => {
    box.innerHTML = `<h2>오늘 무료 판 ${RULES.freePlays}판을 다 했어요</h2>
      <p>광고를 한 편 보면 한 판 더 할 수 있어요. 광고를 보지 않아도 내일 다시 무료로 할 수 있어요.</p>
      <button type="button" class="main" data-pick="watch">광고 보고 한 판 더</button>
      <button type="button" data-pick="stop">오늘은 그만하기</button>
      <button type="button" data-pick="buy">광고 제거 구매</button>`;
    box.addEventListener('click', (event) => {
      const pick = event.target.closest('button')?.dataset.pick;
      if (pick) done(pick);
    });
  });
}

function askGuardian() {
  return dialog((box, done) => {
    const gate = makeGate();
    box.innerHTML = `<h2>보호자 확인</h2><p>어른이 풀어 주세요.</p>
      <form><div>${gate.question}</div><input inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="답"><p data-note role="status"></p>
      <button type="submit" class="main">확인</button></form>
      <button type="button" data-cancel>그만두기</button>`;
    const input = box.querySelector('input');
    input.focus();
    box.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (checkGate(gate, input.value)) done(true);
      else {
        box.querySelector('[data-note]').textContent = '답이 달라요. 다시 풀어 주세요.';
        input.value = '';
      }
    });
    box.querySelector('[data-cancel]').addEventListener('click', () => done(false));
  });
}

function tell(message) {
  return dialog((box, done) => {
    const p = document.createElement('p');
    p.textContent = message;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'main';
    b.textContent = '확인';
    b.addEventListener('click', () => done());
    box.append(p, b);
  });
}

/**
 * 혼자 하기 '새 판'을 시작하기 전에 부른다.
 * 돌려줌: true 면 시작해도 됨, false 면 시작하지 않음(오늘은 그만하기).
 */
let gateOpen = false;

export async function beforeSoloStart(context = {}, now = Date.now()) {
  let ownsGate = false;
  try {
    if (typeof document === 'undefined') return true;
    if (gateOpen) return false;
    if (!gateNeeded(context, now)) return true;
    gateOpen = true;
    ownsGate = true;
    for (;;) {
      const pick = await askGate();
      if (pick === 'stop') return false;
      if (pick === 'watch') {
        const result = await showRewarded();
        if (result.rewarded) {
          const state = read(now).state;
          state.extra += 1;
          write(state);
          return true;
        }
        if (result.reason !== 'cancelled') return true; // 광고를 못 불러오면 막지 않는다
        continue;
      }
      if (pick === 'buy') {
        if (!(await askGuardian())) continue;
        if (!store.entitlements.enforced) {
          await tell('구매는 앱에서만 할 수 있어요.');
          continue;
        }
        try {
          await store.entitlements.buy(FULL_PASS);
        } catch {
          await tell('스토어에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요.');
        }
        if (adsRemoved()) return true;
        continue;
      }
      return false;
    }
  } catch {
    return true;
  } finally {
    if (ownsGate) gateOpen = false;
  }
}

/** 테스트용: 이번 실행 기억을 비운다. */
export function resetBreaksForTest() {
  interstitialMemoryCount = 0;
  interstitialMemoryOnly = false;
  session.finished = 0;
  session.firstLaunch = null;
  try { globalThis.sessionStorage?.removeItem(SESSION_KEY); } catch {}
  loaded = false;
  loading = null;
  started = null;
}
