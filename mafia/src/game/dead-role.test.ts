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

  it('투표로 마피아를 잡으면 색출 성공과 남은 마피아 수를 알리고, 마피아가 아니면 직업은 숨긴다', () => {
    let state = skipPhase(room(), 1_000_000, zero);
    expect(state.public.phase).toBe('vote');
    const target = state.secret.roles.findIndex((r) => r === 'mafia');
    for (let seat = 0; seat < 8; seat++) {
      if (seat === target) continue;
      state = applyPlayerAction(state, { type: 'vote', seat, target }, 1_000_500).state;
    }
    state = skipPhase(skipPhase(state, 1_001_000, zero), 1_002_000, zero);
    const left = state.secret.roles.filter((r, i) => r === 'mafia' && state.public.seats[i].alive).length;
    expect(state.public.outcome).toContain('마피아 색출에 성공했습니다');
    expect(state.public.outcome).toContain(`남은 마피아는 ${left}명입니다`);
    expect(state.public.seats[target].deadRole).toBe('mafia');
    expect(state.public.seats[target].alive).toBe(false);
  });

  it('마피아가 아닌 사람이 추방되면 직업은 숨기고 마피아가 아니었다고만 알린다', () => {
    let state = skipPhase(room(), 1_000_000, zero);
    const target = state.secret.roles.findIndex((r) => r === 'police');
    for (let seat = 0; seat < 8; seat++) {
      if (seat === target) continue;
      state = applyPlayerAction(state, { type: 'vote', seat, target }, 1_000_500).state;
    }
    state = skipPhase(skipPhase(state, 1_001_000, zero), 1_002_000, zero);
    expect(state.public.outcome).toBe(`${state.public.seats[target].name} 님이 추방당해 사라졌습니다. 마피아는 아니었습니다.`);
    expect(state.secret.highlights?.find((row) => row.kind === 'exile')?.text)
      .toBe(`${state.public.seats[target].name} 님이 투표로 추방당해 사라졌습니다.`);
    expect(state.public.outcome).not.toContain('경찰');
    expect(state.public.seats[target].deadRole).toBeUndefined();
    expect(state.public.exiledTown).toContain(target);
    for (let i = 0; i < 40 && state.public.phase !== 'ended'; i++) state = skipPhase(state, 1_003_000 + i * 1000, zero);
    if (state.public.phase === 'ended') expect(state.public.seats[target].deadRole).toBe('police');
  });

  it('과반을 넘지 못하면 아무도 끌려 나가지 않는다', () => {
    let state = skipPhase(room(), 1_000_000, zero);
    const target = 1;
    for (const seat of [2, 3, 4]) state = applyPlayerAction(state, { type: 'vote', seat, target }, 1_000_500).state;
    for (const seat of [5, 6]) state = applyPlayerAction(state, { type: 'vote', seat, target: 2 }, 1_000_500).state;
    state = skipPhase(skipPhase(state, 1_001_000, zero), 1_002_000, zero);
    expect(state.public.seats[target].alive).toBe(true);
    expect(state.public.outcome).toContain('절반(4표)');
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
