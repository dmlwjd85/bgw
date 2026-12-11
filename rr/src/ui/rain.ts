/** 대기실 빗방울. 움직임 줄이기를 켜거나 약한 기기면 적게 그린다. */
export function rainDensity(): number {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (save || cores <= 4) return 40;
  return 110;
}

export function mountRain(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const count = rainDensity();
  if (count <= 0) {
    canvas.remove();
    return () => {};
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const drops = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.6 + Math.random() * 1.4,
  }));
  let frame = 0;
  let running = true;
  const fit = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  };
  // 휴대폰에서도 가볍게: 화면 전체 캔버스는 1초에 30번만 다시 그리고(빗줄기는 그만큼 더 멀리 움직인다),
  // 크기 재기(배치 계산을 일으킨다)는 1초에 한 번쯤만 한다.
  let last = 0;
  let ticks = 0;
  fit();
  const draw = (now = 0) => {
    if (!running || !canvas.isConnected) return;
    frame = requestAnimationFrame(draw);
    if (now - last < 30) return;
    last = now;
    if (ticks++ % 30 === 0) fit();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(214, 222, 232, 0.55)';
    for (const drop of drops) {
      drop.y += 0.024 * drop.z;
      if (drop.y > 1.05) {
        drop.y = -0.05;
        drop.x = Math.random();
      }
      const x = Math.round(drop.x * canvas.width);
      const y = Math.round(drop.y * canvas.height);
      const len = Math.round(8 * drop.z);
      ctx.fillRect(x, y, 2, len);
    }
  };
  frame = requestAnimationFrame(draw);
  return () => {
    running = false;
    cancelAnimationFrame(frame);
  };
}
