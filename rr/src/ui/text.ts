import type { PublicState } from '../game/types';
import { shareRoot } from '../../../shared/app-shell.js';

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

export const TALK_RULE =
  '같은 모둠은 이 화면을 보며 상의하세요. 다른 모둠과는 바로 옆자리하고만 작게 말합니다. 크게 말하거나 쪽지, 메신저로 알리지 않습니다.';

export function roomUrl(code: string): string {
  // 스토어 앱 안의 주소(localhost)는 다른 기기에서 열 수 없어, 앱에서는 공개 사이트 주소로 초대한다.
  const url = new URL(shareRoot(import.meta.env.BASE_URL, window.location.origin));
  url.searchParams.set('room', code);
  return url.toString();
}

export function clockOf(pub: PublicState, now: number): { text: string; low: boolean; ratio: number } | null {
  let ms: number | null = null;
  if (pub.phase === 'paused') ms = pub.pausedRemainingMs;
  else if (pub.phase === 'playing' && pub.turnEndsAt != null) ms = Math.max(0, pub.turnEndsAt - now);
  if (ms == null) return null;
  const total = pub.turnDurationMs || 1;
  return {
    text: String(Math.ceil(ms / 1000)),
    low: ms <= 10_000,
    ratio: Math.max(0, Math.min(1, ms / total)),
  };
}

export function chamberWord(value: 'unknown' | 'bullet' | 'empty' | 'bullet' | 'empty'): string {
  if (value === 'bullet') return '탄환';
  if (value === 'empty') return '빈칸';
  return '미확인';
}
