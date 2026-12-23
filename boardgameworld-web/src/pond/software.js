// WebGL이 없거나 소프트웨어 GL로 동작할 때도 같은 3D 정점과 관절을 사용한다.
// 삼각형 단위의 주사선 보간으로 비늘을 투영하고 물결이 닿은 칸만 굴절시킨다.
import { kinds } from './simulation.js';
import { skin, indices as full, compact, vertices, stride, bands, sections } from './body.js';

function pixels(im, w, h, rotate) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (rotate) ctx.setTransform(0, -1, -1, 0, w, h);
  ctx.drawImage(im, 0, 0, rotate ? h : w, rotate ? w : h);
  return ctx.getImageData(0, 0, w, h);
}
function mipLevel(length) {
  return length > 520 ? 0 : length > 226 ? 1 : length > 118 ? 2 : 3;
}
function raster(target, w, h, tex, f, ratio) {
  const mip = mipLevel(f.length * ratio);
  const k = kinds[f.type],
    fade = Math.min(1, f.age * 4);
  const step = f.length * ratio < 470 ? 2 : 1;
  const indices = step === 2 ? compact : full;
  skin(f, step);
  const v = vertices;
  for (let ring = 0; ring <= sections; ring += step)
    for (let j = 0; j <= bands; j += step) {
      const i = (ring * (bands + 1) + j) * stride;
      v[i] = (v[i] - v[i + 2] * 0.06) * ratio;
      v[i + 1] = (v[i + 1] - v[i + 2] * 0.15) * ratio;
      v[i + 3] *= 1024;
      v[i + 4] *= 1536;
      v[i + 5] =
        0.76 +
        0.34 * v[i + 7] -
        0.19 * v[i + 5] -
        0.26 * v[i + 6] +
        0.08 * Math.sin(f.phase * 0.44 + i * 0.005);
      v[i + 6] = (0.52 + 0.48 * Math.min(1, v[i + 7] * 2)) * fade;
    }
  const shadow = Math.round(0.022 * Math.min(w, h)) * (w + 1);
  for (let tri = 0; tri < indices.length; tri += 3) {
    let a = indices[tri] * stride,
      b = indices[tri + 1] * stride,
      c = indices[tri + 2] * stride;
    if (v[a + 1] > v[b + 1]) {
      const g = a;
      a = b;
      b = g;
    }
    if (v[a + 1] > v[c + 1]) {
      const g = a;
      a = c;
      c = g;
    }
    if (v[b + 1] > v[c + 1]) {
      const g = b;
      b = c;
      c = g;
    }
    const start = Math.max(0, Math.ceil(v[a + 1])),
      end = Math.min(h, Math.ceil(v[c + 1]));
    for (let y = start; y < end; y++) {
      const second = y >= v[b + 1];
      const m = second ? b : a,
        n = second ? c : b;
      const t = (y - v[a + 1]) / (v[c + 1] - v[a + 1]),
        r = (y - v[m + 1]) / (v[n + 1] - v[m + 1]);
      const x1 = v[a] + (v[c] - v[a]) * t,
        x2 = v[m] + (v[n] - v[m]) * r;
      const left = Math.max(0, Math.ceil(Math.min(x1, x2))),
        right = Math.min(w, Math.ceil(Math.max(x1, x2)));
      if (right <= left) continue;
      const u = v[a + 3] + (v[c + 3] - v[a + 3]) * t,
        q = v[a + 4] + (v[c + 4] - v[a + 4]) * t;
      const du = (v[m + 3] + (v[n + 3] - v[m + 3]) * r - u) / (x2 - x1);
      const dv = (v[m + 4] + (v[n + 4] - v[m + 4]) * r - q) / (x2 - x1);
      const br = v[a + 5] + (v[c + 5] - v[a + 5]) * t;
      const opacity = v[a + 6] + (v[c + 6] - v[a + 6]) * t;
      const db = (v[m + 5] + (v[n + 5] - v[m + 5]) * r - br) / (x2 - x1);
      const da = (v[m + 6] + (v[n + 6] - v[m + 6]) * r - opacity) / (x2 - x1);
      for (let x = left; x < right; x++) {
        const tx = (u + du * (x - x1)) | 0,
          ty = (q + dv * (x - x1)) | 0;
        if (ty < k.top || ty > k.bottom) continue;
        if (
          (f.type === 3 && tx < 268 && ty > 1039) ||
          (f.type === 4 && tx >= 268 && ty < 1065) ||
          (f.type === 5 && tx > 236 && tx < 276 && ty < 1290) ||
          (f.type === 2 && tx > 266 && ty > 786)
        )
          continue;
        const src = ((tx >> mip) + ((ty >> mip) << (10 - mip))) * 4;
        const strength = (tex[src + 3] * (opacity + da * (x - x1))) / 255;
        if (strength < 0.025) continue;
        const dst = (x + y * w) * 4;
        const sh = dst + shadow * 4;
        if (sh < target.length && x + shadow / (w + 1) < w) {
          const dim = 1 - 0.22 * strength;
          target[sh] *= dim;
          target[sh + 1] *= dim;
          target[sh + 2] *= dim;
        }
        const light = strength * (br + db * (x - x1));
        target[dst] = target[dst] * (1 - strength) + tex[src] * light * (1 - 0.29 * f.depth);
        target[dst + 1] = target[dst + 1] * (1 - strength) + tex[src + 1] * light;
        target[dst + 2] = target[dst + 2] * (1 - strength) + tex[src + 2] * light;
      }
    }
  }
}

export function software(canvas, bed, sheets) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const textures = sheets.map(() => []);
  // Only materialise a mip level when a visible fish actually needs it.
  function texture(f, ratio) {
    const index = kinds[f.type].sheet ?? 0;
    const i = mipLevel(f.length * ratio);
    return textures[index][i] ??= pixels(sheets[index], 1024 >> i, 1536 >> i, false).data;
  }
  let w, h, base, frame, raw, tmp;
  return (pond, field, theme) => {
    if (canvas.width !== w || canvas.height !== h) {
      w = canvas.width;
      h = canvas.height;
      base = null;
      frame = ctx.createImageData(w, h);
      raw = new Uint32Array(frame.data.buffer);
      tmp = new Uint32Array(w * h);
    }
    if (!base || theme !== bed) {
      bed = theme;
      base = pixels(bed, w, h, w < h && !(bed instanceof HTMLCanvasElement));
    }
    const ratio = w / pond.w;
    frame.data.set(base.data);
    for (const f of pond.fish) raster(frame.data, w, h, texture(f, ratio), f, ratio);
    if (field.life > 0) {
      tmp.set(raw);
      const cw = w / field.cols,
        ch = h / field.rows;
      for (let i = 0; i < field.now.length; i++) {
        const dx = field.slope[i * 2] - 128,
          dy = field.slope[i * 2 + 1] - 128;
        if (Math.abs(dx) + Math.abs(dy) < 2) continue;
        const x = i % field.cols,
          y = (i / field.cols) | 0;
        const top = i * 2,
          bot = top + 2 * field.cols,
          s = field.slope;
        if (x >= field.cols - 1 || y >= field.rows - 1) continue;
        const endX = Math.round((x + 1) * cw),
          endY = Math.round((y + 1) * ch);
        for (let row = Math.round(y * ch); row < endY; row++)
          for (let col = Math.round(x * cw); col < endX; col++) {
            const u = col / cw - x,
              v = row / ch - y;
            const gx =
              (1 - v) * (s[top] * (1 - u) + s[top + 2] * u) + v * (s[bot] * (1 - u) + s[bot + 2] * u) - 128;
            const gy =
              (1 - v) * (s[top + 1] * (1 - u) + s[top + 3] * u) +
              v * (s[bot + 1] * (1 - u) + s[bot + 3] * u) -
              128;
            const sx = Math.round(gx * 0.15);
            if (col + sx < 0 || col + sx >= w) continue;
            const shift = sx + Math.round(gy * 0.15) * w;
            const glow = (gx + gy) * -0.62;
            const d = row * w + col;
            if (d + shift < 0 || d + shift >= tmp.length) continue;
            raw[d] = tmp[d + shift];
            frame.data[4 * d + 1] += glow;
            frame.data[4 * d + 2] += glow;
          }
      }
    }
    ctx.putImageData(frame, 0, 0);
    ctx.fillStyle = '#f2ffe5';
    for (let i = 1; i < 96; i++) {
      const amp = 0.5 + 0.5 * Math.sin(pond.time * 0.9 + i);
      if (amp < 0.58) continue;
      ctx.globalAlpha = 0.22 * amp ** 4;
      const x = ((i * 0.61803) % 1) * w + Math.sin(i + pond.time * 0.22) * 12;
      const y = ((i * 0.1398 + pond.time * 0.004) % 1) * h;
      ctx.fillRect(x, y, ratio * 1.4, ratio * 1.4);
    }
    ctx.globalAlpha = 1;
    for (const p of pond.food) {
      const x = p.x * ratio,
        y = p.y * ratio,
        r = ratio * Math.max(4, pond.unit * 0.0032);
      const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
      grad.addColorStop(0, '#ffdf94');
      grad.addColorStop(0.65, '#ae5b21');
      grad.addColorStop(1, '#53220900');
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  };
}
