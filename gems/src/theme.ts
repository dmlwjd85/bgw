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
  title: '보석 상단',
  tagline: '토큰을 모아 카드를 사고, 먼저 15점!',
  token: '보석',
  gold: '황금',
  colors: [
    { name: '빨강', hex: '#e2483d', ink: '#fff' },
    { name: '파랑', hex: '#3a7be0', ink: '#fff' },
    { name: '초록', hex: '#2fa860', ink: '#fff' },
    { name: '하양', hex: '#f1ede4', ink: '#2a2a2a' },
    { name: '검정', hex: '#3b3546', ink: '#fff' },
  ],
  goldHex: '#e8b631',
  cardWord: '카드',
  tierNames: ['1단계', '2단계', '3단계'],
  nobleWord: '귀족',
  reserveWord: '찜하기',
  buyWord: '사기',
};

export function gemName(g: number): string {
  return g === 5 ? THEME.gold : THEME.colors[g].name;
}
