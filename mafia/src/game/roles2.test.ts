import { describe, expect, it } from 'vitest';
import {
  applyPlayerAction,
  buildPrivate,
  createRoom,
  FEAST_SILENT_PENALTY,
  joinSeat,
  REVENGE_GRACE_MS,
  REVENGE_MS,
  setConfig,
  setSeatReady,
  skipPhase,
  startGame,
  tick,
  TRUST_START,
} from './engine';
import { NIGHT_CONFIRM_TARGET } from './night';
import type { ConfigPatch } from './engine';
import type { GameState, RoleId } from './types';

const zero = () => 0;
const NOW = 9_000_000;

function begin(count: number, patch: ConfigPatch, startAt: 'day' | 'night' = 'night'): GameState {
  let state = createRoom('1357');
  for (let i = 0; i < count; i++) state = joinSeat(state, i, `tok-${i}`, `학생${i + 1}`).state;
  state = setConfig(state, { rolesCustom: true, ...patch }).state;
  state.public.seats.forEach((seat, index) => {
    if (seat.joined) state = setSeatReady(state, index, true).state;
  });
  const res = startGame(state, zero, NOW, startAt);
  if (res.error) throw new Error(res.error);
  return res.state;
}

function seatsOf(state: GameState, role: RoleId): number[] {
  return state.secret.roles.flatMap((item, index) => (item === role ? [index] : []));
}

function act(state: GameState, seat: number, target: number, type: 'night' | 'vote' = 'night', now = NOW): GameState {
  const res = applyPlayerAction(state, { type, seat, target }, now);
  if (res.error) throw new Error(res.error);
  return res.state;
}

/** 낮까지 넘긴다(밤이면 밤을 끝낸다). */
function toVote(state: GameState): GameState {
  let next = state;
  if (next.public.phase === 'night') next = skipPhase(next, NOW, zero);
  if (next.public.phase === 'day') next = skipPhase(next, NOW, zero);
  return next;
}

describe('탐정', () => {
  it('두 사람을 차례로 골라 같은 편인지 알아낸다. 대부도 진짜 편으로 나온다', () => {
    let state = begin(9, { mafia: 3, police: 0, doctor: 0, detective: 1 });
    const det = seatsOf(state, 'detective')[0];
    expect(det).toBeGreaterThanOrEqual(0);
    const mafia = seatsOf(state, 'mafia');
    const town = state.secret.roles.flatMap((r, i) => (r && r !== 'mafia' && i !== det ? [i] : []));
    const god = state.secret.godfather as number;
    expect(mafia).toContain(god);
    // 자기 자신은 못 고른다.
    expect(applyPlayerAction(state, { type: 'night', seat: det, target: det }, NOW).error).toMatch(/자기 자신/);
    state = act(state, det, god);
    // 하나만 고르고는 확인할 수 없다.
    expect(applyPlayerAction(state, { type: 'night', seat: det, target: NIGHT_CONFIRM_TARGET }, NOW).error).toMatch(/두 사람/);
    state = act(state, det, town[0]);
    expect(buildPrivate(state, det).pick).toBe(god);
    expect(buildPrivate(state, det).pick2).toBe(town[0]);
    state = act(state, det, NIGHT_CONFIRM_TARGET);
    expect(buildPrivate(state, det).nightCard?.detail).toMatch(/다른 편/);
    state = skipPhase(state, NOW, zero);
    const check = buildPrivate(state, det).pairCheck;
    expect(check?.same).toBe(false);
    expect([check?.a, check?.b].sort()).toEqual([god, town[0]].sort());
  });

  it('탐정 수첩에 밤마다 조사한 기록이 모두 남는다', () => {
    let state = begin(9, { mafia: 2, police: 0, doctor: 0, detective: 1 });
    const det = seatsOf(state, 'detective')[0];
    const others = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => i !== det && state.secret.roles[i] !== 'mafia');
    state = act(state, det, others[0]);
    state = act(state, det, others[1]);
    state = skipPhase(state, NOW, zero); // 아침/낮
    while (state.public.phase !== 'night') state = skipPhase(state, NOW, zero);
    expect(buildPrivate(state, det).pairChecks).toHaveLength(1);
    state = act(state, det, others[2]);
    state = act(state, det, others[3]);
    state = skipPhase(state, NOW, zero);
    const list = buildPrivate(state, det).pairChecks ?? [];
    expect(list).toHaveLength(2);
    expect(list[0].same).toBe(true);
    expect(list[1].day).toBeGreaterThan(list[0].day);
  });

  it('고른 사람을 다시 누르면 빠지고, 셋째를 누르면 가장 먼저 고른 사람이 빠진다', () => {
    let state = begin(7, { mafia: 2, police: 0, doctor: 0, detective: 1 });
    const det = seatsOf(state, 'detective')[0];
    const others = [0, 1, 2, 3, 4, 5, 6].filter((i) => i !== det);
    state = act(state, det, others[0]);
    state = act(state, det, others[1]);
    state = act(state, det, others[2]);
    expect([buildPrivate(state, det).pick, buildPrivate(state, det).pick2]).toEqual([others[1], others[2]]);
    state = act(state, det, others[1]);
    expect([buildPrivate(state, det).pick, buildPrivate(state, det).pick2]).toEqual([others[2], null]);
  });
});

describe('대부', () => {
  it('마피아가 3명 이상일 때만 생기고, 경찰 조사에 시민으로 나온다', () => {
    expect(begin(8, { mafia: 2, police: 1, doctor: 0 }).secret.godfather).toBeNull();
    let state = begin(9, { mafia: 3, police: 1, doctor: 0 });
    const god = state.secret.godfather as number;
    const police = seatsOf(state, 'police')[0];
    expect(buildPrivate(state, god).godfather).toBe(true);
    const mate = seatsOf(state, 'mafia').find((s) => s !== god) as number;
    expect(buildPrivate(state, mate).fellows.find((f) => f.seat === god)?.godfather).toBe(true);
    state = act(state, police, god);
    state = act(state, police, NIGHT_CONFIRM_TARGET);
    expect(buildPrivate(state, police).nightCard?.detail).toMatch(/시민/);
    state = skipPhase(state, NOW, zero);
    expect(buildPrivate(state, police).investigation?.mafia).toBe(false);
  });
});

describe('복수의 화신', () => {
  it('투표로 쫓겨나면 3초 안에 한 명을 데려간다(마피아면 알린다)', () => {
    let state = begin(8, { mafia: 2, police: 0, doctor: 0, avenger: 1 });
    const av = seatsOf(state, 'avenger')[0];
    const mafia = seatsOf(state, 'mafia');
    state = toVote(state);
    const voters = state.public.seats.flatMap((s, i) => (s.alive ? [i] : [])).filter((i) => i !== av);
    for (const seat of voters) state = act(state, seat, av, 'vote');
    state = skipPhase(state, NOW, zero); // 표 공개
    state = skipPhase(state, NOW, zero); // 결과
    expect(state.public.seats[av].alive).toBe(false);
    expect(state.public.revenge?.seat).toBe(av);
    expect(state.public.seats[av].deadRole).toBe('avenger');
    expect(buildPrivate(state, av).revengeAsk).toBe(true);
    state = act(state, av, mafia[0], 'vote');
    state = tick(state, NOW + 10, zero);
    expect(state.public.seats[mafia[0]].alive).toBe(false);
    expect(state.public.outcome).toMatch(/복수 성공/);
    expect(state.public.phase).toBe('night');
  });

  it('마피아가 고르기를 마친 순간 바로 복수 3초가 열린다', () => {
    let state = begin(8, { mafia: 2, police: 0, doctor: 0, avenger: 1 });
    const av = seatsOf(state, 'avenger')[0];
    for (const m of seatsOf(state, 'mafia')) {
      state = act(state, m, av);
      state = act(state, m, NIGHT_CONFIRM_TARGET);
    }
    state = tick(state, NOW + 5, zero);
    expect(state.public.seats[av].alive).toBe(false);
    expect(state.public.revenge?.seat).toBe(av);
    expect(state.public.revenge?.endsAt).toBe(NOW + 5 + REVENGE_MS);
    expect(buildPrivate(state, av).revengeAsk).toBe(true);
  });

  it('밤에 당해도 복수하고, 3초가 지나면 아무도 데려가지 못한다', () => {
    let state = begin(8, { mafia: 2, police: 0, doctor: 0, avenger: 1 });
    const av = seatsOf(state, 'avenger')[0];
    for (const m of seatsOf(state, 'mafia')) state = act(state, m, av);
    state = skipPhase(state, NOW, zero);
    expect(state.public.phase).toBe('night');
    expect(state.public.revenge?.seat).toBe(av);
    state = tick(state, NOW + REVENGE_MS + REVENGE_GRACE_MS + 1, zero);
    expect(state.public.phase).toBe('day');
    expect(state.public.morningText).toMatch(/아무도 데려가지 못했습니다/);
  });
});

describe('결선 투표', () => {
  it('3표 이상 동률이면 후보끼리 다시 투표하고, 가장 많이 받은 사람이 떠난다', () => {
    let state = begin(8, { mafia: 2, police: 0, doctor: 0 });
    state = toVote(state);
    const alive = state.public.seats.flatMap((s, i) => (s.alive ? [i] : []));
    const [a, b] = [alive[0], alive[1]];
    const rest = alive.slice(2);
    rest.slice(0, 3).forEach((seat) => (state = act(state, seat, a, 'vote')));
    rest.slice(3, 6).forEach((seat) => (state = act(state, seat, b, 'vote')));
    state = skipPhase(state, NOW, zero);
    state = skipPhase(state, NOW, zero);
    expect(state.public.phase).toBe('vote');
    expect(state.public.runoff?.cands.sort()).toEqual([a, b].sort());
    expect(applyPlayerAction(state, { type: 'vote', seat: rest[0], target: rest[1] }, NOW).error).toMatch(/후보/);
    state = act(state, rest[0], a, 'vote');
    state = act(state, rest[1], a, 'vote');
    state = act(state, rest[2], b, 'vote');
    state = skipPhase(state, NOW, zero);
    state = skipPhase(state, NOW, zero);
    expect(state.public.seats[a].alive).toBe(false);
    expect(state.public.runoff).toBeNull();
  });
});

describe('마지막 밤 카운트다운 · 저택 이벤트', () => {
  it('마피아가 한 발짝 앞이면 투표 시간이 절반이 된다', () => {
    let state = begin(5, { mafia: 2, police: 0, doctor: 0 });
    // 2 대 3: 시민이 한 명만 더 줄면 마피아가 따라잡는다.
    state = toVote(state);
    expect(state.public.lastStand).toBe(true);
    expect(state.public.phaseDurationMs).toBe(state.public.config.voteSeconds * 500);
  });

  it('정전·폭풍·만찬', () => {
    let state = begin(8, { mafia: 2, police: 0, doctor: 0 }, 'day');
    expect(state.public.event).toBeNull();
    // 둘째 날 이벤트를 차례로 시험한다.
    const atDay2 = (kind: 'blackout' | 'storm' | 'feast') => {
      let s = structuredClone(state);
      s = skipPhase(s, NOW, zero); // 투표
      s = skipPhase(s, NOW, zero); // 표 없음 → 밤
      expect(s.public.phase).toBe('night');
      for (let f = 0; f < 400; f++) {
        s.secret.flavor = f;
        const next = skipPhase(structuredClone(s), NOW, zero);
        if (next.public.event?.kind === kind) return next;
      }
      throw new Error(`no ${kind}`);
    };
    const storm = atDay2('storm');
    expect(storm.public.phaseDurationMs).toBe(Math.round(storm.public.config.daySeconds * 1000 * 0.6));
    const feast = atDay2('feast');
    const human = feast.public.seats.findIndex((s) => s.alive);
    const voting = skipPhase(feast, NOW, zero);
    expect(voting.public.trust?.[human]).toBe(TRUST_START - FEAST_SILENT_PENALTY);
    let dark = skipPhase(atDay2('blackout'), NOW, zero);
    const alive = dark.public.seats.flatMap((s, i) => (s.alive ? [i] : []));
    dark = act(dark, alive[0], alive[1], 'vote');
    dark = act(dark, alive[2], alive[1], 'vote');
    dark = skipPhase(dark, NOW, zero);
    expect(dark.public.phase).toBe('reveal');
    expect(dark.public.revealShown).toBe(2);
    expect(dark.public.voteCounts?.[0]?.count).toBe(2);
  });
});
