/** Vite가 빌드할 때 /bgw/ 같은 사이트 경로를 붙입니다. 테스트 런너에는 이 값이 없습니다. */
const siteBase = import.meta.env?.BASE_URL || '/';

export function hubArt(file) {
  return `${siteBase}hub/${file}`;
}

export const hiddenGames = new Set(['rr', 'classic', 'uno', 'themind']);

/**
 * 허브 목록. 게임을 더할 때는 이 배열에 객체 하나만 추가하면 됩니다.
 * 배열에 적힌 순서가 화면 순서입니다. pinBottom 이 있으면 새 게임이 들어와도 맨 아래에 남습니다.
 * href는 GitHub Pages 하위 경로(/bgw/)에서도 맞도록 상대 경로를 씁니다.
 */
export const games = [
  {
    id: 'mafia',
    name: '마피아 하우스',
    blurb: '4~15명 · 마피아를 찾아요',
    play: ['group'],
    href: './mafia/',
    theme: 'mansion',
    images: [hubArt('mafia-night.webp'), hubArt('mafia-lobby.webp')],
  },
  {
    id: 'gostop',
    name: '고스톱',
    blurb: '같은 달의 화투패를 모아요',
    play: ['solo', 'pair', 'group'],
    href: './gostop/',
    theme: 'gostop',
    images: [hubArt('gostop-crane.webp'), hubArt('gostop-moon.webp')],
  },
  {
    id: 'hockey',
    name: '에어하키',
    blurb: '공을 쳐서 골을 넣어요',
    play: ['solo', 'pair'],
    href: './hockey/',
    theme: 'hockey',
    images: [hubArt('hockey.webp')],
  },
  {
    id: 'lens',
    name: '한눈탐정',
    blurb: '다른 곳과 숨은 사람을 찾아요',
    play: ['solo', 'pair', 'group'],
    href: './lens/',
    theme: 'lens',
    images: [hubArt('lens.webp')],
  },
  {
    id: 'aquarium',
    name: '물빛정원',
    blurb: '물고기를 키우고 밥을 줘요',
    play: ['solo'],
    href: './aquarium/',
    theme: 'aquarium',
    images: [hubArt('aquarium.webp')],
  },
  {
    id: 'gems',
    name: '조선의 거상',
    blurb: '물건을 사고팔아 부자가 돼요',
    play: ['solo', 'pair', 'group'],
    href: './gems/',
    theme: 'gems',
    images: [hubArt('jg-street.webp'), hubArt('jg-cards.webp')],
  },
  {
    id: 'dhs',
    name: '조선 대행수',
    blurb: '장사를 해서 최고의 상인이 돼요',
    play: ['solo', 'pair', 'group'],
    href: './gems/dhs/',
    theme: 'gems',
    images: [hubArt('dhs-hanyang.webp'), hubArt('dhs-court.webp')],
  },
  {
    id: 'chess',
    name: '체스',
    blurb: '상대 왕이 못 피하게 막아요',
    play: ['solo', 'pair'],
    href: './chess/',
    theme: 'chess',
  },
];

export const comingSoon = {
  id: 'soon',
  name: '준비 중',
  blurb: '오목 · 알까기',
  soon: true,
};

/** 일반 게임(배열 순서) → 준비 중 → pinBottom. */
export function hubRows(list = games, soon = comingSoon, mode = 'all') {
  const visible = list.filter(
    (game) => !hiddenGames.has(game.id) && (mode === 'all' || game.play?.includes(mode))
  );
  const regular = visible.filter((game) => !game.pinBottom);
  const pinned = visible.filter((game) => game.pinBottom);
  return [...regular, ...(mode === 'all' ? [soon] : []), ...pinned];
}
