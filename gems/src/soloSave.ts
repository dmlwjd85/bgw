import type { JourneySetup, Seat } from './game/engine';
import type { GameState } from './game/types';
import { VARIANT } from './variant';

/**
 * 혼자 하던 판 이어하기 (이 기기에만 저장).
 * 판 전체를 그대로 적어 두므로 더미 순서와 다음 장날까지 같다: 껐다 켜서 운을 바꿀 수 없다.
 */
const KEY = `gems-solo-${VARIANT}`;

export interface SoloSave {
  v: 1;
  state: GameState;
  seats: Seat[];
  goal: number;
  journey?: JourneySetup;
  at: number;
}

export function saveSolo(s: Omit<SoloSave, 'v' | 'at'>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, at: Date.now(), ...s }));
  } catch {
    /* 저장 공간이 없거나 사생활 보호 모드 */
  }
}

export function readSolo(): SoloSave | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as SoloSave;
    const st = s?.state;
    if (s?.v !== 1 || st?.version !== 1 || st.phase === 'over') return null;
    if ((st.variant ?? 'geosang') !== VARIANT || !Array.isArray(st.players) || !Array.isArray(s.seats) || st.players.length !== s.seats.length) return null;
    if (!Array.isArray(st.log) || !Array.isArray(st.market) || !Number.isInteger(st.turn)) return null;
    return s;
  } catch {
    return null;
  }
}

export function clearSolo() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* 무시 */
  }
}
