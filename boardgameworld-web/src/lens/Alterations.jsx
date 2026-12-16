import React, { useLayoutEffect, useRef } from 'react';

// Keep the shading of the actual material. Saturated details change hue, while
// near-neutral details get a warmer highlight or deeper shadow in the same palette.
function tint(pixels, direction) {
  const angle = direction * Math.PI * .37;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  let mean = 0;
  for (let i = 0; i < pixels.length; i += 4)
    mean += .299 * pixels[i] + .587 * pixels[i + 1] + .114 * pixels[i + 2];
  const brighten = mean * 4 / pixels.length < 98;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    // Rotate chroma in YIQ, keeping neutral areas neutral.
    const y = .299 * r + .587 * g + .114 * b;
    const u = .596 * r - .274 * g - .322 * b;
    const v = .211 * r - .523 * g + .312 * b;
    const a = u * cos - v * sin, c = u * sin + v * cos;
    const neutral = Math.max(0, 1 - Math.hypot(u, v) / 58);
    const value = y + (brighten ? 1 : -1) * (9 + 34 * neutral);
    pixels[i] = value + .956 * a + .621 * c + 9 * neutral;
    pixels[i + 1] = value - .272 * a - .647 * c;
    pixels[i + 2] = value - 1.106 * a + 1.703 * c - 12 * neutral;
  }
}

// Paint only inside pre-indexed contours. The original and output pixels have
// identical coordinates. No transform, resampling of neighbours or full-frame read.
export function renderDetails(canvas, img, spots) {
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  const tile = document.createElement('canvas');
  const brush = tile.getContext('2d', { willReadFrequently: true });
  for (const { region } of spots) {
    const { width, height, left, top, w, h, outline, backdrop } = region;
    const sx = canvas.width / width, sy = canvas.height / height;
    const x = Math.floor(left * sx), y = Math.floor(top * sy);
    tile.width = Math.ceil((left + w) * sx) - x;
    tile.height = Math.ceil((top + h) * sy) - y;
    brush.drawImage(img, -x, -y);
    const path = new Path2D();
    for (let i = 0; i < outline.length; i += 2) {
      const px = (left + outline[i] + .5) * sx - x;
      const py = (top + outline[i+1] + .5) * sy - y;
      if (i) path.lineTo(px, py);
      else path.moveTo(px, py);
    }
    path.closePath();
    if (backdrop) {
      // Only isolated objects with a nearly uniform surround qualify.
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = .93;
      ctx.fillStyle = ctx.strokeStyle = 'rgb(' + backdrop.join(',') + ')';
      ctx.lineWidth = 1.6 * Math.min(sx, sy);
      ctx.lineJoin = 'round';
      ctx.fill(path);
      ctx.stroke(path);
      ctx.restore();
    } else {
      const patch = brush.getImageData(0, 0, tile.width, tile.height);
      tint(patch.data, (left + top) % 2 ? 1 : -1);
      brush.putImageData(patch, 0, 0);
      brush.globalCompositeOperation = 'destination-in';
      brush.fill(path);
      ctx.drawImage(tile, x, y);
    }
  }
}

export function Alterations({ image, spots }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const img = new Image();
    img.onload = () => renderDetails(ref.current, img, spots);
    img.src = image;
    return () => { img.onload = null; };
  }, [image, spots]);
  return <canvas className="retouch" aria-hidden="true" ref={ref} />;
}
