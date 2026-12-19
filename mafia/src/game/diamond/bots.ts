import type { GameState } from '../types';
import { type Case, type Item, label, roleOf, traitsAt } from './case';
import * as K from './codec';
import { ROOM_COUNT, SPOT_COUNT } from './mansion';
import { knownCells, RED, solve, table } from './notebook';
import { active, allItems, answerOptions, type Ask, canConfess, caseOf, fileAction, HOLD, key, maxDigs, placeOf, pleaOptions } from './play';
import { seeded } from './rng';

/**
 * AI 친구의 솜씨. 0 서툶 1 보통 2 능숙 3 날카로움.
 * 혼자 하기에서는 사람과 맞서는 쪽이 난이도만큼 강해지고, 같은 편은 보통 솜씨에 머문다.
 * 그래야 사람이 직접 찾고 묻고 지목한 것이 판을 가른다.
 */
interface Skill {
  /** 정밀 조사에서 무언가를 찾아낼 확률 */
  luck: number;
  /** 의심에 섞이는 변덕 */
  noise: number;
  /** 본 것을 첫 턴에 털어놓을 확률 */
  share: number;
  /** 수상한 칸을 따져 물을 확률 */
  press: number;
  /** 지목에 필요한 확신에 더하는 값(낮을수록 과감) */
  bar: number;
  /** 도둑일 때의 꾀 */
  cunning: number;
  /** 사람의 '의심하기'를 따르는 정도 */
  follow: number;
}
const SKILLS: readonly Skill[] = [
  { luck: 0.5, noise: 0.3, share: 0.55, press: 0.45, bar: 0.13, cunning: 0.2, follow: 0.2 },
  { luck: 0.62, noise: 0.2, share: 0.7, press: 0.65, bar: 0.02, cunning: 0.5, follow: 0.14 },
  { luck: 0.74, noise: 0.12, share: 0.85, press: 0.8, bar: 0, cunning: 0.75, follow: 0.09 },
  { luck: 0.86, noise: 0.06, share: 0.95, press: 0.95, bar: -0.03, cunning: 0.95, follow: 0.05 },
];
/** 혼자 하기에서 사람과 같은 편인 AI의 솜씨. 시민 편, 대도 편. */
const ALLY_TOWN = [1, 2, 2, 2];
const ALLY_THIEF = [1, 1, 1, 2];

/**
 * 지목과 체포에 필요한 확신(0~1). 남은 턴이 넉넉하면 신중하고, 더 미룰 수 없으면 가장 수상한 사람이라도 고른다.
 */
function need(s: GameState): number {
  const c = s.public.file!;
  const left = c.count - c.arrests.filter((a) => a.role >= 0).length;
  const slack = 5 - s.public.day - left + (c.count >= 3 ? 1 : 0);
  return slack >= 2 ? 0.8 : slack === 1 ? 0.68 : 0.42;
}

type Rand = () => number;

const isBot = (s: GameState, seat: number) => (s.seatTokens[seat] ?? '').startsWith('ai:');
const waits = new Map<string, number>();

function act(state: GameState, seat: number, family: number, arg: number, now: number): GameState {
  return fileAction(state, seat, K.op(family, arg), now).state;
}

/** 같은 턴에는 같은 답이 나오는 동전. 틱마다 마음이 바뀌지 않게 한다. */
function coin(seed: number, seat: number, day: number, salt: number): number {
  return seeded((seed ^ (seat * 7919 + day * 104729 + salt * 1299709)) >>> 0)();
}

/** 혼자 하기에서 사람이 한 명일 때 그 자리. 아니면 -1. */
function soloHuman(s: GameState): number {
  if (!s.public.config.soloLevel) return -1;
  const humans = s.public.file!.crew.map((g) => g.seat).filter((x) => !isBot(s, x));
  return humans.length === 1 ? humans[0] : -1;
}

function skillOf(s: GameState, cs: Case, seat: number): Skill {
  const level = s.secret.file!.level;
  const human = soloHuman(s);
  if (human < 0) return SKILLS[level];
  const humanThief = roleOf(cs, human) >= 0;
  if ((roleOf(cs, seat) >= 0) !== humanThief) return SKILLS[level];
  if (humanThief) return SKILLS[ALLY_THIEF[level]];
  // 같은 편 시민은 스스로는 조금 더 망설이고, 사람이 '의심하기'로 가리킨 쪽을 잘 따른다.
  const base = SKILLS[ALLY_TOWN[level]];
  return { ...base, bar: base.bar + 0.08, follow: 0.25 };
}

/**
 * 그 사람이 보기에 누가 도둑일 것 같은가(0~1). 공개된 수첩과 자기만 아는 것으로만 따진다.
 * 시민의 거짓말은 숨긴 비밀 하나뿐이다. 그래서 물증과 어긋난 칸이 둘 이상이거나, 비밀을 털어놓고도 어긋난 칸이 남으면 크게 의심한다.
 */
export function suspicion(s: GameState, cs: Case, seat: number, publicOnly = false): Map<number, number> {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const entries = publicOnly ? c.entries : [...c.entries, ...(b.know[key(seat)] ?? [])];
  const seats = c.crew.map((g) => g.seat);
  // 나는 내가 도둑이 아닌 것을 안다. 도둑은 시민들의 눈으로 판을 본다.
  const me = publicOnly ? -1 : seat;
  const sets = solve(seats, (x) => traitsAt(cs, x), c.count, entries, true).map((set) => set.filter((y) => active(p, y) && y !== me));
  const caught = new Set(c.arrests.filter((a) => a.role >= 0).map((a) => a.role));
  const cells = table(seats, c.claims, entries, (x) => label(cs, x));
  const out = new Map<number, number>();
  for (const x of seats) {
    if (!active(p, x) || x === seat) continue;
    let base = 0;
    for (let role = 0; role < c.count; role++) {
      if (caught.has(role) || !sets[role].includes(x)) continue;
      base += 1 / sets[role].length;
    }
    base = Math.min(0.97, Math.max(0.02, base));
    let hard = 0, soft = 0, pressed = 0;
    cells[x].forEach((cell, slot) => {
      if (cell.state !== RED) return;
      if (cell.hard) hard++;
      else soft++;
      // 따져 물었는데도 풀리지 않은 칸은 더 수상하다.
      if (c.asks.some((a) => a.to === x && a.kind === 3 && a.slot === slot && !a.open)) pressed++;
    });
    const told = c.confessed.includes(x);
    let odds = base / (1 - base);
    if (hard >= 2) odds *= 6;
    else if (hard === 1) odds *= told ? 3.5 : 1.7;
    const dodged = c.asks.filter((a) => a.to === x && a.late).length;
    odds *= 1.25 ** Math.min(3, soft) * 1.4 ** Math.min(2, pressed) * 1.6 ** Math.min(2, c.flips[key(x)] ?? 0) * 1.35 ** Math.min(3, dodged) *
      1.3 ** Math.min(2, c.idle[key(x)] ?? 0);
    out.set(x, odds / (1 + odds));
  }
  return out;
}

function top(scores: Map<number, number>, skip: (seat: number) => boolean = () => false): [number, number] {
  let best = -1, value = -Infinity;
  for (const [seat, v] of scores) if (!skip(seat) && v > value) [best, value] = [seat, v];
  return [best, value];
}

/**
 * 도둑이 숨기지 않고 내놓아도 되는 물건인가.
 * 꾀가 많은 도둑은 시민의 알리바이를 굳혀 주는 물건도 내놓지 않고, 시민을 수상해 보이게 하는 것만 내놓는다.
 */
function harmless(cs: Case, item: Item, sly = false): boolean {
  if (item.fake) return true;
  if (item.kind === 'secret') return roleOf(cs, item.owner ?? -1) < 0;
  if (sly) return false;
  if (item.kind === 'motive') return roleOf(cs, item.owner ?? -1) < 0;
  if (item.kind === 'relation') return !item.facts.some((f) => f.k === 'link' && f.rel === 0);
  return false;
}

/** 사람이 많을수록 AI 친구 한 명이 찾아내는 몫은 줄어든다. 판이 커져도 증거가 쏟아지지 않게 한다. */
function share(s: GameState): number {
  const p = s.public, c = p.file!;
  const free = c.crew.filter((g) => active(p, g.seat)).length;
  const hidden = c.count - c.arrests.filter((a) => a.role >= 0).length;
  const innocents = Math.max(2, free - hidden);
  return Math.min(1.25, Math.max(0.35, (c.count >= 3 ? 6.5 : 4.2) / innocents));
}

function answer(s: GameState, cs: Case, ask: Ask, sk: Skill, rng: Rand): number {
  const options = answerOptions(s, cs, ask);
  const thief = roleOf(cs, ask.to) >= 0;
  const index = (name: string) => options.findIndex((o) => o.act === name);
  if (!thief) {
    const confess = index('confess');
    // 시민은 따져 물으면 대개 털어놓는다. 그냥 물었을 때는 망설인다.
    if (confess >= 0 && rng() < (ask.kind === 3 || ask.kind === 2 ? 0.9 : ask.kind === 1 ? 0.5 : 0.35)) return confess;
    return 0;
  }
  const c = s.public.file!;
  if (ask.kind === 1) {
    // 일행과 말을 맞춰 둔 칸에서만 서로를 알리바이로 댄다. 어긋난 채로 대면 둘 다 빨간 칸이 된다.
    const mate = index('mate');
    const other = cs.thieves.find((t) => t !== ask.to && active(s.public, t));
    const aligned = other != null && c.claims[key(other)]?.[ask.slot] === c.claims[key(ask.to)]?.[ask.slot];
    return mate >= 0 && aligned && rng() < sk.cunning ? mate : 0;
  }
  if (ask.kind === 3) {
    // 말을 바꾸면 더 의심받는다. 서툰 도둑일수록 당황해서 말을 바꾼다.
    const flip = index('flip');
    if (flip >= 0 && (c.flips[key(ask.to)] ?? 0) < 1 && rng() < (1 - sk.cunning) * 0.6) return flip;
    return Math.max(0, index('insist'));
  }
  if (ask.kind === 2) return Math.max(0, rng() < 0.5 ? index('own') : index('deny'));
  return 0;
}

function search(state: GameState, cs: Case, seat: number, sk: Skill, now: number, rng: Rand): GameState {
  let s = state;
  const b = s.secret.file!, c = s.public.file!, k = key(seat);
  const thief = roleOf(cs, seat) >= 0;
  const mine = b.bag[k] ?? [];
  const reach = s.public.day + (cs.ability[seat] === 'detective' ? 1 : 0);
  const fresh = allItems(cs, b).filter((it) =>
    it.tier <= reach && !mine.includes(it.id) && !c.found.some((f) => f.id === it.id) && placeOf(b, it)[0] !== c.locked);
  // 도둑은 내놓아도 괜찮은 물건만 찾는 척한다.
  const pool = thief ? fresh.filter((it) => harmless(cs, it, sk.cunning >= 0.7)) : fresh;
  if (rng() < sk.luck * (thief ? 1 : share(s)) && pool.length) {
    const forged = thief ? pool.find((it) => it.kind === 'forged' || (it.fake && it.owner === seat)) : undefined;
    const item = forged ?? pool[Math.floor(rng() * pool.length)];
    const [room, spot] = placeOf(b, item);
    s = act(s, seat, K.GO, room, now);
    s = act(s, seat, K.LOOK, spot, now);
    return act(s, seat, K.DIG, spot, now);
  }
  s = act(s, seat, K.GO, Math.floor(rng() * ROOM_COUNT), now);
  s = act(s, seat, K.LOOK, Math.floor(rng() * SPOT_COUNT), now);
  return act(s, seat, K.LOOK, Math.floor(rng() * SPOT_COUNT), now);
}

function sabotage(state: GameState, cs: Case, seat: number, sk: Skill, now: number, rng: Rand): GameState {
  const p = state.public, c = p.file!, b = state.secret.file!;
  if (b.sab.day === p.day || coin(b.deal.seed, 0, p.day, 11) > sk.cunning) return state;
  // 한 턴에 한 명만 나선다.
  const crew = cs.thieves.filter((t) => active(p, t) && isBot(state, t));
  if (!crew.length || crew[p.day % crew.length] !== seat) return state;
  // 사람 일행이 있으면 작전은 그 사람이 먼저 고르게 두고, 단계가 절반을 넘도록 비어 있을 때만 나선다.
  const human = cs.thieves.some((t) => active(p, t) && !isBot(state, t));
  if (human && now - (p.phaseAt ?? now) < (p.phaseDurationMs || 0) * 0.55) return state;
  const left = [0, 1, 2, 3].filter((kind) => !b.sab.kinds.includes(kind) && (kind !== 3 || b.sab.mission));
  if (!left.length) return state;
  const held = new Set(Object.values(b.bag).flat());
  const danger = cs.items.filter((it) => !it.fake && it.tier <= p.day && !held.has(it.id) && !c.found.some((f) => f.id === it.id) &&
    it.facts.some((f) => f.k === 'cell' || f.k === 'trait' || f.k === 'void'));
  const innocents = c.crew.map((g) => g.seat).filter((x) => active(p, x) && roleOf(cs, x) < 0);
  const kind = left.includes(3) && danger.length ? 3
    : left.includes(1) && danger.length && rng() < 0.6 ? 1
      : left.includes(2) && innocents.length && rng() < 0.6 ? 2
        : left.includes(0) ? 0 : left[0];
  let x = 0;
  if (kind === 1) x = placeOf(b, danger[Math.floor(rng() * danger.length)] ?? cs.items[0])[0];
  else if (kind === 2) {
    if (!innocents.length) return state;
    const scores = suspicion(state, cs, seat, true);
    x = innocents.sort((a, d) => (scores.get(d) ?? 0) - (scores.get(a) ?? 0))[Math.floor(rng() * Math.min(2, innocents.length))];
  }
  return act(state, seat, K.SABOTAGE_OP, kind * 100 + x, now);
}

function useAbility(state: GameState, cs: Case, seat: number, now: number, rng: Rand): GameState {
  const p = state.public, c = p.file!, b = state.secret.file!;
  const id = cs.ability[seat];
  if (b.used[key(seat)] === p.day || id === 'citizen' || id === 'detective') return state;
  const scores = suspicion(state, cs, seat);
  const [suspect] = top(scores);
  const seats = c.crew.map((g) => g.seat);
  if (id === 'doctor') {
    if (c.stage > 1) return state;
    const calm = [...scores.entries()].sort((a, d) => a[1] - d[1])[0]?.[0] ?? seat;
    return act(state, seat, K.ABILITY, rng() < 0.4 ? seat : calm, now);
  }
  if (id === 'lawyer') {
    if (c.stage !== 1 && c.stage !== 3 && c.stage !== 4) return state;
    const who = c.stage === 1 ? suspect : c.suspect;
    if (who < 0 || who === seat) return state;
    const cells = table(seats, c.claims, c.entries, (x) => label(cs, x))[who];
    const known = [0, 1, 2].flatMap((role) => knownCells(role, c.entries).map(([slot]) => slot));
    const slots = [...new Set([...known, 3, 1, 2, 4])].filter((slot) => cells[slot].proven < 0 && !cells[slot].hard);
    if (!slots.length) return state;
    return act(state, seat, K.ABILITY, who * 5 + slots[0], now);
  }
  if (id === 'forensic') {
    if (c.stage > 1) return state;
    const pool = c.found.filter((f) => !f.fake && !f.real && f.by >= 0);
    if (!pool.length) return state;
    const alibi = pool.filter((f) => c.entries.some((e) => e.item === f.id && (e.f.k === 'at' || e.f.k === 'lie')));
    const target = alibi[0] ?? pool[Math.floor(rng() * pool.length)];
    return act(state, seat, K.ABILITY, target.id, now);
  }
  if (id === 'reporter') {
    if (c.stage > 1 || suspect < 0) return state;
    return act(state, seat, K.ABILITY, rng() < 0.6 ? suspect : seats[Math.floor(rng() * seats.length)], now);
  }
  if (id === 'clock') {
    if (c.stage > 1) return state;
    return act(state, seat, K.ABILITY, [3, 1, 2, 4][Math.min(3, p.day - 1)], now);
  }
  if (id === 'police') {
    if (c.stage !== 3 || c.suspect < 0 || c.suspect === seat) return state;
    return act(state, seat, K.ABILITY, 0, now);
  }
  return state;
}

function question(state: GameState, cs: Case, seat: number, target: number, now: number, rng: Rand): GameState {
  const c = state.public.file!;
  if (target < 0 || target === seat || !active(state.public, target)) return state;
  const seats = c.crew.map((g) => g.seat);
  const cells = table(seats, c.claims, c.entries, (x) => label(cs, x))[target];
  const asked = (kind: number, slot: number) => c.asks.some((a) => a.to === target && a.kind === kind && a.slot === slot);
  const red = [0, 1, 2, 3, 4].filter((slot) => cells[slot].state === RED && !asked(3, slot));
  if (red.length) return act(state, seat, K.ASK_PRESS, target * 5 + red[Math.floor(rng() * red.length)], now);
  const known = [...new Set([0, 1, 2].flatMap((role) => knownCells(role, c.entries).map(([slot]) => slot)))];
  const who = known.filter((slot) => !asked(1, slot));
  if (who.length) return act(state, seat, K.ASK_WHO, target * 5 + who[Math.floor(rng() * who.length)], now);
  const where = [3, 1, 2, 4, 0].filter((slot) => !asked(0, slot));
  if (where.length) return act(state, seat, K.ASK_WHERE, target * 5 + where[0], now);
  return state;
}

/** 다른 사람이 찍은 '의심하기'가 얼마나 무게를 갖는가. 사람의 표시는 더 무겁게 따른다. */
function marksOf(s: GameState, seat: number, sk: Skill): Map<number, number> {
  const c = s.public.file!;
  const out = new Map<number, number>();
  for (const g of c.crew) {
    const m = c.marks[key(g.seat)];
    if (m == null || g.seat === seat || !active(s.public, g.seat)) continue;
    out.set(m, (out.get(m) ?? 0) + (isBot(s, g.seat) ? 0.03 : sk.follow));
  }
  return out;
}

function ready(s: GameState, seat: number, now: number): GameState {
  const p = s.public;
  return p.nextReady[seat] ? s : act(s, seat, K.READY, K.stamp(p.day, p.file!.stage) * 2 + 1, now);
}

function think(state: GameState, cs: Case, seat: number, sk: Skill, now: number, rng: Rand, hurry: boolean): GameState {
  const s = state;
  const p = s.public, c = p.file!, b = s.secret.file!;
  const k = key(seat), n = c.stage, day = p.day;
  const thief = roleOf(cs, seat) >= 0;
  const stampNow = K.stamp(day, n);
  const flip = (salt: number) => coin(b.deal.seed, seat, day, salt);
  const pending = c.asks.find((a) => a.open && a.to === seat);
  if (pending) return act(s, seat, K.ANSWER, answer(s, cs, pending, sk, rng), now);

  // 찾은 물건은 만져 보고, 내놓을지 정한다.
  const bag = b.bag[k] ?? [];
  const raw = bag.find((id) => !(b.handled[k] ?? []).includes(id));
  if (raw != null) return act(s, seat, K.HANDLE, raw, now);
  if (n <= 4) {
    const hold = bag.find((id) => {
      if (c.found.some((f) => f.id === id)) return false;
      const item = allItems(cs, b).find((it) => it.id === id);
      return !!item && (!thief || harmless(cs, item, sk.cunning >= 0.7));
    });
    if (hold != null && (n > 0 || rng() < 0.7)) return act(s, seat, K.SHOW, hold, now);
  }

  if (n === 0) {
    if (thief) {
      const next = sabotage(s, cs, seat, sk, now, rng);
      if (next !== s) return next;
    }
    const seen = (b.seen[k] ?? []).length;
    if (!seen || ((b.digs[k] ?? 0) < maxDigs(cs, seat) && seen < 5 && flip(20 + seen) < 0.6)) return search(s, cs, seat, sk, now, rng);
    if (!thief) {
      const next = useAbility(s, cs, seat, now, rng);
      if (next !== s) return next;
    }
    return ready(s, seat, now);
  }

  if (n === 1) {
    if (!thief) {
      // 숨긴 비밀 때문에 내 칸이 빨개졌거나 의심을 받으면 스스로 털어놓는다.
      if (canConfess(s, cs, seat)) {
        const mine = table(c.crew.map((g) => g.seat), c.claims, c.entries, (x) => label(cs, x))[seat];
        const eyed = Object.values(c.marks).filter((m) => m === seat).length;
        if ((mine[cs.secretSlot[seat]].state === RED && flip(7) < 0.5 + sk.share * 0.5) || (eyed > 0 && flip(8) < sk.share * 0.7))
          return act(s, seat, K.PLEA, K.CONFESS, now);
      }
      const sight = cs.sight[seat];
      if (sight && !c.shared.includes(seat) && flip(1) < sk.share + 0.15 * (day - 1)) return act(s, seat, K.SAW, 0, now);
      const next = useAbility(s, cs, seat, now, rng);
      if (next !== s) return next;
    } else {
      if (b.matched[k] !== day && flip(2) < sk.cunning * 0.6) {
        const next = act(s, seat, K.MATCH, roleOf(cs, seat) === 0 ? 3 : 2, now);
        if (next !== s) return next;
      }
      if (!b.lied.includes(seat) && day >= 2 && flip(3) < sk.cunning * 0.7) {
        const [target] = top(suspicion(s, cs, seat, true), (x) => roleOf(cs, x) >= 0);
        if (target >= 0) {
          const next = act(s, seat, K.SAW, 1 + target, now);
          if (next !== s) return next;
        }
      }
    }
    const scores = suspicion(s, cs, seat, thief);
    const want = flip(4) < sk.press ? (!hurry && flip(5) < 0.45 ? 2 : 1) : 0;
    if ((b.asked[k] ?? 0) < want) {
      const ranked = [...scores.entries()].filter(([x]) => !thief || roleOf(cs, x) < 0).sort((a, d) => d[1] - a[1]);
      const target = ranked[Math.min(ranked.length - 1, b.asked[k] ?? 0)]?.[0] ?? -1;
      const next = question(s, cs, seat, target, now, rng);
      if (next !== s) return next;
    }
    const [suspect, value] = top(scores, (x) => thief && roleOf(cs, x) >= 0);
    if (suspect >= 0 && value >= 0.6 && c.marks[k] !== suspect) return act(s, seat, K.MARK, suspect, now);
    return ready(s, seat, now);
  }

  if (n === 2) {
    if (b.noms[k] != null) return s;
    const scores = suspicion(s, cs, seat, thief);
    const marks = marksOf(s, seat, sk);
    const mixed = new Map<number, number>();
    // 도둑끼리는 변덕 없이 같은 사람에게 표를 모은다.
    for (const [x, v] of scores) mixed.set(x, v + (marks.get(x) ?? 0) + (thief ? (x % 7) * 0.001 : (rng() - 0.5) * sk.noise));
    const [target, value] = top(mixed, (x) => thief && roleOf(cs, x) >= 0);
    const bar = need(s) + (thief ? -0.15 : sk.bar);
    // 보류로는 심문을 막을 수 없으니, 도둑은 언제나 시민 한 사람을 가리켜 표를 흩는다.
    return act(s, seat, K.NOMINATE, stampNow * 20 + (target >= 0 && (thief || value >= bar) ? target : HOLD), now);
  }

  if (n === 3) {
    if (c.suspect === seat) return ready(s, seat, now);
    if (!thief) {
      const next = useAbility(s, cs, seat, now, rng);
      if (next !== s) return next;
    }
    if ((b.asked[k] ?? 0) < 1 && flip(6) < (thief ? 0.3 : sk.press) && (!thief || roleOf(cs, c.suspect) < 0)) {
      const next = question(s, cs, seat, c.suspect, now, rng);
      if (next !== s) return next;
    }
    return ready(s, seat, now);
  }

  if (n === 4) {
    if (c.suspect === seat && !b.pleaded) {
      const options = pleaOptions(s, cs, seat);
      const index = (name: string) => options.findIndex((o) => o.act === name);
      const choice = thief ? Math.max(0, index('accuse')) : index('confess') >= 0 ? index('confess') : Math.max(0, index('saw'));
      return act(s, seat, K.PLEA, choice, now);
    }
    if (!thief) {
      const next = useAbility(s, cs, seat, now, rng);
      if (next !== s) return next;
    }
    return ready(s, seat, now);
  }

  if (n === 5) {
    if (b.votes[k] != null || c.suspect === seat || c.suspect < 0) return s;
    const guilty = roleOf(cs, c.suspect) >= 0;
    const scores = suspicion(s, cs, seat, thief);
    const value = (scores.get(c.suspect) ?? 0) + (marksOf(s, seat, sk).get(c.suspect) ?? 0) + (rng() - 0.5) * sk.noise;
    // 일행을 감싸다 들키지 않게, 증거가 뚜렷하면 도둑도 체포에 표를 던지기도 한다.
    const yes = thief ? (guilty ? value >= 0.93 && rng() < 0.25 : rng() < 0.9) : value >= need(s) + sk.bar - 0.08;
    return act(s, seat, K.VOTE, stampNow * 2 + (yes ? 1 : 0), now);
  }
  return s;
}

/** 시험과 모의 진행용. 사람 자리를 정해진 솜씨로 한 수 대신 둔다. */
export function autoPlay(state: GameState, seat: number, now: number, rng: Rand, tier: number, hurry = false): GameState {
  const back = state.secret.file;
  if (!state.public.file || !back || state.public.phase !== 'day' || !active(state.public, seat)) return state;
  return think(state, caseOf(back), seat, SKILLS[tier], now, rng, hurry);
}

/** 틱마다 부른다. 때가 된 AI 친구만 한 가지씩 움직인다. 바뀐 것이 없으면 같은 객체를 돌려준다. */
export function fileBots(state: GameState, bots: number[], now: number, rng: Rand): GameState {
  const file = state.public.file, back = state.secret.file;
  if (!file || !back || state.public.phase !== 'day') return state;
  const due = bots.filter((seat) => {
    if (!active(state.public, seat) || now < (back.bot[key(seat)] ?? 0)) return false;
    const wait = waits.get(file.id + ':' + seat) ?? 0;
    // 너무 먼 약속은 지난 판의 것이다.
    return now >= wait || wait - now > 8000;
  });
  if (!due.length) return state;
  const humans = file.crew.map((g) => g.seat).filter((x) => !bots.includes(x));
  let next = state;
  const cs = caseOf(back);
  const pace = Math.max(0.4, state.public.config.talkSpeed ?? 1);
  for (const seat of due) {
    const p = next.public;
    if (!active(p, seat) || p.phase !== 'day') continue;
    const stage = p.file!.stage;
    const living = humans.filter((x) => active(p, x));
    const hurry = !living.length || (stage !== 2 && stage !== 5 && living.every((x) => p.nextReady[x]));
    const before = next;
    next = think(next, cs, seat, skillOf(next, cs, seat), now, rng, hurry);
    // 다음에 움직일 때는 판에 적지 않는다. 가만히 있는 AI 때문에 저장이 일어나지 않게 한다.
    waits.set(file.id + ':' + seat, now + (hurry ? 350 : next === before ? 1500 : (1700 + rng() * 2600) / pace));
  }
  if (waits.size > 400) for (const k of [...waits.keys()].slice(0, 200)) waits.delete(k);
  return next;
}
