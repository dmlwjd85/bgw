import { scenes, kindOf, variantIndex, collections, themeCount, galleryStart } from './scenes.js';

// The spot gallery is interleaved, whereas paintings by each artist are consecutive.
export function themeAt(i) {
  const kind = kindOf(i);
  if (kind === 'spot') {
    const first = i % themeCount;
    return { first, key: 'spot-' + first, title: scenes[first].title };
  }
  if (kind === 'gallery') {
    const first = variantIndex(i, 0);
    return { first, key: 'gallery-' + (first - galleryStart) / 10, title: scenes[first].artist };
  }
  return { first: collections[kind].start, key: kind, title: collections[kind].title };
}

export function nextInTheme(i) {
  const kind = kindOf(i);
  const { first } = themeAt(i);
  if (kind === 'spot') return variantIndex(i, (Math.floor(i / themeCount) + 1) % 10);
  if (kind === 'gallery') return variantIndex(i, (i - first + 1) % 10);
  return first + (i - first + 1) % collections[kind].size;
}

export function initialLives(mode, left) {
  return mode === 'duel' ? [left, left] : [left];
}

// Online duels have one distinct player per device. Co-op uses the shortest
// shared run and leaves any extra hearts in their owner's theme.
export function roomLives(mode, host, guests) {
  const valid = guests.map(n => Number.isInteger(n) && n >= 1 && n <= 3 ? n : 3);
  return mode === 'duel' ? [host, valid[0] ?? 3] : [Math.min(host, ...valid)];
}

export function myLives(room, game, reserve) {
  if (!room) return Math.min(...game.lives);
  if (game.mode === 'duel') return game.lives[game.players.indexOf(room.uid)];
  return reserve + game.lives[0];
}

export function badgePicture(stage) {
  const { key, first } = themeAt(stage);
  const kind = kindOf(stage);
  if (kind === 'spot') return { key, index: Math.floor(stage / themeCount), size: 10 };
  return { key, index: stage - first, size: kind === 'gallery' ? 10 : collections[kind].size };
}
