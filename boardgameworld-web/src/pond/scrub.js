// Measure the alpha of actual algae pixels, including the wispy edges, only on
// the small patches the brush hits. Never sample the full aquarium.
function ink(ctx) {
  const { width, height } = ctx.canvas;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  let sum = 0;
  for (let i = 3; i < pixels.length; i += 4) sum += pixels[i];
  return sum;
}

function wipe(patch, from, to) {
  const { ctx, button, initial } = patch;
  const box = button.getBoundingClientRect();
  const radius = Math.max(24, box.width * 0.19);
  if (Math.max(from.x, to.x) < box.left - radius || Math.min(from.x, to.x) > box.right + radius ||
      Math.max(from.y, to.y) < box.top - radius || Math.min(from.y, to.y) > box.bottom + radius) return;
  const factor = ctx.canvas.width / box.width;
  ctx.beginPath();
  ctx.moveTo((from.x - box.left) * factor, (from.y - box.top) * factor);
  ctx.lineTo((to.x - box.left) * factor + 0.01, (to.y - box.top) * factor);
  // Feather the edges of each stroke so the glass clears gradually.
  for (const opacity of [0.22, 0.52, 1]) {
    ctx.lineWidth = radius * factor * (2.35 - opacity * 0.6);
    ctx.globalAlpha = opacity;
    ctx.stroke();
  }
  // Let the last few specks rinse away.
  patch.progress = Math.min(1, (1 - ink(ctx) / initial) / 0.76);
  if (patch.progress === 1) {
    button.disabled = true;
    button.classList.add('rinsed');
  }
}

export function scrub(tray, stain, pond, prompt, complete) {
  const patches = [];
  let pointer, last, lastRipple = -Infinity, displayed = -1;
  function update() {
    const remaining = patches.filter(p => p.progress < 1).length;
    const progress = patches.reduce((total, p) => total + p.progress, 0) / patches.length;
    const percent = Math.floor(progress * 100);
    if (displayed !== percent) {
      prompt.textContent = '물때를 문질러요 · ' + percent + '%';
      displayed = percent;
    }
    if (!remaining) complete();
  }

  const flip = Math.random() < 0.5;
  for (const [x, y] of [[24, 22], [72, 46], [34, 78]]) {
    const button = document.createElement('button');
    button.style.setProperty('--x', (flip ? 100 - x : x) + '%');
    button.style.setProperty('--y', y + '%');
    button.setAttribute('aria-label', '물때 ' + (patches.length + 1) + ' 닦기');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.save();
    ctx.translate(96, 96);
    ctx.rotate(Math.random() * Math.PI);
    ctx.drawImage(stain, -93, -93, 186, 186);
    ctx.restore();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    const patch = { button, ctx, initial: ink(ctx), progress: 0 };
    patches.push(patch);
    // Keyboard and assistive technology can clean one spot at a time.
    button.onclick = e => {
      if (e.detail || button.disabled) return;
      patch.progress = 1;
      button.disabled = true;
      button.classList.add('rinsed');
      update();
    };
    button.append(canvas);
    tray.append(button);
  }
  function stroke(e) {
    if (e.pointerId !== pointer) return;
    const now = { x: e.clientX, y: e.clientY };
    if (last && last.x === now.x && last.y === now.y) return;
    for (const patch of patches) if (patch.progress < 1) wipe(patch, last || now, now);
    last = now;
    if (e.timeStamp - lastRipple > 70) {
      pond.touch(now.x, now.y, 0.36);
      lastRipple = e.timeStamp;
    }
    update();
  }
  tray.onpointerdown = e => {
    if (pointer != null || e.button !== 0) return;
    pointer = e.pointerId;
    tray.setPointerCapture(pointer);
    last = null;
    stroke(e);
  };
  tray.onpointermove = stroke;
  tray.onpointerup = e => {
    stroke(e);
    if (e.pointerId === pointer) pointer = null;
  };
  tray.onlostpointercapture = tray.onpointercancel = e => {
    if (e.pointerId === pointer) pointer = null;
  };
  tray.hidden = false;
  update();
}
