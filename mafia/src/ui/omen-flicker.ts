/**
 * 정전 예고: 정전이 오는 날, 불이 나가기 전까지 가끔 화면이 짧게 깜빡인다(평균 9초에 한 번쯤).
 * 시계처럼 자주 불러 주면 된다. 깜빡일 때 root에 is-flicker를 잠깐 붙인다.
 */
import type { PublicState } from '../game/types';

export function makeOmenFlicker(root: HTMLElement) {
  let lastCheck = 0;
  let nextAt = 0;
  return (pub: PublicState | null | undefined) => {
    const now = Date.now();
    if (now - lastCheck < 200) return;
    lastCheck = now;
    const due = !!pub && pub.phase === 'day' && pub.event?.kind === 'blackout' && !pub.blackout && !pub.blackoutOver;
    if (!due) {
      nextAt = 0;
      return;
    }
    if (!nextAt) nextAt = now + 2500 + Math.random() * 5000;
    if (now < nextAt) return;
    nextAt = now + 5000 + Math.random() * 9000;
    root.classList.remove('is-flicker', 'is-flicker-long');
    void root.offsetWidth;
    root.classList.add(Math.random() < 0.3 ? 'is-flicker-long' : 'is-flicker');
    window.setTimeout(() => root.classList.remove('is-flicker', 'is-flicker-long'), 900);
  };
}
