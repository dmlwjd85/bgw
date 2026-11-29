import { describe, expect, it } from 'vitest';
import {
  advanceFiring,
  applyPlayerAction,
  applyTimeout,
  COSTS,
  createRoom,
  extendTurn,
  forcePass,
  joinSeat,
  pauseGame,
  placeBullets,
  chooseSeatIcon,
  ICON_COUNT,
  NAME_MAX,
  releaseSeat,
  renameSeat,
  validateSeatName,
  resumeGame,
  startGame,
  TURN_MS,
} from './engine';
import type { GameState, PlayerAction } from './types';

function readyRoom(): GameState {
  let state = createRoom('1204');
  for (let i = 0; i < 6; i++) {
    state = joinSeat(state, i, `tok-${i}`, `${i + 1}모둠`).state;
  }
  return state;
}

function started(rng: () => number = () => 0, now = 1_000): GameState {
  const res = startGame(readyRoom(), rng, now);
  if (res.error) throw new Error(res.error);
  return res.state;
}

function act(state: GameState, action: PlayerAction, now = 1_000): GameState {
  const res = applyPlayerAction(state, action, now);
  if (res.error) throw new Error(`${res.error} (${action.type} seat ${action.seat})`);
  return res.state;
}

describe('시작', () => {
  it('6자리가 차기 전에는 시작하지 않는다', () => {
    const room = createRoom('1000');
    const res = startGame(room, () => 0, 0);
    expect(res.error).toBeTruthy();
  });

  it('탄환은 2발이고 총구는 0부터 5다', () => {
    const state = started(() => 0.5, 0);
    expect(state.secret.chambers.filter(Boolean)).toHaveLength(2);
    expect(state.public.muzzle).toBeGreaterThanOrEqual(0);
    expect(state.public.muzzle).toBeLessThan(6);
    expect(state.public.config.questionSetEnabled).toBe(false);
    expect(state.secret.credits.every((c) => c === 16)).toBe(true);
    expect(state.public.currentTurn).toBe(0);
    expect(state.public.firstPlayer).toBe(0);
  });

  it('rng가 0이면 탄환 위치와 총구가 고정된다', () => {
    const chambers = placeBullets(() => 0);
    expect(chambers).toEqual([false, true, true, false, false, false]);
    expect(started(() => 0).public.muzzle).toBe(0);
  });

  it('같은 토큰은 시작한 뒤에도 원래 자리로 돌아온다', () => {
    const state = started();
    const again = joinSeat(state, 4, 'tok-0');
    expect(again.error).toBeUndefined();
    expect(again.seat).toBe(0);
    expect(joinSeat(state, 1, 'stranger').error).toBeTruthy();
  });

  it('대기실에서 자리를 비울 수 있다', () => {
    let state = readyRoom();
    state = releaseSeat(state, 2);
    expect(state.public.seats[2].joined).toBe(false);
    expect(startGame(state, () => 0, 0).error).toBeTruthy();
  });
});

describe('행동 비용과 공개 범위', () => {
  it('공개 조사는 1을 쓰고 교실 화면에 결과를 남긴다', () => {
    let state = started();
    const pair: [number, number] = [0, 1];
    state = act(state, { type: 'public_investigate', seat: 0, turnIndex: state.public.turnIndex, chambers: pair });
    expect(state.secret.credits[0]).toBe(15);
    expect(state.public.publicChambers[0]).not.toBe('unknown');
    expect(state.public.publicChambers[1]).not.toBe('unknown');
    expect(state.public.lastEvent?.kind).toBe('public_investigate');
    expect(state.public.lastEvent?.revealed).toBeTruthy();
    expect(state.privates[0].seen).toHaveLength(1);
  });

  it('비공개 조사는 2를 쓰고 다른 모둠과 교실 화면에는 결과가 없다', () => {
    let state = started();
    state = act(state, { type: 'pass', seat: 0, turnIndex: state.public.turnIndex });
    const turn = state.public.turnIndex;
    state = act(state, { type: 'private_investigate', seat: 1, turnIndex: turn, chambers: [2, 3] });
    expect(state.secret.credits[1]).toBe(14);
    expect(state.public.publicChambers.every((c) => c === 'unknown')).toBe(true);
    expect(state.public.lastEvent?.kind).toBe('private_action');
    expect(state.public.lastEvent?.revealed).toBeUndefined();
    expect(state.public.lastEvent?.chambers).toBeUndefined();
    expect(state.privates[1].seen).toHaveLength(1);
    expect(state.privates[1].lastResult?.message).toContain('우리 모둠만');
    expect(state.privates[0].seen).toHaveLength(0);
    expect(state.privates[2].lastResult?.kind).not.toBe('private_investigate');
    expect(JSON.stringify(state.public)).not.toContain('tamperPool');
    expect(JSON.stringify(state.public)).not.toContain('"credits"');
  });

  it('붙어 있지 않은 칸은 조사할 수 없다', () => {
    const state = started();
    const res = applyPlayerAction(
      state,
      { type: 'public_investigate', seat: 0, turnIndex: state.public.turnIndex, chambers: [0, 2] },
      1_000,
    );
    expect(res.error).toBeTruthy();
    expect(res.state).toBe(state);
  });

  it('크레딧이 부족하면 행동이 거절된다', () => {
    const state = started();
    state.secret.credits[0] = 2;
    const res = applyPlayerAction(state, { type: 'rotate_2', seat: 0, turnIndex: state.public.turnIndex }, 1_000);
    expect(res.error).toContain('부족');
  });

  it('다른 모둠 차례에는 행동할 수 없다', () => {
    const state = started();
    const res = applyPlayerAction(state, { type: 'pass', seat: 1, turnIndex: state.public.turnIndex }, 1_000);
    expect(res.error).toBeTruthy();
    expect(res.state).toBe(state);
  });

  it('회전은 시계 방향이고 한 바퀴를 넘기면 처음으로 돌아온다', () => {
    let state = started();
    state.public.muzzle = 5;
    state = act(state, { type: 'rotate_1', seat: 0, turnIndex: state.public.turnIndex });
    expect(state.public.muzzle).toBe(0);
    expect(state.secret.credits[0]).toBe(13);
    const turn = state.public.turnIndex;
    state.public.currentTurn = 1;
    state.public.muzzle = 5;
    state = act(state, { type: 'rotate_2', seat: 1, turnIndex: turn });
    expect(state.public.muzzle).toBe(1);
    expect(state.secret.credits[1]).toBe(12);
    expect(state.public.lastEvent?.kind).toBe('rotate');
  });

  it('패스는 크레딧을 쓰지 않고 비공개 행동으로 보인다', () => {
    const state = act(started(), { type: 'pass', seat: 0, turnIndex: 1 });
    expect(state.secret.credits[0]).toBe(16);
    expect(state.public.lastEvent?.kind).toBe('private_action');
    expect(state.public.currentTurn).toBe(1);
  });
});

describe('조작', () => {
  it('1에서 3만 낼 수 있고 6이 차면 넘친 값은 사라진 뒤 교환한다', () => {
    let state = started();
    state = act(state, { type: 'tamper', seat: 0, turnIndex: state.public.turnIndex, amount: 3 });
    expect(state.secret.tamperPool).toBe(3);
    expect(state.public.pendingSwapSeat).toBeNull();
    state = act(state, { type: 'tamper', seat: 1, turnIndex: state.public.turnIndex, amount: 2 });
    expect(state.secret.tamperPool).toBe(5);
    state = act(state, { type: 'tamper', seat: 2, turnIndex: state.public.turnIndex, amount: 3 });
    expect(state.secret.tamperPool).toBe(0);
    expect(state.secret.contributions.at(-1)?.excess).toBe(2);
    expect(state.public.pendingSwapSeat).toBe(2);
    expect(state.public.phase).toBe('playing');
    expect(state.public.lastEvent?.kind).toBe('private_action');
    const rejected = applyPlayerAction(state, { type: 'pass', seat: 2, turnIndex: state.public.turnIndex }, 1_000);
    expect(rejected.error).toBeTruthy();
    const before = [...state.public.publicChambers];
    state = act(state, { type: 'tamper_swap', seat: 2, turnIndex: state.public.turnIndex, chambers: [0, 1] });
    expect(state.public.pendingSwapSeat).toBeNull();
    expect(state.public.publicChambers).toEqual(before);
    expect(state.privates[2].seen.some((s) => s.kind === 'tamper_swap')).toBe(true);
    expect(state.privates[0].seen.some((s) => s.kind === 'tamper_swap')).toBe(false);
  });

  it('한쪽에만 탄환이 있으면 바뀌고 같으면 그대로이며 공개 정보는 낡는다', () => {
    let state = started();
    state = act(state, {
      type: 'public_investigate',
      seat: 0,
      turnIndex: state.public.turnIndex,
      chambers: [0, 1],
    });
    const shown = [...state.public.publicChambers];
    state.secret.chambers[0] = true;
    state.secret.chambers[1] = false;
    state.secret.tamperPool = 5;
    state.secret.credits[0] = 10;
    state.public.currentTurn = 0;
    state.public.phase = 'playing';
    state.public.pendingSwapSeat = null;
    state = act(state, { type: 'tamper', seat: 0, turnIndex: state.public.turnIndex, amount: 1 });
    state = act(state, { type: 'tamper_swap', seat: 0, turnIndex: state.public.turnIndex, chambers: [0, 1] });
    expect(state.secret.chambers[0]).toBe(false);
    expect(state.secret.chambers[1]).toBe(true);
    expect(state.privates[0].lastResult?.changed).toBe(true);
    expect(state.public.publicChambers[0]).toBe(shown[0]);
    expect(state.public.publicChambers[1]).toBe(shown[1]);

    state.secret.chambers[2] = false;
    state.secret.chambers[3] = false;
    state.secret.tamperPool = 5;
    state.secret.credits[state.public.currentTurn] = 10;
    state.public.phase = 'playing';
    const seat = state.public.currentTurn;
    state = act(state, { type: 'tamper', seat, turnIndex: state.public.turnIndex, amount: 1 });
    state = act(state, { type: 'tamper_swap', seat, turnIndex: state.public.turnIndex, chambers: [2, 3] });
    expect(state.secret.chambers[2]).toBe(false);
    expect(state.secret.chambers[3]).toBe(false);
    expect(state.privates[seat].lastResult?.changed).toBe(false);
  });

  it('한 번에 4개나 6개는 내지 못한다', () => {
    const state = started();
    expect(applyPlayerAction(state, { type: 'tamper', seat: 0, turnIndex: state.public.turnIndex, amount: 4 }, 0).error).toBeTruthy();
    expect(applyPlayerAction(state, { type: 'tamper', seat: 0, turnIndex: state.public.turnIndex, amount: 6 }, 0).error).toBeTruthy();
  });

  it('교환으로 6이 모인 뒤 세 모둠이 바닥나면 교환이 끝난 다음에 격발한다', () => {
    let state = started();
    state.secret.credits = [0, 0, 1, 16, 16, 16];
    state.public.seats[0].broke = true;
    state.public.seats[1].broke = true;
    state.secret.tamperPool = 5;
    state.public.currentTurn = 2;
    state.public.turnIndex = 9;
    state.public.phase = 'playing';
    state.privates[2].credits = 1;
    state = act(state, { type: 'tamper', seat: 2, turnIndex: 9, amount: 1 });
    expect(state.public.phase).toBe('playing');
    expect(state.public.pendingSwapSeat).toBe(2);
    expect(state.secret.credits[2]).toBe(0);
    state = act(state, { type: 'tamper_swap', seat: 2, turnIndex: 9, chambers: [0, 1] });
    expect(state.public.phase).toBe('firing');
  });
});

describe('차례, 시간, 종료', () => {
  it('여섯 번이 지나면 선 플레이어가 시계 방향으로 옮아 간다', () => {
    let state = started();
    for (let i = 0; i < 6; i++) {
      expect(state.public.currentTurn).toBe(i);
      state = act(state, { type: 'pass', seat: state.public.currentTurn, turnIndex: state.public.turnIndex });
    }
    expect(state.public.round).toBe(2);
    expect(state.public.firstPlayer).toBe(1);
    expect(state.public.currentTurn).toBe(1);
  });

  it('크레딧이 0인 모둠은 차례가 오면 비공개 자동 패스한다', () => {
    let state = started();
    state.secret.credits[1] = 0;
    state.public.seats[1].broke = true;
    state = act(state, { type: 'pass', seat: 0, turnIndex: state.public.turnIndex });
    expect(state.public.currentTurn).toBe(2);
    expect(state.public.lastEvent?.seat).toBe(1);
    expect(state.public.lastEvent?.kind).toBe('private_action');
    expect(state.secret.credits[1]).toBe(0);
    expect(state.secret.credits[0]).toBe(16);
  });

  it('45초가 지나면 크레딧 없이 시간 초과 패스가 공개된다', () => {
    const state = started(() => 0, 1_000);
    expect(applyTimeout(state, 1_000 + TURN_MS - 1)).toBe(state);
    const next = applyTimeout(state, 1_000 + TURN_MS);
    expect(next.secret.credits[0]).toBe(16);
    expect(next.public.lastEvent?.kind).toBe('timeout_pass');
    expect(next.public.currentTurn).toBe(1);
  });

  it('일시정지하면 행동이 멈추고 연장은 남은 시간에 더해진다', () => {
    let state = started(() => 0, 1_000);
    state = pauseGame(state, 5_000);
    expect(state.public.phase).toBe('paused');
    expect(state.public.pausedRemainingMs).toBe(TURN_MS - 4_000);
    expect(applyPlayerAction(state, { type: 'pass', seat: 0, turnIndex: state.public.turnIndex }, 5_000).error).toBeTruthy();
    state = extendTurn(state, 30_000);
    expect(state.public.pausedRemainingMs).toBe(TURN_MS - 4_000 + 30_000);
    state = resumeGame(state, 9_000);
    expect(state.public.phase).toBe('playing');
    expect(state.public.turnEndsAt).toBe(9_000 + TURN_MS - 4_000 + 30_000);
    expect(state.privates[0].canAct).toBe(true);
  });

  it('강제 패스는 크레딧을 쓰지 않고 교실 화면에 보인다', () => {
    const state = forcePass(started(), 2_000);
    expect(state.secret.credits[0]).toBe(COSTS.startingCredits);
    expect(state.public.lastEvent?.kind).toBe('force_pass');
    expect(state.public.currentTurn).toBe(1);
  });

  it('세 모둠이 크레딧을 다 쓰면 총구부터 격발하고 탄환 2자리가 아웃된다', () => {
    let state = started(() => 0.25, 5_000);
    const muzzleAtStart = state.public.muzzle;
    let guard = 0;
    let now = 5_000;
    while (state.public.phase === 'playing' && guard < 80) {
      const seat = state.public.currentTurn;
      const turnIndex = state.public.turnIndex;
      if (state.public.pendingSwapSeat != null) {
        state = act(state, { type: 'tamper_swap', seat, turnIndex, chambers: [0, 1] }, now);
      } else if (seat <= 2 && state.secret.credits[seat] >= 4) {
        state = act(state, { type: 'rotate_2', seat, turnIndex }, now);
      } else if (seat <= 2 && state.secret.credits[seat] > 0) {
        state = act(state, { type: 'public_investigate', seat, turnIndex, chambers: [0, 1] }, now);
      } else {
        state = act(state, { type: 'pass', seat, turnIndex }, now);
      }
      now += 1_000;
      guard += 1;
    }
    expect(state.public.phase).toBe('firing');
    expect(state.secret.credits.filter((c) => c <= 0).length).toBeGreaterThanOrEqual(3);
    expect(state.public.lastEvent?.kind).toBe('rotate');
    expect(state.public.firing?.order[0]).toBe(state.public.muzzle);
    expect(state.public.muzzle).toBe((muzzleAtStart + (4 * 2 * 3)) % 6);
    for (let i = 0; i < 6; i++) state = advanceFiring(state);
    expect(state.public.phase).toBe('ended');
    expect(state.public.firing?.eliminated).toHaveLength(2);
    expect(state.public.firing?.survivors).toHaveLength(4);
    for (let i = 0; i < 6; i++) {
      const out = state.public.firing!.eliminated.includes(i);
      expect(out).toBe(state.secret.chambers[i]);
      expect(state.public.stars[i]).toBe(out ? 0 : 1);
    }
    expect(state.public.firing?.order[0]).toBe(state.public.muzzle);
    for (let i = 0; i < 6; i++) {
      expect(state.public.firing?.order[i]).toBe((state.public.muzzle + i) % 6);
    }
  });
});

describe('자리 아이콘', () => {
  it('고르지 않으면 자리 번호 아이콘이 기본이다', () => {
    const room = createRoom('4400');
    expect(room.public.seats.map((seat) => seat.icon)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(ICON_COUNT).toBe(18);
  });

  it('대기실에서 빈 아이콘으로 바꿀 수 있다', () => {
    const room = createRoom('4401');
    const picked = chooseSeatIcon(room, 1, 12);
    expect(picked.error).toBeUndefined();
    expect(picked.state.public.seats[1].icon).toBe(12);
    expect(picked.state.public.seats.map((seat) => seat.icon)).toEqual([1, 12, 3, 4, 5, 6]);
  });

  it('이미 쓰인 아이콘은 나중에 고른 쪽이 거절된다', () => {
    let state = createRoom('4402');
    state = chooseSeatIcon(state, 0, 7).state;
    const late = chooseSeatIcon(state, 3, 7);
    expect(late.error).toMatch(/먼저/);
    expect(late.state.public.seats[3].icon).toBe(4);
    expect(late.state.public.seats[0].icon).toBe(7);
    const freed = chooseSeatIcon(late.state, 3, 1);
    expect(freed.error).toBeUndefined();
    expect(freed.state.public.seats[3].icon).toBe(1);
  });

  it('시작한 뒤에는 아이콘을 바꿀 수 없다', () => {
    const state = started();
    const res = chooseSeatIcon(state, 0, 9);
    expect(res.error).toMatch(/대기실/);
    expect(res.state.public.seats[0].icon).toBe(1);
  });

  it('자리를 비우면 그 아이콘을 다른 모둠이 고를 수 있다', () => {
    let state = readyRoom();
    state = chooseSeatIcon(state, 2, 18).state;
    state = releaseSeat(state, 2);
    expect(state.public.seats[2].icon).not.toBe(18);
    const again = chooseSeatIcon(state, 4, 18);
    expect(again.error).toBeUndefined();
    expect(again.state.public.seats[4].icon).toBe(18);
  });

  it('없는 번호는 거절한다', () => {
    const room = createRoom('4403');
    expect(chooseSeatIcon(room, 0, 0).error).toBeTruthy();
    expect(chooseSeatIcon(room, 0, 19).error).toBeTruthy();
  });
});

describe('모둠 이름', () => {
  it('앞뒤 공백을 정리하고 비어 있으면 기본 이름으로 되돌린다', () => {
    let state = createRoom('4500');
    state = renameSeat(state, 0, '  달  빛  ').state;
    expect(state.public.seats[0].name).toBe('달 빛');
    state = renameSeat(state, 0, '   ').state;
    expect(state.public.seats[0].name).toBe('1모둠');
    expect(NAME_MAX).toBe(8);
  });

  it('8글자까지 받고 더 긴 이름과 제어문자는 거절한다', () => {
    const room = createRoom('4501');
    expect(validateSeatName('가나다라마바사아', 0)).toEqual({ name: '가나다라마바사아' });
    expect(renameSeat(room, 0, '가나다라마바사아자').error).toMatch(/8글자/);
    expect(renameSeat(room, 0, '달빛\n모둠').error).toMatch(/쓸 수 없는/);
    expect(room.public.seats[0].name).toBe('1모둠');
  });

  it('같은 이름은 나중에 정한 쪽이 거절된다', () => {
    let state = createRoom('4502');
    state = renameSeat(state, 0, '달빛').state;
    const late = renameSeat(state, 2, '달빛');
    expect(late.error).toMatch(/먼저/);
    expect(late.state.public.seats[2].name).toBe('3모둠');
    expect(late.state.public.seats[0].name).toBe('달빛');
  });

  it('시작한 뒤에는 이름을 바꿀 수 없다', () => {
    const state = started();
    const res = renameSeat(state, 1, '푸른');
    expect(res.error).toMatch(/대기실/);
    expect(res.state.public.seats[1].name).toBe('2모둠');
  });
});
