/**
 * '진행 중인 방' 화면의 선생님 비밀번호.
 * 화면에서만 막는 간단한 잠금이다(데이터베이스 규칙으로 막는 것은 아님).
 * 비밀번호 원문은 코드에 두지 않고 SHA-256 값만 둔다.
 * 기기에 기억하지 않는다: 방 목록 화면을 나갔다가 다시 들어오면 또 묻는다.
 */
const PIN_SHA256 = 'cc8fcb824ab5150c2d90d67324892a911bea2c697fab8835e3752d721d99453d';
const KEY = 'mafia-rooms-unlocked';

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text.normalize('NFC').trim());
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

let unlocked = false;
// 예전 판(기기에 기억하던 판)이 남긴 기록은 지운다.
try {
  localStorage.removeItem(KEY);
} catch {
  /* 무시 */
}

export function roomsUnlocked(): boolean {
  return unlocked;
}

export async function tryUnlockRooms(pin: string): Promise<boolean> {
  try {
    const ok = (await sha256(pin)) === PIN_SHA256;
    if (ok) unlocked = true;
    return ok;
  } catch {
    return false;
  }
}

export function lockRooms() {
  unlocked = false;
}

export function roomsLockHtml(wrong = false): string {
  return `<section class="rooms-screen rooms-lock">
    <header class="rooms-head">
      <h1>진행 중인 방</h1>
      <p>선생님만 볼 수 있어요. 비밀번호를 넣어 주세요.</p>
    </header>
    <form class="rooms-lock-form" data-rooms-lock>
      <input type="password" data-rooms-pin autocomplete="current-password" aria-label="선생님 비밀번호" placeholder="비밀번호">
      ${wrong ? '<p class="rooms-lock-wrong" role="alert">비밀번호가 맞지 않아요.</p>' : ''}
      <button type="submit" class="primary">열기</button>
    </form>
    <button type="button" data-act="rooms-home">처음 화면으로</button>
  </section>`;
}
