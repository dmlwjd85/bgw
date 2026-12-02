/**
 * 그림과 글꼴 경로는 이 파일만 가리킨다.
 * 배경 다섯 장은 public/art 의 도트 장면이다.
 * 아이콘 18개는 러시안 룰렛과 같다.
 */
const base = import.meta.env.BASE_URL;

function asset(name: string): string {
  return `${base}assets/${name}`;
}

function art(name: string): string {
  return `${base}art/${name}`;
}

export const ART = {
  scenes: {
    lobby: art('lobby-mansion.webp'),
    day: art('day-hall.webp'),
    night: art('night-hall.webp'),
    morning: art('morning-hall.webp'),
    roulette: art('roulette-room.webp'),
  },
  revolver: art('revolver.webp'),
  omenNight: art('omen-night.webp'),
  omenGhost: art('omen-ghost.webp'),
  /** 컷신(Gemini로 그린 도트 장면). 그림이 넘어가는 방식으로 쓴다. */
  cut: {
    door: art('cut-door.webp'),
    steps: art('cut-steps.webp'),
    reload: art('cut-reload.webp'),
    nightDeath: [art('cut-night-death-1.webp'), art('cut-night-death-2.webp')],
    exile: [art('cut-exile-1.webp'), art('cut-exile-2.webp')],
  },
  /** 컷신 그림이 아직 없을 때 대신 깔리는 기존 장면(새 그림 아래 겹쳐 두어, 새 그림이 오면 저절로 가려진다). */
  cutFallback: {
    door: art('night-hall.webp'),
    steps: art('night-hall.webp'),
    reload: art('revolver.webp'),
    nightDeath: [art('omen-night.webp'), art('morning-hall.webp')],
    exile: [art('omen-ghost.webp'), art('day-hall.webp')],
  },
  /** 토론 중 분위기: 어른거리는 유령, 흔들리는 샹들리에. 검은 바탕 그림을 밝게 겹쳐(screen) 쓴다. */
  ghostSprite: art('fx-ghost.webp'),
  chandelier: art('fx-chandelier.webp'),
  font: `${base}fonts/neodgm.woff2`,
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

export type SceneKey = 'lobby' | 'day' | 'reveal' | 'night' | 'morning' | 'roulette' | 'town' | 'mafia';

export function sceneSrc(key: SceneKey): string {
  if (key === 'day' || key === 'reveal') return ART.scenes.day;
  if (key === 'night' || key === 'mafia') return ART.scenes.night;
  if (key === 'roulette') return ART.scenes.roulette;
  if (key === 'morning' || key === 'town') return ART.scenes.morning;
  return ART.scenes.lobby;
}

export function preloadArt() {
  // 밤 연출·유령 그림도 미리 받아 둔다. 처음 뜰 때 빈 화면이 보이지 않게.
  const cuts = [ART.cut.door, ART.cut.steps, ART.cut.reload, ...ART.cut.nightDeath, ...ART.cut.exile, ART.ghostSprite, ART.chandelier];
  for (const src of [...Object.values(ART.scenes), ART.omenNight, ART.omenGhost, ART.revolver, ...cuts]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }
}
