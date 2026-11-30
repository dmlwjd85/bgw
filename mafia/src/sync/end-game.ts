/** 호스트가 방을 복원할 때 쓰는 브라우저 저장 키. */
export const HOST_CODE_KEY = 'mafia-host-code';

/** 방이 지워진 뒤 학생 폰에 보이는 짧은 안내. */
export const ROOM_ENDED = '방장이 방을 닫았어요';

export const END_GAME_CONFIRM =
  '방에서 나갈까요? 방장이 나가면 방이 없어지고 모든 참가자가 처음 화면으로 돌아갑니다.';

export function clearHostRestore() {
  try {
    localStorage.removeItem(HOST_CODE_KEY);
  } catch {
    /* 사생활 보호 모드 */
  }
}

export function readHostRestore(): string | null {
  try {
    return localStorage.getItem(HOST_CODE_KEY);
  } catch {
    return null;
  }
}

export function writeHostRestore(code: string) {
  try {
    localStorage.setItem(HOST_CODE_KEY, code);
  } catch {
    /* 사생활 보호 모드 */
  }
}

/** RTDB 방이 통째로 없어졌는지. 학생 공개 보드가 null이면 그렇다. */
export function isRoomGone(pub: unknown): boolean {
  return pub == null;
}
