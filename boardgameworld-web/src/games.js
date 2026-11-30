/** Vite가 빌드할 때 /bgw/ 같은 사이트 경로를 붙입니다. 테스트 런너에는 이 값이 없습니다. */
const siteBase = import.meta.env?.BASE_URL || '/';

export function hubArt(file) {
  return `${siteBase}hub/${file}`;
}

/**
 * 허브 목록. 게임을 더할 때는 이 배열에 객체 하나만 추가하면 됩니다.
 * 배열에 적힌 순서가 화면 순서입니다. pinBottom 이 있으면 새 게임이 들어와도 맨 아래에 남습니다.
 * href는 GitHub Pages 하위 경로(/bgw/)에서도 맞도록 상대 경로를 씁니다.
 */
export const games = [
  {
    id: 'mafia',
    name: '마피아',
    blurb: '최대 15명 · 1인 1기기 · TV 사회자',
    href: './mafia/',
    theme: 'mansion',
    images: [hubArt('night-hall.webp'), hubArt('lobby-mansion.webp')]
  },
  {
    id: 'rr',
    name: '러시안 룰렛',
    blurb: '6모둠 · 모둠 1기기 · TV 보드',
    href: './rr/',
    theme: 'roulette',
    images: [hubArt('board-table.webp'), hubArt('shot.webp')]
  },
  {
    id: 'classic',
    name: '우노 · 침묵의 1to100',
    blurb: '2~6명 · 같은 테이블',
    href: '#classic',
    theme: 'classic'
  },
  {
    id: 'siha',
    name: '스티커북',
    blurb: '혼자 또는 모둠 · 휴대폰',
    href: './siha/',
    theme: 'pastel',
    pinBottom: true
  }
];

export const comingSoon = {
  id: 'soon',
  name: '준비 중',
  blurb: '오목 · 체스 · 알까기',
  soon: true
};

/** 일반 게임(배열 순서) → 준비 중 → pinBottom. */
export function hubRows(list = games, soon = comingSoon) {
  const regular = list.filter((game) => !game.pinBottom);
  const pinned = list.filter((game) => game.pinBottom);
  return [...regular, soon, ...pinned];
}
