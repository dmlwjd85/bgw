import type { TraitId } from '../portrait-traits';
import type { ActionResult, GameState, PublicState } from '../types';
import {
  buildCase, type Case, cellsOf, type Deal, type Fact, guestAt, type Item, type ItemKind, label, type PreviousDeal, roleOf, thiefCount, traitsAt,
} from './case';
import { TRAIT_NOT, TRAIT_SEEN, TRAIT_TRACE } from './cast';
import * as K from './codec';
import { ABILITIES, type AbilityId, GOALS, MISSIONS, MOTIVES, ROLE_NAMES, SABOTAGE, STAGES, TURN_TITLES } from './content';
import { buildEnding, type Ending } from './ending';
import { spoken, w } from './ko';
import { HALL, near, neighbors, PANTRY, ROOM_COUNT, ROOMS, SLOT_COUNT, SLOTS, SPOT_COUNT, SPOT_IDLE, SPOTS } from './mansion';
import { type Entry, RED, table } from './notebook';
import { int, pick, type Rng, seeded } from './rng';
import { verify } from './verify';

/** 기록 한 줄. TV의 말풍선과 폰의 사건 기록에 함께 쓴다. */
export interface Line {
  day: number;
  stage: number;
  kind: string;
  text: string;
  actor?: number;
  to?: number;
  item?: number;
}

/** 모두에게 공개된 증거. */
export interface Shown {
  id: number;
  by: number;
  day: number;
  kind: ItemKind;
  name: string;
  icon: string;
  room: number;
  spot: number;
  look: string;
  deep: string;
  /** 가짜로 밝혀졌다. */
  fake?: boolean;
  /** 감식으로 진짜임이 확인됐다. */
  real?: boolean;
  scene?: number;
  owner?: number;
}

/** 질문 한 번. kind: 0 어디 있었어? 1 누가 봤어? 2 이거 알아? 3 왜 그랬어?·말이 다른데? */
export interface Ask {
  id: number;
  day: number;
  stage: number;
  from: number;
  to: number;
  kind: number;
  slot: number;
  item: number;
  q: string;
  a: string;
  open: boolean;
  at: number;
  /** 제때 대답하지 않아 처음 말이 그대로 적혔다. */
  late?: boolean;
}

export interface Arrest {
  seat: number;
  day: number;
  /** 0 대도 1 망잡이 2 운반책, 시민은 -1 */
  role: number;
}

export interface Diamond {
  id: number;
  n: number;
  count: number;
  /** 0 현장 조사 1 토론 2 지목 3 심문 4 최후의 변론 5 체포 투표 6 결과 */
  stage: number;
  crew: { seat: number; icon: number }[];
  where: Record<string, number>;
  found: Shown[];
  entries: Entry[];
  claims: Record<string, number[]>;
  acts: Record<string, string[]>;
  /** 말을 바꾼 횟수. */
  flips: Record<string, number>;
  lines: Line[];
  asks: Ask[];
  marks: Record<string, number>;
  suspect: number;
  cast: number;
  noms: Record<string, number>;
  tally: number[];
  arrests: Arrest[];
  locked: number;
  dark: number;
  /** 큰 판에서 한 번 더 지목한 턴. */
  again: number;
  /** 지목 때 아무것도 고르지 않고 넘긴 횟수. */
  idle: Record<string, number>;
  rels: { i: number; a: number; b: number; kind: number; text: string }[];
  shared: number[];
  confessed: number[];
  ending?: Ending;
}

export interface Backroom {
  deal: Deal;
  recent: PreviousDeal;
  /** 혼자 하기에서 이 판의 결과를 기록실에 이미 적었는가. */
  recorded?: boolean;
  /** 0 쉬움 1 보통 2 어려움 3 휴머노이드 */
  level: number;
  bag: Record<string, number[]>;
  handled: Record<string, number[]>;
  seen: Record<string, number[]>;
  digs: Record<string, number>;
  asked: Record<string, number>;
  used: Record<string, number>;
  matched: Record<string, number>;
  lied: number[];
  noms: Record<string, number>;
  votes: Record<string, number>;
  pleaded: boolean;
  extra: Item[];
  moved: Record<string, number>;
  exposed: number[];
  sab: { day: number; kinds: number[]; mission: boolean };
  protect: number;
  know: Record<string, Entry[]>;
  notes: Record<string, string[]>;
  bot: Record<string, number>;
  /** 0 공개한 증거 1 도둑을 지목 2 시민을 지목 3 질문 4 시민 석방 5 도둑 체포 6 지목당함 7 찾은 물건 8 방해 공작 9 시민 체포에 찬성 */
  stats: Record<string, number[]>;
  seq: number;
}

export interface HandItem {
  id: number;
  kind: ItemKind;
  name: string;
  icon: string;
  room: number;
  spot: number;
  look: string;
  handle: string;
  deep: string;
  handled: boolean;
  shown: boolean;
  fake: boolean;
}

export interface HandSpot {
  name: string;
  /** 0 아직 안 봄 1 아무것도 없음 2 뭔가 있음 3 여기서 찾음 */
  state: number;
  text: string;
}

export interface FileHand {
  seat: number;
  card: {
    icon: number;
    emoji: string;
    title: string;
    name: string;
    /** 0 대도 1 망잡이 2 운반책, 시민은 -1 */
    role: number;
    roleName: string;
    ability: AbilityId;
    abilityName: string;
    abilityIcon: string;
    abilityUse: string;
    abilityHow: string;
    timeline: { room: number; act: string; say: number; sayAct: string; hide: boolean }[];
    secret: string;
    sight: string;
    proof: string;
    goal: string;
  };
  team?: {
    mates: { seat: number; role: number }[];
    plan: string[];
    motive: string;
    mission: string;
    missionDone: boolean;
    sabotage: { kind: number; ok: boolean; why: string }[];
    forged: string;
    matchLeft: boolean;
    /** 시각마다, 지금 일행과 말을 맞출 수 있는가. */
    matchSlots: boolean[];
    lieLeft: boolean;
  };
  room: number;
  spots: HandSpot[];
  digs: number;
  locked: boolean;
  bag: HandItem[];
  know: Entry[];
  asks: number;
  pending?: { id: number; from: number; q: string; choices: string[] };
  plea: string[];
  nom: number;
  vote: number;
  abilityReady: boolean;
  sawLeft: boolean;
  /** 아직 털어놓지 않은 비밀이 있다. */
  confessLeft: boolean;
  notes: string[];
}

export const key = (i: number) => 's' + i;
export const EXTRA = 100;
export const CERT = 900;
export const HOLD = 16;
const SECONDS = [110, 120, 35, 55, 24, 30, 9];
const ALL_TRAITS = Object.keys(TRAIT_SEEN) as TraitId[];
const STAT_COUNT = 10;

export const active = (p: PublicState, i: number) => !!(p.seats[i]?.joined && p.seats[i]?.alive);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function caseOf(b: Backroom): Case {
  return buildCase(b.deal, verify);
}

export function levelOf(p: PublicState): number {
  const solo = p.config.soloLevel;
  if (solo) return Math.max(0, ['easy', 'normal', 'hard', 'humanoid'].indexOf(solo));
  return p.config.difficulty === 'easy' ? 0 : p.config.difficulty === 'hard' ? 2 : 1;
}

function rngOf(b: Backroom): Rng {
  b.seq++;
  return seeded((b.deal.seed + b.seq * 7919) >>> 0);
}

function say(s: GameState, kind: string, text: string, actor?: number, to?: number, item?: number) {
  const c = s.public.file!;
  const line: Line = {
    day: s.public.day, stage: c.stage, kind, text,
    ...(actor != null ? { actor } : {}), ...(to != null ? { to } : {}), ...(item != null ? { item } : {}),
  };
  c.lines.push(line);
  if (c.lines.length > 160) c.lines.splice(0, c.lines.length - 160);
  return line;
}

function note(b: Backroom, seat: number, text: string) {
  const list = (b.notes[key(seat)] ??= []);
  list.push(text);
  if (list.length > 12) list.shift();
}

function same(a: Entry, b: Entry) {
  return JSON.stringify(a) === JSON.stringify(b);
}
function publish(c: Diamond, rows: Entry[]) {
  for (const row of rows) if (!c.entries.some((e) => same(e, row))) c.entries.push(row);
}
function learn(b: Backroom, seat: number, rows: Entry[]) {
  const list = (b.know[key(seat)] ??= []);
  for (const row of rows) if (!list.some((e) => same(e, row))) list.push(row);
}
function bump(b: Backroom, seat: number, stat: number) {
  const row = (b.stats[key(seat)] ??= Array(STAT_COUNT).fill(0));
  row[stat] = (row[stat] ?? 0) + 1;
}

export function allItems(cs: Case, b: Backroom): Item[] {
  return [...cs.items, ...b.extra];
}
export function itemOf(cs: Case, b: Backroom, id: number): Item | undefined {
  return id >= EXTRA ? b.extra[id - EXTRA] : cs.items[id];
}
export function placeOf(b: Backroom, item: Item): [number, number] {
  const moved = b.moved[key(item.id)];
  return moved != null ? [Math.floor(moved / 10), moved % 10] : [item.room, item.spot];
}
export function maxDigs(cs: Case, seat: number): number {
  return (cs.ability[seat] === 'detective' ? 2 : 1) + (cs.seats.length <= 5 ? 1 : 0);
}
/** 그 사람이 지금 찾을 수 있는 물건인가. 탐정은 다음 턴의 흔적도 미리 찾는다. */
function reachable(cs: Case, seat: number, item: Item, day: number): boolean {
  return item.tier <= day + (cs.ability[seat] === 'detective' ? 1 : 0);
}
/** 이 자리에서 아직 내가 갖지 못했고 공개되지도 않은, 찾을 수 있는 물건들. */
export function freshAt(cs: Case, s: GameState, seat: number, room: number, spot: number): Item[] {
  const c = s.public.file!, b = s.secret.file!;
  const mine = b.bag[key(seat)] ?? [];
  return allItems(cs, b)
    .filter((it) => {
      const [r, sp] = placeOf(b, it);
      return r === room && sp === spot && reachable(cs, seat, it, s.public.day) && !mine.includes(it.id) && !c.found.some((f) => f.id === it.id);
    })
    .sort((p, q) => p.tier - q.tier || p.id - q.id);
}

export function nameOf(s: GameState, seat: number): string {
  return label(caseOf(s.secret.file!), seat);
}

export function publicTable(c: Diamond, name: (seat: number) => string, extra: readonly Entry[] = []) {
  return table(c.crew.map((g) => g.seat), c.claims, extra.length ? [...c.entries, ...extra] : c.entries, name);
}

function seconds(p: PublicState, n: number): number {
  let v = SECONDS[n];
  const solo = p.config.soloLevel;
  if (!solo) {
    if (n === 1) v = Math.max(v, Math.min(300, p.config.daySeconds || 0));
    if (n === 2 || n === 5) v = Math.max(v, Math.min(120, p.config.voteSeconds || 0));
  } else if (solo === 'easy') v *= n === 6 ? 1.4 : 2;
  else if (solo === 'normal') v *= n === 6 ? 1.2 : 1.35;
  if (p.day === 1 && n === 0) v += 30;
  // 혼자 하기에서 내가 체포되면 남은 판은 빠르게 흘러간다.
  if (solo && !active(p, 0)) v = Math.min(v, n === 0 ? 14 : 8);
  return Math.round(v);
}

function setStage(s: GameState, n: number, now: number) {
  const p = s.public, c = p.file!, b = s.secret.file!;
  c.stage = n;
  c.cast = 0;
  p.nextReady = p.seats.map(() => false);
  p.phase = 'day';
  p.caption = STAGES[n];
  p.subcaption = `${p.day}턴 · ${TURN_TITLES[Math.min(3, p.day - 1)]}`;
  p.phaseAt = now;
  p.phaseDurationMs = seconds(p, n) * 1000;
  p.phaseEndsAt = now + p.phaseDurationMs;
  b.asked = {};
  for (const g of c.crew) b.bot[key(g.seat)] = now + 1400 + ((g.seat * 613 + p.day * 271 + n * 97) % 2600);
}

function openTurn(s: GameState, day: number, now: number) {
  const p = s.public, c = p.file!, b = s.secret.file!;
  p.day = day;
  b.digs = {};
  b.seen = {};
  b.noms = {};
  b.votes = {};
  b.pleaded = false;
  b.protect = -1;
  c.suspect = -1;
  c.noms = {};
  c.tally = [];
  c.locked = -1;
  c.dark = 0;
  for (const g of c.crew) if (active(p, g.seat)) c.where[key(g.seat)] = HALL;
  setStage(s, 0, now);
  say(s, 'turn', `${day}턴 · ${TURN_TITLES[day - 1]}`);
}

export function dealDiamond(s: GameState, seats: number[], rng: () => number, now: number, prev?: PreviousDeal) {
  const p = s.public;
  const level = levelOf(p);
  const sorted = [...seats].sort((a, b) => a - b);
  const deal: Deal = {
    seed: Math.floor(rng() * 0x7fffffff),
    seats: sorted,
    icons: p.seats.map((seat) => seat?.icon ?? 0),
    names: p.seats.map((seat) => seat?.name ?? ''),
    ...(prev && Array.isArray(prev.thieves) ? { prev: { thieves: [...prev.thieves], scenario: prev.scenario, cards: { ...prev.cards } } } : {}),
    ...(level === 0 ? { simple: true } : {}),
  };
  let cs: Case;
  try {
    cs = buildCase(deal, verify);
  } catch {
    // 지난 판 조건까지 맞추기 어려우면 그 조건만 풀고 다시 만든다.
    delete deal.prev;
    deal.seed = (deal.seed + 104729) >>> 0;
    cs = buildCase(deal, verify);
  }
  const c: Diamond = {
    id: (now % 100000) * 10 + int(rng, 10),
    n: sorted.length,
    count: thiefCount(sorted.length),
    stage: 0,
    crew: sorted.map((seat) => ({ seat, icon: deal.icons[seat] })),
    where: {}, found: [], entries: [], claims: {}, acts: {}, flips: {}, lines: [], asks: [], marks: {},
    suspect: -1, cast: 0, noms: {}, tally: [], arrests: [], locked: -1, dark: 0, again: 0, idle: {},
    rels: cs.rels.flatMap((r, i) => (r.hidden ? [] : [{ i, a: r.a, b: r.b, kind: r.kind, text: r.text }])),
    shared: [], confessed: [],
  };
  const b: Backroom = {
    deal,
    recent: { thieves: [...cs.thieves], scenario: cs.method, cards: Object.fromEntries(cs.thieves.map((t) => [key(t), String(deal.icons[t])])) },
    level,
    bag: {}, handled: {}, seen: {}, digs: {}, asked: {}, used: {}, matched: {}, lied: [], noms: {}, votes: {}, pleaded: false,
    extra: [], moved: {}, exposed: [], sab: { day: 0, kinds: [], mission: false }, protect: -1, know: {}, notes: {}, bot: {}, stats: {}, seq: 0,
  };
  for (const seat of sorted) {
    const k = key(seat);
    c.claims[k] = [...cs.cover[seat]];
    c.acts[k] = [...cs.coverActs[seat]];
    b.bag[k] = [];
    b.handled[k] = [];
    b.know[k] = (cs.sight[seat]?.facts ?? []).map((f) => ({ f, by: seat }));
    b.notes[k] = [];
    b.stats[k] = Array(STAT_COUNT).fill(0);
    s.secret.roles[seat] = roleOf(cs, seat) >= 0 ? 'mafia' : 'citizen';
  }
  p.file = c;
  s.secret.file = b;
  delete p.incident;
  p.winner = null;
  p.revealedRoles = null;
  p.winReason = '';
  openTurn(s, 1, now);
}

// ───────────────────────── 손패 ─────────────────────────

function hintText(room: number, spot: number): string {
  const name = SPOTS[room][spot];
  return [
    `${name}에서 뭔가 눈에 띄어요.`, `${w(name, '이/가')} 조금 이상해요.`, `${name} 쪽에 누가 다녀간 흔적이 있어요.`,
    `${w(name, '을/를')} 자세히 보고 싶어져요.`,
  ][(room + spot) % 4];
}

export interface Option {
  text: string;
  act: 'keep' | 'confess' | 'flip' | 'roll' | 'alone' | 'mate' | 'own' | 'deny' | 'insist' | 'plain' | 'saw' | 'accuse';
}

function mateOf(cs: Case, p: PublicState, seat: number): number {
  return cs.thieves.find((t) => t !== seat && active(p, t)) ?? -1;
}

/** 말을 맞추려면, 내가 말한 방이 일행이 앞뒤 시각에 말한 방과 걸어서 이어져야 한다. */
function matchFits(c: Diamond, seat: number, mate: number, slot: number): boolean {
  const room = c.claims[key(seat)][slot], other = c.claims[key(mate)];
  return !((slot >= 3 && !near(other[slot - 1], room)) || (slot >= 2 && slot < 4 && !near(room, other[slot + 1])));
}

/** 질문을 받은 사람이 고를 수 있는 대답. */
export function answerOptions(s: GameState, cs: Case, ask: Ask): Option[] {
  const c = s.public.file!, b = s.secret.file!;
  const me = ask.to;
  const thief = roleOf(cs, me) >= 0;
  const slot = ask.slot;
  const claim = c.claims[key(me)]?.[slot] ?? -1;
  const lying = slot >= 0 && cs.path[me][slot] !== claim;
  if (ask.kind === 0) {
    const out: Option[] = [{ text: `${ROOMS[claim]}에 있었다고 말하기`, act: 'keep' }];
    if (lying) out.push(thief ? { text: '말을 바꾸기', act: 'flip' } : { text: '사실대로 털어놓기', act: 'confess' });
    return out;
  }
  if (ask.kind === 1) {
    if (!lying) return [{ text: '같이 있던 사람을 사실대로 말하기', act: 'roll' }];
    const out: Option[] = [{ text: '혼자 있었다고 말하기', act: 'alone' }];
    if (!thief) out.push({ text: '사실대로 털어놓기', act: 'confess' });
    else if (mateOf(cs, s.public, me) >= 0) out.push({ text: '일행과 같이 있었다고 말하기', act: 'mate' });
    return out;
  }
  if (ask.kind === 2) {
    const item = itemOf(cs, b, ask.item);
    if (item?.owner === me && item.kind === 'secret')
      return [{ text: '내 것이라고 털어놓기', act: 'confess' }, { text: '모르는 물건이라고 하기', act: 'deny' }];
    if (item?.owner === me && item.kind === 'sabotage' && item.fake && roleOf(cs, me) < 0)
      return [{ text: '내 물건이 아니라고 하기', act: 'deny' }];
    if (item?.owner === me) return [{ text: '내 것이 맞다고 하기', act: 'own' }, { text: '모르는 일이라고 하기', act: 'deny' }];
    return [{ text: '처음 보는 물건이라고 하기', act: 'deny' }];
  }
  if (!lying) return [{ text: '내 말이 맞다고 하기', act: 'insist' }];
  return thief
    ? [{ text: '내 말이 맞다고 하기', act: 'insist' }, { text: '말을 바꾸기', act: 'flip' }]
    : [{ text: '사실대로 털어놓기', act: 'confess' }, { text: '내 말이 맞다고 하기', act: 'insist' }];
}

/** 숨긴 비밀을 아직 털어놓지 않은 시민인가. 털어놓으면 그 칸의 거짓말이 풀린다. */
export function canConfess(s: GameState, cs: Case, seat: number): boolean {
  const c = s.public.file!;
  const slot = cs.secretSlot[seat];
  return roleOf(cs, seat) < 0 && slot >= 0 && !c.confessed.includes(seat) && c.claims[key(seat)]?.[slot] !== cs.path[seat][slot];
}

/** 최후의 변론에서 고를 수 있는 말. */
export function pleaOptions(s: GameState, cs: Case, seat: number): Option[] {
  const c = s.public.file!;
  const out: Option[] = [{ text: '저는 결백해요. 제 말을 믿어 주세요.', act: 'plain' }];
  if (roleOf(cs, seat) < 0) {
    if (canConfess(s, cs, seat))
      out.push({ text: '숨긴 비밀을 털어놓을게요.', act: 'confess' });
    if (!c.shared.includes(seat)) out.push({ text: '제가 본 것을 말할게요.', act: 'saw' });
  } else out.push({ text: '저보다 더 수상한 사람이 있어요.', act: 'accuse' });
  return out;
}

export function sabotageState(s: GameState, kind: number): { ok: boolean; why: string } {
  const b = s.secret.file!, c = s.public.file!;
  if (b.sab.kinds.includes(kind)) return { ok: false, why: '이미 쓴 작전이에요.' };
  if (c.stage !== 0) return { ok: false, why: '현장 조사 때만 쓸 수 있어요.' };
  if (b.sab.day === s.public.day) return { ok: false, why: '이번 턴의 작전은 이미 썼어요.' };
  if (kind === 3 && !b.sab.mission) return { ok: false, why: '비밀 미션을 이뤄야 쓸 수 있어요.' };
  return { ok: true, why: '' };
}

function abilityOpen(cs: Case, s: GameState, seat: number): boolean {
  const c = s.public.file!, b = s.secret.file!;
  const id = cs.ability[seat];
  if (id === 'citizen' || id === 'detective' || !active(s.public, seat) || b.used[key(seat)] === s.public.day) return false;
  if (id === 'police') return c.stage === 3 && c.suspect >= 0 && c.suspect !== seat;
  if (id === 'lawyer') return c.stage === 1 || c.stage === 3 || c.stage === 4;
  return c.stage === 0 || c.stage === 1;
}

export function handFor(s: GameState, seat: number): FileHand | undefined {
  const p = s.public, c = p.file, b = s.secret.file;
  if (!c || !b || !c.crew.some((g) => g.seat === seat)) return undefined;
  const cs = caseOf(b);
  const k = key(seat);
  const g = guestAt(cs, seat);
  const role = roleOf(cs, seat);
  const ability = ABILITIES.find((a) => a.id === cs.ability[seat]) ?? ABILITIES[0];
  const secretItem = cs.items.find((it) => it.kind === 'secret' && it.owner === seat);
  const room = c.where[k] ?? HALL;
  const bag = b.bag[k] ?? [];
  const handled = b.handled[k] ?? [];
  const know = b.know[k] ?? [];
  const seen = b.seen[k] ?? [];
  const ended = p.phase === 'ended';
  const alive = active(p, seat);
  const spots: HandSpot[] = range(SPOT_COUNT).map((spot) => {
    const name = SPOTS[room][spot];
    if (!seen.includes(room * 10 + spot)) return { name, state: 0, text: '' };
    if (freshAt(cs, s, seat, room, spot).length) return { name, state: 2, text: hintText(room, spot) };
    const got = allItems(cs, b).some((it) => {
      const [r, sp] = placeOf(b, it);
      return r === room && sp === spot && (bag.includes(it.id) || c.found.some((f) => f.id === it.id));
    });
    return { name, state: got ? 3 : 1, text: got ? '여기 있던 것은 이미 찾았어요.' : SPOT_IDLE[room][spot] };
  });
  const pendingAsk = alive && !ended ? c.asks.find((a) => a.open && a.to === seat) : undefined;
  const mates = role >= 0 ? cs.thieves.map((t, r) => ({ seat: t, role: r })).filter((m) => m.seat !== seat) : [];
  const forged = cs.forged >= 0 ? cs.items[cs.forged] : undefined;
  return {
    seat,
    card: {
      icon: cs.deal.icons[seat], emoji: g.emoji, title: g.title, name: label(cs, seat),
      role, roleName: role >= 0 ? ROLE_NAMES[role] : '시민',
      ability: ability.id, abilityName: ability.name, abilityIcon: ability.icon, abilityUse: ability.use, abilityHow: ability.how,
      timeline: range(SLOT_COUNT).map((slot) => ({
        room: cs.path[seat][slot], act: cs.acts[seat][slot], say: c.claims[k]?.[slot] ?? cs.cover[seat][slot],
        sayAct: c.acts[k]?.[slot] ?? cs.coverActs[seat][slot],
        hide: cs.path[seat][slot] !== (c.claims[k]?.[slot] ?? cs.cover[seat][slot]),
      })),
      secret: role >= 0 ? MOTIVES[cs.motives[role]].heart : g.secret.line,
      sight: cs.sight[seat]?.text ?? '',
      proof: secretItem
        ? `${ROOMS[placeOf(b, secretItem)[0]]}의 ${SPOTS[placeOf(b, secretItem)[0]][placeOf(b, secretItem)[1]]}에 있는 ${secretItem.name}`
        : '',
      goal: role >= 0 ? '끝까지 붙잡히지 않기' : GOALS[cs.goal[seat]],
    },
    ...(role >= 0
      ? {
          team: {
            mates, plan: cs.plan, motive: MOTIVES[cs.motives[role]].name, mission: MISSIONS[cs.mission], missionDone: b.sab.mission,
            sabotage: SABOTAGE.map((_, kind) => ({ kind, ...sabotageState(s, kind) })),
            forged: forged ? `${ROOMS[placeOf(b, forged)[0]]}의 ${forged.name}` : '',
            matchLeft: b.matched[k] !== p.day && mateOf(cs, p, seat) >= 0,
            matchSlots: range(SLOT_COUNT).map((slot) => mateOf(cs, p, seat) >= 0 && matchFits(c, seat, mateOf(cs, p, seat), slot)),
            lieLeft: !b.lied.includes(seat),
          },
        }
      : {}),
    room,
    spots,
    digs: Math.max(0, maxDigs(cs, seat) - (b.digs[k] ?? 0)),
    locked: c.locked === room,
    bag: bag.flatMap((id) => {
      const it = itemOf(cs, b, id);
      if (!it) return [];
      const [r, sp] = placeOf(b, it);
      const opened = handled.includes(id);
      return [{
        id, kind: it.kind, name: it.name, icon: it.icon, room: r, spot: sp, look: it.look, handle: it.handle,
        deep: opened ? it.deep : '', handled: opened, shown: c.found.some((f) => f.id === id),
        fake: know.some((e) => e.f.k === 'void' && e.f.item === id),
      }];
    }),
    know,
    asks: Math.max(0, askLimit(c.stage) - (b.asked[k] ?? 0)),
    ...(pendingAsk
      ? { pending: { id: pendingAsk.id, from: pendingAsk.from, q: pendingAsk.q, choices: answerOptions(s, cs, pendingAsk).map((o) => o.text) } }
      : {}),
    plea: c.stage === 4 && c.suspect === seat && !b.pleaded && !ended ? pleaOptions(s, cs, seat).map((o) => o.text) : [],
    nom: b.noms[k] ?? -1,
    vote: b.votes[k] ?? -1,
    abilityReady: !ended && abilityOpen(cs, s, seat),
    sawLeft: role >= 0 ? false : !c.shared.includes(seat),
    confessLeft: !ended && alive && canConfess(s, cs, seat),
    notes: b.notes[k] ?? [],
  };
}

function askLimit(stage: number): number {
  return stage === 1 ? 2 : stage === 3 ? 1 : 0;
}

// ───────────────────────── 동작 ─────────────────────────

function showItem(s: GameState, cs: Case, seat: number, item: Item, kind = 'show') {
  const p = s.public, c = p.file!, b = s.secret.file!;
  if (c.found.some((f) => f.id === item.id)) return;
  const [room, spot] = placeOf(b, item);
  const k = key(seat);
  if (!(b.handled[k] ??= []).includes(item.id)) b.handled[k].push(item.id);
  const knownFake = b.exposed.includes(item.id) || (b.know[k] ?? []).some((e) => e.f.k === 'void' && e.f.item === item.id);
  const shown: Shown = {
    id: item.id, by: seat, day: p.day, kind: item.kind, name: item.name, icon: item.icon, room, spot, look: item.look, deep: item.deep,
    ...(knownFake ? { fake: true } : {}), ...(item.scene != null ? { scene: item.scene } : {}), ...(item.owner != null ? { owner: item.owner } : {}),
  };
  c.found.push(shown);
  publish(c, item.facts.map((f) => ({ f, item: item.id })));
  if (knownFake) publish(c, [{ f: { k: 'void', item: item.id }, item: CERT }]);
  for (const f of item.facts) {
    if (f.k !== 'link') continue;
    const r = cs.rels[f.rel];
    if (r && !c.rels.some((x) => x.i === f.rel)) c.rels.push({ i: f.rel, a: r.a, b: r.b, kind: r.kind, text: r.text });
  }
  bump(b, seat, 0);
  const who = label(cs, seat);
  say(s, kind,
    item.kind === 'gem'
      ? `${who} 님이 ${ROOMS[room]}에서 「월광의 눈물」을 찾았어요! 숨긴 사람의 흔적이 남아 있어요.`
      : `${who} 님이 ${ROOMS[room]}에서 찾은 ${w(item.name, '을/를')} 공개했어요.` + (knownFake ? ' 하지만 꾸며 낸 가짜예요.' : ''),
    seat, undefined, item.id);
}

function expose(s: GameState, _cs: Case, item: Item, by: number, how: string) {
  const c = s.public.file!, b = s.secret.file!;
  if (!b.exposed.includes(item.id)) b.exposed.push(item.id);
  const shown = c.found.find((f) => f.id === item.id);
  if (shown) {
    shown.fake = true;
    publish(c, [{ f: { k: 'void', item: item.id }, item: CERT }]);
    say(s, 'void', `${how} ${w(item.name, '은/는')} 누군가 꾸며 낸 가짜예요!`, by, undefined, item.id);
  } else {
    learn(b, by, [{ f: { k: 'void', item: item.id }, item: CERT }]);
    note(b, by, `${w(item.name, '은/는')} 꾸며 낸 가짜였어요. 공개하면 모두가 알게 돼요.`);
  }
}

function confess(s: GameState, cs: Case, seat: number): string {
  const c = s.public.file!, b = s.secret.file!;
  const slot = cs.secretSlot[seat];
  const g = guestAt(cs, seat);
  if (slot < 0) return '';
  const k = key(seat);
  c.claims[k][slot] = cs.path[seat][slot];
  c.acts[k][slot] = cs.acts[seat][slot];
  if (!c.confessed.includes(seat)) c.confessed.push(seat);
  publish(c, [{ f: { k: 'at', who: seat, slot, room: cs.path[seat][slot] }, by: seat }]);
  const item = cs.items.find((it) => it.kind === 'secret' && it.owner === seat);
  const where = item && !c.found.some((f) => f.id === item.id)
    ? ` ${ROOMS[placeOf(b, item)[0]]}의 ${SPOTS[placeOf(b, item)[0]][placeOf(b, item)[1]]}을 조사하면 증거가 나올 거예요.`
    : '';
  return `사실은 ${SLOTS[slot]}에 ${ROOMS[cs.path[seat][slot]]}에 있었어요. ${g.secret.line}${where}`;
}

function shareSight(s: GameState, cs: Case, seat: number): string {
  const c = s.public.file!;
  const sight = cs.sight[seat];
  if (!sight || c.shared.includes(seat)) return '';
  c.shared.push(seat);
  publish(c, sight.facts.map((f) => ({ f, by: seat })));
  return sight.text;
}

/** 도둑이 말을 바꿀 때 댈 만한 방. */
function flipRoom(cs: Case, c: Diamond, seat: number, slot: number, rng: Rng): number {
  const claim = c.claims[key(seat)];
  const options = range(ROOM_COUNT).filter((r) =>
    r !== claim[slot] && r !== cs.path[seat][slot] && !cs.cells.some(([t, room]) => t === slot && room === r) &&
    !((slot === 2 || slot === 3) && r === HALL) &&
    (slot < 3 || near(claim[slot - 1], r)) && (slot < 2 || slot >= 4 || near(r, claim[slot + 1])));
  return options.length ? pick(rng, options) : -1;
}

function rollOf(cs: Case, seat: number, slot: number): number[] {
  const room = cs.path[seat][slot];
  return cs.seats.filter((x) => x !== seat && cs.path[x][slot] === room);
}

function applyAnswer(s: GameState, cs: Case, ask: Ask, option: Option) {
  const c = s.public.file!, b = s.secret.file!;
  const me = ask.to, k = key(me), slot = ask.slot;
  const time = slot >= 0 ? SLOTS[slot] : '';
  const claim = slot >= 0 ? c.claims[k][slot] : -1;
  let text = '';
  switch (option.act) {
    case 'confess':
      text = confess(s, cs, me) || '숨긴 것은 없어요.';
      break;
    case 'flip': {
      const room = flipRoom(cs, c, me, slot, rngOf(b));
      if (room < 0) {
        text = `저는 정말 ${time}에 ${ROOMS[claim]}에 있었어요.`;
        break;
      }
      c.claims[k][slot] = room;
      c.acts[k][slot] = '잠깐 들름';
      c.flips[k] = (c.flips[k] ?? 0) + 1;
      text = `다시 생각해 보니 ${time}에는 ${ROOMS[room]}에 있었어요. 아까는 헷갈렸어요.`;
      break;
    }
    case 'roll': {
      const seen = rollOf(cs, me, slot);
      publish(c, [{ f: { k: 'roll', slot, room: claim, seen }, by: me }]);
      text = seen.length
        ? `${time}에 ${ROOMS[claim]}에는 저와 ${seen.map((x) => label(cs, x)).join(', ')} 님이 있었어요.`
        : `${time}에 ${ROOMS[claim]}에는 저 혼자 있었어요.`;
      break;
    }
    case 'alone':
      publish(c, [{ f: { k: 'roll', slot, room: claim, seen: [] }, by: me }]);
      text = `${time}에 ${ROOMS[claim]}에는 저 혼자 있었어요.`;
      break;
    case 'mate': {
      const mate = mateOf(cs, s.public, me);
      publish(c, [{ f: { k: 'roll', slot, room: claim, seen: mate >= 0 ? [mate] : [] }, by: me }]);
      text = mate >= 0 ? `${time}에 ${ROOMS[claim]}에서 ${label(cs, mate)} 님과 같이 있었어요.` : `${time}에 ${ROOMS[claim]}에는 저 혼자 있었어요.`;
      break;
    }
    case 'own': {
      const item = itemOf(cs, b, ask.item);
      text = item?.kind === 'motive' ? '제 사정이 맞아요. 하지만 다이아몬드는 훔치지 않았어요.' : '네, 제 것이 맞아요. 그때 거기 있었어요.';
      break;
    }
    case 'deny': {
      const item = itemOf(cs, b, ask.item);
      text = item?.owner === me && item.kind === 'sabotage' ? '제 물건이 아니에요. 누가 일부러 놓아둔 거예요!' : '처음 보는 물건이에요. 저는 모르는 일이에요.';
      break;
    }
    case 'insist':
      text = `저는 정말 ${time}에 ${ROOMS[claim]}에 있었어요. ${spoken(c.acts[k][slot])}`;
      break;
    default:
      text = `${time}에는 ${ROOMS[claim]}에 있었어요. ${spoken(c.acts[k][slot])}`;
  }
  ask.a = text;
  ask.open = false;
  say(s, 'answer', text, me, ask.from);
}

/** 대답할 시간이 지났을 때의 대답. 가장 무난한 첫 번째를 고른다. */
function closeAsks(s: GameState, cs: Case, only?: (a: Ask) => boolean) {
  const c = s.public.file!;
  for (const ask of c.asks)
    if (ask.open && (!only || only(ask))) {
      if (only) ask.late = true;
      applyAnswer(s, cs, ask, answerOptions(s, cs, ask)[0]);
    }
}

function freshTrait(cs: Case, b: Backroom, role: number): Extract<Fact, { k: 'trait' }> | null {
  const thief = cs.thieves[role];
  const mine = traitsAt(cs, thief);
  const used = new Set(allItems(cs, b).flatMap((it) => it.facts).flatMap((f) => (f.k === 'trait' && f.role === role ? [f.trait] : [])));
  const others = cs.seats.filter((x) => x !== thief);
  const options = ALL_TRAITS.flatMap((trait) => {
    if (used.has(trait)) return [];
    const has = mine.includes(trait);
    const cut = others.filter((o) => traitsAt(cs, o).includes(trait) !== has).length;
    return cut ? [{ trait, has, cut }] : [];
  }).sort((p, q) => p.cut - q.cut);
  return options.length ? { k: 'trait', role, trait: options[0].trait, has: options[0].has } : null;
}

function addExtra(b: Backroom, room: number, spot: number, tier: number, name: string, icon: string, look: string, handle: string, deep: string, facts: Fact[], more: Partial<Item> = {}): Item {
  const item: Item = { id: EXTRA + b.extra.length, room, spot, tier, kind: 'sabotage', name, icon, look, handle, deep, facts, ...more };
  b.extra.push(item);
  return item;
}

/** 방해 공작은 반드시 흔적을 남긴다. 흔적에는 그 일을 한 사람의 특징이 하나 담긴다. */
function leaveTrace(s: GameState, cs: Case, seat: number, room: number, kind: number, rng: Rng) {
  const b = s.secret.file!;
  const role = roleOf(cs, seat);
  const f = freshTrait(cs, b, role);
  const who = role === 0 ? '대도' : '공범';
  const what = SABOTAGE[kind].name;
  const spot = int(rng, SPOT_COUNT);
  if (!f) {
    addExtra(b, room, spot, s.public.day + 1, '급한 발자국', '👣', '바닥에 급하게 찍힌 발자국이 있어요.', '가까이 살피기',
      `누군가 '${what}' 작전을 쓰고 급히 떠났어요. 범인 일당의 짓이에요.`, []);
    return;
  }
  if (f.has) {
    const [name, icon, text] = TRAIT_TRACE[f.trait];
    addExtra(b, room, spot, s.public.day + 1, name, icon, `바닥에 ${w(name, '이/가')} 떨어져 있어요.`, '가까이 살피기',
      `'${what}' 작전을 쓴 ${who}의 흔적이에요. ` + text.replace('범인', who), [f]);
  } else
    addExtra(b, room, spot, s.public.day + 1, '촛농 자국', '🕯', '바닥에 촛농이 떨어져 있어요.', '가까이 살피기',
      `'${what}' 작전을 쓴 ${who}의 그림자가 촛농 위에 남았어요. ${TRAIT_NOT[f.trait]} 사람이에요.`, [f]);
}

function sabotage(s: GameState, cs: Case, seat: number, kind: number, x: number, now: number): string | undefined {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const role = roleOf(cs, seat);
  if (role < 0) return '대도 팀만 쓸 수 있어요.';
  const state = sabotageState(s, kind);
  if (!state.ok) return state.why;
  const rng = rngOf(b);
  const k = key(seat);
  if (kind === 0) {
    const slot = role === 0 ? 1 : role === 1 ? 2 : 4;
    const room = c.claims[k][slot];
    addExtra(b, room, int(rng, SPOT_COUNT), p.day, '급히 쓴 메모', '📄', '구겨진 메모가 끼워져 있어요.', '펴서 읽기',
      `"${SLOTS[slot]}, ${ROOMS[room]}에서 ${label(cs, seat)} 님을 봄." 글씨가 아직 덜 말랐어요.`,
      [{ k: 'at', who: seat, slot, room }], { fake: true, owner: seat });
    leaveTrace(s, cs, seat, room, kind, rng);
    b.sab.mission ||= cs.mission === 1;
    note(b, seat, `${ROOMS[room]}에 가짜 메모를 숨겼어요. 누군가 찾아 공개하면 알리바이가 초록색이 돼요.`);
  } else if (kind === 1) {
    if (!(x >= 0 && x < ROOM_COUNT)) return '잠글 방을 골라 주세요.';
    c.locked = x;
    leaveTrace(s, cs, seat, pick(rng, neighbors(x)), kind, rng);
    say(s, 'lock', `누군가 ${ROOMS[x]} 문을 잠가 버렸어요! 이번 조사에서는 ${ROOMS[x]}에서 정밀 조사를 할 수 없어요.`);
  } else if (kind === 2) {
    if (!active(p, x) || roleOf(cs, x) >= 0 || !c.crew.some((g) => g.seat === x)) return '누명을 씌울 사람을 골라 주세요.';
    const g = guestAt(cs, x);
    const item = addExtra(b, HALL, int(rng, SPOT_COUNT), p.day, `${g.title}의 장갑 한 짝`, '🧤', '전시함 가까이에 장갑 한 짝이 떨어져 있어요.', '안쪽 살피기',
      `장갑 안쪽에 ${label(cs, x)} 님의 이름표가 있어요. 자정에 전시함 가까이에 있었던 걸까요?`,
      [{ k: 'lie', who: x, slot: 3 }], { fake: true, owner: x });
    if (b.protect === x) b.exposed.push(item.id);
    leaveTrace(s, cs, seat, pick(rng, neighbors(HALL)), kind, rng);
    b.sab.mission ||= cs.mission === 1;
    note(b, seat, `연회장에 ${label(cs, x)} 님의 것처럼 꾸민 장갑을 두었어요.`);
  } else if (kind === 3) {
    const held = new Set(Object.values(b.bag).flat());
    const danger = cs.items
      .filter((it) => !it.fake && !held.has(it.id) && !c.found.some((f) => f.id === it.id) &&
        it.facts.some((f) => f.k === 'cell' || f.k === 'trait' || f.k === 'void'))
      .sort((p1, q1) => p1.tier - q1.tier)[0];
    c.dark = now + 9000;
    if (danger) {
      const room = pick(rng, range(ROOM_COUNT).filter((r) => r !== placeOf(b, danger)[0] && r !== c.locked));
      b.moved[key(danger.id)] = room * 10 + int(rng, SPOT_COUNT);
      b.seen = {};
      note(b, seat, `어둠 속에서 ${w(danger.name, '을/를')} ${ROOMS[room]}으로 옮겼어요.`);
    }
    leaveTrace(s, cs, seat, PANTRY, kind, rng);
    say(s, 'dark', '갑자기 불이 꺼졌어요! 어둠 속에서 누군가 무언가를 옮겼어요.');
  } else return '없는 작전이에요.';
  b.sab.day = p.day;
  b.sab.kinds.push(kind);
  bump(b, seat, 8);
  return undefined;
}

function useAbility(s: GameState, cs: Case, seat: number, arg: number): string | undefined {
  const p = s.public, c = p.file!, b = s.secret.file!;
  if (!abilityOpen(cs, s, seat)) return '지금은 능력을 쓸 수 없어요.';
  const id = cs.ability[seat];
  const me = label(cs, seat);
  if (id === 'doctor') {
    if (!active(p, arg) || !c.crew.some((g) => g.seat === arg)) return '지킬 사람을 골라 주세요.';
    b.protect = arg;
    // 이미 놓인 누명도 이번 턴에 지킨 사람의 것이면 들통난다.
    for (const it of b.extra) if (it.fake && it.owner === arg && it.facts.some((f) => f.k === 'lie') && !b.exposed.includes(it.id)) {
      if (c.found.some((f) => f.id === it.id)) expose(s, cs, it, seat, `의사 ${me} 님이 지켜본 덕분에 밝혀졌어요.`);
      else b.exposed.push(it.id);
    }
    note(b, seat, `이번 턴에는 ${label(cs, arg)} 님을 지켜요. 이 사람을 노린 누명과 가짜 목격담은 들통나요.`);
  } else if (id === 'lawyer') {
    const who = Math.floor(arg / 5), slot = arg % 5;
    if (!c.crew.some((g) => g.seat === who) || who === seat) return '다시 확인할 사람과 시각을 골라 주세요.';
    const claim = c.claims[key(who)][slot];
    const ok = cs.path[who][slot] === claim;
    publish(c, [ok ? { f: { k: 'at', who, slot, room: claim }, item: CERT } : { f: { k: 'lie', who, slot }, item: CERT }]);
    say(s, 'ability', `변호사 ${me} 님의 재검증: ${label(cs, who)} 님의 ${SLOTS[slot]} 진술은 ${ok ? '사실이에요.' : '사실이 아니에요.'}`, seat, who);
  } else if (id === 'forensic') {
    const item = itemOf(cs, b, arg);
    if (!item || !(c.found.some((f) => f.id === arg) || (b.bag[key(seat)] ?? []).includes(arg))) return '감식할 증거를 골라 주세요.';
    if (item.fake) expose(s, cs, item, seat, `감식 전문가 ${me} 님이 확인했어요.`);
    else {
      const shown = c.found.find((f) => f.id === arg);
      if (shown) {
        shown.real = true;
        say(s, 'ability', `감식 전문가 ${me} 님이 확인했어요. ${w(item.name, '은/는')} 진짜예요.`, seat, undefined, arg);
      } else note(b, seat, `${w(item.name, '은/는')} 진짜예요.`);
    }
  } else if (id === 'reporter') {
    if (!c.crew.some((g) => g.seat === arg)) return '취재할 사람을 골라 주세요.';
    const index = cs.rels.findIndex((r, i) => r.hidden && (r.a === arg || r.b === arg) && !c.rels.some((x) => x.i === i));
    if (index < 0) say(s, 'ability', `기자 ${me} 님이 ${label(cs, arg)} 님을 취재했지만 숨은 관계는 나오지 않았어요.`, seat, arg);
    else {
      const r = cs.rels[index];
      c.rels.push({ i: index, a: r.a, b: r.b, kind: r.kind, text: r.text });
      publish(c, [{ f: { k: 'link', rel: index }, item: CERT }]);
      say(s, 'ability', `기자 ${me} 님의 취재: ${r.text}`, seat, arg);
    }
  } else if (id === 'clock') {
    if (!(arg >= 0 && arg < SLOT_COUNT)) return '확인할 시각을 골라 주세요.';
    const lies = c.crew.filter((g) => c.claims[key(g.seat)][arg] !== cs.path[g.seat][arg]).length;
    say(s, 'ability', `시계공 ${me} 님이 시간 기록을 맞춰 봤어요. ${SLOTS[arg]}의 진술 가운데 ${lies}개가 사실과 달라요.`, seat);
  } else if (id === 'police') {
    const who = c.suspect;
    const role = roleOf(cs, who);
    if (role < 0) {
      const item = cs.items.find((it) => it.kind === 'secret' && it.owner === who);
      if (item && !c.found.some((f) => f.id === item.id)) {
        showItem(s, cs, seat, item, 'ability');
        say(s, 'ability', `경찰 ${me} 님이 ${label(cs, who)} 님의 소지품을 조사했어요. 다이아몬드와 이어진 물건은 없었어요.`, seat, who);
      } else say(s, 'ability', `경찰 ${me} 님이 ${label(cs, who)} 님의 소지품을 조사했지만 수상한 물건은 없었어요.`, seat, who);
    } else {
      const slot = role === 0 ? 1 : role === 1 ? 2 : 4;
      const room = c.claims[key(who)][slot];
      const things = [['검은 실장갑', '🧤'], ['작은 줄칼', '🪛'], ['비단 주머니 조각', '🧵']] as const;
      const item = addExtra(b, HALL, 0, p.day, `${guestAt(cs, who).title}의 주머니 속 ${things[role][0]}`, things[role][1], '주머니 안쪽에 숨겨져 있었어요.', '',
        `${label(cs, who)} 님의 주머니에서 ${w(things[role][0], '이/가')} 나왔어요. ${SLOTS[slot]}에 ${ROOMS[room]}에 있었다는 말은 사실이 아니에요.`,
        [{ k: 'lie', who, slot }], { kind: 'belonging', owner: who });
      showItem(s, cs, seat, item, 'ability');
    }
  } else return '쓸 수 있는 능력이 없어요.';
  b.used[key(seat)] = p.day;
  return undefined;
}

export function fileAction(state: GameState, seat: number, code: number, now: number): ActionResult {
  const reject = (error: string) => ({ state, error });
  const file = state.public.file;
  if (state.public.phase !== 'day' || !file || !state.secret.file || !Number.isInteger(code) || code < 0 || code >= 40000 ||
    !file.crew.some((g) => g.seat === seat) || !state.public.seats[seat]?.joined)
    return reject('지금은 할 수 없어요.');
  if (!active(state.public, seat)) return reject('체포된 뒤에는 지켜보기만 할 수 있어요.');
  const s = structuredClone(state);
  const p = s.public, c = p.file!, b = s.secret.file!;
  const cs = caseOf(b);
  const k = key(seat), n = c.stage, day = p.day;
  const fam = K.familyOf(code), arg = K.argOf(code);
  const me = label(cs, seat);
  const inCrew = (x: number) => c.crew.some((g) => g.seat === x);
  const done = () => ({ state: s });
  const mark = K.stamp(day, n);

  switch (fam) {
    case K.GO: {
      if (n !== 0) return reject('현장 조사 때만 방을 옮길 수 있어요.');
      if (!(arg >= 0 && arg < ROOM_COUNT)) return reject('없는 방이에요.');
      if (c.where[k] === arg) return { state };
      c.where[k] = arg;
      return done();
    }
    case K.LOOK: {
      if (n !== 0) return reject('현장 조사 때만 살펴볼 수 있어요.');
      if (!(arg >= 0 && arg < SPOT_COUNT)) return reject('없는 자리예요.');
      const code2 = (c.where[k] ?? HALL) * 10 + arg;
      const seen = (b.seen[k] ??= []);
      if (seen.includes(code2)) return { state };
      seen.push(code2);
      return done();
    }
    case K.DIG: {
      if (n !== 0) return reject('현장 조사 때만 정밀 조사를 할 수 있어요.');
      if (!(arg >= 0 && arg < SPOT_COUNT)) return reject('없는 자리예요.');
      const room = c.where[k] ?? HALL;
      if (c.locked === room) return reject('이 방은 잠겨 있어요. 다른 방을 조사해 보세요.');
      if ((b.digs[k] ?? 0) >= maxDigs(cs, seat)) return reject('이번 턴의 정밀 조사는 다 썼어요.');
      const item = freshAt(cs, s, seat, room, arg)[0];
      const seen = (b.seen[k] ??= []);
      if (!seen.includes(room * 10 + arg)) seen.push(room * 10 + arg);
      if (!item) return { state: s, error: '여기에는 더 찾을 것이 없어요. 정밀 조사는 그대로 남아 있어요.' };
      b.digs[k] = (b.digs[k] ?? 0) + 1;
      (b.bag[k] ??= []).push(item.id);
      bump(b, seat, 7);
      say(s, 'find', `${me} 님이 ${ROOMS[room]}의 ${SPOTS[room][arg]}에서 무언가를 찾았어요.`, seat);
      return done();
    }
    case K.HANDLE: {
      const item = itemOf(cs, b, arg);
      if (!item || !(b.bag[k] ?? []).includes(arg)) return reject('내 수첩에 없는 물건이에요.');
      const handled = (b.handled[k] ??= []);
      if (handled.includes(arg)) return { state };
      handled.push(arg);
      learn(b, seat, item.facts.map((f) => ({ f, item: item.id })));
      if (b.exposed.includes(item.id)) learn(b, seat, [{ f: { k: 'void', item: item.id }, item: CERT }]);
      return done();
    }
    case K.SHOW: {
      if (n > 4) return reject('지금은 증거를 공개할 수 없어요.');
      const item = itemOf(cs, b, arg);
      if (!item || !(b.bag[k] ?? []).includes(arg)) return reject('내 수첩에 없는 물건이에요.');
      if (c.found.some((f) => f.id === arg)) return reject('이미 공개된 증거예요.');
      showItem(s, cs, seat, item);
      return done();
    }
    case K.RECHECK: {
      if (n > 1) return reject('현장 조사와 토론 때만 다시 살펴볼 수 있어요.');
      const item = itemOf(cs, b, arg);
      if (!item || !(c.found.some((f) => f.id === arg) || (b.bag[k] ?? []).includes(arg))) return reject('살펴볼 수 없는 물건이에요.');
      if ((b.digs[k] ?? 0) >= maxDigs(cs, seat)) return reject('이번 턴의 정밀 조사는 다 썼어요.');
      b.digs[k] = (b.digs[k] ?? 0) + 1;
      if (item.fake) expose(s, cs, item, seat, `${me} 님이 다시 살펴봤어요.`);
      else if (c.found.some((f) => f.id === arg)) say(s, 'check', `${me} 님이 ${w(item.name, '을/를')} 다시 살펴봤어요. 꾸민 흔적은 없었어요.`, seat, undefined, arg);
      else note(b, seat, `${w(item.name, '을/를')} 다시 살펴봤어요. 꾸민 흔적은 없었어요.`);
      return done();
    }
    case K.ASK_WHERE:
    case K.ASK_WHO:
    case K.ASK_KNOW:
    case K.ASK_PRESS: {
      if (n !== 1 && n !== 3) return reject('토론과 심문 때만 물어볼 수 있어요.');
      const byItem = fam === K.ASK_KNOW;
      const to = byItem ? Math.floor(arg / 100) : Math.floor(arg / 5);
      const slot = byItem ? -1 : arg % 5;
      if (!inCrew(to) || to === seat || !active(p, to)) return reject('물어볼 사람을 골라 주세요.');
      if (n === 3 && to !== c.suspect) return reject('심문 때는 지목된 사람에게만 물어볼 수 있어요.');
      if ((b.asked[k] ?? 0) >= askLimit(n)) return reject('이번에는 더 물어볼 수 없어요.');
      let q = '';
      let itemId = -1;
      if (byItem) {
        const shown = c.found[arg % 100];
        if (!shown) return reject('공개된 증거를 골라 주세요.');
        itemId = shown.id;
        q = `이 ${shown.name}, 알아요?`;
      } else if (fam === K.ASK_WHERE) q = `${SLOTS[slot]}에 어디 있었어요?`;
      else if (fam === K.ASK_WHO) q = `${SLOTS[slot]}에 누구와 같이 있었어요?`;
      else {
        const cell = publicTable(c, (x) => label(cs, x))[to][slot];
        if (cell.state !== RED) return reject('말이 어긋난 빨간 칸에만 따져 물을 수 있어요.');
        q = cell.hard ? `${SLOTS[slot]}의 말이 증거와 달라요. 왜 그랬어요?` : `${SLOTS[slot]} 이야기가 다른 사람 말과 달라요. 어떻게 된 거예요?`;
      }
      b.asked[k] = (b.asked[k] ?? 0) + 1;
      b.seq++;
      c.asks.push({ id: b.seq, day, stage: n, from: seat, to, kind: fam - K.ASK_WHERE, slot, item: itemId, q, a: '', open: true, at: now });
      if (c.asks.length > 60) c.asks.splice(0, c.asks.length - 60);
      bump(b, seat, 3);
      say(s, 'ask', q, seat, to, itemId >= 0 ? itemId : undefined);
      return done();
    }
    case K.ANSWER: {
      const ask = c.asks.find((a) => a.open && a.to === seat);
      if (!ask) return reject('대답할 질문이 없어요.');
      const option = answerOptions(s, cs, ask)[arg];
      if (!option) return reject('고를 수 없는 대답이에요.');
      applyAnswer(s, cs, ask, option);
      return done();
    }
    case K.PLEA: {
      if (arg === K.CONFESS) {
        // 지목되기 전에도 토론과 심문 때 스스로 비밀을 털어놓을 수 있다.
        if (n !== 1 && n !== 3 && n !== 4) return reject('토론 때 털어놓을 수 있어요.');
        if (!canConfess(s, cs, seat)) return reject('더 털어놓을 비밀이 없어요.');
        say(s, 'confess', confess(s, cs, seat), seat);
        return done();
      }
      if (n !== 4 || c.suspect !== seat || b.pleaded) return reject('지금은 변론할 수 없어요.');
      const option = pleaOptions(s, cs, seat)[arg];
      if (!option) return reject('고를 수 없는 말이에요.');
      plead(s, cs, seat, option);
      return done();
    }
    case K.SAW: {
      if (n !== 1 && n !== 3 && n !== 4) return reject('토론 때 말할 수 있어요.');
      if (arg === 0) {
        const text = shareSight(s, cs, seat);
        if (!text) return reject('더 말할 목격담이 없어요.');
        say(s, 'saw', text, seat);
        return done();
      }
      const to = arg - 1;
      if (roleOf(cs, seat) < 0 || b.lied.includes(seat)) return reject('지금은 할 수 없어요.');
      if (!inCrew(to) || !active(p, to) || roleOf(cs, to) >= 0) return reject('누구를 봤다고 할지 골라 주세요.');
      const rng = rngOf(b);
      const options = [...neighbors(HALL)].filter((r) => r !== c.claims[key(to)][2]);
      const room = pick(rng, options);
      b.lied.push(seat);
      b.sab.mission ||= cs.mission === 1;
      say(s, 'saw', `23:59에 ${ROOMS[room]} 쪽에서 ${label(cs, to)} 님을 본 것 같아요. 얼굴을 똑똑히 본 건 아니에요.`, seat, to);
      if (b.protect === to)
        say(s, 'void', `의사가 그 시각 ${label(cs, to)} 님 곁을 지키고 있었어요. ${me} 님의 목격담은 맞지 않아요.`, undefined, seat);
      else publish(c, [{ f: { k: 'at', who: to, slot: 2, room }, by: seat }]);
      return done();
    }
    case K.MATCH: {
      if (n > 1) return reject('현장 조사와 토론 때만 맞출 수 있어요.');
      const mate = mateOf(cs, p, seat);
      if (roleOf(cs, seat) < 0 || mate < 0) return reject('맞출 일행이 없어요.');
      if (b.matched[k] === day) return reject('이번 턴에는 이미 알리바이를 맞췄어요.');
      if (!(arg >= 0 && arg < SLOT_COUNT)) return reject('시각을 골라 주세요.');
      const room = c.claims[k][arg];
      const mk = key(mate);
      const other = c.claims[mk];
      if (!matchFits(c, seat, mate, arg)) return reject('일행의 다른 말과 이어지지 않는 방이에요.');
      other[arg] = room;
      c.acts[mk][arg] = c.acts[k][arg];
      b.matched[k] = day;
      publish(c, [
        { f: { k: 'roll', slot: arg, room, seen: [mate] }, by: seat },
        { f: { k: 'roll', slot: arg, room, seen: [seat] }, by: mate },
      ]);
      say(s, 'match', `${SLOTS[arg]}에는 ${ROOMS[room]}에서 ${label(cs, mate)} 님과 같이 있었어요.`, seat, mate);
      say(s, 'match', `맞아요. ${SLOTS[arg]}에 ${me} 님과 ${ROOMS[room]}에 있었어요.`, mate, seat);
      return done();
    }
    case K.MARK: {
      if (arg === HOLD) {
        if (c.marks[k] == null) return { state };
        delete c.marks[k];
        return done();
      }
      if (!inCrew(arg) || arg === seat) return reject('의심할 사람을 골라 주세요.');
      if (c.marks[k] === arg) return { state };
      c.marks[k] = arg;
      return done();
    }
    case K.NOMINATE: {
      const target = arg % 20;
      if (n !== 2 || Math.floor(arg / 20) !== mark) return reject('지금은 지목할 수 없어요.');
      if (target !== HOLD && (!inCrew(target) || !active(p, target) || target === seat)) return reject('지목할 사람을 골라 주세요.');
      b.noms[k] = target;
      c.cast = Object.keys(b.noms).length;
      return done();
    }
    case K.VOTE: {
      if (n !== 5 || Math.floor(arg / 2) !== mark || c.suspect < 0) return reject('지금은 투표할 수 없어요.');
      if (c.suspect === seat) return reject('지목된 사람은 투표하지 않아요.');
      b.votes[k] = arg % 2;
      c.cast = Object.keys(b.votes).length;
      return done();
    }
    case K.READY: {
      if (Math.floor(arg / 2) !== mark || n === 2 || n === 5 || n === 6) return reject('지금은 넘길 수 없어요.');
      const on = arg % 2 === 1;
      if (p.nextReady[seat] === on) return { state };
      p.nextReady[seat] = on;
      return done();
    }
    case K.ABILITY: {
      const error = useAbility(s, cs, seat, arg);
      return error ? reject(error) : done();
    }
    case K.SABOTAGE_OP: {
      const error = sabotage(s, cs, seat, Math.floor(arg / 100), arg % 100, now);
      return error ? reject(error) : done();
    }
    default:
      return reject('알 수 없는 동작이에요.');
  }
}

function plead(s: GameState, cs: Case, seat: number, option: Option) {
  const c = s.public.file!, b = s.secret.file!;
  b.pleaded = true;
  if (option.act === 'confess') say(s, 'plea', confess(s, cs, seat), seat);
  else if (option.act === 'saw') say(s, 'plea', '저는 결백해요. 제가 본 것을 말할게요. ' + shareSight(s, cs, seat), seat);
  else if (option.act === 'accuse') {
    const tableNow = publicTable(c, (x) => label(cs, x));
    const others = c.crew.map((g) => g.seat).filter((x) => x !== seat && active(s.public, x) && roleOf(cs, x) < 0);
    const target = others.sort((p1, q1) => reds(tableNow[q1]) - reds(tableNow[p1]))[0];
    if (target != null) {
      c.marks[key(seat)] = target;
      say(s, 'plea', `저는 아니에요. 저보다 ${label(cs, target)} 님의 말이 더 이상해요. 수첩을 다시 봐 주세요.`, seat, target);
    } else say(s, 'plea', '저는 결백해요. 제 말을 믿어 주세요.', seat);
  } else say(s, 'plea', '저는 결백해요. 제 말을 믿어 주세요.', seat);
}

const reds = (cells: { state: number; hard: boolean }[]) => cells.reduce((sum, cell) => sum + (cell.state === RED ? (cell.hard ? 2 : 1) : 0), 0);

// ───────────────────────── 진행 ─────────────────────────

/** 범인을 붙잡으면 그 사람의 주머니에서 남은 일당의 단서가 하나 나온다. */
function lead(s: GameState, cs: Case, seat: number) {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const next = cs.thieves.findIndex((t) => active(p, t));
  if (next < 0) return;
  // 새로 알려 줄 특징이 없으면 아직 공개되지 않은 특징을, 그것도 없으면 아직 공개되지 않은 동선을 적는다.
  const told = (x: Fact) => c.entries.some((e) => JSON.stringify(e.f) === JSON.stringify(x));
  const f: Fact | undefined = freshTrait(cs, b, next)
    ?? allItems(cs, b).flatMap((it) => it.facts).find((x) => x.k === 'trait' && x.role === next && !told(x))
    ?? cellsOf(cs, next).map(([slot, room]): Fact => ({ k: 'cell', role: next, slot, room })).find((x) => !told(x));
  if (!f || (f.k !== 'trait' && f.k !== 'cell')) return;
  const who = label(cs, seat);
  const other = ROLE_NAMES[next];
  const trait = f.k === 'trait';
  const looks = trait ? `${f.has ? TRAIT_SEEN[f.trait] : TRAIT_NOT[f.trait]} 사람이에요` : `${SLOTS[f.slot]}에 ${ROOMS[f.room]}에 있었어요`;
  const item = addExtra(b, HALL, 0, p.day, `${guestAt(cs, seat).title}의 접힌 쪽지`, '📝', '체포된 사람의 주머니에서 나온 쪽지예요.', '',
    `${who} 님의 주머니에서 접힌 쪽지가 나왔어요. "${other}에게. 끝까지 들키지 마."라고 적혀 있고, `
      + (trait ? `받는 사람이 그려져 있어요. ${looks}.` : `만날 곳이 적혀 있어요. ${w(other, '은/는')} ${looks}.`),
    [f], { kind: 'belonging', owner: seat });
  c.found.push({
    id: item.id, by: -1, day: p.day, kind: item.kind, name: item.name, icon: item.icon, room: HALL, spot: 0, look: item.look, deep: item.deep, owner: seat,
  });
  publish(c, [{ f, item: item.id }]);
  say(s, 'lead', `${who} 님의 주머니에서 쪽지가 나왔어요. 남은 ${w(other, '은/는')} ${looks}.`, undefined, undefined, item.id);
}

function arrest(s: GameState, cs: Case, seat: number) {
  const p = s.public, c = p.file!;
  const role = roleOf(cs, seat);
  p.seats[seat].alive = false;
  p.alive = p.seats.filter((x) => x.joined && x.alive).length;
  p.seats[seat].deadRole = role >= 0 ? 'mafia' : 'citizen';
  c.arrests.push({ seat, day: p.day, role });
  delete c.marks[key(seat)];
  const left = cs.thieves.some((t) => active(p, t));
  const who = label(cs, seat);
  say(s, 'arrest',
    role === 0
      ? `${who} 님은 다이아몬드를 훔친 대도였어요!` + (left ? ' 하지만 아직 저택 안에 공범이 남아 있습니다.' : '')
      : role > 0
        ? `${who} 님은 대도를 도운 ${w(ROLE_NAMES[role], '이었/였')}어요!` + (left ? ' 아직 붙잡지 못한 범인이 남아 있어요.' : '')
        : `${who} 님은 무고한 시민이었어요. 진짜 범인은 아직 이 안에 있어요.`,
    undefined, seat);
  if (role >= 0 && left) lead(s, cs, seat);
}

function finish(s: GameState, now: number): GameState {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const cs = caseOf(b);
  const free = cs.thieves.filter((t) => active(p, t));
  closeAsks(s, cs);
  p.phase = 'ended';
  p.phaseAt = now;
  p.phaseEndsAt = null;
  p.phaseDurationMs = 0;
  p.winner = free.length ? 'mafia' : 'town';
  p.caption = free.length ? '다이아몬드는 저택을 빠져나갔다' : '「월광의 눈물」을 되찾았다';
  p.winReason = free.length
    ? `대도 팀 승리! ${free.map((t) => `${ROLE_NAMES[roleOf(cs, t)]} ${label(cs, t)}`).join(', ')} 님이 끝까지 붙잡히지 않았어요.`
    : '시민 팀 승리! 다이아몬드를 훔친 일당을 모두 붙잡았어요.';
  p.subcaption = p.winReason;
  p.revealedRoles = c.crew.map((g) => ({ seat: g.seat, role: s.secret.roles[g.seat]! }));
  c.ending = buildEnding(s, cs);
  return s;
}

export function fileLeave(s: GameState, now: number): GameState {
  const p = s.public, c = p.file, b = s.secret.file;
  if (!c || !b || p.phase === 'ended') return s;
  const cs = caseOf(b);
  for (const g of c.crew)
    if (!active(p, g.seat)) {
      const k = key(g.seat);
      delete b.noms[k];
      delete b.votes[k];
      delete c.marks[k];
      for (const ask of c.asks) if (ask.open && (ask.to === g.seat || ask.from === g.seat)) { ask.open = false; ask.a = '(자리를 떠났어요)'; }
    }
  if (!cs.thieves.some((t) => active(p, t)) || !c.crew.some((g) => active(p, g.seat) && roleOf(cs, g.seat) < 0)) return finish(s, now);
  if (c.suspect >= 0 && !active(p, c.suspect) && c.stage >= 3 && c.stage <= 5) {
    say(s, 'result', '지목된 사람이 자리를 떠나 이번 턴은 체포하지 않아요.');
    c.suspect = -1;
    setStage(s, 6, now);
  }
  return s;
}

function resolveNoms(s: GameState, cs: Case, now: number) {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const voters = c.crew.map((g) => g.seat).filter((x) => active(p, x));
  const counts = new Map<number, number>();
  let hold = 0;
  for (const v of voters) {
    const t = b.noms[key(v)];
    if (t == null) {
      c.idle[key(v)] = (c.idle[key(v)] ?? 0) + 1;
      continue;
    }
    c.noms[key(v)] = t;
    if (t === HOLD || !active(p, t)) hold++;
    else counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const rows = [...counts.entries()].sort((x, y) => y[1] - x[1]);
  let suspect = -1;
  // 한 사람이라도 지목하면 가장 많이 지목된 사람을 심문한다. 보류는 표를 내지 않는 것일 뿐, 심문을 막지 못한다.
  if (rows.length) {
    const tied = rows.filter((r) => r[1] === rows[0][1]).map((r) => r[0]);
    if (tied.length === 1) suspect = tied[0];
    else {
      const t = publicTable(c, (x) => label(cs, x));
      const scored = tied.map((x) => ({ x, red: reds(t[x]) })).sort((x, y) => y.red - x.red);
      if (scored[0].red > scored[1].red) {
        suspect = scored[0].x;
        say(s, 'record', '표가 같아서, 수첩에 빨간 칸이 더 많은 사람을 심문해요.');
      }
    }
  }
  if (suspect < 0) {
    say(s, 'result', rows.length ? '표가 똑같이 갈려서 이번 턴은 아무도 심문하지 않아요.' : hold ? '모두 보류해서 이번 턴은 아무도 심문하지 않아요.' : '아무도 지목하지 않아 이번 턴은 심문하지 않아요.');
    b.sab.mission ||= cs.mission === 2;
    c.suspect = -1;
    setStage(s, 6, now);
    return;
  }
  c.suspect = suspect;
  for (const v of voters) {
    const t = b.noms[key(v)];
    if (t == null || t === HOLD) continue;
    bump(b, v, roleOf(cs, t) >= 0 ? 1 : 2);
  }
  bump(b, suspect, 6);
  if (roleOf(cs, suspect) < 0) b.sab.mission ||= cs.mission === 0;
  say(s, 'nominate', `${label(cs, suspect)} 님이 ${rows[0][1]}표로 지목됐어요. 이제 심문을 시작해요.`, undefined, suspect);
  setStage(s, 3, now);
}

function resolveVote(s: GameState, cs: Case, now: number) {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const voters = c.crew.map((g) => g.seat).filter((x) => active(p, x) && x !== c.suspect);
  let yes = 0, no = 0;
  for (const v of voters) {
    const vote = b.votes[key(v)];
    if (vote === 1) yes++;
    else if (vote === 0) no++;
  }
  c.tally = [yes, no];
  const suspect = c.suspect;
  const thief = roleOf(cs, suspect) >= 0;
  for (const v of voters) {
    const vote = b.votes[key(v)];
    if (vote === 1 && thief) bump(b, v, 5);
    if (vote === 0 && !thief) bump(b, v, 4);
    if (vote === 1 && !thief) bump(b, v, 9);
  }
  // 찬성이 자유로운 사람(지목된 사람 포함)의 절반을 넘어야 체포한다. 딱 절반이면 수첩이 정한다.
  const free = voters.length + 1;
  // 말끼리 어긋난 것만으로는 부족하다. 물증과 어긋난 칸이 있어야 한다.
  const proof = publicTable(c, (x) => label(cs, x))[suspect].some((cell) => cell.state === RED && cell.hard);
  const even = yes * 2 === free;
  if (yes * 2 > free || (even && proof)) {
    say(s, 'result', even
      ? `체포 ${yes}표, 석방 ${no}표. 딱 절반이지만 수첩에 증거와 어긋난 빨간 칸이 있어요. ${label(cs, suspect)} 님을 체포합니다.`
      : `체포 ${yes}표, 석방 ${no}표. ${label(cs, suspect)} 님을 체포합니다.`, undefined, suspect);
    arrest(s, cs, suspect);
  } else {
    say(s, 'result', even
      ? `체포 ${yes}표, 석방 ${no}표. 딱 절반인데 증거와 어긋난 빨간 칸이 없어요. ${label(cs, suspect)} 님은 풀려났어요.`
      : `체포 ${yes}표, 석방 ${no}표. 절반을 넘지 못해 ${label(cs, suspect)} 님은 풀려났어요.`, undefined, suspect);
    b.sab.mission ||= cs.mission === 2;
  }
  setStage(s, 6, now);
}

export function fileAdvance(state: GameState, now: number, force = false): GameState {
  const pub = state.public, file = pub.file, back = state.secret.file;
  if (!file || !back || pub.phase !== 'day') return state;
  const n = file.stage;
  const elapsed = now - (pub.phaseAt ?? now);
  const alive = file.crew.map((g) => g.seat).filter((x) => active(pub, x));
  const ready = alive.filter((x) => pub.nextReady[x]).length;
  const done = n === 2 ? alive.every((x) => back.noms[key(x)] != null)
    : n === 5 ? alive.filter((x) => x !== file.suspect).every((x) => back.votes[key(x)] != null)
      : n === 6 ? false : ready === alive.length;
  if (!force && now < (pub.phaseEndsAt ?? Infinity) && !(elapsed >= 2500 && done)) {
    const wait = back.level === 0 ? 45000 : 30000;
    const late = file.asks.some((a) => a.open && now - a.at > wait);
    const lit = file.dark > 0 && now >= file.dark;
    if (!late && !lit) return state;
    const copy = structuredClone(state);
    if (lit) copy.public.file!.dark = 0;
    if (late) closeAsks(copy, caseOf(copy.secret.file!), (a) => now - a.at > wait);
    return copy;
  }
  const s = structuredClone(state);
  const p = s.public, c = p.file!, b = s.secret.file!;
  const cs = caseOf(b);
  if (n === 0) {
    c.dark = 0;
    setStage(s, 1, now);
    say(s, 'stage', p.day === 1 ? '모두 연회장에 모였어요. 수첩에 적힌 말을 서로 견주어 보세요.' : '다시 모였어요. 새로 찾은 증거를 이야기해 보세요.');
  } else if (n === 1) {
    closeAsks(s, cs);
    setStage(s, 2, now);
  } else if (n === 2) resolveNoms(s, cs, now);
  else if (n === 3) {
    closeAsks(s, cs);
    setStage(s, 4, now);
  } else if (n === 4) {
    if (!b.pleaded && c.suspect >= 0 && active(p, c.suspect)) plead(s, cs, c.suspect, pleaOptions(s, cs, c.suspect)[0]);
    setStage(s, 5, now);
  } else if (n === 5) resolveVote(s, cs, now);
  else {
    const free = cs.thieves.some((t) => active(p, t));
    const town = c.crew.some((g) => active(p, g.seat) && roleOf(cs, g.seat) < 0);
    const last = c.arrests[c.arrests.length - 1];
    if (free && town && c.count >= 3 && c.again !== p.day && last?.day === p.day && last.role >= 0) {
      // 세 명이 숨은 큰 판에서는 범인을 붙잡은 턴에 한 번 더 지목한다.
      c.again = p.day;
      b.noms = {};
      b.votes = {};
      b.pleaded = false;
      c.suspect = -1;
      c.noms = {};
      c.tally = [];
      setStage(s, 2, now);
      say(s, 'turn', '범인을 붙잡은 기세를 몰아, 이번 턴에 한 번 더 지목할 수 있어요.');
      return s;
    }
    if (!free || !town || p.day >= 4) return finish(s, now);
    openTurn(s, p.day + 1, now);
  }
  return s;
}

// ───────────────────────── 저장·복원 ─────────────────────────

const list = <T>(rows: T[] | Record<string, T> | undefined | null): T[] => (rows ? Object.values(rows) : []);

function normalizeEntry(e: Entry): Entry {
  if (e.f.k === 'roll') e.f.seen = list(e.f.seen);
  return e;
}
function normalizeItem(it: Item): Item {
  it.facts = list(it.facts);
  for (const f of it.facts) if (f.k === 'roll') f.seen = list(f.seen);
  return it;
}

/** 저장소는 빈 배열과 빈 객체를 지운다. 불러온 뒤 빠진 칸을 다시 채운다. */
export function normalizeFile(p: PublicState, b?: Backroom) {
  const c = p.file;
  if (c) {
    c.crew = list(c.crew);
    c.where ??= {};
    c.found = list(c.found);
    c.entries = list(c.entries).map(normalizeEntry);
    c.claims ??= {};
    c.acts ??= {};
    for (const k of Object.keys(c.claims)) c.claims[k] = list(c.claims[k]);
    for (const k of Object.keys(c.acts)) c.acts[k] = list(c.acts[k]);
    c.flips ??= {};
    c.lines = list(c.lines);
    c.asks = list(c.asks);
    for (const a of c.asks) a.a ??= '';
    c.marks ??= {};
    c.noms ??= {};
    c.tally = list(c.tally);
    c.arrests = list(c.arrests);
    c.rels = list(c.rels);
    c.shared = list(c.shared);
    c.confessed = list(c.confessed);
    c.suspect ??= -1;
    c.locked ??= -1;
    c.dark ??= 0;
    c.again ??= 0;
    c.idle ??= {};
    if (c.ending) {
      const e = c.ending;
      e.thieves = list(e.thieves);
      e.scenes = list(e.scenes);
      for (const scene of e.scenes) {
        scene.who = list(scene.who);
        scene.found = list(scene.found);
        scene.missed = list(scene.missed);
      }
      e.secrets = list(e.secrets);
      e.awards = list(e.awards);
      e.goals = list(e.goals);
      e.arrests = list(e.arrests);
    }
  }
  if (b) {
    b.deal.seats = list(b.deal.seats);
    b.deal.icons = list(b.deal.icons);
    const names = b.deal.names as string[] | Record<string, string> | undefined;
    b.deal.names = Array.from({ length: 16 }, (_, i) => (names as Record<number, string> | undefined)?.[i] ?? '');
    if (b.deal.prev) {
      b.deal.prev.thieves = list(b.deal.prev.thieves);
      b.deal.prev.cards ??= {};
    }
    b.recent.thieves = list(b.recent.thieves);
    b.recent.cards ??= {};
    for (const name of ['bag', 'handled', 'seen', 'know', 'notes', 'stats'] as const) {
      const rows = (b[name] ??= {}) as Record<string, unknown[]>;
      for (const k of Object.keys(rows)) rows[k] = list(rows[k] as unknown[]);
      if (c) for (const g of c.crew) rows[key(g.seat)] ??= [];
    }
    for (const k of Object.keys(b.know)) b.know[k] = b.know[k].map(normalizeEntry);
    for (const name of ['digs', 'asked', 'used', 'matched', 'noms', 'votes', 'moved', 'bot'] as const) b[name] ??= {};
    b.lied = list(b.lied);
    b.extra = list(b.extra).map(normalizeItem);
    b.exposed = list(b.exposed);
    b.sab ??= { day: 0, kinds: [], mission: false };
    b.sab.kinds = list(b.sab.kinds);
    b.pleaded = b.pleaded === true;
    b.protect ??= -1;
    b.seq ??= 0;
  }
}

export function restoreHand(h: FileHand): FileHand {
  h.card.timeline = list(h.card.timeline);
  if (h.team) {
    h.team.mates = list(h.team.mates);
    h.team.plan = list(h.team.plan);
    h.team.sabotage = list(h.team.sabotage);
    const slots = (h.team.matchSlots ?? {}) as Record<number, boolean>;
    h.team.matchSlots = range(SLOT_COUNT).map((slot) => slots[slot] === true);
  }
  h.spots = list(h.spots);
  h.bag = list(h.bag);
  h.know = list(h.know).map(normalizeEntry);
  h.plea = list(h.plea);
  h.notes = list(h.notes);
  if (h.pending) h.pending.choices = list(h.pending.choices);
  return h;
}

