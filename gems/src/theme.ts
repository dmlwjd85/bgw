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

export const THEME: Theme = {
  title: '조선의 거상',
  tagline: '팔도 물산을 모아 조선 제일의 거상이 되어라',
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

/** 조선 대행수: 같은 그림·물산, 다른 이름과 말 */
export function useDaehaengsu() {
  Object.assign(THEME, {
    title: '조선 대행수',
    tagline: '팔도 상인이 한양에 모였다. 왕의 측근에게 줄을 대 육의전 대행수가 되어라',
    nobleWord: '측근',
    reserveWord: '계약',
  });
}

export function gemName(g: number): string {
  return g === 5 ? THEME.gold : THEME.colors[g].name;
}
