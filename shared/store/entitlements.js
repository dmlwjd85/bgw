import { FULL_PASS, productFor } from './catalog.js';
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
 * 스토어가 알려 준 구매 목록을 기기에 적어 두고(오프라인에서도 열리게), 앱을 켤 때와 '구매 복원'에서 다시 읽는다.
 * 기기에 적힌 값은 고칠 수 있으므로, 결제를 붙일 때는 켤 때마다 restore() 로 스토어 목록에 맞춘다.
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
  const owns = (productId) => owned.some((p) => p.productId === productId);

  return {
    /** 결제가 붙어 있을 때만 무료 범위 제한을 건다. 아니면 전부 열린다. */
    get enforced() {
      return billing().available === true;
    },
    owns,
    hasPass: () => owns(FULL_PASS),
    /** 이 게임을 전부 쓸 수 있는가(구매했거나, 제한을 걸지 않는 상태). */
    ownsGame(gameId) {
      if (billing().available !== true) return true;
      const productId = productFor(gameId);
      return productId ? owns(productId) : true;
    },
    /** 이용 내역: 산 상품과 산 때. */
    history: () => owned.map((p) => ({ ...p })),
    /** 구매 복원: 스토어 계정의 구매 목록을 다시 읽어 기기에 맞춘다. */
    async restore() {
      const list = await billing().queryPurchases();
      save(list.map(({ productId, purchasedAt }) => ({ productId, purchasedAt: purchasedAt ?? null })));
      return owned.length;
    },
    /** 구매. 취소하면 false. */
    async buy(productId) {
      const done = await billing().purchase(productId);
      if (!done) return false;
      if (!owns(done.productId)) {
        save([...owned, { productId: done.productId, purchasedAt: done.purchasedAt ?? null }]);
      }
      return true;
    },
  };
}
