import { W } from './game/world';
import { isDhsApp } from './variant';

/**
 * 세계관 옷. 규칙 엔진은 색 번호(0~4, 5=황금)만 알고, 이름·색·글은 전부 여기서 붙는다.
 * 세계관을 고르면 이 파일(과 그림)만 바꾼다.
 */
export interface Theme {
  title: string;
  tagline: string;
  token: string; // 토큰을 부르는 말
  gold: string; // 와일드 토큰 이름
  colors: { name: string; hex: string; ink: string }[];
  goldHex: string;
  cardWord: string; // 카드를 부르는 말
  tierNames: [string, string, string];
  nobleWord: string; // 귀족 자리
  reserveWord: string; // 찜하기
  buyWord: string; // 사기
}

const GEOSANG: Theme = {
  title: '조선의 거상',
  tagline: '물건을 사고팔아 최고의 상인이 돼요',
  token: '물산',
  gold: '엽전',
  // 오방색: 청·적·황·백·흑
  colors: [
    { name: '청자', hex: '#4f9a94', ink: '#fff' },
    { name: '홍삼', hex: '#b8322c', ink: '#fff' },
    { name: '유기', hex: '#d9a521', ink: '#3a2600' },
    { name: '한지', hex: '#efe6d2', ink: '#3a2f22' },
    { name: '먹', hex: '#2b2a30', ink: '#fff' },
  ],
  goldHex: '#8a6a3f',
  cardWord: '가게',
  tierNames: ['장터', '객주', '육의전'],
  nobleWord: '귀인',
  reserveWord: '찜하기',
  buyWord: '들이기',
};

/** 대행수: 이름과 색은 지금 고른 편(본편 조선·확장편 중국)을 따라 그때그때 바뀐다 */
const DAEHAENGSU: Theme = {
  get title() {
    return W().title;
  },
  get tagline() {
    return W().tagline;
  },
  token: '물산',
  get gold() {
    return W().coin;
  },
  get colors() {
    return W().goods;
  },
  get goldHex() {
    return W().coinHex;
  },
  cardWord: '가게',
  get tierNames() {
    return W().tiers;
  },
  get nobleWord() {
    return W().w.court;
  },
  reserveWord: '계약',
  buyWord: '들이기',
};

export const THEME: Theme = isDhsApp() ? DAEHAENGSU : GEOSANG;

export function gemName(g: number): string {
  return g === 5 ? THEME.gold : THEME.colors[g].name;
}

/** 물산 색을 화면에 입힌다 (편이 바뀔 때마다) */
export function paintTheme() {
  const root = document.documentElement;
  THEME.colors.forEach((c, i) => {
    root.style.setProperty(`--g${i}`, c.hex);
    root.style.setProperty(`--g${i}-ink`, c.ink);
  });
  root.style.setProperty('--g5', THEME.goldHex);
  root.dataset.world = W().id;
}
