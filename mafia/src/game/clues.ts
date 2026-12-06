import type { TraitId } from './portrait-traits';
import { hasTrait, TRAIT_LABEL } from './portrait-traits';
import { puzzleFor, type Puzzle } from './puzzles';

/** 자리 번호 원. 빈 자리는 건너뛰지 않는다. 마지막과 0번이 이웃이다. */
export const SEAT_CIRCLE = 15;

export type SlipPred =
  | { kind: 'oddCount'; n: number }
  | { kind: 'oddAtLeast'; n: number }
  | { kind: 'rangeCount'; lo: number; hi: number; n: number }
  | { kind: 'rangeAtLeast'; lo: number; hi: number; n: number }
  | { kind: 'notSeat'; seat: number }
  | { kind: 'noAdj' }
  | { kind: 'adjAtMost'; n: number }
  | { kind: 'pairNone'; a: number; b: number }
  | { kind: 'pairNotBoth'; a: number; b: number }
  | { kind: 'sumParity'; even: boolean }
  | { kind: 'minAtMost'; n: number }
  | { kind: 'traitCount'; trait: TraitId; n: number }
  | { kind: 'traitAtLeast'; trait: TraitId; n: number }
  | { kind: 'traitAtMost'; trait: TraitId; n: number }
  | { kind: 'traitNone'; trait: TraitId };

export interface Slip {
  id: number;
  owner: number;
  day: number;
  pred: SlipPred;
  half: SlipPred;
  /** 더 약한 문장이 없으면 원문을 열되 점수는 반쪽과 같다. */
  halfPlain: boolean;
  status: 'locked' | 'full' | 'half' | 'relic';
  delivered: boolean;
  revealed: boolean;
  forged: boolean;
  puzzle: Puzzle;
  hintUsed: boolean;
}

export interface SlipSeat {
  seat: number;
  icon: number;
  mafia: boolean;
}

const num = (n: number) => ['영', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][n] ?? String(n);

export function slipText(pred: SlipPred): string {
  switch (pred.kind) {
    case 'oddCount':
      return `마피아 중 홀수 번호는 정확히 ${num(pred.n)} 명이다.`;
    case 'oddAtLeast':
      return `마피아 중 홀수 번호는 ${num(pred.n)} 명 이상이다.`;
    case 'rangeCount':
      return `${pred.lo}~${pred.hi}번 안에 마피아는 정확히 ${num(pred.n)} 명이다.`;
    case 'rangeAtLeast':
      return `${pred.lo}~${pred.hi}번 안에 마피아가 ${num(Math.max(1, pred.n))} 명 이상 있다.`;
    case 'notSeat':
      return `${pred.seat + 1}번은 마피아가 아니다.`;
    case 'noAdj':
      return '마피아끼리 옆자리에 앉은 사람이 없다.';
    case 'adjAtMost':
      return `붙어 앉은 마피아 쌍은 ${num(pred.n)} 쌍 이하이다.`;
    case 'pairNone':
      return `${pred.a + 1}번과 ${pred.b + 1}번 중 마피아는 한 명도 없다.`;
    case 'pairNotBoth':
      return `${pred.a + 1}번과 ${pred.b + 1}번이 둘 다 마피아는 아니다.`;
    case 'sumParity':
      return `마피아 번호의 합은 ${pred.even ? '짝수' : '홀수'}이다.`;
    case 'minAtMost':
      return `가장 작은 마피아 번호는 ${pred.n} 이하이다.`;
    case 'traitCount':
      return `마피아 중 ${TRAIT_LABEL[pred.trait]} 사람은 정확히 ${num(pred.n)} 명이다.`;
    case 'traitAtLeast':
      return `마피아 중 ${TRAIT_LABEL[pred.trait]} 사람이 ${num(pred.n)} 명 이상이다.`;
    case 'traitAtMost':
      return `마피아 중 ${TRAIT_LABEL[pred.trait]} 사람은 ${num(pred.n)} 명 이하이다.`;
    case 'traitNone':
      return `마피아 중 ${TRAIT_LABEL[pred.trait]} 사람은 없다.`;
  }
}

export function predKey(pred: SlipPred): string {
  return JSON.stringify(pred);
}

export function holds(pred: SlipPred, mafia: readonly number[], icons: ReadonlyMap<number, number>): boolean {
  const set = new Set(mafia);
  const disp = (seat: number) => seat + 1;
  const inRange = (seat: number, lo: number, hi: number) => {
    const n = disp(seat);
    return n >= lo && n <= hi;
  };
  switch (pred.kind) {
    case 'oddCount':
      return mafia.filter((s) => disp(s) % 2 === 1).length === pred.n;
    case 'oddAtLeast':
      return mafia.filter((s) => disp(s) % 2 === 1).length >= pred.n;
    case 'rangeCount':
      return mafia.filter((s) => inRange(s, pred.lo, pred.hi)).length === pred.n;
    case 'rangeAtLeast':
      return mafia.filter((s) => inRange(s, pred.lo, pred.hi)).length >= pred.n;
    case 'notSeat':
      return !set.has(pred.seat);
    case 'noAdj':
      return adjPairs(mafia) === 0;
    case 'adjAtMost':
      return adjPairs(mafia) <= pred.n;
    case 'pairNone':
      return !set.has(pred.a) && !set.has(pred.b);
    case 'pairNotBoth':
      return !(set.has(pred.a) && set.has(pred.b));
    case 'sumParity':
      return mafia.reduce((sum, s) => sum + disp(s), 0) % 2 === (pred.even ? 0 : 1);
    case 'minAtMost':
      return Math.min(...mafia.map(disp)) <= pred.n;
    case 'traitCount':
      return traitHits(mafia, icons, pred.trait) === pred.n;
    case 'traitAtLeast':
      return traitHits(mafia, icons, pred.trait) >= pred.n;
    case 'traitAtMost':
      return traitHits(mafia, icons, pred.trait) <= pred.n;
    case 'traitNone':
      return traitHits(mafia, icons, pred.trait) === 0;
  }
}

function adjPairs(mafia: readonly number[]): number {
  const set = new Set(mafia);
  let n = 0;
  for (const seat of mafia) {
    if (set.has((seat + 1) % SEAT_CIRCLE)) n += 1;
  }
  return n;
}

function traitHits(mafia: readonly number[], icons: ReadonlyMap<number, number>, trait: TraitId): number {
  return mafia.filter((seat) => hasTrait(icons.get(seat) ?? 0, trait)).length;
}

export function combinations(seats: number[], k: number): number[][] {
  const out: number[][] = [];
  const walk = (start: number, acc: number[]) => {
    if (acc.length === k) {
      out.push([...acc]);
      return;
    }
    for (let i = start; i <= seats.length - (k - acc.length); i++) {
      acc.push(seats[i]);
      walk(i + 1, acc);
      acc.pop();
    }
  };
  if (k >= 0 && k <= seats.length) walk(0, []);
  return out;
}

export function filterWorlds(worlds: number[][], preds: SlipPred[], icons: ReadonlyMap<number, number>): number[][] {
  return worlds.filter((world) => preds.every((pred) => holds(pred, world, icons)));
}

function sameWorld(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((n, i) => n === b[i]);
}

export function predsClash(a: SlipPred, b: SlipPred, worlds: number[][], icons: ReadonlyMap<number, number>): boolean {
  return filterWorlds(worlds, [a, b], icons).length === 0;
}

function kindOf(pred: SlipPred): string {
  return pred.kind;
}

function candidates(seats: SlipSeat[], truth: number[], worlds: number[][], icons: Map<number, number>): SlipPred[] {
  const joined = seats.map((s) => s.seat);
  const town = seats.filter((s) => !s.mafia).map((s) => s.seat);
  const out: SlipPred[] = [];
  const push = (pred: SlipPred) => {
    if (!holds(pred, truth, icons)) return;
    const left = filterWorlds(worlds, [pred], icons).length;
    if (left <= 1 || left === worlds.length) return;
    out.push(pred);
  };
  const odd = truth.filter((s) => (s + 1) % 2 === 1).length;
  push({ kind: 'oddCount', n: odd });
  if (odd > 0) push({ kind: 'oddAtLeast', n: 1 });
  const maxNo = Math.max(...joined.map((s) => s + 1));
  for (let lo = 1; lo <= maxNo; lo++) {
    for (const width of [3, 4, 5]) {
      const hi = Math.min(maxNo, lo + width - 1);
      const n = truth.filter((s) => s + 1 >= lo && s + 1 <= hi).length;
      push({ kind: 'rangeCount', lo, hi, n });
      if (n > 0) push({ kind: 'rangeAtLeast', lo, hi, n: 1 });
    }
  }
  for (const seat of town) push({ kind: 'notSeat', seat });
  if (adjPairs(truth) === 0) push({ kind: 'noAdj' });
  push({ kind: 'adjAtMost', n: adjPairs(truth) });
  for (let i = 0; i < town.length; i++) {
    for (let j = i + 1; j < town.length; j++) push({ kind: 'pairNone', a: town[i], b: town[j] });
  }
  const sum = truth.reduce((n, s) => n + s + 1, 0);
  push({ kind: 'sumParity', even: sum % 2 === 0 });
  const min = Math.min(...truth.map((s) => s + 1));
  push({ kind: 'minAtMost', n: min });
  push({ kind: 'minAtMost', n: Math.min(maxNo, min + 2) });
  const traits = new Set<TraitId>();
  for (const seat of joined) for (const tag of traitList(icons.get(seat) ?? 0)) traits.add(tag);
  for (const trait of traits) {
    const n = traitHits(truth, icons, trait);
    if (seats.filter((s) => hasTrait(s.icon, trait)).length === 0) continue;
    push({ kind: 'traitCount', trait, n });
    if (n === 0) push({ kind: 'traitNone', trait });
    if (n >= 1) push({ kind: 'traitAtLeast', trait, n: 1 });
  }
  const seen = new Set<string>();
  return out.filter((pred) => {
    const key = predKey(pred);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function traitList(icon: number): TraitId[] {
  const all: TraitId[] = ['glasses', 'goggles', 'hat', 'headwrap', 'necktie', 'coat_white', 'beard', 'instrument', 'earrings', 'braid', 'scarf', 'cane'];
  return all.filter((tag) => hasTrait(icon, tag));
}

function weaken(pred: SlipPred, truth: number[], worlds: number[][], icons: Map<number, number>): { half: SlipPred; plain: boolean } {
  const full = filterWorlds(worlds, [pred], icons);
  const options: SlipPred[] = [];
  if (pred.kind === 'oddCount' && pred.n > 0) options.push({ kind: 'oddAtLeast', n: 1 });
  if (pred.kind === 'rangeCount' && pred.n > 0) options.push({ kind: 'rangeAtLeast', lo: pred.lo, hi: pred.hi, n: 1 });
  if (pred.kind === 'notSeat') options.push({ kind: 'pairNotBoth', a: pred.seat, b: (pred.seat + 1) % SEAT_CIRCLE });
  if (pred.kind === 'noAdj') options.push({ kind: 'adjAtMost', n: 1 });
  if (pred.kind === 'pairNone') options.push({ kind: 'pairNotBoth', a: pred.a, b: pred.b });
  if (pred.kind === 'minAtMost') options.push({ kind: 'minAtMost', n: Math.min(SEAT_CIRCLE, pred.n + 3) });
  if (pred.kind === 'traitCount' && pred.n > 0) options.push({ kind: 'traitAtLeast', trait: pred.trait, n: 1 });
  if (pred.kind === 'traitCount' && pred.n === 0) options.push({ kind: 'traitAtMost', trait: pred.trait, n: 1 });
  if (pred.kind === 'traitAtLeast' && pred.n > 1) options.push({ kind: 'traitAtLeast', trait: pred.trait, n: pred.n - 1 });
  if (pred.kind === 'traitNone') options.push({ kind: 'traitAtMost', trait: pred.trait, n: 1 });
  for (const half of options) {
    if (!holds(half, truth, icons)) continue;
    const wide = filterWorlds(worlds, [half], icons);
    if (wide.length > full.length && full.every((w) => wide.some((h) => sameWorld(h, w)))) return { half, plain: false };
  }
  return { half: pred, plain: true };
}

function candleCount(difficulty: 'easy' | 'normal' | 'hard'): number {
  if (difficulty === 'easy') return 5;
  if (difficulty === 'hard') return 2;
  return 3;
}

export function hintCandlesFor(difficulty: 'easy' | 'normal' | 'hard' | undefined): number {
  if (difficulty === 'easy' || difficulty === 'hard') return candleCount(difficulty);
  return candleCount('normal');
}

export interface SlipDeck {
  slips: Slip[];
  fakeWorld: number[];
  candles: number;
}

export function createSlipDeck(seats: SlipSeat[], difficulty: 'easy' | 'normal' | 'hard' | undefined, rng: () => number): { deck?: SlipDeck; error?: string } {
  const diff = difficulty === 'easy' || difficulty === 'hard' ? difficulty : 'normal';
  const joined = seats.map((s) => s.seat).sort((a, b) => a - b);
  const mafia = seats.filter((s) => s.mafia).map((s) => s.seat).sort((a, b) => a - b);
  const town = seats.filter((s) => !s.mafia).map((s) => s.seat);
  if (mafia.length < 1 || town.length < 1) return { error: '쪽지를 나눌 사람이 없습니다.' };
  const icons = new Map(seats.map((s) => [s.seat, s.icon]));
  const worlds = combinations(joined, mafia.length);
  let lastError = '풀 수 있는 쪽지를 만들지 못했습니다.';
  for (let attempt = 0; attempt < 24; attempt++) {
    const built = assign(seats, mafia, town, worlds, icons, diff, rng, attempt > 12);
    if (built.error || !built.slips) {
      lastError = built.error ?? lastError;
      continue;
    }
    const audit = auditDeck(built.slips, mafia, worlds, icons, seats, diff);
    if (audit) {
      lastError = audit;
      continue;
    }
    const fake = fakeWorldOf(worlds, mafia, rng);
    return { deck: { slips: built.slips, fakeWorld: fake, candles: candleCount(diff) } };
  }
  return { error: lastError };
}

function assign(
  seats: SlipSeat[],
  truth: number[],
  town: number[],
  worlds: number[][],
  icons: Map<number, number>,
  diff: 'easy' | 'normal' | 'hard',
  rng: () => number,
  extra: boolean,
): { slips?: Slip[]; error?: string } {
  let pool = shuffle(candidates(seats, truth, worlds, icons), rng);
  if (pool.length < town.length) return { error: '참인 쪽지가 부족합니다.' };
  const days = extra ? 5 : 4;
  const kinds = new Map<number, Set<string>>();
  for (const owner of town) kinds.set(owner, new Set());
  const slips: Slip[] = [];
  let id = 1;
  let running = worlds;
  const target = diff === 'easy' ? 0.5 : diff === 'hard' ? 0.3 : 0.4;
  for (let day = 1; day <= days; day++) {
    for (const owner of shuffle([...town], rng)) {
      const mine = kinds.get(owner)!;
      let best: SlipPred | null = null;
      let bestScore = -Infinity;
      for (const pred of pool) {
        if (mine.has(kindOf(pred))) continue;
        const left = filterWorlds(running, [pred], icons);
        if (!left.some((w) => sameWorld(w, truth))) continue;
        const ratio = 1 - left.length / Math.max(1, running.length);
        const score = -Math.abs(ratio - target) + rng() * 0.05;
        if (score > bestScore) {
          best = pred;
          bestScore = score;
        }
      }
      if (!best) continue;
      mine.add(kindOf(best));
      pool = pool.filter((pred) => predKey(pred) !== predKey(best!));
      running = filterWorlds(running, [best], icons);
      const weak = weaken(best, truth, worlds, icons);
      slips.push({
        id: id++,
        owner,
        day: Math.min(4, day),
        pred: best,
        half: weak.half,
        halfPlain: weak.plain,
        status: 'locked',
        delivered: false,
        revealed: false,
        forged: false,
        puzzle: puzzleFor(id * 17 + owner * 3 + day),
        hintUsed: false,
      });
    }
  }
  if (slips.length < town.length) return { error: '시민 편에게 쪽지를 나누지 못했습니다.' };
  return { slips };
}

function speakerWorlds(worlds: number[][], notes: { owner: number; pred: SlipPred }[], icons: Map<number, number>): number[][] {
  return worlds.filter((world) => notes.every((note) => world.includes(note.owner) || holds(note.pred, world, icons)));
}

function auditDeck(slips: Slip[], truth: number[], worlds: number[][], icons: Map<number, number>, seats: SlipSeat[], diff: 'easy' | 'normal' | 'hard'): string | null {
  const limitDay = diff === 'hard' ? 4 : 3;
  const full = filterWorlds(worlds, slips.filter((s) => s.day <= limitDay).map((s) => s.pred), icons);
  if (full.length > 1 || !full.some((w) => sameWorld(w, truth))) return '참말만으로는 3일 안에 좁혀지지 않습니다.';
  const town = seats.filter((s) => !s.mafia).map((s) => s.seat);
  const dead = new Set(town.slice(0, Math.max(1, Math.round(town.length / 4))));
  const relic = filterWorlds(worlds, slips.filter((s) => dead.has(s.owner) || s.day <= 3).map((s) => s.pred), icons);
  if (relic.length > 3 || !relic.some((w) => sameWorld(w, truth))) return '유품을 열어도 3일 안에 좁혀지지 않습니다.';
  const notes = slips.filter((s) => s.day <= 3).map((s) => ({ owner: s.owner, pred: s.pred }));
  let left = speakerWorlds(worlds, notes, icons);
  if (!left.some((w) => sameWorld(w, truth))) return '거짓말을 섞으면 진짜 명단이 사라집니다.';
  if (left.length > 3) {
    const speaker = seats.find((s) => s.mafia)?.seat ?? -1;
    for (let sample = 0; sample < 4 && left.length > 3; sample++) {
      const fake = fakeWorldOf(worlds, truth, mulberry(sample + 3));
      for (const lie of candidates(seats, fake, worlds, icons)) {
        const next = speakerWorlds(worlds, [...notes, { owner: speaker, pred: lie }], icons);
        if (next.some((w) => sameWorld(w, truth)) && next.length < left.length) {
          notes.push({ owner: speaker, pred: lie });
          left = next;
        }
        if (left.length <= 3) break;
      }
    }
  }
  if (left.length > 3 || !left.some((w) => sameWorld(w, truth))) return '가짜 세계를 말해도 3일 안에 좁혀지지 않습니다.';
  const halfPreds = slips.filter((s) => s.day <= 4).map((s) => (s.halfPlain ? s.pred : s.half));
  const halved = filterWorlds(worlds, halfPreds, icons);
  if (halved.length > 5 || !halved.some((w) => sameWorld(w, truth))) return '반쪽만으로는 너무 넓습니다.';
  return null;
}

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fakeWorldOf(worlds: number[][], truth: number[], rng: () => number): number[] {
  const others = worlds.filter((w) => !sameWorld(w, truth));
  if (!others.length) return [...truth];
  const scored = others
    .map((w) => ({ w, score: w.filter((s) => !truth.includes(s)).length + rng() }))
    .sort((a, b) => b.score - a.score);
  return scored[0]?.w ?? others[0];
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function deliverDay(slips: Slip[], day: number, alive: ReadonlySet<number>) {
  for (const slip of slips) {
    if (slip.forged || slip.day !== day) continue;
    if (!alive.has(slip.owner)) continue;
    slip.delivered = true;
  }
}

export function openHalves(slips: Slip[]) {
  for (const slip of slips) {
    if (!slip.delivered || slip.forged || slip.status !== 'locked') continue;
    slip.status = 'half';
  }
}

export function publishRelic(slips: Slip[], seat: number, mafia: boolean): Slip[] {
  const opened: Slip[] = [];
  for (const slip of slips) {
    if (slip.owner !== seat || slip.revealed) continue;
    if (mafia && !slip.forged) continue;
    if (!mafia && slip.forged) continue;
    slip.status = 'relic';
    slip.revealed = true;
    slip.delivered = true;
    opened.push(slip);
  }
  return opened;
}

export function publicText(slip: Slip): string {
  if (slip.status === 'half' && !slip.halfPlain) return slipText(slip.half);
  return slipText(slip.pred);
}

export function slipScore(slip: Slip): number {
  if (slip.status === 'full' && !slip.hintUsed) return 3;
  if (slip.status === 'full') return 1;
  return 0;
}

export function worldsLeft(worlds: number[][], slips: Slip[], icons: ReadonlyMap<number, number>, extra: SlipPred[] = []): number {
  const preds = slips.filter((s) => s.revealed || s.status === 'full' || s.status === 'half' || s.status === 'relic').map((s) => (s.status === 'half' && !s.halfPlain ? s.half : s.pred));
  return filterWorlds(worlds, [...preds, ...extra], icons).length;
}

export function consistentWorlds(worlds: number[][], preds: SlipPred[], icons: ReadonlyMap<number, number>): number[][] {
  return filterWorlds(worlds, preds, icons);
}

export function forgeOptions(fake: number[], icons: Map<number, number>, seats: SlipSeat[], publicPreds: SlipPred[], worlds: number[][]): { pred: SlipPred; text: string; clashesPublic: boolean }[] {
  const pool = candidates(seats, fake, worlds, icons).slice(0, 6);
  return pool.map((pred) => ({
    pred,
    text: slipText(pred),
    clashesPublic: publicPreds.some((pub) => predsClash(pred, pub, worlds, icons)),
  }));
}
