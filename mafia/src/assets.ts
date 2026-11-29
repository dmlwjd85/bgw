/**
 * 그림 경로는 이 파일만 가리킨다.
 * 아이콘은 러시안 룰렛과 같은 18개다.
 * 저택, 촛불, 실루엣은 아직 파일 없이 SVG와 CSS로 그린다.
 * 나중에 파일을 넣으면 아래 빈 경로를 asset('파일명')으로 바꾸고,
 * 화면 코드는 경로가 있을 때만 그 그림을 올린다.
 */
const base = import.meta.env.BASE_URL;

function asset(name: string): string {
  return `${base}assets/${name}`;
}

export const ART = {
  /** 채우면 저택 배경 그림으로 쓴다. 비어 있으면 SVG 저택. */
  mansion: '',
  /** 채우면 촛불 그림으로 쓴다. 비어 있으면 CSS 불꽃. */
  candle: '',
  /** 채우면 사람 실루엣으로 쓴다. 비어 있으면 SVG 실루엣. */
  silhouette: '',
  icons: [
    asset('seat-1.webp'),
    asset('seat-2.webp'),
    asset('seat-3.webp'),
    asset('seat-4.webp'),
    asset('seat-5.webp'),
    asset('seat-6.webp'),
    asset('icon-07.webp'),
    asset('icon-08.webp'),
    asset('icon-09.webp'),
    asset('icon-10.webp'),
    asset('icon-11.webp'),
    asset('icon-12.webp'),
    asset('icon-13.webp'),
    asset('icon-14.webp'),
    asset('icon-15.webp'),
    asset('icon-16.webp'),
    asset('icon-17.webp'),
    asset('icon-18.webp'),
  ],
} as const;
