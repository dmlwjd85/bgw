import type { Variant } from './game/types';

// 배포본은 빌드할 때 판을 고정한다. 개발 서버에서만 주소로 두 화면을 구분한다.
export const VARIANT: Variant = import.meta.env.PROD
  ? (import.meta.env.MODE === 'invite' ? 'geosang' : 'daehaengsu')
  : (typeof location !== 'undefined' && location.pathname.includes('/dhs/') ? 'daehaengsu' : 'geosang');

export const isDhsApp = () => VARIANT === 'daehaengsu';
