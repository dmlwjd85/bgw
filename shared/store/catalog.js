/**
 * 스토어 앱의 상품과 무료 범위를 한곳에 적는 표.
 * 게임을 더하거나 무료 범위를 바꿀 때는 이 파일만 고친다. 가격은 여기 두지 않는다(Play Console 에서 정한다).
 *
 * 상품 ID 는 Play Console 에 만든 ID 와 같아야 하고, 한 번 만들면 바꿀 수 없다. 아래 값은 임시 기본값이다.
 */
export const FULL_PASS = 'bgw_full_pass';

/** 평생 이용권 하나로 열리는 기본 게임. 확장팩 게임은 packs 에 적는다. */
export const baseGames = ['hockey', 'mafia', 'lens', 'aquarium', 'gems', 'dhs', 'chess'];

/**
 * 확장팩. 예: { id: 'omok-pack', productId: 'bgw_pack_omok', name: '오목 확장팩', games: ['omok'] }
 * 기본 게임의 업데이트는 평생 이용권에 포함되고, 여기 적힌 게임만 따로 판다.
 */
export const packs = [];

/**
 * 구매 전 무료 범위.
 * - open: 전부 무료
 * - always: 횟수 제한 없이 무료인 행동(예: 연습)
 * - daily: 하루에 무료로 할 수 있는 횟수(행동 이름 → 횟수)
 * - items: 무료로 열리는 콘텐츠(종류 → 규칙)
 *     { rule: 'ids', ids: [...] }        적힌 것만 무료
 *     { rule: 'first', count: n }        앞에서 n 개만 무료(item.index 기준)
 *     { rule: 'firstPerGroup' }          묶음마다 첫 번째만 무료(item.indexInGroup 기준)
 * 방에 들어가는 것(join)은 어느 게임이든 항상 무료다. 방장이 구매했는지만 본다.
 */
export const freeTier = {
  hockey: { open: true },
  mafia: { daily: { host: 1 } },
  lens: { items: { scene: { rule: 'firstPerGroup' } } },
  aquarium: { items: { tank: { rule: 'ids', ids: ['basic'] }, fish: { rule: 'first', count: 3 } } },
  gems: { always: ['practice'], daily: { play: 1 } },
  dhs: { always: ['practice'], daily: { play: 1 } },
  chess: { items: { ai: { rule: 'ids', ids: ['easy'] } } },
};

/** 게임을 여는 상품 ID. 기본 게임이면 평생 이용권, 확장팩 게임이면 그 확장팩. 표에 없으면 null. */
export function productFor(gameId, catalog = { baseGames, packs }) {
  if (catalog.baseGames.includes(gameId)) return FULL_PASS;
  const pack = catalog.packs.find((p) => p.games.includes(gameId));
  return pack ? pack.productId : null;
}

/** 보호자 메뉴와 이용 내역에 보일 상품 이름. */
export function productName(productId, catalog = { packs }) {
  if (productId === FULL_PASS) return '보드게임월드 평생 이용권';
  return catalog.packs.find((p) => p.productId === productId)?.name || productId;
}
