// 이 기기에만 저장한다(외부 서버 없음). 진행 중인 판과 설정이 새로고침 뒤에도 이어진다.
import type { Seating } from './layout';

export interface Settings {
  seating: Seating;
  /** 흑 말을 180도 돌려 위쪽 사람 쪽으로 향하게 한다 */
  flipBlack: boolean;
  sound: boolean;
  /** 고른 말이 갈 수 있는 칸을 보여 준다 */
  hints: boolean;
  /** 무르기: 상대 동의가 필요한지, 바로 되돌리는지 */
  undoMode: 'ask' | 'direct';
  /** 말 디자인(테마) */
  pieces: string;
  /** 3D 그림자: 자동(기기 성능에 맞춤)·켬·끔 */
  shadows: 'auto' | 'on' | 'off';
}

export const DEFAULT_SETTINGS: Settings = {
  seating: 'long',
  flipBlack: true,
  sound: true,
  hints: true,
  undoMode: 'ask',
  pieces: 'obsidian',
  shadows: 'auto',
};

const GAME_KEY = 'bgw-chess-game-v1';
const SETTINGS_KEY = 'bgw-chess-settings-v1';
const MODE_KEY = 'bgw-chess-nextmode-v1';
const AI_KEY = 'bgw-chess-ai-v1';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function ls(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw ?? {}) as Partial<Settings>;
  return {
    seating: r.seating === 'short-wl' || r.seating === 'short-wr' ? r.seating : 'long',
    flipBlack: r.flipBlack !== false,
    sound: r.sound !== false,
    hints: r.hints !== false,
    undoMode: r.undoMode === 'direct' ? 'direct' : 'ask',
    pieces: typeof r.pieces === 'string' && r.pieces ? r.pieces : 'obsidian',
    shadows: r.shadows === 'on' || r.shadows === 'off' ? r.shadows : 'auto',
  };
}

function readJson(key: string, store: Store | null = ls()): unknown {
  try {
    const text = store?.getItem(key);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown, store: Store | null = ls()): void {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 공간이 없거나 막혀 있으면 저장 없이 계속한다 */
  }
}

export const loadSettings = (store?: Store | null): Settings => sanitizeSettings(readJson(SETTINGS_KEY, store));
export const saveSettings = (s: Settings, store?: Store | null): void => writeJson(SETTINGS_KEY, s, store);
export const loadGame = (store?: Store | null): unknown => readJson(GAME_KEY, store);
export const saveGame = (g: unknown, store?: Store | null): void => writeJson(GAME_KEY, g, store);
export const loadNextMode = (store?: Store | null): string => {
  const v = readJson(MODE_KEY, store);
  return typeof v === 'string' ? v : 'none';
};
export const saveNextMode = (id: string, store?: Store | null): void => writeJson(MODE_KEY, id, store);
/** 지금 두는 판의 AI 상대 (사람끼리면 null) — 다듬기는 ai.ts 의 sanitizeAiSeat */
export const loadAiSeat = (store?: Store | null): unknown => readJson(AI_KEY, store);
export const saveAiSeat = (a: unknown, store?: Store | null): void => writeJson(AI_KEY, a, store);
