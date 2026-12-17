import type { ActionResult, GameState, PublicState } from './types';
import {
  angles,
  badgeRole,
  bitAt,
  deed,
  duties,
  events,
  jobs,
  missions,
  occupations,
  rooms,
  seasons,
  stages,
  stories,
  thiefCount,
  trait,
  traits,
} from './diamond-story';

export interface Guest {
  seat: number;
  job: number;
  look: number;
}
export interface Proof {
  trail: number;
  part: number;
  value: number;
  room: number;
}
export interface Statement extends Proof {
  actor: number;
  day: number;
}
export interface RecordLine {
  day: number;
  text: string;
  actor?: number;
  to?: number;
  kind: string;
  proof?: Proof;
}
interface Reveal extends Guest {
  badge: number;
  thief: number;
  route: string[];
  saw: string;
  witness: number;
  title: string;
  bonus: boolean;
}
export interface Diamond {
  id: number;
  scenario: number;
  stage: number;
  crew: Guest[];
  count: number;
  rooms: number[];
  lines: RecordLine[];
  statements: Statement[];
  proofs: Proof[];
  suspect?: number;
  cast: number;
  arrest?: number;
  marks: Record<string, number>;
  effect?: { kind: number; until: number; room: number; smudge?: number };
  reveal?: Reveal[];
  finale?: string[];
}
interface Card {
  seat: number;
  badge: number;
  start: number;
  exit: number;
  partner: number;
  witness: number;
  angle: number;
  trail: number;
  first: number;
  thief: number;
  notes: string[];
  action?: number;
  skill?: number;
  found?: Proof;
  markCount?: number;
  report?: boolean;
  asked?: number;
  support?: number;
  spoken?: number;
  rebut?: number;
  defense?: number;
  confessed?: boolean;
  challenged?: number;
  mission: number;
  missionRoom: number;
  won?: boolean;
  guard?: number;
  answer?: number;
  question?: number;
  reply?: number;
  delay?: number;
  claimedDay?: number;
}
export interface PreviousDeal {
  thieves: number[];
  scenario: number;
  cards: Record<string, string>;
}
export interface Backroom {
  thieves: number[];
  cards: Record<string, Card>;
  votes: Record<string, number>;
  used?: boolean;
  remove?: number;
  removalUsed?: boolean;
  evidence: string[];
  nextBot?: number;
  seen: string[];
  recent: PreviousDeal;
}
export interface FileHand extends Card {
  id: number;
  route: string[];
  saw: string;
  sign: Proof;
  team?: number[];
  objective?: string;
  power?: boolean;
  canRemove?: boolean;
  ballot?: number;
  caught?: boolean;
}
const key = (i: number) => 's' + i;
export const active = (p: PublicState, i: number) => !!(p.seats[i]?.joined && p.seats[i]?.alive);
export const guest = (c: Diamond, i: number) => c.crew.find((g) => g.seat === i)!;
const name = (s: GameState, i: number) => s.public.seats[i].name;
const pick = (n: number, rng: () => number) => Math.floor(rng() * n);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
function mix<T>(xs: readonly T[], rng: () => number) {
  const result = xs.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = pick(i + 1, rng);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
const card = (s: GameState, i: number) => s.secret.file!.cards[key(i)];
function add(s: GameState, kind: string, text: string, actor?: number, to?: number) {
  const line: RecordLine = {
    day: s.public.day,
    kind,
    text,
    ...(actor != null ? { actor } : {}),
    ...(to != null ? { to } : {}),
  };
  s.public.file!.lines.push(line);
  return line;
}
export const last = (c: Diamond, i: number) =>
  c.statements
    .slice()
    .reverse()
    .find((r) => r.actor === i);
export const proofId = (r: Proof) => r.trail * 4 + r.part;
export const visible = (c: Diamond) => c.proofs.filter((q) => proofId(q) !== c.effect?.smudge);
export const disagrees = (r: Proof, q: Proof) => proofId(r) === proofId(q) && r.value !== q.value;
export const fits = (g: Guest, r: Proof) => bitAt(g.look, r.part) === r.value;
export const possible = (c: Diamond, t: number) =>
  c.crew.filter((g) => visible(c).every((r) => r.trail !== t || fits(g, r)));
export const describe = (q: Proof) => duties[q.trail] + ' · ' + traits[q.part][q.value];
export const account = (q: Proof) => {
  const what = traits[q.part][q.value];
  const text = [
    what + '이 보였어요.',
    what + '을 썼어요.',
    '초대장에 ' + what + '이 찍혀 있었어요.',
    what + '로 빠져나갔어요.',
  ];
  return duties[q.trail] + ' 말이에요. ' + text[q.part];
};
// Each piece of evidence has its own testimony history. A later day never
// erases the witness's earlier recollection of a different detail.
export function testimony(c: Diamond, t: number) {
  const entries = new Map<string, Statement>();
  for (const row of c.statements) if (row.trail === t) entries.set(row.actor + '-' + row.part, row);
  return [...entries.values()];
}
export function compareWitnesses(c: Diamond, t: number) {
  const record = testimony(c, t);
  const consensus = range(4).flatMap((part) => {
    if (visible(c).some((r) => r.trail === t && r.part === part)) return [];
    const votes = record.filter((r) => r.part === part);
    if (votes.length < 2 || votes.some((r) => r.value !== votes[0].value)) return [];
    return [votes[0]];
  });
  return { consensus, pool: possible(c, t).filter((g) => consensus.every((r) => fits(g, r))) };
}
// A rebuttal must cite a visible proof or the speaker's own contradictory statement.
export function challenge(c: Diamond, by: number, to: number) {
  const mine = last(c, by),
    other = last(c, to);
  if (!other || by === to) return;
  const evidence = visible(c).find((q) => disagrees(q, other));
  if (evidence) return { other, basis: evidence, source: '현장 물증' };
  if (mine && disagrees(mine, other)) return { other, basis: mine, source: '제 목격담' };
  return;
}
export const researchable = (day: number, part: number) => part <= day;
const trailRoom = (c: Diamond, t: number, a: number) => c.rooms[(t * 2 + a) % 6];
function fact(s: GameState, t: number, a: number): Proof {
  const c = s.public.file!,
    i = s.secret.file!.thieves[t];
  return { trail: t, part: a, value: bitAt(guest(c, i).look, a), room: trailRoom(c, t, a) };
}
function route(s: GameState, i: number) {
  const c = s.public.file!,
    g = guest(c, i),
    m = card(s, i);
  return [
    rooms[m.start] + '에서 ' + name(s, m.partner) + ' 님과 초대장을 확인했다.',
    jobs[g.job][4] + '에서 ' + jobs[g.job][1],
    '중앙홀 · ' + (m.thief >= 0 ? deed[m.thief] : angles[m.angle] + '에서 소란을 지켜봤다.'),
    trait(g.look, 3) + '로 나가 ' + rooms[m.exit] + '에 들렀다.',
  ];
}
function saw(s: GameState, m: Card) {
  const c = s.public.file!,
    target = guest(c, m.witness);
  return (
    '23:58 · ' + jobs[target.job][4] + ' 앞을 지나가다 ' + name(s, m.witness) + ' 님을 봤다. ' + jobs[target.job][1]
  );
}
export function handFor(s: GameState, i: number): FileHand | undefined {
  const b = s.secret.file,
    c = s.public.file,
    m = b?.cards[key(i)];
  if (!b || !c || !m) return;
  const sign = fact(s, m.trail, (m.first + s.public.day - 1) % 4);
  const objective = missions[m.mission] + (m.mission === 5 ? ' · ' + rooms[m.missionRoom] : '');
  return {
    ...m,
    id: c.id,
    route: route(s, i),
    saw: saw(s, m),
    sign,
    ...(m.thief >= 0
      ? {
          team: b.thieves.slice(),
          objective,
          power: !!m.won && !b.used,
          canRemove:
            !!c.effect?.until && !b.removalUsed && b.remove == null && s.public.alive >= 5 && c.stage === 0,
        }
      : {}),
    ...(b.votes[key(i)] != null ? { ballot: b.votes[key(i)] } : {}),
    caught: !active(s.public, i),
  };
}
// RTDB omits empty lists and may return numerically keyed maps.
const list = <T>(rows: T[] | undefined): T[] => Object.values(rows ?? {});
export function normalizeFile(p: PublicState, b?: Backroom) {
  const c = p.file;
  if (!c) return;
  c.lines = list(c.lines);
  c.proofs = list(c.proofs);
  c.statements = list(c.statements);
  c.crew = list(c.crew);
  c.rooms = list(c.rooms);
  c.marks ??= {};
  if (c.reveal) c.reveal = list(c.reveal).map((g) => ({ ...g, route: list(g.route) }));
  if (c.finale) c.finale = list(c.finale);
  if (!b) return;
  b.thieves = list(b.thieves);
  b.recent.thieves = list(b.recent.thieves);
  b.votes ??= {};
  b.evidence = list(b.evidence);
  b.seen = list(b.seen);
  for (const m of Object.values(b.cards)) m.notes = list(m.notes);
}
export function restoreHand(h: FileHand): FileHand {
  return { ...h, notes: list(h.notes), route: list(h.route), ...(h.team ? { team: list(h.team) } : {}) };
}
function stage(s: GameState, n: number, now: number) {
  const p = s.public,
    c = p.file!,
    b = s.secret.file!;
  let seconds = [p.day === 1 ? 145 : 115, 32, 35, 32, 30, 12][n];
  if (p.config.soloLevel === 'easy') seconds *= 2;
  if (p.config.soloLevel && !active(p, 0)) seconds = Math.min(seconds, n === 0 ? 25 : 12);
  c.stage = n;
  c.cast = 0;
  b.votes = {};
  p.nextReady = p.seats.map(() => false);
  p.phase = 'day';
  p.caption = stages[n];
  p.subcaption = seasons[p.day - 1];
  p.phaseAt = now;
  p.phaseDurationMs = seconds * 1000;
  p.phaseEndsAt = now + p.phaseDurationMs;
  b.nextBot = now + (n === 0 ? 4000 : 1400);
}
function expose(s: GameState, proof: Proof, actor?: number) {
  const c = s.public.file!;
  if (c.effect?.smudge === proofId(proof)) delete c.effect.smudge;
  if (c.proofs.some((q) => proofId(q) === proofId(proof))) return;
  c.proofs.push(proof);
  for (const m of Object.values(s.secret.file!.cards)) {
    if (m.found && proofId(m.found) === proofId(proof)) delete m.found;
  }
  add(s, 'proof', rooms[proof.room] + '에서 확인한 기록　' + describe(proof), actor).proof = proof;
}
function openTurn(s: GameState, now: number) {
  const p = s.public,
    c = p.file!,
    b = s.secret.file!;
  delete c.suspect;
  delete c.arrest;
  delete c.effect;
  c.marks = {};
  delete b.remove;
  b.used = false;
  b.seen = [];
  stage(s, 0, now);
  if (p.day === 1)
    add(s, 'story', stories[c.scenario][0] + ' 전시함이 열렸어요. 자정의 다이아몬드가 사라졌습니다.');
  const evidence = [
    '전시대 근처에서 리본을 발견했어요. 가면에 얽힌 기록을 찾아보세요.',
    stories[c.scenario][2] + ' 덕에 그날의 가면을 확인했어요. 초대장의 봉인도 조사해요.',
    '발자국이 두 갈래로 나뉘어요. 통로를 본 사람을 찾거나 남은 방을 조사하세요.',
    '봉인 조각을 복원했어요. 마지막으로 출구 기록과 증언을 대조하세요.',
  ];
  add(s, 'story', seasons[p.day - 1] + ' · ' + evidence[p.day - 1]);
  const part = [0, 1, -1, 2][p.day - 1];
  if (part >= 0) for (let t = 0; t < c.count; t++) expose(s, fact(s, t, part));
  for (const m of Object.values(b.cards)) {
    m.markCount = 0;
    delete m.action;
    delete m.skill;
    delete m.guard;
    if (m.delay === p.day) {
      m.action = -1;
      note(m, p.day, '인파에서 빠져나오느라 이번 현장 조사는 놓쳤어요. 직업 능력은 쓸 수 있어요.');
    }
    if (p.day > 1 && !m.won) {
      m.mission = (m.mission + 1 + (c.scenario % 2)) % missions.length;
      m.missionRoom = (m.missionRoom + 1) % 6;
      if (p.day === 4 && (m.mission === 2 || m.mission === 5)) m.mission = 1;
    }
  }
}
export function dealDiamond(s: GameState, seats: number[], rng: () => number, now: number, prev?: PreviousDeal) {
  const p = s.public,
    n = seats.length,
    count = thiefCount(n);
  // Rotate the whole crew, even if a deterministic RNG repeats its sequence.
  const order = mix(seats, rng);
  const thieves = order.filter((i) => !prev?.thieves.includes(i)).slice(0, count);
  const scenario = mix(
    range(stories.length).filter((i) => i !== prev?.scenario),
    rng,
  )[0];
  // Invite at least two people in each ribbon/mask combination in use.
  // Even a confirmed mask plus the ribbon cannot convict a guest alone.
  const styles = mix(range(4), rng).slice(0, Math.min(4, Math.floor(n / 2)));
  const outfits = styles.map((low) => mix(range(4), rng).map((high) => low + high * 4));
  const looks = mix(
    range(n).map((k) => outfits[k % styles.length][Math.floor(k / styles.length)]),
    rng,
  );
  const deck = mix(occupations, rng).map((group) => group[pick(group.length, rng)]);
  const crew = seats.map((seat, j) => ({ seat, job: deck[j], look: looks[j] }));
  const c: Diamond = {
    id: now + pick(10000, rng),
    scenario,
    stage: 0,
    count,
    crew,
    rooms: mix(range(6), rng),
    lines: [],
    statements: [],
    proofs: [],
    marks: {},
    cast: 0,
  };
  const recent: PreviousDeal = { thieves, scenario, cards: {} };
  const b: Backroom = { thieves, cards: {}, votes: {}, evidence: [], seen: [], recent };
  p.file = c;
  s.secret.file = b;
  p.day = 1;
  p.alive = n;
  const people = mix(seats, rng),
    start = mix(range(6), rng),
    views = mix(range(15), rng);
  const special = mix([1, 2, ...(n >= 5 ? [3] : []), ...(n >= 6 ? [4] : [])], rng);
  const civilians = order.filter((i) => !thieves.includes(i));
  people.forEach((i, k) => {
    const g = guest(c, i),
      thief = thieves.indexOf(i);
    const old = prev?.cards[key(i)]?.split(',').map(Number);
    if (old && jobs[old[3]]?.[0] === jobs[g.job][0]) {
      const swap = crew.find(
        (other) =>
          other.seat !== i && jobs[Number(prev?.cards[key(other.seat)]?.split(',')[3])]?.[0] !== jobs[g.job][0],
      );
      if (swap) [swap.job, g.job] = [g.job, swap.job];
    }
    const badge = thief >= 0 ? pick(5, rng) : (special[civilians.indexOf(i)] ?? 0);
    s.secret.roles[i] = thief >= 0 ? 'mafia' : badgeRole[badge];
    const pairIndex = Math.min(Math.floor(k / 2), Math.floor(n / 2) - 1);
    const partner = people[k + 1 < people.length && k % 2 === 0 ? k + 1 : k - 1];
    const entry = start[pairIndex % 6];
    let exit = (g.look >> 3) * 3 + pick(3, rng);
    const angle = views[k];
    let first = ((Math.floor(k / count) + scenario) % 3) + 1;
    if (old?.[0] === entry && old[1] === exit) exit = (g.look >> 3) * 3 + ((exit + 1) % 3);
    if (old?.[2] === first) first = (first % 3) + 1;
    recent.cards[key(i)] = [entry, exit, first].join(',');
    b.cards[key(i)] = {
      seat: i,
      badge,
      thief,
      start: entry,
      partner,
      exit,
      witness: people[(k + 1) % n],
      angle,
      trail: k % count,
      first,
      notes: [],
      mission: (k + scenario) % missions.length,
      missionRoom: start[k % 6],
    };
  });
  for (const g of crew) recent.cards[key(g.seat)] += ',' + g.job;
  openTurn(s, now);
}

// 2 bounded numbers fit the room's authenticated player channel. A fresh
// stage rejects delayed taps from the previous ballot.
export function filePick(p: PublicState, act: number) {
  const v = ((p.file!.id + (p.day - 1) * 6 + p.file!.stage) % 40) * 250 + act;
  return { id: Math.floor(v / 100), choice: v % 100 };
}
export function readFilePick(p: PublicState, id: number, choice: number) {
  if (!Number.isInteger(id) || !Number.isInteger(choice) || id < 0 || id > 99 || choice < 0 || choice > 99)
    return -1;
  const v = id * 100 + choice,
    op = v % 250;
  return filePick(p, op).id === id ? op : -1;
}
export const marksFor = (c: Diamond, i: number) => Object.values(c.marks).filter((t) => t === i).length;
function reward(s: GameState, finishing = false) {
  const p = s.public,
    c = p.file!,
    b = s.secret.file!,
    today = c.lines.filter((l) => l.day === p.day);
  for (const i of b.thieves) {
    const m = card(s, i);
    if (!active(p, i) || m.won || b.used) continue;
    const mine = last(c, i);
    const won = [
      c.crew.some((g) => active(p, g.seat) && !b.thieves.includes(g.seat) && marksFor(c, g.seat) >= 2),
      today.some((l) => l.kind === 'agree' && l.to === i && !b.thieves.includes(l.actor!)),
      c.suspect != null && !b.thieves.includes(c.suspect),
      mine?.day === p.day && testimony(c, mine.trail).some((x) => x.actor !== i && disagrees(x, mine)),
      today.some(
        (l) =>
          l.kind === 'mark' &&
          l.to === i &&
          l.actor != null &&
          c.marks[key(l.actor)] != null &&
          c.marks[key(l.actor)] !== i,
      ),
      finishing && !b.seen.includes('room' + m.missionRoom),
    ][m.mission];
    if (won) {
      m.won = true;
      b.evidence.push(
        p.day +
          '턴 · ' +
          name(s, i) +
          ' — ' +
          missions[m.mission] +
          (m.mission === 5 ? ' (' + rooms[m.missionRoom] + ')' : '') +
          ' 성공',
      );
    }
  }
}
function note(m: Card, day: number, text: string) {
  m.notes.push(day + '턴 · ' + text);
}
function trailRecord(s: GameState, i: number) {
  const m = card(s, i),
    g = guest(s.public.file!, i);
  return name(s, i) + ' 님 · 23:50 ' + rooms[m.start] + ' / 00:04 ' + trait(g.look, 3) + ' → ' + rooms[m.exit];
}
export const dark = (c: Diamond, now: number) => c.effect?.kind === 0 && c.effect.until > now;
const valid = (c: Diamond, i: number) => c.crew.some((g) => g.seat === i);
function search(s: GameState, m: Card, op: number, now: number): string | undefined {
  const p = s.public,
    c = p.file!,
    b = s.secret.file!,
    i = m.seat,
    skill = op >= 190;
  const to = op - (skill ? 190 : op >= 80 ? 80 : op >= 65 ? 65 : op >= 50 ? 50 : op >= 35 ? 35 : 20);
  if (c.stage !== 0 || dark(c, now)) return '조사 시간이 아니에요.';
  if (skill ? m.skill != null : m.action != null) return '이번 턴 기회를 사용했어요.';
  const lens = skill && m.badge === 3;
  if (op >= 20 && (lens ? to >= c.count : !valid(c, to))) return '참가자를 선택해 주세요.';
  if (skill) {
    if (m.badge === 0) note(m, p.day, '이웃의 기억 · ' + saw(s, card(s, to)));
    if (m.badge === 1) note(m, p.day, '경찰의 출입 대장 · ' + trailRecord(s, to));
    if (m.badge === 2) {
      if (!active(p, to)) return '현장에 있는 사람만 보호해요.';
      m.guard = to;
      note(m, p.day, name(s, to) + ' 님을 보호해요.');
    }
    if (m.badge === 3) {
      const t = to;
      const part = [1, 2, 3, 0].find(
        (a) => researchable(p.day, a) && !c.proofs.some((q) => q.trail === t && q.part === a),
      );
      if (part == null) return '이번 턴 이 사람의 기록은 모두 확인했어요.';
      else {
        if (m.found) return '먼저 가지고 있는 물증을 공개해 주세요.';
        m.found = fact(s, t, part);
        note(m, p.day, '돋보기 분석 · ' + describe(m.found));
      }
    }
    if (m.badge === 4)
      add(s, 'record', name(s, to) + ' 님의 소지품을 확인했어요. ' + jobs[guest(c, to).job][3], i, to);
    m.skill = op;
    return;
  }
  if (op < 16) {
    const room = op - 10;
    if (c.effect?.kind === 2 && c.effect.room === room) return '경보기 때문에 출입할 수 없어요.';
    b.seen.push('room' + room);
    const ruined = c.proofs.find((q) => proofId(q) === c.effect?.smudge && q.room === room);
    if (ruined) {
      expose(s, ruined, i);
      add(s, 'record', rooms[room] + '의 훼손된 기록을 복원했어요.', i);
    } else {
      const all = range(c.count).flatMap((t) => range(4).map((a) => fact(s, t, a)));
      const found = all.find(
        (q) => q.room === room && researchable(p.day, q.part) && !c.proofs.some((r) => proofId(q) === proofId(r)),
      );
      if (found) {
        if (m.found) return '먼저 가지고 있는 물증을 공개해 주세요.';
        m.found = found;
        note(m, p.day, rooms[room] + '에서 찾은 단서 · ' + describe(found));
      } else {
        const visitors = c.crew.filter((g) => card(s, g.seat).exit === room);
        note(
          m,
          p.day,
          rooms[room] + ' · 00:04 방문 기록　' + (visitors.map((g) => name(s, g.seat)).join(', ') || '없음'),
        );
      }
    }
  } else if (op < 35) note(m, p.day, trailRecord(s, to));
  else if (op < 50) {
    const other = card(s, to);
    add(
      s,
      'record',
      '23:50 ' +
        rooms[other.start] +
        ' · ' +
        name(s, to) +
        ' 님과 ' +
        name(s, other.partner) +
        ' 님이 함께 있었어요.',
      i,
      to,
    );
  } else if (op < 65) {
    if (i === to || !active(p, to)) return '다른 사람을 골라 주세요.';
    const g = guest(c, to);
    add(
      s,
      'ask',
      name(s, to) +
        ' 님, 23:57에 ' +
        jobs[g.job][4] +
        '에서 이런 일을 했다고요? “' +
        jobs[g.job][1] +
        '” 이유를 말해 줄래요?',
      i,
      to,
    );
    card(s, to).asked = p.day;
  } else if (op < 80) {
    if (!active(p, to)) return '현장에 있는 사람만 보호해요.';
    m.guard = to;
    note(m, p.day, name(s, to) + ' 님을 소동에서 보호해요.');
  } else {
    note(m, p.day, '보관함 기록 · ' + name(s, to) + ' 님이 맡긴 물건은 ‘' + jobs[guest(c, to).job][3] + '’입니다.');
  }
  m.action = op;
}
function trouble(s: GameState, m: Card, kind: number, now: number): string | undefined {
  const p = s.public,
    b = s.secret.file!,
    c = p.file!;
  if (m.thief < 0 || !m.won || b.used || c.stage !== 0 || kind < 0 || kind >= events.length)
    return '아직 소동을 일으킬 수 없어요.';
  const room = m.missionRoom,
    until = Math.min(p.phaseEndsAt!, now + (kind === 0 ? 10000 : 15000));
  c.effect = { kind, room, until };
  if (kind === 1) p.phaseEndsAt = Math.min(p.phaseEndsAt!, Math.max(now + 15000, p.phaseEndsAt! - 15000));
  if (kind === 3) c.effect.smudge = proofId(c.proofs.at(-1)!);
  if (kind === 4) {
    const fake = fact(s, m.thief, (p.day + 1) % 4);
    fake.value ^= 1;
    add(s, 'rumor', '익명 제보 · ' + account(fake) + ' (미확인)');
  }
  if (kind === 5) {
    const target = c.crew
      .map((g) => g.seat)
      .filter((i) => active(p, i) && !b.thieves.includes(i))
      .sort((a, b) => marksFor(c, b) - marksFor(c, a))[0];
    if (target == null || p.day === 4) return '다음 턴이 있을 때만 사용할 수 있어요.';
    card(s, target).delay = p.day + 1;
    add(
      s,
      'event',
      name(s, target) + ' 님이 밀려났어요. 이번 턴에 보호하면 다음 조사를 지킬 수 있어요.',
      undefined,
      target,
    );
  }
  b.used = true;
  m.won = false;
  add(s, 'event', events[kind][0] + ' · ' + events[kind][1] + (kind === 2 ? '　' + rooms[room] : ''));
  add(s, 'trace', '소동 현장의 흔적 · ' + trait(guest(c, m.seat).look, (p.day + 1) % 3) + ' 장식 조각을 주웠어요.');
  b.evidence.push(p.day + '턴 · ' + name(s, m.seat) + ' — ' + events[kind][0]);
}
export function fileAction(state: GameState, i: number, op: number, now: number): ActionResult {
  const reject = (error: string) => ({ state, error });
  if (
    state.public.phase !== 'day' ||
    !state.public.file ||
    !state.secret.file?.cards[key(i)] ||
    !state.public.seats[i]?.joined ||
    !Number.isInteger(op) ||
    op < 0 ||
    op > 225
  )
    return reject('지금은 할 수 없어요.');
  if (now >= (state.public.phaseEndsAt ?? 0)) return reject('이미 마감된 단계예요.');
  const s = structuredClone(state),
    p = s.public,
    c = p.file!,
    b = s.secret.file!,
    m = card(s, i);
  const day = p.day,
    n = c.stage,
    me = name(s, i),
    j = jobs[guest(c, i).job],
    talk = [0, 2, 3].includes(n);
  const sign = fact(s, m.trail, (m.first + day - 1) % 4);
  const say = (kind: string, text: string, to?: number) => add(s, kind, text, i, to);
  if (!active(p, i)) {
    if (op < 175 || op >= 190 || m.report || m.thief >= 0 || !active(p, op - 175) || !talk)
      return reject('현장을 떠나 직접 참여할 수 없어요.');
    const target = op - 175;
    add(s, 'report', '경찰서 익명 보고서 · ' + trailRecord(s, target) + ' · ' + jobs[guest(c, target).job][3]);
    m.report = true;
  } else if (op < 2) {
    if (!talk || m.spoken === day) return reject('한 턴에 한 번 증언할 수 있어요.');
    const q = { ...sign, actor: i, day, value: sign.value ^ op };
    c.statements.push(q);
    m.spoken = day;
    say('tell', angles[m.angle] + '에서 ' + stories[c.scenario][1] + ' 모습을 봤어요. ' + account(q));
  } else if (op === 2) {
    if (!talk || m.claimedDay === day) return reject('오늘 본 행동을 이미 말했어요.');
    say('saw', saw(s, m), m.witness);
    card(s, m.witness).asked = day;
    m.claimedDay = day;
  } else if (op >= 3 && op <= 5) {
    if (!talk || (m.answer === day && op !== 3)) return reject('이미 답했어요.');
    if (op === 3) {
      if (m.confessed) return reject('이미 사정을 털어놨어요.');
      m.confessed = true;
      say('admit', '사실대로 말할게요. ' + j[1] + ' ' + j[2] + ' 증거는 ‘' + j[3] + '’입니다.');
    } else if (m.asked !== day || m.confessed) return reject('추궁받은 행동이 없어요.');
    else if (op === 4) say('answer', '“' + j[1] + '” 맞아요. 하지만 이유까지 말할 순 없어요.');
    else {
      const elsewhere = rooms[m.start] === j[4] ? rooms[(m.start + 1) % rooms.length] : rooms[m.start];
      say('answer', '잘못 보신 거예요. 그때 저는 ' + elsewhere + '에 있었어요.');
      b.evidence.push(
        day + '턴 · ' + me + ' 님이 말한 ' + elsewhere + ' 알리바이와 달리, 실제로는 ' + j[4] + '에 있었어요.',
      );
    }
    m.answer = day;
  } else if (op === 6) {
    if (!talk || m.rebut === day || !last(c, i) || last(c, i)!.day !== day)
      return reject('이번 턴에 먼저 증언해 주세요.');
    const q = { ...sign, actor: i, day, value: 1 - last(c, i)!.value };
    c.statements.push(q);
    m.rebut = day;
    say('correct', '정정할게요. ' + account(q));
  } else if (op === 7) {
    if (!talk || !m.found) return reject('공개할 조사 결과가 없어요.');
    expose(s, m.found, i);
    delete m.found;
  } else if ((op >= 10 && op < 16) || (op >= 20 && op < 95) || (op >= 190 && op <= 204)) {
    const error = search(s, m, op, now);
    if (error) return reject(error);
  } else if (op >= 100 && op < 115) {
    const to = op - 100;
    if (!talk || i === to || !active(p, to) || c.marks[key(i)] === to || (m.markCount ?? 0) >= 2)
      return reject('의심 표시는 턴마다 두 번까지 가능해요.');
    c.marks[key(i)] = to;
    m.markCount = (m.markCount ?? 0) + 1;
    say('mark', name(s, to) + ' 님의 동선이 수상해요.', to);
  } else if (op >= 115 && op < 130) {
    const to = op - 115;
    if (
      !talk ||
      i === to ||
      !active(p, to) ||
      m.support === day ||
      !c.lines.some((l) => l.actor === to && ['tell', 'saw', 'defend', 'admit', 'answer'].includes(l.kind))
    )
      return reject('다른 사람의 증언 한 개를 골라요.');
    const confirm = c.lines.some((l) => l.day === day && l.kind === 'defend' && l.actor === to && l.to === i);
    m.support = day;
    say(
      'agree',
      confirm
        ? '맞아요. 23:50에 ' + rooms[m.start] + '에서 ' + name(s, to) + ' 님과 함께 있었어요.'
        : name(s, to) + ' 님의 이야기를 믿어요.',
      to,
    );
  } else if (op >= 130 && op <= 145) {
    const to = op - 130;
    if (n !== 1 || to === i || (to !== 15 && !active(p, to)) || b.votes[key(i)] != null)
      return reject('지목을 다시 확인해 주세요.');
    b.votes[key(i)] = to;
    c.cast++;
  } else if (op >= 146 && op <= 149) {
    if (n !== 3 || c.suspect !== i || m.defense === day) return reject('최후의 변론 차례가 아니에요.');
    const conflict = c.statements.find(
      (x) => x.actor !== i && last(c, x.actor) === x && visible(c).some((q) => disagrees(x, q)),
    );
    if (op === 148 && !conflict) return reject('물증과 맞지 않는 증언이 아직 없어요.');
    if (op === 147 && !active(p, m.partner)) return reject('그 증인은 이미 현장을 떠났어요.');
    if (op === 149 && m.confessed) return reject('이미 공개한 비밀이에요.');
    if (op === 149) m.confessed = true;
    const line = [
      '제 물건을 확인해 주세요. ' + j[3] + '도 남아 있어요.',
      name(s, m.partner) + ' 님, 23:50에 ' + rooms[m.start] + '에서 함께 있었죠? 증언을 부탁해요.',
      conflict
        ? name(s, conflict.actor) +
          ' 님의 증언이 물증과 달라요. “' +
          describe(conflict) +
          '”이 맞는지 확인해 주세요.'
        : '',
      j[1] + ' ' + j[2],
    ][op - 146];
    m.defense = day;
    say('defend', line, op === 147 ? m.partner : undefined);
  } else if (op === 150 || op === 151) {
    if (n !== 4 || c.suspect === i || b.votes[key(i)] != null) return reject('체포 투표를 할 수 없어요.');
    b.votes[key(i)] = op;
    c.cast++;
  } else if (op >= 152 && op <= 157) {
    const error = trouble(s, m, op - 152, now);
    if (error) return reject(error);
  } else if (op >= 160 && op < 175) {
    const to = op - 160;
    if (
      n !== 0 ||
      !c.effect ||
      now >= c.effect.until ||
      m.thief < 0 ||
      p.alive < 5 ||
      !active(p, to) ||
      b.thieves.includes(to) ||
      b.remove != null ||
      b.removalUsed
    )
      return reject('지금은 실종 대상을 고를 수 없어요.');
    b.remove = to;
    b.removalUsed = true;
    b.evidence.push(day + '턴 · ' + me + ' — ' + name(s, to) + ' 님을 인파 속으로 유인');
  } else if (op >= 205 && op <= 207) {
    if (n !== 2 || c.suspect == null || c.suspect === i || m.question === day)
      return reject('심문에서 질문은 한 번씩만 할 수 있어요.');
    const suspect = c.suspect;
    const questions = [
      '그 행동을 설명할 물건이 있나요?',
      '자정이 지난 뒤 어디로 나갔나요?',
      '그때 또 누가 곁에 있었나요?',
    ];
    say('question', name(s, suspect) + ' 님, ' + questions[op - 205], suspect);
    m.question = day;
  } else if (op >= 208 && op <= 210) {
    if (
      n !== 2 ||
      c.suspect !== i ||
      m.reply === day ||
      !c.lines.some((l) => l.day === day && l.kind === 'question' && l.to === i)
    )
      return reject('질문을 받으면 한 번 답할 수 있어요.');
    const line = [
      '‘' + j[3] + '’을 보관함에 맡겼어요. 확인해 주세요.',
      '00:04에 ' + trait(guest(c, i).look, 3) + '로 나가 ' + rooms[m.exit] + '에 들렀어요.',
      saw(s, m) + ' 그분에게 제 얘기도 물어보세요.',
    ][op - 208];
    say('answer', line, op === 210 ? m.witness : undefined);
    m.reply = day;
  } else if (op >= 211 && op <= 225) {
    const to = op - 211,
      clash = challenge(c, i, to);
    if (!talk || !active(p, to) || !clash || m.challenged === day)
      return reject('다른 증언이나 물증과 엇갈리는 말을 한 번 반박할 수 있어요.');
    const { other, basis, source } = clash;
    say(
      'challenge',
      name(s, to) +
        ' 님, ' +
        duties[other.trail] +
        '의 ' +
        traits[other.part][other.value] +
        ' 말이에요. ' +
        source +
        '에 따르면 ' +
        traits[basis.part][basis.value] +
        '인데요?',
      to,
    );
    m.challenged = day;
  } else return reject('선택을 다시 확인해 주세요.');
  reward(s);
  return { state: s };
}

function remove(s: GameState, i: number, kind: 'arrest' | 'missing') {
  const p = s.public;
  p.seats[i].alive = false;
  p.alive--;
  p.seats[i].deadRole = s.secret.roles[i] === 'mafia' ? 'mafia' : 'citizen';
  add(
    s,
    kind,
    name(s, i) +
      ' 님이 ' +
      (kind === 'arrest' ? '경찰에 연행됐어요. ' : '인파 속에서 사라졌어요. ') +
      (card(s, i).thief < 0 ? '시민이었어요. 경찰서에서 기록을 분석합니다.' : '도둑 일당이었어요.'),
    undefined,
    i,
  );
}
function finish(s: GameState, now: number) {
  const p = s.public,
    c = p.file!,
    b = s.secret.file!;
  const free = b.thieves.filter((i) => active(p, i));
  p.phase = 'ended';
  p.phaseAt = now;
  p.phaseEndsAt = null;
  p.phaseDurationMs = 0;
  p.winner = free.length ? 'mafia' : 'town';
  p.caption = free.length ? '마지막 기차가 떠났다' : '다이아몬드를 되찾았다';
  p.winReason = free.length
    ? free.map((i) => name(s, i)).join(' · ') + ' 님이 보석을 들고 탈출했어요.'
    : '도둑 일당을 모두 붙잡았어요.';
  p.subcaption = p.winReason;
  p.revealedRoles = c.crew.map((g) => ({ seat: g.seat, role: s.secret.roles[g.seat]! }));
  const decisions = c.lines.filter((l) => l.kind === 'arrest' && l.to != null);
  const titles = ['명탐정', '완벽한 알리바이', '연기의 달인', '혼란의 설계자', '억울한 누명', '결정적 증인'];
  c.reveal = c.crew.map((g) => {
    const i = g.seat,
      m = card(s, i);
    const caught = decisions.some((l) => l.to === i);
    const deduction = c.lines.some(
      (l) =>
        l.actor === i && l.kind === 'mark' && b.thieves.includes(l.to!) && decisions.some((d) => d.to === l.to),
    );
    const title =
      m.thief >= 0
        ? free.includes(i)
          ? titles[2]
          : titles[3]
        : caught
          ? titles[4]
          : deduction
            ? titles[0]
            : c.lines.some((l) => l.actor === i && l.kind === 'proof')
              ? titles[5]
              : titles[1];
    return {
      ...g,
      badge: m.badge,
      thief: m.thief,
      route: route(s, i),
      saw: saw(s, m),
      witness: m.witness,
      title,
      bonus: !m.confessed && m.thief >= 0 === (p.winner === 'mafia'),
    };
  });
  const mistakes = c.statements.filter((x) => disagrees(x, fact(s, x.trail, x.part)));
  c.finale = [
    ...b.thieves.map((i, t) => duties[t] + ' — ' + name(s, i) + ' · ' + route(s, i)[3]),
    ...mistakes.map(
      (q) =>
        q.day +
        '턴 · ' +
        name(s, q.actor) +
        ' 님은 ' +
        traits[q.part][q.value] +
        '이라고 했지만 실제로는 ' +
        traits[q.part][1 - q.value] +
        '이었어요.',
    ),
    ...b.evidence,
    ...decisions.map(
      (l) =>
        l.day +
        '턴 · ' +
        name(s, l.to!) +
        ' 님 연행. ' +
        (b.thieves.includes(l.to!) ? '검거에 성공했어요.' : '무고한 시민이었어요. ' + jobs[guest(c, l.to!).job][2]),
    ),
    ...b.thieves.map((i, t) => {
      const day = range(p.day)
        .map((n) => n + 1)
        .find((d) => {
          const facts = c.lines.flatMap((l) => (l.day <= d && l.proof?.trail === t ? [l.proof] : []));
          return c.crew.filter((g) => facts.every((q) => fits(g, q))).length === 1;
        });
      return day
        ? day + '턴부터 공개 단서를 겹치면 ' + name(s, i) + ' 님만 남았어요.'
        : name(s, i) + ' 님의 단서가 다 모이기 전에 끝났어요.';
    }),
  ];
  return s;
}
export function fileLeave(s: GameState, now: number) {
  if (s.public.phase === 'ended') return s;
  const p = s.public,
    c = p.file!,
    b = s.secret.file!;
  for (const g of c.crew)
    if (!active(p, g.seat)) {
      delete b.votes[key(g.seat)];
      delete c.marks[key(g.seat)];
    }
  c.cast = Object.keys(b.votes).length;
  if (!b.thieves.some((i) => active(p, i)) || !p.alive) return finish(s, now);
  if (c.suspect != null && !active(p, c.suspect) && c.stage !== 5) stage(s, 5, now);
  return s;
}
function resolve(s: GameState, now: number) {
  const p = s.public,
    c = p.file!,
    b = s.secret.file!;
  let innocent = false;
  if (c.suspect != null && active(p, c.suspect)) {
    const yes = Object.values(b.votes).filter((v) => v === 150).length;
    const needed = Math.floor((p.alive - 1) / 2) + 1;
    add(
      s,
      'result',
      '체포 찬성 ' +
        yes +
        '표 · 필요 ' +
        needed +
        '표. ' +
        (yes >= needed ? '경찰이 출동했어요.' : '체포를 보류했어요.'),
    );
    if (yes >= needed) {
      c.arrest = c.suspect;
      innocent = !b.thieves.includes(c.suspect);
      remove(s, c.suspect, 'arrest');
    }
  }
  if (!b.thieves.some((i) => active(p, i))) return finish(s, now);
  for (const m of Object.values(b.cards))
    if (m.delay === p.day + 1 && Object.values(b.cards).some((g) => g.guard === m.seat)) {
      delete m.delay;
      add(s, 'result', name(s, m.seat) + ' 님을 보호해 다음 조사 기회를 지켰어요.');
    }
  if (b.remove != null && active(p, b.remove)) {
    const protectedBy = Object.values(b.cards).find((m) => m.guard === b.remove);
    if (protectedBy || innocent || p.alive <= 4)
      add(
        s,
        'result',
        protectedBy ? '보호 덕분에 실종을 막았어요.' : '경찰이 현장을 지켜 더는 아무도 사라지지 않았어요.',
      );
    else remove(s, b.remove, 'missing');
  }
  if (p.day === 4) return finish(s, now);
  stage(s, 5, now);
  return s;
}
export function fileAdvance(state: GameState, now: number, force = false): GameState {
  const pub = state.public,
    file = pub.file;
  if (!file || pub.phase !== 'day') return state;
  const n = file.stage,
    elapsed = now - (pub.phaseAt ?? now);
  const ready = pub.seats.filter((r, i) => r.joined && r.alive && pub.nextReady[i]).length;
  const done = n === 1 || n === 4 ? file.cast >= pub.alive - Number(n === 4) : ready === pub.alive;
  if (!force && now < (pub.phaseEndsAt ?? Infinity) && !(elapsed >= 3000 && done)) {
    if (file.effect?.until && now >= file.effect.until) {
      const copy = structuredClone(state);
      copy.public.file!.effect!.until = 0;
      return copy;
    }
    return state;
  }
  const s = structuredClone(state),
    p = s.public,
    c = p.file!,
    b = s.secret.file!;
  if (n === 0) {
    reward(s, true);
    if (c.effect) c.effect.until = 0;
    stage(s, 1, now);
  } else if (n === 1) {
    const tally = range(16)
      .map((i) => ({ i, count: Object.values(b.votes).filter((v) => v === i).length }))
      .filter((x) => x.i === 15 || active(p, x.i))
      .sort((a, b) => b.count - a.count);
    const best = tally[0];
    if (!best || best.i === 15 || !best.count || best.count === tally[1]?.count) {
      add(s, 'result', '표가 갈리거나 보류가 많아 이번 턴은 체포하지 않아요.');
      return resolve(s, now);
    }
    c.suspect = best.i;
    const voters = c.crew.filter((g) => b.votes[key(g.seat)] === best.i).map((g) => name(s, g.seat));
    b.evidence.push(p.day + '턴 · ' + voters.join(' · ') + ' → ' + name(s, best.i) + ' 님 지목');
    add(
      s,
      'nominate',
      name(s, best.i) + ' 님이 ' + best.count + '표로 지목됐어요. ' + jobs[guest(c, best.i).job][1],
      undefined,
      best.i,
    );
    card(s, best.i).asked = p.day;
    reward(s);
    stage(s, 2, now);
  } else if (n === 2) stage(s, 3, now);
  else if (n === 3) stage(s, 4, now);
  else if (n === 4) return resolve(s, now);
  else {
    p.day++;
    openTurn(s, now);
  }
  return s;
}
