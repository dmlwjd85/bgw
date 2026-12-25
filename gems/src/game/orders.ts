import type { Five, GameState } from './types';
import { W } from './world';

/**
 * 납품 의뢰: 의뢰서 3장이 늘 펼쳐져 있고, 물산 3개(같은 것 2 + 다른 것 1)를 갖다 주면 명성과 엽전을 받는다.
 * 보부상도 할 수 있어서, 가게가 없는 초반에도 '모은 물산을 어디에 쓸까' 고를 거리가 생긴다.
 */
export const ORDER_SHOW = 3;
export const ORDER_FAME = 1;
export const ORDER_COIN = 1;

/** 의뢰서 id: o<2개 물산><1개 물산> (0~4는 물산 번호) */
export function orderGoods(id: string): Five {
  const [a, b] = id.slice(1).split('').map(Number);
  const out: Five = [0, 0, 0, 0, 0];
  out[a] += 2;
  out[b] += 1;
  return out;
}

/** 의뢰서 15장. 붙인 사람 이름은 worlds/의 orders에 있다 */
const IDS = ['o01', 'o02', 'o03', 'o12', 'o13', 'o14', 'o23', 'o24', 'o20', 'o34', 'o30', 'o31', 'o40', 'o41', 'o42'];
export const orderIds = (): string[] => IDS.slice();

/** 의뢰한 사람 */
export const orderFrom = (id: string): string => W().orders[id] ?? '';

/** 가진 물산으로 바로 낼 수 있나 */
export function orderReady(tokens: readonly number[], id: string): boolean {
  return orderGoods(id).every((n, g) => n <= tokens[g]);
}

/** 이 판의 납품 명성 (강원 산골은 1점 더) */
export function orderFame(state: Pick<GameState, 'stage'>): number {
  return ORDER_FAME + (state.stage === 'gangwon' ? 1 : 0);
}
