import type { Variant } from './game/types';

/** 이 앱이 여는 판: 조선의 거상(gems/) · 조선 대행수(gems/dhs/) */
export let VARIANT: Variant = 'geosang';

export function setVariant(v: Variant) {
  VARIANT = v;
}

export const isDhsApp = () => VARIANT === 'daehaengsu';
