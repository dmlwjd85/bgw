import {
  createRoom,
  emptySecret,
  refreshRoster,
  SEAT_COUNT,
} from '../game/engine';
import type { GameState, MorningCard, PrivateState, PublicState, SeatPublic, SecretState } from '../game/types';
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
  };

  const state: GameState = {
    public: publicState,
    secret: secretState,
    seatTokens: padList(rawTokens, SEAT_COUNT, null),
  };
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
  if (pub.phase === 'night') pub.nightStep = 'all';
  else if (src.nightStep === null || typeof src.nightStep === 'string') pub.nightStep = src.nightStep as PublicState['nightStep'];
  return pub;
}

/** 학생 개인 문서. 빈 배열이 RTDB에서 빠지면 fellows 등이 없다. */
export function privateFromRtdb(raw: unknown): PrivateState | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Partial<PrivateState>;
  if (!Number.isInteger(src.seat)) return null;
  return {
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
  };
}
