import type { ActionResult, BotLine, GameState, PublicState } from './types';
import { shuffled } from './casebook';

/**
 * 사건 현장(방장이 고르는 놀거리, 기본은 꺼짐).
 *
 * 어젯밤 저택 몇 곳에 수상한 그림자가 있었다. 같은 곳을 본 사람끼리 말을 맞추면 겹치는 얼굴이 남는다.
 *  - 한 사람은 한 장면만 본다. 그림자는 "이 셋 중 한 명"으로만 보인다.
 *  - 셋 중 둘(마피아와 닮은 시민)은 같은 장면을 본 모두에게 똑같고, 나머지 한 얼굴만 사람마다 다르다.
 *    그래서 말을 모을수록 좁혀지지만 저절로 한 명으로 정해지지는 않는다. 마지막은 토론과 투표가 정한다.
 *  - 마피아는 누구 그림자인지 안다. 본 대로 말할지 둘러댈지 고른다.
 */
export const places = [
  { id: 'study', name: '서재', act: '편지를 태우고 있었어요', did: '편지를 태우는', end: '서재에서 편지를 태운 사람' },
  { id: 'garden', name: '온실', act: '화분 밑에 무언가를 숨기고 있었어요', did: '화분 밑에 무언가를 숨기는', end: '온실에 무언가를 숨긴 사람' },
  { id: 'dining', name: '식당', act: '유리잔 하나를 몰래 닦고 있었어요', did: '유리잔을 몰래 닦는', end: '식당에서 유리잔을 닦은 사람' },
  { id: 'music', name: '음악실', act: '피아노 속을 뒤지고 있었어요', did: '피아노 속을 뒤지는', end: '음악실에서 피아노를 뒤진 사람' },
  { id: 'parlor', name: '응접실', act: '벽난로에 장갑을 던져 넣었어요', did: '벽난로에 장갑을 던져 넣는', end: '응접실에서 장갑을 태운 사람' },
  { id: 'gallery', name: '화랑', act: '그림 뒤를 몰래 살피고 있었어요', did: '그림 뒤를 몰래 살피는', end: '화랑에서 그림 뒤를 살핀 사람' },
] as const;

/** 공개된 장면. 몇 명이 봤는지만 알린다. 누가 봤는지는 스스로 말해야 드러난다. */
export interface SightScene { place: number; n: number }
export interface SightLine { seat: number; scene: number; day: number; faces: number[] }
export interface Sight {
  token: number;
  scenes: SightScene[];
  log?: SightLine[];
  /** 끝난 뒤에만: 장면마다 그림자의 주인, 둘러댄 사람. */
  reveal?: { who: number[]; liars?: number[] };
}
/** 한 사람이 본 것. 마피아만 fake(둘러댈 얼굴)를 받는다. 자기 자신을 본 사람은 faces가 없다. */
export interface SightCard { scene: number; faces?: number[]; fake?: number[] }
export interface SightSecret { who: number[]; cards: Record<string, SightCard>; liars?: number[] }
export type SightView = SightCard & { token: number; who?: number };

type Rng = () => number;
export const TRUE_WORDS = 0;
export const FALSE_WORDS = 1;
export const FACES = 3;

/** 한 장면을 두세 명이 함께 본다. 적어도 두 장면은 있어야 "누가 나랑 같은 걸 봤지?"가 생긴다. */
export const sceneCount = (n: number): number => Math.max(2, Math.round(n / 3));

export function startSight(s: GameState, seats: number[], rng: Rng, last?: number[]): void {
  const { config } = s.public;
  if (config.soloLevel || config.slips || !config.sight || seats.length < 4) return;
  const mafia = shuffled(seats.filter((i) => s.secret.roles[i] === 'mafia'), rng);
  if (!mafia.length) return;
  const isMafia = (i: number) => s.secret.roles[i] === 'mafia';
  const count = sceneCount(seats.length);
  // 바로 앞 판에 나온 곳은 뒤로 미룬다.
  const pool = shuffled(places.map((_, i) => i), rng).sort((a, b) => Number(last?.includes(a) ?? false) - Number(last?.includes(b) ?? false));
  const who = Array.from({ length: count }, (_, g) => mafia[g % mafia.length]);
  // 시민을 먼저 고르게 앉혀 어느 장면이든 참말이 하나는 있게 하고, 마피아는 되도록 남의 그림자를 보게 한다.
  const groups: number[][] = who.map(() => []);
  const seatIn = (i: number) => {
    const free = groups.map((_, g) => g).filter((g) => !isMafia(i) || who[g] !== i);
    const open = free.length ? free : groups.map((_, g) => g);
    const least = Math.min(...open.map((g) => groups[g].length));
    groups[shuffled(open.filter((g) => groups[g].length === least), rng)[0]].push(i);
  };
  shuffled(seats.filter((i) => !isMafia(i)), rng).forEach(seatIn);
  mafia.forEach(seatIn);

  const cards: SightSecret['cards'] = {};
  const towns = seats.filter((i) => !isMafia(i));
  // 마피아가 한 명뿐이면 닮은 사람도 한 명으로 고정한다. 장면마다 다르면 모든 말에 든 얼굴이 곧 마피아라 첫날에 끝난다.
  const twin = shuffled(towns, rng)[0];
  const twins: number[] = [];
  groups.forEach((group, g) => {
    const outside = shuffled(towns.filter((i) => !group.includes(i) && !twins.includes(i)), rng);
    const alike = mafia.length === 1 ? twin : outside[0] ?? shuffled(towns, rng)[0];
    twins.push(alike);
    const used: number[] = [];
    const pick = (from: number[], n: number) => {
      const fresh = shuffled(from, rng).sort((a, b) => used.filter((i) => i === a).length - used.filter((i) => i === b).length);
      const got = fresh.slice(0, n);
      used.push(...got);
      return got;
    };
    for (const seat of group) {
      const card: SightCard = { scene: g };
      const both = [who[g], alike].filter((i) => i !== seat);
      if (seat !== who[g]) card.faces = [...both, ...pick(towns.filter((i) => i !== seat && !both.includes(i)), FACES - both.length)].sort((a, b) => a - b);
      if (isMafia(seat)) {
        // 둘러댈 얼굴에는 마피아가 없다. 절반은 닮은 시민을 끼워 그럴듯하게, 절반은 엉뚱하게.
        const hint = rng() < 0.5 ? [alike] : [];
        const rest = shuffled(towns.filter((i) => i !== alike), rng);
        card.fake = [...hint, ...rest, alike].filter((i, k, a) => a.indexOf(i) === k).slice(0, FACES).sort((a, b) => a - b);
      }
      cards['s' + seat] = card;
    }
  });
  s.public.sight = { token: Math.floor(rng() * 100), scenes: groups.map((group, g) => ({ place: pool[g], n: group.length })) };
  s.secret.sight = { who, cards };
}

/** RTDB는 배열을 객체로 돌려줄 수 있다. 옛 '현장 증언' 기록은 읽지 않고 버린다. */
export function restoreSight(pub: PublicState, secret?: GameState['secret']): void {
  const c = pub.sight;
  if (c) {
    c.scenes = Object.values(c.scenes ?? []);
    if (c.log) c.log = Object.values(c.log).map((l) => ({ ...l, faces: Object.values(l.faces ?? []) }));
    if (c.reveal) c.reveal = { who: Object.values(c.reveal.who ?? []), ...(c.reveal.liars ? { liars: Object.values(c.reveal.liars) } : {}) };
  }
  const b = secret?.sight;
  if (b) {
    b.who = Object.values(b.who ?? []);
    if (b.liars) b.liars = Object.values(b.liars);
    for (const card of Object.values(b.cards ?? {})) {
      if (card.faces) card.faces = Object.values(card.faces);
      if (card.fake) card.fake = Object.values(card.fake);
    }
  }
  delete (pub as { incident?: unknown }).incident;
  delete (pub.config as { witness?: unknown }).witness;
  if (secret) {
    delete (secret as { backstage?: unknown }).backstage;
    delete (secret as { lastIncident?: unknown }).lastIncident;
  }
}

export const sightOf = (state: GameState, seat: number): SightView | undefined => {
  const c = state.public.sight, b = state.secret.sight, card = b?.cards['s' + seat];
  if (!c || !b || !card) return;
  return { ...card, token: c.token, ...(state.secret.roles[seat] === 'mafia' ? { who: b.who[card.scene] } : {}) };
};
export const placeOf = (c: Sight, scene: number) => places[c.scenes[scene]?.place ?? 0] ?? places[0];
export const saidBy = (c: Sight, seat: number) => c.log?.find((l) => l.seat === seat);
export const saidIn = (c: Sight, scene: number) => (c.log ?? []).filter((l) => l.scene === scene);
export const canTell = (p: PublicState, seat: number) =>
  p.phase === 'day' && !!p.seats[seat]?.joined && !!p.seats[seat]?.alive && !p.blackout && !p.revenge;
export const sightKey = (c: Sight, day: number) => (c.token + day) % 100;

export interface Overlap {
  lines: SightLine[];
  /** 말한 사람 모두가 댄 얼굴. 둘 이상 말했을 때만 뜻이 있다. */
  shared: number[];
  /** 얼굴마다 몇 명이 댔는지, 많은 순서. */
  tally: { seat: number; by: number }[];
}
export function overlap(c: Sight, scene: number): Overlap {
  const lines = saidIn(c, scene);
  const by = new Map<number, number>();
  for (const l of lines) for (const f of l.faces) by.set(f, (by.get(f) ?? 0) + 1);
  const tally = [...by].map(([seat, n]) => ({ seat, by: n })).sort((a, b) => b.by - a.by || a.seat - b.seat);
  return { lines, tally, shared: lines.length > 1 ? tally.filter((t) => t.by === lines.length).map((t) => t.seat) : [] };
}

const hasEnd = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 > 0;
};
const and = (names: string[]) => names.reduce((a, b) => a + (hasEnd(a) ? '이랑 ' : '랑 ') + b);
/** "하늘이랑 바다가" */
export const subject = (names: string[]) => and(names) + (hasEnd(names[names.length - 1] ?? '') ? '이' : '가');

/** "서재를", "온실을" */
export const withObject = (word: string) => word + (hasEnd(word) ? '을' : '를');

/** 채팅에 올라가는 한마디. 앞사람 말과 겹치는지까지 사람 말투로 잇는다. */
export function sayLine(p: PublicState, c: Sight, line: SightLine): string {
  const spot = placeOf(c, line.scene);
  const name = (i: number) => p.seats[i]?.name ?? '';
  const mine = line.faces.map(name).join(', ');
  const before = saidIn(c, line.scene).filter((l) => l.seat !== line.seat);
  if (!before.length) return `어젯밤 ${spot.name}에서 누가 ${spot.did} 걸 봤어요. ${mine}, 이 셋 중 한 명 같았어요.`;
  const same = line.faces.filter((f) => before.every((l) => l.faces.includes(f)));
  if (same.length) return `저도 ${spot.name}에서 봤어요! 저는 ${mine} 중 한 명 같았는데, ${subject(same.map(name))} 겹치네요.`;
  // 모두와 겹치지는 않아도 누구 말에 가까운지는 짚는다. 그래야 혼자 딴말을 한 사람이 드러난다.
  const near = before.map((l) => ({ seat: l.seat, by: l.faces.filter((f) => line.faces.includes(f)).length })).sort((a, b) => b.by - a.by)[0];
  if (near.by) return `저도 ${spot.name}에서 봤어요. ${mine} 중 한 명이었으니, 저는 ${name(near.seat)} 님 말에 더 가까워요.`;
  return `저도 ${spot.name}에 있었는데 좀 달라요. 제가 본 사람은 ${mine} 중 한 명이었어요.`;
}

/** 방장 기기만 처리한다. 폰은 "본 대로/둘러대기"만 보내고, 얼굴은 방장이 비밀 카드에서 꺼낸다. */
export function tellSight(s: GameState, seat: number, id: number, choice: number, now: number): ActionResult {
  const p = s.public, c = p.sight, b = s.secret.sight, card = b?.cards['s' + seat];
  const reject = (error: string) => ({ state: s, error });
  if (!c || !b || !card || !canTell(p, seat) || id !== sightKey(c, p.day)) return reject('낮 토론 때만 말할 수 있어요.');
  if (saidBy(c, seat)) return reject('이미 말했어요. 이제 다른 사람 이야기를 들어 봐요.');
  const faces = choice === TRUE_WORDS ? card.faces : choice === FALSE_WORDS ? card.fake : undefined;
  if (!faces) return reject('다시 골라 주세요.');
  const line: SightLine = { seat, scene: card.scene, day: p.day, faces };
  const bot: BotLine = { seat, at: now, key: 'day:' + p.day, tag: 'sight', text: sayLine(p, c, line) };
  const liars = choice === FALSE_WORDS ? [...(b.liars ?? []), seat] : b.liars;
  return {
    state: {
      ...s,
      secret: { ...s.secret, sight: { ...b, ...(liars ? { liars } : {}) } },
      public: { ...p, sight: { ...c, log: [...(c.log ?? []), line] }, botTalk: [...(p.botTalk ?? []), bot].slice(-80) },
    },
  };
}

/** AI는 공개된 말과 자기 카드만 본다. 같은 장면을 본 사람이 말을 꺼내면 곧 잇는다. */
export function sightTurn(s: GameState, seat: number, now: number, rng: Rng): GameState {
  const c = s.public.sight, card = s.secret.sight?.cards['s' + seat];
  if (!c || !card || !canTell(s.public, seat) || saidBy(c, seat)) return s;
  let choice = TRUE_WORDS;
  if (card.fake) {
    // 본 대로 말하면 동료가 드러난다. 다만 앞사람 말과 하나도 안 맞을 거짓말은 되도록 피한다.
    const before = saidIn(c, card.scene);
    const fits = before.length === 0 || before.some((l) => l.faces.some((f) => card.fake!.includes(f)));
    if (!card.faces || rng() < (fits ? 0.75 : 0.45)) choice = FALSE_WORDS;
  }
  return tellSight(s, seat, sightKey(c, s.public.day), choice, now).state;
}
export const sightWaiting = (s: GameState, seat: number): boolean => {
  const c = s.public.sight, card = s.secret.sight?.cards['s' + seat];
  return !!c && !!card && !saidBy(c, seat) && saidIn(c, card.scene).length > 0;
};

/** 의심 저울에 얹을 무게. 겹치는 얼굴을 의심하고, 내가 본 것과 하나도 안 맞는 사람을 의심한다. */
export function sightSuspicion(s: GameState, seat: number, target: number): number {
  const c = s.public.sight, card = s.secret.sight?.cards['s' + seat];
  if (!c || !card) return 0;
  const mafia = s.secret.roles[seat] === 'mafia';
  let w = 0;
  if (!mafia && card.faces?.includes(target)) w += 0.7;
  c.scenes.forEach((_, g) => {
    const { lines, tally, shared } = overlap(c, g);
    const by = tally.find((t) => t.seat === target)?.by ?? 0;
    if (lines.length > 1 && by > 1) w += shared.includes(target) ? 1.6 : 0.6;
    // 겹친 얼굴 가운데 마피아가 아니라고 밝혀진(떠난) 사람이 있으면 남은 쪽이 더 수상하다.
    if (shared.includes(target) && shared.some((i) => i !== target && !s.public.seats[i]?.alive && s.public.seats[i]?.deadRole !== 'mafia')) w += 2;
    const words = lines.find((l) => l.seat === target);
    if (!words) return;
    const mine = !mafia && card.scene === g ? card.faces : undefined;
    if (mine && !words.faces.some((f) => mine.includes(f))) w += 3;
    else if (lines.length > 1 && lines.every((l) => l === words || !l.faces.some((f) => words.faces.includes(f)))) w += 1.2;
  });
  return w;
}
