/**
 * '진행 중인 방' 화면의 선생님 비밀번호.
 * 화면에서만 막는 간단한 잠금이다(데이터베이스 규칙으로 막는 것은 아님).
 * 비밀번호 원문은 코드에 두지 않고 SHA-256 값만 둔다. 한 번 맞히면 그 기기에 기억한다.
 */
const PIN_SHA256 = '0c3c35fa6107ecbf655a62a230be8e6c8bcc50391f079da5653965e8efdb2e70';
const KEY = 'mafia-rooms-unlocked';

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text.normalize('NFC').trim());
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function roomsUnlocked(): boolean {
  try {
    return localStorage.getItem(KEY) === PIN_SHA256;
  } catch {
    return false;
  }
}

export async function tryUnlockRooms(pin: string): Promise<boolean> {
  try {
    const ok = (await sha256(pin)) === PIN_SHA256;
    if (ok) {
      try {
        localStorage.setItem(KEY, PIN_SHA256);
      } catch {
        /* 기억은 못 해도 이번에는 연다 */
      }
    }
    return ok;
  } catch {
    return false;
  }
}

export function lockRooms() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* 무시 */
  }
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
