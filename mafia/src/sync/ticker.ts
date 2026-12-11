/**
 * 방장 화면의 진행 시계.
 * 브라우저는 숨겨진 탭·가려진 창의 setInterval을 1초, 5분이 넘으면 1분에 한 번까지 늦춘다.
 * 그러면 0.8초마다 한 장씩 여는 개표가 멈춘 것처럼 보인다. 전용 작업자(Worker)의 시계는 덜 늦춰지므로
 * 거기서 박자를 받고, 화면이 다시 보이면 바로 한 번 더 돈다. Worker가 없으면(시험 환경 등) 보통 시계를 쓴다.
 */
export function steadyInterval(fn: () => void, ms: number): () => void {
  let worker: Worker | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  try {
    if (typeof Worker === 'function' && typeof Blob === 'function' && typeof URL?.createObjectURL === 'function') {
      const url = URL.createObjectURL(new Blob([`setInterval(function(){postMessage(0)},${ms});`], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = () => fn();
      URL.revokeObjectURL(url);
    }
  } catch {
    worker = null;
  }
  // 작업자가 막혀도(보안 정책 등) 멈추지 않게 보통 시계를 함께 둔다. 같은 박자에 두 번 돌아도 tick은 안전하다.
  timer = setInterval(fn, worker ? ms * 4 : ms);
  (timer as { unref?: () => void }).unref?.();
  const wake = () => {
    if (typeof document === 'undefined' || document.visibilityState === 'visible') fn();
  };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', wake);
  if (typeof window !== 'undefined') window.addEventListener('focus', wake);
  return () => {
    worker?.terminate();
    if (timer) clearInterval(timer);
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', wake);
    if (typeof window !== 'undefined') window.removeEventListener('focus', wake);
  };
}
