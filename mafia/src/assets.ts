/**
 * 그림과 글꼴 경로는 이 파일만 가리킨다.
 * 배경 다섯 장은 public/art 의 도트 장면이다.
 * 자리 그림은 도트 인물 초상화 30장(public/art/portraits)이다.
 */
const base = import.meta.env.BASE_URL;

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
  /** 정전 뒤 들킨 마피아 초상화에 뜨는 작은 도트 리볼버(Gemini 그림, 80×49, 투명 바탕). */
  gunMark: art('gun-mark.png'),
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
  /** 폰 화면 가운데 타원 탁자(위에서 내려다본 도트 그림, 바깥은 투명). */
  tableTop: art('table-top.webp'),
  soloHouse: art('moonlit-house.webp'),
  soloTable: art('council-table.webp'),
  font: `${base}fonts/neodgm.woff2`,
  /** 자리 그림: Gemini로 그린 도트 인물 초상화 30장(홀수 남자·짝수 여자). */
  icons: Array.from({ length: 30 }, (_, i) => art(`portraits/p${String(i + 1).padStart(2, '0')}.webp`)),
  /** 같은 초상화의 말하는 얼굴(입을 벌림)과 의심받는 얼굴(땀방울). Gemini로 같은 그림에서 표정만 바꿨다. */
  iconsTalk: Array.from({ length: 30 }, (_, i) => art(`portraits/p${String(i + 1).padStart(2, '0')}-talk.webp`)),
  iconsWorry: Array.from({ length: 30 }, (_, i) => art(`portraits/p${String(i + 1).padStart(2, '0')}-worry.webp`)),
} as const;

export type SceneKey = 'lobby' | 'day' | 'reveal' | 'night' | 'morning' | 'roulette' | 'town' | 'mafia';

export function sceneSrc(key: SceneKey): string {
  if (key === 'day' || key === 'reveal') return ART.scenes.day;
  if (key === 'night' || key === 'mafia') return ART.scenes.night;
  if (key === 'roulette') return ART.scenes.roulette;
  if (key === 'morning' || key === 'town') return ART.scenes.morning;
  return ART.scenes.lobby;
}

const held: HTMLImageElement[] = [];
export function preloadArt() {
  // 밤 연출·유령 그림도 미리 받아 둔다. 처음 뜰 때 빈 화면이 보이지 않게.
  const cuts = [ART.cut.door, ART.cut.steps, ART.cut.reload, ...ART.cut.nightDeath, ...ART.cut.exile, ART.ghostSprite, ART.chandelier];
  for (const src of [...Object.values(ART.scenes), ART.omenNight, ART.omenGhost, ART.revolver, ...cuts]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    // 받아 두기만 하면 처음 화면에 뜨는 순간에야 그림을 풀어서, 약한 기기에서는 컷신이 다 지나간 뒤에야 보였다.
    // 미리 풀어 두고, 풀어 둔 그림이 버려지지 않게 붙잡아 둔다.
    if (cuts.includes(src) || src === ART.omenNight) {
      held.push(img);
      void img.decode?.().catch(() => undefined);
    }
  }
}
