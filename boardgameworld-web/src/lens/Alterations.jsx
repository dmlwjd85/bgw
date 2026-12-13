import React, { useLayoutEffect, useRef } from 'react';

// Only draw the active patches. All other pixels, including the entire left board,
// come from the unmodified artwork. The feature list is relative to a 340-unit short edge.
export function Alterations({ image, spots, seed }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    const img = new Image();
    img.onload = () => {
      node.width = img.naturalWidth;
      node.height = img.naturalHeight;
      const ctx = node.getContext('2d');
      const { width, height } = node;
      ctx.drawImage(img, 0, 0);
      const original = ctx.getImageData(0, 0, width, height).data;
      const patches = ctx.createImageData(width, height);
      const out = patches.data;
      spots.forEach(({ x, y, effect, painting }, i) => {
        const cx = Math.round((width * x) / 100),
          cy = Math.round((height * y) / 100);
        const turn = (seed + i) % 2 ? 1 : -1;
        const unit = Math.min(width, height) / 340;
        const radius = Math.round(18 * unit);
        for (let v = -radius; v <= radius; v++)
          for (let u = -radius; u <= radius; u++) {
            const d = Math.hypot(u, v) / radius;
            if (d >= 1) continue;
            const j = 4 * ((cy + v) * width + cx + u);
            const w = Math.min(1, (1 - d) * 2.7);
            const r = original[j],
              g = original[j + 1],
              b = original[j + 2];
            if (effect === 3 || effect === 4) {
              // Enlarge or shrink the brushwork and modulate light without erasing contours.
              const influence = (1 - d * d) ** 2;
              const offset = effect === 4 ? 0 : turn * 0.32 * influence;
              const p = j + 4 * (Math.round(v * offset) * width + Math.round(u * offset));
              const light = 1 - turn * 0.29 * influence;
              out[j] = original[p] * light;
              out[j + 1] = original[p + 1] * light;
              out[j + 2] = original[p + 2] * light;
              out[j + 3] = 255 * w;
            } else if (effect === 1) {
              // Shift coloured details while preserving highlights and shadows.
              const scale =
                (r * 0.3 + g * 0.59 + b * 0.11) /
                (turn === 1 ? g * 0.3 + b * 0.59 + r * 0.11 : b * 0.3 + r * 0.59 + g * 0.11);
              const k = Math.min(1.22, Math.max(0.75, scale || 1));
              out[j] = (turn === 1 ? g : b) * k;
              out[j + 1] = (turn === 1 ? b : r) * k;
              out[j + 2] = (turn === 1 ? r : g) * k;
              out[j + 3] = w * 245;
            } else if (effect === 2) {
              // Dim bright stars without darkening their surrounding sky.
              out[j] = r * 0.32;
              out[j + 1] = g * 0.28;
              out[j + 2] = b * 0.4;
              out[j + 3] = 255 * w * Math.min(1, Math.max(r, g, b) / 160);
            } else {
              // Change a detail's size and position, smoothly anchored at the boundary.
              const falloff = (1 - d * d) ** 2;
              const dx = Math.round(
                (turn * (painting ? 4.6 : 7) * unit - u * (painting ? 0.26 : 0.47)) * falloff
              );
              const dy = Math.round(((painting ? 2.8 : 4) * unit - v * (painting ? 0.26 : 0.47)) * falloff);
              const p = j + 4 * (dy * width + dx);
              out[j] = original[p];
              out[j + 1] = original[p + 1];
              out[j + 2] = original[p + 2];
              out[j + 3] = 255 * w;
            }
          }
      });
      ctx.putImageData(patches, 0, 0);
    };
    img.src = image;
    return () => {
      img.onload = null;
    };
  }, [image, spots, seed]);
  return <canvas className="retouch" aria-hidden="true" ref={ref} />;
}
