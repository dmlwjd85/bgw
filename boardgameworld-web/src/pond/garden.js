import { capacity, kinds } from './simulation.js';

export const gardenKey = 'bgw-pond-garden-1';
export const tasks = ['feed', 'call', 'bubbles', 'clean'];
export const friends = [0, 7, 9, 1, 6, 10, 2, 12, 4, 16, 11, 8, 5, 14, 3, 13, 15];
const costs = [0, 0, 1, 3, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38, 41];
export const pointsFor = type => costs[friends.indexOf(type)];

// Calendar days are local to the device. A break never costs a fish or a point.
export function dayKey(now = new Date()) {
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

export function growth(points) {
  const next = costs.findIndex(cost => cost > points);
  const count = next < 0 ? friends.length : next;
  return {
    limit: Math.min(capacity, count + 1),
    unlocked: friends.slice(0, count),
    next: friends[count],
    left: next < 0 ? 0 : costs[next] - points,
    span: next < 0 ? 0 : costs[next] - costs[next - 1],
  };
}

export function restoreGarden(raw, day = dayKey()) {
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const points = valid(raw?.points) ? raw.points : 0;
  const { limit, unlocked } = growth(points);
  const fish = Array.isArray(raw?.fish) ? raw.fish.filter(i => unlocked.includes(i)).slice(0, limit) : [];
  return {
    day: valid(raw?.day) ? Math.max(day, raw.day) : day,
    done: valid(raw?.day) && raw.day >= day && Array.isArray(raw.done)
      ? [...new Set(raw.done.filter(t => tasks.includes(t)))] : [],
    days: valid(raw?.days) ? raw.days : 0,
    points,
    fish: fish.length ? fish : [0, 7, 7],
    bonusDay: valid(raw?.bonusDay) ? raw.bonusDay : 0,
  };
}

/** 선택형 광고 보상. 하루 한 번, 기존 돌봄 기록은 그대로 두고 물방울만 더한다. */
export function bonusPoints(garden, amount = 3, day = dayKey()) {
  newDay(garden, day);
  if (garden.bonusDay === day) return null;
  garden.bonusDay = day;
  const arrivals = [];
  for (let i = 0; i < amount; i++) {
    const { next, left } = growth(garden.points);
    garden.points++;
    if (left === 1) {
      garden.fish.push(next);
      arrivals.push(next);
    }
  }
  return { arrivals };
}

export function newDay(garden, day = dayKey()) {
  if (day <= garden.day) return false;
  garden.day = day;
  garden.done = [];
  return true;
}

export function care(garden, task, day = dayKey()) {
  newDay(garden, day);
  if (!tasks.includes(task) || garden.done.includes(task)) return null;
  if (!garden.done.length) garden.days++;
  garden.done.push(task);
  const { next, left } = growth(garden.points);
  garden.points++;
  if (left === 1) {
    // The tank grows by one place at each arrival, even if it was full.
    garden.fish.push(next);
    return { arrival: next };
  }
  return {};
}

export function legacyTank(fish) {
  return Array.isArray(fish) && fish.every(i => Number.isInteger(i) && kinds[i])
    ? fish.slice(0, capacity) : null;
}
