/**
 * 결제 연결 자리.
 * 웹에는 스토어 결제가 없다. 안드로이드 앱에서는 Capacitor 플러그인
 * NativePurchases 가 있으면 play-billing.js 가 setBilling() 으로 연결한다.
 *
 *   available          결제 창을 띄울 수 있는지. 게임 잠금과는 무관하다.
 *   queryPurchases()   스토어 계정의 구매 목록 → [{ productId, purchasedAt }]
 *   purchase(id)       구매 창. 끝나면 { productId, purchasedAt } 또는 null(취소)
 */
export const noBilling = {
  available: false,
  async queryPurchases() {
    return [];
  },
  async purchase() {
    return null;
  },
};

let current = noBilling;

export function setBilling(provider) {
  current = provider || noBilling;
}

export function getBilling() {
  return current;
}

export function deviceStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
