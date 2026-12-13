import { pageHref } from '../../shared/app-shell.js';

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
    blurb: '최대 15명 · 1인 1기기 · TV 사회자',
    href: './mafia/',
    theme: 'mansion',
    images: [hubArt('mafia-night.webp'), hubArt('mafia-lobby.webp')],
  },
  {
    id: 'gostop',
    name: '고스톱',
    blurb: '2~4명 · 일반 · 판깔기 · AI 연습',
    href: './gostop/',
    theme: 'gostop',
    images: [hubArt('gostop-crane.webp'), hubArt('gostop-moon.webp')],
  },
  {
    id: 'hockey',
    name: '에어하키',
    blurb: '1~2명 · 테마 5종 · AI 3단계',
    href: './hockey/',
    theme: 'hockey',
    images: [hubArt('hockey.webp')],
  },
  {
    id: 'lens',
    name: '한눈탐정',
    blurb: '틀린 그림과 명화 210장 · 조선과 중세 인물 찾기 40장',
    href: './lens/',
    theme: 'lens',
    images: [hubArt('lens.webp')],
  },
  {
    id: 'aquarium',
    name: '물빛정원',
    blurb: '나만의 어항 · 물장난과 먹이 주기',
    href: './aquarium/',
    theme: 'aquarium',
    images: [hubArt('aquarium.webp')],
  },
  {
    id: 'gems',
    name: '조선의 거상',
    blurb: '2~4명 · 보부상 장사 · AI 대전',
    href: './gems/',
    theme: 'gems',
    images: [hubArt('jg-street.webp'), hubArt('jg-cards.webp')],
  },
  {
    id: 'dhs',
    name: '조선 대행수',
    blurb: '2~4명 · 장날·측근 줄대기 · AI 대전',
    href: './gems/dhs/',
    theme: 'gems',
    images: [hubArt('dhs-hanyang.webp'), hubArt('dhs-court.webp')],
  },
  {
    id: 'chess',
    name: '체스',
    blurb: '2명 · 큰 태블릿 마주 앉기 · 가로 화면',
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

/**
 * 일반 게임(배열 순서) → 준비 중 → pinBottom.
 * 스토어 앱 안에서는 폴더 주소가 열리지 않아 href 끝에 index.html 을 붙인다(웹에서는 그대로).
 */
export function hubRows(list = games, soon = comingSoon, app = undefined) {
  const visible = list
    .filter((game) => !hiddenGames.has(game.id))
    .map((game) => (game.href ? { ...game, href: pageHref(game.href, app) } : game));
  const regular = visible.filter((game) => !game.pinBottom);
  const pinned = visible.filter((game) => game.pinBottom);
  return [...regular, soon, ...pinned];
}
