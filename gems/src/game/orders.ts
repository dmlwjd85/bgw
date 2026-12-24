import type { Five, GameState } from './types';

/**
 * 납품 의뢰: 의뢰서 3장이 늘 펼쳐져 있고, 물산 3개(같은 것 2 + 다른 것 1)를 갖다 주면 명성과 엽전을 받는다.
 * 보부상도 할 수 있어서, 가게가 없는 초반에도 '모은 물산을 어디에 쓸까' 고를 거리가 생긴다.
 */
export const ORDER_SHOW = 3;
export const ORDER_FAME = 1;
export const ORDER_COIN = 1;

/** 의뢰서 id: o<2개 물산><1개 물산> */
export function orderGoods(id: string): Five {
  const [a, b] = id.slice(1).split('').map(Number);
  const out: Five = [0, 0, 0, 0, 0];
  out[a] += 2;
  out[b] += 1;
  return out;
}

/** 의뢰한 사람 (0 청자 · 1 홍삼 · 2 유기 · 3 한지 · 4 먹, 앞이 2개 뒤가 1개) */
export const ORDER_FROM: Record<string, string> = {
  o01: '약방 어른',
  o02: '새색시 댁',
  o03: '찻집 주인',
  o12: '환갑 잔칫집',
  o13: '한의원',
  o14: '과거 보는 선비',
  o23: '산사 스님',
  o24: '종갓집 마님',
  o20: '주막 주모',
  o34: '서당 훈장',
  o30: '화원 나리',
  o31: '원님 댁',
  o40: '글방 도련님',
  o41: '역관 나리',
  o42: '절간 주지',
};

export const orderIds = (): string[] => Object.keys(ORDER_FROM);

/** 가진 물산으로 바로 낼 수 있나 */
export function orderReady(tokens: readonly number[], id: string): boolean {
  return orderGoods(id).every((n, g) => n <= tokens[g]);
}

/** 이 판의 납품 명성 (강원 산골은 1점 더) */
export function orderFame(state: Pick<GameState, 'stage'>): number {
  return ORDER_FAME + (state.stage === 'gangwon' ? 1 : 0);
}
