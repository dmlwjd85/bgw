import { renameSeat, SEAT_COUNT } from '../game/engine';
import type { GameState } from '../game/types';
import { padList } from './fb-clean';

export const NAME_SAVED = '정해졌어요';

/** RTDB가 seatUids를 듬성듬성한 객체로 돌려줘도 자리 번호를 찾는다. */
export function seatIndexOfUid(seatUids: unknown, uid: string): number {
  if (!uid) return -1;
  const list = padList<string | null>(seatUids, SEAT_COUNT, null);
  return list.findIndex((item) => item === uid);
}

export function applyNamePick(
  state: GameState,
  seatUids: unknown,
  uid: string,
  name: string,
): { state: GameState; notice: string; applied: boolean } {
  const seat = seatIndexOfUid(seatUids, uid);
  if (seat < 0) return { state, notice: '먼저 자리에 앉으세요.', applied: false };
  const res = renameSeat(state, seat, name);
  if (res.error) return { state: res.state, notice: res.error, applied: false };
  return { state: res.state, notice: NAME_SAVED, applied: true };
}
