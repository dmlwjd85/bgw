/**
 * 방 안의 모든 기기가 같은 시각을 보게 하는 공용 시계.
 *
 * 게임 상태에 적힌 시각(단계가 끝나는 때, 단계가 바뀐 때)은 방장 기기의 시계로 찍힌다.
 * 기기마다 시계가 몇 초씩 다를 수 있어서, 참가자는 "방장 시계 − 내 시계"(skew)를 알아 두고
 * 남은 시간과 연출 위치를 방장 시계 기준으로 계산한다. 이렇게 하면 느린 기기도 같은 순간에 같은 장면을 본다.
 */
let skew = 0;

/** 방장 시계로 본 지금 */
export const hostNow = (): number => Date.now() + skew;

/** 방장 시계로 찍힌 시각을 이 기기 시계로 */
export const toLocal = (hostTs: number): number => hostTs - skew;

/** 방장 시계 − 내 시계 (ms). 방장 기기와 같은 기기 안에서는 0 */
export function setHostSkew(ms: number): void {
  skew = Number.isFinite(ms) ? Math.round(ms) : 0;
}
export const hostSkew = (): number => skew;

/**
 * 서버 시각과의 차이로 skew 를 구한다.
 * 방장 시각 = 서버 시각 − hostOffset, 내 시각 = 서버 시각 − myOffset → 방장 − 나 = myOffset − hostOffset
 */
export const skewFromOffsets = (myOffset: number, hostOffset: number): number => myOffset - hostOffset;

/**
 * 연출이 시작된 때(방장 시계)로부터 지금 얼마나 지났는지. 값이 이상하면(미래이거나 너무 오래됨) 0으로 본다:
 * 그 경우 이 기기가 받은 순간부터 처음부터 튼다.
 */
export function cueElapsed(startAt: number | null | undefined, now = hostNow(), maxMs = 20_000): number {
  if (typeof startAt !== 'number' || !Number.isFinite(startAt)) return 0;
  const e = now - startAt;
  if (e < -1500 || e > maxMs) return 0;
  return Math.max(0, e);
}

/**
 * 막 화면에 올라온 연출을 공용 시각에 맞춘다: 그 안의 CSS 애니메이션을 모두 "지난 시간" 위치로 옮긴다.
 * 늦게 받은 기기·잠깐 멈췄던 기기는 처음부터 다시 트는 대신 지금 장면으로 건너뛴다.
 */
export function seekAnimations(el: Element | null, elapsedMs: number): void {
  if (!el || elapsedMs < 60) return;
  const node = el as HTMLElement;
  if (node.dataset.synced === '1') return;
  node.dataset.synced = '1';
  try {
    for (const a of el.getAnimations({ subtree: true })) a.currentTime = elapsedMs;
  } catch {
    /* 지원하지 않는 브라우저에서는 받은 순간부터 그대로 튼다 */
  }
}
