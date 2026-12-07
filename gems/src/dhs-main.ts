import { setVariant } from './variant';
import { useDaehaengsu } from './theme';
import { start } from './start';

// 조선 대행수: 거상과 같은 그림·물산 위에 장날·측근·세금 규칙
setVariant('daehaengsu');
useDaehaengsu();
document.documentElement.classList.add('dhs-app');
start('hero-dhs.webp');
