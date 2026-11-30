import {
  COSTS,
  createRoom,
  emptyPrivate,
  ensureSeatIcons,
  SEAT_COUNT,
} from '../game/engine';
import type { GameState, PrivateState, PublicState, SeatPublic, SecretState } from '../game/types';
import { padList } from './fb-clean';

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function asList<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

function mergeSeat(row: unknown, fallback: SeatPublic): SeatPublic {
  const src = row && typeof row === 'object' ? (row as Partial<SeatPublic>) : {};
  return {
    name: typeof src.name === 'string' && src.name ? src.name : fallback.name,
    joined: src.joined === true,
    broke: src.broke === true,
    icon: Number.isInteger(src.icon) ? (src.icon as number) : fallback.icon,
  };
}

/** Firebase가 버린 빈 자리 비공개 상태를 6칸으로 다시 채웁니다. */
export function normalizePrivates(value: unknown): PrivateState[] {
  return padList(value, SEAT_COUNT, (seat) => emptyPrivate(seat)).map((row, seat) => ({
    ...emptyPrivate(seat),
    ...row,
    seat,
    seen: Array.isArray(row.seen) ? row.seen : [],
    lastResult: row.lastResult ?? null,
    memo: typeof row.memo === 'string' ? row.memo : '',
  }));
}

/** RTDB가 버린 빈 배열·null 칸을 기본 방 상태로 다시 채웁니다. */
function normalizePublic(loadedPub: Record<string, unknown>, code: string): PublicState {
  const base = createRoom(code);
  const seats = padList(loadedPub.seats, SEAT_COUNT, (index) => base.public.seats[index]).map((row, index) =>
    mergeSeat(row, base.public.seats[index]),
  );

  const { seats: _seats, config: loadedConfig, ...pubRest } = loadedPub;
  void _seats;

  const publicState: PublicState = {
    ...base.public,
    ...(pubRest as Partial<PublicState>),
    roomCode: code,
    seats,
    publicChambers: padList(loadedPub.publicChambers, SEAT_COUNT, 'unknown'),
    stars: padList(loadedPub.stars, SEAT_COUNT, 0),
    eventLog: asList(loadedPub.eventLog, base.public.eventLog),
    config: {
      ...base.public.config,
      ...(loadedConfig && typeof loadedConfig === 'object' ? loadedConfig : {}),
    },
  };

  return publicState;
}

/** 폰이 읽은 공개 상태. Firebase는 빈 배열과 null을 지우므로 다시 채운다. */
export function publicFromRtdb(value: unknown): PublicState | null {
  const loaded = asRecord(value);
  if (!Object.keys(loaded).length) return null;
  const code = typeof loaded.roomCode === 'string' && loaded.roomCode ? loaded.roomCode : '0000';
  return normalizePublic(loaded, code);
}

/** 폰이 읽은 내 자리 비공개 상태. 빈 seen 목록이 지워져 와도 화면이 깨지지 않게 한다. */
export function privateFromRtdb(value: unknown): PrivateState | null {
  const row = asRecord(value) as Partial<PrivateState>;
  if (!Object.keys(row).length || !Number.isInteger(row.seat)) return null;
  const seat = row.seat as number;
  return {
    ...emptyPrivate(seat),
    ...row,
    seat,
    seen: Array.isArray(row.seen) ? row.seen : [],
    lastResult: row.lastResult ?? null,
    memo: typeof row.memo === 'string' ? row.memo : '',
  };
}

/**
 * RTDB가 버린 null 자리 배열을 기본 방 상태와 합치고, 자리 배열을 6칸으로 채웁니다.
 */
export function restoreHostState(
  pub: unknown,
  secret: unknown,
): { state: GameState; seatUids: (string | null)[] } {
  const loadedPub = asRecord(pub);
  const loadedSecret = asRecord(secret);
  const code = typeof loadedPub.roomCode === 'string' && loadedPub.roomCode ? loadedPub.roomCode : '0000';
  const base = createRoom(code);

  const publicState = normalizePublic(loadedPub, code);

  const { seatTokens: rawTokens, seatUids: rawUids, privates: rawPrivates, ...secretRest } = loadedSecret;

  const secretState: SecretState = {
    ...base.secret,
    ...(secretRest as Partial<SecretState>),
    chambers: padList(loadedSecret.chambers, SEAT_COUNT, false),
    credits: padList(loadedSecret.credits, SEAT_COUNT, COSTS.startingCredits),
    contributions: asList(loadedSecret.contributions, []),
    log: asList(loadedSecret.log, []),
  };

  const state = ensureSeatIcons({
    public: publicState,
    secret: secretState,
    privates: normalizePrivates(rawPrivates),
    seatTokens: padList(rawTokens, SEAT_COUNT, null),
    turnsThisRound: typeof loadedSecret.turnsThisRound === 'number' ? loadedSecret.turnsThisRound : 0,
    eventSeq: typeof loadedSecret.eventSeq === 'number' ? loadedSecret.eventSeq : 0,
  });

  return {
    state,
    seatUids: padList(rawUids, SEAT_COUNT, null),
  };
}
