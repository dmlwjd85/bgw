let frame = 0;
let drops: { x: number; y: number; z: number }[] = [];

export function mountRain(canvas: HTMLCanvasElement | null) {
  cancelAnimationFrame(frame);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const fit = () => {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));
    if (drops.length === 0) {
      drops = Array.from({ length: 140 }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: 0.4 + Math.random() * 1.2,
      }));
    }
  };
  fit();
  const draw = () => {
    if (!canvas.isConnected) return;
    if (canvas.width < 2) fit();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(210, 214, 220, 0.28)';
    ctx.lineWidth = 1;
    for (const drop of drops) {
      drop.y += 0.008 * drop.z;
      if (drop.y > 1) drop.y = -0.05;
      const x = drop.x * canvas.width;
      const y = drop.y * canvas.height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2 * drop.z, y + 14 * drop.z);
      ctx.stroke();
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
}
