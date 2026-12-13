/**
 * 스토어 공통 구조의 입구. 허브와 게임은 여기서 store 하나만 가져다 쓴다.
 *   store.access        무료 범위와 권한 묻기 (can, begin, canUseItem, canJoin, hostPass, roomUnlocked, hubLabel)
 *   store.entitlements  이용 권한 (hasPass, history, restore, buy)
 * 결제가 붙기 전에는 store.entitlements.enforced 가 false 라서 모든 것이 열려 있다.
 */
import { createEntitlements } from './entitlements.js';
import { createTrial } from './trial.js';
import { createAccess } from './access.js';

export { FULL_PASS, baseGames, packs, freeTier, productFor, productName } from './catalog.js';
export { setBilling, getBilling, noBilling } from './billing.js';
export { makeGate, checkGate } from './guardian.js';
export { createEntitlements, createTrial, createAccess };

const entitlements = createEntitlements();
const trial = createTrial();
export const store = { entitlements, trial, access: createAccess({ entitlements, trial }) };
