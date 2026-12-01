import { describe, expect, it } from 'vitest';
import { applyPlayerAction, buildPrivate, createRoom, joinSeat, returnToLobby, SAVED_MORNING_TEXT, setConfig, setSeatReady, skipPhase, startGame } from './engine';
import type { GameState } from './types';

function seeded(seed = 1) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647), (s - 1) / 2147483646);
}
function room(n: number, config = { mafia: 1, police: 1, doctor: 1 }): GameState {
  let state = createRoom('4321');
  for (let i = 0; i < n; i++) {
    state = joinSeat(state, i, `tok-${i}`, `${i + 1}번`).state;
    state = setSeatReady(state, i, true).state;
  }
  return setConfig(state, config).state;
}
const seatsOf = (state: GameState, role: string) => state.secret.roles.flatMap((r, i) => (r === role ? [i] : []));
function toNight(state: GameState, now: number): GameState {
  let next = state;
  for (let i = 0; i < 6 && next.public.phase !== 'night'; i++) next = skipPhase(next, now, () => 0.99);
  return next;
}
const pick = (state: GameState, seat: number, target: number, now: number) => {
  const res = applyPlayerAction(state, { type: 'night', seat, target }, now);
  if (res.error) throw new Error(res.error);
  return res.state;
};

describe('의사', () => {
  it('마피아가 쏜 사람을 의사가 지키면 살아나고, 의사 본인만 누구를 살렸는지 안다', () => {
    const now = 5_000_000;
    let state = startGame(room(6), seeded(3), now).state;
    const mafia = seatsOf(state, 'mafia')[0];
    const doctor = seatsOf(state, 'doctor')[0];
    const victim = seatsOf(state, 'citizen')[0];
    state = toNight(state, now);
    // 투표에서 아무도 안 떠나게(전원 기권 처리됨) 했으므로 6명 그대로
    expect(state.public.phase).toBe('night');
    state = pick(state, mafia, victim, now);
    state = pick(state, doctor, victim, now);
    state = skipPhase(state, now, () => 0);
    expect(state.public.phase).toBe('morning');
    expect(state.public.seats[victim].alive).toBe(true);
    expect(state.public.morningText).toBe(SAVED_MORNING_TEXT);
    expect(buildPrivate(state, doctor).morningCard?.detail).toMatch(/살렸어요/);
    expect(buildPrivate(state, victim).morningCard?.detail).not.toMatch(/살렸어요/);
  });

  it('어젯밤 지킨 사람은 다음 밤에 고를 수 없다고 바로 알리고, 의사는 자기 자신도 지킬 수 있다', () => {
    const now = 5_000_000;
    let state = startGame(room(7, { mafia: 1, police: 1, doctor: 1 }), seeded(5), now).state;
    const mafia = seatsOf(state, 'mafia')[0];
    const doctor = seatsOf(state, 'doctor')[0];
    const victim = seatsOf(state, 'citizen')[0];
    state = toNight(state, now);
    state = pick(state, doctor, victim, now);
    state = skipPhase(state, now, () => 0);
    // 지령 판정·룰렛이 끼지 않게 지령을 비운다.
    state.secret.directive = null;
    state = toNight(state, now);
    expect(state.public.phase).toBe('night');
    const again = applyPlayerAction(state, { type: 'night', seat: doctor, target: victim }, now);
    expect(again.error).toMatch(/어젯밤 지킨 사람/);
    expect(buildPrivate(state, doctor).blockedTarget).toBe(victim);
    // 자기 자신 지키기
    state = pick(state, mafia, doctor, now);
    state = pick(state, doctor, doctor, now);
    state = skipPhase(state, now, () => 0);
    expect(state.public.seats[doctor].alive).toBe(true);
    expect(state.public.morningText).toBe(SAVED_MORNING_TEXT);
  });

  it('의사가 다른 사람을 지키면 마피아가 쏜 사람은 사라진다', () => {
    const now = 5_000_000;
    let state = startGame(room(6), seeded(9), now).state;
    const mafia = seatsOf(state, 'mafia')[0];
    const doctor = seatsOf(state, 'doctor')[0];
    const [victim, other] = seatsOf(state, 'citizen');
    state = toNight(state, now);
    state = pick(state, mafia, victim, now);
    state = pick(state, doctor, other, now);
    state = skipPhase(state, now, () => 0);
    expect(state.public.seats[victim].alive).toBe(false);
  });
});

describe('다시 하기', () => {
  it('지난 판 기록(직업·동료·지령·의심)은 지우고, 직업 횟수만 넘긴다', () => {
    const now = 5_000_000;
    let state = startGame(room(8, { mafia: 2, police: 1, doctor: 1 }), seeded(2), now).state;
    const lobby = returnToLobby(state);
    expect(lobby.secret.roles.every((r) => r == null)).toBe(true);
    expect(lobby.secret.directive).toBeNull();
    for (let i = 0; i < 8; i++) {
      const view = buildPrivate(lobby, i);
      expect(view.role).toBeNull();
      expect(view.fellows).toEqual([]);
      expect(view.directive).toBeNull();
    }
    expect(Object.keys(lobby.secret.roleHistory ?? {})).toHaveLength(8);
    let next = lobby;
    for (let i = 0; i < 8; i++) next = setSeatReady(next, i, true).state;
    next = startGame(next, seeded(4), now).state;
    // 새 판 마피아의 동료는 새 판 마피아뿐이다.
    for (const m of seatsOf(next, 'mafia')) {
      const fellows = buildPrivate(next, m).fellows.map((f) => f.seat).sort();
      expect(fellows).toEqual(seatsOf(next, 'mafia').sort());
    }
    void state;
  });

  it('여러 판을 하면 마피아를 골고루 맡는다', () => {
    const rng = seeded(11);
    let state = room(8, { mafia: 2, police: 1, doctor: 1 });
    const count = Array(8).fill(0);
    for (let game = 0; game < 8; game++) {
      state = startGame(state, rng, 1_000_000 + game).state;
      for (const m of seatsOf(state, 'mafia')) count[m] += 1;
      state = returnToLobby(state);
      for (let i = 0; i < 8; i++) state = setSeatReady(state, i, true).state;
    }
    // 8판 × 2명 = 16번을 8명이 나눠 맡으면 모두 정확히 2번
    expect(count).toEqual(Array(8).fill(2));
  });
});

describe('나가기', () => {
  it('게임 중에 나가면 그 자리를 AI가 이어받고, 직업과 생사는 그대로다', async () => {
    const { handOverToBot, isBotSeat, runBots } = await import('./bots');
    const now = 5_000_000;
    let state = startGame(room(6), seeded(7), now).state;
    const role = state.secret.roles[2];
    state = handOverToBot(state, 2);
    expect(isBotSeat(state, 2)).toBe(true);
    expect(state.secret.roles[2]).toBe(role);
    expect(state.public.seats[2].alive).toBe(true);
    expect(state.public.seats[2].name).toMatch(/\(AI\)$/);
    // AI가 그 자리로 계속 행동한다.
    let t = now;
    const rng = seeded(21);
    for (let i = 0; i < 1000 && state.public.nextReady[2] !== true; i++) state = runBots(state, (t += 250), rng);
    expect(state.public.nextReady[2]).toBe(true);
  });
});
