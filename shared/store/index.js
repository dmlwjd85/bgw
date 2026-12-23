/**
 * 스토어 공통 구조의 입구.
 *   store.access        게임 이용. 지금은 7종 모두 항상 허용
 *   store.entitlements  광고 제거 여부, 구매, 구매 복원
 */
import { createEntitlements } from './entitlements.js';
import { createTrial } from './trial.js';
import { createAccess } from './access.js';

export { FULL_PASS, REMOVE_ADS, baseGames, packs, freeTier, productFor, productName, isAdFreeProduct } from './catalog.js';
export { setBilling, getBilling, noBilling } from './billing.js';
export { connectPlayBilling } from './play-billing.js';
export { makeGate, checkGate } from './guardian.js';
export { createEntitlements, createTrial, createAccess };

const entitlements = createEntitlements();
const trial = createTrial();
export const store = { entitlements, trial, access: createAccess({ entitlements, trial }) };
