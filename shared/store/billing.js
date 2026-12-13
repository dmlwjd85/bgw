/**
 * 결제 연결 자리. 실제 결제(구글플레이 결제 플러그인)는 아직 붙이지 않았다.
 *
 * 결제를 붙일 때는 아래 모양의 객체를 만들어 setBilling() 에 넘긴다.
 *   available          결제를 쓸 수 있는지. false 면 무료 범위 제한을 걸지 않는다(전부 열림).
 *   queryPurchases()   이 기기의 스토어 계정이 가진 구매 목록 → [{ productId, purchasedAt }]
 *                      앱 로그인이 없으므로 '구매 복원'은 이 목록을 다시 읽는 것이다.
 *   purchase(id)       구매 창을 띄우고, 끝나면 { productId, purchasedAt } 또는 null(취소)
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

/** 기기 저장 공간. 막혀 있는 브라우저에서는 꺼내는 것만으로 오류가 나므로 여기서 한 번 감싼다. */
export function deviceStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
