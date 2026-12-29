// A badge is permanent. Before that, keep a set of distinct pictures from
// the current full-life run. Never infer this from speed-based star ratings.
export function badgeState(book, key, size) {
  const entry = book?.[key];
  const earned = entry === true;
  const ids = Array.isArray(entry) ? entry.filter(i => Number.isInteger(i) && i >= 0 && i < size) : [];
  const done = new Set(ids);
  return { earned, count: earned ? size : done.size, done, size };
}

export function recordPicture(book, { key, size, index }, hearts, cleared) {
  const { earned, done } = badgeState(book, key, size);
  if (earned) return book;
  if (hearts < 3) {
    if (!book[key]) return book;
    const reset = { ...book };
    delete reset[key];
    return reset;
  }
  if (!cleared || hearts !== 3 || !Number.isInteger(index) || index < 0 || index >= size || done.has(index)) return book;
  done.add(index);
  return { ...book, [key]: done.size === size ? true : [...done] };
}
