import { levels } from './solo-level';
import { fileBots } from './diamond-bots';
import { sightSuspicion, sightTurn, sightWaiting } from './sight';
import { PLEA } from './bot-lines-plea';
import { DAWN_CUT_MS, digOn, JUDGE_MS, JUDGED_CUT_MS, onJury, trialOn } from './trial';
import { strategyLine,pressure,abandonAlly } from './strategy';
import { buried, cleared } from './alibi';
import { pastSupport,privateFindings,remember } from './case-memory';
/**
 * 시험용 AI 참가자. 기기 없이 호스트가 대신 움직인다.
 * 자리 토큰이 'ai:'로 시작하면 AI다. 저장·복원에도 그대로 남는다.
 *
 * - 성격(겁쟁이·탐정·수다쟁이·시크·다혈질·낙천)마다 말투와 말하는 빠르기·행동 빠르기가 다르다.
 * - 직업마다 다르게 말한다. 경찰은 조사 결과를 밝히고, 마피아는 시민인 척하거나 가짜 경찰을 자처하고,
 *   의사는 몰리면 정체를 밝히기도 한다.
 * - 대화 기록(누가 누구를 의심했는지, 누가 경찰이라고 했는지)을 보고 서로 맞장구치거나 반박한다.
 * - 자기에게 물음표가 몰리면 더 자주, 더 세게 해명한다.
 */
import { nightHadShot,
  ABSTAIN_TARGET,
  applyPlayerAction,
  ghostReady,
  ghostsOf,
  applySuspectPick,
  aiOpenSlips,
  speakSlip,
  slipSuspicion,
  joinSeat,
  releaseSeat,
  highlight,
  SEAT_COUNT,
  setSeatReady,
  talkPaceOf,
  TRUST_START,
  FIRST_DAY_EXTRA_MS,
  REVENGE_MS,
} from './engine';
import { auditReply } from './case-language';
import { juniorLine,noteDeclaration,plausibleVote,voteEvidence } from './case-reasoning';
import { lean } from './case-links';
import { caseLine } from './case-talk';
import { personalities } from './casebook';
import { hear, leastHeard, lineMark } from './line-memory';
import { drawPool, LINES, PERSONAS, TIC_HEAD, TIC_TAIL, type Persona, type Pool } from './bot-lines';
import { catchLie, caughtReply, CLAIM_NAME, CLAIM_ROLES, claimPoliceResult, claimRole, type ClaimRole } from './bot-lines-claim';
import { catchFor, claimConflicts, conflictOf, latestClaim, roleCount, rolesInGame } from './claims';
import { roleName } from './roles';
import { CASE, reasonShort } from './bot-lines-case';
import { FLUSTER, STAMPS, STYLE, TRIAL } from './bot-lines-trial';
import { NIGHT_CONFIRM_TARGET } from './night';
import { VOTE_LAST_WINDOW_MS } from './directives';
import type { BotLine, BotMemo, GameState, Phase, RoleId } from './types';

const BOT_PREFIX = 'ai:';
const TALK_KEEP = 80;
const MEMO_KEEP = 360;

export function isBotSeat(state: GameState, seat: number): boolean {
  return (state.seatTokens[seat] ?? '').startsWith(BOT_PREFIX);
}

export function botSeats(state: GameState): number[] {
  return state.seatTokens.map((_, seat) => seat).filter((seat) => state.public.seats[seat]?.joined && isBotSeat(state, seat));
}

/** 빈 자리 하나에 AI를 앉히고 바로 준비시킨다. 빈 자리가 없거나 게임 중이면 그대로. */
/** AI 참가자 이름 50개. */
export const BOT_NAMES = [
  '잭', '마이크', '제니', '톰', '앨리스', '루시', '해리', '올리버', '에밀리', '소피아',
  '노아', '리암', '엠마', '비비', '클로이', '맥스', '레오', '루카스', '미아', '엘라',
  '그렉', '헨리', '조지', '찰리', '데이지', '몰리', '폴', '샘', '벤', '케이트',
  '애나', '릴리', '조이', '에이미', '닉', '토니', '빌리', '로즈', '헤일리', '이든',
  '피터', '웬디', '테드', '줄리', '레이', '니나', '밥', '루비', '오스카', '펠릭스',
] as const;

export function addBot(state: GameState, rng: () => number = Math.random): { state: GameState; error?: string } {
  if (state.public.phase !== 'lobby') return { state, error: '대기실에서만 AI를 넣을 수 있습니다.' };
  const seat = state.public.seats.findIndex((item) => !item.joined);
  if (seat < 0 || seat >= SEAT_COUNT) return { state, error: '빈 자리가 없습니다.' };
  // 이름은 잭·마이크·제니 같은 이름 50개 가운데 아직 아무도 안 쓰는 것을 무작위로.
  const taken = new Set(state.public.seats.filter((row) => row.joined).map((row) => row.name));
  const free = BOT_NAMES.filter((name) => !taken.has(name));
  let name = free.length ? free[Math.floor(rng() * free.length)] : '';
  if (!name) {
    let n = 1;
    while (taken.has(`AI ${n}`)) n++;
    name = `AI ${n}`;
  }
  const token = `${BOT_PREFIX}${seat}:${Math.floor(rng() * 1e9).toString(36)}`;
  const joined = joinSeat(state, seat, token, name);
  if (joined.error) return { state, error: joined.error };
  return { state: setSeatReady(joined.state, joined.seat, true).state };
}

/**
 * 게임 중에 사람이 나가면 그 자리를 AI가 이어받는다(직업·생사는 그대로). 대기실이면 그냥 자리를 비운다.
 */
export function handOverToBot(state: GameState, seat: number): GameState {
  if (state.public.phase === 'lobby') return releaseSeat(state, seat);
  if (!state.public.seats[seat]?.joined || isBotSeat(state, seat)) return state;
  const next = structuredClone(state);
  next.seatTokens[seat] = `${BOT_PREFIX}${seat}:left`;
  const name = next.public.seats[seat].name;
  next.public.seats[seat].name = name.startsWith('AI') || (BOT_NAMES as readonly string[]).includes(name) ? name : `${name}(AI)`.slice(0, 8);
  return next;
}

/** 대기실의 AI를 모두 뺀다. */
export function clearBots(state: GameState): GameState {
  if (state.public.phase !== 'lobby') return state;
  let next = state;
  for (const seat of botSeats(state)) next = releaseSeat(next, seat);
  return next;
}

// ───────────────────────── 성격과 빠르기 ─────────────────────────

function hashOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 옆자리 AI와 성격이 겹치지 않게 자리 번호로 돌려 가며 정한다. 방마다 시작점이 다르다. */
export function personaOf(state: GameState, seat: number): Persona {
  const voice = state.secret.mystery?.voices[seat];
  if (voice != null) return personalities[voice];
  return PERSONAS[(seat + hashOf(state.public.roomCode ?? '')) % PERSONAS.length];
}

/** 같은 성격이라도 조금씩 다르게(0.8~1.2). */
function jitterOf(state: GameState, seat: number): number {
  return 0.8 + (hashOf(state.seatTokens[seat] ?? String(seat)) % 400) / 1000;
}

/** 말이 많은 정도. 수다쟁이는 자주, 시크는 드물게. */
const TALK_RATE: Record<Persona, number> = { chatty: 1.8, hothead: 1.45, sunny: 1.1, sleuth: 0.95, timid: 0.6, cool: 0.5 };
/** 한 번 말한 뒤 다시 입을 열기까지(ms). */
const OWN_COOLDOWN: Record<Persona, number> = { chatty: 3200, hothead: 3800, sunny: 5200, sleuth: 5600, timid: 7500, cool: 8500 };
/** 지목당했을 때 받아치기까지(ms). 다혈질은 바로, 겁쟁이는 한참 뒤. */
const REACT_MS: Record<Persona, number> = { hothead: 900, chatty: 1500, sunny: 2300, sleuth: 2900, cool: 3300, timid: 4300 };
/** 고르고 누르는 빠르기. */
const ACT_SPEED: Record<Persona, number> = { hothead: 1.6, chatty: 1.3, cool: 1.2, sunny: 1.0, sleuth: 0.7, timid: 0.55 };
/** 밤·투표에서 고르기 전에 뜸 들이는 시간(ms). */
const THINK_MS: Record<Persona, number> = { hothead: 1500, cool: 2500, chatty: 3000, sunny: 3500, sleuth: 5500, timid: 6500 };
/** 낮 토론에서 '다음 단계로'를 누르기까지 버티는 시간(ms). */
const DAY_PATIENCE: Record<Persona, number> = { hothead: 26000, cool: 32000, sunny: 40000, timid: 46000, chatty: 54000, sleuth: 60000 };

// ───────────────────────── 맥락 ─────────────────────────

interface Out {
  text: string;
  to?: number;
  tag?: string;
  /** 이 말과 함께 물음표를 붙일 자리. */
  suspect?: number;
  /** 말 속에서 다룬 제3의 자리(감싼 사람 등). */
  about?: number;
  /** 이 말의 근거(단서 열쇠). */
  why?: string;
  /** 사건 기록에 남길 종류. 없으면 말의 종류에서 정한다. */
  memo?: string;
  /** 결정적 지적이면 화면에 찍을 한마디. */
  obj?: string;
  /** 거짓말이면 실제로 찍은 자리(되감기에만 쓴다). */
  lie?: number;
  /** 이 말로 밝힌 직업(참말이든 거짓말이든). */
  claim?: ClaimRole;
}

/** 대화에서 찾아낸 단서 하나. w가 클수록 수상하고, 음수면 믿을 만하다는 단서다. */
interface Clue {
  code: string;
  about: number;
  x: number;
  y?: number;
  w: number;
}

interface Ctx {
  state: GameState;
  seat: number;
  now: number;
  rng: () => number;
  role: RoleId | null;
  persona: Persona;
  phase: Phase;
  day: number;
  living: number[];
  others: number[];
  log: BotLine[];
  today: BotLine[];
  mine: BotLine[];
  mineToday: BotLine[];
  recent: Set<string>;
  /** 경찰이라고 말한 자리(나 빼고). */
  claimers: number[];
  iClaimed: boolean;
  /** 내게 붙은 물음표 수. */
  marks: number;
  /** 사건 기록(남의 실제 표는 빠져 있다). */
  memo: BotMemo[];
  /** 내가 실제로 던진 표 기록. */
  myCasts: BotMemo[];
  clueCache?: Clue[];
}

function pickFrom<T>(list: T[], rng: () => number): T | undefined {
  return list.length ? list[Math.floor(rng() * list.length) % list.length] : undefined;
}

function pickWeighted<T>(rows: Array<[number, T]>, rng: () => number): T | undefined {
  const total = rows.reduce((sum, row) => sum + Math.max(0, row[0]), 0);
  if (total <= 0) return undefined;
  let at = rng() * total;
  for (const [w, value] of rows) {
    at -= Math.max(0, w);
    if (at < 0) return value;
  }
  return rows[rows.length - 1]?.[1];
}

function alive(state: GameState): number[] {
  return state.public.seats.map((_, i) => i).filter((i) => state.public.seats[i].joined && state.public.seats[i].alive);
}

function isPoliceTag(tag: string | undefined): boolean {
  return !!tag && tag.startsWith('police');
}

function ctxOf(state: GameState, seat: number, now: number, rng: () => number): Ctx {
  const pub = state.public;
  const log = pub.botTalk ?? [];
  const day = pub.day;
  const today = log.filter((line) => !line.key.startsWith('ended:') && line.key.endsWith(`:${day}`));
  const mine = log.filter((line) => line.seat === seat);
  const living = alive(state);
  const allMemo = state.secret.botMemo ?? [];
  const claimed = new Set([...log.filter((line) => isPoliceTag(line.tag)).map((line) => line.seat), ...allMemo.filter((row) => row.k === 'claim').map((row) => row.s)]);
  const claimers = [...claimed].filter((i) => i !== seat);
  return {
    memo: allMemo.filter((row) => row.k !== 'cast'),
    myCasts: allMemo.filter((row) => row.k === 'cast' && row.s === seat),
    state,
    seat,
    now,
    rng,
    role: state.secret.roles[seat],
    persona: personaOf(state, seat),
    phase: pub.phase,
    day,
    living,
    others: living.filter((i) => i !== seat),
    log,
    today,
    mine,
    mineToday: mine.filter((line) => today.includes(line)),
    recent: new Set(log.map((line) => line.text)),
    claimers,
    iClaimed: claimed.has(seat),
    marks: pub.suspectCounts?.[seat] ?? 0,
  };
}

/** "○○ 님" — 조사를 '님이/님은/님을'로 고정할 수 있다. */
function N(c: Ctx, seat: number): string {
  return `${c.state.public.seats[seat]?.name || `${seat + 1}번`} 님`;
}

/** 마피아 AI 난이도 배수: 쉬움은 잘 흔들리고 말실수가 잦고, 어려움은 거의 흘리지 않는다. */
function slipRate(c: Ctx): number {
  const d = c.state.public.config.difficulty;
  return d === 'easy' ? 1.45 : d === 'hard' ? 0.4 : 1;
}

function loverOf(c: Ctx): number | null {
  const lovers = c.state.secret.lovers;
  if (!lovers || lovers.length !== 2 || !lovers.includes(c.seat)) return null;
  return lovers[0] === c.seat ? lovers[1] : lovers[0];
}

function isMate(c: Ctx, seat: number): boolean {
  return c.role === 'mafia' && c.state.secret.roles[seat] === 'mafia' && seat !== c.seat;
}

function isAlive(c: Ctx, seat: number): boolean {
  return c.state.public.seats[seat]?.alive === true;
}

const namesOf = (state: GameState): string[] => state.public.seats.map((row) => row.name ?? '');

/** 대사 묶음에서 한 줄. 이번 판에 나온 말은 피하고, 지난 판들에서 들은 말도 뒤로 미룬다. */
function say(c: Ctx, pool: Pool): string {
  const poolLines = drawPool(pool, c.persona);
  const all = c.state.secret.mystery && c.day === 1
    ? poolLines.filter(text => !/어젯밤|지난밤|어제|어젯|간밤|어제의|첫날은 감|첫날이라 단서/.test(text)) : poolLines;
  // 말버릇이 붙어 기록된 줄도 같은 대사로 친다.
  if(c.state.public.config.soloLevel==='easy') {
    const simple=leastHeard(all.filter(t=>t.length<=28 && !c.recent.has(t)),c.state.secret.heard,namesOf(c.state));
    return pickFrom(simple,c.rng)??[...all].sort((a,b)=>a.length-b.length)[0]??'';
  }
  const said = [...c.recent].join('\n');
  const fresh = all.filter((text) => !c.recent.has(text) && !said.includes(text));
  const text = pickFrom(leastHeard(fresh.length ? fresh : all, c.state.secret.heard, namesOf(c.state)), c.rng) ?? all[0] ?? '';
  return text ? withTic(c, text) : "";
}

function withTic(c: Ctx, text: string): string {
  if (!text || /^[(…\[]/.test(text)) return text;
  const flavor = c.state.secret.flavor ?? 0;
  const h = hashOf(`${flavor}:${c.seat}:${c.persona}`);
  const heads = TIC_HEAD[c.persona];
  const tails = TIC_TAIL[c.persona];
  const roll = c.rng();
  if (roll < 0.16) {
    const head = heads[(h + (roll < 0.08 ? 0 : 5)) % heads.length];
    if (text.startsWith(head.replace(/[,.…~!]+$/, ''))) return text;
    return `${head} ${text}`;
  }
  if (roll < 0.22 && /[.!요]$/.test(text) && !text.endsWith('?')) return `${text} ${tails[(h >>> 3) % tails.length]}`;
  return text;
}

function saidToday(c: Ctx, tag: string, to?: number): boolean {
  return c.mineToday.some((line) => line.tag === tag && (to == null || line.to === to));
}

function anyoneToday(c: Ctx, tag: string): number {
  return c.today.filter((line) => line.tag === tag).length;
}

function myInvestigations(c: Ctx) {
  return c.state.secret.investigations.filter((inv) => inv.seat === c.seat).sort((a, b) => b.day - a.day);
}

// ───────────────────────── 사건 기록과 단서 ─────────────────────────

/** 사건 기록 한 줄을 더한다. 같은 기록은 한 번만 남긴다. */
function addMemo(state: GameState, row: BotMemo): GameState {
  const memo = state.secret.botMemo ?? [];
  if (memo.some((m) => m.d === row.d && m.s === row.s && m.k === row.k && m.t === row.t)) return state;
  return { ...state, secret: { ...state.secret, botMemo: [...memo, row].slice(-MEMO_KEEP) } };
}

/** 말의 종류가 사건 기록에서 무엇으로 남는지. */
const TAG_MEMO: Record<string, string> = {
  accuse: 'acc',
  'police-mafia': 'acc',
  'police-repeat': 'acc',
  agree: 'acc',
  intent: 'acc',
  vouch: 'def',
  'police-clear': 'def',
  doubt: 'def',
  vote: 'vote',
  'ans-vote': 'ans',
  unsure: 'uns',
  fluster: 'fl',
};

/** 사람에게 몰래 건네는 결정적 단서 종류(정체가 드러나지 않아도 대화만으로 확인할 수 있는 것). n(0~7)으로 싣는다. */
export const HINT_CODES = ['slip', 'intentBreak', 'victim', 'buddy', 'flustered', 'flip', 'pair', 'dodge'] as const;

/**
 * 탈락(투표·밤·그 밖)과 실제로 던진 표를 사건 기록에 옮긴다. 틱마다 불러도 바뀐 게 없으면 같은 객체다.
 * 실제 표(cast)는 본인만 꺼내 쓴다. 남에게는 말로 밝힌 표(vote)만 보인다.
 */
function noteFacts(state: GameState): GameState {
  const pub = state.public;
  let next = state;
  const memo = state.secret.botMemo ?? [];
  const gone = new Set(memo.filter((m) => m.k === 'out' || m.k === 'shot' || m.k === 'gone').map((m) => m.s));
  const afterVote = pub.phase === 'night' || pub.phase === 'morning' || pub.phase === 'day';
  pub.seats.forEach((row, seat) => {
    if (!row.joined || row.alive || gone.has(seat) || pub.phase === 'lobby') return;
    if (state.secret.lastExiled === seat) next = addMemo(next, { d: afterVote ? pub.day - 1 : pub.day, s: seat, k: 'out' });
    else if (state.secret.resolvedTarget === seat && afterVote) next = addMemo(next, { d: pub.day, s: seat, k: 'shot' });
    else next = addMemo(next, { d: pub.day, s: seat, k: 'gone' });
  });
  if (pub.phase === 'vote') {
    state.secret.votes.forEach((vote, seat) => {
      if (!vote) return;
      const had = (next.secret.botMemo ?? []).find((m) => m.k === 'cast' && m.s === seat && m.d === pub.day);
      if (had && had.t === vote.target) return;
      const rest = (next.secret.botMemo ?? []).filter((m) => m !== had);
      next = { ...next, secret: { ...next.secret, botMemo: [...rest, { d: pub.day, s: seat, k: 'cast', t: vote.target }].slice(-MEMO_KEEP) } };
    });
  }
  return next;
}

function clueKey(cl: Clue): string {
  return `${cl.code}:${cl.about}:${cl.x}${cl.y != null ? `:${cl.y}` : ''}`;
}

/**
 * 지금까지의 말과 드러난 정체에서 단서를 뽑는다. 누구나 대화를 거슬러 읽으면 확인할 수 있는 사실만 쓴다.
 * - pushedTown/pushedFirst: 우리 편으로 밝혀진 사람을 몰았다
 * - shielded: 마피아로 밝혀진 사람을 감쌌다 / never: 그 사람만 한 번도 의심하지 않았다 / hunted: 일찍 의심했다(믿음)
 * - victim: 밤에 사라진 사람이 마지막으로 의심한 사람
 * - flip: 같은 사람을 의심했다가 감쌌다 / slip: 누구를 찍었는지 말이 바뀌었다 / pair: 서로만 의심하지 않는다
 */
function cluesOf(c: Ctx): Clue[] {
  if (c.clueCache) return c.clueCache;
  const pub = c.state.public;
  const memo = c.memo;
  // 투표로 떠난 사람 중 마피아가 아니었던 사람은 그 사실만 공개된다(편: 시민).
  const roleOf = (x: number) => pub.seats[x]?.deadRole ?? (pub.exiledTown?.includes(x) ? 'citizen' : null);
  const deaths = memo.filter((m) => m.k === 'out' || m.k === 'shot' || m.k === 'gone');
  const deathDay = (x: number) => deaths.find((m) => m.s === x)?.d ?? c.day;
  const mafiaDead = deaths.map((m) => m.s).filter((x) => roleOf(x) === 'mafia');
  const townOut = deaths.filter((m) => m.k === 'out').map((m) => m.s).filter((x) => roleOf(x) != null && roleOf(x) !== 'mafia');
  const shots = deaths.filter((m) => m.k === 'shot').map((m) => m.s);
  const has = (i: number, kinds: string[], x: number) => memo.some((m) => m.s === i && m.t === x && kinds.includes(m.k));
  const accSet = (i: number, until = Infinity) => new Set(memo.filter((m) => m.s === i && m.k === 'acc' && m.d <= until).map((m) => m.t as number));
  const out: Clue[] = [];
  for (const i of c.others) {
    if (isMate(c, i)) continue;
    for (const x of townOut) {
      if (x === i || !has(i, ['acc', 'vote', 'ans'], x)) continue;
      const first = memo.find((m) => m.k === 'acc' && m.t === x)?.s === i;
      out.push({ code: first ? 'pushedFirst' : 'pushedTown', about: i, x, w: first ? 3.2 : 2.2 });
    }
    for (const x of mafiaDead) {
      if (x === i) continue;
      if (has(i, ['acc', 'vote', 'ans'], x)) out.push({ code: 'hunted', about: i, x, w: -4 });
      else if (has(i, ['def'], x)) out.push({ code: 'shielded', about: i, x, w: 5 });
      else if (accSet(i, deathDay(x)).size >= 2) out.push({ code: 'never', about: i, x, w: 1.8 });
    }
    for (const v of shots) {
      const last = [...memo].reverse().find((m) => m.s === v && m.k === 'acc');
      if (last?.t === i) out.push({ code: 'victim', about: i, x: v, w: 2.4 });
    }
    const flipped = memo.find((m) => m.s === i && m.k === 'acc' && m.t != null && isAlive(c, m.t) && memo.some((n) => n.s === i && n.k === 'def' && n.t === m.t && n.d !== m.d));
    if (flipped?.t != null) out.push({ code: 'flip', about: i, x: flipped.t, w: 1.4 });
    for (const m of memo) {
      if (m.s !== i || m.k !== 'vote' || m.t == null) continue;
      const ans = memo.find((n) => n.s === i && n.k === 'ans' && n.d === m.d + 1 && n.t != null && n.t !== m.t);
      if (ans?.t != null) out.push({ code: 'slip', about: i, x: m.t, y: ans.t, w: 6 });
    }
    // 예고한 대상과 다른 사람을 찍었다고 말했다.
    for (const m of memo) {
      if (m.s !== i || m.k !== 'int' || m.t == null) continue;
      const said = memo.find((n) => n.s === i && n.k === 'vote' && n.d === m.d && n.t != null && n.t !== m.t);
      if (said?.t != null) out.push({ code: 'intentBreak', about: i, x: m.t, y: said.t, w: 3.2 });
    }
    // 같은 사람만 되풀이해 감싼다.
    const defs = memo.filter((m) => m.s === i && m.k === 'def' && m.t != null && m.t !== i);
    const defCount = new Map<number, number>();
    for (const m of defs) defCount.set(m.t as number, (defCount.get(m.t as number) ?? 0) + 1);
    for (const [j, n] of defCount) {
      if (n >= 2 && isAlive(c, j) && !isMate(c, j)) out.push({ code: 'buddy', about: i, x: j, w: 1.4 + 0.4 * Math.min(3, n - 2) });
    }
    // 물으면 늘 "모르겠다".
    const unsure = memo.filter((m) => m.s === i && m.k === 'uns').length;
    if (unsure >= 3 && accSet(i).size <= 1) out.push({ code: 'dodge', about: i, x: i, w: 1.1 });
    // 정곡을 찔리고 당황했다.
    if (memo.some((m) => m.s === i && m.k === 'fl')) out.push({ code: 'flustered', about: i, x: i, w: 3 });
    if (c.day >= 2 && c.living.length >= 5) {
      const mine = accSet(i);
      if (mine.size >= 3) {
        for (const j of c.others) {
          if (j === i || isMate(c, j)) continue;
          const theirs = accSet(j);
          if (theirs.size >= 3 && !mine.has(j) && !theirs.has(i)) out.push({ code: 'pair', about: i, x: j, w: 1.3 });
        }
      }
    }
  }
  c.clueCache = out;
  // 내 얘기가 들어간 단서는 남 얘기처럼 "○○ 님"으로 말하게 되므로 빼 둔다.
  return out.filter((row) => row.x !== c.seat && row.y !== c.seat);
}

function clueWeight(c: Ctx, i: number): number {
  return cluesOf(c).reduce((sum, cl) => (cl.about === i ? sum + cl.w : sum), 0);
}

/** 단서를 말로 옮긴다. 믿을 만하다는 단서는 감싸는 말이 된다. */
function clueOut(c: Ctx, cl: Clue): Out {
  const t = N(c, cl.about);
  const x = N(c, cl.x);
  const pool =
    cl.code === 'intentBreak'
      ? TRIAL.intentBreak(t, x, N(c, cl.y ?? cl.x))
      : cl.code === 'buddy'
        ? TRIAL.buddy(t, x)
        : cl.code === 'dodge'
          ? TRIAL.dodge(t)
          : cl.code === 'flustered'
            ? TRIAL.flustered(t)
            : cl.code === 'slip'
      ? CASE.slip(t, x, N(c, cl.y ?? cl.x))
      : cl.code === 'pushedFirst'
        ? CASE.pushedFirst(t, x)
        : cl.code === 'pushedTown'
          ? CASE.pushedTown(t, x)
          : cl.code === 'shielded'
            ? CASE.shielded(t, x)
            : cl.code === 'never'
              ? CASE.never(t, x)
              : cl.code === 'hunted'
                ? CASE.hunted(t, x)
                : cl.code === 'victim'
                  ? CASE.victim(t, x)
                  : cl.code === 'flip'
                    ? CASE.flip(t, x)
                    : CASE.pair(t, x);
  if (cl.w < 0) return { text: say(c, pool), to: cl.about, tag: 'vouch', why: clueKey(cl) };
  // 강한 단서는 "잠깐!" 하고 결정적으로 짚는다.
  const obj = cl.w >= 2.4 ? pickFrom(STAMPS[c.persona], c.rng) : undefined;
  return { text: say(c, pool), to: cl.about, tag: 'accuse', suspect: cl.about, why: clueKey(cl), obj };
}

/** 근거를 들어 지목당했을 때, 그 근거에 맞춰 해명한다. */
function rebutOut(c: Ctx, accuser: BotLine): Out | null {
  const [code, , xs] = (accuser.why ?? '').split(':');
  const x = Number(xs);
  if (!code || !Number.isInteger(x)) return null;
  const s = N(c, accuser.seat);
  const xn = N(c, x);
  const to = accuser.seat;
  switch (code) {
    case 'pushedTown':
    case 'pushedFirst': {
      const too = c.memo.some((m) => m.s === accuser.seat && m.t === x && ['acc', 'vote', 'ans'].includes(m.k));
      if (too) return { text: say(c, CASE.rebutPushedToo(s, xn)), to, tag: 'defend', suspect: !isMate(c, to) && c.rng() < 0.5 ? to : undefined };
      return { text: say(c, CASE.rebutPushed(s, xn)), to, tag: 'defend' };
    }
    case 'shielded':
      return { text: say(c, CASE.rebutShielded(s, xn)), to, tag: 'defend' };
    case 'never':
      return { text: say(c, CASE.rebutNever(s, xn)), to, tag: 'defend' };
    case 'victim':
      return { text: say(c, LINES.morningDeathAccusedMe(xn)), to, tag: 'defend' };
    case 'flip':
      return { text: say(c, CASE.rebutFlip(s, xn)), to, tag: 'defend' };
    case 'slip':
      return { text: say(c, CASE.rebutSlip(s)), to, tag: 'defend' };
    case 'pair':
      return { text: say(c, CASE.rebutPair(s, xn)), to, tag: 'defend' };
    case 'intentBreak':
      return { text: say(c, TRIAL.rebutIntentBreak(s, xn)), to, tag: 'defend' };
    case 'buddy':
      return { text: say(c, TRIAL.rebutBuddy(s, xn)), to, tag: 'defend' };
    case 'dodge':
      return { text: say(c, TRIAL.rebutDodge(s)), to, tag: 'defend' };
    case 'flustered':
      return { text: say(c, TRIAL.rebutFlustered(s)), to, tag: 'defend' };
    default:
      return null;
  }
}

/** 어제 누구를 찍었는지 물을 수 있는 상대인지(어제 투표가 있었고, 오늘 아직 대답하지 않은 AI). */
function canAskVote(c: Ctx, t: number): boolean {
  if (c.day < 2 || lastExiled(c) == null || !isBotSeat(c.state, t) || !isAlive(c, t)) return false;
  return !c.memo.some((m) => m.s === t && m.k === 'ans' && m.d === c.day) && !c.today.some((line) => line.tag === 'ask-vote' && line.to === t);
}

/** 해명을 들은 뒤 캐묻는다: 어제 표를 묻거나, 그럼 누가 수상하냐고 묻는다. */
function pressOut(c: Ctx, t: number): Out {
  if (canAskVote(c, t) && c.rng() < 0.65) return { text: say(c, CASE.askVote(N(c, t))), to: t, tag: 'ask-vote' };
  return { text: say(c, CASE.askWho(N(c, t))), to: t, tag: 'ask' };
}

/**
 * 어제 누구를 찍었느냐는 물음에 대답한다. 시민은 사실대로 말한다.
 * 마피아는 우리 편을 찍어 보낸 것을 숨기려고 가끔 다른 이름을 댄다. 투표 때 한 말과 어긋나면 그것이 단서가 된다.
 */
function ansVoteOut(c: Ctx, asker: BotLine): Out {
  const previous = c.state.secret.mystery && c.mineToday.find(l => l.tag==='ans-vote');
  if (previous) return {text: previous.text, tag:'ans-vote', to:asker.seat, about:previous.about};
  const d = c.day - 1;
  const last=c.state.secret.lastBallots;
  const own=c.state.secret.mystery && last?.day===d ? last.targets[c.seat] : c.myCasts.find((m) => m.d === d)?.t;
  const real=own===-2?undefined:own;
  const memory=c.state.secret.mystery;
  const remembered=memory?.declarations?.find(r=>r.day===d&&r.kind==='answer'&&r.seat===c.seat);
  if(remembered) return {text:'아까 말한 대로 '+N(c,remembered.target)+' 쪽이었어요.',tag:'ans-vote',to:asker.seat,about:remembered.target};
  let named = real;
  if (c.role === 'mafia' && real != null && real >= 0) {
    // 어제 표로 떠난 사람을 찍었으면(동료가 아니니 시민이다) 숨기고 싶어진다.
    const sentTown = lastExiled(c) === real;
    if(memory?.plan.level==='humanoid') {
      if(sentTown || c.rng()<.3) named=plausibleVote(memory,d,c.seat,real);
    } else if (c.rng() < Math.min(0.95, (sentTown ? 0.6 : 0.25) * slipRate(c))) {
      const other = c.others.filter((i) => i !== real && !isMate(c, i));
      named = pickWeighted(other.map((i) => [1 + (c.state.public.suspectCounts?.[i] ?? 0), i] as [number, number]), c.rng) ?? real;
    }
  }
  if (named == null) return { text: say(c, CASE.ansVoteNone()), to: asker.seat, tag: 'ans-vote' };
  if (named < 0) return { text: say(c, CASE.ansVoteAbstain()), to: asker.seat, tag: 'ans-vote' };
  return { text: say(c, CASE.ansVote(N(c, named))), to: asker.seat, about: named, tag: 'ans-vote', lie: named !== real && real != null ? real : undefined };
}

/** 오늘 나온 지목을 모아 정리한다. */
function recapOut(c: Ctx): Out | null {
  const rows = c.memo.filter((m) => m.d === c.day && m.k === 'acc' && m.t != null && m.s !== c.seat && m.t !== c.seat && isAlive(c, m.t) && isAlive(c, m.s));
  const by = new Map<number, number[]>();
  for (const m of rows) {
    const list = by.get(m.t as number) ?? [];
    if (!list.includes(m.s)) list.push(m.s);
    by.set(m.t as number, list);
  }
  const ranked = [...by.entries()].sort((a, b) => b[1].length - a[1].length);
  const top = ranked[0];
  if (!top) return null;
  const names = (seats: number[]) => seats.slice(0, 3).map((i) => N(c, i)).join(', ');
  if (top[1].length >= 2 && (ranked[1]?.[1].length ?? 0) < top[1].length) {
    return { text: say(c, CASE.recapFocus(N(c, top[0]), names(top[1]))), tag: 'recap' };
  }
  const second = ranked.find((row) => row[0] !== top[0] && row[1][0] !== top[1][0]);
  if (!second) return null;
  return { text: say(c, CASE.recapSplit(N(c, top[1][0]), N(c, top[0]), N(c, second[1][0]), N(c, second[0]))), tag: 'recap' };
}

/** 오늘 누구에게 표를 줄지 미리 밝힌다. 가장 강한 단서를 이유로 든다. */
function intentOut(c: Ctx): Out | null {
  const rows = c.others.map((i) => [suspicion(c, i), i] as [number, number]).filter((row) => row[0] > 0);
  if (!rows.length) return null;
  const t = rows.reduce((best, row) => (row[0] > best[0] ? row : best))[1];
  const clue = cluesOf(c)
    .filter((cl) => cl.about === t && cl.w > 0)
    .sort((a, b) => b.w - a.w)[0];
  let why = clue ? reasonShort(clue.code, N(c, clue.x), N(c, clue.y ?? clue.x)) : '';
  if (!why && c.log.some((line) => line.tag === 'police-mafia' && line.to === t && line.seat !== c.seat)) why = reasonShort('police', '', '');
  if (!why && c.role === 'police' && myInvestigations(c).some((inv) => inv.mafia && inv.target === t)) why = '제가 직접 조사했으니까요.';
  // 아무 말 없이 결론부터 내지 않는다. 먼저 의심을 말한 사람만 표를 예고한다.
  if (!why && !c.memo.some((m) => m.s === c.seat && m.k === 'acc' && m.t === t && m.d === c.day)) return null;
  return { text: say(c, why ? CASE.intentWhy(N(c, t), why) : CASE.intent(N(c, t))), to: t, tag: 'intent', suspect: t, why: clue ? clueKey(clue) : undefined };
}

/** "마피아였습니다" / "경찰이었습니다". */
function wasRole(name: string): string {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  return name + (code >= 0 && code <= 11171 && code % 28 !== 0 ? '이었습니다' : '였습니다');
}

/** 마피아가 둘러댈 확률(쉬움일수록 자주). */
function bluffRate(c: Ctx): number {
  const level = c.state.public.config.difficulty ?? 'normal';
  return level === 'easy' ? 0.4 : level === 'hard' ? 0.25 : 0.32;
}

/** 마피아가 댈 가짜 직업. 아직 아무도 밝히지 않은 직업을 고르고, 실수하면 이번 판에 없는 직업을 댄다. */
function bluffRole(c: Ctx): ClaimRole | null {
  const pub = c.state.public;
  const level = pub.config.difficulty ?? 'normal';
  const slip = level === 'easy' ? 0.3 : level === 'hard' ? 0.03 : 0.12;
  const absent = CLAIM_ROLES.filter((role) => roleCount(pub, role) === 0);
  if (absent.length && c.rng() < slip) return pickFrom(absent, c.rng) ?? null;
  const taken = new Set((pub.claims ?? []).map((row) => row.role));
  const open = rolesInGame(pub).filter((role) => role !== 'police' && role !== 'citizen' && !taken.has(role));
  if (open.length && c.rng() < 0.75) return pickFrom(open, c.rng) ?? null;
  return 'citizen';
}

/** 거짓말 잡기 후보들 [무게, 말 만들기]. */
function catchMoves(c: Ctx): Array<[number, () => Out | null]> {
  const pub = c.state.public;
  const rows: Array<[number, () => Out | null]> = [];
  const make = (t: number) => (): Out | null => {
    const why = catchFor(pub, c.seat, t);
    if (!why) return null;
    const role = CLAIM_NAME[why.role];
    const x = why.code === 'dup' && why.other != null ? N(c, why.other) : why.code === 'flip' && why.prev ? CLAIM_NAME[why.prev] : '';
    const out: Out = { text: say(c, catchLie(why.code, N(c, t), role, x)), to: t, tag: 'catch', suspect: t };
    // "진짜는 저예요"는 나도 그 직업이라고 밝히는 말이다.
    if (why.code === 'real' && !latestClaim(pub, c.seat)) out.claim = why.role;
    return out;
  };
  // 오늘 그 사람을 이미 잡은 사람이 있으면 약한 이유로는 또 잡지 않는다(뚜렷한 모순은 두 번까지).
  const caught = (t: number) => c.today.filter((line) => line.tag === 'catch' && line.to === t).length;
  for (const cf of claimConflicts(pub)) {
    const t = cf.seat;
    if (t === c.seat || !isAlive(c, t) || saidToday(c, 'catch', t) || isMate(c, t)) continue;
    if (cf.code === 'dup' && cf.other === c.seat) continue;
    const strong = cf.code !== 'late';
    if (caught(t) >= (strong ? 2 : 1)) continue;
    const w = cf.code === 'absent' ? 30 : cf.code === 'flip' ? 20 : cf.code === 'dup' ? 10 : 1.2;
    rows.push([w * (anyoneToday(c, 'catch') >= 2 ? 0.4 : 1), make(t)]);
  }
  // 내 진짜 직업을 사칭한 사람(마피아가 아닌 진짜 직업만 안다).
  const mine = c.role;
  if (mine && mine !== 'mafia' && mine !== 'citizen') {
    for (const t of c.others) {
      const said = latestClaim(pub, t);
      if (!said || said.role !== mine || roleCount(pub, said.role) !== 1 || saidToday(c, 'catch', t) || caught(t) >= 2) continue;
      const role = said.role;
      rows.push([28, () => ({ text: say(c, catchLie('real', N(c, t), CLAIM_NAME[role])), to: t, tag: 'catch', suspect: t, claim: latestClaim(pub, c.seat) ? undefined : role })]);
    }
  }
  // 마피아: 진짜일지 모르는 경찰·탐정 주장을 '못 믿겠다·타이밍이 수상하다'며 흔든다.
  if (c.role === 'mafia') {
    for (const t of c.others) {
      const said = latestClaim(pub, t);
      if (!said || isMate(c, t) || caught(t) >= 1 || said.day !== c.day || (said.role !== 'police' && said.role !== 'detective')) continue;
      rows.push([2.5, make(t)]);
    }
  }
  return rows;
}

/** 탐정이 '다른 편' 결과를 밝히는 말. */
function detectiveDiff(a: string, b: string): Pool {
  return {
    all: [
      `밤에 살펴봤는데요, ${a}과 ${b}은 같은 편이 아니에요. 둘 중 한 명은 마피아예요.`,
      `저 탐정이에요. ${a}과 ${b}, 서로 다른 편이었어요. 둘 중 누구일까요?`,
      `${a}과 ${b}을 나란히 놓고 봤어요. 편이 갈려요. 둘 중 하나는 확실히 수상해요.`,
      `제 수첩에 적혀 있어요. ${a}과 ${b}은 다른 편. 둘 중 한 명이 마피아예요.`,
      `탐정으로서 말할게요. ${a}, ${b} — 이 둘은 같은 편일 수 없어요.`,
      `어젯밤 조사 결과예요. ${a}과 ${b}은 편이 달라요. 둘을 잘 지켜봐요.`,
    ],
    sleuth: [`논리적으로 정리하죠. ${a}과 ${b}은 다른 편, 그러니 둘 중 하나가 범인이에요.`],
    timid: [`저, 저기… 제가 탐정인데요… ${a}과 ${b}은 같은 편이 아니었어요…`],
    hothead: [`잘 들어요! ${a}과 ${b}은 다른 편이에요! 둘 중 하나가 마피아라고요!`],
  };
}

/** 이 자리가 얼마나 수상해 보이는지. 직업마다 아는 것이 달라 값이 다르다. */
function suspicion(c: Ctx, i: number): number {
  if (i === c.seat || !isAlive(c, i)) return 0;
  if (isMate(c, i)) return 0;
  // 연인은 서로를 끝까지 믿는다.
  if (loverOf(c) === i) return 0.05;
  const pub = c.state.public;
  if (c.role === 'police') {
    const known = myInvestigations(c).find((inv) => inv.target === i);
    if (known) return known.mafia ? 100 : 0.05;
    if (c.claimers.includes(i)) return 30; // 나 말고 경찰이라는 사람은 가짜다.
  }
  let w = 1 + (pub.suspectCounts?.[i] ?? 0) * 0.8;
  // 탐정: '다른 편'으로 나온 두 사람 중 하나는 마피아다. 같은 편이면 둘 다 조금 덜 의심한다.
  if (c.role === 'detective') {
    for (const row of c.state.secret.pairChecks ?? []) {
      if (row.seat !== c.seat || (row.a !== i && row.b !== i)) continue;
      const other = row.a === i ? row.b : row.a;
      if (!row.same) w += isAlive(c, other) ? 4 : 9;
      else w *= 0.7;
    }
  }
  const aliveClaimers = c.claimers.filter((seat) => isAlive(c, seat));
  for (const line of c.log) {
    if (line.seat === c.seat) continue;
    if (line.tag === 'police-mafia' && line.to === i) {
      if (c.role === 'mafia') w += 4; // 마피아는 남이 지목한 시민에게 올라탄다.
      else if (c.role !== 'police') w += aliveClaimers.length <= 1 ? 8 : 3;
    }
    if (line.tag === 'police-clear' && line.to === i && c.role !== 'police' && c.role !== 'mafia' && aliveClaimers.length <= 1) w *= 0.4;
    if ((line.tag === 'accuse' || line.tag === 'police-mafia') && line.seat === i) {
      if (line.to === c.seat) w += c.role === 'mafia' ? 3 : 1.2; // 나를 의심한 사람
      else if (c.role === 'mafia' && line.to != null && c.state.secret.roles[line.to] === 'mafia') w += 3; // 동료를 의심한 사람
    }
  }
  if (c.role !== 'police' && c.role !== 'mafia' && aliveClaimers.length >= 2 && aliveClaimers.includes(i)) w += 2;
  // 경찰이라고 밝힌 사람이 한 명뿐이면 시민은 그 사람을 믿는다.
  if (c.role !== 'police' && c.role !== 'mafia' && aliveClaimers.length === 1 && aliveClaimers[0] === i) w *= 0.15;
  if (c.role === 'mafia' && c.claimers.includes(i)) w += 2;
  // 직업 밝히기: 공개된 모순은 누구나 본다. 내 직업을 사칭하면 진짜인 나는 거짓말인 줄 안다.
  const said = latestClaim(pub, i);
  if (said) {
    const cf = conflictOf(pub, i);
    if (cf?.code === 'absent') w += 20;
    else if (cf?.code === 'flip') w += 10;
    else if (cf?.code === 'dup') w += 4;
    else if (cf?.code === 'late') w += 1.5;
    if (c.role === said.role && said.role !== 'citizen' && roleCount(pub, said.role) === 1) w += 30;
    else if (!cf && c.role !== 'mafia' && (said.role === 'doctor' || said.role === 'detective' || said.role === 'lawyer')) w *= 0.6;
    else if (!cf && c.role !== 'mafia' && said.role === 'avenger') w *= 0.75;
    // 마피아는 진짜일지 모르는 경찰·탐정 주장을 먼저 치우고 싶어 한다.
    if (c.role === 'mafia' && (said.role === 'police' || said.role === 'detective')) w += 2.5;
  }
  if (c.state.secret.suspects?.[c.seat] === i) w += 3;
  if (c.mine.some((line) => line.tag === 'accuse' && line.to === i)) w += 2;
  // 대화에서 뽑은 단서. 마피아를 잡는 데 한몫한 사람은 믿는다. 시민은 단서를 더 무겁게 본다.
  const mystery = c.state.secret.mystery;
  w += clueWeight(c, i) * (c.role === 'mafia' ? 1 : 2.4 * (mystery ? levels[mystery.plan.level ?? 'normal'].wit : 1));
  w += slipSuspicion(c.state, c.seat, i);
  if (pub.sight) w += sightSuspicion(c.state, c.seat, i);
  // 사람 참가자의 말: 신뢰도가 높을수록 그 사람이 의심한 사람을 더 의심한다(시민 AI만).
  if (c.role !== 'mafia') {
    const trust = c.state.public.trust ?? [];
    for (const line of c.today) {
      if (line.to !== i || isBotSeat(c.state, line.seat) || !['accuse', 'agree'].includes(line.tag ?? '')) continue;
      w += ((trust[line.seat] ?? TRUST_START) - TRUST_START) / 18 + (line.obj ? 1.5 : 0);
    }
  }
  const m = c.state.secret.mystery;
  if (m) {
    const deep=m.plan.level==='humanoid';
    const facts=m.ledger?voteEvidence(m,i,j=>N(c,j)):[];
    if (i===0) w -= (deep ? 0.35 : 1.7) * m.bond[c.seat];
    if (m.solved && i===m.changed) w += (deep ? (facts.length ? 4 : 1) : c.persona==='sleuth' ? 6 : 3) * levels[m.plan.level ?? 'normal'].belief;
    if (m.opinion[c.seat]===i) w += deep ? 0.5 : 1.5;
    if (i!==0 && !(m.solved && i===m.changed)) w -= lean(m,c.seat,i)*(deep ? 0.2 : 0.8);
    w+=facts.slice(0,3).reduce((a,f)=>a+f.weight,0)*(deep ? 1 : 0.45);
    if(deep) {
      w+=pressure(c.state,c.seat,i);
      // Do not treat close friends backing the same claim as independent witnesses.
      const voices=[...new Set(c.today.filter(l=>l.to===i&&['accuse','intent','police-mafia'].includes(l.tag??'')).map(l=>l.seat))];
      const independent=voices.filter((j,k)=>!voices.slice(0,k).some(a=>lean(m,a,j)>0));
      if(independent.length>=2) w+=Math.min(3,independent.length-1);
      if(voices.length>independent.length) w-=1;
    }
  }
  if (m && i === 0) w *= levels[m.plan.level ?? 'normal'].calm;
  // 내 결백을 밝혀 준 사람은 쉽게 의심하지 않는다. 쪽지를 풀어 준 보람이 투표에서 돌아온다.
  if (m && i === 0 && c.role !== 'mafia' && cleared(m).includes(c.seat)) w *= 0.45;
  // 아침 쪽지로 결백이 밝혀진 사람은 시민이 의심하지 않고, 마피아도 몰아가기를 포기한다. 쪽지가 숨겨진 사람은 해명할 길이 없다.
  if (m && cleared(m).includes(i)) return c.role === 'mafia' ? Math.max(0.15, w * 0.4) : 0.15;
  if (m && c.role !== 'mafia' && buried(m).includes(i)) w += 2.5;
  return Math.max(0.15, w);
}

function pickSuspect(c: Ctx): number | undefined {
  if(c.state.secret.mystery && c.role==='police') {
    const {clear,found}=privateFindings(c.state,c.seat);
    return found.at(-1) ?? pickWeighted(c.others.filter(i=>!clear.has(i)).map(i=>[suspicion(c,i),i] as [number,number]),c.rng);
  }
  return pickWeighted(
    c.others.map((i) => [suspicion(c, i), i] as [number, number]),
    c.rng,
  );
}

/** 지난밤 사라진 자리. 없으면 null. (아침·낮·투표에서만 뜻이 있다) */
function nightVictim(c: Ctx): number | null {
  const target = c.state.secret.resolvedTarget;
  return target != null && !isAlive(c, target) ? target : null;
}

function lastExiled(c: Ctx): number | null {
  const seat = c.state.secret.lastExiled;
  return seat == null ? null : seat;
}

function elapsedMs(state: GameState, now: number): number {
  const pub = state.public;
  if (pub.phaseEndsAt == null || !pub.phaseDurationMs) return Number.POSITIVE_INFINITY;
  return pub.phaseDurationMs - (pub.phaseEndsAt - now);
}

// ───────────────────────── 단계별 대사 ─────────────────────────

type Move = [number, () => Out | null];

function runMoves(c: Ctx, moves: Move[]): Out | null {
  const pool = moves.filter((move) => move[0] > 0);
  for (let tries = 0; tries < 4 && pool.length; tries++) {
    const make = pickWeighted(pool.map((move) => [move[0], move[1]] as [number, () => Out | null]), c.rng);
    const out = make?.();
    if (out?.text) return out;
    const index = pool.findIndex((move) => move[1] === make);
    if (index >= 0) pool.splice(index, 1);
  }
  return null;
}

function nightLine(c: Ctx): Out | null {
  const exiled = lastExiled(c);
  if (exiled == null) return null;
  if (exiled < 0) return { text: say(c, LINES.nightAfterTie()), tag: 'night' };
  const e = N(c, exiled);
  // 투표로 떠난 사람의 정체는 밝혀지지 않는다. 정체가 드러난 경우에만 그 결과를 두고 말한다.
  const known = c.state.public.seats[exiled]?.deadRole ?? (c.state.public.exiledTown?.includes(exiled) ? 'citizen' : null);
  if (!known) {
    const accusedIt = c.memo.some((m) => m.s === c.seat && m.k === 'acc' && m.t === exiled);
    if (accusedIt && c.rng() < 0.5) return { text: say(c, LINES.nightAccuserHope(e)), tag: 'night' };
    return { text: say(c, LINES.nightAfterExile(e)), tag: 'night' };
  }
  return { text: say(c, known === 'mafia' ? CASE.nightExileMafia(e) : CASE.nightExileTown(e)), tag: 'night' };
}

/** 밤이 지난 낮의 첫마디는 밤사이 일어난 일에 대한 말이다(아침 단계가 따로 없다). */
function openingLine(c: Ctx): Out | null {
  if (!c.state.public.morningText) return null;
  const key = `day:${c.day}`;
  if (c.mine.some((line) => line.key === key)) return null;
  return morningLine(c);
}

function morningLine(c: Ctx): Out | null {
  const victim = nightVictim(c);
  const moves: Move[] = [];
  if (victim != null) {
    const v = N(c, victim);
    moves.push([5, () => ({ text: say(c, LINES.morningDeath(v)), tag: 'morning' })]);
    if (c.log.some((line) => line.seat === victim && isPoliceTag(line.tag))) {
      moves.push([9, () => ({ text: say(c, LINES.morningDeathPolice(v)), tag: 'morning-police' })]);
    }
    if (c.mine.some((line) => line.tag === 'accuse' && line.to === victim)) {
      moves.push([7, () => ({ text: say(c, LINES.morningDeathISuspected(v)), tag: 'sorry' })]);
    }
    const lastAccuse = [...c.log].reverse().find((line) => line.seat === victim && (line.tag === 'accuse' || line.tag === 'police-mafia') && line.to != null);
    if (lastAccuse?.to != null && isAlive(c, lastAccuse.to)) {
      const x = lastAccuse.to;
      if (x === c.seat) moves.push([8, () => ({ text: say(c, LINES.morningDeathAccusedMe(v)), tag: 'defend' })]);
      else if (!isMate(c, x)) moves.push([5, () => ({ text: say(c, LINES.morningDeathAccused(v, N(c, x))), to: x, tag: 'accuse', suspect: x })]);
    }
  } else {
    moves.push([6, () => ({ text: say(c, LINES.morningSafe()), tag: 'morning' })]);
    const saved = c.state.secret.resolvedTarget != null;
    if (c.role === 'doctor' && saved) moves.push([3, () => ({ text: say(c, LINES.morningSafeDoctor()), tag: 'morning' })]);
    if (c.role === 'mafia') moves.push([2.5, () => ({ text: say(c, LINES.morningSafeMafia()), tag: 'morning' })]);
  }
  if (anyoneToday(c, 'count') < 1) moves.push([1.5, () => ({ text: say(c, LINES.morningCount(c.living.length)), tag: 'count' })]);
  return runMoves(c, moves);
}

/** 오늘 낮, 아직 대답하지 않은 나에 대한 지목. */
function pendingAccusation(c: Ctx): BotLine | null {
  const hit = [...c.today]
    .reverse()
    .find((line) => line.to === c.seat && line.seat !== c.seat && (line.tag === 'accuse' || line.tag === 'catch' || line.tag === 'police-mafia' || line.tag === 'ask' || line.tag === 'ask-vote' || line.tag === 'ask-result'));
  if (!hit) return null;
  const answered = c.mineToday.some((line) => line.at > hit.at);
  return answered ? null : hit;
}

function defendLine(c: Ctx, accuser: BotLine | null, heavy: boolean): Out {
  const s = accuser ? N(c, accuser.seat) : '';
  if(c.state.secret.mystery && accuser?.seat===0 && accuser.tag==='accuse' && !saidToday(c,'memory')) {
    const support=pastSupport(c.state,c.seat);
    if(support?.switched && !support.backed)
      return {text:(support.priorDay===c.day?'아까':support.priorDay+'일차에')+' 제 편을 들어 주셨잖아요. 어떤 말 때문에 생각이 바뀌었어요?',to:0,tag:'memory'};
  }
  const fakePolice = accuser?.tag === 'police-mafia';
  // 거짓말쟁이로 몰렸을 때: 정말 그 직업이면 버티고, 거짓말이었으면 흔들린다(마피아는 당황하기 쉽다).
  if (accuser?.tag === 'catch') {
    const said = latestClaim(c.state.public, c.seat);
    if (said) {
      const honest = c.role === said.role;
      if (!honest && c.role === 'mafia' && c.rng() < 0.35 * slipRate(c)) return { text: say(c, TRIAL.fluster(s)), to: accuser.seat, tag: 'fluster' };
      const counter = honest && !isMate(c, accuser.seat) && c.rng() < 0.5;
      return { text: say(c, caughtReply(s, CLAIM_NAME[said.role], honest)), to: accuser.seat, tag: 'defend', suspect: counter ? accuser.seat : undefined };
    }
  }
  // 경찰: 몰리면 정체와 조사 결과를 밝힌다.
  if (c.role === 'police') {
    if (!c.iClaimed && (heavy || c.rng() < 0.6)) {
      const found = myInvestigations(c).find((inv) => inv.mafia && isAlive(c, inv.target));
      if (found) return { text: say(c, LINES.policeFoundMafia(N(c, found.target))), to: found.target, tag: 'police-mafia', suspect: found.target, claim: 'police' };
      return { text: say(c, heavy ? LINES.policeUnderFire() : LINES.policeSelfClaim()), tag: 'police-claim', claim: 'police' };
    }
    if (fakePolice && accuser) return { text: say(c, LINES.counterClaim(s)), to: accuser.seat, tag: 'police-mafia', suspect: accuser.seat, claim: 'police' };
  }
  // 의사: 많이 몰리거나 사람이 얼마 안 남으면 정체를 밝힌다.
  if (c.role === 'doctor' && !saidToday(c, 'doctor-claim') && (heavy ? c.rng() < 0.45 : c.living.length <= 5 && c.rng() < 0.3)) {
    return { text: say(c, heavy ? LINES.doctorUnderFire() : LINES.doctorClaim()), tag: 'doctor-claim', claim: 'doctor' };
  }
  // 변호사·탐정·복수의 화신: 몰리면 정체를 밝힌다(복수의 화신은 "나를 찍으면 데려간다"는 경고).
  const myClaim = latestClaim(c.state.public, c.seat);
  if (heavy && !myClaim && (c.role === 'lawyer' || c.role === 'detective' || c.role === 'avenger')) {
    const chance = c.role === 'avenger' ? 0.55 : c.role === 'detective' ? 0.45 : 0.4;
    if (c.rng() < chance) return { text: say(c, claimRole(c.role)), tag: 'claim', claim: c.role };
  }
  // 마피아: 몰리면 그럴듯한 직업으로 둘러댄다. 서두르면 이번 판에 없는 직업을 대거나 남의 직업과 겹쳐 들킨다.
  if (c.role === 'mafia' && heavy && !myClaim && !fakePolice && c.rng() < bluffRate(c)) {
    const bluff = bluffRole(c);
    if (bluff) return { text: say(c, claimRole(bluff)), tag: 'claim', claim: bluff };
  }
  // 가짜 경찰에게 지목당한 시민·의사는 그 사람이 거짓말쟁이임을 안다.
  if (fakePolice && accuser && c.role !== 'mafia') {
    return { text: say(c, LINES.accusedByFakePolice(s)), to: accuser.seat, tag: 'accuse', suspect: accuser.seat };
  }
  // 마피아: 진짜 경찰에게 걸리면 자기가 경찰이라고 맞선다.
  if (c.role === 'mafia' && fakePolice && accuser && !isMate(c, accuser.seat) && !saidToday(c, 'police-mafia', accuser.seat)) {
    return { text: say(c, LINES.counterClaim(s)), to: accuser.seat, tag: 'police-mafia', suspect: accuser.seat, claim: 'police' };
  }
  // 결정적 지적(obj)을 받으면: 마피아는 정곡을 찔려 당황하기 쉽고, 시민은 차분히 받아친다.
  if (accuser?.why) {
    const code = accuser.why.split(':')[0];
    // 결정적 지적일수록, 그리고 사실(표에 대한 말)일수록 더 흔들린다.
    const hard = (code === 'slip' || code === 'intentBreak' ? 1 : code === 'flustered' ? 0.6 : 0.8) * (accuser.obj ? 1 : 0.55);
    if (c.role === 'mafia' && !c.mineToday.some((line) => line.tag === 'fluster') && c.rng() < Math.min(0.98, FLUSTER[c.persona] * hard * slipRate(c))) {
      return { text: say(c, TRIAL.fluster(N(c, accuser.seat))), to: accuser.seat, tag: 'fluster' };
    }
    if (c.role !== 'mafia' && accuser.obj && c.rng() < 0.45) return { text: say(c, TRIAL.composed(N(c, accuser.seat))), to: accuser.seat, tag: 'defend' };
  }
  // 근거를 들어 지목했으면 그 근거에 대답한다.
  if (accuser?.why && c.rng() < 0.85) {
    const rebut = rebutOut(c, accuser);
    if (rebut) return rebut;
  }
  if (heavy) {
    // 나를 모는 사람 가운데 한 명을 되받아친다.
    const pushers = c.today
      .filter((line) => line.to === c.seat && (line.tag === 'accuse' || line.tag === 'agree'))
      .map((line) => line.seat)
      .filter((seat) => seat !== c.seat && isAlive(c, seat) && !isMate(c, seat));
    const x = pickFrom(pushers, c.rng) ?? (c.role === 'mafia' ? pickSuspect(c) : undefined);
    if (x != null && !saidToday(c, 'accuse', x) && c.rng() < 0.45) return { text: say(c, LINES.defendHeavyCounter(N(c, x))), to: x, tag: 'accuse', suspect: x };
    return { text: say(c, LINES.defendHeavy(c.marks)), tag: 'defend' };
  }
  if (accuser && accuser.tag !== 'ask') {
    const counter = !isMate(c, accuser.seat) && c.rng() < 0.35;
    return { text: say(c, LINES.defend(s)), to: accuser.seat, tag: 'defend', suspect: counter ? accuser.seat : undefined };
  }
  if (c.marks > 0) return { text: say(c, c.marks === 1 ? LINES.defendOneMark() : LINES.defendMarks(c.marks)), tag: 'marks' };
  return { text: say(c, LINES.selfCitizen()), tag: 'self' };
}

function dayLine(c: Ctx): Out | null {
  const pub = c.state.public;
  const moves: Move[] = [];
  // 성격마다 즐겨 쓰는 말이 다르다(style). 같은 상황에서도 고르는 말이 달라진다.
  const style = STYLE[c.persona];
  const add = (w: number, make: () => Out | null, kind = '') => {
    const v = w * (kind ? style[kind] ?? 1 : 1);
    if (v > 0) moves.push([v, make]);
  };
  if (c.state.public.config.slips) {
    add(7, () => {
      const text = speakSlip(c.state, c.seat, c.rng);
      return text ? { text, tag: 'note' } : null;
    });
  }
  const heavy = c.marks >= 2;
  const dayLines = c.today.filter((line) => line.key === `day:${c.day}`);
  const aliveClaimers = c.claimers.filter((seat) => isAlive(c, seat));
  const endgame = c.living.length <= 4;

  // 1) 나에 대한 지목·질문에 대답한다. 물음표가 몰리면 훨씬 자주 나온다.
  const pending = pendingAccusation(c);
  if (pending?.tag === 'ask-result') {
    // 경찰이라고 밝혔으면 조사 결과를 내놓는다. 가짜 경찰(마피아)은 시민 한 명을 마피아로 몬다.
    add(30, () => {
      if (c.role === 'police') {
        const inv = myInvestigations(c);
        const found = inv.find((row) => row.mafia && isAlive(c, row.target));
        if (found) return { text: say(c, LINES.policeFoundMafia(N(c, found.target))), to: found.target, tag: 'police-mafia', suspect: found.target };
        const clear = inv.find((row) => !row.mafia && isAlive(c, row.target));
        if (clear) return { text: say(c, LINES.policeFoundClear(N(c, clear.target))), to: clear.target, tag: 'police-clear' };
        return { text: say(c, LINES.unsure()), tag: 'unsure' };
      }
      const t = pickSuspect(c);
      return t == null ? null : { text: say(c, LINES.fakeClaim(N(c, t))), to: t, tag: 'police-mafia', suspect: t, claim: 'police' };
    });
  } else if (pending?.tag === 'ask-vote') {
    return ansVoteOut(c, pending);
  } else if (pending) {
    if (pending.tag === 'ask') {
      // 누가 수상하냐고 물으면 딴소리하지 않고 이름을 댄다. 단서가 있으면 그 단서로 대답한다.
      const t = pickSuspect(c);
      if (t == null) return { text: say(c, LINES.unsure()), tag: 'unsure' };
      const clue = cluesOf(c).find((cl) => cl.about === t && cl.w > 0 && !c.today.some((line) => line.why === clueKey(cl)));
      if (clue && c.rng() < 0.7) return clueOut(c, clue);
      return { text: say(c, LINES.accuse(N(c, t))), to: t, tag: 'accuse', suspect: t };
    } else {
      // 지목당하면 딴소리하지 않고 먼저 받아친다. 결정적 지적이면 반드시.
      if (pending.obj || c.rng() < 0.85) return defendLine(c, pending, heavy);
      add(14, () => defendLine(c, pending, heavy));
    }
  }
  const defended = c.mineToday.filter((line) => line.tag === 'defend').length;
  if (heavy && !defended && c.rng() < 0.7) return defendLine(c, null, true);
  if (heavy && defended < 3) add(defended ? 5 : 22, () => defendLine(c, null, true));
  else if (c.marks === 1 && !saidToday(c, 'marks') && !pending) add(4, () => ({ text: say(c, LINES.defendOneMark()), tag: 'marks' }));

  // 1-5) 거짓말 잡기: 공개된 모순(없는 직업·말 바꾸기·같은 직업 둘·몰리고 나서 밝히기),
  //      그리고 내 진짜 직업을 사칭한 사람. 마피아는 동료의 거짓말은 덮고, 진짜일지 모르는 경찰·탐정을 친다.
  for (const [w, make] of catchMoves(c)) add(w, make);

  // 2-0) 탐정: '다른 편' 결과를 밝힌다(둘 중 하나는 마피아).
  if (c.role === 'detective') {
    const row = [...(c.state.secret.pairChecks ?? [])].reverse().find((r) => r.seat === c.seat && !r.same && isAlive(c, r.a) && isAlive(c, r.b));
    if (row && !saidToday(c, 'detective-diff')) {
      const sa = suspicion(c, row.a);
      const sb = suspicion(c, row.b);
      const t = sa >= sb ? row.a : row.b;
      add(endgame || heavy ? 26 : 12, () => ({ text: say(c, detectiveDiff(N(c, row.a), N(c, row.b))), to: t, tag: 'detective-diff', suspect: t, claim: 'detective' }));
    }
  }

  // 2) 경찰: 조사 결과.
  if (c.role === 'police') {
    const inv = myInvestigations(c);
    const found = inv.find((row) => row.mafia && isAlive(c, row.target));
    if (found) {
      const t = found.target;
      if (!saidToday(c, 'police-mafia', t)) {
        add(endgame || heavy ? 30 : 14, () => ({ text: say(c, LINES.policeFoundMafia(N(c, t))), to: t, tag: 'police-mafia', suspect: t }));
      } else if (c.mineToday.filter((line) => line.tag === 'police-repeat').length < 2) {
        add(4, () => ({ text: say(c, LINES.policeRepeat(N(c, t))), to: t, tag: 'police-repeat', suspect: t }));
      }
    }
    const clear = inv.find((row) => !row.mafia && isAlive(c, row.target) && !saidToday(c, 'police-clear', row.target) && !saidToday(c, 'vouch', row.target));
    if (clear) {
      const t = clear.target;
      if (c.iClaimed || endgame) add(5, () => ({ text: say(c, LINES.policeFoundClear(N(c, t))), to: t, tag: 'police-clear' }));
      else add(2.5, () => ({ text: say(c, LINES.vouchKnown(N(c, t))), to: t, tag: 'vouch' }));
    }
    const fake = aliveClaimers.find((seat) => !saidToday(c, 'police-mafia', seat));
    if (fake != null) add(18, () => ({ text: say(c, LINES.counterClaim(N(c, fake))), to: fake, tag: 'police-mafia', suspect: fake }));
  }

  // 3) 마피아: 진짜 경찰에 맞서거나, 가짜 경찰을 자처하거나, 남의 지목에 올라탄다.
  if (c.role === 'mafia') {
    const hunter = aliveClaimers.find(
      (seat) =>
        !isMate(c, seat) &&
        c.log.some((line) => line.seat === seat && line.tag === 'police-mafia' && line.to != null && c.state.secret.roles[line.to] === 'mafia') &&
        !saidToday(c, 'police-mafia', seat) &&
        !saidToday(c, 'doubt', seat),
    );
    if (hunter != null) {
      add(9, () => ({ text: say(c, LINES.counterClaim(N(c, hunter))), to: hunter, tag: 'police-mafia', suspect: hunter }));
      add(6, () => ({ text: say(c, LINES.doubtPolice(N(c, hunter))), to: hunter, tag: 'doubt' }));
    }
    if (!c.iClaimed && c.claimers.length === 0 && c.day >= 2) {
      add(0.8, () => {
        const t = pickSuspect(c);
        return t == null ? null : { text: say(c, LINES.fakeClaim(N(c, t))), to: t, tag: 'police-mafia', suspect: t, claim: 'police' };
      });
    }
  }

  // 4) 경찰이라는 사람의 말을 믿을지 말지.
  if (c.role !== 'police') {
    const claims = c.log.filter((line) => line.tag === 'police-mafia' && line.seat !== c.seat && line.to != null && isAlive(c, line.to) && isAlive(c, line.seat));
    const claim = claims[claims.length - 1];
    if (claim?.to != null && claim.to !== c.seat) {
      const p = claim.seat;
      const t = claim.to;
      const againstUs = c.role === 'mafia' && (c.state.secret.roles[t] === 'mafia');
      if (!againstUs && !saidToday(c, 'accuse', t)) {
        add(aliveClaimers.length <= 1 ? 6 : 3, () => ({ text: say(c, LINES.believePolice(N(c, p), N(c, t))), to: t, tag: 'accuse', suspect: t }));
      }
      if (!saidToday(c, 'doubt', p) && !isMate(c, p)) add(againstUs ? 5 : 1.5, () => ({ text: say(c, LINES.doubtPolice(N(c, p))), to: p, tag: 'doubt' }));
    }
    if (aliveClaimers.length >= 2 && anyoneToday(c, 'two-police') < 2 && !saidToday(c, 'two-police')) {
      add(7, () => ({ text: say(c, LINES.twoPolice(N(c, aliveClaimers[0]), N(c, aliveClaimers[1]))), tag: 'two-police' }));
    }
  }

  // 5) 방금 나온 남의 지목에 맞장구치거나 반박한다.
  const lastOther = [...dayLines].reverse().find((line) => line.seat !== c.seat && line.to != null && line.to !== c.seat && (line.tag === 'accuse' || line.tag === 'police-mafia') && isAlive(c, line.to));
  if (lastOther?.to != null && !c.mineToday.some((line) => line.at > lastOther.at)) {
    const s = lastOther.seat;
    const t = lastOther.to;
    add(4.5, () => {
      const known = c.role === 'police' ? myInvestigations(c).find((row) => row.target === t) : undefined;
      if (known && !known.mafia) return { text: say(c, LINES.vouchKnown(N(c, t))), to: t, tag: 'vouch' };
      // 어려움 마피아는 동료를 대놓고 감싸지 않는다(감싸기 단서를 남기지 않게).
      if (isMate(c, t) && c.rng() < 1 - slipRate(c) * 0.6) return null;
      const agrees = isMate(c, t) ? false : c.role === 'mafia' || known?.mafia ? true : suspicion(c, t) >= 3 || c.rng() < 0.5;
      if (agrees) return { text: say(c, LINES.agree(N(c, s), N(c, t))), to: t, tag: 'agree', suspect: c.rng() < 0.6 ? t : undefined };
      return { text: say(c, LINES.doubt(N(c, s), N(c, t))), to: s, about: t, tag: 'doubt' };
    }, 'agree');
  }

  // 5-0) 법정 장면: 결정적 지적 → 당황 → 술렁임 → 버티기/무너짐.
  const recent = dayLines.slice(-4);
  const flusterLine = [...recent].reverse().find((line) => line.tag === 'fluster' && line.seat !== c.seat && isAlive(c, line.seat));
  if (flusterLine && !c.today.some((line) => line.seat === c.seat && line.at > flusterLine.at)) {
    const t = flusterLine.seat;
    // 지켜보던 사람이 술렁인다. 동료 마피아는 화제를 돌리려 한다.
    if (isMate(c, t)) add(6, () => ({ text: say(c, LINES.antiBandwagon(N(c, t))), about: t, memo: 'def', tag: 'band' }), 'doubt');
    else if (anyoneToday(c, 'gasp') < 2) add(40, () => ({ text: say(c, TRIAL.gasp(N(c, t))), to: t, tag: 'gasp', memo: 'acc', suspect: c.rng() < 0.7 ? t : undefined }), 'agree');
  }
  // 내가 당황한 뒤: 엉뚱한 사람에게 화살을 돌리거나, 드물게 무너진다.
  const myFluster = [...c.mineToday].reverse().find((line) => line.tag === 'fluster');
  if (myFluster && !c.mineToday.some((line) => line.at > myFluster.at && (line.tag === 'deflect' || line.tag === 'breakdown'))) {
    const others = c.others.filter((i) => !isMate(c, i) && i !== myFluster.to);
    const x = pickWeighted(others.map((i) => [1 + (pub.suspectCounts?.[i] ?? 0), i] as [number, number]), c.rng);
    if (c.marks >= 3 && c.rng() < 0.25) return { text: say(c, TRIAL.breakdown()), tag: 'breakdown' };
    if (x != null) return { text: say(c, TRIAL.deflect(N(c, x))), to: x, tag: 'deflect', suspect: x };
  }
  // 누가 결정적으로 짚었으면(사람이든 AI든): 동의하거나, 상대 해명이 그럴듯하면 빗나갔다고 말한다.
  const objLine = [...recent].reverse().find((line) => line.obj && line.seat !== c.seat && line.to != null && line.to !== c.seat);
  if (objLine?.to != null && !c.today.some((line) => line.seat === c.seat && line.at > objLine.at) && isAlive(c, objLine.to)) {
    const t = objLine.to;
    const answer = c.today.find((line) => line.seat === t && line.at > objLine.at);
    if (!answer) {
      if (!isMate(c, t)) add(isBotSeat(c.state, objLine.seat) ? 4 : 9, () => ({ text: say(c, TRIAL.nodSharp(N(c, objLine.seat))), to: t, tag: 'agree', suspect: c.rng() < 0.5 ? t : undefined }), 'agree');
    } else if (answer.tag === 'defend' && (isMate(c, t) || c.rng() < 0.4)) {
      add(6, () => ({ text: say(c, TRIAL.nodMiss(N(c, objLine.seat), N(c, t))), to: objLine.seat, about: t, tag: 'doubt' }), 'doubt');
    }
  }

  // 5-1) 방금 나온 해명·대답을 듣고 어느 쪽 말이 맞는지 거든다.
  const lastLine = dayLines[dayLines.length - 1];
  if (lastLine && lastLine.seat !== c.seat && lastLine.to != null && lastLine.to !== c.seat && lastLine.tag === 'defend' && isAlive(c, lastLine.to) && isAlive(c, lastLine.seat)) {
    const t = lastLine.seat;
    const s = lastLine.to;
    add(5, () => {
      const known = c.role === 'police' ? myInvestigations(c).find((row) => row.target === t) : undefined;
      const withAccuser = known
        ? known.mafia
        : isMate(c, t)
          ? false
          : isMate(c, s) || c.role === 'mafia'
            ? true
            : clueWeight(c, t) >= 2
              ? c.rng() < 0.8
              : c.rng() < (suspicion(c, t) >= 3 ? 0.6 : 0.35);
      return withAccuser
        ? { text: say(c, CASE.sideAccuser(N(c, s), N(c, t))), to: t, tag: 'agree', suspect: c.rng() < 0.5 ? t : undefined }
        : { text: say(c, CASE.sideTarget(N(c, s), N(c, t))), to: s, about: t, tag: 'doubt' };
    }, 'agree');
  }

  // 5-2) 대화에서 찾은 단서를 짚는다. 아직 아무도 말하지 않은 것부터.
  if (c.mineToday.filter((line) => line.why).length < (endgame ? 4 : 3)) {
    const fresh = cluesOf(c).filter((cl) => {
      if (c.today.some((line) => line.why === clueKey(cl))) return false;
      if (c.role === 'mafia' && cl.w < 0) return false; // 마피아는 시민을 믿어 주자고 나서지 않는다.
      if (c.role === 'police') {
        const known = myInvestigations(c).find((row) => row.target === cl.about);
        if (known && known.mafia !== cl.w > 0) return false; // 조사 결과와 어긋나는 단서는 입에 올리지 않는다.
      }
      return true;
    });
    const best = pickWeighted(fresh.map((cl) => [cl.w * cl.w, cl] as [number, Clue]), c.rng);
    if (best) add(Math.abs(best.w) >= 5 ? 22 : heavy ? 5 : 10, () => clueOut(c, best), 'clue');
  }

  // 5-3) 내가 지목한 사람이 해명했으면, 구체적으로 캐묻는다.
  const myAcc = [...c.mineToday].reverse().find((line) => (line.tag === 'accuse' || line.tag === 'agree') && line.to != null);
  if (myAcc?.to != null && isAlive(c, myAcc.to)) {
    const t = myAcc.to;
    const replied = c.today.some((line) => line.seat === t && line.at > myAcc.at && (line.tag === 'defend' || line.tag === 'self' || line.tag === 'marks'));
    const asked = c.today.some((line) => line.to === t && line.at > myAcc.at && (line.tag === 'ask' || line.tag === 'ask-vote'));
    if (replied && !asked && !isMate(c, t)) add(8, () => pressOut(c, t), 'ask');
  }
  if (c.day >= 2 && c.mineToday.filter((line) => line.tag === 'ask-vote').length < 1 && !heavy) {
    add(2.2, () => {
      const t = pickSuspect(c);
      return t != null && canAskVote(c, t) && !isMate(c, t) ? { text: say(c, CASE.askVote(N(c, t))), to: t, tag: 'ask-vote' } : null;
    }, 'ask');
  }

  // 5-4) 얘기가 쌓이면 누군가 정리하고, 각자 오늘 누구를 찍을지 밝힌다.
  if (dayLines.length >= 6 && !saidToday(c, 'recap') && anyoneToday(c, 'recap') < Math.floor(dayLines.length / 12) + 1) {
    add(c.persona === 'sleuth' ? 6 : 2.5, () => recapOut(c), 'recap');
  }
  if (!saidToday(c, 'intent') && c.mineToday.length >= 3 && dayLines.length >= 10) add(endgame ? 7 : 4, () => intentOut(c), 'intent');

  // 5-5) 경찰이라고 밝힌 사람이 몰리면 시민은 막아서고, 조사 결과를 묻는다.
  const lone = aliveClaimers.length === 1 ? aliveClaimers[0] : null;
  if (lone != null && c.role !== 'police' && !isMate(c, lone)) {
    const loneMarks = pub.suspectCounts?.[lone] ?? 0;
    if (c.role !== 'mafia' && loneMarks >= 1 && !saidToday(c, 'vouch', lone) && anyoneToday(c, 'trust') < 3) {
      add(loneMarks >= 2 ? 16 : 6, () => ({ text: say(c, CASE.trustClaim(N(c, lone))), to: lone, tag: 'vouch', memo: 'def' }));
    }
    const told = c.log.some((line) => line.seat === lone && (line.tag === 'police-mafia' || line.tag === 'police-clear'));
    if ((!c.state.secret.mystery || c.day>1) && !told && isBotSeat(c.state, lone) && !c.today.some((line) => line.tag === 'ask-result')) {
      add(5, () => ({ text: say(c, CASE.askResult(N(c, lone))), to: lone, tag: 'ask-result' }));
    }
  }

  // 6) 물음표가 몰린 사람.
  const counts = pub.suspectCounts ?? [];
  const top = c.others.reduce<number | null>((best, i) => ((counts[i] ?? 0) >= 2 && (best == null || (counts[i] ?? 0) > (counts[best] ?? 0)) ? i : best), null);
  if (top != null && !saidToday(c, 'band') && anyoneToday(c, 'band') < 3) {
    add(3, () => {
      const push = isMate(c, top) ? false : c.role === 'mafia' ? true : suspicion(c, top) >= 3 || c.rng() < 0.6;
      return push
        ? { text: say(c, LINES.bandwagon(N(c, top), counts[top] ?? 0)), to: top, memo: 'acc', tag: 'band', suspect: c.rng() < 0.5 ? top : undefined }
        : { text: say(c, LINES.antiBandwagon(N(c, top))), about: top, memo: 'def', tag: 'band' };
    }, 'agree');
  }

  // 7) 내 의심.
  if (c.mineToday.filter((line) => line.tag === 'accuse').length < 2) {
    add(heavy ? 2 : 5, () => {
      const t = pickSuspect(c);
      if (t == null) return null;
      const before = c.mine.some((line) => line.tag === 'accuse' && line.to === t && !line.key.endsWith(`:${c.day}`));
      return { text: say(c, before && c.rng() < 0.6 ? LINES.accuseAgain(N(c, t)) : LINES.accuse(N(c, t))), to: t, tag: 'accuse', suspect: t };
    }, 'accuse');
  }

  // 8) 말이 없는 사람(주로 사람 참가자)에게 묻는다.
  const quiet = c.others.filter((i) => !c.today.some((line) => line.seat === i) && !c.today.some((line) => line.tag === 'ask' && line.to === i));
  if (quiet.length && c.mineToday.filter((line) => line.tag === 'ask').length < 2 && !heavy) {
    add(2.5, () => {
      const t = pickFrom(quiet, c.rng);
      return t == null ? null : { text: say(c, LINES.askQuiet(N(c, t))), to: t, tag: 'ask' };
    }, 'ask');
  }

  // 9) 판의 흐름.
  // 직업을 막 받은 첫 낮에는 인사부터 나눈다.
  if (c.day === 1 && !saidToday(c, 'hello') && anyoneToday(c, 'hello') < 4 && dayLines.length < 6) {
    add(dayLines.length ? 5 : 30, () => ({ text: say(c, LINES.hello()), tag: 'hello' }));
  }
  if (!dayLines.length) {
    add(9, () => ({ text: say(c, LINES.dayOpen()), tag: 'open' }));
    if (c.day === 1) add(5, () => ({ text: say(c, LINES.dayFirst()), tag: 'open' }));
  } else if (c.day === 1 && anyoneToday(c, 'first') < 2 && !saidToday(c, 'first')) add(2, () => ({ text: say(c, LINES.dayFirst()), tag: 'first' }));
  if (endgame && !saidToday(c, 'endgame') && anyoneToday(c, 'endgame') < 2) add(3.5, () => ({ text: c.state.secret.mystery ? c.living.length===3?'셋이 남았어요. 시민을 고르면 마피아와 한 명씩 남아요.':'넷이 남았어요. 오늘의 표와 밤의 선택을 함께 생각해요.' : say(c, LINES.endgame(c.living.length)), tag: 'endgame' }), 'idle');
  if (c.day >= 2 && pub.config.mafia > 1 && anyoneToday(c, 'mcount') < 1) add(0.8, () => ({ text: say(c, LINES.mafiaCount(pub.config.mafia)), tag: 'mcount' }), 'recap');
  const exiled = lastExiled(c);
  if (c.day >= 2 && exiled != null && exiled >= 0 && anyoneToday(c, 'recall') < 2 && !saidToday(c, 'recall')) {
    add(1.5, () => ({ text: say(c, LINES.recallExile(N(c, exiled))), tag: 'recall' }), 'recap');
  }
  if (c.role === 'doctor' && c.day >= 2 && nightVictim(c) == null && c.state.secret.resolvedTarget != null && !saidToday(c, 'hint')) {
    add(1.5, () => ({ text: say(c, LINES.doctorHint()), tag: 'hint' }));
  }
  const agreeing = (pub.nextReady ?? []).filter((v, i) => v === true && pub.seats[i]?.alive).length;
  if (agreeing >= 2 && anyoneToday(c, 'nextcount') < 1) add(1, () => ({ text: say(c, LINES.nextCount(agreeing)), tag: 'nextcount' }));
  if (!saidToday(c, 'unsure') && !heavy) add(1.5, () => ({ text: say(c, LINES.unsure()), tag: 'unsure' }));
  if (!saidToday(c, 'self') && !heavy) add(1, () => ({ text: say(c, LINES.selfCitizen()), tag: 'self' }));
  return runMoves(c, moves);
}

/** 표를 던질 때 하는 말. */
function voteCastLine(c: Ctx, target: number): Out | null {
  if (target === ABSTAIN_TARGET) return { text: say(c, LINES.voteAbstain()), tag: 'vote' };
  const t = N(c, target);
  if (c.role === 'police' && myInvestigations(c).some((inv) => inv.mafia && inv.target === target)) {
    return { text: say(c, LINES.votePolice(t)), to: target, tag: 'vote' };
  }
  const claim = [...c.log].reverse().find((line) => line.tag === 'police-mafia' && line.to === target && line.seat !== c.seat);
  if (claim && c.role !== 'mafia' && c.rng() < 0.45) return { text: say(c, LINES.voteFollow(N(c, claim.seat), t)), to: target, tag: 'vote' };
  if (c.mineToday.some((line) => line.tag === 'intent' && line.to === target) && c.rng() < 0.5) return { text: say(c, CASE.voteAsSaid(t)), to: target, tag: 'vote' };
  const open = c.role === 'mafia' ? 0.55 : 0.65;
  return c.rng() < open ? { text: say(c, LINES.voteOpen(t)), to: target, tag: 'vote' } : { text: say(c, LINES.voteSecret()), tag: 'vote' };
}

function voteLine(c: Ctx): Out | null {
  const pub = c.state.public;
  const counts = pub.suspectCounts ?? [];
  const mostMarked = c.living.every((i) => (counts[i] ?? 0) <= c.marks);
  if (c.marks >= 2 && mostMarked && !saidToday(c, 'plea')) return { text: say(c, LINES.votePlea()), tag: 'plea' };
  const remain = pub.phaseEndsAt != null ? pub.phaseEndsAt - c.now : Number.POSITIVE_INFINITY;
  if (remain < 12000 && (pub.voteCast ?? 0) < c.living.length && anyoneToday(c, 'hurry') < 1) return { text: say(c, LINES.voteHurry()), tag: 'hurry' };
  return null;
}

function endedLine(c: Ctx): Out | null {
  const pub = c.state.public;
  const mafiaWon = pub.winner === 'mafia';
  const moves: Move[] = [];
  if (c.role === 'mafia') moves.push([6, () => ({ text: say(c, mafiaWon ? LINES.endMafiaWin() : LINES.endMafiaLose()), tag: 'end' })]);
  else if (mafiaWon) {
    const mafia = c.state.secret.roles.map((role, seat) => (role === 'mafia' ? seat : -1)).filter((seat) => seat >= 0);
    const m = pickFrom(mafia, c.rng);
    if (m != null) moves.push([5, () => ({ text: say(c, LINES.endTownLose(N(c, m))), tag: 'end' })]);
    if (c.role === 'police') moves.push([5, () => ({ text: say(c, LINES.endPoliceLose()), tag: 'end' })]);
    if (c.role === 'doctor') moves.push([5, () => ({ text: say(c, LINES.endDoctorLose()), tag: 'end' })]);
  } else {
    moves.push([5, () => ({ text: say(c, LINES.endTownWin()), tag: 'end' })]);
    if (c.role === 'police') moves.push([5, () => ({ text: say(c, LINES.endPoliceWin()), tag: 'end' })]);
    if (c.role === 'doctor') moves.push([5, () => ({ text: say(c, LINES.endDoctorWin()), tag: 'end' })]);
    if ((pub.detectiveKings ?? []).includes(c.seat)) moves.push([9, () => ({ text: say(c, LINES.endKing()), tag: 'end' })]);
  }
  moves.push([2.5, () => ({ text: say(c, LINES.endGG()), tag: 'end' })]);
  return runMoves(c, moves);
}

// ───────────────────────── 말하기 ─────────────────────────

/** 한 사람이 한 단계에서 하는 말 수. 몰리면 더 한다. */
function lineCap(c: Ctx): number {
  const extra = c.marks >= 2 ? 4 : c.marks === 1 ? 1 : 0;
  if (c.phase === 'day') return 12 + extra;
  if (c.phase === 'morning' || c.phase === 'ended') return 2;
  if (c.phase === 'vote') return 2 + (c.marks >= 2 ? 1 : 0);
  return 1;
}

/** 누가 말한 뒤 다음 말이 나오기까지의 최소 간격(ms). 대화가 읽히게 한다. */
const GLOBAL_GAP: Partial<Record<Phase, number>> = { night: 1700, morning: 1800, day: 1500, vote: 1300, roulette: 600, ended: 1700 };

/** 앞사람 말이 길수록 읽을 틈을 더 준다(글자당 45ms, 최대 2.6초 더). */
function readingGap(base: number, last: BotLine | undefined): number {
  return base + Math.min(2600, (last?.text.length ?? 0) * 45);
}

export function appendLine(state: GameState, seat: number, now: number, out: Out): GameState {
  const key = `${state.public.phase}:${state.public.day}`;
  const line: BotLine = { seat, text: out.text, at: now, key };
  if (out.to != null) line.to = out.to;
  if (out.tag) line.tag = out.tag;
  if (out.why) line.why = out.why;
  if (out.about != null) line.about = out.about;
  if (out.obj) line.obj = out.obj;
  if(state.secret.mystery?.plan.level==='easy' && seat!==0) line.text=juniorLine(line,state.public,state.secret.heard,hashOf(`${now}:${seat}`));
  const m=remember(state,line);
  const declarations=m?.ledger && noteDeclaration(m,state.public,line);
  let next: GameState = {
    ...state,
    ...(m && (declarations || m!==state.secret.mystery) ? {secret:{...state.secret,mystery:declarations?{...m,declarations}:m}}:{}),
    public: { ...state.public, botTalk: [...(state.public.botTalk ?? []), line].slice(-TALK_KEEP) },
  };
  if (next.secret.heard) next = { ...next, secret: { ...next.secret, heard: hear(next.secret.heard, lineMark(line.text, namesOf(state))) } };
  // 말로 지목했으면 물음표도 같이 붙인다(낮·투표).
  if (out.suspect != null && state.public.seats[seat]?.alive && next.secret.suspects?.[seat] !== out.suspect) {
    const res = applySuspectPick(next, seat, out.suspect);
    if (!res.error) next = res.state;
  }
  // 누가 누구를 의심했고 감쌌는지 사건 기록에 남긴다.
  const kind = out.memo ?? (out.tag ? TAG_MEMO[out.tag] : undefined) ?? (out.suspect != null ? 'acc' : undefined);
  const target = kind === 'acc' ? (out.suspect ?? out.to) : kind === 'ans' ? out.about : (out.about ?? (out.tag === 'doubt' ? undefined : out.to));
  if (kind && target != null && target !== seat) next = addMemo(next, { d: state.public.day, s: seat, k: kind, t: target });
  if (isPoliceTag(out.tag)) next = addMemo(next, { d: 0, s: seat, k: 'claim' });
  if (out.claim) {
    // 직업 밝히기는 모두가 들었으니 공개 기록에 남긴다. 몰리고 나서 밝혔는지도 같이.
    const row = { seat, role: out.claim, day: state.public.day, at: now, marks: state.public.suspectCounts?.[seat] ?? 0 };
    next = { ...next, public: { ...next.public, claims: [...(next.public.claims ?? []), row] } };
    if (out.claim === 'police' && !isPoliceTag(out.tag)) next = addMemo(next, { d: 0, s: seat, k: 'claim' });
    const real = next.secret.roles[seat];
    const lied = real !== out.claim && (real === 'mafia' || out.claim !== 'citizen');
    if (lied) {
      next = { ...next, secret: { ...next.secret, highlights: [...(next.secret.highlights ?? [])] } };
      const who = `${next.public.seats[seat]?.name || `${seat + 1}번`} 님`;
      highlight(next, { day: state.public.day, kind: 'lie', seat, text: `${who}: “${out.text}”`, note: `실제로는 ${wasRole(roleName(real ?? 'citizen'))}.` });
    }
  }
  if (out.tag === 'intent' && out.to != null) next = addMemo(next, { d: state.public.day, s: seat, k: 'int', t: out.to });
  if (out.tag === 'fluster') next = addMemo(next, { d: state.public.day, s: seat, k: 'fl', t: out.to ?? -1 });
  // 되감기 장면: 결정적 지적 · 당황 · 무너짐 · 거짓말.
  const kindOf = out.obj ? 'obj' : out.tag === 'fluster' ? 'fluster' : out.tag === 'breakdown' ? 'breakdown' : out.lie != null ? 'lie' : '';
  if (kindOf) {
    next = { ...next, secret: { ...next.secret, highlights: [...(next.secret.highlights ?? [])] } };
    const name = (i: number) => `${next.public.seats[i]?.name || `${i + 1}번`} 님`;
    highlight(next, {
      day: state.public.day,
      kind: kindOf,
      seat,
      text: `${name(seat)}: “${out.text}”`,
      ...(out.lie != null ? { note: out.lie >= 0 ? `실제로는 ${name(out.lie)}을 찍었습니다.` : '실제로는 기권했습니다.' } : {}),
    });
  }
  return next;
}

export type { Out as TalkOut };

/** 말할 수 있으면 한마디 한다. urgent는 물음표가 몰렸거나 지목당해 급히 대답할 때. */
function talk(state: GameState, seat: number, now: number, rng: () => number, urgent = false, forced?: (c: Ctx) => Out | null): GameState {
  const phase = state.public.phase;
  const gap = GLOBAL_GAP[phase];
  if (gap == null) return state;
  const log = state.public.botTalk ?? [];
  const last = log[log.length - 1];
  const speed = talkPaceOf(state.public.config);
  if (last && now - last.at < (readingGap(gap, last) * (urgent ? 0.6 : 1)) / speed) return state;
  const c = ctxOf(state, seat, now, rng);
  const key = `${phase}:${c.day}`;
  if (c.mine.filter((line) => line.key === key).length >= lineCap(c)) return state;
  // 혼자 연달아 떠들지 않는다. 남이 한마디 한 뒤에 다시 말한다.
  if (!forced && last && last.seat === seat && last.key === key) return state;
  const mineLast = c.mine[c.mine.length - 1];
  const cooldown = (OWN_COOLDOWN[c.persona] * jitterOf(state, seat) * (urgent ? 0.35 : 1)) / speed;
  if (!forced && mineLast && mineLast.key === key && now - mineLast.at < cooldown) return state;
  if (!forced && phase === 'day' && state.public.sight && elapsedMs(state, now) > 5500) {
    const told = sightTurn(state, seat, now, rng);
    if (told !== state) return told;
  }
  if (!forced && phase==='day' && state.secret.mystery && !pendingAccusation(c)) {
    const m=state.secret.mystery;
    const findings=privateFindings(state,seat);
    if(m.plan.level==='humanoid' && c.day>1) {
      const challenge=c.today.find(l=>l.tag==='audit' && l.to===seat);
      if(challenge && !c.mineToday.some(l=>l.tag==='audit-response')) {
        const reply=auditReply(challenge.why,m.voices[seat]);
        if(reply) return appendLine(state,seat,now,{text:N(c,challenge.seat)+', '+reply,tag:'audit-response',to:challenge.seat,why:challenge.why});
      }
    }
    if(m.plan.level==='humanoid' && c.day>1 && !c.mineToday.some(l=>l.tag==='audit')) {
      const issue=c.others.filter(i=>!isMate(c,i)&&!findings.clear.has(i)).flatMap(i=>voteEvidence(m,i,j=>N(c,j)).map(f=>({...f,i})))
        .sort((a,b)=>b.weight-a.weight).find(f=>!c.today.some(l=>l.tag==='audit'&&l.to===f.i));
      if(issue && rng()<.7) return appendLine(state,seat,now,{text:N(c,issue.i)+'의 말부터 따져 보죠. '+issue.text,tag:'audit',to:issue.i,why:issue.reason});
    }
    if(m.plan.level==='humanoid') {
      const argument=strategyLine(state,seat,rng);
      if(argument) return appendLine(state,seat,now,argument);
    }
    const text=caseLine(state,seat,rng);
    if(text && !c.recent.has(text)) return appendLine(state,seat,now,{text,tag:'scene'});
  }
  const out = forced
    ? forced(c)
    : phase === 'night'
      ? nightLine(c)
      : phase === 'morning'
        ? morningLine(c)
        : phase === 'day'
          ? (pendingAccusation(c) ? null : openingLine(c)) ?? dayLine(c)
          : phase === 'vote'
            ? voteLine(c)
            : phase === 'roulette'
              ? { text: say(c, LINES.roulette()), tag: 'roulette' }
              : phase === 'ended'
                ? endedLine(c)
                : null;
  if (!out?.text) return state;
  if(state.secret.mystery && c.role==='police') {
    // Reactions, counter-accusations and clue lines can bypass pickSuspect.
    const {clear,found}=privateFindings(state,seat);
    const target=out.suspect??out.to;
    if(target!=null && (out.suspect!=null || ['accuse','catch','intent','agree','band','police-mafia','police-repeat'].includes(out.tag??'')) &&
       (clear.has(target) || (found.length && !found.includes(target)))) {
      const confirmed=found.at(-1);
      if(confirmed!=null && !saidToday(c,'intent',confirmed))
        return appendLine(state,seat,now,{text:N(c,confirmed)+' 쪽을 먼저 확인해요. 제 생각은 확고해요.',to:confirmed,suspect:confirmed,tag:'intent'});
      return state;
    }
    if(out.to!=null && found.includes(out.to) && ['vouch','police-clear'].includes(out.tag??'')) return state;
  }
  return appendLine(state, seat, now, out);
}

/** 떠난 AI의 마지막 한마디(직업이 드러나지 않는 말만). */
function lastWords(state: GameState, seat: number, now: number, rng: () => number): GameState {
  const log = state.public.botTalk ?? [];
  if (log.some((line) => line.seat === seat && line.tag === 'last-words')) return state;
  const phase = state.public.phase;
  const byNight = (phase === 'morning' || phase === 'day') && state.secret.resolvedTarget === seat && !!state.public.morningText;
  const byVote = phase === 'night' && state.secret.lastExiled === seat;
  if (!byNight && !byVote) return state;
  if (rng() > 0.35) return state;
  return talk(state, seat, now, rng, true, (c) => ({ text: say(c, byNight ? LINES.lastWordsNight() : LINES.lastWordsExile()), tag: 'last-words' }));
}

// ───────────────────────── 고르기 ─────────────────────────

/** 밤에 고를 사람. 마피아는 경찰이라는 사람과 자기들을 의심한 사람을 먼저 노린다. */
function nightTarget(c: Ctx): number | undefined {
  const state = c.state;
  if (c.role === 'doctor') {
    const lastSaved = state.secret.doctorLast[c.seat];
    const claimer = c.claimers.find((seat) => isAlive(c, seat) && seat !== lastSaved);
    if (claimer != null && c.rng() < 0.6) return claimer;
    if (lastSaved !== c.seat && c.rng() < 0.25) return c.seat;
    return pickFrom(c.living.filter((i) => i !== lastSaved), c.rng) ?? pickFrom(c.living, c.rng);
  }
  if (c.role === 'mafia') {
    // 연인을 노리면 나도 슬픔에 떠나므로, 다른 사람이 있으면 연인은 고르지 않는다.
    const lover = loverOf(c);
    let targets = c.others.filter((i) => !isMate(c, i) && i !== lover);
    if (!targets.length) targets = c.others.filter((i) => !isMate(c, i));
    // 혼자 하기: 첫 밤부터 구경꾼이 되면 추리할 기회가 없다. 쉬운 난이도에서는 처음 며칠은 사람을 노리지 않는다.
    const grace = state.secret.mystery ? levels[state.secret.mystery.plan.level ?? 'normal'].safe : 0;
    if (c.day - 1 <= grace && targets.length > 1) targets = targets.filter((i) => i !== 0);
    // 두목의 밤 지령을 따른다.
    const order = state.secret.directive;
    if (order?.kind === 'night_target_list') {
      const listed = targets.filter((i) => (order.targetIds ?? []).includes(i));
      if (listed.length) targets = listed;
    } else if (order?.kind === 'night_spare') {
      const rest = targets.filter((i) => !(order.targetIds ?? []).includes(i));
      if (rest.length) targets = rest;
    }
    // 동료가 먼저 골랐으면 따라가 표가 갈리지 않게 한다.
    const mate = c.living.find((i) => isMate(c, i) && state.secret.picks[i] != null);
    const follow = mate != null ? state.secret.picks[mate] : null;
    if (follow != null && (targets.includes(follow) || order?.kind === 'night_unanimous')) return follow;
    return pickWeighted(
      targets.map((i) => {
        let w = 1;
        if (c.claimers.includes(i)) w += 5;
        if(state.secret.mystery?.plan.level==='humanoid') {
          const history=state.secret.mystery.history??[];
          const hostile=history.filter(r=>r.seat===i&&r.to!=null&&isMate(c,r.to)&&
              ['counter','police-mafia','accuse','intent'].includes(r.tag??''));
          w+=Math.min(6,hostile.length*2);
          if(i===0&&state.public.hearing==='proved'&&hostile.length) w+=2;
        }
        if (c.log.some((line) => line.seat === i && (line.tag === 'accuse' || line.tag === 'police-mafia') && line.to != null && state.secret.roles[line.to] === 'mafia')) w += 3;
        // 뒷조사로 알아낸 경찰·의사·탐정은 먼저 노린다.
        const dug = state.secret.dig;
        if (dug?.target === i && (dug.role === 'police' || dug.role === 'doctor' || dug.role === 'detective')) w += 12;
        return [w, i] as [number, number];
      }),
      c.rng,
    );
  }
  if (c.role === 'police') {
    const seen = new Set(myInvestigations(c).map((inv) => inv.target));
    const fresh = c.others.filter((i) => !seen.has(i));
    const pool = fresh.length ? fresh : c.others;
    return pickWeighted(pool.map((i) => [1 + (state.public.suspectCounts?.[i] ?? 0) + (c.claimers.includes(i) ? 4 : 0), i] as [number, number]), c.rng);
  }
  return pickSuspect(c);
}

function voteTarget(c: Ctx): number {
  if(c.state.secret.mystery && c.role==='police') {
    const {clear,found}=privateFindings(c.state,c.seat);
    const runoff=c.state.public.runoff;
    const eligible=(i:number)=>!clear.has(i) && (!runoff || runoff.cands.includes(i));
    const target=found.find(eligible);
    if(target!=null) return target;
    const pool=c.others.filter(eligible);
    if(!pool.length) return ABSTAIN_TARGET;
    return pool.sort((a,b)=>suspicion(c,b)-suspicion(c,a))[0];
  }
  if(c.state.secret.mystery?.plan.level==='humanoid') {
    const intent=[...c.mineToday].reverse().find(l=>l.tag==='intent')?.to;
    if(c.role==='mafia') {
      const ally=abandonAlly(c.state,c.seat,c.others);
      if(ally!=null) return ally;
    }
    const ranked=c.others.filter(i=>!isMate(c,i)).map(i=>({
      i,score:suspicion(c,i)+(intent===i?1.4:0)+c.rng()*.7,
    })).sort((a,b)=>b.score-a.score);
    return ranked[0]?.i??ABSTAIN_TARGET;
  }
  // 낮에 밝힌 대로 찍는다(말과 표가 같아야 믿음이 간다).
  const intent = [...c.mineToday].reverse().find((line) => line.tag === 'intent' && line.to != null);
  if (intent?.to != null && isAlive(c, intent.to) && c.rng() < 0.9) return intent.to;
  const rows = c.others.map((i) => [suspicion(c, i), i] as [number, number]).filter((row) => row[0] > 0);
  if (!rows.length) return ABSTAIN_TARGET;
  const strongest = Math.max(...rows.map((row) => row[0]));
  // 뚜렷한 근거가 없을 때만 가끔 기권한다.
  if (strongest < 5 && c.rng() < 0.1) return ABSTAIN_TARGET;
  // 근거가 뚜렷하면 그쪽으로 몰아 준다.
  return pickWeighted(rows.map((row) => [row[0] >= 8 ? row[0] * 4 : row[0], row[1]] as [number, number]), c.rng) ?? ABSTAIN_TARGET;
}

// ───────────────────────── 최후의 변론 ─────────────────────────

/** 불빛 아래 선 AI의 말. 첫마디 → 이유나 정체 → (가리키기) → 마지막 한마디. */
function pleaTurn(state: GameState, seat: number, now: number, rng: () => number): GameState {
  const trial = state.public.trial!;
  const key = `reveal:${state.public.day}`;
  const said = (state.public.botTalk ?? []).filter((line) => line.seat === seat && line.key === key);
  const last = said[said.length - 1];
  const from = now - ((trial.endsAt ?? now) - trial.ms);
  const left = (trial.endsAt ?? now) - now;
  if (!last ? from < 1400 : now - last.at < Math.max(2600, 1500 + last.text.length * 55)) return state;
  if (said.length >= 3 || (said.length && left < 1500)) return state;
  const c = ctxOf(state, seat, now, rng);
  const lines = said.length;
  const closing = lines >= 2 || left < 4200;
  if (!lines) return appendLine(state, seat, now, { text: say(c, PLEA.open()), tag: 'plea' });
  if (closing) return appendLine(state, seat, now, { text: say(c, PLEA.close()), tag: 'plea' });
  // 가운데 말: 쥐고 있는 카드가 있으면 지금 꺼낸다.
  const found = c.role === 'police' ? myInvestigations(c).find((inv) => inv.mafia && isAlive(c, inv.target)) : undefined;
  if (found) return appendLine(state, seat, now, { text: say(c, claimPoliceResult(N(c, found.target), true)), to: found.target, tag: 'police-mafia', suspect: found.target, claim: 'police' });
  const claimed = latestClaim(state.public, seat);
  if (!claimed && c.role && c.role !== 'citizen') {
    const role = c.role === 'mafia' ? (rng() < 0.55 ? bluffRole(c) : null) : (c.role as ClaimRole);
    if (role && role !== 'citizen') return appendLine(state, seat, now, { text: say(c, claimRole(role)), tag: 'claim', claim: role });
  }
  const mine = [...c.mine].reverse().find((line) => line.tag === 'accuse' && line.to != null && isAlive(c, line.to))?.to;
  const rows = c.others.filter((i) => !isMate(c, i)).map((i) => [suspicion(c, i), i] as [number, number]).sort((a, b) => b[0] - a[0]);
  const roll = rng();
  if (mine != null && roll < 0.4) return appendLine(state, seat, now, { text: say(c, PLEA.steady(N(c, mine))), to: mine, tag: 'plea' });
  if (rows[0] && roll < 0.8) return appendLine(state, seat, now, { text: say(c, PLEA.blame(N(c, rows[0][1]))), to: rows[0][1], tag: 'plea' });
  return appendLine(state, seat, now, { text: say(c, PLEA.count(c.others.length)), tag: 'plea' });
}

/**
 * 살릴까, 내보낼까. 내가 지목했던 사람인지, 다른 사람보다 얼마나 더 수상한지로 정한다.
 * 변론에서 새로 나온 말(직업 밝히기 등)은 의심 계산에 이미 들어 있다.
 */
function judgeOut(c: Ctx, seat: number): boolean {
  const role = c.state.secret.roles[seat];
  if (c.role === 'mafia') {
    // 동료는 되도록 살리지만, 들킨 게 뻔하면 함께 버려 의심을 피한다.
    if (role === 'mafia') return c.rng() < ((c.state.public.trial?.votes ?? 0) * 2 > c.living.length ? 0.4 : 0.12);
    return c.rng() < 0.88;
  }
  const w = suspicion(c, seat);
  if (w >= 60) return true;
  if (w <= 0.1) return false;
  const rest = c.others.filter((i) => i !== seat).map((i) => suspicion(c, i));
  const average = rest.length ? rest.reduce((a, b) => a + b, 0) / rest.length : 1;
  const ratio = w / Math.max(0.5, average);
  const pointed = c.state.secret.lastBallots?.targets[c.seat] === seat;
  // 첫날은 아는 것이 없어 모두 조심스럽다.
  const base = (pointed ? 0.46 : 0.34) + Math.min(0.5, Math.max(-0.32, (ratio - 2.3) * 0.4)) - (c.day === 1 ? 0.08 : 0);
  return c.rng() < base;
}

/**
 * 유령 AI의 마지막 한 표. 재판마다 한 번만 마음먹는다: 지금 쓸까, 아껴 둘까.
 * 아는 것이 뚜렷하거나 판이 끝나 갈 때 쓴다. 마피아였던 유령은 동료를 살리는 데 쓴다.
 */
function ghostVote(before: GameState, seat: number, now: number, rng: () => number): GameState {
  const state = structuredClone(before);
  ghostsOf(state).mind[seat] = state.public.day;
  const trial = state.public.trial!;
  const c = ctxOf(state, seat, now, rng);
  const late = state.public.lastStand === true || c.living.length <= 5;
  let target: number | null = null;
  if (c.role === 'mafia') {
    const mate = state.secret.roles[trial.seat] === 'mafia';
    if (mate ? rng() < 0.8 : late && rng() < 0.6) target = mate ? ABSTAIN_TARGET : trial.seat;
  } else {
    const w = suspicion(c, trial.seat);
    const rest = c.others.filter((i) => i !== trial.seat).map((i) => suspicion(c, i));
    const ratio = w / Math.max(0.5, rest.length ? rest.reduce((a, b) => a + b, 0) / rest.length : 1);
    if (w >= 60) target = trial.seat;
    else if (w <= 0.1) target = ABSTAIN_TARGET;
    else if (late) target = judgeOut(c, trial.seat) ? trial.seat : rng() < 0.5 ? ABSTAIN_TARGET : null;
    else if (ratio >= 2.6 && rng() < 0.35) target = trial.seat;
    else if (ratio < 0.9 && rng() < 0.15) target = ABSTAIN_TARGET;
  }
  if (target == null) return state;
  const res = applyPlayerAction(state, { type: 'vote', seat, target }, now);
  return res.error ? state : res.state;
}

// ───────────────────────── 틱 ─────────────────────────

/** 단계마다 한 틱에 입을 열 확률(성격 배수 전). */
const TALK_BASE: Partial<Record<Phase, number>> = { night: 0.05, morning: 0.07, day: 0.09, vote: 0.03, roulette: 0.25, ended: 0.05 };

/** 살아 있는 사람(AI가 아닌) 가운데 '다음 단계로'를 누른 사람이 있는지. */
function humanAgreed(state: GameState): boolean {
  return (state.public.nextReady ?? []).some((v, i) => v === true && state.public.seats[i]?.alive && !isBotSeat(state, i));
}

function livingMates(state: GameState): number[] {
  return alive(state).filter((i) => state.secret.roles[i] === 'mafia');
}

/** 마피아 AI가 지령 때문에 붙여야 하는 물음표. 지령이 없으면 null. */
function directiveMark(state: GameState, seat: number): number | null {
  if (state.secret.roles[seat] !== 'mafia') return null;
  const order = state.secret.directive;
  if (!order || order.status !== 'pending') return null;
  if (order.kind === 'marks_on_citizen') {
    const t = (order.targetIds ?? [])[0];
    return t != null && state.public.seats[t]?.alive ? t : null;
  }
  if (order.kind === 'mark_fellow') return livingMates(state).find((i) => i !== seat) ?? null;
  return null;
}

type VotePlan = { target?: number; avoid?: number[]; noAbstain?: boolean; rush?: boolean; recast?: boolean; after: number };

/** 마피아 AI의 투표 계획. 'wait'이면 이번 틱에는 누르지 않는다. */
function directiveVote(state: GameState, seat: number, now: number): VotePlan | 'wait' | null {
  if (state.secret.roles[seat] !== 'mafia') return null;
  const order = state.secret.directive;
  if (!order || order.status !== 'pending') return null;
  const mates = livingMates(state);
  const left = (state.public.phaseEndsAt ?? now) - now;
  const after = (state.secret.voteDeadline ?? now) - VOTE_LAST_WINDOW_MS;
  const leader = Math.min(...mates);
  const mateVote = mates.map((i) => (i !== seat ? state.secret.votes[i]?.target : undefined)).find((t) => t != null && t >= 0);
  switch (order.kind) {
    case 'votes_on_citizen':
    case 'mafia_vote_named':
      return { target: (order.targetIds ?? [])[0], after };
    case 'zero_votes_on_citizen':
      return { avoid: (order.targetIds ?? []), after };
    case 'vote_last_10':
      return left > VOTE_LAST_WINDOW_MS - 1500 ? 'wait' : { rush: true, recast: true, after };
    case 'vote_first_15':
      return { rush: true, after };
    case 'vote_unanimous':
      if (mateVote != null) return { target: mateVote, rush: true, after };
      return seat === leader ? { noAbstain: true, after } : 'wait';
    case 'vote_split': {
      const taken = mates.map((i) => (i !== seat ? state.secret.votes[i]?.target : undefined)).filter((t): t is number => t != null && t >= 0);
      return { avoid: taken, noAbstain: true, after };
    }
    case 'abstain_exactly_one':
      return seat === leader ? { target: ABSTAIN_TARGET, after } : { noAbstain: true, after };
    default:
      return null;
  }
}

/**
 * 사람 참가자가 지금 짚을 수 있는 가장 결정적인 단서. 오늘 아직 아무도 짚지 않은 것 가운데 가장 강한 것.
 * 정체가 드러나지 않아도 대화 기록만으로 확인할 수 있는 단서만 쓴다.
 */
export function humanHint(state: GameState, seat: number, now: number): { code: string; to: number; x: number; y?: number } | null {
  if (state.public.phase !== 'day' || !state.public.seats[seat]?.alive) return null;
  const c = ctxOf(state, seat, now, () => 0.5);
  const best = cluesOf(c)
    .filter((cl) => cl.w > 0 && (HINT_CODES as readonly string[]).includes(cl.code) && !c.today.some((line) => line.why === clueKey(cl)))
    .sort((a, b) => b.w - a.w)[0];
  return best ? { code: best.code, to: best.about, x: best.x, ...(best.y != null ? { y: best.y } : {}) } : null;
}

/** 사람이 고른 결정적 지적이 실제 기록과 맞으면 그 단서를 돌려준다(꾸며 낸 지적은 막는다). */
export function verifyHint(state: GameState, seat: number, code: string, to: number, x: number, now: number): { text: string; why: string; y?: number } | null {
  const c = ctxOf(state, seat, now, () => 0);
  const cl = cluesOf(c).find((row) => row.code === code && row.about === to && (row.x === x || code === 'dodge' || code === 'flustered') && row.w > 0);
  if (!cl) return null;
  // 말버릇이 붙지 않도록 큰 값을 준다(이 문장은 확인용으로만 쓴다).
  const text = clueOut({ ...c, persona: 'sleuth', recent: new Set(), rng: () => 0.99 }, cl).text;
  return { text, why: clueKey(cl), y: cl.y };
}

/** 사람 참가자마다 단서를 다시 계산해 둔다(대화가 늘었을 때만). */
function refreshHints(state: GameState, now: number): GameState {
  if (state.public.phase !== 'day') return state.secret.sayHints?.length ? { ...state, secret: { ...state.secret, sayHints: [], sayHintsAt: -1 } } : state;
  const talk = state.public.botTalk ?? [];
  const size = (talk[talk.length - 1]?.at ?? 0) + (state.secret.botMemo ?? []).length;
  if (state.secret.sayHintsAt === size) return state;
  const rows: NonNullable<GameState['secret']['sayHints']> = [];
  state.public.seats.forEach((row, seat) => {
    if (!row.joined || !row.alive || isBotSeat(state, seat)) return;
    const h = humanHint(state, seat, now);
    if (h) rows.push({ seat, ...h });
  });
  return { ...state, secret: { ...state.secret, sayHints: rows, sayHintsAt: size } };
}

/** 낮 토론에서 이만큼 말이 없으면 신뢰도가 조금 깎인다. */
export const SILENCE_MS = 25000;
export const SILENCE_STEP = 3;

/** 사람이 낮 토론에서 오래 말하지 않으면 신뢰도를 깎는다(25초마다 −3). */
export function silenceDecay(state: GameState, now: number): GameState {
  const pub = state.public;
  if (pub.phase !== 'day' || pub.phaseEndsAt == null || !pub.phaseDurationMs) return state;
  // 첫 낮은 직업 카드를 보는 시간이 더 있으므로 그만큼 늦게 센다.
  const dayStart = pub.phaseEndsAt - pub.phaseDurationMs + (pub.day <= 1 ? FIRST_DAY_EXTRA_MS : 0);
  const today = (pub.botTalk ?? []).filter((line) => line.key === `day:${pub.day}`);
  let trust: number[] | null = null;
  let quiet: number[] | null = null;
  pub.seats.forEach((row, seat) => {
    if (!row.joined || !row.alive || isBotSeat(state, seat)) return;
    const said = [...today].reverse().find((line) => line.seat === seat)?.at ?? 0;
    const base = Math.max(dayStart, said, (quiet ?? state.secret.quiet ?? [])[seat] ?? 0);
    const periods = Math.floor((now - base) / SILENCE_MS);
    if (periods < 1) return;
    trust ??= [...(pub.trust ?? Array(15).fill(TRUST_START))];
    quiet ??= [...(state.secret.quiet ?? Array(15).fill(0))];
    trust[seat] = Math.max(0, (trust[seat] ?? TRUST_START) - SILENCE_STEP * periods);
    quiet[seat] = base + periods * SILENCE_MS;
  });
  if (!trust || !quiet) return state;
  return { ...state, public: { ...pub, trust }, secret: { ...state.secret, quiet } };
}

/** 틱마다 부른다. 바뀐 것이 없으면 같은 객체를 돌려준다. */
export function runBots(state: GameState, now: number, rng: () => number = Math.random): GameState {
  const bots = botSeats(state);
  if (!bots.length) return state;
  if(state.public.file)return fileBots(state,bots,now,rng);
  const facts = refreshHints(noteFacts(state), now);
  let next = state.secret.mystery ? facts : silenceDecay(facts, now);
  const phase = next.public.phase;
  // 대사 빠르기: 말을 꺼낼 확률·간격·대답까지의 뜸을 함께 바꾼다.
  const talkSpeed = talkPaceOf(next.public.config);
  const elapsed = elapsedMs(next, now);
  // 모두가 장면을 보고 있는 동안에는 AI도 말하거나 고르지 않는다.
  const watching = !trialOn(next.public.config) ? 0
    : phase === 'day' && nightHadShot(next.public.morningText) ? DAWN_CUT_MS
    : phase === 'night' && (next.secret.lastExiled ?? -1) >= 0 ? JUDGED_CUT_MS : 0;
  if (elapsed < watching) return next;
  for (const seat of bots) {
    const me = next.public.seats[seat];
    if (phase === 'lobby') {
      if (!me.ready) next = setSeatReady(next, seat, true).state;
      continue;
    }
    if (next.public.config.slips) next = aiOpenSlips(next, seat);
    const persona = personaOf(next, seat);
    const jitter = jitterOf(next, seat);
    const rate = TALK_RATE[persona] * jitter * talkSpeed;
    const speed = ACT_SPEED[persona] * jitter;
    const kid=next.public.config.soloLevel==='easy';
    const think = THINK_MS[persona] * jitter + (kid?3000:0);
    if (phase === 'ended') {
      if (rng() < (TALK_BASE.ended ?? 0) * rate) next = talk(next, seat, now, rng);
      continue;
    }
    // 복수의 화신 AI: 잠깐 망설이다가 가장 수상한 사람을 데려간다.
    const revenge = next.secret.revenge;
    if (revenge && revenge.seat === seat && revenge.target == null && next.public.revenge) {
      if (now < next.public.revenge.endsAt - REVENGE_MS + 900 + think * 0.2) continue;
      const c = ctxOf(next, seat, now, rng);
      const rows = c.others.map((i) => [suspicion(c, i), i] as [number, number]).sort((a, b) => b[0] - a[0]);
      const target = rows[0]?.[1];
      if (target != null) {
        const res = applyPlayerAction(next, { type: 'vote', seat, target }, now);
        if (!res.error) next = res.state;
      }
      continue;
    }
    if (!me.alive) {
      // 유령은 재판마다 정해진 때에 딱 한 번 마음먹는다(자리마다 조금씩 다르다).
      const since = now - ((next.secret.voteDeadline ?? now) - JUDGE_MS);
      if (next.public.trial?.step === 'judge' && since >= 2500 + (seat * 733) % 3200 && ghostReady(next, seat) && ghostsOf(next).mind[seat] !== next.public.day) next = ghostVote(next, seat, now, rng);
      else next = lastWords(next, seat, now, rng);
      continue;
    }

    // 정전 AI: 어둠 속에서 마피아는 같은 사람을 맞춰 겨누고, 나머지는 몸을 숨긴다. 정전 중엔 말하지 않는다.
    const pb = next.public.blackout;
    const sb = next.secret.blackout;
    if (phase === 'day' && pb && sb) {
      const aims = sb.armed === true && next.secret.roles[seat] === 'mafia';
      if (pb.state === 'dark') {
        if (aims && sb.picks?.[seat] == null && !sb.shot && rng() < 0.2 * speed) {
          // 어둠 속에선 같은 편이 누굴 골랐는지 모른다. 모두가 보는 단서(신뢰도가 가장 높은 시민)를 노려 마음을 맞춘다.
          const c = ctxOf(next, seat, now, rng);
          const trust = next.public.trust ?? [];
          const rows = c.others
            .filter((i) => !isMate(c, i))
            .map((i) => [(trust[i] ?? 50) + (next.public.suspectCounts?.[i] ?? 0) * -2, i] as [number, number])
            .sort((x, y) => y[0] - x[0] || x[1] - y[1]);
          const target = rng() < 0.8 ? rows[0]?.[1] : nightTarget(c);
          if (target != null) {
            const res = applyPlayerAction(next, { type: 'night', seat, target }, now);
            if (!res.error) next = res.state;
          }
        } else if (!aims && sb.hides?.[seat] == null && rng() < 0.15 * speed) {
          const res = applyPlayerAction(next, { type: 'night', seat, target: Math.floor(rng() * 4) }, now);
          if (!res.error) next = res.state;
        }
      } else if (aims && !(next.public.guns ?? []).includes(seat)) {
        // 불이 들어온 뒤에도 허둥대다 폰을 누르면 들킨다(쉬움일수록 자주).
        const level = next.public.config.difficulty ?? 'normal';
        const late = level === 'easy' ? 0.3 : level === 'hard' ? 0.05 : 0.15;
        if (rng() < late / 7) {
          const others = next.public.seats.flatMap((row, i) => (row.joined && row.alive && i !== seat ? [i] : []));
          const target = others[Math.floor(rng() * others.length)];
          if (target != null) {
            const res = applyPlayerAction(next, { type: 'night', seat, target }, now);
            if (!res.error) next = res.state;
          }
        }
      }
      continue;
    }

    // 마피아 AI 뒷조사(한 판에 한 번): 낮에 가끔, 직업을 밝힌 사람이나 신뢰도 높은 시민을 몰래 캔다.
    if (phase === 'day' && digOn(next.public.config) && !next.secret.dig && !next.public.blackout && next.secret.roles[seat] === 'mafia' && next.public.day >= 2 && rng() < 0.012 * speed) {
      const c = ctxOf(next, seat, now, rng);
      const trust = next.public.trust ?? [];
      const rows = next.public.seats
        .map((row, i) => [i, row] as const)
        .filter(([i, row]) => row.joined && i !== seat && !isMate(c, i))
        .map(([i]) => [(latestClaim(next.public, i) && latestClaim(next.public, i)!.role !== 'citizen' ? 30 : 0) + (trust[i] ?? 50) + rng() * 20, i] as [number, number])
        .sort((x, y) => y[0] - x[0]);
      const target = rows[0]?.[1];
      if (target != null) {
        const res = applyPlayerAction(next, { type: 'vote', seat, target }, now);
        if (!res.error) next = res.state;
      }
    }

    // 변호사 AI: 추방될 사람이 별로 수상하지 않으면 최후의 변론으로 살린다.
    const defense = next.secret.defense;
    if (phase === 'reveal' && defense && defense.saved === null && next.secret.roles[seat] === 'lawyer') {
      const endsAt = next.public.defense?.endsAt ?? now;
      if (endsAt - now > 10000 - 2500 - think * 0.4) continue;
      const c = ctxOf(next, seat, now, rng);
      const doubt = suspicion(c, defense.target);
      // 내가 추방될 차례면 자기 변론을 한다(마피아가 아니니까).
      const save = defense.target === seat ? true : doubt < 4 ? rng() < 0.8 : doubt < 7 ? rng() < 0.35 : rng() < 0.08;
      const res = applyPlayerAction(next, { type: 'vote', seat, target: save ? defense.target : ABSTAIN_TARGET }, now);
      if (!res.error) next = res.state;
      continue;
    }

    // 최후의 변론: 선 사람만 말하고, 나머지는 듣는다. 정하는 동안에는 모두 조용하다.
    const trial = next.public.trial;
    if (trial) {
      if (trial.step === 'plea' && trial.seat === seat) next = pleaTurn(next, seat, now, rng);
      if (trial.step === 'judge' && onJury(next.public, seat) && next.secret.votes[seat] == null && elapsed > 1200 + think * 0.5 && rng() < 0.12 * speed) {
        const out = judgeOut(ctxOf(next, seat, now, rng), trial.seat);
        const res = applyPlayerAction(next, { type: 'vote', seat, target: out ? trial.seat : ABSTAIN_TARGET }, now);
        if (!res.error) next = res.state;
      }
      continue;
    }

    // ── 말하기 ──
    if (phase === 'night') {
      // 밤이 시작된 직후에만 잠깐 수군거린다. 그 뒤로는 조용하다.
      const said = (next.public.botTalk ?? []).filter((line) => line.key === `night:${next.public.day}`).length;
      if (elapsed < 10000 && said < 4 && rng() < (TALK_BASE.night ?? 0) * rate) next = talk(next, seat, now, rng);
    } else if (phase === 'roulette') {
      const said = (next.public.botTalk ?? []).filter((line) => line.key === `roulette:${next.public.day}`).length;
      if (said < 3 && rng() < (TALK_BASE.roulette ?? 0) * rate) next = talk(next, seat, now, rng);
    } else if (phase === 'morning' || phase === 'day' || phase === 'vote') {
      const marks = next.public.suspectCounts?.[seat] ?? 0;
      let chance = (TALK_BASE[phase] ?? 0) * rate;
      let urgent = false;
      if (phase !== 'morning') {
        if (marks >= 2) {
          // 물음표가 몰리면 가만있지 않는다.
          chance *= 3;
          urgent = true;
        }
        const log = next.public.botTalk ?? [];
        const hit = [...log].reverse().find((line) => line.key === `day:${next.public.day}` && line.to === seat && line.seat !== seat && (line.tag === 'accuse' || line.tag === 'police-mafia' || line.tag === 'ask' || line.tag === 'ask-vote'));
        if (hit && !log.some((line) => line.seat === seat && line.at > hit.at)) {
          // 지목당하면 성격에 따라 바로, 또는 뜸 들였다가 받아친다. 사람이 건 말에는 더 빨리 대답한다.
          if (now - hit.at >= (REACT_MS[persona] * jitter * (isBotSeat(next, hit.seat) ? 1 : 0.6)) / talkSpeed) {
            chance = Math.max(chance, 0.5);
            urgent = true;
          } else chance = 0;
        }
      }
      // 마피아를 찾아낸 경찰은 낮이 되면 뜸 들이지 않고 말한다.
      if (phase === 'day' && next.secret.roles[seat] === 'police' && chance > 0 && elapsed > 6000) {
        const found = next.secret.investigations.find((inv) => inv.seat === seat && inv.mafia && next.public.seats[inv.target]?.alive);
        const told = found && (next.public.botTalk ?? []).some((line) => line.seat === seat && line.tag === 'police-mafia' && line.to === found.target && line.key === `day:${next.public.day}`);
        if (found && !told) chance = Math.max(chance, 0.25);
      }
      // 같은 장면을 본 사람이 말을 꺼냈으면 뜸 들이지 않고 잇는다.
      if (phase === 'day' && sightWaiting(next, seat)) {
        urgent = true;
        chance = Math.max(chance, 0.4);
      }
      if (rng() < chance) next = talk(next, seat, now, rng, urgent);
    }

    // ── 고르기 ──
    if (phase === 'night') {
      if (next.secret.acks[seat] != null || elapsed < think) continue;
      if (next.secret.roles[seat] === 'detective' && next.secret.picks[seat] != null && next.secret.pick2?.[seat] == null) {
        // 탐정의 둘째 고르기: 아직 함께 본 적 없는 사람.
        if (rng() > 0.2 * speed) continue;
        const c = ctxOf(next, seat, now, rng);
        const first = next.secret.picks[seat];
        const seen = new Set((next.secret.pairChecks ?? []).filter((row) => row.seat === seat).flatMap((row) => [row.a, row.b]));
        const pool = c.others.filter((i) => i !== first);
        const target = pickFrom(pool.filter((i) => !seen.has(i)), rng) ?? pickFrom(pool, rng);
        if (target == null) continue;
        const res = applyPlayerAction(next, { type: 'night', seat, target }, now);
        if (!res.error) next = res.state;
        continue;
      }
      if (next.secret.picks[seat] == null) {
        if (rng() > 0.12 * speed) continue;
        const target = nightTarget(ctxOf(next, seat, now, rng));
        if (target == null) continue;
        const res = applyPlayerAction(next, { type: 'night', seat, target }, now);
        if (!res.error) next = res.state;
      } else if (rng() < 0.14 * speed) {
        const res = applyPlayerAction(next, { type: 'night', seat, target: NIGHT_CONFIRM_TARGET }, now);
        if (!res.error) next = res.state;
      }
      continue;
    }
    if (phase === 'morning') {
      if (elapsed >= 3500 + think * 0.5 && next.public.nextReady?.[seat] !== true && rng() < 0.04 * speed) next = setSeatReady(next, seat, true).state;
      continue;
    }
    if (phase === 'day') {
      // 마피아 AI는 물음표 지령을 따른다.
      const ordered = me.alive ? directiveMark(next, seat) : null;
      if (ordered != null && next.secret.suspects?.[seat] !== ordered && elapsed >= think) {
        const res = applySuspectPick(next, seat, ordered);
        if (!res.error) next = res.state;
      }
      // 사람이 '다음 단계로'를 누르면 AI는 곧바로 따라 동의한다.
      if (next.public.nextReady?.[seat] !== true && humanAgreed(next) && rng() < 0.5) {
        next = setSeatReady(next, seat, true).state;
        continue;
      }
      // 말없이 물음표만 붙이기도 한다.
      if (ordered == null && next.secret.suspects?.[seat] == null && elapsed >= think + 20000 && rng() < 0.012 * speed) {
        const target = pickSuspect(ctxOf(next, seat, now, rng));
        if (target != null) {
          const res = applySuspectPick(next, seat, target);
          if (!res.error) next = res.state;
        }
      }
      // 충분히 지켜본 뒤 '다음 단계'에 동의한다. 몰리고 있으면 해명하느라 더 버틴다.
      const marks = next.public.suspectCounts?.[seat] ?? 0;
      // 첫 낮에는 사람들이 직업 카드를 읽을 시간을 준다.
      const patience = DAY_PATIENCE[persona] * jitter + (marks >= 2 ? 20000 : 0) + (next.public.day === 1 ? 15000 : 0);
      if (!kid && elapsed >= patience && next.public.nextReady?.[seat] !== true && rng() < 0.014 * speed) {
        next = setSeatReady(next, seat, true).state;
        if (rng() < 0.4) next = talk(next, seat, now, rng, false, (c) => ({ text: say(c, LINES.urgeVote()), tag: 'urge' }));
      }
      continue;
    }
    if (phase === 'vote') {
      const plan = directiveVote(next, seat, now);
      if (plan === 'wait') continue;
      const mine = next.secret.votes[seat];
      // 마감 10초 지령: 미리 냈어도 마지막 10초에 다시 누른다.
      const recast = plan != null && plan.recast && mine != null && mine.at < plan.after;
      if (mine != null && !recast) continue;
      if (!recast && (plan?.rush ? false : elapsed < think || rng() > 0.05 * speed)) continue;
      const c = ctxOf(next, seat, now, rng);
      let target = plan?.target ?? voteTarget(c);
      if (plan?.avoid?.includes(target)) target = c.others.find((i) => !plan.avoid!.includes(i) && !isMate(c, i)) ?? ABSTAIN_TARGET;
      if (plan?.noAbstain && target === ABSTAIN_TARGET) target = c.others.find((i) => !isMate(c, i) && !(plan.avoid ?? []).includes(i)) ?? target;
      // 결선 투표: 후보 가운데서만 고른다(마피아는 동료를 피한다).
      const cands = next.public.runoff?.cands;
      if (cands && !cands.includes(target) && !(next.secret.mystery && c.role==='police' && target===ABSTAIN_TARGET)) {
        const rows = cands
          .filter((i) => i !== seat && !isMate(c, i))
          .map((i) => [suspicion(c, i), i] as [number, number])
          .sort((a, b) => b[0] - a[0]);
        target = rows[0]?.[1] ?? ABSTAIN_TARGET;
      }
      const res = applyPlayerAction(next, { type: 'vote', seat, target }, now);
      if (res.error) continue;
      next = res.state;
      if (rng() < 0.75) next = talk(next, seat, now, rng, true, (ctx) => voteCastLine(ctx, target));
    }
  }
  return next;
}

export function voteAnswer(state: GameState, seat:number, now:number): Out {
  const c = ctxOf(state,seat,now,Math.random);
  return ansVoteOut(c,{seat:0,text:'',key:'day:'+c.day,at:now});
}
