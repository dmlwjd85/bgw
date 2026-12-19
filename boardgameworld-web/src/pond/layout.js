// Keep the saved coordinates independent of the device resolution and the theme.
export const ornaments = ['이끼 유목', '진주조개', '물풀', '돌등', '붉은 산호', '청자 항아리', '붉은 수초', '보물 상자'];
export const maximum = 12;
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function restoreLayout(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter(item => item && Number.isInteger(item.kind) && ornaments[item.kind] &&
    [item.x, item.y, item.size, item.turn].every(Number.isFinite))
    .slice(0, maximum)
    .map(({ kind, x, y, size, turn }) => ({
      kind, x: clamp(x, 0, 1), y: clamp(y, 0, 1),
      size: clamp(Math.round(size), 3, 8), turn: Math.round(turn) % 12,
    }));
}

// Leave the centre of every piece within reach between the two toolbars.
export function placement(item, w, h) {
  const side = Math.min(270, Math.min(w, h) * 0.29) * item.size / 5;
  const px = Math.min(w / 2, side * 0.51);
  const py = Math.min(h / 2, Math.max(100, side * 0.51));
  return {
    x: clamp(item.x * w, px, w - px),
    y: clamp(item.y * h, py, h - py),
    side,
  };
}

// Start at the centre, then use the largest available gap.
export function newPiece(kind, items, w, h) {
  const existing = items.map(item => placement(item, w, h));
  let best, gap = -Infinity;
  for (const x of [0.5, 0.23, 0.77, 0.36, 0.64]) {
    for (const y of [0.5, 0.3, 0.7, 0.16, 0.84]) {
      const item = { kind, x, y, size: 5, turn: 0 };
      const pos = placement(item, w, h);
      const space = Math.min(...existing.map(p => Math.hypot(pos.x - p.x, pos.y - p.y) - p.side / 2));
      if (space > gap) {
        best = item;
        gap = space;
      }
    }
  }
  return best;
}
