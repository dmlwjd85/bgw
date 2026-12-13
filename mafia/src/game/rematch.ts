import { isBotSeat } from './bots';
import { returnToLobby } from './engine';
import type { GameState } from './types';

/** 방과 설정은 유지하고, AI와 다시 하기를 누른 방장만 준비한다. */
export function prepareRematch(state: GameState, hostToken?: string): GameState {
  if (state.public.phase !== 'ended') return state;
  const next = returnToLobby(state);
  next.public.seats.forEach((seat, i) => {
    if (seat.joined && (isBotSeat(next, i) || (hostToken && next.seatTokens[i] === hostToken))) {
      seat.ready = true;
    }
  });
  return next;
}
