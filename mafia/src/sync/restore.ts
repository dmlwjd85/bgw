import { normalizeFile,restoreHand } from '../game/diamond';
import { publicText } from '../game/clues';
import { restoreSight } from '../game/sight';
import {
  createRoom,
  emptySecret,
  refreshRoster,
  SEAT_COUNT,
} from '../game/engine';
import type { BotLine, Dossier, GameState, GuessScorePublic, MorningCard, PairCheckView, PrivateState, PublicState, SeatPublic, SecretState } from '../game/types';
import { padList } from './fb-clean';

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function asList<T>(value: unknown, fallback: T[]): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === 'object') return Object.assign([], value) as T[];
  return fallback;
}

function mergeSeat(row: unknown, fallback: SeatPublic): SeatPublic {
  const src = row && typeof row === 'object' ? (row as Partial<SeatPublic>) : {};
  return {
    name: typeof src.name === 'string' && src.name ? src.name : fallback.name,
    joined: src.joined === true,
    alive: src.alive === true,
    icon: Number.isInteger(src.icon) ? (src.icon as number) : fallback.icon,
    ready: src.ready === true,
    // 떠난 사람의 드러난 정체도 그대로 옮긴다(빠뜨리면 학생 화면에서 직업 표시가 사라진다).
    ...(src.deadRole === 'mafia' || src.deadRole === 'police' || src.deadRole === 'doctor' || src.deadRole === 'citizen' || src.deadRole === 'lawyer' || src.deadRole === 'detective' || src.deadRole === 'avenger' ? { deadRole: src.deadRole } : {}),
  };
}

/**
 * RTDB가 버린 로비 비밀 필드(roles/picks/votes/doctorLast 등)를
 * emptySecret·기본 공개 상태와 합치고, 자리 배열을 SEAT_COUNT칸으로 채웁니다.
 */
export function restoreHostState(
  pub: unknown,
  secret: unknown,
): { state: GameState; seatUids: (string | null)[] } {
  const loadedPub = asRecord(pub);
  const loadedSecret = asRecord(secret);
  const code = typeof loadedPub.roomCode === 'string' && loadedPub.roomCode ? loadedPub.roomCode : '0000';
  const base = createRoom(code);
  const defaults = emptySecret();

  const seats = padList(loadedPub.seats, SEAT_COUNT, (index) => base.public.seats[index]).map((row, index) =>
    mergeSeat(row, base.public.seats[index]),
  );

  const { eliminated: _eliminated, seats: _seats, config: loadedConfig, ...pubRest } = loadedPub;
  void _eliminated;
  void _seats;

  const publicState: PublicState = {
    ...base.public,
    ...(pubRest as Partial<PublicState>),
    roomCode: code,
    seats,
    config: {
      ...base.public.config,
      ...(loadedConfig && typeof loadedConfig === 'object' ? loadedConfig : {}),
    },
    voteCounts:
      loadedPub.voteCounts == null ? null : asList(loadedPub.voteCounts, []),
    nightCast: Number.isInteger(loadedPub.nightCast) ? (loadedPub.nightCast as number) : 0,
    voteCast: Number.isInteger(loadedPub.voteCast) ? (loadedPub.voteCast as number) : 0,
    nightStep: loadedPub.phase === 'night' ? 'all' : null,
    suspectCounts: padList(loadedPub.suspectCounts, SEAT_COUNT, 0).map((n) => (Number.isInteger(n) ? (n as number) : 0)),
    guessScores: loadedPub.guessScores == null ? null : asList(loadedPub.guessScores, []),
    detectiveKings: loadedPub.detectiveKings == null ? null : asList(loadedPub.detectiveKings, []),
    ...(loadedPub.slipPublic != null ? { slipPublic: asList(loadedPub.slipPublic, []) } : {}),
    ...(loadedPub.slipScores != null ? { slipScores: asList(loadedPub.slipScores, []) } : {}),
  };

  const { seatTokens: rawTokens, seatUids: rawUids, ...secretRest } = loadedSecret;

  const secretState: SecretState = {
    ...defaults,
    ...(secretRest as Partial<SecretState>),
    roles: padList(loadedSecret.roles, SEAT_COUNT, null),
    picks: padList(loadedSecret.picks, SEAT_COUNT, null),
    acks: padList(loadedSecret.acks, SEAT_COUNT, null),
    doctorLast: padList(loadedSecret.doctorLast, SEAT_COUNT, null),
    votes: padList(loadedSecret.votes, SEAT_COUNT, null),
    suspects: padList(loadedSecret.suspects, SEAT_COUNT, null),
    history: asList(loadedSecret.history, defaults.history),
    ballots: asList(loadedSecret.ballots, defaults.ballots),
    logs: asList(loadedSecret.logs, defaults.logs),
    investigations: asList(loadedSecret.investigations, defaults.investigations),
    guessLog: asList(loadedSecret.guessLog, defaults.guessLog),
    ...(loadedSecret.slips != null ? { slips: asList(loadedSecret.slips, []) } : {}),
    ...(loadedSecret.fakeWorld != null ? { fakeWorld: asList<number>(loadedSecret.fakeWorld, []) } : {}),
    ...(loadedSecret.slipSolves != null ? { slipSolves: asList(loadedSecret.slipSolves, []) } : {}),
    ...(loadedSecret.slipCandles != null ? { slipCandles: padList(loadedSecret.slipCandles, SEAT_COUNT, 0).map((n) => (Number.isInteger(n) ? (n as number) : 0)) } : {}),
  };

  const state: GameState = {
    public: publicState,
    secret: secretState,
    seatTokens: padList(rawTokens, SEAT_COUNT, null),
  };
  restoreSight(publicState, secretState);
  normalizeFile(publicState,secretState.file);
  if(secretState.previousFile)secretState.previousFile.thieves=Object.values(secretState.previousFile.thieves);
  // Public ids are display positions. Rebuild original ids from the host-only deck.
  if(publicState.slipPublic&&secretState.slips){
    const deck=secretState.slips.filter(r=>r.revealed);
    for(const row of publicState.slipPublic) {
      const i=deck.findIndex(r=>r.owner===row.owner&&r.day===row.day&&publicText(r)===row.text);
      if(i>=0){const [r]=deck.splice(i,1);row.id=r.id;row.forged=r.forged;}
    }
  }
  refreshRoster(state);
  return {
    state,
    seatUids: padList(rawUids, SEAT_COUNT, null),
  };
}

function morningCardFrom(value: unknown): MorningCard | null {
  if (!value || typeof value !== 'object') return null;
  const src = value as Partial<MorningCard>;
  if (typeof src.title !== 'string' || typeof src.kicker !== 'string' || typeof src.detail !== 'string') return null;
  return { title: src.title, kicker: src.kicker, detail: src.detail };
}

/** 학생 기기가 RTDB에서 받은 공개 보드. 자리 배열이 객체로 오면 칸을 채운다. */
export function publicFromRtdb(raw: unknown): PublicState | null {
  if (!raw || typeof raw !== 'object') return null;
  const { state } = restoreHostState(raw, {});
  const pub = state.public;
  const src = raw as Partial<PublicState> & { eliminated?: unknown };
  if (typeof src.phase === 'string') pub.phase = src.phase as PublicState['phase'];
  if (typeof src.phaseAt === 'number') pub.phaseAt = src.phaseAt;
  if (typeof src.hostClock === 'number') pub.hostClock = src.hostClock;
  if (pub.phase === 'night') pub.nightStep = 'all';
  else if (src.nightStep === null || typeof src.nightStep === 'string') pub.nightStep = src.nightStep as PublicState['nightStep'];
  // RTDB는 빈 배열을 지운다. 결과 화면의 추리 기록(rounds)·공개 목록이 비어 오면 채워 둔다.
  const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? value : value && typeof value === 'object' ? Object.values(value) : []) as T[];
  if (pub.guessScores) pub.guessScores = list<GuessScorePublic>(pub.guessScores).map((row) => ({ ...row, rounds: list(row?.rounds) }));
  if (pub.revealedRoles) pub.revealedRoles = list(pub.revealedRoles);
  if (pub.revealedDirectives) pub.revealedDirectives = list(pub.revealedDirectives);
  if (pub.detectiveKings) pub.detectiveKings = list(pub.detectiveKings);
  if (pub.voteCounts) pub.voteCounts = list(pub.voteCounts);
  if (pub.replay) pub.replay = list(pub.replay);
  if (pub.trust) pub.trust = list<number>(pub.trust);
  if (pub.exiledTown) pub.exiledTown = list<number>(pub.exiledTown);
  if (pub.guns) pub.guns = list<number>(pub.guns);
  if (pub.claims) pub.claims = list(pub.claims);
  if (pub.slipPublic) pub.slipPublic = list(pub.slipPublic);
  if (pub.slipScores) pub.slipScores = list(pub.slipScores);
  if (pub.runoff) pub.runoff = { ...pub.runoff, cands: list<number>(pub.runoff.cands) };
  pub.botTalk = list<BotLine>(pub.botTalk).filter((line) => line && typeof line.text === 'string');
  return pub;
}

/** 관전·결과 기록. 빈 목록이 지워져 와도 화면이 멈추지 않게 한다. */
export function dossierFromRtdb(raw: unknown): Dossier | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Partial<Dossier>;
  const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? value : value && typeof value === 'object' ? Object.values(value) : []) as T[];
  return { roles: list(src.roles), nights: list(src.nights), directives: list(src.directives) };
}

/** 학생 개인 문서. 빈 배열이 RTDB에서 빠지면 fellows 등이 없다. */
export function privateFromRtdb(raw: unknown): PrivateState | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Partial<PrivateState>;
  if (!Number.isInteger(src.seat)) return null;
  return {
    ...(src.file?{file:restoreHand(src.file)}:{}),
    ...(src.sight ? { sight: src.sight } : {}),
    ...(src.ghost
      ? {
          ghost: {
            vote: src.ghost.vote === 'used' || src.ghost.vote === 'gone' ? src.ghost.vote : 'ready',
            eye: src.ghost.eye === true,
            cast: Number.isInteger(src.ghost.cast) ? src.ghost.cast : null,
            pick: Number.isInteger(src.ghost.pick) ? src.ghost.pick : null,
          },
        }
      : {}),
    seat: src.seat as number,
    joined: src.joined === true,
    role: src.role ?? null,
    alive: src.alive === true,
    spectate: src.spectate === true,
    canAct: src.canAct === true,
    actKind: src.actKind ?? 'none',
    fellows: Array.isArray(src.fellows) ? src.fellows : src.fellows && typeof src.fellows === 'object' ? Object.assign([], src.fellows) : [],
    directive: src.directive ?? null,
    pick: src.pick ?? null,
    ack: Number.isInteger(src.ack) ? (src.ack as number) : null,
    blockedTarget: src.blockedTarget ?? null,
    investigation: src.investigation ?? null,
    morningCard: morningCardFrom(src.morningCard),
    nightCard: morningCardFrom(src.nightCard),
    suspect: Number.isInteger(src.suspect) ? (src.suspect as number) : null,
    vote: src.vote ?? null,
    lover: src.lover && Number.isInteger(src.lover.seat) && typeof src.lover.name === 'string' ? { seat: src.lover.seat, name: src.lover.name } : null,
    lawyer: src.lawyer ? { used: src.lawyer.used === true, ask: src.lawyer.ask && Number.isInteger(src.lawyer.ask.target) ? { target: src.lawyer.ask.target, name: String(src.lawyer.ask.name ?? '') } : null } : null,
    sayHint:
      src.sayHint && typeof src.sayHint.code === 'string' && Number.isInteger(src.sayHint.to)
        ? { code: src.sayHint.code, to: src.sayHint.to, x: Number.isInteger(src.sayHint.x) ? src.sayHint.x : -1, ...(Number.isInteger(src.sayHint.y) ? { y: src.sayHint.y } : {}) }
        : null,
    pick2: Number.isInteger(src.pick2) ? (src.pick2 as number) : null,
    pairChecks: Array.isArray(src.pairChecks) || (src.pairChecks && typeof src.pairChecks === 'object')
      ? Object.values(src.pairChecks as unknown as Record<string, PairCheckView>)
          .filter((row) => row && Number.isInteger(row.a) && Number.isInteger(row.b))
          .map((row) => ({ a: row.a, b: row.b, aName: String(row.aName ?? ''), bName: String(row.bName ?? ''), same: row.same === true, day: Number(row.day) || 0 }))
      : [],
    pairCheck:
      src.pairCheck && Number.isInteger(src.pairCheck.a) && Number.isInteger(src.pairCheck.b)
        ? { a: src.pairCheck.a, b: src.pairCheck.b, aName: String(src.pairCheck.aName ?? ''), bName: String(src.pairCheck.bName ?? ''), same: src.pairCheck.same === true, day: Number(src.pairCheck.day) || 0 }
        : null,
    godfather: src.godfather === true,
    revengeAsk: src.revengeAsk === true,
    dig: src.dig
      ? {
          ready: src.dig.ready === true,
          result:
            src.dig.result && Number.isInteger(src.dig.result.target)
              ? { target: src.dig.result.target, name: String(src.dig.result.name ?? ''), role: src.dig.result.role, day: Number(src.dig.result.day) || 0, by: String(src.dig.result.by ?? '') }
              : null,
        }
      : null,
    blackout:
      src.blackout && (src.blackout.mode === 'aim' || src.blackout.mode === 'hide')
        ? {
            mode: src.blackout.mode,
            pick: Number.isInteger(src.blackout.pick) ? (src.blackout.pick as number) : null,
            hide: Number.isInteger(src.blackout.hide) ? (src.blackout.hide as number) : null,
            mates: Object.values((src.blackout.mates ?? {}) as unknown as Record<string, { seat: number; name: string; pick: number | null }>)
              .filter((m) => m && Number.isInteger(m.seat))
              .map((m) => ({ seat: m.seat, name: String(m.name ?? ''), pick: Number.isInteger(m.pick) ? (m.pick as number) : null })),
          }
        : null,
    votedBy:
      src.votedBy && Number.isInteger(src.votedBy.day)
        ? { day: src.votedBy.day, names: (Array.isArray(src.votedBy.names) ? src.votedBy.names : Object.values(src.votedBy.names ?? {})).filter((n): n is string => typeof n === 'string') }
        : null,
    ...(src.mySlips != null ? { mySlips: slipRows(src.mySlips) } : {}),
    ...(src.forge?.options ? { forge: { options: forgeRows(src.forge.options) } } : {}),
    ...(Number.isInteger(src.hintCandles) ? { hintCandles: src.hintCandles as number } : {}),
    ...(Number.isInteger(src.worldCount) ? { worldCount: src.worldCount as number } : {}),
    ...(src.worldRates ? { worldRates: rateRows(src.worldRates) } : {}),
    ...(src.worldClear ? { worldClear: (Array.isArray(src.worldClear) ? src.worldClear : Object.values(src.worldClear as object)).filter((n): n is number => Number.isInteger(n)) } : {}),
  };
}

function slipRows(raw: unknown): NonNullable<PrivateState['mySlips']> {
  const list = (Array.isArray(raw) ? raw : Object.values(raw as object)) as NonNullable<PrivateState['mySlips']>;
  return list.filter((row) => row && Number.isInteger(row.id)).map((row) => ({
    id: row.id,
    text: String(row.text ?? ''),
    half: row.half === true,
    locked: row.locked === true,
    ...(row.puzzle && typeof row.puzzle.prompt === 'string'
      ? { puzzle: { star: Number(row.puzzle.star) || 1, prompt: row.puzzle.prompt, choices: Array.isArray(row.puzzle.choices) ? row.puzzle.choices.map(String) : [], ...(row.puzzle.hint ? { hint: String(row.puzzle.hint) } : {}) } }
      : {}),
    hintsLeft: Number(row.hintsLeft) || 0,
    status: String(row.status ?? ''),
  }));
}

function forgeRows(raw: unknown): { id: number; text: string; clashesPublic: boolean }[] {
  const list = (Array.isArray(raw) ? raw : Object.values(raw as object)) as { id?: number; text?: string; clashesPublic?: boolean }[];
  return list.filter((row) => row && typeof row.text === 'string').map((row) => ({ id: Number(row.id) || 0, text: String(row.text), clashesPublic: row.clashesPublic === true }));
}

function rateRows(raw: unknown): { seat: number; rate: number }[] {
  const list = (Array.isArray(raw) ? raw : Object.values(raw as object)) as { seat?: number; rate?: number }[];
  return list.filter((row) => row && Number.isInteger(row.seat)).map((row) => ({ seat: row.seat as number, rate: Number(row.rate) || 0 }));
}
