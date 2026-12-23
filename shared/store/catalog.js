/**
 * 스토어 상품 표.
 * 7종 게임은 설치 후 모두 무료다. 한 번 사는 상품은 광고 제거·후원 패스뿐이다.
 * 가격은 여기 두지 않는다(Play Console 에서 정한다).
 *
 * 상품 ID 는 Play Console 에 만든 ID 와 같아야 하고, 한 번 만들면 바꿀 수 없다.
 * 예전 평생 이용권 ID `bgw_full_pass` 를 그대로 써서, 이미 산 사람과 구매 복원이
 * 광고 제거 상태로 이어지게 한다.
 */
export const FULL_PASS = 'bgw_full_pass';
/** 나중에 새 ID로 상품을 만들 때를 위한 별칭. 없어도 예전 ID만으로 동작한다. */
export const REMOVE_ADS = 'bgw_remove_ads';

/** 허브에 보이는 기본 게임. 체스와 장기는 같은 앱이다. */
export const baseGames = ['hockey', 'mafia', 'lens', 'aquarium', 'dhs', 'chess', 'janggi'];

export const packs = [];

/** 모든 기본 게임이 처음부터 열려 있다. 예전 무료 체험 표는 쓰지 않는다. */
export const freeTier = Object.fromEntries(baseGames.map((id) => [id, { open: true }]));

export function isAdFreeProduct(productId) {
  return productId === FULL_PASS || productId === REMOVE_ADS;
}

export function productFor(gameId, catalog = { baseGames, packs }) {
  if (catalog.baseGames.includes(gameId)) return null;
  const pack = catalog.packs.find((p) => p.games.includes(gameId));
  return pack ? pack.productId : null;
}

export function productName(productId, catalog = { packs }) {
  if (isAdFreeProduct(productId)) return '광고 제거 · 후원 패스';
  return catalog.packs.find((p) => p.productId === productId)?.name || productId;
}
