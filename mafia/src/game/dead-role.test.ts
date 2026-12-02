import { describe, expect, it } from 'vitest';
import { createRoom, identityLine, joinSeat, setConfig, setSeatReady, startGame, skipPhase, applyPlayerAction } from './engine';
import type { GameState } from './types';

const zero = () => 0;

function room(): GameState {
  let state = createRoom('8888');
  for (let i = 0; i < 8; i++) state = joinSeat(state, i, `tok-${i}`, `학생${i + 1}`).state;
  state = setConfig(state, { mafia: 2, police: 1, doctor: 1, rolesCustom: true }).state;
  for (let i = 0; i < 8; i++) state = setSeatReady(state, i, true).state;
  return startGame(state, zero, 1_000_000).state;
}

describe('죽은 사람의 정체 공개', () => {
  it('받침에 맞게 정체를 말한다', () => {
    const state = room();
    const find = (role: string) => state.secret.roles.findIndex((r) => r === role);
    expect(identityLine(state, find('mafia'))).toBe('정체는 마피아였습니다.');
    expect(identityLine(state, find('police'))).toBe('정체는 경찰이었습니다.');
    expect(identityLine(state, find('doctor'))).toBe('정체는 의사였습니다.');
    expect(identityLine(state, find('citizen'))).toBe('정체는 시민이었습니다.');
  });

  it('투표로 떠난 사람의 정체는 밝히지 않고, 시민이 추방당해 사망했다고만 알린다', () => {
    let state = skipPhase(room(), 1_000_000, zero);
    expect(state.public.phase).toBe('vote');
    const target = state.secret.roles.findIndex((r) => r === 'police');
    for (let seat = 0; seat < 8; seat++) {
      if (seat === target) continue;
      state = applyPlayerAction(state, { type: 'vote', seat, target }, 1_000_500).state;
    }
    state = skipPhase(skipPhase(state, 1_001_000, zero), 1_002_000, zero);
    expect(state.public.outcome).toBe(`시민 ${state.public.seats[target].name} 님이 추방당해 사망했습니다.`);
    expect(state.public.outcome).not.toContain('경찰');
    expect(state.public.seats[target].deadRole).toBeUndefined();
    expect(state.public.seats[target].alive).toBe(false);
  });
});
