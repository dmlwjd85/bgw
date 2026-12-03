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

  it('투표로 떠난 마피아도 시민이라 하지 않고 정체를 숨기며, 게임이 끝나면 밝힌다', () => {
    let state = skipPhase(room(), 1_000_000, zero);
    expect(state.public.phase).toBe('vote');
    const target = state.secret.roles.findIndex((r) => r === 'mafia');
    for (let seat = 0; seat < 8; seat++) {
      if (seat === target) continue;
      state = applyPlayerAction(state, { type: 'vote', seat, target }, 1_000_500).state;
    }
    state = skipPhase(skipPhase(state, 1_001_000, zero), 1_002_000, zero);
    expect(state.public.outcome).toContain(`${state.public.seats[target].name} 님이 추방당해 사망했습니다.`);
    expect(state.public.outcome).not.toContain('시민');
    expect(state.public.outcome).not.toContain('마피아');
    expect(state.public.seats[target].deadRole).toBeUndefined();
    expect(state.public.seats[target].alive).toBe(false);
    // 게임이 끝나면 떠난 사람의 진짜 직업이 자리에 드러난다.
    for (let i = 0; i < 40 && state.public.phase !== 'ended'; i++) state = skipPhase(state, 1_003_000 + i * 1000, zero);
    if (state.public.phase === 'ended') expect(state.public.seats[target].deadRole).toBe('mafia');
  });
});

describe('나를 찍은 사람', () => {
  it('투표가 끝나면 나를 찍은 사람의 이름이 나에게만 간다', async () => {
    const { buildPrivate } = await import('./engine');
    let state = skipPhase(room(), 1_000_000, zero);
    const target = 2;
    for (const seat of [0, 1, 3]) state = applyPlayerAction(state, { type: 'vote', seat, target }, 1_000_500).state;
    state = applyPlayerAction(state, { type: 'vote', seat: 4, target: 5 }, 1_000_500).state;
    state = skipPhase(skipPhase(state, 1_001_000, zero), 1_002_000, zero);
    const mine = buildPrivate(state, target).votedBy;
    expect(mine?.names).toEqual(['학생1', '학생2', '학생4']);
    expect(buildPrivate(state, 5).votedBy?.names).toEqual(['학생5']);
    expect(buildPrivate(state, 6).votedBy?.names).toEqual([]);
  });
});

describe('AI 대사 속도', () => {
  it('0.5~1.5배만 받고, 게임 중에도 바꿀 수 있다', async () => {
    const { setConfig, talkSpeedOf } = await import('./engine');
    const state = room();
    expect(state.public.phase).not.toBe('lobby');
    const fast = setConfig(state, { talkSpeed: 1.5 });
    expect(fast.error).toBeUndefined();
    expect(talkSpeedOf(fast.state.public.config)).toBe(1.5);
    expect(talkSpeedOf(setConfig(state, { talkSpeed: 3 }).state.public.config)).toBe(1);
    expect(setConfig(state, { daySeconds: 60 }).error).toBeTruthy();
  });
});
