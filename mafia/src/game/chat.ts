/**
 * 사람의 낮 토론 채팅. 자유롭게 쓰지 않고, 그때그때 주어지는 대사 세 가지 가운데 하나를 고른다.
 * 고른 대사는 AI 대화와 같은 줄에 올라가고, 같은 꼬리표(지목·해명·질문…)가 붙어 AI가 그대로 받아친다.
 *
 * 보내는 내용은 "무슨 말(kind) · 누구에게(to) · 누구 얘기(about) · 몇 번째 문장(n)"뿐이고,
 * 문장은 양쪽 기기가 같은 대사 묶음에서 꺼낸다. 그래서 아무 글이나 보낼 수 없다.
 */
import { appendLine, HINT_CODES, isBotSeat, verifyHint, type TalkOut } from './bots';
import { STAMPS, TRIAL } from './bot-lines-trial';
import { LINES, type Pool } from './bot-lines';
import { CASE } from './bot-lines-case';
import { TRUST_START } from './engine';
import { catchLie, CATCH_CODES, CLAIM_NAME, CLAIM_ROLES, claimPoliceResult, claimRole, type ClaimRole } from './bot-lines-claim';
import { PLEA } from './bot-lines-plea';
import { catchFor, claimConflicts, latestClaim, roleCount } from './claims';
import type { BotLine, GameState, PublicState } from './types';

// 순서를 바꾸면 안 된다(번호로 실어 보낸다). 칸은 16개(4비트)까지.
export const SAY_KINDS = ['accuse', 'agree', 'doubt', 'defend', 'counter', 'ask', 'ask-vote', 'self', 'unsure', 'police-mafia', 'police-clear', 'ask-result', 'trust', 'object', 'claim', 'catch'] as const;
export type SayKind = (typeof SAY_KINDS)[number];

export interface SayPick {
  kind: SayKind;
  /** 말을 거는 자리. 없으면 -1. */
  to: number;
  /** 말 속에 나오는 다른 자리. 없으면 -1. */
  about: number;
  /** 대사 묶음에서 몇 번째 문장인지(0~7). */
  n: number;
}

export interface SayOption extends SayPick {
  text: string;
  /** 버튼 위에 작게 적는 말의 종류. */
  label: string;
}

/** 한 번 말한 뒤 다시 말할 수 있을 때까지(ms). */
export const SAY_COOLDOWN_MS = 5000;
/** 변론은 20초뿐이라 더 빨리 이어 말할 수 있다. */
export const PLEA_COOLDOWN_MS = 2200;

/** 내가 지금 불빛 아래에서 변론하는 중인지. */
export const pleading = (pub: PublicState, seat: number): boolean => pub.trial?.step === 'plea' && pub.trial.seat === seat;

const LABEL: Record<SayKind, string> = {
  accuse: '의심',
  agree: '맞장구',
  doubt: '반대',
  defend: '해명',
  counter: '되받아치기',
  ask: '질문',
  'ask-vote': '캐묻기',
  self: '해명',
  unsure: '지켜보기',
  'police-mafia': '조사 결과',
  'police-clear': '조사 결과',
  'ask-result': '질문',
  trust: '믿기',
  // 결정적 지적도 겉으로는 평범한 '의심'으로 보인다(어느 것이 정답인지 알려 주지 않는다).
  object: '의심',
  claim: '직업 밝히기',
  catch: '거짓말 잡기',
};

function nameOf(pub: PublicState, seat: number): string {
  return `${pub.seats[seat]?.name || `${seat + 1}번`} 님`;
}

/** 결정적 지적의 문장. n = 단서 종류(HINT_CODES의 순서), about = 관련 자리, y = 표 거짓말의 다른 이름. */
function objectPool(pub: PublicState, pick: SayPick, y?: number): Pool | null {
  const code = HINT_CODES[pick.n & 7];
  const t = pick.to >= 0 ? nameOf(pub, pick.to) : '';
  const x = pick.about >= 0 ? nameOf(pub, pick.about) : '';
  const yn = y != null && y >= 0 ? nameOf(pub, y) : '다른 사람';
  if (!t) return null;
  switch (code) {
    case 'slip':
      return CASE.slip(t, x, yn);
    case 'intentBreak':
      return TRIAL.intentBreak(t, x, yn);
    case 'victim':
      return CASE.victim(t, x);
    case 'buddy':
      return TRIAL.buddy(t, x);
    case 'flustered':
      return TRIAL.flustered(t);
    case 'flip':
      return CASE.flip(t, x);
    case 'pair':
      return CASE.pair(t, x);
    case 'dodge':
      return TRIAL.dodge(t);
    default:
      return null;
  }
}

/**
 * 직업 밝히기: about = 밝히는 직업 번호(CLAIM_ROLES), to = (경찰) 조사 결과를 말할 자리, n의 4비트 = 결과가 마피아인지.
 * 거짓말 잡기: to = 잡는 사람, about = 이유 번호(CATCH_CODES). 이유는 방장 기기가 공개 기록으로 다시 정한다.
 */
function claimPool(pub: PublicState, pick: SayPick): Pool | null {
  const role = CLAIM_ROLES[pick.about];
  if (!role) return null;
  if (role === 'police' && pick.to >= 0) return claimPoliceResult(nameOf(pub, pick.to), (pick.n & 4) !== 0);
  return claimRole(role);
}

function catchPool(pub: PublicState, pick: SayPick): Pool | null {
  const code = CATCH_CODES[pick.about] ?? 'generic';
  const claim = pick.to >= 0 ? latestClaim(pub, pick.to) : null;
  if (!claim) return null;
  const t = nameOf(pub, pick.to);
  const r = CLAIM_NAME[claim.role];
  if (code === 'dup') {
    const other = claimConflicts(pub).find((row) => row.seat === pick.to && row.code === 'dup')?.other;
    return catchLie(other != null ? 'dup' : 'generic', t, r, other != null ? nameOf(pub, other) : '');
  }
  if (code === 'flip') {
    const prev = claimConflicts(pub).find((row) => row.seat === pick.to && row.code === 'flip')?.prev;
    return catchLie(prev ? 'flip' : 'generic', t, r, prev ? CLAIM_NAME[prev] : '');
  }
  return catchLie(code, t, r);
}

function poolOf(pub: PublicState, pick: SayPick): Pool | null {
  if (pick.kind === 'claim') return claimPool(pub, pick);
  if (pick.kind === 'catch') return catchPool(pub, pick);
  const to = pick.to >= 0 ? nameOf(pub, pick.to) : '';
  const about = pick.about >= 0 ? nameOf(pub, pick.about) : '';
  if (pub.trial?.step === 'plea') {
    if (pick.kind === 'self') return PLEA.open();
    if (pick.kind === 'counter') return to ? PLEA.blame(to) : null;
    if (pick.kind === 'defend') return pick.n & 1 ? PLEA.close() : PLEA.count(pub.trial.jury);
  }
  switch (pick.kind) {
    case 'accuse':
      return to ? LINES.accuse(to) : null;
    case 'agree':
      return to && about ? LINES.agree(about, to) : null;
    case 'doubt':
      return to && about ? LINES.doubt(to, about) : null;
    case 'defend':
      return to ? LINES.defend(to) : null;
    case 'counter':
      return to ? LINES.defendHeavyCounter(to) : null;
    case 'ask':
      return to ? LINES.askQuiet(to) : null;
    case 'ask-vote':
      return to ? CASE.askVote(to) : null;
    case 'self':
      return LINES.selfCitizen();
    case 'unsure':
      return LINES.unsure();
    case 'police-mafia':
      return to ? LINES.policeFoundMafia(to) : null;
    case 'police-clear':
      return to ? LINES.policeFoundClear(to) : null;
    case 'ask-result':
      return to ? CASE.askResult(to) : null;
    case 'trust':
      // 사람이 고르는 '믿기'는 없는 경찰 주장을 지어내지 않고, 덮어놓고 믿는 말이다.
      return to ? LINES.vouchKnown(to) : null;
    case 'object':
      return objectPool(pub, pick);
    default:
      return null;
  }
}

/** 고른 대사의 문장. 성격 말투 없이 공통 문장에서만 꺼낸다. */
export function sayText(pub: PublicState, pick: SayPick, y?: number): string {
  if(pub.config.soloLevel==='easy') {
    const t=pub.seats[pick.to]?.name+' 님';
    const simple:Partial<Record<SayKind,string>>={
      accuse:t+'이 수상해요.', ask:t+'은 누가 수상해요?', agree:'저도 '+t+'이 수상해요.',
      doubt:'조금 더 생각해 봐요.',counter:t+'도 말해 봐요.',defend:'저는 아니에요!',
      unsure:'아직 잘 모르겠어요.',trust:t+'을 믿어요.',self:'저는 시민이에요.',
      'ask-vote':t+'은 누구를 골랐어요?', 'police-clear':t+'은 우리 편이에요.', 'police-mafia':t+'이 마피아예요!',
    };
    if(simple[pick.kind]) return simple[pick.kind]!;
  }
  const pool = pick.kind === 'object' ? objectPool(pub, pick, y) : poolOf(pub, pick);
  if (!pool?.all.length) return '';
  // 결정적 지적은 n이 단서 종류라, 문장은 날짜로 고른다. 경찰 결과는 n의 4비트가 마피아 여부라 아래 두 비트만.
  const index =
    pick.kind === 'object' ? pub.day + (pick.to + 1) * 3 : pick.kind === 'claim' && pick.to >= 0 ? pick.n & 3 : Math.abs(pick.n);
  const first=pub.day===1 && pub.phase==='day'
    ? pool.all.filter(line=>!/어젯밤|지난밤|어제|어젯|간밤/.test(line)) : pool.all;
  const lines=first.length ? first : pool.all;
  return lines[index % lines.length];
}

const HIT_TAGS = ['accuse', 'catch', 'police-mafia', 'agree', 'band', 'intent'];

/**
 * 지금 고를 수 있는 대사 세 가지. 공개된 대화만 보고 정한다.
 * - 누가 나를 지목했으면: 해명 · 되받아치기 · "저는 시민이에요"
 * - 누가 내게 물었으면: 의심하는 사람 말하기 둘 · 지켜보기
 * - 방금 다른 사람이 지목당했으면: 맞장구 · 반대 · 내 의심
 * - 그 밖에는: 내 의심 · 질문 · 캐묻기(둘째 날부터) 또는 지켜보기
 * 경찰은 조사 결과가 있으면 그것을 밝히는 대사가 하나 들어간다.
 */
export function sayOptions(
  pub: PublicState,
  seat: number,
  extra: { mark?: number | null; inv?: { target: number; mafia: boolean } | null; hint?: { code: string; to: number; x: number; y?: number } | null; /** 결백이 밝혀진 자리. 의심하는 말은 권하지 않는다. */ clear?: readonly number[] } = {},
): SayOption[] {
  if (pleading(pub, seat)) return pleaOptions(pub, seat, extra.mark ?? null);
  if (pub.phase !== 'day' || !pub.seats[seat]?.alive) return [];
  const alive = (i: number) => i >= 0 && i !== seat && pub.seats[i]?.joined && pub.seats[i]?.alive;
  const others = pub.seats.map((_, i) => i).filter(alive);
  if (!others.length) return [];
  const today = (pub.botTalk ?? []).filter((line) => line.key === `day:${pub.day}`);
  const salt = today.length;
  const mineLastAt = [...today].reverse().find((line) => line.seat === seat)?.at ?? 0;
  const counts = pub.suspectCounts ?? [];
  const open = others.filter((i) => !extra.clear?.includes(i));
  const pool = open.length ? open : others;
  const byMarks = [...pool].sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0));
  const mark = extra.mark != null && alive(extra.mark) && pool.includes(extra.mark) ? extra.mark : null;
  const t1 = mark ?? ((counts[byMarks[0]] ?? 0) > 0 ? byMarks[0] : pool[salt % pool.length]);
  const t2 = pool.filter((i) => i !== t1)[(salt + 1) % Math.max(1, pool.length - 1)] ?? t1;
  const picks: SayPick[] = [];
  const add = (kind: SayKind, to = -1, about = -1) => {
    if (picks.length < 3 && !picks.some((p) => p.kind === kind && p.to === to && p.about === about)) picks.push({ kind, to, about, n: (salt + picks.length * 3) % 8 });
  };
  const hit = [...today].reverse().find((line) => line.to === seat && line.seat !== seat && line.at > mineLastAt && (HIT_TAGS.includes(line.tag ?? '') || line.tag === 'ask'));
  const attacked = hit && hit.tag !== 'ask' && alive(hit.seat);
  // 경찰: 아직 말하지 않은 조사 결과.
  const inv = extra.inv && alive(extra.inv.target) ? extra.inv : null;
  const told = inv && today.some((line) => line.seat === seat && line.to === inv.target && (line.tag === 'police-mafia' || line.tag === 'police-clear'));
  if (inv && !told) add(inv.mafia ? 'police-mafia' : 'police-clear', inv.target);
  if (attacked) {
    add('defend', hit.seat);
    add('counter', hit.seat);
    add('self');
  } else if (hit) {
    add('accuse', t1);
    add('accuse', t2);
  } else {
    const lastAcc = [...today].reverse().find((line) => line.seat !== seat && line.to != null && line.to !== seat && HIT_TAGS.includes(line.tag ?? '') && alive(line.to) && alive(line.seat));
    if (lastAcc?.to != null && lastAcc.at > mineLastAt) {
      add('agree', lastAcc.to, lastAcc.seat);
      add('doubt', lastAcc.seat, lastAcc.to);
      add('accuse', t1 !== lastAcc.to ? t1 : t2);
    } else {
      add('accuse', t1);
      add('ask', t2);
      if (pub.day >= 2) add('ask-vote', t1);
    }
  }
  add('accuse', t1);
  add('ask', t2);
  add('accuse', t2);
  // 결정적 지적 하나를 몰래 섞는다. 자리는 그때그때 달라 어느 것인지 티가 나지 않는다.
  const hint = extra.hint && alive(extra.hint.to) ? extra.hint : null;
  const code = hint ? (HINT_CODES as readonly string[]).indexOf(hint.code) : -1;
  const said = hint && today.some((line) => line.seat === seat && line.to === hint.to && line.at > mineLastAt - 1 && line.tag === 'accuse');
  if (hint && code >= 0 && !said && !attacked) {
    const object: SayPick = { kind: 'object', to: hint.to, about: hint.x >= 0 && hint.x !== hint.to ? hint.x : -1, n: code };
    picks.splice(Math.min(1, (salt + pub.day) % 2), 0, object);
  }
  // 공개된 모순(없는 직업·말 바꾸기·같은 직업 둘)이 있으면 '거짓말 잡기'를 하나 넣는다.
  const lie = claimConflicts(pub).find((row) => alive(row.seat) && row.code !== 'late' && !today.some((line) => line.seat === seat && line.tag === 'catch' && line.to === row.seat));
  if (lie && !attacked) {
    const why = catchFor(pub, seat, lie.seat);
    if (why) picks.splice(0, 0, { kind: 'catch', to: lie.seat, about: CATCH_CODES.indexOf(why.code), n: salt % 8 });
  }
  // 셋 중 하나는 지금 흐름과 어긋나는 말이다(고르면 신뢰도가 깎인다). 자리와 모양은 그때그때 바뀐다.
  picks.length = Math.min(picks.length, 2);
  const off = offPick(pub, seat, others, counts, attacked ? 'hit' : hit ? 'asked' : 'free', hit?.seat ?? -1, salt);
  const offOk = !picks.some((p) => p.kind === off.kind && p.to === off.to) ? off : { kind: 'unsure' as const, to: -1, about: -1, n: 0 };
  picks.splice((salt * 7 + pub.day * 2 + seat) % (picks.length + 1), 0, { ...offOk, n: (salt + 5) % 8 });
  return picks
    .map((pick) => ({ ...pick, text: sayText(pub, pick, pick.kind === 'object' ? hint?.y : undefined), label: LABEL[pick.kind] }))
    .filter((opt) => opt.text);
}

/** 변론 대사 세 가지: 나는 아니에요 · 진짜는 저 사람이에요 · 다시 생각해 주세요. 직업 밝히기는 옆 단추로 따로 한다. */
function pleaOptions(pub: PublicState, seat: number, mark: number | null): SayOption[] {
  const said = (pub.botTalk ?? []).filter((line) => line.seat === seat && line.key === `reveal:${pub.day}`).length;
  const alive = (i: number) => i !== seat && pub.seats[i]?.joined && pub.seats[i]?.alive;
  const counts = pub.trial?.counts ?? [];
  const rival = mark != null && alive(mark) ? mark : counts.find((row) => alive(row.seat))?.seat ?? pub.seats.findIndex((_, i) => alive(i));
  const n = said * 3 + pub.day + seat;
  const picks: SayPick[] = [
    { kind: 'self', to: -1, about: -1, n: n % 8 },
    ...(rival >= 0 ? [{ kind: 'counter' as const, to: rival, about: -1, n: (n + 1) % 8 }] : []),
    { kind: 'defend', to: -1, about: -1, n: said % 8 },
  ];
  const label = { self: '나는 아니에요', counter: '진짜는 저 사람', defend: said % 2 ? '마지막 부탁' : '다시 생각해 줘요' } as Record<string, string>;
  return picks.map((pick) => ({ ...pick, text: sayText(pub, pick), label: label[pick.kind] ?? '' })).filter((opt) => opt.text);
}

/**
 * 흐름에서 벗어난 말 하나. 지목당했을 때 "모르겠다", 질문받았을 때 되묻기,
 * 아무도 나를 찍지 않았는데 뜬금없이 "저 시민이에요", 의심받는 사람을 덮어놓고 믿기.
 */
function offPick(pub: PublicState, seat: number, others: number[], counts: number[], mode: 'hit' | 'asked' | 'free', from: number, salt: number): SayPick {
  const base = { about: -1, n: 0 };
  if (mode === 'hit') return { kind: 'unsure', to: -1, ...base };
  if (mode === 'asked') return salt % 2 && from >= 0 ? { kind: 'ask', to: from, ...base } : { kind: 'unsure', to: -1, ...base };
  const top = [...others].sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0))[0];
  const pool: SayPick[] = [
    { kind: 'unsure', to: -1, ...base },
    { kind: 'self', to: -1, ...base },
  ];
  if (top != null && (counts[top] ?? 0) >= 1) pool.push({ kind: 'trust', to: top, ...base });
  void pub;
  void seat;
  return pool[salt % pool.length];
}

/** 내가 마지막으로 말한 뒤 지난 시간으로, 다시 말할 수 있을 때까지 남은 ms. */
export function sayWaitMs(pub: PublicState, seat: number, now: number): number {
  const last = [...(pub.botTalk ?? [])].reverse().find((line: BotLine) => line.seat === seat);
  return last ? Math.max(0, (pleading(pub, seat) ? PLEA_COOLDOWN_MS : SAY_COOLDOWN_MS) - (now - last.at)) : 0;
}

/** 사람이 고른 대사를 대화에 올린다. 낮 토론 중, 살아 있는 사람만, 5초에 한 번. */
export function applyHumanSay(state: GameState, seat: number, pick: SayPick, now: number): { state: GameState; error?: string } {
  if(state.public.file)return {state,error:'사건 수첩에서 증언해 주세요.'};
  const pub = state.public;
  const plea = pleading(pub, seat);
  if (pub.phase !== 'day' && !plea) return { state, error: '낮 토론 시간에만 말할 수 있습니다.' };
  if (!pub.seats[seat]?.joined || !pub.seats[seat]?.alive) return { state, error: '지금은 말할 수 없습니다.' };
  if (isBotSeat(state, seat)) return { state };
  if (!SAY_KINDS.includes(pick.kind)) return { state, error: '고를 수 없는 대사입니다.' };
  // 조금 일찍 도착한 것은 봐준다(기기 시계 차이).
  if (sayWaitMs(pub, seat, now) > 400) return { state, error: '조금 뒤에 다시 말할 수 있어요.' };
  const ok = (i: number) => Number.isInteger(i) && i >= 0 && i !== seat && pub.seats[i]?.joined === true && pub.seats[i]?.alive === true;
  if (pick.kind === 'claim' || pick.kind === 'catch') return applyClaimSay(state, seat, pick, now, ok);
  const to = ok(pick.to) ? pick.to : -1;
  const about = ok(pick.about) ? pick.about : -1;
  const clean: SayPick = { kind: pick.kind, to, about, n: Number.isInteger(pick.n) ? pick.n : 0 };
  const text = sayText(pub, clean);
  if (!text) return { state, error: '고를 수 없는 대사입니다.' };
  if (plea) return ['self', 'counter', 'defend'].includes(clean.kind) ? { state: appendLine(state, seat, now, { text, tag: 'plea', ...(to >= 0 ? { to } : {}) }) } : { state, error: '지금은 변론만 할 수 있어요.' };
  let out: TalkOut;
  switch (clean.kind) {
    case 'accuse':
    case 'counter':
      out = { text, to, tag: 'accuse', suspect: to };
      break;
    case 'agree':
      out = { text, to, tag: 'agree' };
      break;
    case 'doubt':
      out = { text, to, about, tag: 'doubt' };
      break;
    case 'defend':
      out = { text, to, tag: 'defend' };
      break;
    case 'ask':
      out = { text, to, tag: 'ask' };
      break;
    case 'ask-vote':
      if (pub.day < 2 || !isBotSeat(state, to)) return { state, error: '지금은 물어볼 수 없습니다.' };
      out = { text, to, tag: 'ask-vote' };
      break;
    case 'ask-result':
      out = { text, to, tag: 'ask-result' };
      break;
    case 'trust':
      out = { text, to, tag: 'vouch', memo: 'def' };
      break;
    case 'object': {
      // 실제 기록과 맞는 지적만 결정타가 된다. 맞지 않으면 평범한 의심으로 올라간다.
      const code = HINT_CODES[clean.n & 7];
      const ok = to >= 0 ? verifyHint(state, seat, code, to, pick.about, now) : null;
      out = ok
        ? { text: sayText(pub, { ...clean, about: pick.about }, ok.y), to, tag: 'accuse', suspect: to, why: ok.why, obj: STAMPS.human[pub.day % STAMPS.human.length] }
        : { text: sayText(pub, { kind: 'accuse', to, about: -1, n: clean.n }), to, tag: 'accuse', suspect: to };
      break;
    }
    case 'police-mafia':
    case 'police-clear': {
      // 조사 결과는 진짜 경찰이, 실제 결과대로만 말할 수 있다.
      const inv = state.secret.investigations.find((row) => row.seat === seat && row.target === to);
      if (state.secret.roles[seat] !== 'police' || !inv || inv.mafia !== (clean.kind === 'police-mafia')) return { state, error: '고를 수 없는 대사입니다.' };
      out = clean.kind === 'police-mafia' ? { text, to, tag: 'police-mafia', suspect: to } : { text, to, tag: 'police-clear' };
      break;
    }
    case 'self':
      out = { text, tag: 'self' };
      break;
    default:
      out = { text, tag: 'unsure' };
  }
  const scored = scoreSay(state, seat, clean, out, now);
  return { state: withTrust(appendLine(state, seat, now, out), seat, scored) };
}

/** 직업 밝히기(참말이든 거짓말이든)와 거짓말 잡기. */
function applyClaimSay(state: GameState, seat: number, pick: SayPick, now: number, ok: (i: number) => boolean): { state: GameState; error?: string } {
  const pub = state.public;
  const n = Number.isInteger(pick.n) ? pick.n & 7 : 0;
  if (pick.kind === 'claim') {
    const role = CLAIM_ROLES[pick.about];
    if (!role) return { state, error: '고를 수 없는 직업입니다.' };
    const to = role === 'police' && ok(pick.to) ? pick.to : -1;
    const clean: SayPick = { kind: 'claim', to, about: pick.about, n };
    const text = sayText(pub, clean);
    if (!text) return { state, error: '고를 수 없는 대사입니다.' };
    const mafiaResult = to >= 0 && (n & 4) !== 0;
    const out: TalkOut =
      to >= 0
        ? mafiaResult
          ? { text, to, tag: 'police-mafia', suspect: to, claim: role }
          : { text, to, tag: 'police-clear', claim: role }
        : { text, tag: 'claim', claim: role };
    const score = scoreClaim(state, seat, role);
    return { state: withTrust(appendLine(state, seat, now, out), seat, score) };
  }
  if (!ok(pick.to)) return { state, error: '그 사람에게는 말할 수 없어요.' };
  const why = catchFor(pub, seat, pick.to);
  if (!why) return { state, error: '그 사람은 아직 직업을 밝히지 않았어요.' };
  const clean: SayPick = { kind: 'catch', to: pick.to, about: CATCH_CODES.indexOf(why.code), n };
  const text = sayText(pub, clean);
  if (!text) return { state, error: '고를 수 없는 대사입니다.' };
  const out: TalkOut = { text, to: pick.to, tag: 'catch', suspect: pick.to };
  // 공개된 모순을 짚으면 결정적, '진짜는 나'는 맞불, 몰리고 나서 밝혔다는 지적은 반쯤, 그냥 못 믿겠다는 보통.
  const score = why.code === 'absent' || why.code === 'flip' || why.code === 'dup' ? 3 : why.code === 'real' ? 2 : why.code === 'late' ? 1.5 : 1;
  return { state: withTrust(appendLine(state, seat, now, out), seat, score) };
}

/** 직업 밝히기의 흐름 점수: 몰렸을 때 밝히면 자연스럽고, 이번 판에 없는 직업이나 말 바꾸기는 바로 티가 난다. */
function scoreClaim(state: GameState, seat: number, role: ClaimRole): number {
  const pub = state.public;
  if (roleCount(pub, role) === 0) return 0;
  const before = latestClaim(pub, seat);
  if (before && before.role !== role) return 0;
  const taken = (pub.claims ?? []).some((row) => row.seat !== seat && row.role === role && latestClaim(pub, row.seat)?.role === role);
  if (taken && roleCount(pub, role) === 1) return 0.5;
  const today = (pub.botTalk ?? []).filter((line) => line.key === `day:${pub.day}`);
  const mineLastAt = [...today].reverse().find((line) => line.seat === seat)?.at ?? 0;
  const hit = today.some((line) => line.to === seat && line.seat !== seat && line.at > mineLastAt && ['accuse', 'catch', 'police-mafia', 'agree'].includes(line.tag ?? ''));
  if (hit || (pub.suspectCounts?.[seat] ?? 0) >= 2) return 2;
  return 1;
}

/**
 * 고른 말이 대화 흐름에 얼마나 맞았는지(0~3). 공개된 대화만 보고 매긴다(정답 직업은 보지 않는다).
 * 3: 기록으로 확인되는 결정적 지적 · 경찰의 조사 결과
 * 2: 나를 지목한 사람에게 해명·되받아치기 / 근거(단서·물음표·지목)가 있는 의심·맞장구
 * 1.5: 방금 해명한 사람을 캐묻기 / 1: 근거 없는 의심·질문 / 0.5: 지켜보기 / 0: 몰렸는데 딴소리
 */
export function scoreSay(state: GameState, seat: number, pick: SayPick, out: TalkOut, now: number): number {
  const pub = state.public;
  const today = (pub.botTalk ?? []).filter((line) => line.key === `day:${pub.day}`);
  const mineLastAt = [...today].reverse().find((line) => line.seat === seat)?.at ?? 0;
  const hit = [...today].reverse().find((line) => line.to === seat && line.seat !== seat && line.at > mineLastAt && ['accuse', 'catch', 'police-mafia', 'agree', 'band', 'intent', 'gasp'].includes(line.tag ?? ''));
  const asked = [...today].reverse().find((line) => line.to === seat && line.seat !== seat && line.at > mineLastAt && (line.tag === 'ask' || line.tag === 'ask-vote'));
  const to = out.to ?? -1;
  if (out.obj) return 3;
  if (pick.kind === 'police-mafia' || pick.kind === 'police-clear') return 3;
  if (hit) {
    if ((pick.kind === 'defend' || pick.kind === 'counter') && to === hit.seat) return 2;
    if (pick.kind === 'self') return 1.5;
    return pick.kind === 'unsure' ? 0 : 0.5;
  }
  const basis = (t: number) => {
    if (t < 0) return false;
    if ((pub.suspectCounts?.[t] ?? 0) >= 2) return true;
    const pointed = today.filter((line) => line.to === t && ['accuse', 'catch', 'police-mafia', 'agree', 'intent'].includes(line.tag ?? '') && line.seat !== seat).length;
    return pointed >= 2 || (state.secret.sayHints ?? []).some((h) => h.seat === seat && h.to === t);
  };
  if (pick.kind === 'accuse' || pick.kind === 'agree' || pick.kind === 'counter' || pick.kind === 'object') return basis(to) ? 2 : 1;
  if (pick.kind === 'ask-vote' || pick.kind === 'ask') {
    const justDefended = today.slice(-4).some((line) => line.seat === to && line.tag === 'defend');
    if (asked && pick.kind === 'ask') return 0.5;
    return justDefended ? 1.5 : 1;
  }
  if (pick.kind === 'doubt') return basis(pick.about >= 0 ? pick.about : to) ? 0.5 : 1;
  // 의심이 쌓이기 시작한 사람을 근거 없이 덮어놓고 믿는 것은 흐름과 어긋난다.
  if (pick.kind === 'trust') return to >= 0 && ((pub.suspectCounts?.[to] ?? 0) >= 1 || basis(to)) ? 0.5 : 1;
  if (asked) return pick.kind === 'unsure' ? 0 : 0.5;
  void now;
  return pick.kind === 'unsure' || pick.kind === 'self' ? 0.5 : 1;
}

/** 점수만큼 신뢰도를 옮긴다(0~100). */
export const TRUST_STEP: Record<number, number> = { 3: 6, 2: 3, 1.5: 1, 1: 0, 0.5: -3, 0: -6 };
function withTrust(state: GameState, seat: number, score: number): GameState {
  const trust = [...(state.public.trust ?? Array(15).fill(TRUST_START))];
  const delta = TRUST_STEP[score] ?? 0;
  trust[seat] = Math.max(0, Math.min(100, (trust[seat] ?? TRUST_START) + delta));
  return { ...state, public: { ...state.public, trust } };
}

// ───────────────────────── 숫자 하나로 싣기 ─────────────────────────
// 실시간 방(Firebase)은 학생이 쓸 수 있는 칸이 정해져 있다. 새 칸을 만들지 않고,
// 의심 표시 칸(target·at 두 숫자)에 실어 보낸다: target = 말을 거는 자리, at = 보낸 시각×4096 + 내용 12비트.
// 보통의 의심 표시는 at이 그냥 시각(약 1.8e12)이라, 1e15보다 크면 채팅으로 본다.

const SAY_BASE = 4096;
export const SAY_AT_MIN = 1e15;

export function packSay(pick: SayPick, now: number): { target: number; at: number } {
  const kind = SAY_KINDS.indexOf(pick.kind);
  const about = pick.about >= 0 && pick.about < 15 ? pick.about : 15;
  const payload = ((kind & 15) << 7) | ((about & 15) << 3) | (pick.n & 7);
  return { target: pick.to >= 0 ? pick.to : -1, at: Math.floor(now) * SAY_BASE + 2048 + payload };
}

/** 채팅이 아니면 null. sentAt은 보낸 기기의 시각(ms). */
export function unpackSay(target: number, at: number): { pick: SayPick; sentAt: number } | null {
  if (!Number.isFinite(at) || at < SAY_AT_MIN) return null;
  const low = at % SAY_BASE;
  if (low < 2048) return null;
  const payload = low - 2048;
  const kind = SAY_KINDS[(payload >> 7) & 15];
  if (!kind) return null;
  const about = (payload >> 3) & 15;
  return { pick: { kind, to: Number.isInteger(target) ? target : -1, about: about === 15 ? -1 : about, n: payload & 7 }, sentAt: Math.floor(at / SAY_BASE) };
}
