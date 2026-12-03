import { isBotSeat } from '../game/bots';
import type { GameState } from '../game/types';
import { IDLE_CLOSE_MS } from './end-game';

/**
 * 진행 중인 방 목록(Firebase `mafiaLobby/{code}`).
 * 방장 기기가 30초마다, 그리고 단계가 바뀔 때마다 자기 방의 요약을 올린다.
 * 사람이 마지막으로 무언가 누른 때(activeAt, 서버 시각)가 20분을 넘으면
 * 어느 방장 기기든 그 방을 통째로 지운다(데이터베이스 규칙이 그때만 허락한다).
 */
export interface RoomSummary {
  code: string;
  phase: string;
  day: number;
  humans: number;
  bots: number;
  alive: number;
  /** 사람이 마지막으로 무언가 누른 서버 시각(ms). */
  activeAt: number;
  /** 방을 만든 서버 시각(ms). */
  createdAt: number;
  /** 요약을 마지막으로 올린 서버 시각(ms). */
  updatedAt: number;
}

/** 이만큼 사람의 반응이 없으면 방을 지운다. */
export const STALE_MS = IDLE_CLOSE_MS;
/** 방장 기기가 요약을 다시 올리는 간격. */
export const LOBBY_BEAT_MS = 30_000;
/** 방장 기기가 남의 오래된 방을 찾아 지우는 간격. */
export const SWEEP_EVERY_MS = 5 * 60_000;

export function summaryOf(state: GameState): Omit<RoomSummary, 'activeAt' | 'createdAt' | 'updatedAt'> {
  const joined = state.public.seats.map((seat, index) => ({ seat, index })).filter((row) => row.seat.joined);
  const bots = joined.filter((row) => isBotSeat(state, row.index)).length;
  return {
    code: state.public.roomCode,
    phase: state.public.phase,
    day: state.public.day,
    humans: joined.length - bots,
    bots,
    alive: joined.filter((row) => row.seat.alive).length,
  };
}

/** 단계·인원이 바뀌었는지 볼 때 쓰는 짧은 서명. */
export function summarySig(row: Omit<RoomSummary, 'activeAt' | 'createdAt' | 'updatedAt'>): string {
  return [row.code, row.phase, row.day, row.humans, row.bots, row.alive].join('|');
}

export function isStale(row: Pick<RoomSummary, 'activeAt' | 'updatedAt'>, serverNow: number): boolean {
  const last = Math.max(Number(row.activeAt) || 0, 0);
  return serverNow - last >= STALE_MS;
}

/** RTDB에서 읽은 목록을 정리한다(빠진 값은 0, 코드 순). */
export function rowsOf(raw: unknown): RoomSummary[] {
  if (!raw || typeof raw !== 'object') return [];
  return Object.entries(raw as Record<string, Partial<RoomSummary> | null>)
    .filter(([code, row]) => /^\d{4}$/.test(code) && row && typeof row === 'object')
    .map(([code, row]) => ({
      code,
      phase: String(row!.phase ?? 'lobby'),
      day: Number(row!.day) || 0,
      humans: Number(row!.humans) || 0,
      bots: Number(row!.bots) || 0,
      alive: Number(row!.alive) || 0,
      activeAt: Number(row!.activeAt) || 0,
      createdAt: Number(row!.createdAt) || 0,
      updatedAt: Number(row!.updatedAt) || 0,
    }))
    .sort((a, b) => b.activeAt - a.activeAt);
}

export function phaseText(row: Pick<RoomSummary, 'phase' | 'day'>): string {
  switch (row.phase) {
    case 'lobby':
      return '대기실';
    case 'night':
      return `${row.day}번째 밤`;
    case 'morning':
      return `${row.day}번째 아침`;
    case 'day':
      return `${row.day}번째 낮 토론`;
    case 'vote':
    case 'reveal':
      return `${row.day}번째 투표`;
    case 'roulette':
      return '러시안 룰렛';
    case 'ended':
      return '게임 끝';
    default:
      return '진행 중';
  }
}

export function agoText(ms: number): string {
  if (ms < 60_000) return '방금';
  const min = Math.floor(ms / 60_000);
  if (min < 60) return `${min}분 전`;
  return `${Math.floor(min / 60)}시간 ${min % 60}분 전`;
}

/** 지워지기까지 남은 시간 문구. */
export function leftText(row: Pick<RoomSummary, 'activeAt'>, serverNow: number): string {
  const left = STALE_MS - (serverNow - row.activeAt);
  if (left <= 0) return '곧 정리';
  return `${Math.ceil(left / 60_000)}분 뒤 정리`;
}
