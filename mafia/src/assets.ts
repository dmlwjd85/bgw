/**
 * 그림과 글꼴 경로는 이 파일만 가리킨다.
 * 배경은 public/art 의 도트 장면이다. 만드는 길은 docs/art.md
 * 자리 그림은 도트 인물 초상화 30장(public/art/portraits)이다.
 */
const base = import.meta.env.BASE_URL;

export function art(name: string): string {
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
  /** 폰·태블릿 탁자 칸의 방: 양탄자 위에 둥근 탁자를 얹는다. 탁자는 tableTop 이 따로 그린다. */
  tableRoom: { day: art('table-hall-day.webp'), night: art('table-hall-night.webp') },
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
  /**
   * 컷신 그림이 아직 안 왔을 때 대신 깔리는 장면. 같은 세로 그림이어야 한다.
   * 가로 그림(저택 방)을 깔면 TV에서 세로 컷신 양옆으로 엉뚱한 방이 비쳐 보인다.
   */
  cutFallback: art('omen-night.webp'),
  /** 토론 중 분위기: 어른거리는 유령, 흔들리는 샹들리에. 검은 바탕 그림을 밝게 겹쳐(screen) 쓴다. */
  ghostSprite: art('fx-ghost.webp'),
  chandelier: art('fx-chandelier.webp'),
  /** 폰 화면 가운데 타원 탁자(위에서 내려다본 도트 그림, 바깥은 투명). */
  tableTop: art('round-table.webp'),
  /** 직업 카드 원화(Gemini 도트, 3:4). 같은 대화에서 이어 그려 화풍이 같다. */
  roles: {
    mafia: art('roles/mafia.webp'),
    godfather: art('roles/godfather.webp'),
    police: art('roles/police.webp'),
    doctor: art('roles/doctor.webp'),
    lawyer: art('roles/lawyer.webp'),
    detective: art('roles/detective.webp'),
    avenger: art('roles/avenger.webp'),
    citizen: art('roles/citizen.webp'),
    lover: art('roles/lover.webp'),
    back: art('roles/back.webp'),
  },
  /** 시민 카드 네 장: 청년, 여자, 할아버지, 할머니. 그 사람 초상화에 맞춰 고른다. */
  citizens: [art('roles/citizen.webp'), art('roles/citizen-2.webp'), art('roles/citizen-3.webp'), art('roles/citizen-4.webp')],
  /** 혼자 하기 정전 때 숨는 곳 네 칸(SOLO_HIDES 순서). */
  hides: [0, 1, 2, 3].map((i) => art(`hide-${i}.webp`)),
  /** 개표할 때 탁자에서 날아오는 봉인된 투표 봉투(투명 바탕). */
  ballot: art('ballot.webp'),
  soloHouse: art('moonlit-house.webp'),
  soloTable: art('council-table.webp'),
  font: `${base}fonts/neodgm.woff2`,
  /** 자리 그림: Gemini로 그린 도트 인물 초상화 30장(홀수 남자·짝수 여자). */
  icons: Array.from({ length: 30 }, (_, i) => art(`portraits/p${String(i + 1).padStart(2, '0')}.webp`)),
  /** 같은 초상화의 말하는 얼굴(입을 벌림)과 의심받는 얼굴(땀방울). Gemini로 같은 그림에서 표정만 바꿨다. */
  iconsTalk: Array.from({ length: 30 }, (_, i) => art(`portraits/p${String(i + 1).padStart(2, '0')}-talk.webp`)),
  iconsWorry: Array.from({ length: 30 }, (_, i) => art(`portraits/p${String(i + 1).padStart(2, '0')}-worry.webp`)),
} as const;

/** 나이 든 초상화 번호(교장 선생님, 노병, 할아버지, 할머니, 어부). */
const ELDERS = new Set([14, 15, 25, 28, 29]);

/** 직업 카드 그림. 시민은 그 사람 초상화 번호(홀수 남자·짝수 여자)에 맞춘다. */
export function roleArt(role: keyof typeof ART.roles, icon = 1): string {
  return role === 'citizen' ? ART.citizens[(icon + 1) % 2 + (ELDERS.has(icon) ? 2 : 0)]! : ART.roles[role];
}
/** 사건 표지(이야기 순서). 왼쪽 삼분의 일은 글자를 얹도록 어둡게 그렸다. */
export const coverY = ['82%', '100%', '78%', '35%', '92%', '100%', '70%', '100%', '62%', '78%'];
export const coverArt = (chapter: number): string => art(`cases/${chapter + 1}.webp`);
/** 표지 그림과, 낮은 칸에서도 주인공 물건이 잘리지 않을 세로 위치. */
export function caseCover(chapter: number): string {
  return `background-image:linear-gradient(90deg,#07111fd0 12%,#07111f00 58%),url(${coverArt(chapter)});background-position:right ${coverY[chapter] ?? '70%'}`;
}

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
  const cuts = [ART.cut.door, ART.cut.steps, ART.cut.reload, ...ART.cut.nightDeath, ...ART.cut.exile, ART.ghostSprite, ART.chandelier, ART.roles.back, ART.ballot];
  // 직업 카드는 뒤집는 순간 바로 보여야 한다. 누가 무엇을 받아 가는지 티가 나지 않게 늘 시민 네 장까지 모두 받는다.
  const cards = [...new Set([...Object.values(ART.roles), ...ART.citizens])].filter((src) => src !== ART.roles.back && src !== ART.roles.lover);
  for (const src of [...Object.values(ART.scenes), ...Object.values(ART.tableRoom), ART.tableTop, ART.omenNight, ART.omenGhost, ART.revolver, ...cuts, ...cards]) {
    const img = new Image();
    img.decoding = 'async';
    if (cards.includes(src)) img.fetchPriority = 'low';
    img.src = src;
    // 받아 두기만 하면 처음 화면에 뜨는 순간에야 그림을 풀어서, 약한 기기에서는 컷신이 다 지나간 뒤에야 보였다.
    // 미리 풀어 두고, 풀어 둔 그림이 버려지지 않게 붙잡아 둔다.
    if (cuts.includes(src) || src === ART.omenNight) {
      held.push(img);
      void img.decode?.().catch(() => undefined);
    }
  }
}

/** 혼자 하기에서만 쓰는 그림: 정전 때 숨는 곳과 열 사건 표지. 갑자기 떠도 빈칸이 보이지 않게 미리 받는다. */
export function preloadSolo() {
  for (const src of [...ART.hides, ...coverY.map((_, i) => coverArt(i))]) {
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = 'low';
    img.src = src;
  }
}
