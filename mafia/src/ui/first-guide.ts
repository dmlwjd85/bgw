/**
 * 첫 판 손가락 안내. 혼자 하기를 처음 하는 사람에게 누를 곳을 딱 세 번만 짚어 준다:
 * 수첩의 빈칸(book) → 낮에 의심할 얼굴(mark) → 투표할 얼굴(vote).
 * 한 번 해 본 자리는 다시 나오지 않고, 첫 판이 끝나면 모두 끝난다. 화면을 막거나 시간을 멈추지 않는다.
 */
import { readArchive } from '../sync/case-archive';

export const GUIDE_STEPS = ['book', 'mark', 'vote'] as const;
export type GuideStep = (typeof GUIDE_STEPS)[number];
const KEY = 'mafia-first-guide-v1';
let done: Set<string> | null = null;

function load(): Set<string> {
  // 이미 한 판이라도 끝까지 해 본 사람에게는 보이지 않는다.
  if (readArchive().games > 0) return new Set(GUIDE_STEPS);
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (Array.isArray(stored)) return new Set(stored.filter((step) => GUIDE_STEPS.includes(step)));
  } catch { /* 저장소를 못 쓰면 이번 화면에서만 기억한다 */ }
  return new Set();
}

export function guideOn(step: GuideStep): boolean {
  done ??= load();
  return !done.has(step);
}

export function guideDone(...steps: GuideStep[]): void {
  done ??= load();
  if (steps.every((step) => done!.has(step))) return;
  for (const step of steps) done.add(step);
  try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { /* 저장소를 못 쓰는 화면 */ }
}

/** 시험과 새로 들어온 화면에서 저장된 값을 다시 읽게 한다. */
export function reloadGuide(): void {
  done = null;
}

export const GUIDE_HAND = '<i class="guide-hand" aria-hidden="true"></i>';

/** 수첩에서 지금 누를 단추 하나에 손가락을 올린다. 같은지 다른지 고르는 일은 스스로 하게 둔다. */
export function guideBook(root: HTMLElement): void {
  if (!guideOn('book')) return;
  const target = root.querySelector<HTMLElement>('.proof-slot,.junior>.case-gold[data-file^="junior-"],.junior>.case-gold[data-file^="paper-"],[data-file="hearall"]');
  if (!target) return;
  target.classList.add('is-guided');
  target.insertAdjacentHTML('beforeend', GUIDE_HAND);
}

/**
 * 손가락이 옮겨 다닐 얼굴. 한 사람만 가리키면 정답처럼 보이므로 자리 순서대로 셋을 골라 돌아가며 짚는다.
 * 누가 마피아인지, 수첩에서 누가 걸렸는지는 보지 않는다.
 */
export function guideFaces(seats: number[]): number[] {
  if (seats.length <= 3) return seats;
  return [seats[0]!, seats[Math.floor(seats.length / 2)]!, seats[seats.length - 1]!];
}
