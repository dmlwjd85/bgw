import type { Color } from '../types';

/**
 * 판의 세계(본편 조선, 확장편 중국…). 규칙과 숫자는 모두 같고, 이름과 글과 그림 묶음만 다르다.
 * 새 편을 더할 때는 이 틀을 채운 파일 하나와 고장 다섯(journey.ts)만 있으면 된다.
 */
export type WorldId = 'joseon' | 'china' | 'japan';

export type SpecialKind = 'inn' | 'port' | 'pawn' | 'fair' | 'post' | 'academy';
export type RumorKind = 'har' | 'dro' | 'sink' | 'qing' | 'insp' | 'fest' | 'trade' | 'calm';

/** 이야기 장면 한 장 */
export interface Scene {
  herald: string;
  name: string;
  seal: string;
  title: string;
  line: string;
  story: string;
}

export interface World {
  id: WorldId;
  /** 게임 이름 아래 붙는 편 이름 */
  name: string;
  title: string;
  tagline: string;
  /** public/art/ 아래 그림 묶음 폴더 */
  art: string;
  /** 이 편만의 배경 음악(public/bgm/<이름>.mp3). 없으면 본편 음악을 쓴다 */
  bgm?: { title?: string; market?: string };
  goods: { name: string; hex: string; ink: string }[];
  coin: string;
  coinHex: string;
  tiers: [string, string, string];
  /** 신분 넷과 마지막 이름 */
  ranks: [string, string, string, string];
  hero: string;
  /** 문장 속에 끼우는 말 */
  w: {
    /** 마지막 이름을 길게 부를 때 */
    heroFull: string;
    /** 맨 윗줄 가게 */
    top: string;
    /** 마지막에 추천해 주는 상인 모임 */
    guild: string;
    /** 줄을 대는 상대 */
    court: string;
    /** 세금 걷는 곳 */
    office: string;
    ban: string;
    banHanja: string;
    /** 출신을 부르는 말 */
    home: string;
    capital: string;
    /** 여정 이름과 한 줄 소개 */
    road: string;
    roadTag: string;
    roadDoor: string;
    roadEnd: string;
    roadEndOpen: string;
    roadEndShut: string;
    roadDone: string;
    /** 판이 길어져 장이 파할 때 */
    closing: string;
    closingWho: string;
    start: string;
    startHerald: string;
  };
  /** 여정을 처음 시작할 때와 다 마쳤을 때의 장면 */
  prologue: Scene[];
  ending: [Scene, Scene];
  provinces: { name: string; town: string; color: Color }[];
  specials: Record<SpecialKind, { name: string; text: string }>;
  rumors: Record<RumorKind, { name: string; art: number; text: (c: string) => string }>;
  immuneWhy: Record<RumorKind, string>;
  /** 줄대는 상대마다 이름 · 낙관 · 별칭 · 대사 */
  courts: Record<string, { title: string; seal: string; sub: string; line: string; voice?: string }>;
  doors: readonly [string, string, string, string];
  /** 의뢰서를 붙인 사람 */
  orders: Record<string, string>;
  /** 카드 그림에 그려진 물건 (단계 × 색) */
  items: Record<string, string>;
  startLore: Record<number, string>;
  startVow: string;
  rankLore: Record<number, { seal: string; title: string; line: string; opens: string }>;
}
