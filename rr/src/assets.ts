/**
 * 그림은 여기 파일 이름만 가리킵니다.
 * assets/ 안의 같은 이름 파일을 바꾸면 코드 수정 없이 그림이 교체됩니다.
 * 확장자를 바꿀 때만 이 목록의 해당 줄을 고칩니다.
 */
const base = import.meta.env.BASE_URL;

function asset(name: string): string {
  return `${base}assets/${name}`;
}

export const ASSET = {
  boardBg: asset('board-bg.webp'),
  titleBg: asset('title-bg.webp'),
  playerBg: asset('player-bg.webp'),
  lobby: asset('lobby-mansion.webp'),
  morning: asset('morning-hall.webp'),
  night: asset('night-hall.webp'),
  rouletteRoom: asset('roulette-room.webp'),
  shot: asset('shot.webp'),
  revolver: asset('revolver.webp'),
  cylinder: asset('cylinder.webp'),
  creditChip: asset('credit-chip.webp'),
  markOut: asset('mark-out.webp'),
  markSurvive: asset('mark-survive.webp'),
  seats: [
    asset('seat-1.webp'),
    asset('seat-2.webp'),
    asset('seat-3.webp'),
    asset('seat-4.webp'),
    asset('seat-5.webp'),
    asset('seat-6.webp'),
  ],
  /** 1번부터 18번. 1~6은 자리 기본 아이콘, 7~18은 추가 메달. */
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
  actions: {
    public_investigate: asset('act-public-scan.webp'),
    private_investigate: asset('act-private-scan.webp'),
    rotate_1: asset('act-rotate-1.webp'),
    rotate_2: asset('act-rotate-2.webp'),
    tamper: asset('act-manipulate.webp'),
    pass: asset('act-pass.webp'),
  },
} as const;
