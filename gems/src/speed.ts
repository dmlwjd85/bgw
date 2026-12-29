import { isDhsApp } from './variant';

/**
 * 컴퓨터 빠르기 (이 기기에만 저장).
 * 보통: 사람처럼 뜸을 들이고, 남이 줄을 대도 장면을 다 보여 준다. 빠름: 바로바로 두고, 남의 줄대기는 짧은 띠로 알린다.
 */
export type Speed = 'normal' | 'fast';
export const SPEED_LABEL: Record<Speed, string> = { normal: '보통', fast: '빠름' };

const KEY = 'dhs-speed';
let now: Speed | null = null;

export function speed(): Speed {
  if (!isDhsApp()) return 'normal';
  if (now === null) {
    try {
      now = localStorage.getItem(KEY) === 'fast' ? 'fast' : 'normal';
    } catch {
      now = 'normal';
    }
  }
  return now;
}

export function setSpeed(next: Speed) {
  now = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* 저장이 안 되면 이번에만 */
  }
}
