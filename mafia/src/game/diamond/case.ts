import type { TraitId } from '../portrait-traits';
import { type Guest, guestOf, traitsOfGuest, TRAIT_NOT, TRAIT_SEEN, TRAIT_TRACE } from './cast';
import {
  type AbilityId, BREAKERS, FORGED, GOALS, HANDOFF, HIDES, METHODS, MISSIONS, MOTIVES, NOISES, RECORDS, REL_ITEMS,
  RELATIONS, ROLE_NAMES, ROOM_ACTS, SHADOWS, SIGNALS, type Skin,
} from './content';
import { fill, listing, spoken, w } from './ko';
import { GALLERY, HALL, KITCHEN, near, neighbors, PANTRY, PIANO, ROOM_COUNT, ROOMS, SLOTS, SPOT_COUNT, STUDY } from './mansion';
import { suspects } from './notebook';
import { int, pick, type Rng, seeded, shuffle } from './rng';

/** 수첩에 쌓이는 사실 한 조각. */
export type Fact =
  | { k: 'at'; who: number; slot: number; room: number }
  | { k: 'cell'; role: number; slot: number; room: number }
  | { k: 'trait'; role: number; trait: TraitId; has: boolean }
  | { k: 'void'; item: number }
  | { k: 'motive'; who: number; motive: number }
  | { k: 'link'; rel: number }
  | { k: 'lie'; who: number; slot: number }
  | { k: 'roll'; slot: number; room: number; seen: number[] };

export type ItemKind =
  | 'scene' | 'trace' | 'secret' | 'record' | 'forged' | 'breaker' | 'motive' | 'relation' | 'gem' | 'sabotage' | 'belonging';

export interface Item {
  id: number;
  room: number;
  spot: number;
  /** 이 턴부터 찾을 수 있다. */
  tier: number;
  kind: ItemKind;
  name: string;
  icon: string;
  look: string;
  handle: string;
  deep: string;
  facts: Fact[];
  fake?: boolean;
  /** 이 물건의 주인(비밀 물건)이나 이 물건이 가리키는 사람. */
  owner?: number;
  /** 어느 범행 장면의 증거인가. 결말 재현에서 쓴다. 0 준비 1 소동 2 신호 3 절도 4 전달 5 은닉 */
  scene?: number;
}

export interface Sight {
  slot: number;
  room: number;
  text: string;
  facts: Fact[];
  key: boolean;
}

export interface Rel {
  a: number;
  b: number;
  kind: number;
  text: string;
  hidden: boolean;
}

export interface PreviousDeal {
  thieves: number[];
  scenario: number;
  cards: Record<string, string>;
}

export interface Deal {
  seed: number;
  seats: number[];
  /** 자리 번호로 찾는 초상화 번호와 이름. */
  icons: number[];
  names: string[];
  prev?: PreviousDeal;
  /** 쉬움: 꾸며 낸 알리바이 기록과 헷갈리는 사정(가짜 동기)을 뺀다. */
  simple?: boolean;
}

export interface Case {
  deal: Deal;
  seed: number;
  seats: number[];
  thieves: number[];
  method: number;
  noise: number;
  signal: number;
  hide: number;
  motives: number[];
  /** 범행 순간. [시각, 방] — 0 준비 1 소동 2 신호 3 절도 4 전달 */
  cells: [number, number][];
  meet: number;
  /** 보석을 넘겨받은 역할(1 망잡이 또는 2 운반책). */
  receiver: number;
  path: Record<number, number[]>;
  acts: Record<number, string[]>;
  cover: Record<number, number[]>;
  coverActs: Record<number, string[]>;
  secretSlot: Record<number, number>;
  ability: Record<number, AbilityId>;
  goal: Record<number, number>;
  mission: number;
  sight: Record<number, Sight>;
  items: Item[];
  rels: Rel[];
  /** 대도 팀만 아는 계획. */
  plan: string[];
  /** 가짜 알리바이 기록과 그것을 깨는 물건. 없으면 -1. */
  forged: number;
  breaker: number;
}

const ADJ_HALL = [STUDY, GALLERY, PIANO, KITCHEN, PANTRY];
export const CELL_ROLE = [0, 1, 1, 0, 0] as const;

export function thiefCount(n: number): number {
  return n >= 11 ? 3 : 2;
}

export function guestAt(c: { deal: Deal }, seat: number): Guest {
  return guestOf(c.deal.icons[seat]);
}
export function traitsAt(c: { deal: Deal }, seat: number): readonly TraitId[] {
  return traitsOfGuest(c.deal.icons[seat]);
}
/** "웨이터 민수"처럼 직업과 이름을 붙여 부른다. */
export function label(c: { deal: Deal }, seat: number): string {
  return guestAt(c, seat).title + ' ' + (c.deal.names[seat] || guestAt(c, seat).name);
}
export function roleOf(c: { thieves: number[] }, seat: number): number {
  return c.thieves.indexOf(seat);
}

/** 그 역할이 관여한 범행 순간들. 전달은 대도와 넘겨받은 사람 둘 다의 것이다. */
export function cellsOf(c: { cells: [number, number][]; receiver: number }, role: number): [number, number][] {
  return c.cells.filter((_, i) => CELL_ROLE[i] === role || (i === 4 && role === c.receiver));
}

function chain(domains: number[][], cost: (slot: number, room: number) => number, rng: Rng): number[] | null {
  // 23:59·00:00·00:01 세 칸을 이어진 방으로만 채운다. 비용이 가장 낮은 길을 고른다.
  let best: number[] | null = null;
  let bestCost = Infinity;
  for (const a of domains[0])
    for (const b of domains[1]) {
      if (!near(a, b)) continue;
      for (const d of domains[2]) {
        if (!near(b, d)) continue;
        const total = cost(2, a) + cost(3, b) + cost(4, d) + rng() * 0.9;
        if (total < bestCost) {
          bestCost = total;
          best = [a, b, d];
        }
      }
    }
  return best;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function attempt(deal: Deal, seed: number): Case | null {
  const rng = seeded(seed);
  const { seats, prev } = deal;
  const n = seats.length;
  const count = thiefCount(n);
  const c = { deal } as Case;
  c.seed = seed;
  c.seats = [...seats];

  // 1. 누가 훔쳤나. 지난 판의 도둑과 지난 판에 도둑이었던 직업은 되도록 피한다.
  const lastIcons = new Set(Object.values(prev?.cards ?? {}).map(Number));
  const order = shuffle(rng, seats);
  const fresh = order.filter((s) => !prev?.thieves.includes(s) && !lastIcons.has(deal.icons[s]));
  const second = order.filter((s) => !fresh.includes(s) && !prev?.thieves.includes(s));
  const rest = order.filter((s) => !fresh.includes(s) && !second.includes(s));
  c.thieves = [...fresh, ...second, ...rest].slice(0, count);
  const innocents = seats.filter((s) => !c.thieves.includes(s));

  // 2. 어떻게 훔쳤나.
  c.method = pick(rng, range(METHODS.length).filter((i) => i !== prev?.scenario));
  const P = METHODS[c.method].room;
  c.noise = pick(rng, range(NOISES.length).filter((i) => NOISES[i].room !== P));
  const D = NOISES[c.noise].room;
  c.signal = int(rng, SIGNALS.length);
  c.hide = int(rng, HIDES.length);
  const H = HIDES[c.hide][0];
  // 망잡이는 신호를 보낸 뒤 1분씩만 움직여 전달 장소에 닿아야 한다.
  const S = pick(rng, ADJ_HALL.filter((r) => count === 3 || [r, ...neighbors(r)].some((x) => x !== HALL && near(x, H))));
  c.cells = [[1, P], [1, D], [2, S], [3, HALL], [4, H]];
  c.receiver = count === 3 ? 2 : 1;
  c.meet = pick(rng, range(ROOM_COUNT).filter((r) => r !== HALL));
  c.motives = shuffle(rng, range(MOTIVES.length)).slice(0, count);
  c.mission = int(rng, MISSIONS.length);

  // 3. 도둑들의 진짜 동선.
  c.path = {};
  const [boss, lookout, courier] = c.thieves;
  const a = pick(rng, ADJ_HALL.filter((r) => r !== S));
  c.path[boss] = [c.meet, P, a, HALL, H];
  const xs = shuffle(rng, [S, ...neighbors(S)].filter((r) => r !== HALL && (count === 3 || near(r, H))));
  if (!xs.length) return null;
  const x = xs[0];
  const ys = count === 3 ? shuffle(rng, [x, ...neighbors(x)].filter((r) => r !== H)) : [H];
  c.path[lookout] = [c.meet, D, S, x, ys[0]];
  if (courier != null) {
    const c3 = pick(rng, [H, ...neighbors(H)].filter((r) => r !== HALL));
    const c2s = [c3, ...neighbors(c3)].filter((r) => r !== HALL && r !== S);
    if (!c2s.length) return null;
    const c1 = pick(rng, range(ROOM_COUNT).filter((r) => r !== P && r !== D));
    c.path[courier] = [c.meet, c1, pick(rng, c2s), c3, H];
  }

  // 4. 시민들의 동선. 범행 순간의 그 방에는 시민이 없다.
  const crime = (slot: number, room: number) => c.cells.some(([t, r]) => t === slot && r === room);
  const open = (slot: number, room: number) =>
    !crime(slot, room) && !((slot === 2 || slot === 3) && room === HALL) && !(slot === 0 && room === c.meet);
  c.secretSlot = {};
  const secretLoad = [0, 0, 0, 0, 0];
  for (const seat of shuffle(rng, innocents)) {
    const g = guestAt(c, seat);
    const slots = [1, 2, 3, 4].filter((t) => open(t, g.secret.room));
    if (!slots.length) return null;
    slots.sort((p, q) => secretLoad[p] - secretLoad[q] + rng() - 0.5);
    const ss = slots[0];
    secretLoad[ss]++;
    c.secretSlot[seat] = ss;
    const like = (slot: number, room: number) => {
      if (slot === ss) return room === g.secret.room ? -100 : 1000;
      const home = g.home.indexOf(room);
      let cost = home < 0 ? 3 : home * 0.6;
      if (room === HALL && (slot <= 1 || slot === 4)) cost = Math.min(cost, 0.8);
      return cost;
    };
    const domain = (slot: number) => range(ROOM_COUNT).filter((r) => open(slot, r));
    const tail = chain([domain(2), domain(3), domain(4)], like, rng);
    if (!tail || (ss >= 2 && tail[ss - 2] !== g.secret.room)) return null;
    const head = [0, 1].map((slot) =>
      domain(slot).map((r) => [like(slot, r) + rng() * 1.5, r]).sort((p, q) => p[0] - q[0])[0][1]);
    if (ss === 1 && head[1] !== g.secret.room) return null;
    c.path[seat] = [...head, ...tail];
  }
  for (const t of c.thieves) c.secretSlot[t] = -1;

  // 5. 한 일.
  const here = (slot: number, room: number) => seats.filter((s) => c.path[s][slot] === room);
  c.acts = {};
  for (const seat of seats) {
    const g = guestAt(c, seat);
    c.acts[seat] = c.path[seat].map((room, slot) => {
      if (slot === c.secretSlot[seat]) return g.secret.act;
      const work = g.work.find(([r]) => r === room);
      return work && rng() < 0.75 ? work[1] : pick(rng, ROOM_ACTS[room]);
    });
  }
  const method = METHODS[c.method];
  c.acts[boss] = ['일행과 몰래 만나 계획을 맞춤', method.act, '신호를 기다림', '「월광의 눈물」을 훔침',
    `${ROLE_NAMES[c.receiver]}에게 비단 주머니를 넘김`];
  c.acts[lookout][0] = '일행과 몰래 만나 계획을 맞춤';
  c.acts[lookout][1] = NOISES[c.noise].act;
  c.acts[lookout][2] = `${SIGNALS[c.signal].seen} 신호를 보냄`;
  c.acts[lookout][3] = '아무 일 없는 척 주변을 살핌';
  if (courier == null) c.acts[lookout][4] = `비단 주머니를 받아 ${HIDES[c.hide][2]}에 숨김`;
  else {
    c.acts[courier][0] = '일행과 몰래 만나 계획을 맞춤';
    c.acts[courier][3] = '약속한 자리 근처에서 기다림';
    c.acts[courier][4] = `비단 주머니를 받아 ${HIDES[c.hide][2]}에 숨김`;
  }

  // 6. 겉으로 하는 말(알리바이). 시민은 비밀 시각만, 도둑은 범행 시각마다 다른 방을 댄다.
  c.cover = {};
  c.coverActs = {};
  const crowd = (slot: number, room: number) => innocents.filter((s) => c.path[s][slot] === room).length;
  for (const seat of seats) {
    const role = roleOf(c, seat);
    const truth = c.path[seat];
    const lies = role === 0 ? [0, 1, 3, 4] : role === 1 ? (c.receiver === 1 ? [0, 1, 2, 4] : [0, 1, 2]) : role === 2 ? [0, 4]
      : [c.secretSlot[seat]];
    const cost = (slot: number, room: number) => {
      if (!lies.includes(slot)) return room === truth[slot] ? 0 : 1000;
      if (room === truth[slot] || !open(slot, room)) return 1000;
      // 도둑은 아무도 없던 방을, 시민은 사람이 많던 방을 댄다.
      return role >= 0 ? crowd(slot, room) * 2 : room === HALL ? 0 : 1 + rng();
    };
    const domain = (slot: number) => range(ROOM_COUNT).filter((r) => cost(slot, r) < 1000);
    const tail = chain([domain(2), domain(3), domain(4)], cost, rng);
    if (!tail) {
      // 둘러댈 방이 마땅치 않으면 시민은 사실대로 말한다.
      if (role >= 0) return null;
      c.cover[seat] = [...truth];
      c.coverActs[seat] = [...c.acts[seat]];
      continue;
    }
    const head = [0, 1].map((slot) => {
      const rows = domain(slot).map((r) => [cost(slot, r) + rng() * 0.8 + (slot === 0 && r === HALL ? -1 : 0), r]);
      return rows.sort((p, q) => p[0] - q[0])[0][1];
    });
    c.cover[seat] = [...head, ...tail];
    c.coverActs[seat] = c.cover[seat].map((room, slot) => (room === truth[slot] ? c.acts[seat][slot] : pick(rng, ROOM_ACTS[room])));
  }

  // 7. 증거물.
  c.items = [];
  const taken = new Map<number, number>();
  const place = (room: number, spot: number) => {
    for (let k = 0; k < SPOT_COUNT; k++) {
      const s = (spot + k) % SPOT_COUNT;
      if (!taken.has(room * 10 + s)) return s;
    }
    return spot;
  };
  const add = (room: number, spot: number, tier: number, kind: ItemKind, skin: Skin, deep: string, facts: Fact[], more: Partial<Item> = {}) => {
    const s = place(room, spot);
    taken.set(room * 10 + s, (taken.get(room * 10 + s) ?? 0) + 1);
    const item: Item = { id: c.items.length, room, spot: s, tier, kind, name: skin[0], icon: skin[1], look: skin[2], handle: skin[3], deep, facts, ...more };
    c.items.push(item);
    return item;
  };
  const anySpot = () => int(rng, SPOT_COUNT);
  const time = (slot: number) => SLOTS[slot];

  add(HALL, 0, 1, 'scene', ['빈 전시함', '💎', '전시함이 텅 비어 있어요. 걸쇠가 풀려 있어요.', '잠금장치 확대하기'],
    method.lock + ` 수법은 '${method.name}'. ${ROOMS[P]}에 준비한 흔적이 남아 있을 거예요.`, [], { scene: 3 });
  add(P, method.spot, 1, 'scene', method.item, method.deep, [{ k: 'cell', role: 0, slot: 1, room: P }], { scene: 0 });
  const noise = NOISES[c.noise];
  add(D, noise.spot, 2, 'scene', noise.item, noise.deep, [{ k: 'cell', role: 1, slot: 1, room: D }], { scene: 1 });
  const signal = SIGNALS[c.signal];
  add(S, 5, 2, 'scene', signal.item, signal.deep + ` 공범은 23:59에 ${ROOMS[S]}에 있었어요.`, [{ k: 'cell', role: 1, slot: 2, room: S }], { scene: 2 });
  add(H, anySpot(), 3, 'scene', HANDOFF,
    `발자국이 두 쌍이에요. 00:01에 ${ROOMS[H]}에서 대도가 ${ROLE_NAMES[c.receiver]}에게 주머니를 넘겼어요. 둘 다 그때 여기 있었어요.`,
    [{ k: 'cell', role: 0, slot: 4, room: H }, { k: 'cell', role: c.receiver, slot: 4, room: H }], { scene: 4 });

  // 특징 흔적: 역할마다 두 개. 하나만으로는 한 사람으로 좁혀지지 않게 고른다.
  const allTraits = Object.keys(TRAIT_SEEN) as TraitId[];
  const used: Record<number, Fact[]> = { 0: [], 1: [], 2: [] };
  const traitFact = (role: number, avoid: Fact[]): Extract<Fact, { k: 'trait' }> | null => {
    const thief = c.thieves[role];
    const mine = traitsAt(c, thief);
    const others = seats.filter((s) => s !== thief);
    const options = allTraits.flatMap((trait) => {
      const has = mine.includes(trait);
      const same = others.filter((s) => traitsAt(c, s).includes(trait) === has).length;
      const cut = others.length - same;
      if (!cut || !same) return [];
      if (avoid.some((f) => f.k === 'trait' && f.trait === trait)) return [];
      return [{ trait, has, score: cut + (has ? 0.6 : 0) + rng() }];
    });
    if (!options.length) return null;
    options.sort((p, q) => q.score - p.score);
    const best = options[0];
    return { k: 'trait', role, trait: best.trait, has: best.has };
  };
  const trace = (role: number, room: number, tier: number, scene: number) => {
    const f = traitFact(role, used[role]);
    if (!f) return;
    used[role].push(f);
    const who = role === 0 ? '범인' : '공범';
    if (f.has) {
      const [name, icon, text] = TRAIT_TRACE[f.trait];
      add(room, anySpot(), tier, 'trace', [name, icon, `바닥에 ${w(name, '이/가')} 남아 있어요.`, '가까이 살피기'],
        text.replace('범인', who), [f], { scene });
    } else {
      const skin = pick(rng, SHADOWS);
      add(room, anySpot(), tier, 'trace', skin, `${who}의 모습이 남았어요. ${TRAIT_NOT[f.trait]} 사람이에요.`, [f], { scene });
    }
  };
  trace(0, HALL, 1, 3);
  trace(0, P, 2, 0);
  trace(1, D, 2, 1);
  trace(1, S, 3, 2);
  if (count === 3) trace(2, H, 3, 4);

  // 시민의 비밀 물건: 비밀이 드러나는 대신, 그 시각에 어디 있었는지 증명해 준다.
  for (const seat of innocents) {
    const g = guestAt(c, seat);
    const slot = c.secretSlot[seat];
    add(g.secret.room, g.secret.spot, slot === 3 ? 2 : 1 + int(rng, 2), 'secret', [g.secret.item, g.secret.icon, g.secret.look, g.secret.handle],
      fill(g.secret.deep, { who: label(c, seat), time: time(slot) }) + ` ${w(label(c, seat), '은/는')} ${time(slot)}에 ${ROOMS[g.secret.room]}에 있었어요.`,
      [{ k: 'at', who: seat, slot, room: g.secret.room }], { owner: seat });
  }

  // 방마다 남은 기록: 아직 의심이 풀리지 않은 사람에게 알리바이를 준다.
  const proven = (who: number, slot: number) =>
    c.items.some((it) => !it.fake && it.facts.some((f) => f.k === 'at' && f.who === who && f.slot === slot));
  const fits = (role: number, who: number) =>
    used[role].every((f) => f.k !== 'trait' || traitsAt(c, who).includes(f.trait) === f.has);
  const maxNames = Math.max(1, Math.min(3, n - 2));
  const records = new Map<number, Item>();
  const record = (who: number, slot: number, tier: number) => {
    const room = c.path[who][slot];
    const key = room * 10 + slot;
    let item = records.get(key);
    if (item && item.facts.length >= maxNames) item = undefined;
    if (!item) {
      const skin = RECORDS[room][(slot + int(rng, 2)) % 2];
      item = add(room, anySpot(), tier, 'record', [skin[0], skin[1], skin[2], skin[3]], skin[4], []);
      records.set(key, item);
    }
    item.tier = Math.min(item.tier, tier);
    item.facts.push({ k: 'at', who, slot, room });
  };
  for (const role of range(count)) {
    const thief = c.thieves[role];
    const cells = cellsOf(c, role);
    let turn = 0;
    for (const who of shuffle(rng, seats.filter((s) => s !== thief && fits(role, s)))) {
      const free = cells.filter(([slot, room]) => c.path[who][slot] !== room && !crime(slot, c.path[who][slot]));
      // 다른 역할의 도둑은 전달 장소에 함께 있어 알리바이를 줄 수 없다. 그 사람은 제 역할이 밝혀지며 빠진다.
      if (!free.length) {
        if (c.thieves.includes(who)) continue;
        return null;
      }
      if (free.some(([slot]) => proven(who, slot))) continue;
      const [slot] = pick(rng, free);
      record(who, slot, role === 0 ? 1 + (turn++ % 2) : role === 1 ? 2 + (turn++ % 2) : 3 + (turn++ % 2));
    }
  }
  // 같은 방에 있던 사람을 한두 명 더 적어 초록 칸을 늘린다.
  for (const item of records.values()) {
    const first = item.facts[0] as Extract<Fact, { k: 'at' }>;
    for (const who of shuffle(rng, here(first.slot, first.room))) {
      if (item.facts.length >= maxNames) break;
      if (item.facts.some((f) => f.k === 'at' && f.who === who) || crime(first.slot, first.room)) continue;
      item.facts.push({ k: 'at', who, slot: first.slot, room: first.room });
    }
  }
  for (const item of records.values()) {
    const first = item.facts[0] as Extract<Fact, { k: 'at' }>;
    const names = item.facts.map((f) => label(c, (f as Extract<Fact, { k: 'at' }>).who));
    item.deep = fill(item.deep, { time: time(first.slot), list: listing(names) });
  }

  // 숨긴 보석: 4턴에야 찾을 수 있다. 숨긴 사람의 특징이 하나 더 드러난다.
  const hider = c.receiver;
  const gemFact = traitFact(hider, used[hider]);
  if (gemFact) used[hider].push(gemFact);
  add(H, HIDES[c.hide][1], 4, 'gem', ['비단 주머니', '👝', `${HIDES[c.hide][2]}에 비단 주머니가 숨겨져 있어요.`, '주머니 열어 보기'],
    `「월광의 눈물」이에요! 주머니에 숨긴 사람의 흔적이 남았어요.` + (gemFact ? ` ${(gemFact.has ? TRAIT_SEEN : TRAIT_NOT)[gemFact.trait]} 사람이에요.` : ''),
    gemFact ? [gemFact] : [], { scene: 5 });

  // 1턴에 찾을 수 있는 물증만으로 대도가 한 사람으로 좁혀지면, 누군가의 알리바이를 2턴으로 미룬다.
  if (n >= 5) {
    const early = () => c.items.filter((it) => it.tier <= 1 && !it.fake).flatMap((it) => it.facts.map((f) => ({ f, item: it.id })));
    if (suspects(seats, (s) => traitsAt(c, s), 0, early()).length < 2) {
      const traitsOnly = early().filter((e) => e.f.k !== 'at');
      const keep = pick(rng, suspects(seats, (s) => traitsAt(c, s), 0, traitsOnly).filter((s) => s !== boss));
      for (const it of c.items)
        if (it.tier === 1 && it.facts.some((f) => f.k === 'at' && f.who === keep && (f.slot === 1 || f.slot === 3))) it.tier = 2;
    }
  }

  // 대도 팀이 미리 꾸며 둔 가짜 알리바이와, 그것을 깨는 물건.
  c.forged = -1;
  c.breaker = -1;
  if (!deal.simple) {
    const room = c.cover[boss][3];
    const skin = pick(rng, FORGED);
    const forged = add(room, anySpot(), 1, 'forged', [skin[0], skin[1], skin[2], skin[3]],
      fill(skin[4], { time: time(3), room: ROOMS[room], who: label(c, boss) }), [{ k: 'at', who: boss, slot: 3, room }], { fake: true, owner: boss });
    c.forged = forged.id;
    const b = BREAKERS[FORGED.indexOf(skin)];
    const breaker = add(pick(rng, range(ROOM_COUNT).filter((r) => r !== room)), anySpot(), 3, 'breaker', [b[0], b[1], b[2], b[3]],
      fill(b[4], { name: forged.name }), [{ k: 'void', item: forged.id }]);
    c.breaker = breaker.id;
  }

  // 동기: 도둑의 진짜 동기와, 시민의 그럴듯한 사정.
  const motiveRoom = () => pick(rng, [STUDY, GALLERY, KITCHEN, PANTRY, PIANO, 2, 7]);
  c.thieves.forEach((thief, role) => {
    const m = MOTIVES[c.motives[role]];
    add(motiveRoom(), anySpot(), Math.min(4, 2 + role), 'motive', m.item, fill(m.deep, { who: label(c, thief) }),
      [{ k: 'motive', who: thief, motive: c.motives[role] }], { owner: thief });
  });
  const spare = shuffle(rng, range(MOTIVES.length).filter((i) => !c.motives.includes(i)));
  shuffle(rng, innocents).slice(0, deal.simple ? 0 : n >= 8 ? 2 : n >= 5 ? 1 : 0).forEach((seat, k) => {
    const m = MOTIVES[spare[k]];
    add(motiveRoom(), anySpot(), 1 + k, 'motive', m.item, fill(m.deep, { who: label(c, seat) }),
      [{ k: 'motive', who: seat, motive: spare[k] }], { owner: seat });
  });

  // 8. 관계.
  c.rels = [];
  const rel = (p: number, q: number, kind: number, hidden: boolean, vars: Record<string, string> = {}) => {
    const text = fill(pick(rng, RELATIONS[kind]), { a: label(c, p), b: label(c, q), ...vars });
    c.rels.push({ a: p, b: q, kind, text, hidden });
    return c.rels.length - 1;
  };
  const meetRel = rel(boss, lookout, 4, true, { time: time(0), room: ROOMS[c.meet] });
  if (courier != null) rel(lookout, courier, 2, true);
  const pairs = shuffle(rng, seats.flatMap((p, i) => seats.slice(i + 1).map((q) => [p, q] as const)))
    .filter(([p, q]) => !(c.thieves.includes(p) && c.thieves.includes(q)));
  const together = pairs.find(([p, q]) => c.path[p][0] === c.path[q][0] && c.path[p][0] !== HALL);
  if (together) rel(together[0], together[1], 4, true, { time: time(0), room: ROOMS[c.path[together[0]][0]] });
  pairs.slice(0, Math.max(3, n)).forEach(([p, q], k) => {
    if (c.rels.some((r) => (r.a === p && r.b === q) || (r.a === q && r.b === p))) return;
    const swap = rng() < 0.5;
    rel(swap ? q : p, swap ? p : q, k % 4, k % 2 === 1);
  });
  const hiddenRels = shuffle(rng, range(c.rels.length).filter((i) => c.rels[i].hidden && i !== meetRel)).slice(0, n >= 8 ? 3 : 2);
  [meetRel, ...hiddenRels].forEach((index, k) => {
    const r = c.rels[index];
    const skin = REL_ITEMS[[0, 1, 3, 4, 2][r.kind] ?? 1];
    add(index === meetRel ? c.meet : motiveRoom(), anySpot(), index === meetRel ? 3 : 1 + (k % 3), 'relation', skin,
      r.text, [{ k: 'link', rel: index }]);
  });

  // 9. 목격. 벽 너머는 볼 수 없다. 이어진 방의 열린 문 너머만, 그것도 얼굴 없이 본다.
  c.sight = {};
  const seenWhat = ['뭔가를 몰래 만지고 있었어요', '수상하게 서성이고 있었어요', `${signal.seen} 걸 봤어요`, '', '작은 주머니를 건네받고 있었어요'];
  const witnessed = [0, 0, 0, 0, 0];
  const plainFirst = (p: number, q: number) => Number(c.ability?.[p] !== 'citizen') - Number(c.ability?.[q] !== 'citizen');
  // 능력 배정: 시민 가운데 일부가 직업 능력을 받는다. 평범한 시민에게 중요한 목격을 먼저 준다.
  c.ability = {};
  const specials = shuffle(rng, ['police', 'detective', 'doctor', 'lawyer', 'forensic', 'reporter', 'clock'] as AbilityId[]);
  const specialCount = Math.max(1, Math.min(specials.length, Math.round(innocents.length * 0.6)));
  shuffle(rng, innocents).forEach((seat, k) => (c.ability[seat] = k < specialCount ? specials[k] : 'citizen'));
  for (const t of c.thieves) c.ability[t] = 'citizen';
  c.goal = {};
  for (const seat of seats) c.goal[seat] = int(rng, GOALS.length);
  for (const seat of [...innocents].sort((p, q) => plainFirst(p, q) || rng() - 0.5)) {
    const options = c.cells.flatMap(([slot, room], index) =>
      index !== 3 && c.path[seat][slot] !== room && near(c.path[seat][slot], room) && witnessed[index] < 2 ? [index] : []);
    const index = options.length ? pick(rng, options) : -1;
    const role = index === 4 ? c.receiver : index >= 0 ? CELL_ROLE[index] : -1;
    const f = role >= 0 ? traitFact(role, used[role]) ?? traitFact(role, []) : null;
    if (index >= 0 && f) {
      witnessed[index]++;
      const [slot, room] = c.cells[index];
      c.sight[seat] = {
        slot, room: c.path[seat][slot], key: true,
        text: `${time(slot)}에 ${ROOMS[c.path[seat][slot]]}에서 열린 문 너머로 ${ROOMS[room]} 쪽을 봤어요. ${(f.has ? TRAIT_SEEN : TRAIT_NOT)[f.trait]} 사람이 ${seenWhat[index]}. 얼굴은 못 봤어요.`,
        facts: [{ k: 'cell', role, slot, room }, f],
      };
      continue;
    }
    const slots = shuffle(rng, [3, 2, 4, 1]);
    const slot = slots.find((t) => here(t, c.path[seat][t]).some((s) => s !== seat && !c.thieves.includes(s) && c.secretSlot[s] !== t)) ?? slots[0];
    const room = c.path[seat][slot];
    const mates = here(slot, room).filter((s) => s !== seat);
    c.sight[seat] = {
      slot, room, key: false,
      text: mates.length
        ? `${time(slot)}에 ${ROOMS[room]}에는 저와 ${listing(mates.map((s) => label(c, s)))}${mates.length > 1 ? ' 이렇게' : ''} 있었어요. 다른 사람은 없었어요.`
        : `${time(slot)}에 ${ROOMS[room]}에는 저 혼자 있었어요. 다른 사람은 아무도 없었어요.`,
      facts: [{ k: 'roll', slot, room, seen: mates }],
    };
  }

  // 10. 대도 팀의 계획표.
  c.plan = [
    `23:15 ${ROOMS[c.meet]} — 몰래 만나 계획을 맞췄어요.`,
    `23:48 ${ROOMS[P]} — 대도: ${spoken(method.act)}`,
    `23:48 ${ROOMS[D]} — 망잡이: ${spoken(noise.act)}`,
    `23:59 ${ROOMS[S]} — 망잡이: '${signal.name}' 신호를 보냈어요.`,
    `00:00 연회장 — 대도: ${method.replay}`,
    `00:01 ${ROOMS[H]} — 대도가 ${ROLE_NAMES[c.receiver]}에게 비단 주머니를 건넸고, ${HIDES[c.hide][2]}에 숨겼어요.`,
  ];
  return c;
}

const cache = new Map<string, Case>();

/** 진실부터 만든 뒤 증거를 놓는다. 자동 검사를 통과하지 못하면 다음 씨앗으로 다시 만든다. */
export function buildCase(deal: Deal, check: (c: Case) => string[]): Case {
  const key = JSON.stringify([deal.seed, deal.seats, deal.icons, deal.names, deal.prev ?? 0, !!deal.simple]);
  const hit = cache.get(key);
  if (hit) return hit;
  for (let k = 0; k < 400; k++) {
    const made = attempt(deal, (deal.seed + k * 7919) >>> 0);
    if (made && !check(made).length) {
      if (cache.size > 12) cache.delete(cache.keys().next().value!);
      cache.set(key, made);
      return made;
    }
  }
  throw new Error('사건을 만들지 못했습니다.');
}

export { attempt as draftCase };
