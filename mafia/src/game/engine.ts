import { levels } from './solo-level';
import { dealDiamond, fileAction, fileAdvance, fileLeave, handFor, readFilePick } from './diamond';
import { sightOf, startSight, tellSight } from './sight';
import { ghostTurned, DAY_LATE_SCALE, GHOST_BEAT_MS, openedOf, type GhostMine, type GhostSecret, GHOST_THINK_MS, CLASSIC, countBeat, DAWN_CUT_MS, digOn, eventsOn, JUDGE_GRACE_MS, JUDGE_MS, JUDGED_CUT_MS, onJury, orderBallots, ordersOn, outNeed, PLEA_BOT_MS, PLEA_MS, STAND_MIN_VOTES, trialOn, VERDICT_MS } from './trial';
import { beginHearing } from './hearing';
import { beginAlibi } from './alibi';
import { varyStoryRoles, type StoryDeal } from './story-deal';
import { padList } from '../sync/fb-clean';
import { createDirective, directiveSucceeds, livingIndexes, livingMafia, NIGHT_DIRECTIVE_KINDS } from './directives';
import { citizenGuesses, guessScoresFromLog, pickDetectiveKings } from './guess';
import {
  doctorSavedTarget,
  morningCardOf,
  nightActKind,
  nightCardOf,
  NIGHT_CAPTION,
  NIGHT_CONFIRM_TARGET,
  policeInvestigations,
  resolveMafiaTarget,
  sameTeam,
} from './night';
import { type HouseRule, recommendRoles, roleName, type RoleId } from './roles';
import { combinations, consistentWorlds, createSlipDeck, deliverDay, forgeOptions, openHalves, predsClash, publicText, publishRelic, slipScore, type SlipPred } from './clues';
import { puzzleFor } from './puzzles';
import {
  aggregateSuspectCounts,
  canMarkSuspect,
  SUSPECT_CLEAR_TARGET,
  toggleSuspectTarget,
} from './suspect';

export { recommendRoles };
import type {
  BotLine,
  ActionResult,
  Dossier,
  GameState,
  JudgedDirective,
  SeatPublic,
  MafiaBoard,
  NightLogEntry,
  PendingWin,
  PlayerAction,
  PrivateState,
  PublicState,
  RoomConfig,
  SecretState,
  VoteBallot,
  VoteCount,
  ReplayRow,
  MansionEvent,
} from './types';

export const SEAT_COUNT = 15;
/** 자리 그림: 도트 인물 초상화 30장(남녀 15장씩, 번갈아 번호를 매김). */
export const ICON_COUNT = 30;
/** 쓰지 않는 그림(요리사 7번과 거의 같은 제빵사 8번). 파일은 두되 고를 수 없다. */
export const RETIRED_ICONS: ReadonlySet<number> = new Set([8]);
/** 고를 수 있는 그림 번호들(29개). */
export const USABLE_ICONS: readonly number[] = Array.from({ length: ICON_COUNT }, (_, i) => i + 1).filter((id) => !RETIRED_ICONS.has(id));
export function iconUsable(icon: unknown): icon is number {
  return Number.isInteger(icon) && (icon as number) >= 1 && (icon as number) <= ICON_COUNT && !RETIRED_ICONS.has(icon as number);
}
/** 이름은 3글자까지(자리 카드·채팅에서 줄임표 없이 다 보이게). */
export const NAME_MAX = 3;
export const MIN_PLAYERS = 4;
/** 투표 기권. 비밀 표의 target으로만 쓰고, 공개 숫자에는 넣지 않는다. */
export const ABSTAIN_TARGET = -1;

export const LIMITS = {
  day: { min: 30, max: 600, def: 180 },
  /** 밤은 한 단계이므로, 옛 단계 길이보다 길게 둔다. */
  night: { min: 8, max: 180, def: 30 },
  vote: { min: 15, max: 180, def: 40 },
} as const;

const REVEAL_MS = 800;
const REVEAL_HOLD_MS = 1500;
/** 재판이 있는 판의 지목 개표. 긴장은 재판에 모으고, 후보를 고르는 이 자리는 절반 길이로 지나간다. */
const PICK_MS = 430;
const PICK_HOLD_MS = 750;
const revealMs = (state: GameState) => (trialOn(state.public.config) ? PICK_MS : REVEAL_MS);
const ROULETTE_SPIN_MS = 5200;
const ROULETTE_SHOT_MS = 700;
const ROULETTE_DARK_MS = 1300;

const NAME_CONTROL = /[\u0000-\u001f\u007f\u0080-\u009f\u200b-\u200f\u2028\u2029\ufeff]/;

function clone<T>(value: T): T {
  return structuredClone(value);
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isInteger(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function fallbackSeat(index: number): PublicState['seats'][number] {
  return {
    name: defaultSeatName(index),
    joined: false,
    alive: false,
    icon: USABLE_ICONS[index % USABLE_ICONS.length],
    ready: false,
  };
}

function normalizeSeat(row: Partial<SeatPublic> | null | undefined, index: number): SeatPublic {
  return {
    name: typeof row?.name === 'string' && row.name ? row.name : defaultSeatName(index),
    joined: row?.joined === true,
    alive: row?.alive === true,
    icon: typeof row?.icon === 'number' && Number.isInteger(row.icon) ? row.icon : USABLE_ICONS[index % USABLE_ICONS.length],
    ready: row?.ready === true,
    // 떠난 사람의 드러난 정체. 빠뜨리면 다음 틱에 지워져 화면과 AI 추리에서 사라진다.
    ...(row?.deadRole === 'mafia' || row?.deadRole === 'police' || row?.deadRole === 'doctor' || row?.deadRole === 'citizen' || row?.deadRole === 'lawyer' || row?.deadRole === 'detective' || row?.deadRole === 'avenger' ? { deadRole: row.deadRole } : {}),
  };
}

function asHistory<T>(value: unknown, fallback: T[]): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === 'object') return Object.assign([], value) as T[];
  return fallback;
}

/**
 * RTDB가 버린 전부-null 배열과 듬성듬성한 객체를 자리 배열로 되돌린다.
 * 같은 객체에 덮어쓰므로 tick이 "변화 없음"을 같은 참조로 유지한다.
 */
export function hydrateGameState(state: GameState): GameState {
  const secret = state.secret;
  secret.roles = padList(secret.roles, SEAT_COUNT, null);
  secret.picks = padList(secret.picks, SEAT_COUNT, null);
  secret.acks = padList(secret.acks, SEAT_COUNT, null);
  secret.doctorLast = padList(secret.doctorLast, SEAT_COUNT, null);
  secret.votes = padList(secret.votes, SEAT_COUNT, null);
  secret.suspects = padList(secret.suspects, SEAT_COUNT, null);
  if (secret.lastExiled === undefined) secret.lastExiled = null;
  if (secret.doctorSaved === undefined) secret.doctorSaved = null;
  // RTDB는 빈 배열을 지운다. 지령의 대상 목록이 없으면 빈 배열로 되돌린다.
  if (secret.directive) secret.directive.targetIds = asHistory(secret.directive.targetIds, []);
  secret.history = asHistory(secret.history, []);
  secret.ballots = asHistory(secret.ballots, []);
  secret.logs = asHistory(secret.logs, []);
  secret.investigations = asHistory(secret.investigations, []);
  secret.guessLog = asHistory(secret.guessLog, []);
  if (secret.botMemo !== undefined) secret.botMemo = asHistory(secret.botMemo, []);
  if (secret.highlights !== undefined) secret.highlights = asHistory(secret.highlights, []);
  if (secret.lovers) secret.lovers = asHistory<number>(secret.lovers, []);
  if (secret.quiet) secret.quiet = padList(secret.quiet, SEAT_COUNT, 0);
  if (secret.pick2 !== undefined) secret.pick2 = padList(secret.pick2 ?? [], SEAT_COUNT, null);
  if (secret.blackout) {
    secret.blackout.picks = padList(secret.blackout.picks ?? [], SEAT_COUNT, null);
    secret.blackout.hides = padList(secret.blackout.hides ?? [], SEAT_COUNT, null);
  }
  if (state.public.guns !== undefined) state.public.guns = asHistory<number>(state.public.guns, []);
  if (state.public.claims !== undefined) state.public.claims = asHistory(state.public.claims, []);
  if (secret.pairChecks !== undefined) secret.pairChecks = asHistory(secret.pairChecks, []);
  if (secret.slips !== undefined) secret.slips = asHistory(secret.slips, []);
  if (secret.fakeWorld !== undefined) secret.fakeWorld = asHistory<number>(secret.fakeWorld, []);
  if (secret.slipSolves !== undefined) secret.slipSolves = asHistory(secret.slipSolves, []);
  if (secret.slipCandles !== undefined) secret.slipCandles = padList(asHistory<number>(secret.slipCandles, []), SEAT_COUNT, 0);
  if (state.public.slipPublic !== undefined) state.public.slipPublic = asHistory(state.public.slipPublic, []);
  if (state.public.slipScores !== undefined) state.public.slipScores = asHistory(state.public.slipScores, []);
  if (state.public.runoff) state.public.runoff.cands = asHistory<number>(state.public.runoff.cands, []);
  if (state.public.trial) state.public.trial.counts = asHistory<VoteCount>(state.public.trial.counts, []);
  if (secret.trial) secret.trial.ballots = asHistory<boolean>(secret.trial.ballots, []);
  if (secret.ghosts) secret.ghosts = { eye: padList(secret.ghosts.eye ?? [], SEAT_COUNT, false), used: padList(secret.ghosts.used ?? [], SEAT_COUNT, false), mind: padList(secret.ghosts.mind ?? [], SEAT_COUNT, 0) };
  if (state.public.trust !== undefined) state.public.trust = padList(asHistory<number>(state.public.trust, []), SEAT_COUNT, TRUST_START);
  if (state.public.replay) state.public.replay = asHistory(state.public.replay, []);
  if (state.public.exiledTown) state.public.exiledTown = asHistory<number>(state.public.exiledTown, []);
  if (secret.lastBallots) secret.lastBallots.targets = padList(asHistory<number>(secret.lastBallots.targets, []), SEAT_COUNT, -2);
  state.seatTokens = padList(state.seatTokens, SEAT_COUNT, null);
  const seats = padList(state.public.seats, SEAT_COUNT, fallbackSeat);
  state.public.seats = seats.map((row, index) => normalizeSeat(row, index));
  state.public.suspectCounts = padList(state.public.suspectCounts, SEAT_COUNT, 0).map((n) =>
    Number.isInteger(n) ? n : 0,
  );
  if (!Array.isArray(state.public.voteCounts) && state.public.voteCounts && typeof state.public.voteCounts === 'object') {
    state.public.voteCounts = Object.assign([], state.public.voteCounts);
  }
  if (!Array.isArray(state.public.guessScores) && state.public.guessScores && typeof state.public.guessScores === 'object') {
    state.public.guessScores = Object.assign([], state.public.guessScores);
  }
  if (
    !Array.isArray(state.public.detectiveKings) &&
    state.public.detectiveKings &&
    typeof state.public.detectiveKings === 'object'
  ) {
    state.public.detectiveKings = Object.assign([], state.public.detectiveKings);
  }
  if (state.public.phase === 'night') state.public.nightStep = 'all';
  if (!Number.isInteger(state.public.nightCast)) state.public.nightCast = 0;
  if (!Number.isInteger(state.public.voteCast)) state.public.voteCast = 0;
  state.public.nextReady = padList(state.public.nextReady ?? [], SEAT_COUNT, false).map((v) => v === true);
  state.public.botTalk = Array.isArray(state.public.botTalk)
    ? state.public.botTalk.filter((line) => line && typeof line.text === 'string')
    : state.public.botTalk && typeof state.public.botTalk === 'object'
      ? Object.values(state.public.botTalk as Record<string, BotLine>).filter((line) => line && typeof line.text === 'string')
      : [];
  return state;
}

export function emptySecret(): SecretState {
  return {
    roles: Array(SEAT_COUNT).fill(null),
    directive: null,
    history: [],
    failCount: 0,
    picks: Array(SEAT_COUNT).fill(null),
    acks: Array(SEAT_COUNT).fill(null),
    doctorLast: Array(SEAT_COUNT).fill(null),
    votes: Array(SEAT_COUNT).fill(null),
    voteDeadline: null,
    ballots: [],
    revealShown: 0,
    revealHold: false,
    revealDone: false,
    logs: [],
    investigations: [],
    guessLog: [],
    suspects: Array(SEAT_COUNT).fill(null),
    resolvedTarget: null,
    doctorSaved: null,
    lastExiled: null,
    pendingWin: null,
    rouletteVictim: null,
    rouletteStep: 0,
    beatAt: null,
    rouletteArmed: false,
    rouletteDue: false,
  };
}

function defaultConfig(): RoomConfig {
  return {
    daySeconds: LIMITS.day.def,
    nightStepSeconds: LIMITS.night.def,
    voteSeconds: LIMITS.vote.def,
    mafia: 0,
    police: 0,
    doctor: 0,
    rolesCustom: false,
  };
}

export function randomRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function createRoom(code: string): GameState {
  const state: GameState = {
    seatTokens: Array(SEAT_COUNT).fill(null),
    public: {
      phase: 'lobby',
      nightStep: null,
      roomCode: code,
      seats: Array.from({ length: SEAT_COUNT }, (_, index) => fallbackSeat(index)),
      day: 0,
      phaseEndsAt: null,
      phaseDurationMs: 0,
      caption: '저택의 문이 열렸습니다.',
      subcaption: '자리에 앉은 사람만 이 밤에 들어갑니다.',
      morningText: '',
      outcome: '',
      voteCounts: null,
      voteCast: 0,
      nightCast: 0,
      revealShown: 0,
      revealTotal: 0,
      roulette: null,
      winner: null,
      winReason: '',
      revealedRoles: null,
      revealedDirectives: null,
      suspectCounts: Array(SEAT_COUNT).fill(0),
      nextReady: Array(SEAT_COUNT).fill(false),
      botTalk: [],
      guessScores: null,
      detectiveKings: null,
      config: defaultConfig(),
      warning: '',
      joined: 0,
      alive: 0,
    },
    secret: emptySecret(),
  };
  refreshRoster(state);
  return state;
}

/** 새로 여는 방: 정통 마피아(최후의 변론만 있고 덤은 꺼짐). */
export const CLASSIC_VOTE_SECONDS = 25;
export function createClassicRoom(code: string): GameState {
  const state = createRoom(code);
  Object.assign(state.public.config, CLASSIC);
  // 지목은 결판이 아니라 재판에 세울 사람을 고르는 자리다. 절반 길이면 넉넉하다.
  state.public.config.voteSeconds = CLASSIC_VOTE_SECONDS;
  return state;
}

export function defaultSeatName(seat: number): string {
  return `${seat + 1}번`;
}

export function validateSeatName(raw: string, seat: number): { name: string } | { error: string } {
  if (!Number.isInteger(seat) || seat < 0 || seat >= SEAT_COUNT) return { error: '자리를 다시 고르세요.' };
  if (typeof raw !== 'string' || NAME_CONTROL.test(raw)) return { error: '이름에 쓸 수 없는 문자가 있습니다.' };
  const trimmed = raw.normalize('NFC').replace(/[ \t\f\v\u3000]+/g, ' ').trim();
  if (!trimmed) return { name: defaultSeatName(seat) };
  if (trimmed.length > NAME_MAX || [...trimmed].length > NAME_MAX) return { error: `이름은 ${NAME_MAX}글자까지입니다.` };
  return { name: trimmed };
}

export function effectiveIcon(seat: { icon?: number }, index: number): number {
  const icon = seat.icon;
  if (iconUsable(icon)) return icon;
  return USABLE_ICONS[index % USABLE_ICONS.length];
}

export function refreshRoster(state: GameState) {
  const joined = state.public.seats.filter((seat) => seat.joined).length;
  state.public.joined = joined;
  state.public.alive =
    state.public.phase === 'lobby' ? joined : state.public.seats.filter((seat) => seat.joined && seat.alive).length;
  if (state.public.phase !== 'lobby') {
    state.public.warning = '';
    return;
  }
  if (!state.public.config.rolesCustom) {
    const rec = recommendRoles(joined, houseRule(state.public.config));
    state.public.config.mafia = rec.mafia;
    state.public.config.police = rec.police;
    state.public.config.doctor = rec.doctor;
  }
  state.public.warning = roleWarning(joined, state.public.config);
}

/** 추천 직업 수를 고를 때 보는 규칙. 사건 현장을 켜면 단서가 늘어 시민이 유리해지므로 마피아가 많은 쪽(plain)을 쓴다. */
const houseRule = (config: Partial<RoomConfig>): HouseRule => (!trialOn(config as RoomConfig) || config.sight ? 'plain' : ordersOn(config as RoomConfig) ? 'manor' : 'classic');

export function roleWarning(playerCount: number, config: Pick<RoomConfig, 'mafia' | 'police' | 'doctor'> & Partial<RoomConfig>): string {
  const n = playerCount;
  if (n <= 0) return '아직 앉은 사람이 없습니다.';
  if (n < MIN_PLAYERS) return `최소 ${MIN_PLAYERS}명이 앉아야 합니다.`;
  const { mafia, police, doctor } = config;
  if (mafia + police + doctor > n) return '직업 수가 참여 인원보다 많습니다.';
  const citizens = n - mafia - police - doctor;
  if (mafia < 1) return '마피아가 없습니다.';
  if (citizens < 0) return '직업 수가 참여 인원보다 많습니다.';
  if (mafia >= n - mafia) return '마피아가 나머지보다 많거나 같습니다. 이렇게는 시작할 수 없습니다.';
  const rec = recommendRoles(n, houseRule(config));
  if (mafia < rec.mafia) return `마피아가 적습니다. 이 인원에는 마피아 ${rec.mafia}명을 권합니다.`;
  if (police + doctor === 0 && n >= 6) return '경찰과 의사가 없습니다. 밤 능력은 마피아뿐입니다.';
  return '';
}

export function citizenCount(playerCount: number, config: Pick<RoomConfig, 'mafia' | 'police' | 'doctor'>): number {
  return playerCount - config.mafia - config.police - config.doctor;
}

export function readyTally(state: GameState): { ready: number; joined: number } {
  const seated = state.public.seats.filter((seat) => seat.joined);
  return {
    joined: seated.length,
    ready: seated.filter((seat) => seat.ready).length,
  };
}

export function startBlockReason(state: GameState): string | null {
  if (state.public.phase !== 'lobby') return '대기실에서만 시작할 수 있습니다.';
  const n = state.public.joined;
  if (n < MIN_PLAYERS) return `최소 ${MIN_PLAYERS}명이 앉아야 시작합니다.`;
  if (!state.public.config.caseFile) {
    const { mafia, police, doctor } = state.public.config;
    if (!Number.isInteger(mafia) || !Number.isInteger(police) || !Number.isInteger(doctor)) return '직업 수를 다시 확인하세요.';
    if (mafia < 1) return '마피아는 1명 이상이어야 합니다.';
    if (police < 0 || doctor < 0) return '직업 수를 다시 확인하세요.';
    if (mafia + police + doctor > n) return '직업 수가 참여 인원보다 많습니다.';
    if (mafia >= n - mafia) return '마피아가 나머지보다 많거나 같아서 시작할 수 없습니다.';
  }
  const tally = readyTally(state);
  if (tally.ready < tally.joined) {
    const waiting = tally.joined - tally.ready;
    return waiting === 1
      ? '아직 준비하지 않은 사람이 1명 있습니다.'
      : `아직 준비하지 않은 사람이 ${waiting}명 있습니다.`;
  }
  return null;
}

export interface ConfigPatch {
  caseFile?: boolean;
  daySeconds?: number;
  nightStepSeconds?: number;
  voteSeconds?: number;
  mafia?: number;
  police?: number;
  doctor?: number;
  rolesCustom?: boolean;
  talkSpeed?: number;
  difficulty?: 'easy' | 'normal' | 'hard';
  lawyer?: number;
  lovers?: boolean;
  detective?: number;
  avenger?: number;
  trial?: boolean;
  orders?: boolean;
  events?: boolean;
  dig?: boolean;
  sight?: boolean;
  slips?: boolean;
}

/** 복수의 화신이 고르는 시간(ms). 화면에는 3초로 보이고, 전송이 늦을 것을 생각해 조금 더 기다린다. */
export const REVENGE_MS = 3000;
export const REVENGE_GRACE_MS = 900;

/** 최후의 변론을 고민하는 시간(ms). */
export const DEFENSE_MS = 10000;
/** 신뢰도 시작값. */
export const TRUST_START = 50;

/** AI 대사 빠르기 단계. */
export const TALK_SPEEDS = [0.5, 0.8, 1, 1.2, 1.5] as const;

export function talkSpeedOf(config: { talkSpeed?: number } | null | undefined): number {
  const v = config?.talkSpeed;
  return typeof v === 'number' && (TALK_SPEEDS as readonly number[]).includes(v) ? v : 1;
}

/** 실제로 대사 간격에 쓰는 빠르기. 예전 0.8배가 지금의 1배(기본)다. */
export const TALK_BASE_PACE = 0.8;
export function talkPaceOf(config: { talkSpeed?: number } | null | undefined): number {
  return talkSpeedOf(config) * TALK_BASE_PACE;
}

export function setConfig(state: GameState, patch: ConfigPatch): ActionResult {
  // 대사 빠르기는 게임 중에도 바꿀 수 있다.
  if (patch.talkSpeed != null) {
    const speed = (TALK_SPEEDS as readonly number[]).includes(patch.talkSpeed) ? patch.talkSpeed : 1;
    const only = Object.keys(patch).every((key) => key === 'talkSpeed');
    if (only || state.public.phase !== 'lobby') {
      const next = clone(state);
      next.public.config.talkSpeed = speed;
      return { state: next };
    }
  }
  if (state.public.phase !== 'lobby') return { state, error: '대기실에서만 설정을 바꿉니다.' };
  const next = clone(state);
  const config = next.public.config;
  if (patch.talkSpeed != null) config.talkSpeed = (TALK_SPEEDS as readonly number[]).includes(patch.talkSpeed) ? patch.talkSpeed : 1;
  if (patch.difficulty != null) config.difficulty = patch.difficulty === 'easy' || patch.difficulty === 'hard' ? patch.difficulty : 'normal';
  if (patch.lawyer != null) config.lawyer = patch.lawyer ? 1 : 0;
  if (patch.lovers != null) config.lovers = patch.lovers === true;
  if (patch.detective != null) config.detective = patch.detective ? 1 : 0;
  if (patch.avenger != null) config.avenger = patch.avenger ? 1 : 0;
  if (patch.caseFile != null) config.caseFile=patch.caseFile===true;
  for (const key of ['trial', 'orders', 'events', 'dig'] as const) if (patch[key] != null) config[key] = patch[key] === true;
  // 사건 현장과 추리 쪽지는 둘 다 '단서 맞추기'라 한 판에 하나만 켠다.
  if (patch.sight != null) {
    config.sight = patch.sight === true;
    if (config.sight) config.slips = false;
  }
  if (patch.slips != null) {
    config.slips = patch.slips === true;
    if (config.slips) config.sight = false;
  }
  if (patch.daySeconds != null) config.daySeconds = clampInt(patch.daySeconds, LIMITS.day.min, LIMITS.day.max, config.daySeconds);
  if (patch.nightStepSeconds != null) {
    config.nightStepSeconds = clampInt(patch.nightStepSeconds, LIMITS.night.min, LIMITS.night.max, config.nightStepSeconds);
  }
  if (patch.voteSeconds != null) config.voteSeconds = clampInt(patch.voteSeconds, LIMITS.vote.min, LIMITS.vote.max, config.voteSeconds);
  const rolesTouched = patch.mafia != null || patch.police != null || patch.doctor != null || patch.rolesCustom != null;
  if (patch.rolesCustom != null) config.rolesCustom = patch.rolesCustom;
  else if (patch.mafia != null || patch.police != null || patch.doctor != null) config.rolesCustom = true;
  if (patch.mafia != null) config.mafia = clampInt(patch.mafia, 0, SEAT_COUNT, config.mafia);
  if (patch.police != null) config.police = clampInt(patch.police, 0, SEAT_COUNT, config.police);
  if (patch.doctor != null) config.doctor = clampInt(patch.doctor, 0, SEAT_COUNT, config.doctor);
  if (rolesTouched && !config.rolesCustom) {
    const joinedNow = next.public.seats.filter((seat) => seat.joined).length;
    const rec = recommendRoles(joinedNow, houseRule(config));
    config.mafia = rec.mafia;
    config.police = rec.police;
    config.doctor = rec.doctor;
  }
  refreshRoster(next);
  if (config.rolesCustom) next.public.warning = roleWarning(next.public.joined, config);
  return { state: next };
}

export function applyRecommendation(state: GameState): ActionResult {
  return setConfig(state, { rolesCustom: false });
}

function ensureIcons(state: GameState): GameState {
  const seen = new Set<number>();
  let ok = true;
  for (let i = 0; i < SEAT_COUNT; i++) {
    const icon = state.public.seats[i].icon;
    if (!iconUsable(icon) || seen.has(icon)) {
      ok = false;
      break;
    }
    seen.add(icon);
  }
  if (ok) return state;
  const next = clone(state);
  const used = new Set<number>();
  for (let i = 0; i < SEAT_COUNT; i++) {
    let icon = next.public.seats[i].icon;
    if (!iconUsable(icon) || used.has(icon)) icon = USABLE_ICONS[i % USABLE_ICONS.length];
    if (used.has(icon)) {
      for (const n of USABLE_ICONS) {
        if (!used.has(n)) {
          icon = n;
          break;
        }
      }
    }
    next.public.seats[i].icon = icon;
    used.add(icon);
  }
  return next;
}

export function chooseSeatIcon(state: GameState, seat: number, icon: number): ActionResult {
  const ready = ensureIcons(state);
  if (ready.public.phase !== 'lobby') return { state: ready, error: '대기실에서만 아이콘을 고를 수 있습니다.' };
  if (!Number.isInteger(seat) || seat < 0 || seat >= SEAT_COUNT) return { state: ready, error: '자리를 다시 고르세요.' };
  if (!iconUsable(icon)) return { state: ready, error: '아이콘을 다시 고르세요.' };
  const owner = ready.public.seats.findIndex((item, index) => index !== seat && item.icon === icon);
  if (owner >= 0 && ready.public.seats[owner].joined) return { state: ready, error: '다른 친구가 먼저 고른 아이콘입니다.' };
  if (ready.public.seats[seat].icon === icon) return { state: ready };
  const next = clone(ready);
  // 빈자리가 들고 있던 그림이면 서로 바꾼다(모든 자리의 그림은 늘 서로 다르다).
  if (owner >= 0) next.public.seats[owner].icon = next.public.seats[seat].icon;
  next.public.seats[seat].icon = icon;
  return { state: next };
}

function applyJoinName(state: GameState, seat: number, name: string) {
  const checked = validateSeatName(name, seat);
  if ('error' in checked) return;
  const taken = state.public.seats.some((item, index) => index !== seat && item.name === checked.name);
  if (!taken) state.public.seats[seat].name = checked.name;
}

function freeSeatName(state: GameState, seat: number): string {
  const used = new Set(state.public.seats.filter((_, index) => index !== seat).map((item) => item.name));
  const preferred = defaultSeatName(seat);
  if (!used.has(preferred)) return preferred;
  for (let n = 1; n <= SEAT_COUNT + 4; n++) {
    const candidate = `${n}번`;
    if (!used.has(candidate)) return candidate;
  }
  return `${seat + 1}번`;
}

export function renameSeat(state: GameState, seat: number, name: string): ActionResult {
  if (state.public.phase !== 'lobby') return { state, error: '대기실에서만 이름을 바꿀 수 있습니다.' };
  const checked = validateSeatName(name, seat);
  if ('error' in checked) return { state, error: checked.error };
  const owner = state.public.seats.findIndex((item, index) => index !== seat && item.name === checked.name);
  if (owner >= 0) return { state, error: '다른 친구가 먼저 쓴 이름입니다.' };
  if (state.public.seats[seat].name === checked.name) return { state };
  const next = clone(state);
  next.public.seats[seat].name = checked.name;
  return { state: next };
}

/** 아침·낮에 살아 있는 사람의 이 비율 이상이 "다음 단계로"를 누르면 시간이 남아도 넘어간다. */
export const NEXT_AGREE_RATIO = 0.8;

export function canAgreeNext(phase: GameState['public']['phase']): boolean {
  return phase === 'morning' || phase === 'day';
}

export function nextAgreeTally(pub: PublicState): { agree: number; need: number; alive: number } {
  const alive = pub.seats.filter((seat) => seat?.joined && seat.alive).length;
  const agree = pub.seats.filter((seat, index) => seat?.joined && seat.alive && pub.nextReady?.[index] === true).length;
  return { agree, need: Math.max(1, Math.ceil(alive * NEXT_AGREE_RATIO)), alive };
}

function clearNextReady(state: GameState) {
  state.public.nextReady = Array(SEAT_COUNT).fill(false);
}

export function setSeatReady(state: GameState, seat: number, ready: boolean): ActionResult {
  if (canAgreeNext(state.public.phase)) {
    // 게임 중의 "준비"는 다음 단계로 넘어가자는 동의다. 같은 길(readyPicks)을 그대로 쓴다.
    if (!Number.isInteger(seat) || !state.public.seats[seat]?.joined || !state.public.seats[seat].alive) {
      return { state, error: '살아 있는 사람만 다음 단계에 동의할 수 있습니다.' };
    }
    if ((state.public.nextReady?.[seat] === true) === ready) return { state };
    const next = clone(state);
    next.public.nextReady = padList(next.public.nextReady ?? [], SEAT_COUNT, false);
    next.public.nextReady[seat] = ready;
    return { state: next };
  }
  if (state.public.phase !== 'lobby') return { state };
  if (!Number.isInteger(seat) || seat < 0 || seat >= SEAT_COUNT) return { state, error: '자리를 다시 고르세요.' };
  if (!state.public.seats[seat]?.joined) return { state, error: '먼저 자리에 앉으세요.' };
  if (state.public.seats[seat].ready === ready) return { state };
  const next = clone(state);
  next.public.seats[seat].ready = ready;
  return { state: next };
}

export function vacantPrivate(seat: number): PrivateState {
  return {
    seat,
    joined: false,
    role: null,
    alive: false,
    spectate: false,
    canAct: false,
    actKind: 'none',
    fellows: [],
    directive: null,
    pick: null,
    ack: null,
    blockedTarget: null,
    investigation: null,
    morningCard: null,
    nightCard: null,
    suspect: null,
    vote: null,
  };
}

export function joinSeat(
  state: GameState,
  seat: number,
  token: string,
  name?: string,
): { state: GameState; seat: number; error?: string } {
  if (!token) return { state, seat, error: '입장 정보가 없습니다.' };
  const existing = state.seatTokens.findIndex((item) => item === token);
  if (existing >= 0) {
    const next = clone(state);
    next.public.seats[existing].joined = true;
    if (name && next.public.phase === 'lobby') applyJoinName(next, existing, name);
    refreshRoster(next);
    return { state: next, seat: existing };
  }
  if (state.public.phase !== 'lobby') {
    return { state, seat, error: '이미 시작된 방입니다. 처음 들어온 기기에서 새로고침 하세요.' };
  }
  if (!Number.isInteger(seat) || seat < 0 || seat >= SEAT_COUNT) return { state, seat, error: '자리를 다시 고르세요.' };
  if (state.public.seats[seat].joined) return { state, seat, error: '이미 앉은 자리입니다.' };
  const next = clone(state);
  next.public.seats[seat].joined = true;
  next.public.seats[seat].alive = false;
  next.public.seats[seat].ready = false;
  if (name) applyJoinName(next, seat, name);
  next.seatTokens[seat] = token;
  refreshRoster(next);
  return { state: next, seat };
}

export function releaseSeat(state: GameState, seat: number): GameState {
  if (state.public.phase !== 'lobby') return state;
  if (seat < 0 || seat >= SEAT_COUNT) return state;
  const next = clone(ensureIcons(state));
  next.public.seats[seat].joined = false;
  next.public.seats[seat].alive = false;
  next.public.seats[seat].ready = false;
  next.seatTokens[seat] = null;
  const used = new Set(next.public.seats.filter((_, index) => index !== seat).map((item) => item.icon));
  let icon = (seat % ICON_COUNT) + 1;
  if (used.has(icon)) {
    for (let n = 1; n <= ICON_COUNT; n++) {
      if (!used.has(n)) {
        icon = n;
        break;
      }
    }
  }
  next.public.seats[seat].icon = icon;
  next.public.seats[seat].name = freeSeatName(next, seat);
  refreshRoster(next);
  return next;
}

function seatName(state: GameState, seat: number): string {
  return state.public.seats[seat]?.name ?? defaultSeatName(seat);
}

function living(state: GameState): number[] {
  return livingIndexes(state);
}

function isLiving(state: GameState, seat: number): boolean {
  const row = state.public.seats[seat];
  return !!row && row.joined && row.alive;
}

/**
 * 게임을 시작한다. 직업을 나눈 뒤 첫 낮 토론부터 한다(역할 확인 → 낮 토론 → 투표 → 밤 → 낮 …).
 * startAt 'night'은 밤 처리만 따로 시험할 때 쓰는 옛 흐름이다.
 */
export function startGame(state: GameState, rng: () => number, now: number, startAt: 'day' | 'night' = 'day', soloRole?:RoleId, lastStory?:StoryDeal): ActionResult {
  const blocked = startBlockReason(state);
  if (blocked) return { state, error: blocked };
  const next = clone(ensureIcons(state));
  const joined = livingSeatsJoined(next);
  const { mafia, police, doctor } = next.public.config;
  const history = clone(state.secret.roleHistory ?? {});
  next.secret = emptySecret();
  joined.forEach((seat) => {
    next.public.seats[seat].alive = true;
  });
  next.public.seats.forEach((seat) => {
    if (seat) seat.deadRole = null;
  });
  if(next.public.config.caseFile){
    next.secret.roleHistory=history;
    dealDiamond(next,joined,rng,now,state.secret.previousFile);
    refreshRoster(next);
    return {state:next};
  }
  // 마피아를 골고루: 지금까지 마피아를 적게 한 기기부터 마피아를 맡는다(같으면 무작위).
  // 경찰·의사도 같은 방식으로 적게 해 본 사람에게 먼저 돌아간다.
  const tokenOf = (seat: number) => next.seatTokens[seat] ?? `seat:${seat}`;
  const countOf = (seat: number, role: 'mafia' | 'police' | 'doctor') => history[tokenOf(seat)]?.[role] ?? 0;
  const order = (pool: number[], role: 'mafia' | 'police' | 'doctor') =>
    shuffle(pool, rng).sort((a, b) => countOf(a, role) - countOf(b, role));
  let pool = [...joined];
  const take = (role: 'mafia' | 'police' | 'doctor', count: number) => {
    const picked = order(pool, role).slice(0, count);
    for (const seat of picked) next.secret.roles[seat] = role;
    pool = pool.filter((seat) => !picked.includes(seat));
  };
  take('mafia', mafia);
  take('police', police);
  take('doctor', doctor);
  // 변호사는 시민 자리에서 한 명.
  if ((next.public.config.lawyer ?? 0) > 0 && pool.length >= 2) {
    const seat = shuffle(pool, rng)[0];
    next.secret.roles[seat] = 'lawyer';
    pool = pool.filter((s) => s !== seat);
  }
  // 탐정·복수의 화신도 시민 자리에서 한 명씩.
  for (const special of ['detective', 'avenger'] as const) {
    if ((next.public.config[special] ?? 0) > 0 && pool.length >= 2) {
      const seat = shuffle(pool, rng)[0];
      next.secret.roles[seat] = special;
      pool = pool.filter((s) => s !== seat);
    }
  }
  for (const seat of pool) next.secret.roles[seat] = 'citizen';
  if(lastStory && next.public.config.soloLevel && !soloRole) varyStoryRoles(next.secret.roles,joined,lastStory,rng);
  // Only a local mission supplies a role. Swap before any team, history,
  // private information or first-day decisions are derived from the deal.
  if(soloRole && next.public.config.soloLevel && next.secret.roles[0]!==soloRole) {
    const other=joined.find(i=>next.secret.roles[i]===soloRole);
    if(other==null) return {state,error:'이 직업으로 시작할 수 없어요.'};
    next.secret.roles[other]=next.secret.roles[0];
    next.secret.roles[0]=soloRole;
  }
  // 대부: 마피아가 3명 이상이면 그중 한 명. 경찰 조사에 시민으로 나온다(탐정은 속이지 못한다).
  const mafiaSeats = joined.filter((seat) => next.secret.roles[seat] === 'mafia');
  next.secret.godfather = mafiaSeats.length >= 3 ? shuffle(mafiaSeats, rng)[0] : null;
  next.secret.pick2 = Array(SEAT_COUNT).fill(null);
  next.secret.pairChecks = [];
  next.secret.revenge = null;
  next.secret.revengeUsed = false;
  next.public.revenge = null;
  next.public.runoff = null;
  next.public.trial = null;
  next.secret.trial = null;
  next.public.lastStand = false;
  next.public.event = null;
  next.public.claims = [];
  next.secret.dig = null;
  // 연인: 누구든 둘(마피아와 시민이 사랑에 빠질 수도 있다). 한 명이 떠나면 다른 한 명도 슬픔을 못 이기고 떠난다.
  // 편은 그대로다. 마피아 연인은 자기 편을 위해 싸우지만, 연인을 잃으면 함께 떠난다.
  next.secret.lovers = next.public.config.lovers && joined.length >= 6 ? shuffle(joined, rng).slice(0, 2) : null;
  if (next.public.config.slips) {
    const made = createSlipDeck(
      joined.map((seat) => ({ seat, icon: next.public.seats[seat].icon, mafia: next.secret.roles[seat] === 'mafia' })),
      next.public.config.difficulty,
      rng,
    );
    if (made.error || !made.deck) return { state, error: made.error ?? '쪽지를 만들지 못했습니다.' };
    next.secret.slips = made.deck.slips;
    next.secret.fakeWorld = made.deck.fakeWorld;
    next.secret.slipCandles = Array(SEAT_COUNT).fill(made.deck.candles);
    next.secret.slipSolves = [];
    next.public.slipPublic = [];
    deliverDay(next.secret.slips, 1, new Set(joined));
    paintSlipProgress(next);
  }
  next.secret.lawyerUsed = false;
  next.secret.quiet = [];
  // 판마다 다른 값. AI 말버릇을 판마다 새로 고르는 데 쓴다.
  next.secret.flavor = Math.floor(now % 1_000_000_007);
  next.secret.defense = null;
  next.secret.highlights = [];
  next.public.defense = null;
  next.public.replay = null;
  next.public.exiledTown = [];
  next.public.trust = Array(SEAT_COUNT).fill(TRUST_START);
  for (const seat of joined) {
    const row = (history[tokenOf(seat)] ??= { mafia: 0, police: 0, doctor: 0, games: 0 });
    row.games += 1;
    const role = next.secret.roles[seat];
    if (role === 'mafia' || role === 'police' || role === 'doctor') row[role] += 1;
  }
  next.secret.roleHistory = history;
  next.public.day = 1;
  next.public.winner = null;
  next.public.winReason = '';
  next.public.revealedRoles = null;
  next.public.revealedDirectives = null;
  next.public.guessScores = null;
  next.public.detectiveKings = null;
  next.public.suspectCounts = Array(SEAT_COUNT).fill(0);
  next.public.morningText = '';
  next.public.voteCounts = null;
  next.public.voteCast = 0;
  next.public.nightCast = 0;
  next.secret.directive = next.public.config.soloLevel === 'easy' || !ordersOn(next.public.config) ? null : createDirective(next, rng, startAt === 'night');
  startSight(next, joined, rng, state.secret.lastSight);
  if (startAt === 'night') beginNight(next, now);
  else {
    enterDay(next, now);
    // 첫 낮에는 직업 카드를 확인할 시간을 더 준다.
    next.public.phaseDurationMs += FIRST_DAY_EXTRA_MS;
    next.public.phaseEndsAt = now + next.public.phaseDurationMs;
    next.public.caption = '직업을 확인하고, 낮 토론을 시작하세요.';
    if (next.public.sight) {
      next.public.caption = '어젯밤, 저택에 수상한 그림자가 있었어요.';
      next.public.subcaption = '내가 본 장면을 말하고, 같은 장면을 본 사람과 맞춰 보세요.';
    }
  }
  refreshRoster(next);
  return { state: next };
}

function livingSeatsJoined(state: GameState): number[] {
  const seats: number[] = [];
  state.public.seats.forEach((seat, index) => {
    if (seat.joined) seats.push(index);
  });
  return seats;
}

/** 첫 밤에는 직업 카드를 먼저 확인하므로 시간을 더 준다. */
/** 낮 동안 TV와 폰에 띄우는 안내. */
export const DAY_SUBCAPTION = '테이블 위에서 의심 가는 사람을 찍으세요.';
/** 마피아가 쐈지만 의사가 살린 아침. 누가 노려졌는지는 말하지 않는다. */
export const SAVED_MORNING_TEXT = '어젯밤 총성이 울렸지만, 의사의 손길로 아무도 사라지지 않았습니다!';

/** 밤 결과 문구로 본 '마피아가 총을 쐈는지'(누가 쓰러졌거나 의사가 살렸으면 쐈다). */
export function nightHadShot(text: string | undefined | null): boolean {
  const t = text ?? '';
  return t.includes('님이 밤사이 사라졌습니다') || t.startsWith(SAVED_MORNING_TEXT);
}
export const FIRST_NIGHT_EXTRA_MS = 20000;
/** 게임은 낮 토론부터 시작한다. 첫 낮에는 직업 카드를 볼 시간을 더한다. */
export const FIRST_DAY_EXTRA_MS = 20000;
function nightMs(state: GameState): number {
  return state.public.config.nightStepSeconds * 1000;
}
function nightLengthMs(state: GameState): number {
  return nightMs(state) + (state.public.day === 1 ? FIRST_NIGHT_EXTRA_MS : 0);
}

function beginNight(state: GameState, now: number) {
  state.public.phase = 'night';
  state.public.nightStep = 'all';
  state.public.caption = NIGHT_CAPTION;
  state.public.subcaption =
    state.public.day === 1 ? '먼저 폰에서 내 직업 카드를 확인하고, 한 명을 고른 뒤 확인을 누르세요.' : '쉿… 각자 폰에서 한 명을 고른 뒤 확인하세요.';
  state.public.phaseDurationMs = nightLengthMs(state);
  state.public.phaseEndsAt = now + nightLengthMs(state);
  state.public.roulette = null;
  state.public.nightCast = 0;
  state.public.nightHush = false;
  state.secret.beatAt = null;
  state.secret.acks = Array(SEAT_COUNT).fill(null);
  state.secret.picks = Array(SEAT_COUNT).fill(null);
  state.secret.pick2 = Array(SEAT_COUNT).fill(null);
  state.public.lastStand = false;
  state.public.event = null;
  state.public.blackout = null;
  state.public.guns = [];
  state.secret.blackout = null;
  clearSuspects(state);
  clearNextReady(state);
}

function upsertLog(state: GameState, entry: NightLogEntry) {
  const index = state.secret.logs.findIndex(
    (item) => item.day === entry.day && item.actor === entry.actor && item.action === entry.action,
  );
  if (index >= 0) state.secret.logs[index] = entry;
  else state.secret.logs.push(entry);
}

export function applyPlayerAction(state: GameState, action: PlayerAction, now: number): ActionResult {
  if(state.public.file)return {state,error:'사건 수첩에서 골라 주세요.'};
  hydrateGameState(state);
  if (state.secret.revenge && state.secret.revenge.seat === action.seat) return applyRevenge(state, action.seat, action.target, now);
  if (state.public.blackout && state.public.phase === 'day' && action.type === 'night') return applyBlackout(state, action.seat, action.target, now, action.dark === true);
  // 뒷조사는 낮의 'vote' 칸으로 받는다. 정전 창·밤 고르기가 늦게 닿은 'night'가 뒷조사로 새지 않게.
  if (state.public.phase === 'day' && action.type === 'vote') return applyDig(state, action.seat, action.target);
  if (action.type === 'night') return applyNight(state, action.seat, action.target, now);
  return applyVote(state, action.seat, action.target, now);
}

/**
 * 마피아 뒷조사: 낮에, 마피아 팀이 한 판에 한 번 한 사람(떠난 사람도 됨)의 진짜 직업을 알아낸다.
 * 결과는 살아 있는 마피아 모두가 본다. 시민에게는 아무것도 알리지 않는다.
 */
function applyDig(state: GameState, seat: number, target: number): ActionResult {
  if (state.secret.roles[seat] !== 'mafia' || !isLiving(state, seat)) return { state, error: '지금은 할 수 없어요.' };
  if (!digOn(state.public.config)) return { state, error: '이번 판에는 뒷조사가 없어요.' };
  if (state.secret.dig) return { state, error: '뒷조사는 이미 썼어요(한 판에 한 번).' };
  if (!Number.isInteger(target) || target === seat || !state.public.seats[target]?.joined) return { state, error: '그 사람은 조사할 수 없어요.' };
  const role = state.secret.roles[target];
  if (!role || role === 'mafia') return { state, error: '같은 편 마피아는 조사할 필요가 없어요.' };
  const next = clone(state);
  next.secret.dig = { by: seat, target, role, day: state.public.day };
  upsertLog(next, { day: state.public.day, actor: seat, role: 'mafia', action: '조사', target, note: `뒷조사: ${roleName(role)}` });
  return { state: next };
}

/** 이 자리가 유령인지: 앉아 있지만 마을을 떠난 사람. 재판이 있는 판에서만 유령에게 할 일이 있다. */
function isGhost(state: GameState, seat: number): boolean {
  const { phase, seats, config } = state.public;
  return trialOn(config) && phase !== 'lobby' && phase !== 'ended' && seats[seat]?.joined === true && !seats[seat].alive;
}
export const ghostsOf = (state: GameState): GhostSecret =>
  (state.secret.ghosts ??= { eye: Array(SEAT_COUNT).fill(false), used: Array(SEAT_COUNT).fill(false), mind: Array(SEAT_COUNT).fill(0) });
/** 마지막 한 표가 아직 남아 있는 유령인지. */
export function ghostReady(state: GameState, seat: number): boolean {
  const box = state.secret.ghosts;
  return isGhost(state, seat) && box?.eye[seat] !== true && box?.used[seat] !== true;
}
/** 마지막 한 표를 아직 쥐고 있는 유령들. */
export const readyGhosts = (state: GameState): number[] => state.public.seats.flatMap((_, i) => (ghostReady(state, i) ? [i] : []));

/**
 * 유령이 밤 단추를 눌렀다.
 *   내 자리 → 유령의 눈을 뜬다(모두의 직업을 보는 대신 마지막 한 표를 버린다).
 *   산 사람 → 밤마다 마음속으로 짚는 의심. 시민이었으면 추리왕 점수에 계속 들어간다.
 */
function applyGhost(state: GameState, seat: number, target: number): ActionResult {
  if (target === seat) {
    const next = clone(state);
    ghostsOf(next).eye[seat] = true;
    if (next.public.trial?.step === 'judge') next.secret.votes[seat] = null;
    next.secret.picks[seat] = null;
    return { state: next };
  }
  if (state.public.phase !== 'night') return { state, error: '지금은 밤이 아닙니다.' };
  if (state.secret.ghosts?.eye[seat]) return { state, error: '눈을 뜬 유령은 조용히 지켜봐요.' };
  if (!Number.isInteger(target) || !isLiving(state, target)) return { state, error: '그 친구는 고를 수 없습니다.' };
  const next = clone(state);
  next.secret.picks[seat] = target;
  return { state: next };
}

/** 유령의 마지막 한 표. 표를 열기 전까지는 바꾸거나 도로 거둘 수 있다(ghostKeep). */
function applyGhostVote(state: GameState, seat: number, target: number, now: number): ActionResult {
  const trial = state.public.trial;
  if (trial?.step !== 'judge') return { state, error: '유령의 한 표는 재판에서만 쓸 수 있어요.' };
  if (!ghostReady(state, seat)) return { state, error: '마지막 한 표가 남아 있지 않아요.' };
  const next = clone(state);
  // 실제 방에서는 기권(살려 둔다)이 '내 자리'로 온다.
  if (target === seat) target = ABSTAIN_TARGET;
  next.secret.votes[seat] = target !== trial.seat && target !== ABSTAIN_TARGET ? null : { target, at: now };
  return { state: next };
}

function applyNight(state: GameState, seat: number, target: number, now: number): ActionResult {
  if (isGhost(state, seat)) return applyGhost(state, seat, target);
  if (state.public.phase !== 'night') return { state, error: '지금은 밤이 아닙니다.' };
  const role = state.secret.roles[seat];
  if (!role || !isLiving(state, seat)) return { state, error: '지금은 행동할 수 없습니다.' };
  if (state.secret.acks[seat] != null) return { state, error: '이미 확인했습니다.' };
  if (target === NIGHT_CONFIRM_TARGET) {
    if (state.secret.picks[seat] == null) return { state, error: '먼저 고르세요.' };
    if (role === 'detective' && state.secret.pick2?.[seat] == null) return { state, error: '두 사람을 고르세요.' };
    const next = clone(state);
    next.secret.acks[seat] = now;
    // 탐정은 조사를 누른 그 자리에서 결과를 받는다(수첩에도 바로 적힌다).
    if (role === 'detective') recordPairCheck(next, seat, livingSetOf(next));
    refreshNightCast(next);
    return { state: next };
  }
  if (!Number.isInteger(target) || !isLiving(state, target)) return { state, error: '그 친구는 고를 수 없습니다.' };
  // 의사는 어젯밤 지킨 사람을 이틀 연속 지킬 수 없다. 조용히 무효로 두지 않고 바로 알린다.
  if (role === 'doctor' && state.secret.doctorLast[seat] === target) {
    return { state, error: '어젯밤 지킨 사람은 이번 밤에 지킬 수 없어요. 다른 사람을 고르세요.' };
  }
  if (role === 'detective') {
    if (target === seat) return { state, error: '탐정은 자기 자신을 고를 수 없어요.' };
    // 두 사람을 차례로 고른다. 고른 사람을 다시 누르면 빠지고, 셋째를 누르면 가장 먼저 고른 사람이 빠진다.
    const next = clone(state);
    const second = (next.secret.pick2 ??= Array(SEAT_COUNT).fill(null));
    const first = next.secret.picks[seat];
    if (target === first) {
      next.secret.picks[seat] = second[seat];
      second[seat] = null;
    } else if (target === second[seat]) second[seat] = null;
    else if (first == null) next.secret.picks[seat] = target;
    else if (second[seat] == null) second[seat] = target;
    else {
      next.secret.picks[seat] = second[seat];
      second[seat] = target;
    }
    return { state: next };
  }
  // 자리 격자를 직업마다 다르게 막지 않는다. 자기 자신·어제 지킨 사람은 밤이 끝날 때 무시한다.
  const next = clone(state);
  next.secret.picks[seat] = target;
  return { state: next };
}

function applyVote(state: GameState, seat: number, target: number, now: number): ActionResult {
  if (state.public.phase === 'reveal' && state.secret.defense) return applyDefense(state, seat, target, now);
  if (state.public.trial?.step === 'plea') return endPlea(state, seat, now);
  if (state.public.phase !== 'vote') return { state, error: '지금은 투표 시간이 아닙니다.' };
  if (isGhost(state, seat)) return applyGhostVote(state, seat, target, now);
  if (!isLiving(state, seat)) return { state, error: '마을을 떠난 뒤에는 투표할 수 없습니다.' };
  if (state.public.trial && !onJury(state.public, seat)) return { state, error: '내 일은 내가 정할 수 없어요. 숨을 참고 기다려요.' };
  if (target === ABSTAIN_TARGET) {
    const next = clone(state);
    next.secret.votes[seat] = { target: ABSTAIN_TARGET, at: now };
    refreshVoteCast(next);
    closeVoteSoon(next, now);
    return { state: next };
  }
  if (!Number.isInteger(target) || !isLiving(state, target)) return { state, error: '그 친구에게는 투표할 수 없습니다.' };
  const runoff = state.public.runoff;
  if (runoff && !runoff.cands.includes(target)) return { state, error: '결선 투표에서는 후보에게만 투표할 수 있어요.' };
  const next = clone(state);
  next.secret.votes[seat] = { target, at: now };
  refreshVoteCast(next);
  closeVoteSoon(next, now);
  return { state: next };
}

/** 살아 있는 모두가 표를 냈으면 마감을 몇 초 뒤로 당긴다. 그 사이에는 아직 표를 바꿀 수 있다. */
export const ALL_VOTED_GRACE_MS = 3000;
/** 재판이 있는 판의 지목 투표는 결판이 아니라 후보를 고르는 자리라 조금 더 빨리 연다. */
export const TRIAL_VOTED_GRACE_MS = 2000;
function closeVoteSoon(state: GameState, now: number) {
  const voters = state.public.trial ? state.public.trial.jury : living(state).length;
  if (state.public.voteCast < voters) return;
  let soon = now + (gentle(state) ? 6500 : state.public.trial ? JUDGE_GRACE_MS : trialOn(state.public.config) ? TRIAL_VOTED_GRACE_MS : ALL_VOTED_GRACE_MS);
  // 한 표를 쥔 유령이 있으면, 산 사람이 다 정했어도 고민할 틈을 준다.
  if (state.public.trial && readyGhosts(state).length) soon = Math.max(soon, (state.secret.voteDeadline ?? now) - JUDGE_MS + GHOST_THINK_MS);
  if (state.public.phaseEndsAt == null || state.public.phaseEndsAt > soon || (gentle(state) && state.public.phaseEndsAt<=now)) {
    state.public.phaseEndsAt = soon;
    if (state.public.trial) state.public.trial.endsAt = soon;
    state.public.subcaption = state.public.trial ? '모두 마음을 정했습니다…' : '모두 투표했습니다. 곧 표를 엽니다.';
  }
}

function refreshVoteCast(state: GameState) {
  let cast = 0;
  for (const seat of living(state)) {
    if (state.secret.votes[seat] != null) cast += 1;
  }
  state.public.voteCast = cast;
}

function refreshNightCast(state: GameState) {
  let cast = 0;
  for (const seat of living(state)) {
    if (state.secret.acks[seat] != null) cast += 1;
  }
  state.public.nightCast = cast;
}

function allNightConfirmed(state: GameState): boolean {
  const seats = living(state);
  if (seats.length === 0) return false;
  return seats.every((seat) => state.secret.acks[seat] != null);
}

/** 마피아가 고르기를 마친 뒤 밤이 끝나기까지의 정적(ms). 이 사이에 발소리가 멎는다. */
export const NIGHT_HUSH_MS = 3000;
/** 밤에 고를 일이 있는 직업(마피아·경찰·의사)이 살아 있는 만큼 모두 확인했는지. */
function rolesConfirmed(state: GameState): boolean {
  const seats = living(state).filter((seat) => {
    const role = state.secret.roles[seat];
    return role === 'mafia' || role === 'police' || role === 'doctor' || role === 'detective';
  });
  return seats.length > 0 && seats.every((seat) => state.secret.acks[seat] != null);
}

/**
 * 밤을 닫을 때가 되었는지: 살아 있는 마피아·경찰·의사가 모두 확인했을 때(시민은 기다리지 않는다).
 * 닫기로 하면 발소리가 멎고(nightHush) 3초 뒤에 밤이 끝난다.
 */
/** 아직 복수를 쓰지 않은 복수의 화신이 살아 있는지. */
function avengerAlive(state: GameState): boolean {
  if (state.secret.revengeUsed) return false;
  return living(state).some((seat) => state.secret.roles[seat] === 'avenger');
}

function gentle(state:GameState) {
  return state.public.config.soloLevel==='easy' && state.public.seats[0]?.alive && !state.secret.revenge;
}

function shouldHushNight(state: GameState): boolean {
  if(gentle(state) && state.secret.acks[0]==null) return false;
  const pub = state.public;
  if (pub.phase !== 'night' || pub.nightHush) return false;
  return allNightConfirmed(state) || rolesConfirmed(state);
}

function waitingForChild(state:GameState) {
  if(state.public.config.soloLevel!=='easy'||!state.secret.mystery) return false;
  const {revenge,defense,roles}=state.secret;
  return (revenge?.seat===0 && revenge.target==null) ||
    (roles[0]==='lawyer' && state.public.seats[0].alive && defense?.saved===null);
}

function due(state: GameState, now: number): boolean {
  if(waitingForChild(state)) return false;
  if(gentle(state)) {
    // Only the child can end the discussion. Even a citizen gets time to finish the night guess.
    if(state.public.phase==='day') return state.public.nextReady?.[0]===true;
    if(state.public.phase==='night' && !state.public.nightHush && state.secret.acks[0]==null) return false;
    if(state.public.phase==='vote' && state.secret.votes[0]==null) return false;
  }
  // 정전 중(그리고 정전 뒤 복수 3초)에는 낮 시간이 흘러도 투표로 넘어가지 않는다.
  if (state.public.phase === 'day' && (state.public.blackout || state.secret.revenge?.from === 'blackout')) return false;
  if (canAgreeNext(state.public.phase)) {
    const tally = nextAgreeTally(state.public);
    if (tally.alive > 0 && tally.agree >= tally.need) return true;
  }
  if (state.public.phaseEndsAt != null && now >= state.public.phaseEndsAt) {
    if (state.public.phase === 'night' || state.public.phase === 'morning' || state.public.phase === 'day' || state.public.phase === 'vote') {
      return true;
    }
  }
  if (state.secret.beatAt != null && now >= state.secret.beatAt) {
    return state.public.phase === 'reveal' || state.public.phase === 'roulette';
  }
  // 개표 박자가 사라졌으면(되살린 방에서 칸이 빠지는 등) 기다리지 말고 다음 표를 연다.
  if (state.public.phase === 'reveal' && !Number.isFinite(state.secret.beatAt as number)) return true;
  return false;
}

/** 개표가 이만큼 아무 변화 없이 서 있으면 멈춘 것으로 본다(최후 변론 10초·복수 4초보다 넉넉히). */
export const REVEAL_STALL_MS = 20000;

/** 방장 시계가 보는 개표 멈춤: 개표 중인데 마지막 진행 뒤 20초가 지났다. */
export function revealStalled(state: GameState, now: number, movedAt: number): boolean {
  // 변론은 원래 20초쯤 멈춰 있다. 시계가 정말 죽은 것인지는 그보다 넉넉히 본다.
  const patience = state.public.trial?.step === 'plea' ? PLEA_MS + REVEAL_STALL_MS : REVEAL_STALL_MS;
  return state.public.phase === 'reveal' && !waitingForChild(state) && now - movedAt > patience;
}

export function tick(state: GameState, now: number, rng: () => number): GameState {
  if(state.public.file)return fileAdvance(state,now);
  hydrateGameState(state);
  let current = state;
  if (shouldHushNight(current) && avengerAlive(current)) {
    // 마피아가 고르기를 마친 순간 판가름을 낸다. 복수의 화신이 당했으면 3초 정적을 기다리지 않고 바로 복수 3초를 연다.
    const trial = advanceNight(clone(current), now, rng);
    if (trial.secret.revenge) return trial;
  }
  if (shouldHushNight(current)) {
    current = clone(current);
    current.public.nightHush = true;
    const end = now + NIGHT_HUSH_MS;
    if (gentle(current) || current.public.phaseEndsAt == null || current.public.phaseEndsAt > end) current.public.phaseEndsAt = end;
    current.public.subcaption = '발소리가 멈췄습니다…';
  }
  if (current.public.phase === 'day') {
    current = stepBlackout(current, now);
    if (current.public.phase !== 'day') return current;
  }
  for (let i = 0; i < 8; i++) {
    if (!due(current, now)) return current;
    const next = advance(current, now, rng);
    if (next === current) return current;
    current = next;
  }
  return current;
}

export function skipPhase(state: GameState, now: number, rng: () => number): GameState {
  if(state.public.file)return fileAdvance(state,now,true);
  hydrateGameState(state);
  if (state.public.phase === 'lobby' || state.public.phase === 'ended') return state;
  if (state.public.phase === 'reveal') return fastReveal(state, now, rng);
  if (state.public.phase === 'roulette') return fastRoulette(state, now, rng);
  const next = clone(state);
  next.public.phaseEndsAt = now;
  return advance(next, now, rng);
}

/** 호스트가 어떤 단계에서든 다음으로 넘길 때 쓴다. skipPhase와 같고, 호출부에서 예외를 삼킨다. */
export function forceAdvance(state: GameState, now: number, rng: () => number): GameState {
  return skipPhase(state, now, rng);
}

function advance(state: GameState, now: number, rng: () => number): GameState {
  if (state.public.phase === 'night') return advanceNight(clone(state), now, rng);
  if (state.public.phase === 'morning') return leaveMorning(clone(state), now);
  if (state.public.phase === 'day') return enterVote(clone(state), now);
  if (state.public.phase === 'vote') return lockVotes(clone(state), now, rng);
  if (state.public.phase === 'reveal') return advanceReveal(clone(state), now, rng);
  if (state.public.phase === 'roulette') return advanceRoulette(clone(state), now, rng);
  return state;
}

/**
 * 밤이 끝나면 아침 확인 단계 없이 바로 낮 토론으로 간다.
 * 밤사이 일어난 일은 폰마다 팝업으로 띄운다(morningText·개인 아침 카드).
 */
function advanceNight(state: GameState, now: number, rng: () => number): GameState {
  if (state.secret.revenge) {
    // 밤에 쓰러진 복수의 화신이 고르기를 마쳤다(또는 3초가 지났다).
    const line = closeRevenge(state);
    state.public.morningText = `${state.public.morningText} ${line}`.trim();
    state.public.outcome = state.public.morningText;
    state.secret.pendingWin = evaluateWinner(state);
    refreshRoster(state);
  } else {
    resolveNight(state, rng);
    if (openRevenge(state, now, 'night')) return state;
  }
  if (state.secret.pendingWin) return enterEnded(state, state.secret.pendingWin, now);
  settleNightOrder(state, rng);
  enterDay(state, now);
  state.public.caption = '낮이 되었습니다. 밤사이 일을 이야기하세요.';
  // 누가 사라졌는지 보여 주는 장면만큼 토론 시간을 더 준다.
  if (trialOn(state.public.config) && nightHadShot(state.public.morningText)) extendPhase(state, DAWN_CUT_MS);
  return state;
}

/** 눈을 뜨지 않은 유령들: 답을 모르니 추리왕을 계속 겨룰 수 있다. */
const readyOrUsedGhosts = (state: GameState): number[] => state.public.seats.flatMap((_, i) => (isGhost(state, i) && !state.secret.ghosts?.eye[i] ? [i] : []));

function livingSetOf(state: GameState): Set<number> {
  return new Set(living(state));
}

function resolveNight(state: GameState, rng: () => number) {
  const alive = livingSetOf(state);
  const mafiaSeats = livingMafia(state);
  const doctorSeats = living(state).filter((seat) => state.secret.roles[seat] === 'doctor');
  const policeSeats = living(state).filter((seat) => state.secret.roles[seat] === 'police');
  const chosen = resolveMafiaTarget(state.secret.picks, mafiaSeats, alive, rng);
  state.secret.resolvedTarget = chosen;
  const saved = doctorSavedTarget(state.secret.picks, doctorSeats, state.secret.doctorLast, chosen, alive);
  const found = policeInvestigations(state.secret.picks, policeSeats, state.secret.roles, alive, state.public.day, state.secret.godfather ?? null);
  // 탐정: 두 사람이 같은 편인지. 조사를 누른 순간 이미 적혔고, 누르지 않고 밤이 끝난 탐정은 여기서 적는다.
  for (const seat of living(state)) {
    if (state.secret.roles[seat] === 'detective') recordPairCheck(state, seat, alive);
  }
  for (const row of found) {
    const index = state.secret.investigations.findIndex((item) => item.seat === row.seat && item.day === row.day);
    if (index >= 0) state.secret.investigations[index] = row;
    else state.secret.investigations.push(row);
  }
  const guesses = citizenGuesses(state.secret.picks, state.secret.roles, alive, state.public.day, readyOrUsedGhosts(state));
  for (const row of guesses) {
    const index = state.secret.guessLog.findIndex((item) => item.seat === row.seat && item.day === row.day);
    if (index >= 0) state.secret.guessLog[index] = row;
    else state.secret.guessLog.push(row);
  }
  writeNightLogs(state, alive);
  for (const seat of doctorSeats) {
    const pick = state.secret.picks[seat];
    if (pick == null || state.secret.doctorLast[seat] === pick) continue;
    state.secret.doctorLast[seat] = pick;
  }
  if (chosen != null && !saved) {
    // 밤에 희생된 사람의 직업도 밝히지 않는다(게임이 끝나면 결과 화면에서 공개).
    markDead(state, chosen, true);
    state.public.morningText = `${seatName(state, chosen)} 님이 밤사이 사라졌습니다.`;
    highlight(state, { day: state.public.day, kind: 'death', seat: chosen, text: `${seatName(state, chosen)} 님이 밤사이 마피아에게 추방당해 사라졌습니다.` });
    const grief = griefOf(state, chosen);
    if (grief != null) state.public.morningText += ` 그리고 ${seatName(state, grief)} 님도 슬픔을 견디지 못하고 떠났습니다.`;
  } else if (chosen != null && saved) {
    state.public.morningText = SAVED_MORNING_TEXT;
    highlight(state, { day: state.public.day, kind: 'saved', seat: chosen, text: `마피아가 ${seatName(state, chosen)} 님을 노렸지만 의사가 살렸습니다.` });
  } else {
    state.public.morningText = '아무도 사라지지 않았습니다.';
  }
  state.secret.doctorSaved = chosen != null && saved ? chosen : null;
  state.public.outcome = state.public.morningText;
  state.secret.pendingWin = evaluateWinner(state);
  refreshRoster(state);
}

/** 탐정 조사 한 건을 적는다: 고른 두 사람이 같은 편인지. 대부도 진짜 편으로 나온다. 같은 밤에 다시 부르면 덮어쓴다. */
function recordPairCheck(state: GameState, seat: number, alive: ReadonlySet<number>) {
  const a = state.secret.picks[seat];
  const b = state.secret.pick2?.[seat];
  if (a == null || b == null || a === b || !alive.has(a) || !alive.has(b) || a === seat || b === seat) return;
  const checks = (state.secret.pairChecks ??= []);
  const row = { seat, a, b, same: sameTeam(state.secret.roles, a, b), day: state.public.day };
  const index = checks.findIndex((item) => item.seat === seat && item.day === row.day);
  if (index >= 0) checks[index] = row;
  else checks.push(row);
  upsertLog(state, { day: state.public.day, actor: seat, role: 'detective', action: '대조', target: a, note: `${seatName(state, b)} 님과 ${row.same ? '같은 편' : '다른 편'}` });
}

function writeNightLogs(state: GameState, alive: ReadonlySet<number>) {
  for (const seat of alive) {
    const role = state.secret.roles[seat];
    const target = state.secret.picks[seat];
    if (!role || target == null || !alive.has(target)) continue;
    if (role === 'mafia') {
      if (target === seat) continue;
      upsertLog(state, { day: state.public.day, actor: seat, role, action: '지목', target, note: '' });
    } else if (role === 'doctor') {
      const ignored = state.secret.doctorLast[seat] === target;
      upsertLog(state, {
        day: state.public.day,
        actor: seat,
        role,
        action: '보호',
        target,
        note: ignored ? '연속 보호' : '',
      });
    } else if (role === 'police') {
      if (target === seat) continue;
      const mafia = state.secret.roles[target] === 'mafia';
      const fooled = mafia && state.secret.godfather === target;
      upsertLog(state, {
        day: state.public.day,
        actor: seat,
        role,
        action: '조사',
        target,
        note: fooled ? '마피아 아님(대부에게 속음)' : mafia ? '마피아' : '마피아 아님',
      });
    } else if (role === 'detective') {
      continue;
    } else {
      upsertLog(state, { day: state.public.day, actor: seat, role, action: '의심', target, note: '' });
    }
  }
}

/** 예전 저장본이 아침 단계에 멈춰 있으면 바로 낮으로 넘긴다. */
function leaveMorning(state: GameState, now: number): GameState {
  if (state.secret.pendingWin) return enterEnded(state, state.secret.pendingWin, now);
  return enterDay(state, now);
}

export function enterDay(state: GameState, now: number): GameState {
  state.public.phase = 'day';
  state.public.nightStep = null;
  state.public.caption = '낮이 되었습니다. 서로 이야기하세요.';
  state.public.subcaption = DAY_SUBCAPTION;
  state.public.revenge = null;
  state.public.runoff = null;
  state.public.event = pickEvent(state);
  state.public.lastStand = !gentle(state) && isLastStand(state);
  const event = state.public.event;
  if (event && event.kind !== 'calm') state.public.subcaption = `${event.name} — ${event.text}`;
  if (state.public.lastStand) state.public.subcaption = `마지막 밤이 다가옵니다! 이번 투표를 틀리면 마피아가 이길 수 있어요. 투표 시간은 절반입니다.${event && event.kind !== 'calm' ? ` (${event.name})` : ''}`;
  const dayScale = event?.kind === 'storm' ? STORM_DAY_SCALE : event?.kind === 'feast' ? FEAST_DAY_SCALE : 1;
  // 사람이 줄면 할 말도 줄어든다. 재판에 쓰는 시간을 여기서 돌려받고, 끝으로 갈수록 판이 빨라진다.
  const crowd = trialOn(state.public.config) ? Math.max(DAY_LATE_SCALE, living(state).length / Math.max(1, state.public.joined)) : 1;
  state.public.phaseDurationMs = Math.round(state.public.config.daySeconds * 1000 * dayScale * crowd);
  state.public.blackout = null;
  state.public.blackoutOver = false;
  state.secret.blackout = event?.kind === 'blackout' ? scheduleBlackout(state, now, state.public.phaseDurationMs) : null;
  state.public.phaseEndsAt = now + state.public.phaseDurationMs;
  if (state.public.config.slips && state.secret.slips) {
    deliverDay(state.secret.slips, state.public.day, new Set(living(state)));
    paintSlipProgress(state);
  }
  state.public.voteCounts = null;
  state.public.revealShown = 0;
  state.public.revealTotal = 0;
  state.secret.beatAt = null;
  clearSuspects(state);
  clearNextReady(state);
  refreshRoster(state);
  beginHearing(state);
  beginAlibi(state);
  return state;
}

/** 폭풍: 토론 시간이 줄어든다. 만찬: 조금 길어지는 대신 모두 한 번은 말해야 한다. */
export const STORM_DAY_SCALE = 0.6;
export const FEAST_DAY_SCALE = 1.3;
/** 만찬에서 한마디도 안 한 사람의 신뢰도 감점. */
export const FEAST_SILENT_PENALTY = 10;

export const MANSION_EVENTS: Record<MansionEvent['kind'], MansionEvent> = {
  calm: { kind: 'calm', name: '고요한 낮', text: '오늘은 별일 없이 조용합니다.' },
  blackout: { kind: 'blackout', name: '정전', text: '오늘 낮, 언제 저택의 불이 꺼질지 모릅니다… 어둠 속에서 몸을 지키세요.' },
  storm: { kind: 'storm', name: '폭풍', text: '폭풍이 몰아칩니다! 오늘은 토론 시간이 짧습니다.' },
  feast: { kind: 'feast', name: '만찬', text: '만찬이 열렸습니다! 모두 한 번은 말해야 합니다. 한마디도 안 하면 신뢰도가 깎입니다.' },
};

/** 둘째 날부터 낮마다 저택 이벤트 하나. 판마다 다른 값(flavor)과 날짜로 고른다. */
function pickEvent(state: GameState): MansionEvent | null {
  const day = state.public.day;
  if (day < 2 || state.public.config.soloLevel === 'easy' || !eventsOn(state.public.config)) return null;
  // 첫 이벤트(둘째 날)는 반드시 정전. 그 뒤로는 아래 확률대로.
  if (day === 2) return { ...MANSION_EVENTS.blackout };
  const seed = ((state.secret.flavor ?? 0) + day * 2654435761) >>> 0;
  const roll = ((seed ^ (seed >>> 13)) * 1103515245 + 12345) >>> 0;
  const r = (roll % 1000) / 1000;
  // 정전이 가장 자주(55%) 온다. 나머지는 고요 20%·폭풍 13%·만찬 12%.
  const kind: MansionEvent['kind'] = r < 0.55 ? 'blackout' : r < 0.75 ? 'calm' : r < 0.88 ? 'storm' : 'feast';
  return { ...MANSION_EVENTS[kind] };
}

/** 마지막 밤 카운트다운: 시민이 한 명만 더 줄면 마피아가 수에서 따라잡는다. */
export function isLastStand(state: GameState): boolean {
  const mafia = livingMafia(state).length;
  const others = living(state).length - mafia;
  return mafia > 0 && mafia < others && mafia >= others - 1;
}

/** 만찬: 낮 동안 한마디도 안 한 사람(사람 참가자)은 신뢰도가 깎인다. */
function feastCheck(state: GameState) {
  const key = `day:${state.public.day}`;
  const spoke = new Set((state.public.botTalk ?? []).filter((line) => line.key === key).map((line) => line.seat));
  const trust = [...(state.public.trust ?? Array(SEAT_COUNT).fill(TRUST_START))];
  let changed = false;
  for (const seat of living(state)) {
    if (spoke.has(seat) || (state.seatTokens[seat] ?? '').startsWith('ai:')) continue;
    trust[seat] = Math.max(0, (trust[seat] ?? TRUST_START) - FEAST_SILENT_PENALTY);
    changed = true;
  }
  if (changed) state.public.trust = trust;
}

/** 정전: 암전 길이(3~10초), 불이 들어온 뒤 창이 남는 시간, 숨었을 때 빗나갈 확률. */
export const BLACKOUT_MIN_MS = 3000;
export const BLACKOUT_MAX_MS = 10000;
export const BLACKOUT_TAIL_MS = 2000;
/** 불이 들어온 직후 이만큼은 어둠 속에서 누른 손이 늦게 닿은 것으로 보고 총을 띄우지 않는다. */
export const BLACKOUT_LATE_GRACE_MS = 500;
export const HIDE_MISS_CHANCE = 0.25;
/** 시민(과 혼자 남은 마피아)이 어둠 속에서 고르는 몸짓. */
export const HIDE_OPTIONS = ['가만히 있기', '탁자 밑으로 숨기', '고개 숙이기', '의자 뒤로 숨기'] as const;
/** 혼자 하기의 숨을 곳. 소리가 나는 쪽만 피하면 산다: 운이 아니라 들은 것으로 살아남는다. */
export const SOLO_HIDES = ['커튼 뒤', '탁자 밑', '의자 뒤', '벽난로 옆'] as const;
/** 읽고 고를 틈이 있게 혼자 하기의 어둠은 이만큼은 이어진다. */
export const SOLO_DARK_MS = 6500;

/** 같은 판·같은 순간이면 같은 값이 나오는 0~1 난수(호스트가 바뀌어도 결과가 같게). */
function mixRand(...parts: number[]): number {
  let h = 2166136261 >>> 0;
  for (const part of parts) {
    h ^= Math.floor(part) >>> 0;
    h = Math.imul(h, 16777619) >>> 0;
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
  return (h >>> 0) / 4294967296;
}

/** 정전 일정: 토론 시간의 20~60% 사이 어느 순간, 3~10초 동안. */
function scheduleBlackout(state: GameState, now: number, dayMs: number) {
  const salt = (state.secret.flavor ?? 0) + state.public.day * 7919;
  const at = now + Math.round(dayMs * (0.2 + 0.4 * mixRand(salt, 1)));
  const darkMs = Math.round(BLACKOUT_MIN_MS + (BLACKOUT_MAX_MS - BLACKOUT_MIN_MS) * mixRand(salt, 2));
  return { at, darkMs };
}

/** 정전 진행: 때가 되면 불을 끄고, 암전이 끝나면 불을 켜고, 2초 뒤 창을 닫는다. 정전 뒤 복수 3초도 여기서 마친다. */
function stepBlackout(state: GameState, now: number): GameState {
  const revenge = state.secret.revenge;
  if (revenge?.from === 'blackout') {
    if (revenge.target == null && now < (revenge.wakeAt ?? 0)) return state;
    const next = clone(state);
    const line = closeRevenge(next);
    next.public.subcaption = `${next.public.outcome} ${line}`.trim();
    next.public.outcome = next.public.subcaption;
    next.public.lastStand = isLastStand(next);
    const win = evaluateWinner(next);
    return win ? enterEnded(next, win, now) : next;
  }
  const b = state.secret.blackout;
  if (!b) return state;
  if (!b.started) {
    if (now < b.at) return state;
    const next = clone(state);
    const nb = next.secret.blackout!;
    nb.started = true;
    nb.armed = livingMafia(next).length >= 2;
    nb.picks = Array(SEAT_COUNT).fill(null);
    nb.hides = Array(SEAT_COUNT).fill(null);
    nb.shot = null;
    if (next.secret.mystery) {
      const danger = levels[next.secret.mystery.plan.level ?? 'normal'].noise;
      const first = Math.floor(mixRand(next.secret.flavor ?? 0, next.public.day, 41) * SOLO_HIDES.length);
      nb.noise = Array.from({ length: danger }, (_, i) => (first + i * 2 + (i ? Math.floor(mixRand(next.secret.flavor ?? 0, next.public.day, 43) * 2) : 0)) % SOLO_HIDES.length);
      nb.darkMs = Math.max(nb.darkMs, SOLO_DARK_MS);
    }
    const lightAt = now + nb.darkMs;
    next.public.blackout = { state: 'dark', lightAt, closeAt: lightAt + BLACKOUT_TAIL_MS, shotAt: null };
    next.public.caption = '정전!';
    next.public.subcaption = '전구가 깨지며 저택이 어둠에 잠겼습니다…';
    return next;
  }
  const pb = state.public.blackout;
  if (!pb) return state;
  if (pb.state === 'dark' && now >= pb.lightAt) {
    const next = clone(state);
    return lightsOn(next, now) ?? next;
  }
  if (pb.state === 'light' && now >= pb.closeAt) {
    const next = clone(state);
    next.public.blackout = null;
    next.public.blackoutOver = true;
    return next;
  }
  return state;
}

/** 불이 들어온다. 총에 맞았으면 쓰러진 채 발견된다. 게임이 끝나면 끝난 상태를 돌려준다. */
function lightsOn(state: GameState, now: number): GameState | null {
  const b = state.secret.blackout;
  const pb = state.public.blackout;
  if (!b || !pb || b.resolved) return null;
  b.resolved = true;
  pb.state = 'light';
  pb.closeAt = now + BLACKOUT_TAIL_MS;
  state.public.caption = '불이 다시 들어왔습니다.';
  const shot = b.shot;
  // 혼자 하기: 총성이 먼저 울렸어도, 불이 켜질 때까지 고른 자리로 살았는지 정한다.
  if (shot && shot.target === 0 && b.noise) shot.hit = b.hides?.[0] == null || b.noise.includes(b.hides[0]!);
  if (!shot) {
    state.public.subcaption = '깜빡이던 불이 돌아왔습니다. 다행히 모두 무사합니다… 정말 그럴까요?';
    state.public.outcome = state.public.subcaption;
    return null;
  }
  const name = seatName(state, shot.target);
  if (!shot.hit || !isLiving(state, shot.target)) {
    state.public.subcaption = `어둠 속에서 총성이 울렸지만, ${name} 님은 간신히 몸을 피했습니다!`;
    state.public.outcome = state.public.subcaption;
    highlight(state, { day: state.public.day, kind: 'dodge', seat: shot.target, text: state.public.subcaption });
    return null;
  }
  markDead(state, shot.target, state.secret.roles[shot.target] !== 'mafia');
  highlight(state, { day: state.public.day, kind: 'blackout', seat: shot.target, text: `불이 다시 켜지자 ${name} 님의 자리가 비어 있었습니다.` });
  const grief = griefOf(state, shot.target);
  state.public.subcaption = `불이 들어오자 ${name} 님의 자리가 비어 있습니다.`;
  if (grief != null) state.public.subcaption += ` ${seatName(state, grief)} 님도 슬픔을 견디지 못하고 떠났습니다.`;
  state.public.outcome = state.public.subcaption;
  refreshRoster(state);
  if (openRevenge(state, now, 'blackout')) return null;
  state.public.lastStand = !gentle(state) && isLastStand(state);
  const win = evaluateWinner(state);
  return win ? enterEnded(state, win, now) : null;
}

/** 정전 도중 낮이 끝나면: 아직 어두우면 불을 켜고, 복수는 그 자리에서 마친다. 게임이 끝나면 끝난 상태. */
function finishBlackout(state: GameState, now: number): GameState | null {
  if (state.public.blackout?.state === 'dark') {
    const over = lightsOn(state, now);
    if (over) return over;
  }
  if (state.secret.revenge?.from === 'blackout') {
    const line = closeRevenge(state);
    state.public.outcome = `${state.public.outcome} ${line}`.trim();
    const win = evaluateWinner(state);
    if (win) return enterEnded(state, win, now);
  }
  state.public.blackout = null;
  if (state.secret.blackout) {
    state.secret.blackout.resolved = true;
    state.public.blackoutOver = true;
  }
  return null;
}

/**
 * 정전 중 동작. 어둠 속: 마피아(2명 이상)는 조준, 나머지는 몸짓(0~3)을 고른다.
 * 살아 있는 마피아가 모두 같은 사람을 겨누는 순간 총성이 울린다(한 발뿐).
 * 불이 들어온 뒤 2초 안에 마피아가 사람을 누르면 그 마피아 초상화에 총이 뜬다.
 */
function applyBlackout(state: GameState, seat: number, target: number, now: number, dark = false): ActionResult {
  const b = state.secret.blackout;
  const pb = state.public.blackout;
  if (!b || !pb || !isLiving(state, seat) || !Number.isInteger(target)) return { state, error: '지금은 고를 수 없어요.' };
  const aims = b.armed === true && state.secret.roles[seat] === 'mafia';
  const next = clone(state);
  const nb = next.secret.blackout!;
  if (pb.state === 'light') {
    // 불이 들어온 '뒤에' 눌러야 들킨다. 어둠 속에서 누른 손이 막 닿은 것은 봐준다.
    if (now < pb.lightAt + BLACKOUT_LATE_GRACE_MS) return { state };
    // 폰 화면이 아직 어두울 때 누른 손이면(통신이 늦어 불이 켜진 뒤 닿았어도) 총을 숨겨 준다.
    if (dark) return { state };
    if (aims && target !== seat && target >= 0 && target < SEAT_COUNT && next.public.seats[target]?.joined) {
      const guns = next.public.guns ?? [];
      if (!guns.includes(seat)) next.public.guns = [...guns, seat];
    }
    return { state: next };
  }
  if (!aims) {
    if (target < 0 || target >= HIDE_OPTIONS.length) return { state, error: '몸짓을 고르세요.' };
    (nb.hides ??= Array(SEAT_COUNT).fill(null))[seat] = target;
    return { state: next };
  }
  if (nb.shot) return { state, error: '이미 총성이 울렸어요.' };
  if (target === seat || !isLiving(state, target) || state.secret.roles[target] === 'mafia') return { state, error: '그 사람은 겨눌 수 없어요.' };
  const picks = (nb.picks ??= Array(SEAT_COUNT).fill(null));
  picks[seat] = target;
  const mafia = livingMafia(next);
  if (mafia.length >= 2 && mafia.every((m) => picks[m] === target)) {
    const hid = (nb.hides ?? [])[target] != null;
    const hit = !hid || mixRand(next.secret.flavor ?? 0, now, target, 77) >= HIDE_MISS_CHANCE;
    nb.shot = { target, hit };
    next.public.blackout = { ...pb, shotAt: now };
  }
  return { state: next };
}

function enterVote(state: GameState, now: number): GameState {
  if (state.public.phase === 'day') {
    // 정전 도중에 넘어가면 그 자리에서 불을 켜고(총 결과 반영) 정전을 마친다.
    const over = finishBlackout(state, now);
    if (over) return over;
  }
  if (state.public.phase === 'day' && state.public.event?.kind === 'feast') feastCheck(state);
  if (state.secret.slips) {
    openHalves(state.secret.slips);
    paintSlipProgress(state);
  }
  state.public.phase = 'vote';
  // 아침 결과 문구가 표 공개 화면까지 남지 않게 한다.
  state.public.outcome = '';
  state.public.caption = state.public.lastStand ? '마지막 투표! 시간이 절반뿐입니다.' : '지목할 사람을 모두 함께 고르세요.';
  const alive = living(state).length;
  state.public.subcaption = trialOn(state.public.config)
    ? '가장 많이 받은 한 사람이 불빛 아래 서서 최후의 변론을 합니다. 누가 누구에게 표를 줬는지는 비밀입니다.'
    : `살아 있는 ${alive}명 중 ${majorityNeed(alive)}표(50%) 이상 받은 사람이 끌려 나갑니다. 누가 누구에게 표를 줬는지는 비밀입니다.`;
  state.public.phaseDurationMs = Math.round(state.public.config.voteSeconds * 1000 * (state.public.lastStand ? 0.5 : 1));
  state.public.phaseEndsAt = now + state.public.phaseDurationMs;
  state.secret.voteDeadline = state.public.phaseEndsAt;
  state.secret.votes = Array(SEAT_COUNT).fill(null);
  state.public.voteCounts = [];
  state.public.voteCast = 0;
  state.secret.beatAt = null;
  clearNextReady(state);
  return state;
}

function lockVotes(state: GameState, now: number, rng: () => number): GameState {
  if (state.public.trial) return lockJudge(state, now, rng);
  const votes = padList<VoteBallot | null>(state.secret.votes, SEAT_COUNT, null);
  state.secret.votes = votes;
  // 죽은 자리·빈 자리·접속이 끊긴 생존자는 표를 안 던져도 마감한다. 기권은 숫자에 넣지 않는다.
  const ballots = votes
    .filter((vote): vote is VoteBallot => vote != null && vote.target >= 0)
    .map((vote) => vote.target);
  state.secret.ballots = shuffle(ballots, rng);
  state.secret.revealShown = 0;
  state.secret.revealHold = false;
  state.secret.revealDone = false;
  state.public.phase = 'reveal';
  state.public.phaseEndsAt = null;
  state.public.revealTotal = state.secret.ballots.length;
  state.public.revealShown = 0;
  state.public.voteCounts = [];
  state.public.caption = state.secret.ballots.length ? '표가 하나씩 드러납니다…' : '던져진 표가 없습니다.';
  state.public.subcaption = '숫자만 보입니다.';
  if (state.secret.ballots.length === 0) return finishDay(state, now, rng);
  state.secret.beatAt = now + revealMs(state);
  return state;
}

function advanceReveal(state: GameState, now: number, rng: () => number): GameState {
  if (state.secret.revenge) {
    const line = closeRevenge(state);
    state.public.subcaption = `${state.public.outcome} ${line}`.trim();
    state.public.outcome = state.public.subcaption;
    return afterDay(state, now, rng);
  }
  if (state.secret.defense && state.secret.defense.saved === null) state.secret.defense.saved = false;
  if (state.public.trial) return stepTrial(state, now, rng);
  if (state.secret.revealDone) return finishDay(state, now, rng);
  const total = state.secret.ballots.length;
  if (state.secret.revealHold) {
    state.secret.revealHold = false;
    return showOneBallot(state, now);
  }
  if (state.secret.revealShown === total - 1 && total >= 1) {
    state.secret.revealHold = true;
    state.secret.beatAt = now + (trialOn(state.public.config) ? PICK_HOLD_MS : REVEAL_HOLD_MS);
    state.public.caption = '마지막 표 앞에서 저택이 숨을 죽입니다…';
    return state;
  }
  return showOneBallot(state, now);
}

function showOneBallot(state: GameState, now: number): GameState {
  state.secret.revealShown += 1;
  state.public.revealShown = state.secret.revealShown;
  state.public.voteCounts = countsFrom(state.secret.ballots.slice(0, state.secret.revealShown));
  if (state.secret.revealShown >= state.secret.ballots.length) {
    state.secret.revealDone = true;
    state.secret.beatAt = now + REVEAL_MS;
    state.public.caption = '모든 표가 드러났습니다.';
    return state;
  }
  state.secret.beatAt = now + revealMs(state);
  state.public.caption = '표가 하나씩 드러납니다…';
  return state;
}

function countsFrom(targets: number[]): VoteCount[] {
  const map = new Map<number, number>();
  for (const target of targets) map.set(target, (map.get(target) ?? 0) + 1);
  return [...map.entries()]
    .map(([seat, count]) => ({ seat, count }))
    .sort((a, b) => b.count - a.count || a.seat - b.seat);
}

function fastReveal(state: GameState, now: number, rng: () => number): GameState {
  if (state.secret.revenge) return advanceReveal(clone(state), now, rng);
  const next = clone(state);
  if (next.public.trial) {
    // 넘어가기: 변론은 바로 끝내고, 개표는 한꺼번에 연다.
    if (next.public.trial.step === 'count' && next.secret.trial) {
      const { ballots, ghosts = 0 } = next.secret.trial;
      next.secret.trial.shown = ballots.length;
      next.public.revealShown = ballots.length;
      next.public.trial = { ...next.public.trial, ...openedOf(ballots, ballots.length, ghosts) };
    }
    return advanceReveal(next, now, rng);
  }
  next.public.voteCounts = countsFrom(next.secret.ballots);
  next.public.revealShown = next.secret.ballots.length;
  next.public.revealTotal = next.secret.ballots.length;
  next.secret.revealShown = next.secret.ballots.length;
  next.secret.revealDone = true;
  next.secret.revealHold = false;
  next.secret.beatAt = null;
  return finishDay(next, now, rng);
}

/**
 * 게임 중에 나가기: 그 사람은 방에서 완전히 빠진다(자리·표·물음표·밤 선택 모두 지운다).
 * 정체는 공개하지 않는다. 빠진 뒤 승패가 갈리면 바로 끝내고, 나간 사람이 걸린 지령은 새로 만든다.
 */
export function leaveGame(state: GameState, seat: number, now: number, rng: () => number): GameState {
  if (state.public.phase === 'lobby') return releaseSeat(state, seat);
  const row = state.public.seats[seat];
  if (!row?.joined) return state;
  const next = clone(state);
  const name = seatName(next, seat);
  const gone = next.public.seats[seat];
  gone.joined = false;
  gone.alive = false;
  gone.ready = false;
  gone.deadRole = null;
  next.seatTokens[seat] = null;
  next.secret.votes[seat] = null;
  if (next.secret.picks) next.secret.picks[seat] = null;
  if (next.secret.acks) next.secret.acks[seat] = null;
  if (Array.isArray(next.secret.suspects)) {
    next.secret.suspects[seat] = null;
    next.secret.suspects = next.secret.suspects.map((target) => (target === seat ? null : target));
  }
  if (next.public.nextReady) next.public.nextReady[seat] = false;
  next.public.leftNote = { name, at: now };
  refreshRoster(next);
  if(next.public.file)return fileLeave(next,now);
  if (next.public.phase !== 'ended') {
    const win = evaluateWinner(next);
    if (win) return enterEnded(next, win, now);
    refreshDirective(next, rng, next.public.phase === 'night');
    if (next.public.trial?.seat === seat) {
      // 불빛 아래 서 있던 사람이 나갔다. 재판을 접고 밤으로 간다.
      closeTrial(next);
      next.secret.defense = null;
      next.public.defense = null;
      next.secret.lastExiled = -1;
      next.public.subcaption = `${name} 님이 저택을 나가, 재판이 멈췄습니다.`;
      next.public.outcome = next.public.subcaption;
      return afterDay(next, now, rng);
    }
    if (next.public.trial && next.public.trial.step !== 'count' && next.public.trial.step !== 'verdict') next.public.trial.jury = juryOf(next, next.public.trial.seat).length;
  }
  return next;
}

/** 떠난 사람을 표시한다. 투표·밤 희생은 hide로 직업을 숨기고, 룰렛처럼 정체가 뻔한 경우만 공개한다. */
function markDead(state: GameState, seat: number, hide = false) {
  const row = state.public.seats[seat];
  if (!row) return;
  row.alive = false;
  if (hide) delete row.deadRole;
  else row.deadRole = state.secret.roles[seat] ?? null;
  releaseSlipRelic(state, seat);
}

/** 연인이 떠나면 남은 연인도 떠난다. 떠난 연인의 자리를 돌려준다(없으면 null). */
function griefOf(state: GameState, seat: number): number | null {
  const lovers = state.secret.lovers;
  if (!lovers || lovers.length !== 2 || !lovers.includes(seat)) return null;
  const other = lovers[0] === seat ? lovers[1] : lovers[0];
  if (!state.public.seats[other]?.alive) return null;
  markDead(state, other, true);
  highlight(state, { day: state.public.day, kind: 'grief', seat: other, text: `${seatName(state, other)} 님이 연인 ${seatName(state, seat)} 님을 잃고 슬픔을 견디지 못해 떠났습니다.` });
  return other;
}

/** 되감기 장면 하나를 남긴다. */
export function highlight(state: GameState, row: ReplayRow) {
  const list = (state.secret.highlights ??= []);
  list.push(row);
  if (list.length > 80) list.splice(0, list.length - 80);
}

/** "정체는 경찰이었습니다." 받침에 따라 이었/였을 고른다. */
export function identityLine(state: GameState, seat: number): string {
  const role = state.secret.roles[seat];
  if (!role) return '';
  const name = roleName(role);
  const code = (name.at(-1) ?? '').charCodeAt(0);
  const batchim = code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0;
  return `정체는 ${name}${batchim ? '이었' : '였'}습니다.`;
}

function finishDay(state: GameState, now: number, rng: () => number): GameState {
  // 지령은 투표로 누군가 떠나기 전에 판정한다. 낮에 살아 있던 마피아 전원을 기준으로 본다.
  judgeDirective(state);
  const judged = state.public.trial?.step === 'verdict' ? state.public.trial : null;
  // 누가 나를 찍었는지는 본인에게만 알린다(공개 보드에는 숫자만). 재판의 표는 끝까지 비밀이다.
  if (!judged) state.secret.lastBallots = {
    day: state.public.day,
    targets: Array.from({ length: SEAT_COUNT }, (_, seat) => state.secret.votes[seat]?.target ?? -2),
  };
  const counts = judged ? judged.counts : countsFrom(
    state.secret.votes.filter((vote): vote is VoteBallot => vote != null && vote.target >= 0).map((vote) => vote.target),
  );
  const m=state.secret.mystery;
  if(m && !m.ballots?.some(b=>b.day===state.public.day && b.runoff===!!state.public.runoff)) {
    // Keep only my own choice in the private notebook, once per ballot.
    if (state.secret.votes[0]) (m.myVotes??=[]).push({day:state.public.day,
      target:state.secret.votes[0].target,runoff:!!state.public.runoff});
    // A closed ballot is anonymous. Keep only the tally everyone just saw.
    (m.ballots??=[]).push({day:state.public.day,runoff:!!state.public.runoff,
      counts:state.public.seats.map((_,i)=>counts.find(c=>c.seat===i)?.count??0)});
  }
  const max = counts.reduce((best, row) => Math.max(best, row.count), 0);
  const leaders = counts.filter((row) => row.count === max && max > 0);
  const runoff = state.public.runoff ?? null;
  // 살아 있는 사람의 절반 이상(50%)이 한 사람을 찍어야 끌려 나간다. 기권·무투표는 반대로 친다.
  // 결선 투표에서는 가장 많이 받은 한 사람이 떠난다(다시 동률이면 아무도 안 떠난다).
  const voters = living(state).length;
  const need = majorityNeed(voters);
  const trial = trialOn(state.public.config);
  const passed = judged ? judged.result === 'out' : trial ? false : runoff ? leaders.length === 1 : leaders.length === 1 && max >= need;
  // 재판이 있는 판에서는 두 표씩 둘·셋이 비겨도 결선으로 간다. 불빛 아래 아무도 서지 않는 낮은 맥이 빠진다.
  const tie = leaders.length >= 2 && (max >= RUNOFF_MIN_VOTES || (trial && max >= STAND_MIN_VOTES && leaders.length <= 3));
  if (!judged && !runoff && !passed && tie) {
    return beginRunoff(state, now, leaders.map((row) => row.seat), max, counts);
  }
  if (trial && !judged && leaders.length === 1 && (runoff || max >= STAND_MIN_VOTES)) return beginPlea(state, now, leaders[0].seat, max, counts);
  // 판결 뒤에는 판결받은 사람이 맨 앞이다(결선을 거쳤으면 지목 표가 같을 수 있다).
  if (judged) leaders.splice(0, leaders.length, { seat: judged.seat, count: judged.votes });
  if (passed && defenseOpen(state, leaders[0].seat)) {
    // 최후의 변론: 변호사가 고민하는 동안 잠깐 멈춘다. 누가 변호사인지는 밝히지 않는다.
    const seat = leaders[0].seat;
    state.secret.defense = { target: seat, saved: null };
    state.public.defense = { target: seat, endsAt: now + DEFENSE_MS };
    state.public.voteCounts = counts;
    state.public.caption = '최후의 변론';
    state.public.subcaption = `${seatName(state, seat)} 님이 추방되려 합니다… 변호사가 최후의 변론을 고민합니다.`;
    state.secret.beatAt = now + DEFENSE_MS;
    return state;
  }
  state.public.runoff = null;
  if (judged && ghostTurned(judged)) highlight(state, { day: state.public.day, kind: 'ghost', seat: judged.seat, text: `유령의 표 ${judged.ghosts}장이 ${seatName(state, judged.seat)} 님의 재판을 뒤집었습니다.` });
  if (judged) closeTrial(state);
  const defended = state.secret.defense;
  state.secret.defense = null;
  state.public.defense = null;
  if (passed && defended?.target === leaders[0].seat && defended.saved === true) {
    const seat = leaders[0].seat;
    state.secret.lawyerUsed = true;
    state.secret.lastExiled = -1;
    state.public.subcaption =
      state.secret.roles[seat] === 'lawyer'
        ? `변호사의 자기 변론! ${seatName(state, seat)} 님이 스스로를 변호해 추방을 면했습니다.`
        : `변호사가 일어나 변호했습니다! ${seatName(state, seat)} 님이 추방을 면했습니다.`;
    highlight(state, { day: state.public.day, kind: 'defense', seat, text: state.public.subcaption });
  } else if (passed) {
    const seat = leaders[0].seat;
    const wasMafia = state.secret.roles[seat] === 'mafia';
    // 마피아를 잡으면 바로 알린다. 마피아가 아니면 직업은 숨긴다(게임이 끝나면 공개).
    markDead(state, seat, !wasMafia);
    state.secret.lastExiled = seat;
    if (!wasMafia) state.public.exiledTown = [...(state.public.exiledTown ?? []), seat];
    highlight(state, { day: state.public.day, kind: 'exile', seat, text: `${seatName(state, seat)} 님이 ${judged ? `재판에서 ${judged.out} 대 ${judged.stay}로` : runoff ? '결선 투표로' : '투표로'} 추방당해 사라졌습니다.` });
    const grief = griefOf(state, seat);
    const left = living(state).filter((s) => state.secret.roles[s] === 'mafia').length;
    state.public.subcaption = wasMafia
      ? `마피아 색출에 성공했습니다! ${seatName(state, seat)} 님은 마피아였습니다. 남은 마피아는 ${left}명입니다.`
      : `${seatName(state, seat)} 님이 추방당해 사라졌습니다. 마피아는 아니었습니다.`;
    if (grief != null) state.public.subcaption += ` ${seatName(state, grief)} 님도 슬픔을 견디지 못하고 떠났습니다.`;
  } else if (judged) {
    const seat = judged.seat;
    state.secret.lastExiled = -1;
    state.public.subcaption = `${seatName(state, seat)} 님은 살아남았습니다. 내보내자 ${judged.out}표, 살려 두자 ${judged.stay}표였습니다.${ghostTurned(judged) ? ' 유령의 표가 결과를 뒤집었습니다!' : judged.ghosts ? ` 유령의 표가 ${judged.ghosts}장 섞여 있었습니다.` : ''}`;
    highlight(state, { day: state.public.day, kind: state.secret.roles[seat] === 'mafia' ? 'spared' : 'defense', seat, text: `재판 끝에 ${seatName(state, seat)} 님을 ${judged.stay} 대 ${judged.out}로 살려 두었습니다.` });
  } else if (trial && leaders.length === 1) {
    state.secret.lastExiled = -1;
    state.public.subcaption = `두 표 이상 받은 사람이 없어, 아무도 불빛 아래 서지 않았습니다.`;
  } else if (runoff) {
    state.secret.lastExiled = -1;
    state.public.subcaption = '결선에서도 표가 갈려, 아무도 떠나지 않았습니다.';
  } else if (leaders.length === 1) {
    state.secret.lastExiled = -1;
    state.public.subcaption = `${seatName(state, leaders[0].seat)} 님이 가장 많이(${max}표) 지목됐지만, 살아 있는 ${voters}명의 절반(${need}표)에 못 미쳐 아무도 떠나지 않았습니다.`;
  } else {
    state.secret.lastExiled = -1;
    state.public.subcaption = '표가 갈려, 아무도 떠나지 않았습니다.';
  }
  state.public.outcome = state.public.subcaption;
  state.public.voteCounts = counts;
  state.public.caption = '낮이 저물었습니다.';
  refreshRoster(state);
  if (openRevenge(state, now, 'day')) return state;
  const next = afterDay(state, now, rng);
  // 추방 장면이 도는 동안 밤 시간이 흘러가 버리지 않게 한다.
  if (judged?.result === 'out' && state.secret.lastExiled === judged.seat && next.public.phase === 'night') extendPhase(next, JUDGED_CUT_MS);
  return next;
}

function extendPhase(state: GameState, ms: number) {
  if (state.public.phaseEndsAt == null) return;
  state.public.phaseEndsAt += ms;
  state.public.phaseDurationMs += ms;
}

/** 재판에서 정할 수 있는 사람들(변론하는 사람은 뺀다). */
function juryOf(state: GameState, seat: number): number[] {
  return living(state).filter((i) => i !== seat);
}

function closeTrial(state: GameState) {
  state.public.trial = null;
  state.secret.trial = null;
  state.public.runoff = null;
  state.public.phaseEndsAt = null;
}

/** 가장 많이 지목받은 사람이 불빛 아래 선다. 이 동안에는 그 사람만 말한다. */
function beginPlea(state: GameState, now: number, seat: number, votes: number, counts: VoteCount[]): GameState {
  const bot = (state.seatTokens[seat] ?? '').startsWith('ai:');
  const ms = bot ? PLEA_BOT_MS : PLEA_MS;
  state.public.phase = 'reveal';
  state.public.phaseEndsAt = null;
  state.public.runoff = null;
  state.public.trial = { seat, step: 'plea', endsAt: now + ms, ms, votes, counts, jury: juryOf(state, seat).length, out: 0, stay: 0 };
  state.secret.trial = null;
  state.public.voteCounts = counts;
  state.public.caption = '최후의 변론';
  state.public.subcaption = `${seatName(state, seat)} 님이 불빛 아래 섰습니다. 모두 조용히, 마지막 말을 들어 주세요.`;
  state.public.outcome = '';
  state.secret.beatAt = now + ms;
  return state;
}

/** 변론하던 사람이 "할 말 다 했어요"를 눌렀다. */
function endPlea(state: GameState, seat: number, now: number): ActionResult {
  if (state.public.trial?.seat !== seat) return { state, error: '지금은 변론을 듣는 시간이에요.' };
  const next = clone(state);
  next.secret.beatAt = now;
  return { state: next };
}

/** 살릴까, 내보낼까. 투표 칸을 그대로 쓴다: 그 사람을 고르면 내보내기, 기권은 살리기. */
function beginJudge(state: GameState, now: number): GameState {
  const trial = state.public.trial!;
  state.public.phase = 'vote';
  state.public.phaseDurationMs = JUDGE_MS;
  state.public.phaseEndsAt = now + JUDGE_MS;
  state.secret.beatAt = null;
  state.secret.voteDeadline = state.public.phaseEndsAt;
  state.secret.votes = Array(SEAT_COUNT).fill(null);
  state.public.voteCast = 0;
  // 재판을 모르는 옛 화면에서도 '후보가 한 명인 결선'으로 보여 누를 수 있게 한다.
  state.public.runoff = { cands: [trial.seat], votes: trial.votes };
  state.public.trial = { ...trial, step: 'judge', endsAt: state.public.phaseEndsAt, ms: JUDGE_MS, jury: juryOf(state, trial.seat).length };
  state.public.caption = '살릴까요, 내보낼까요?';
  state.public.subcaption = '절반을 넘겨야 떠납니다. 정하지 않으면 살리는 표가 됩니다.';
  return state;
}

function lockJudge(state: GameState, now: number, rng: () => number): GameState {
  const trial = state.public.trial!;
  const jury = juryOf(state, trial.seat);
  const out = jury.filter((i) => state.secret.votes[i]?.target === trial.seat).length;
  // 유령의 표는 누가 던졌는지 모르게 섞어, 산 사람의 표를 다 연 뒤에 연다. 던진 사람의 한 표는 여기서 사라진다.
  const ghosts = readyGhosts(state).filter((i) => state.secret.votes[i] != null);
  const ghostOut = ghosts.filter((i) => state.secret.votes[i]?.target === trial.seat).length;
  for (const i of ghosts) ghostsOf(state).used[i] = true;
  const total = jury.length + ghosts.length;
  state.secret.trial = { ballots: [...orderBallots(out, jury.length - out, rng), ...shuffle([...Array(ghostOut).fill(true), ...Array(ghosts.length - ghostOut).fill(false)] as boolean[], rng)], shown: 0, ghosts: ghosts.length };
  state.public.phase = 'reveal';
  state.public.phaseEndsAt = null;
  state.public.runoff = null;
  state.public.revealTotal = total;
  state.public.revealShown = 0;
  state.public.trial = { ...trial, step: 'count', endsAt: null, jury: total, out: 0, stay: 0, ghosts: ghosts.length, gOut: 0, gStay: 0 };
  state.public.caption = '마음을 하나씩 엽니다…';
  state.public.subcaption = `${ghosts.length ? `유령의 표가 ${ghosts.length}장 섞여 있습니다. ` : ''}${outNeed(total)}표가 모이면 떠납니다.`;
  state.secret.beatAt = now + 1_100;
  return state;
}

/** 재판의 한 박자: 변론이 끝나면 표를 받고, 표를 하나씩 열고, 다 열면 잠깐 멈췄다가 판결한다. */
function stepTrial(state: GameState, now: number, rng: () => number): GameState {
  const trial = state.public.trial!;
  if (trial.step === 'plea') return beginJudge(state, now);
  const box = state.secret.trial;
  if (trial.step === 'count' && box && box.shown < box.ballots.length) {
    box.shown += 1;
    state.public.trial = { ...trial, ...openedOf(box.ballots, box.shown, box.ghosts ?? 0) };
    state.public.revealShown = box.shown;
    const left = box.ballots.length - box.shown;
    // 산 사람의 표가 끝나고 유령의 표가 나타나기 전에 한 번 멈춘다.
    const beforeGhost = left > 0 && left === (box.ghosts ?? 0);
    if (beforeGhost) state.public.caption = '그리고… 유령의 표가 나타납니다.';
    const { out, stay, jury } = state.public.trial;
    // 산 사람의 표로 이미 갈렸으면 유령의 표는 뜸 들이지 않고 연다.
    const settled = out >= outNeed(jury) || stay >= jury - outNeed(jury) + 1;
    const pale = left > 0 && left <= (box.ghosts ?? 0);
    state.secret.beatAt = now + (left === 0 ? 900 : pale ? (settled ? 420 : beforeGhost ? GHOST_BEAT_MS : 1_100) : countBeat(box.ballots, box.shown));
    return state;
  }
  if (trial.step !== 'verdict') {
    const result = trial.out >= outNeed(trial.jury) ? 'out' : 'stay';
    state.public.trial = { ...trial, step: 'verdict', result };
    state.public.caption = result === 'out' ? '내보내기로 했습니다.' : '살려 두기로 했습니다.';
    state.public.subcaption = result === 'out' ? `${seatName(state, trial.seat)} 님은…` : '';
    state.secret.beatAt = now + VERDICT_MS;
    return state;
  }
  return finishDay(state, now, rng);
}

/** 낮 투표의 뒷정리: 승패를 보고, 룰렛이나 다음 밤으로 간다. */
function afterDay(state: GameState, now: number, rng: () => number): GameState {
  const win = evaluateWinner(state);
  if (win) return enterEnded(state, win, now);
  if (shouldRoulette(state)) return beginRoulette(state, now, rng);
  return openNextNight(state, now, rng);
}

/** 1등이 이만큼 이상의 표로 동률이면 결선 투표를 한다. */
export const RUNOFF_MIN_VOTES = 3;

function beginRunoff(state: GameState, now: number, cands: number[], max: number, _counts: VoteCount[]): GameState {
  const names = cands.map((seat) => `${seatName(state, seat)} 님`).join(', ');
  enterVote(state, now);
  state.public.runoff = { cands, votes: max };
  const ms = Math.max(15000, Math.round(state.public.phaseDurationMs * 0.6));
  state.public.phaseDurationMs = ms;
  state.public.phaseEndsAt = now + ms;
  state.secret.voteDeadline = state.public.phaseEndsAt;
  state.public.caption = '결선 투표!';
  state.public.subcaption = `${names}이 ${max}표씩 동률입니다. 이 중에서 한 명을 다시 고르세요. 가장 많이 받은 사람이 ${trialOn(state.public.config) ? '불빛 아래 섭니다' : '떠납니다'}.`;
  state.public.outcome = state.public.subcaption;
  highlight(state, { day: state.public.day, kind: 'runoff', seat: cands[0], text: `${names}이 ${max}표씩 동률이 되어 결선 투표가 열렸습니다.` });
  return state;
}

/** 복수의 화신이 방금 쓰러졌으면 3초를 연다. 열었으면 true. */
function openRevenge(state: GameState, now: number, from: 'night' | 'day' | 'blackout'): boolean {
  if (state.secret.revengeUsed || state.secret.revenge) return false;
  const seat = state.secret.roles.findIndex((role, i) => role === 'avenger' && state.public.seats[i]?.joined && !state.public.seats[i]?.alive);
  if (seat < 0) return false;
  state.secret.revengeUsed = true;
  // 마피아가 이미 모두 사라졌으면 복수할 이유가 없다.
  if (livingMafia(state).length === 0 || living(state).length === 0) return false;
  state.secret.revenge = { seat, from, target: null };
  state.public.revenge = { seat, endsAt: now + REVENGE_MS };
  // 복수의 화신은 정체를 드러내며 쓰러진다.
  state.public.seats[seat].deadRole = 'avenger';
  state.public.caption = '복수의 화신!';
  state.public.subcaption = waitingForChild(state)?'마피아라고 생각하는 한 사람을 골라요.':`${seatName(state, seat)} 님은 복수의 화신이었습니다! 3초 안에 함께 데려갈 사람을 고릅니다…`;
  highlight(state, { day: state.public.day, kind: 'avenger', seat, text: `${seatName(state, seat)} 님이 쓰러지며 복수의 화신으로 깨어났습니다.` });
  const wake = now + REVENGE_MS + REVENGE_GRACE_MS;
  if (from === 'night') {
    state.public.nightHush = true;
    state.public.phaseEndsAt = wake;
  } else if (from === 'blackout') {
    state.secret.revenge.wakeAt = wake;
  } else {
    state.secret.beatAt = wake;
  }
  return true;
}

/** 복수의 화신의 선택. 투표·밤 동작 칸을 그대로 쓴다. */
function applyRevenge(state: GameState, seat: number, target: number, now: number): ActionResult {
  const revenge = state.secret.revenge;
  if (!revenge || revenge.seat !== seat || revenge.target != null) return { state, error: '지금은 고를 수 없습니다.' };
  if (!Number.isInteger(target) || target === seat || !isLiving(state, target)) return { state, error: '그 사람은 데려갈 수 없어요.' };
  const next = clone(state);
  next.secret.revenge = { ...revenge, target };
  if (revenge.from === 'night') next.public.phaseEndsAt = now;
  else if (revenge.from === 'blackout') next.secret.revenge.wakeAt = now;
  else next.secret.beatAt = now;
  return { state: next };
}

/** 복수를 마무리하고 안내 문장을 돌려준다. */
function closeRevenge(state: GameState): string {
  const revenge = state.secret.revenge;
  state.secret.revenge = null;
  if (!revenge) return '';
  const avenger = seatName(state, revenge.seat);
  const target = revenge.target;
  if (target == null || !isLiving(state, target)) {
    state.public.revenge = { seat: revenge.seat, endsAt: 0, victim: -1 };
    return `복수의 화신 ${avenger} 님은 아무도 데려가지 못했습니다.`;
  }
  const wasMafia = state.secret.roles[target] === 'mafia';
  markDead(state, target, !wasMafia);
  if (!wasMafia) state.public.exiledTown = [...(state.public.exiledTown ?? []), target];
  state.public.revenge = { seat: revenge.seat, endsAt: 0, victim: target };
  highlight(state, { day: state.public.day, kind: 'revenge', seat: target, text: `복수의 화신 ${avenger} 님이 ${seatName(state, target)} 님을 데려갔습니다.` });
  const grief = griefOf(state, target);
  const left = livingMafia(state).length;
  let line = wasMafia
    ? `복수 성공! 복수의 화신 ${avenger} 님이 마피아 ${seatName(state, target)} 님을 데려갔습니다. 남은 마피아는 ${left}명입니다.`
    : `복수의 화신 ${avenger} 님이 ${seatName(state, target)} 님을 데려갔습니다. 마피아는 아니었습니다.`;
  if (grief != null) line += ` ${seatName(state, grief)} 님도 슬픔을 견디지 못하고 떠났습니다.`;
  refreshRoster(state);
  return line;
}

/** 끌려 나가는 데 필요한 표: 살아 있는 사람의 절반 이상(올림). */
export function majorityNeed(voters: number): number {
  return Math.max(1, Math.ceil(voters / 2));
}

/** 이 사람을 변호사가 살릴 수 있는지: 살아 있는 변호사가 있고, 아직 안 썼고, 추방될 사람이 변호사 본인이 아님. */
function defenseOpen(state: GameState, seat: number): boolean {
  if (state.secret.lawyerUsed || state.secret.defense) return false;
  // 변호사 자신이 추방될 때도 한 번은 자기 변론을 할 수 있다.
  const lawyer = living(state).find((s) => state.secret.roles[s] === 'lawyer');
  return lawyer != null && isLiving(state, seat);
}

/** 변호사의 결정: 살리기(target = 추방될 자리) 또는 그냥 두기(-1). 투표 동작 칸을 그대로 쓴다. */
function applyDefense(state: GameState, seat: number, target: number, now: number): ActionResult {
  const defense = state.secret.defense;
  if (!defense || defense.saved !== null) return { state, error: '지금은 변론할 수 없습니다.' };
  if (state.secret.roles[seat] !== 'lawyer' || !isLiving(state, seat)) return { state, error: '지금은 변론할 수 없습니다.' };
  const next = clone(state);
  next.secret.defense = { target: defense.target, saved: target === defense.target };
  next.secret.beatAt = now;
  return { state: next };
}

function judgeDirective(state: GameState) {
  const directive = state.secret.directive;
  if (!directive || directive.status !== 'pending') return;
  const success = directiveSucceeds(state);
  directive.status = success ? 'success' : 'fail';
  const row: JudgedDirective = { day: directive.day, kind: directive.kind, text: directive.text, success };
  state.secret.history.push(row);
  if (!success) {
    state.secret.failCount += 1;
    state.secret.rouletteArmed = true;
    if (state.secret.failCount % 2 === 0) state.secret.rouletteDue = true;
  }
}

/** 밤 지목 지령인지(밤이 끝날 때 판정한다). */
function isNightOrder(kind: string): boolean {
  return (NIGHT_DIRECTIVE_KINDS as readonly string[]).includes(kind);
}

/**
 * 죽거나 나간 사람이 걸린 지령은 두지 않는다.
 * 대상 중 한 명이라도 살아 있지 않으면 산 사람만으로 낮 지령을 새로 만든다.
 */
function refreshDirective(state: GameState, rng: () => number, withNight: boolean) {
  const order = state.secret.directive;
  if (!order || order.status !== 'pending') return;
  const alive = new Set(livingIndexes(state));
  const ids = Array.isArray(order.targetIds) ? order.targetIds : [];
  if (ids.every((seat) => alive.has(seat))) return;
  state.secret.directive = createDirective(state, rng, withNight && isNightOrder(order.kind));
}

/** 밤이 끝나면 밤 지령은 바로 판정하고, 낮에는 산 사람만 걸린 새 지령을 내린다. */
function settleNightOrder(state: GameState, rng: () => number) {
  const order = state.secret.directive;
  if (order && order.status === 'pending' && isNightOrder(order.kind)) {
    judgeDirective(state);
    state.secret.directive = createDirective(state, rng, false);
    return;
  }
  refreshDirective(state, rng, false);
}

function shouldRoulette(state: GameState): boolean {
  if (!state.secret.rouletteDue) return false;
  return livingMafia(state).length > 0;
}

function openNextNight(state: GameState, now: number, rng: () => number): GameState {
  state.public.day += 1;
  state.secret.picks = Array(SEAT_COUNT).fill(null);
  state.secret.acks = Array(SEAT_COUNT).fill(null);
  state.secret.votes = Array(SEAT_COUNT).fill(null);
  state.secret.ballots = [];
  state.secret.resolvedTarget = null;
  state.secret.pendingWin = null;
  state.secret.voteDeadline = null;
  state.secret.revealShown = 0;
  state.secret.revealHold = false;
  state.secret.revealDone = false;
  state.secret.rouletteVictim = null;
  state.secret.rouletteStep = 0;
  state.secret.rouletteArmed = false;
  state.public.morningText = '';
  state.public.roulette = null;
  state.secret.directive = state.public.config.soloLevel === 'easy' || !ordersOn(state.public.config) ? null : createDirective(state, rng, true);
  beginNight(state, now);
  refreshRoster(state);
  return state;
}

function beginRoulette(state: GameState, now: number, rng: () => number): GameState {
  const pool = livingMafia(state);
  const victim = shuffle(pool, rng)[0];
  state.secret.rouletteVictim = victim;
  state.secret.rouletteStep = 0;
  state.secret.rouletteArmed = false;
  state.secret.rouletteDue = false;
  state.secret.beatAt = now + ROULETTE_SPIN_MS;
  state.public.phase = 'roulette';
  state.public.phaseEndsAt = null;
  state.public.nightStep = null;
  // 누가 걸릴지는 총이 멈출 때까지 숨긴다. 탁자에는 살아 있는 마피아 수만큼 그림자가 앉는다.
  state.public.roulette = { step: 'spin', victim: null, count: pool.length };
  state.public.caption = '마피아가 지령을 두 번 어겼습니다. 러시안 룰렛!';
  state.public.subcaption = `그림자 ${pool.length}명이 탁자에 앉았습니다. 총이 돕니다…`;
  return state;
}

function advanceRoulette(state: GameState, now: number, rng: () => number): GameState {
  if (state.secret.rouletteStep === 0) {
    const victim = state.secret.rouletteVictim;
    if (victim != null && state.public.seats[victim]) markDead(state, victim);
    state.secret.rouletteStep = 1;
    state.public.roulette = { step: 'shot', victim, count: state.public.roulette?.count ?? 1 };
    state.public.caption = '탕!';
    state.public.subcaption = victim != null ? `${seatName(state, victim)} 님이 쓰러졌습니다. 마피아였습니다.` : '';
    // 연인이 있으면 슬픔에 함께 떠난다.
    const grief = victim != null ? griefOf(state, victim) : null;
    if (grief != null) state.public.subcaption += ` ${seatName(state, grief)} 님도 슬픔을 견디지 못하고 떠났습니다.`;
    state.secret.beatAt = now + ROULETTE_SHOT_MS;
    refreshRoster(state);
    return state;
  }
  if (state.secret.rouletteStep === 1) {
    state.secret.rouletteStep = 2;
    state.public.roulette = { step: 'dark', victim: state.secret.rouletteVictim, count: state.public.roulette?.count ?? 1 };
    state.secret.beatAt = now + ROULETTE_DARK_MS;
    return state;
  }
  return finishRoulette(state, now, rng);
}

function finishRoulette(state: GameState, now: number, rng: () => number): GameState {
  state.secret.rouletteStep = 3;
  state.secret.beatAt = null;
  state.public.roulette = { step: 'done', victim: state.secret.rouletteVictim, count: state.public.roulette?.count ?? 1 };
  refreshRoster(state);
  const win = evaluateWinner(state);
  if (win) {
    if (win.winner === 'town' && livingMafia(state).length === 0) {
      win.reason = '룰렛 끝에 마피아가 남지 않았습니다. 시민의 승리입니다.';
    }
    return enterEnded(state, win, now);
  }
  return openNextNight(state, now, rng);
}

function fastRoulette(state: GameState, now: number, rng: () => number): GameState {
  const next = clone(state);
  const victim = next.secret.rouletteVictim;
  if (victim != null) next.public.seats[victim].alive = false;
  next.secret.rouletteStep = 3;
  next.secret.beatAt = null;
  refreshRoster(next);
  return finishRoulette(next, now, rng);
}

/** 마피아 수 ≥ 나머지일 때, 현재 지령이 실패면 시민 승리다. 대기는 실패가 아니다. */
export function evaluateWinner(state: GameState): PendingWin | null {
  const mafia = livingMafia(state).length;
  const others = living(state).length - mafia;
  if (mafia === 0) return { winner: 'town', reason: '마피아가 모두 사라졌습니다. 시민의 승리입니다.' };
  if (mafia >= others) {
    if (state.secret.directive?.status === 'fail') {
      return {
        winner: 'town',
        reason: '마피아가 수에서 앞섰지만, 지령이 실패 상태라 그 승리는 무효입니다. 시민의 승리입니다.',
      };
    }
    return { winner: 'mafia', reason: '남은 마피아가 시민 팀과 같거나 더 많아졌습니다. 마피아의 승리입니다.' };
  }
  return null;
}

/** 결과 화면 되감기: 장면마다 그 사람의 진짜 직업을 붙인다. */
function replayOf(state: GameState): ReplayRow[] {
  return (state.secret.highlights ?? []).map((row) => {
    const role = state.secret.roles[row.seat];
    return role ? { ...row, role: roleName(role) } : row;
  });
}

function enterEnded(state: GameState, win: PendingWin, _now: number): GameState {
  state.public.phase = 'ended';
  if (state.public.sight && state.secret.sight) {
    const { who, liars } = state.secret.sight;
    state.public.sight.reveal = { who: [...who], ...(liars?.length ? { liars: [...liars] } : {}) };
  }
  state.public.nightStep = null;
  state.public.phaseEndsAt = null;
  state.public.phaseDurationMs = 0;
  state.secret.beatAt = null;
  state.public.winner = win.winner;
  state.public.winReason = win.reason;
  state.public.caption = win.winner === 'town' ? '시민의 승리' : '마피아의 승리';
  state.public.subcaption = win.reason;
  state.public.roulette = null;
  // 숨겨 두었던 떠난 사람의 직업을 이제 모두 밝힌다.
  state.public.seats.forEach((row, seat) => {
    if (row.joined && !row.alive) row.deadRole = state.secret.roles[seat] ?? null;
  });
  state.public.revealedRoles = livingSeatsJoined(state).map((seat) => ({
    seat,
    role: state.secret.roles[seat] as RoleId,
  }));
  const revealed = clone(state.secret.history);
  if (state.secret.directive?.status === 'pending') {
    revealed.push({
      day: state.secret.directive.day,
      kind: state.secret.directive.kind,
      text: state.secret.directive.text,
      success: false,
      unjudged: true,
    });
  }
  state.public.revealedDirectives = revealed;
  if (state.secret.slips?.length) {
    state.public.slipScores = state.public.seats.flatMap((seat, index) =>
      seat.joined ? [{ seat: index, score: (state.secret.slips ?? []).filter((slip) => slip.owner === index).reduce((sum, slip) => sum + slipScore(slip), 0) }] : [],
    );
  }
  state.public.replay = replayOf(state);
  state.public.trial = null;
  state.public.runoff = null;
  state.public.defense = null;
  state.secret.pendingWin = win;
  const scores = guessScoresFromLog(state.secret.guessLog, state.secret.roles);
  state.public.guessScores = scores;
  state.public.detectiveKings = pickDetectiveKings(win.winner, scores);
  clearSuspects(state);
  refreshRoster(state);
  return state;
}

function clearSuspects(state: GameState) {
  state.secret.suspects = Array(SEAT_COUNT).fill(null);
  refreshSuspectCounts(state);
}

export function refreshSuspectCounts(state: GameState) {
  if (!canMarkSuspect(state.public.phase)) {
    state.public.suspectCounts = Array(SEAT_COUNT).fill(0);
    return;
  }
  state.public.suspectCounts = aggregateSuspectCounts(state.secret.suspects, livingSetOf(state), SEAT_COUNT);
}

/** 낮·투표에서 생존자가 다른 생존자를 찍어 의심 표시를 켜거나 끈다. 한 사람당 대상은 하나다. */
export function applySuspectPick(state: GameState, seat: number, target: number): ActionResult {
  if(state.public.file)return {state,error:'사건 수첩에서 골라 주세요.'};
  hydrateGameState(state);
  if (!canMarkSuspect(state.public.phase)) return { state, error: '지금은 의심을 표시할 수 없습니다.' };
  if (!isLiving(state, seat)) return { state, error: '마을을 떠난 뒤에는 표시할 수 없습니다.' };
  if (target !== SUSPECT_CLEAR_TARGET) {
    if (!Number.isInteger(target) || !isLiving(state, target)) return { state, error: '그 친구는 표시할 수 없습니다.' };
    if (target === seat) return { state, error: '자기 자신은 표시할 수 없습니다.' };
  }
  const next = clone(state);
  next.secret.suspects[seat] = toggleSuspectTarget(next.secret.suspects[seat], target);
  refreshSuspectCounts(next);
  return { state: next };
}

export function returnToLobby(state: GameState): GameState {
  const next = createRoom(state.public.roomCode);
  const previous=state.secret.file?.recent??state.secret.previousFile;
  if(previous)next.secret.previousFile=clone(previous);
  if (state.public.sight) next.secret.lastSight = state.public.sight.scenes.map((x) => x.place);
  next.seatTokens = [...state.seatTokens];
  // 누가 어떤 직업을 몇 번 했는지는 다음 판으로 넘긴다(마피아 골고루). 나머지 기록은 모두 지운다.
  if (state.secret.roleHistory) next.secret.roleHistory = clone(state.secret.roleHistory);
  next.public.config = clone(state.public.config);
  for (let i = 0; i < SEAT_COUNT; i++) {
    next.public.seats[i].name = state.public.seats[i].name;
    next.public.seats[i].joined = state.public.seats[i].joined;
    next.public.seats[i].icon = state.public.seats[i].icon;
    next.public.seats[i].alive = false;
  }
  refreshRoster(next);
  if (next.public.config.rolesCustom) next.public.warning = roleWarning(next.public.joined, next.public.config);
  return ensureIcons(next);
}

export function publicSnapshot(state: GameState): PublicState {
  const pub=clone(state.public);
  // Neither the internal id range nor the answer flag belongs on a live phone.
  if(pub.slipPublic&&pub.phase!=='ended') pub.slipPublic=pub.slipPublic.map((r,id)=>({...r,id,forged:false}));
  return pub;
}

export function buildPrivate(state: GameState, seat: number): PrivateState {
  hydrateGameState(state);
  const role = state.secret.roles[seat];
  const alive = isLiving(state, seat);
  const spectate = state.public.phase !== 'lobby' && state.public.seats[seat]?.joined === true && !alive;
  let actKind: PrivateState['actKind'] = 'none';
  if (alive && state.public.phase === 'night') actKind = nightActKind(role);
  else if (alive && state.public.phase === 'vote' && (!state.public.trial || onJury(state.public, seat))) actKind = 'vote';
  const showMafia = alive && role === 'mafia' && state.public.phase !== 'lobby';
  const investigationRow =
    state.public.phase === 'night' || state.public.phase === 'lobby'
      ? null
      : [...state.secret.investigations].reverse().find((item) => item.seat === seat) ?? null;
  const investigation = investigationRow
    ? { seat: investigationRow.target, name: seatName(state, investigationRow.target), mafia: investigationRow.mafia, day: investigationRow.day }
    : null;
  const todayLook =
    [...state.secret.investigations].reverse().find((item) => item.seat === seat && item.day === state.public.day) ?? null;
  const morningCard =
    (state.public.phase === 'morning' || (state.public.phase === 'day' && !!state.public.morningText)) &&
    state.public.seats[seat]?.joined === true
      ? morningCardOf({
          role,
          saved: role === 'doctor' && state.secret.doctorSaved != null && state.secret.picks[seat] === state.secret.doctorSaved
            ? seatName(state, state.secret.doctorSaved)
            : null,
          investigation: todayLook
            ? { name: seatName(state, todayLook.target), mafia: todayLook.mafia }
            : null,
        })
      : null;
  const nightPick = state.secret.picks[seat];
  const nightPick2 = role === 'detective' ? state.secret.pick2?.[seat] ?? null : null;
  const nightCard =
    state.public.phase === 'night' && alive && state.secret.acks[seat] != null
      ? nightCardOf({
          role,
          targetSeat: nightPick,
          // 대부는 경찰 조사에 시민으로 나온다.
          mafia: nightPick != null ? state.secret.roles[nightPick] === 'mafia' && state.secret.godfather !== nightPick : false,
          second: nightPick2,
          names: nightPick != null && nightPick2 != null ? [seatName(state, nightPick), seatName(state, nightPick2)] : null,
          same: nightPick != null && nightPick2 != null ? sameTeam(state.secret.roles, nightPick, nightPick2) : false,
        })
      : null;
  // 탐정 수첩: 지난 밤들의 조사 기록을 모두 본다(이번 밤 결과는 밤 카드에서).
  const pairChecks =
    role === 'detective' && state.public.phase !== 'lobby'
      ? (state.secret.pairChecks ?? [])
          .filter((row) => row.seat === seat)
          .map((row) => ({ a: row.a, b: row.b, aName: seatName(state, row.a), bName: seatName(state, row.b), same: row.same, day: row.day }))
      : [];
  // 밤에는 이번 밤 조사를 마친(조사를 누른) 뒤에만 가장 최근 결과를 보여 준다.
  const pairCheck =
    state.public.phase !== 'night'
      ? pairChecks.at(-1) ?? null
      : state.secret.acks[seat] != null
        ? pairChecks.find((row) => row.day === state.public.day) ?? null
        : null;
  const revenge = state.secret.revenge;
  const revengeAsk = !!revenge && revenge.seat === seat && revenge.target == null && !!state.public.revenge;
  const sb = state.secret.blackout;
  const blackout =
    state.public.blackout && state.public.phase === 'day' && alive && sb
      ? sb.armed && role === 'mafia'
        ? {
            mode: 'aim' as const,
            pick: sb.picks?.[seat] ?? null,
            hide: null,
            // 어둠 속이라 같은 편 마피아도 서로 누구를 겨눴는지 모른다.
            mates: [],
          }
        : { mode: 'hide' as const, pick: null, hide: sb.hides?.[seat] ?? null, noise: seat === 0 ? sb.noise : undefined, mates: [] }
      : null;
  const vote = state.secret.votes[seat];
  const canSeeSuspect = alive && canMarkSuspect(state.public.phase);
  const hintRow = state.public.phase === 'day' && alive ? asHistory<NonNullable<SecretState['sayHints']>[number]>(state.secret.sayHints, []).find((row) => row?.seat === seat) : undefined;
  const sayHint = hintRow ? { code: hintRow.code, to: hintRow.to, x: hintRow.x, ...(hintRow.y != null ? { y: hintRow.y } : {}) } : null;
  const lovers = state.secret.lovers;
  const loverSeat = lovers && lovers.length === 2 && lovers.includes(seat) && state.public.phase !== 'lobby' ? (lovers[0] === seat ? lovers[1] : lovers[0]) : null;
  const lover = loverSeat != null ? { seat: loverSeat, name: seatName(state, loverSeat) } : null;
  const defense = state.secret.defense;
  const lawyer =
    role === 'lawyer' && state.public.phase !== 'lobby'
      ? {
          used: state.secret.lawyerUsed === true,
          ask: alive && defense && defense.saved === null ? { target: defense.target, name: seatName(state, defense.target) } : null,
        }
      : null;
  const ballots = state.secret.lastBallots;
  const votedBy =
    ballots && state.public.phase !== 'vote' && state.public.phase !== 'reveal' && state.public.phase !== 'lobby'
      ? { day: ballots.day, names: ballots.targets.map((t, i) => (t === seat && i !== seat ? seatName(state, i) : null)).filter((n): n is string => n != null) }
      : null;
  return {
    lover,
    lawyer,
    sayHint,
    votedBy,
    pick2: alive ? nightPick2 : null,
    pairCheck,
    pairChecks,
    godfather: role === 'mafia' && state.secret.godfather === seat && state.public.phase !== 'lobby',
    revengeAsk,
    blackout,
    dig:
      role === 'mafia' && state.public.phase !== 'lobby' && digOn(state.public.config)
        ? {
            ready: !state.secret.dig && alive && state.public.phase === 'day' && !state.public.blackout,
            result: state.secret.dig
              ? {
                  target: state.secret.dig.target,
                  name: seatName(state, state.secret.dig.target),
                  role: state.secret.dig.role,
                  day: state.secret.dig.day,
                  by: seatName(state, state.secret.dig.by),
                }
              : null,
          }
        : null,
    seat,
    joined: state.public.seats[seat]?.joined === true,
    role: state.public.phase === 'lobby' ? null : role,
    alive,
    spectate,
    canAct: actKind !== 'none',
    actKind,
    fellows: showMafia ? fellowViews(state) : [],
    directive: showMafia && state.secret.directive
      ? {
          text: state.secret.directive.text,
          howTo: state.secret.directive.howTo ?? '',
          hint: state.secret.directive.hint ?? '',
          day: state.secret.directive.day,
          status: state.secret.directive.status,
          fails: state.secret.failCount,
        }
      : null,
    pick: alive ? state.secret.picks[seat] : null,
    ack: alive ? state.secret.acks[seat] : null,
    blockedTarget: role === 'doctor' ? state.secret.doctorLast[seat] : null,
    investigation,
    morningCard,
    nightCard,
    suspect: canSeeSuspect ? state.secret.suspects[seat] : null,
    vote: vote && alive ? vote.target : null,
    ...(isGhost(state, seat) ? { ghost: ghostMine(state, seat) } : {}),
    ...(state.public.file?{file:handFor(state,seat)}:slipPrivate(state,seat,role)),
    ...(sightOf(state, seat) ? { sight: sightOf(state, seat) } : {}),
  };
}

function ghostMine(state: GameState, seat: number): GhostMine {
  const eye = state.secret.ghosts?.eye[seat] === true;
  return {
    vote: eye ? 'gone' : state.secret.ghosts?.used[seat] ? 'used' : 'ready',
    eye,
    cast: state.public.trial?.step === 'judge' ? state.secret.votes[seat]?.target ?? null : null,
    pick: state.public.phase === 'night' ? state.secret.picks[seat] : null,
  };
}

function fellowViews(state: GameState) {
  return livingMafia(state).map((seat) => ({
    seat,
    name: seatName(state, seat),
    icon: state.public.seats[seat].icon,
    pick: state.secret.picks[seat],
    godfather: state.secret.godfather === seat,
  }));
}

export function buildMafiaBoard(state: GameState): MafiaBoard | null {
  if (state.public.phase === 'lobby' || state.public.phase === 'ended') return null;
  if (livingMafia(state).length === 0) return null;
  return {
    day: state.public.day,
    // 정통 마피아에는 지령이 없다. 그래도 동료끼리 밤에 누구를 골랐는지는 보여야 한다.
    directiveText: state.secret.directive?.text ?? '',
    directiveHowTo: state.secret.directive?.howTo ?? '',
    directiveHint: state.secret.directive?.hint ?? '',
    members: fellowViews(state),
    ...(state.public.config.slips
      ? { forges: (state.public.slipPublic ?? []).filter((row) => row.forged).map((row) => ({ seat: row.owner, name: seatName(state, row.owner), text: row.text })) }
      : {}),
  };
}

export function buildDossier(state: GameState): Dossier {
  if(state.public.file&&state.public.phase!=='ended')return {roles:[],nights:[],directives:[]};
  const roles = livingSeatsJoined(state).map((seat) => ({
    seat,
    name: seatName(state, seat),
    icon: state.public.seats[seat].icon,
    role: state.secret.roles[seat] as RoleId,
    alive: state.public.seats[seat].alive,
  }));
  const nights = state.secret.logs.map((entry) => ({
    day: entry.day,
    actorName: seatName(state, entry.actor),
    roleName: roleName(entry.role),
    action: entry.action,
    targetName: seatName(state, entry.target),
    note: entry.note,
  }));
  return { roles, nights, directives: clone(state.secret.history) };
}

export function tensionOf(pub: PublicState, now: number): number {
  if ((pub.phase === 'day' || pub.phase === 'vote') && pub.phaseEndsAt != null && pub.phaseDurationMs > 0) {
    const left = pub.phaseEndsAt - now;
    return Math.min(1, Math.max(0, 1 - left / pub.phaseDurationMs));
  }
  if (pub.phase === 'night' || pub.phase === 'roulette' || pub.phase === 'reveal') return 0.42;
  return 0.08;
}

function slipIcons(state: GameState) {
  const joined = state.public.seats.flatMap((seat, index) => (seat.joined ? [index] : []));
  const mafiaCount = joined.filter((seat) => state.secret.roles[seat] === 'mafia').length;
  const worlds = combinations(joined, mafiaCount);
  const icons = new Map(joined.map((seat) => [seat, state.public.seats[seat].icon]));
  const seats = joined.map((seat) => ({ seat, icon: state.public.seats[seat].icon, mafia: state.secret.roles[seat] === 'mafia' }));
  return { joined, worlds, icons, seats };
}

function paintSlipProgress(state: GameState) {
  const slips = (state.secret.slips ?? []).filter((slip) => slip.delivered && !slip.forged);
  const opened = slips.filter((slip) => slip.status !== 'locked').length;
  state.public.slipProgress = { locked: slips.length - opened, opened };
}

function pushPublicSlip(state: GameState, slip: NonNullable<GameState['secret']['slips']>[number]) {
  const row = { id: slip.id, owner: slip.owner, text: publicText(slip), half: slip.status === 'half' && !slip.halfPlain, day: slip.day, forged: slip.forged };
  const list = state.public.slipPublic ?? [];
  if (!list.some((item) => item.id === row.id)) state.public.slipPublic = [...list, row];
}

function releaseSlipRelic(state: GameState, seat: number) {
  if (!state.secret.slips?.length) return;
  const opened = publishRelic(state.secret.slips, seat, state.secret.roles[seat] === 'mafia');
  for (const slip of opened) pushPublicSlip(state, slip);
  paintSlipProgress(state);
}

function slipPrivate(state: GameState, seat: number, role: RoleId | null | undefined) {
  if (!state.public.config.slips || !state.secret.slips) return {};
  const candles = state.secret.slipCandles?.[seat] ?? 0;
  const mySlips = state.secret.slips
    .filter((slip) => slip.owner === seat && slip.delivered && !slip.forged)
    .map((slip) => ({
      id: slip.id,
      text: slip.status === 'locked' ? '' : publicText(slip),
      half: slip.status === 'half',
      locked: slip.status === 'locked',
      puzzle:
        slip.status === 'locked' && state.public.phase !== 'vote' && state.public.phase !== 'reveal'
          ? { star: slip.puzzle.star, prompt: slip.puzzle.prompt, choices: slip.puzzle.choices, hint: slip.hintUsed ? slip.puzzle.hint : undefined }
          : undefined,
      hintsLeft: candles,
      status: slip.status,
    }));
  const { worlds, icons, seats } = slipIcons(state);
  const known: SlipPred[] = [];
  for (const slip of state.secret.slips) {
    if (slip.owner === seat && (slip.status === 'full' || slip.status === 'half' || slip.status === 'relic')) known.push(slip.status === 'half' && !slip.halfPlain ? slip.half : slip.pred);
    if (slip.revealed && slip.owner !== seat) known.push(slip.status === 'half' && !slip.halfPlain ? slip.half : slip.pred);
  }
  const left = consistentWorlds(worlds, known, icons);
  const diff = state.public.config.difficulty ?? 'normal';
  const worldRates = diff === 'easy' ? seats.filter((row) => !row.mafia || true).map((row) => ({ seat: row.seat, rate: left.length ? left.filter((world) => world.includes(row.seat)).length / left.length : 0 })) : undefined;
  const worldClear = diff === 'normal' ? seats.filter((row) => left.length > 0 && left.every((world) => !world.includes(row.seat))).map((row) => row.seat) : undefined;
  let forge: PrivateState['forge'];
  if (role === 'mafia' && state.secret.fakeWorld && state.public.phase !== 'lobby') {
    const publicPreds = state.secret.slips.filter((slip) => slip.revealed).map((slip) => (slip.status === 'half' && !slip.halfPlain ? slip.half : slip.pred));
    forge = { options: forgeOptions(state.secret.fakeWorld, icons, seats, publicPreds, worlds).map((option, index) => ({ id: index, text: option.text, clashesPublic: option.clashesPublic })) };
  }
  return { mySlips, forge, hintCandles: candles, worldCount: left.length, worldRates: diff === 'easy' ? worldRates : undefined, worldClear: diff === 'hard' ? undefined : worldClear };
}

export interface SlipPick {
  kind: 'solve' | 'hint' | 'reveal' | 'forge';
  id: number;
  choice: number;
  at: number;
}

/** 폰이 보낸 쪽지 동작. 틀린 답은 열지 않는다. */
export function applySlipPick(state: GameState, seat: number, pick: SlipPick): ActionResult {
  if(state.public.file)return fileAction(state,seat,pick.kind==='reveal'?readFilePick(state.public,pick.id,pick.choice):-1,Date.now());
  if (state.public.sight && pick.kind === 'reveal' && pick.choice >= 0) return tellSight(state, seat, pick.id, pick.choice, Date.now());
  if (!state.public.config.slips || !state.secret.slips) return { state, error: '추리 쪽지 모드가 아닙니다.' };
  if (!state.public.seats[seat]?.joined) return { state, error: '자리에 앉아 있지 않습니다.' };
  const next = clone(state);
  const slips = next.secret.slips ?? [];
  if (pick.kind === 'forge') {
    if (next.secret.roles[seat] !== 'mafia') return { state, error: '위조 쪽지는 마피아만 냅니다.' };
    const { worlds, icons, seats } = slipIcons(next);
    const publicPreds = slips.filter((slip) => slip.revealed).map((slip) => (slip.status === 'half' && !slip.halfPlain ? slip.half : slip.pred));
    const options = forgeOptions(next.secret.fakeWorld ?? [], icons, seats, publicPreds, worlds);
    const chosen = options[pick.choice];
    if (!chosen) return { state, error: '고를 수 없는 위조입니다.' };
    const puzzle = slips[0]?.puzzle ?? puzzleFor(seat + next.public.day);
    const forged = {
      id: 100 + slips.length,
      owner: seat,
      day: next.public.day,
      pred: chosen.pred,
      half: chosen.pred,
      halfPlain: true,
      status: 'full' as const,
      delivered: true,
      revealed: true,
      forged: true,
      puzzle,
      hintUsed: false,
    };
    slips.push(forged);
    next.secret.slips = slips;
    pushPublicSlip(next, forged);
    return { state: next };
  }
  const slip = slips.find((item) => item.id === pick.id && item.owner === seat && !item.forged);
  if (!slip) return { state, error: '그 쪽지는 내 것이 아닙니다.' };
  if (pick.kind === 'hint') {
    const left = next.secret.slipCandles?.[seat] ?? 0;
    if (left <= 0 || slip.hintUsed || slip.status !== 'locked') return { state, error: '양초를 쓸 수 없습니다.' };
    next.secret.slipCandles![seat] = left - 1;
    slip.hintUsed = true;
    return { state: next };
  }
  if (pick.kind === 'solve') {
    if (slip.status !== 'locked') return { state, error: '이미 열린 쪽지입니다.' };
    if (next.public.phase === 'vote' || next.public.phase === 'reveal') return { state, error: '투표가 시작되어 퍼즐은 닫혔습니다.' };
    if (pick.choice !== slip.puzzle.answer) return { state, error: '다시 고르세요. 쪽지는 아직 잠겨 있습니다.' };
    slip.status = 'full';
    next.secret.slipSolves = [...(next.secret.slipSolves ?? []), { seat, slipId: slip.id, at: pick.at, hintUsed: slip.hintUsed }];
    paintSlipProgress(next);
    return { state: next };
  }
  if (slip.status === 'locked') return { state, error: '아직 열리지 않은 쪽지입니다.' };
  slip.revealed = true;
  pushPublicSlip(next, slip);
  paintSlipProgress(next);
  return { state: next };
}

/** AI 시민은 잠긴 쪽지를 스스로 연다. */
export function aiOpenSlips(state: GameState, seat: number): GameState {
  if (!state.public.config.slips || state.secret.roles[seat] === 'mafia') return state;
  if (state.public.phase === 'vote' || state.public.phase === 'reveal') return state;
  for (const slip of state.secret.slips ?? []) {
    if (slip.owner === seat && slip.delivered && slip.status === 'locked') slip.status = 'full';
  }
  paintSlipProgress(state);
  return state;
}

/** 낮에 쪽지 문장을 말로 낸다. 고른 뒤에만 공개한다. */
export function speakSlip(state: GameState, seat: number, rng: () => number): string | null {
  if (!state.public.config.slips || !state.secret.slips || rng() > 0.45) return null;
  if (state.secret.roles[seat] === 'mafia') {
    const { worlds, icons, seats } = slipIcons(state);
    const publicPreds = state.secret.slips.filter((slip) => slip.revealed).map((slip) => (slip.status === 'half' && !slip.halfPlain ? slip.half : slip.pred));
    const options = forgeOptions(state.secret.fakeWorld ?? [], icons, seats, publicPreds, worlds);
    if (!options.length) return null;
    const diff = state.public.config.difficulty ?? 'normal';
    const mistake = diff === 'easy' ? 0.3 : diff === 'hard' ? 0 : 0.1;
    const bad = options.filter((option) => option.clashesPublic);
    const good = options.filter((option) => !option.clashesPublic);
    const chosen = rng() < mistake && bad.length ? bad[Math.floor(rng() * bad.length)] : good[0] ?? options[0];
    if ((state.public.slipPublic ?? []).some((row) => row.owner === seat && row.text === chosen.text)) return null;
    const forged = {
      id: 200 + state.secret.slips.length,
      owner: seat,
      day: state.public.day,
      pred: chosen.pred,
      half: chosen.pred,
      halfPlain: true,
      status: 'full' as const,
      delivered: true,
      revealed: true,
      forged: true,
      puzzle: puzzleFor(seat + state.public.day),
      hintUsed: false,
    };
    state.secret.slips.push(forged);
    pushPublicSlip(state, forged);
    return chosen.text;
  }
  const slip = state.secret.slips.find((item) => item.owner === seat && !item.forged && !item.revealed && (item.status === 'full' || item.status === 'half'));
  if (!slip) return null;
  slip.revealed = true;
  pushPublicSlip(state, slip);
  return publicText(slip);
}

/** 시민 AI가 쪽지로 보는 수상함. */
export function slipSuspicion(state: GameState, viewer: number, target: number): number {
  if (!state.public.config.slips || !state.secret.slips || state.secret.roles[viewer] === 'mafia') return 0;
  const { worlds, icons } = slipIcons(state);
  const preds: SlipPred[] = [];
  for (const slip of state.secret.slips) {
    const opened = slip.status === 'full' || slip.status === 'half' || slip.status === 'relic' || slip.revealed;
    if (!opened) continue;
    if (slip.owner !== viewer && !slip.revealed) continue;
    preds.push(slip.status === 'half' && !slip.halfPlain ? slip.half : slip.pred);
  }
  const left = consistentWorlds(worlds, preds, icons);
  if (!left.length) return 0;
  let weight = (left.filter((world) => world.includes(target)).length / left.length) * 5;
  const mine = state.secret.slips.filter((slip) => slip.owner === viewer && (slip.status === 'full' || slip.status === 'half'));
  for (const pub of state.secret.slips.filter((slip) => slip.revealed && slip.owner === target)) {
    const pred = pub.status === 'half' && !pub.halfPlain ? pub.half : pub.pred;
    if (mine.some((slip) => predsClash(slip.pred, pred, worlds, icons))) weight += 12;
  }
  return weight;
}

export function clockOf(pub: PublicState, now: number): { text: string; ratio: number; low: boolean } | null {
  if (pub.config.soloLevel==='easy' && pub.seats[0]?.alive && !pub.revenge) return null;
  if (pub.phaseEndsAt == null || pub.phaseDurationMs <= 0) return null;
  if (pub.phase !== 'night' && pub.phase !== 'morning' && pub.phase !== 'day' && pub.phase !== 'vote') return null;
  const left = Math.max(0, pub.phaseEndsAt - now);
  const ratio = Math.min(1, left / pub.phaseDurationMs);
  return { text: String(Math.ceil(left / 1000)), ratio, low: left <= 10_000 };
}
