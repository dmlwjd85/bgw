/**
 * 수업 중 폰·TV 화면이 꺼지지 않게 붙잡아 둔다.
 * 토론이 3분씩 이어져도 화면이 잠기면 진행이 멈추거나 끊기기 쉽다.
 * 지원하지 않는 기기에서는 조용히 넘어간다.
 */
type Sentinel = { released: boolean; release(): Promise<void> };

let sentinel: Sentinel | null = null;
let wanted = false;

async function grab() {
  const wl = (navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } }).wakeLock;
  if (!wl || !wanted || document.visibilityState !== 'visible') return;
  if (sentinel && !sentinel.released) return;
  try {
    sentinel = await wl.request('screen');
  } catch {
    sentinel = null;
  }
}

export function keepScreenAwake() {
  if (wanted) return;
  wanted = true;
  void grab();
  // 일부 기기(iOS 사파리)는 손가락 동작 뒤에만 허락한다.
  window.addEventListener('pointerdown', () => void grab(), { passive: true });
  document.addEventListener('visibilitychange', () => void grab());
}
