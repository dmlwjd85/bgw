import { freeTier as defaultTier } from './catalog.js';

/**
 * 게임이 "이걸 해도 되나?"를 묻는 한 곳.
 * 지금은 7종 모두 무료라서 항상 허용한다. 예전 하루 횟수·콘텐츠 잠금은 걸지 않는다.
 * 기존 저장 키(bgw.store.trial.v1 등)는 읽기만 하고 지우지 않는다.
 */
export function createAccess({ entitlements, trial, tier = defaultTier } = {}) {
  const open = { ok: true, why: 'open' };
  return {
    can() {
      return open;
    },
    begin() {
      return open;
    },
    canUseItem() {
      return open;
    },
    canJoin() {
      return { ok: true, why: 'guest' };
    },
    hostPass() {
      return true;
    },
    roomUnlocked() {
      return true;
    },
    hubLabel() {
      return null;
    },
    entitlements,
    trial,
    tier,
  };
}
