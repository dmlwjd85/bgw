import { FULL_PASS, isAdFreeProduct } from './catalog.js';
import { deviceStorage, getBilling } from './billing.js';

const KEY = 'bgw.store.owned.v1';

function read(storage) {
  try {
    const list = JSON.parse(storage?.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((p) => p && typeof p.productId === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * 이용 권한: 이 기기가 무엇을 샀는지.
 * 게임 잠금에는 쓰지 않고, 광고 제거 여부만 본다.
 * 예전 평생 이용권(bgw_full_pass)을 가지고 있으면 광고 제거로 인정한다.
 * 저장 키는 그대로 두어 기존 구매 기록이 사라지지 않게 한다.
 */
export function createEntitlements({ storage = deviceStorage(), billing = getBilling } = {}) {
  let owned = read(storage);
  const save = (list) => {
    owned = list;
    try {
      storage?.setItem(KEY, JSON.stringify(list));
    } catch {
      /* 저장 공간을 못 쓰면 이번 실행 동안만 기억한다 */
    }
  };
  // 저장된 구매 기록을 매번 다시 읽어, 다른 화면에서 구매·복원한 기록도 바로 반영한다.
  // 저장소를 못 읽으면 이번 실행에서 기억한 목록을 쓴다. 저장 내용은 바꾸지 않는다.
  const current = () => {
    try {
      if (!storage || typeof storage.getItem !== 'function') return owned;
      const raw = storage.getItem(KEY);
      if (raw === null || raw === undefined) return owned;
      // 저장이 실패해 이번 실행 기억에만 있는 구매도 잃지 않도록 둘을 합친다.
      const saved = read(storage);
      const ids = new Set(saved.map((p) => p.productId));
      return [...saved, ...owned.filter((p) => !ids.has(p.productId))];
    } catch {
      return owned;
    }
  };
  const owns = (productId) => current().some((p) => p.productId === productId);

  return {
    get enforced() {
      return billing().available === true;
    },
    owns,
    hasPass: () => current().some((p) => isAdFreeProduct(p.productId)),
    hasAdFree: () => current().some((p) => isAdFreeProduct(p.productId)),
    ownsGame() {
      return true;
    },
    history: () => owned.map((p) => ({ ...p })),
    async restore() {
      const list = await billing().queryPurchases();
      save(list.map(({ productId, purchasedAt }) => ({ productId, purchasedAt: purchasedAt ?? null })));
      return owned.length;
    },
    async buy(productId = FULL_PASS) {
      const done = await billing().purchase(productId);
      if (!done) return false;
      if (!owns(done.productId)) {
        save([...owned, { productId: done.productId, purchasedAt: done.purchasedAt ?? null }]);
      }
      return true;
    },
  };
}
