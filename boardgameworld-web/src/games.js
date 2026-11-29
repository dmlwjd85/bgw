/** Vite가 빌드할 때 /bgw/ 같은 사이트 경로를 붙입니다. 테스트 런너에는 이 값이 없습니다. */
const siteBase = import.meta.env?.BASE_URL || '/';

export function hubArt(file) {
  return `${siteBase}hub/${file}`;
}

/**
 * 허브 카드 목록. 게임을 더할 때는 이 배열에 객체 하나만 추가하면 됩니다.
 * href는 GitHub Pages 하위 경로(/bgw/)에서도 맞도록 상대 경로를 씁니다.
 */
export const games = [
  {
    id: 'siha',
    name: '스티커북',
    blurb: '옷을 붙여 꾸미는 그림책',
    meta: '혼자 또는 모둠 · 휴대폰',
    href: './siha/',
    theme: 'pastel'
  },
  {
    id: 'mafia',
    name: '마피아',
    blurb: '역할을 숨기는 밤의 저택',
    meta: '12명 · 1인 1기기 · TV 사회자',
    href: './mafia/',
    theme: 'mansion',
    images: [hubArt('night-hall.webp'), hubArt('lobby-mansion.webp')]
  },
  {
    id: 'rr',
    name: '러시안 룰렛',
    blurb: '식탁에서 겨루는 여섯 모둠',
    meta: '6모둠 · 모둠 1기기 · TV 보드',
    href: './rr/',
    theme: 'roulette',
    images: [hubArt('board-table.webp'), hubArt('shot.webp')]
  }
];

export const comingSoon = {
  id: 'soon',
  name: '준비 중',
  blurb: '오목 · 체스 · 알까기',
  meta: '삼봉월드 수업도구'
};
