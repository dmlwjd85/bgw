import { describe, expect, it } from 'vitest';
import { addBot } from './bots';
import { createRoom, joinSeat, setConfig, setSeatReady, startBlockReason, startGame, TRUST_START } from './engine';
import { prepareRematch } from './rematch';

function finished(humans: string[]) {
  let state = createRoom('3581');
  for (const [i, token] of humans.entries()) {
    state = joinSeat(state, i, token, '참가자' + i).state;
    state = setSeatReady(state, i, true).state;
  }
  for (let i = 0; i < 4; i++) state = addBot(state).state;
  state = setConfig(state, { daySeconds: 120, difficulty: 'hard', mafia: 1, police: 1, doctor: 1, slips: true }).state;
  state = startGame(state, Math.random, 1000).state;
  expect(state.public.phase).toBe('day');
  state.public.trust![0] = 90;
  state.public.phase = 'ended';
  return state;
}

describe('같은 방에서 다시 하기', () => {
  it.each([[], ['host']].map(tokens => ({ tokens })))('사람이 혼자이거나 AI뿐이면 바로 시작할 수 있다 ($tokens)', ({ tokens }) => {
    const state = finished(tokens);
    const lobby = prepareRematch(state, tokens[0]);
    expect(lobby.public.phase).toBe('lobby');
    expect(lobby.public.roomCode).toBe(state.public.roomCode);
    expect(lobby.seatTokens).toEqual(state.seatTokens);
    expect(lobby.public.config).toEqual(state.public.config);
    expect(lobby.public.seats.map(s => [s.name, s.icon])).toEqual(state.public.seats.map(s => [s.name, s.icon]));
    expect(startBlockReason(lobby)).toBeNull();
    expect(lobby.secret.roles.every(role => role === null)).toBe(true);
    const next = startGame(lobby, Math.random, 2000).state;
    expect(next.public.phase).toBe('day');
    expect(next.public.trust![0]).toBe(TRUST_START);
    expect(prepareRematch(next)).toBe(next);
  });

  it('다른 사람의 준비를 대신 누르지 않는다', () => {
    const lobby = prepareRematch(finished(['host', 'guest']), 'host');
    expect(lobby.public.seats.slice(0, 2).map(s => s.ready)).toEqual([true, false]);
    expect(startBlockReason(lobby)).not.toBeNull();
    expect(startBlockReason(setSeatReady(lobby, 1, true).state)).toBeNull();
  });
});
