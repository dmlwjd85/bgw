import {
  createRoom,
  emptySecret,
  refreshRoster,
  SEAT_COUNT,
} from '../game/engine';
import type { GameState, PublicState, SeatPublic, SecretState } from '../game/types';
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
    alive: src.alive === true,
    icon: Number.isInteger(src.icon) ? (src.icon as number) : fallback.icon,
  };
}

/**
 * RTDB가 버린 로비 비밀 필드(roles/picks/votes/doctorLast 등)를
 * emptySecret·기본 공개 상태와 합치고, 자리 배열을 12칸으로 채웁니다.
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
  };

  const { seatTokens: rawTokens, seatUids: rawUids, ...secretRest } = loadedSecret;

  const secretState: SecretState = {
    ...defaults,
    ...(secretRest as Partial<SecretState>),
    roles: padList(loadedSecret.roles, SEAT_COUNT, null),
    picks: padList(loadedSecret.picks, SEAT_COUNT, null),
    doctorLast: padList(loadedSecret.doctorLast, SEAT_COUNT, null),
    votes: padList(loadedSecret.votes, SEAT_COUNT, null),
    history: asList(loadedSecret.history, defaults.history),
    ballots: asList(loadedSecret.ballots, defaults.ballots),
    logs: asList(loadedSecret.logs, defaults.logs),
    investigations: asList(loadedSecret.investigations, defaults.investigations),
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
