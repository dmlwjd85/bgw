import type { GameState } from '../types';
import { type Case, type Item, label, roleOf, traitsAt } from './case';
import * as K from './codec';
import { ROOM_COUNT, SPOT_COUNT } from './mansion';
import { knownCells, RED, solve, table } from './notebook';
import { active, allItems, answerOptions, type Ask, caseOf, fileAction, HOLD, key, maxDigs, placeOf, pleaOptions } from './play';
import { seeded } from './rng';

/** 난이도별 AI 친구의 솜씨. 0 쉬움 1 보통 2 어려움 3 휴머노이드 */
const LUCK = [0.62, 0.7, 0.78, 0.86];
const NOISE = [2.0, 1.4, 0.9, 0.5];
const CUNNING = [0.3, 0.5, 0.72, 0.9];
const FOLLOW = [1.2, 0.7, 0.3, 0];
const NOMINATE_AT = [0, 5.4, 4.3, 3.3, 2.5];

type Rand = () => number;

function act(state: GameState, seat: number, family: number, arg: number, now: number): GameState {
  return fileAction(state, seat, K.op(family, arg), now).state;
}

/** 같은 턴에는 같은 답이 나오는 동전. 틱마다 마음이 바뀌지 않게 한다. */
function coin(seed: number, seat: number, day: number, salt: number): number {
  return seeded((seed ^ (seat * 7919 + day * 104729 + salt * 1299709)) >>> 0)();
}

/** 그 사람이 보기에 누가 얼마나 수상한가. 공개된 수첩과 자기만 아는 것으로만 따진다. */
export function suspicion(s: GameState, cs: Case, seat: number, publicOnly = false): Map<number, number> {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const entries = publicOnly ? c.entries : [...c.entries, ...(b.know[key(seat)] ?? [])];
  const seats = c.crew.map((g) => g.seat);
  const sets = solve(seats, (x) => traitsAt(cs, x), c.count, entries, true);
  const caught = new Set(c.arrests.filter((a) => a.role >= 0).map((a) => a.role));
  const cells = table(seats, c.claims, entries, (x) => label(cs, x));
  const out = new Map<number, number>();
  for (const x of seats) {
    if (!active(p, x) || x === seat) continue;
    let v = 0;
    for (let role = 0; role < c.count; role++) {
      if (caught.has(role)) continue;
      const set = sets[role].filter((y) => active(p, y));
      if (!set.includes(x)) continue;
      const clue = knownCells(role, entries).length + entries.filter((e) => e.f.k === 'trait' && e.f.role === role).length;
      v += set.length === 1 ? 10 : clue ? 4 / set.length : 1 / set.length;
    }
    for (const cell of cells[x]) if (cell.state === RED) v += cell.hard ? 1.6 : 0.6;
    v += (c.flips[key(x)] ?? 0) * 1.2;
    out.set(x, v);
  }
  return out;
}

function top(scores: Map<number, number>, skip: (seat: number) => boolean = () => false): [number, number] {
  let best = -1, value = -Infinity;
  for (const [seat, v] of scores) if (!skip(seat) && v > value) [best, value] = [seat, v];
  return [best, value];
}

/** 도둑이 숨기지 않고 내놓아도 되는 물건인가. */
function harmless(cs: Case, item: Item): boolean {
  if (item.fake) return true;
  if (item.kind === 'secret') return false;
  if (item.kind === 'motive') return roleOf(cs, item.owner ?? -1) < 0;
  if (item.kind === 'relation') return !item.facts.some((f) => f.k === 'link' && f.rel === 0);
  return false;
}

function answer(s: GameState, cs: Case, ask: Ask, rng: Rand): number {
  const options = answerOptions(s, cs, ask);
  const level = s.secret.file!.level;
  const thief = roleOf(cs, ask.to) >= 0;
  const index = (name: string) => options.findIndex((o) => o.act === name);
  if (!thief) {
    const confess = index('confess');
    if (confess >= 0) {
      // 시민은 따져 물으면 대개 털어놓는다. 그냥 물었을 때는 망설인다.
      const chance = ask.kind === 3 || ask.kind === 2 ? 0.9 : ask.kind === 1 ? 0.5 : 0.35;
      if (rng() < chance + (level === 0 ? 0.1 : 0)) return confess;
    }
    return 0;
  }
  if (ask.kind === 1) {
    const mate = index('mate');
    return mate >= 0 && rng() < CUNNING[level] ? mate : 0;
  }
  if (ask.kind === 3) {
    const flip = index('flip');
    const hard = ask.q.includes('증거');
    if (flip >= 0 && hard && (s.public.file!.flips[key(ask.to)] ?? 0) < 1 && rng() < 0.6) return flip;
    return Math.max(0, index('insist'));
  }
  if (ask.kind === 2) return Math.max(0, rng() < 0.5 ? index('own') : index('deny'));
  return 0;
}

function search(state: GameState, cs: Case, seat: number, now: number, rng: Rand): GameState {
  let s = state;
  const b = s.secret.file!, c = s.public.file!, k = key(seat);
  const thief = roleOf(cs, seat) >= 0;
  const mine = b.bag[k] ?? [];
  const day = s.public.day;
  const reach = day + (cs.ability[seat] === 'detective' ? 1 : 0);
  const fresh = allItems(cs, b).filter((it) =>
    it.tier <= reach && !mine.includes(it.id) && !c.found.some((f) => f.id === it.id) && placeOf(b, it)[0] !== c.locked);
  // 도둑은 조사하는 척만 하거나, 위험한 물건을 먼저 주워 숨긴다.
  const pool = thief ? fresh.filter((it) => !harmless(cs, it) || rng() < 0.5) : fresh;
  const lucky = rng() < LUCK[b.level] && pool.length > 0;
  if (lucky) {
    const item = pool[Math.floor(rng() * pool.length)];
    const [room, spot] = placeOf(b, item);
    s = act(s, seat, K.GO, room, now);
    s = act(s, seat, K.LOOK, spot, now);
    s = act(s, seat, K.DIG, spot, now);
  } else {
    const room = Math.floor(rng() * ROOM_COUNT);
    s = act(s, seat, K.GO, room, now);
    s = act(s, seat, K.LOOK, Math.floor(rng() * SPOT_COUNT), now);
    s = act(s, seat, K.LOOK, Math.floor(rng() * SPOT_COUNT), now);
  }
  return s;
}

function sabotage(state: GameState, cs: Case, seat: number, now: number, rng: Rand): GameState {
  const p = state.public, c = p.file!, b = state.secret.file!;
  if (b.sab.day === p.day || coin(b.deal.seed, 0, p.day, 11) > CUNNING[b.level]) return state;
  // 한 턴에 한 명만 나선다.
  const crew = cs.thieves.filter((t) => active(p, t));
  if (crew[p.day % crew.length] !== seat) return state;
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
  if (kind === 1) {
    const rooms = danger.map((it) => placeOf(b, it)[0]);
    x = rooms.length ? rooms[Math.floor(rng() * rooms.length)] : Math.floor(rng() * ROOM_COUNT);
  } else if (kind === 2) {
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
    const pool = c.found.filter((f) => !f.fake && !f.real);
    if (!pool.length) return state;
    const alibi = pool.filter((f) => c.entries.some((e) => e.item === f.id && e.f.k === 'at' && e.f.who === suspect));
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

function think(state: GameState, cs: Case, seat: number, now: number, rng: Rand, hurry: boolean): GameState {
  let s = state;
  const p = s.public, c = p.file!, b = s.secret.file!;
  const k = key(seat), n = c.stage, day = p.day, level = b.level;
  const thief = roleOf(cs, seat) >= 0;
  const stampNow = K.stamp(day, n);
  const pending = c.asks.find((a) => a.open && a.to === seat);
  if (pending) return act(s, seat, K.ANSWER, answer(s, cs, pending, rng), now);

  // 찾은 물건은 만져 보고, 내놓을지 정한다.
  const bag = b.bag[k] ?? [];
  const raw = bag.find((id) => !(b.handled[k] ?? []).includes(id));
  if (raw != null) return act(s, seat, K.HANDLE, raw, now);
  if (n <= 4) {
    const hold = bag.find((id) => {
      if (c.found.some((f) => f.id === id)) return false;
      const item = allItems(cs, b).find((it) => it.id === id);
      return !!item && (!thief || harmless(cs, item));
    });
    if (hold != null && (n > 0 || rng() < 0.7)) return act(s, seat, K.SHOW, hold, now);
  }

  if (n === 0) {
    if (thief) {
      const next = sabotage(s, cs, seat, now, rng);
      if (next !== s) return next;
    }
    if (!(b.seen[k] ?? []).length) return search(s, cs, seat, now, rng);
    if ((b.digs[k] ?? 0) < maxDigs(cs, seat) && cs.ability[seat] === 'detective' && (b.seen[k] ?? []).length < 4) return search(s, cs, seat, now, rng);
    if (!thief && !hurry) {
      const next = useAbility(s, cs, seat, now, rng);
      if (next !== s) return next;
    }
    return p.nextReady[seat] ? s : act(s, seat, K.READY, stampNow * 2 + 1, now);
  }

  if (n === 1) {
    if (!thief) {
      const sight = cs.sight[seat];
      if (sight && !c.shared.includes(seat) && coin(b.deal.seed, seat, day, 1) < (sight.key ? 0.55 : 0.3) + 0.25 * (day - 1))
        return act(s, seat, K.SAW, 0, now);
      const next = useAbility(s, cs, seat, now, rng);
      if (next !== s) return next;
    } else {
      if (b.matched[k] !== day && coin(b.deal.seed, seat, day, 2) < CUNNING[level] * 0.6) {
        const slot = roleOf(cs, seat) === 0 ? 3 : 2;
        const next = act(s, seat, K.MATCH, slot, now);
        if (next !== s) return next;
      }
      if (!b.lied.includes(seat) && day >= 2 && coin(b.deal.seed, seat, day, 3) < CUNNING[level] * 0.7) {
        const scores = suspicion(s, cs, seat, true);
        const [target] = top(scores, (x) => roleOf(cs, x) >= 0);
        if (target >= 0) {
          const next = act(s, seat, K.SAW, 1 + target, now);
          if (next !== s) return next;
        }
      }
    }
    const scores = suspicion(s, cs, seat, thief);
    const want = hurry ? 0 : coin(b.deal.seed, seat, day, 4) < 0.75 ? (coin(b.deal.seed, seat, day, 5) < 0.4 ? 2 : 1) : 0;
    if ((b.asked[k] ?? 0) < want) {
      const ranked = [...scores.entries()].filter(([x]) => !thief || roleOf(cs, x) < 0).sort((a, d) => d[1] - a[1]);
      const target = ranked[Math.min(ranked.length - 1, (b.asked[k] ?? 0))]?.[0] ?? -1;
      const next = question(s, cs, seat, target, now, rng);
      if (next !== s) return next;
    }
    const [suspect, value] = top(scores, (x) => thief && roleOf(cs, x) >= 0);
    if (suspect >= 0 && value >= 3 && c.marks[k] !== suspect) return act(s, seat, K.MARK, suspect, now);
    return p.nextReady[seat] ? s : act(s, seat, K.READY, stampNow * 2 + 1, now);
  }

  if (n === 2) {
    if (b.noms[k] != null) return s;
    const scores = suspicion(s, cs, seat, thief);
    const humanMarks = new Map<number, number>();
    for (const g of c.crew) {
      const m = c.marks[key(g.seat)];
      if (m != null && g.seat !== seat) humanMarks.set(m, (humanMarks.get(m) ?? 0) + (isBot(s, g.seat) ? 0.3 : FOLLOW[level]));
    }
    const noisy = new Map<number, number>();
    for (const [x, v] of scores) noisy.set(x, v + (humanMarks.get(x) ?? 0) + rng() * NOISE[level]);
    const [target, value] = top(noisy, (x) => thief && roleOf(cs, x) >= 0);
    const bar = NOMINATE_AT[Math.min(4, day)] + NOISE[level] * 0.5 - (thief ? 1.2 : 0);
    return act(s, seat, K.NOMINATE, stampNow * 20 + (target >= 0 && value >= bar ? target : HOLD), now);
  }

  if (n === 3) {
    if (c.suspect === seat) return p.nextReady[seat] ? s : act(s, seat, K.READY, stampNow * 2 + 1, now);
    if (!thief) {
      const next = useAbility(s, cs, seat, now, rng);
      if (next !== s) return next;
    }
    if (!hurry && (b.asked[k] ?? 0) < 1 && coin(b.deal.seed, seat, day, 6) < (thief ? 0.3 : 0.6)) {
      if (!thief || roleOf(cs, c.suspect) < 0) {
        const next = question(s, cs, seat, c.suspect, now, rng);
        if (next !== s) return next;
      }
    }
    return p.nextReady[seat] ? s : act(s, seat, K.READY, stampNow * 2 + 1, now);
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
    return p.nextReady[seat] ? s : act(s, seat, K.READY, stampNow * 2 + 1, now);
  }

  if (n === 5) {
    if (b.votes[k] != null || c.suspect === seat || c.suspect < 0) return s;
    const guilty = roleOf(cs, c.suspect) >= 0;
    const scores = suspicion(s, cs, seat, thief);
    const value = (scores.get(c.suspect) ?? 0) + (rng() - 0.5) * NOISE[level];
    let yes: boolean;
    if (thief) yes = guilty ? value >= 9 && rng() < 0.5 : rng() < 0.85;
    else yes = value >= NOMINATE_AT[Math.min(4, day)] - 0.8;
    return act(s, seat, K.VOTE, stampNow * 2 + (yes ? 1 : 0), now);
  }
  return s;
}

const isBot = (s: GameState, seat: number) => (s.seatTokens[seat] ?? '').startsWith('ai:');
const waits = new Map<string, number>();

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
    const livingHumans = humans.filter((x) => active(p, x));
    const hurry = !livingHumans.length || (stage !== 2 && stage !== 5 && livingHumans.every((x) => p.nextReady[x]));
    const before = next;
    next = think(next, cs, seat, now, rng, hurry);
    // 다음에 움직일 때는 판에 적지 않는다. 가만히 있는 AI 때문에 저장이 일어나지 않게 한다.
    waits.set(file.id + ':' + seat, now + (hurry ? 350 : next === before ? 1500 : (1700 + rng() * 2600) / pace));
  }
  if (waits.size > 400) for (const k of [...waits.keys()].slice(0, 200)) waits.delete(k);
  return next;
}
