import { forgetMafiaTicket } from '../ui/resume-card';
const TOKEN = 'mafia-player-token';
const KEY = 'mafia-player-key';
const SAVED = 'mafia-player-saved';

export interface SavedSeat {
  token: string;
  key: string;
  code: string;
  seat: number;
  name: string;
}

function sessionGet(key: string): string {
  try {
    return sessionStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function sessionSet(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* 사생활 보호 모드 */
  }
}

export function loadSavedSeat(): SavedSeat | null {
  try {
    const raw = localStorage.getItem(SAVED);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSeat;
    // Firebase 자리는 열쇠 없이 토큰만으로 다시 앉는다.
    if (!parsed.token || typeof parsed.key !== 'string' || !parsed.code || typeof parsed.seat !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

/** 이 탭의 토큰. 새로고침은 유지되고, 다른 탭과는 섞이지 않는다. */
export function tabIdentity(): { token: string; key: string; returning: boolean } {
  const sessionToken = sessionGet(TOKEN);
  const sessionKey = sessionGet(KEY);
  if (sessionToken && sessionKey) return { token: sessionToken, key: sessionKey, returning: true };
  if (sessionToken) return { token: sessionToken, key: '', returning: false };
  const saved = loadSavedSeat();
  if (saved) {
    sessionSet(TOKEN, saved.token);
    sessionSet(KEY, saved.key);
    return { token: saved.token, key: saved.key, returning: true };
  }
  const token = crypto.randomUUID();
  sessionSet(TOKEN, token);
  return { token, key: '', returning: false };
}

export function storeTabKey(key: string) {
  sessionSet(KEY, key);
}

export function rememberSeat(saved: SavedSeat) {
  sessionSet(TOKEN, saved.token);
  sessionSet(KEY, saved.key);
  try {
    localStorage.setItem(SAVED, JSON.stringify(saved));
  } catch {
    /* 저장 실패여도 이번 탭 접속은 유지된다 */
  }
}

/** 대기실에서 나가면 새로고침이 같은 자리에 다시 앉히지 않게 저장을 지운다. */
export function forgetSeat() {
  try {
    localStorage.removeItem(SAVED);
    forgetMafiaTicket(localStorage);
  } catch {
    /* 사생활 보호 모드 */
  }
}
