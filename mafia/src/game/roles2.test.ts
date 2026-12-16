import { describe, expect, it } from 'vitest';
import {
  applyPlayerAction,
  buildPrivate,
  createRoom,
  BLACKOUT_LATE_GRACE_MS,
  BLACKOUT_MAX_MS,
  BLACKOUT_MIN_MS,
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
    // 조사를 누르기 전에는 결과가 없다.
    expect(buildPrivate(state, det).pairCheck).toBeNull();
    state = act(state, det, NIGHT_CONFIRM_TARGET);
    expect(buildPrivate(state, det).nightCard?.detail).toMatch(/다른 편/);
    // 조사를 누른 그 자리에서(밤이 끝나기 전에) 결과와 수첩 기록을 받는다.
    expect(state.public.phase).toBe('night');
    const now = buildPrivate(state, det);
    expect(now.pairCheck?.same).toBe(false);
    expect([now.pairCheck?.a, now.pairCheck?.b].sort()).toEqual([god, town[0]].sort());
    expect(now.pairChecks).toHaveLength(1);
    // 다른 사람은 탐정의 결과를 보지 못한다.
    expect(buildPrivate(state, town[1]).pairCheck ?? null).toBeNull();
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

  it('연인을 잃고 슬픔에 떠나도 복수 3초가 열린다(투표·밤 모두)', () => {
    // 투표로 연인이 쫓겨날 때
    let state = begin(8, { mafia: 2, police: 0, doctor: 0, avenger: 1 });
    const av = seatsOf(state, 'avenger')[0];
    const friend = state.public.seats.findIndex((s, i) => s.joined && i !== av && state.secret.roles[i] === 'citizen');
    state.secret.lovers = [friend, av];
    state = toVote(state);
    for (const seat of state.public.seats.flatMap((s, i) => (s.alive && i !== friend ? [i] : []))) state = act(state, seat, friend, 'vote');
    state = skipPhase(state, NOW, zero);
    state = skipPhase(state, NOW, zero);
    expect(state.public.seats[av].alive).toBe(false);
    expect(state.public.revenge?.seat).toBe(av);
    expect(buildPrivate(state, av).revengeAsk).toBe(true);

    // 밤에 연인이 당할 때
    let night = begin(8, { mafia: 2, police: 0, doctor: 0, avenger: 1 });
    const av2 = seatsOf(night, 'avenger')[0];
    const friend2 = night.public.seats.findIndex((s, i) => s.joined && i !== av2 && night.secret.roles[i] === 'citizen');
    night.secret.lovers = [friend2, av2];
    for (const m of seatsOf(night, 'mafia')) night = act(night, m, friend2);
    night = skipPhase(night, NOW, zero);
    expect(night.public.seats[av2].alive).toBe(false);
    expect(night.public.revenge?.seat).toBe(av2);
    expect(buildPrivate(night, av2).revengeAsk).toBe(true);
  });

  it('AI 복수의 화신도 3초 안에 스스로 데려간다', async () => {
    const { runBots } = await import('./bots');
    let state = begin(8, { mafia: 2, police: 0, doctor: 0, avenger: 1 });
    const av = seatsOf(state, 'avenger')[0];
    state.seatTokens[av] = 'ai:avenger';
    for (const m of seatsOf(state, 'mafia')) state = act(state, m, av);
    state = skipPhase(state, NOW, zero);
    expect(state.public.revenge?.seat).toBe(av);
    let rnd = 0.37;
    const rng = () => (rnd = (rnd * 9301 + 49297) % 233280 / 233280);
    for (let t = 100; t < REVENGE_MS; t += 100) state = runBots(state, NOW + t, rng);
    expect(state.secret.revenge?.target ?? null).not.toBeNull();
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

  it('폭풍·만찬', () => {
    let state = begin(8, { mafia: 2, police: 0, doctor: 0 }, 'day');
    expect(state.public.event).toBeNull();
    // 둘째 날은 반드시 정전이라, 셋째 날 이벤트를 차례로 시험한다.
    const atDay2 = (kind: 'blackout' | 'storm' | 'feast') => {
      let s = structuredClone(state);
      s = skipPhase(s, NOW, zero); // 투표
      s = skipPhase(s, NOW, zero); // 표 없음 → 밤
      expect(s.public.phase).toBe('night');
      s = skipPhase(s, NOW, zero); // 둘째 날(정전)
      expect(s.public.event?.kind).toBe('blackout');
      s.public.blackout = null;
      s.secret.blackout = null;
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
  });
});

describe('둘째 날은 반드시 정전', () => {
  it('판이 달라도(flavor) 둘째 날 낮에는 정전이 예고되고, 셋째 날부터는 섞여 나온다', () => {
    let base = begin(8, { mafia: 2, police: 0, doctor: 0 }, 'day');
    base = skipPhase(base, NOW, zero);
    base = skipPhase(base, NOW, zero);
    expect(base.public.phase).toBe('night');
    const kinds3 = new Set<string>();
    for (let f = 0; f < 200; f++) {
      base.secret.flavor = f;
      let day2 = skipPhase(structuredClone(base), NOW, zero);
      expect(day2.public.day).toBe(2);
      expect(day2.public.event?.kind).toBe('blackout');
      expect(day2.secret.blackout?.at).toBeGreaterThan(NOW);
      day2.public.blackout = null;
      day2.secret.blackout = null;
      day2 = skipPhase(day2, NOW, zero);
      day2 = skipPhase(day2, NOW, zero);
      const day3 = skipPhase(day2, NOW, zero);
      expect(day3.public.day).toBe(3);
      kinds3.add(day3.public.event?.kind ?? 'none');
    }
    expect(kinds3.size).toBeGreaterThan(1);
  });
});

describe('정전(암전·암살)', () => {
  /** 둘째 날 낮을 정전으로 연다. */
  function blackoutDay(patch: ConfigPatch = {}): GameState {
    let base = begin(8, { mafia: 2, police: 0, doctor: 0, ...patch }, 'day');
    base = skipPhase(base, NOW, zero);
    base = skipPhase(base, NOW, zero);
    for (let f = 0; f < 400; f++) {
      base.secret.flavor = f;
      const next = skipPhase(structuredClone(base), NOW, zero);
      if (next.public.event?.kind === 'blackout') return next;
    }
    throw new Error('no blackout');
  }
  function darkOf(state: GameState): { state: GameState; at: number } {
    const at = state.secret.blackout!.at;
    expect(at).toBeGreaterThan(NOW);
    const next = tick(state, at, zero);
    expect(next.public.blackout?.state).toBe('dark');
    const len = next.public.blackout!.lightAt - at;
    expect(len).toBeGreaterThanOrEqual(BLACKOUT_MIN_MS);
    expect(len).toBeLessThanOrEqual(BLACKOUT_MAX_MS);
    return { state: next, at };
  }

  it('어둠 속에서 마피아 전원이 같은 사람을 겨누면 총성, 불이 들어오면 빈자리가 보인다', () => {
    const { state: dark, at } = darkOf(blackoutDay());
    const mafia = seatsOf(dark, 'mafia');
    const town = dark.public.seats.flatMap((s, i) => (s.alive && dark.secret.roles[i] !== 'mafia' ? [i] : []));
    expect(buildPrivate(dark, mafia[0]).blackout?.mode).toBe('aim');
    expect(buildPrivate(dark, town[0]).blackout?.mode).toBe('hide');
    // 정전 중에는 낮 시간이 끝나도 투표로 넘어가지 않는다.
    expect(tick(dark, dark.public.phaseEndsAt! + 1, zero).public.phase).toBe('day');
    let s = act(dark, mafia[0], town[1], 'night', at + 100);
    expect(s.public.blackout?.shotAt ?? null).toBeNull();
    // 같은 편 마피아도 서로 누구를 겨눴는지 모른다.
    expect(buildPrivate(s, mafia[1]).blackout?.mates).toEqual([]);
    s = act(s, mafia[1], town[1], 'night', at + 200);
    expect(s.public.blackout?.shotAt).toBe(at + 200);
    s = tick(s, s.public.blackout!.lightAt, zero);
    expect(s.public.blackout?.state).toBe('light');
    expect(s.public.seats[town[1]].alive).toBe(false);
    expect(s.public.subcaption).toContain(s.public.seats[town[1]].name + ' 님의 자리가 비어 있습니다');
    // 어둠 속에서 누른 손이 불 켜진 직후에 닿은 것은 총이 뜨지 않는다.
    s = act(s, mafia[0], town[2], 'night', s.public.blackout!.lightAt + 100);
    expect(s.public.guns ?? []).toEqual([]);
    // 불이 들어온 뒤 늦게(2초 안) 마피아가 누르면 그 마피아 초상화에 총.
    // 폰 화면이 어두울 때 누른 손은 통신이 늦어 한참 뒤에 닿아도 총을 숨겨 준다.
    const darkLate = applyPlayerAction(s, { type: 'night', seat: mafia[0], target: town[2], dark: true }, s.public.blackout!.lightAt + 1500);
    expect(darkLate.state.public.guns ?? []).toEqual([]);
    s = act(s, mafia[0], town[2], 'night', s.public.blackout!.lightAt + BLACKOUT_LATE_GRACE_MS + 100);
    expect(s.public.guns).toEqual([mafia[0]]);
    s = tick(s, s.public.blackout!.closeAt, zero);
    expect(s.public.blackout).toBeNull();
    expect(s.public.guns).toEqual([mafia[0]]);
  });

  it('정전 총에 복수의 화신이 쓰러져도 불이 들어오자마자 복수 3초가 열린다', () => {
    const { state: dark, at } = darkOf(blackoutDay({ avenger: 1 }));
    const av = seatsOf(dark, 'avenger')[0];
    const mafia = seatsOf(dark, 'mafia');
    let s = act(dark, mafia[0], av, 'night', at + 100);
    s = act(s, mafia[1], av, 'night', at + 150);
    s = tick(s, s.public.blackout!.lightAt, zero);
    expect(s.public.seats[av].alive).toBe(false);
    expect(s.public.revenge?.seat).toBe(av);
    expect(buildPrivate(s, av).revengeAsk).toBe(true);
    s = act(s, av, mafia[0], 'vote', s.public.blackout?.lightAt ?? at + 200);
    expect(s.secret.revenge?.target).toBe(mafia[0]);
  });

  it('숨은 사람은 25% 확률로 빗나가고, 아무것도 안 누르면 그대로 맞는다', () => {
    const { state: dark, at } = darkOf(blackoutDay());
    const mafia = seatsOf(dark, 'mafia');
    const target = dark.public.seats.findIndex((s, i) => s.alive && dark.secret.roles[i] !== 'mafia');
    const hidden = act(dark, target, 2, 'night', at + 50);
    let miss = 0;
    for (let k = 0; k < 200; k++) {
      let s = act(hidden, mafia[0], target, 'night', at + 100 + k);
      s = act(s, mafia[1], target, 'night', at + 100 + k);
      if (!s.secret.blackout!.shot!.hit) miss++;
    }
    expect(miss).toBeGreaterThan(25);
    expect(miss).toBeLessThan(80);
    let s = act(dark, mafia[0], target, 'night', at + 100);
    s = act(s, mafia[1], target, 'night', at + 100);
    expect(s.secret.blackout!.shot!.hit).toBe(true);
  });

  it('선생님이 정전 중에 넘기면 불을 켜고 투표로 간다. 개표는 평소처럼 하나씩', () => {
    const { state: dark } = darkOf(blackoutDay());
    const vote = skipPhase(dark, NOW + 1, zero);
    expect(vote.public.phase).toBe('vote');
    expect(vote.public.blackout).toBeNull();
    const alive = vote.public.seats.flatMap((s, i) => (s.alive ? [i] : []));
    let s = act(vote, alive[0], alive[1], 'vote');
    s = act(s, alive[2], alive[1], 'vote');
    s = skipPhase(s, NOW, zero);
    expect(s.public.phase).toBe('reveal');
    expect(s.public.revealShown ?? 0).toBeLessThan(2);
  });
});

describe('마피아 뒷조사', () => {
  it('낮에 한 판에 한 번, 떠난 사람까지 진짜 직업을 알아내고 마피아끼리 함께 본다', () => {
    let state = begin(8, { mafia: 2, police: 1, doctor: 1 }, 'day');
    const mafia = seatsOf(state, 'mafia');
    const police = seatsOf(state, 'police')[0];
    const doctor = seatsOf(state, 'doctor')[0];
    expect(buildPrivate(state, mafia[0]).dig?.ready).toBe(true);
    expect(buildPrivate(state, police).dig ?? null).toBeNull();
    // 시민은 쓸 수 없고, 같은 편은 조사할 수 없다.
    expect(applyPlayerAction(state, { type: 'vote', seat: police, target: mafia[0] }, NOW).error).toBeTruthy();
    expect(applyPlayerAction(state, { type: 'vote', seat: mafia[0], target: mafia[1] }, NOW).error).toMatch(/같은 편/);
    // 밤 고르기나 정전 창이 늦게 닿은 'night'는 뒷조사로 새지 않는다.
    expect(applyPlayerAction(state, { type: 'night', seat: mafia[0], target: police }, NOW).error).toBeTruthy();
    expect(buildPrivate(state, mafia[0]).dig?.ready).toBe(true);
    // 떠난 사람도 된다.
    state.public.seats[doctor].alive = false;
    state = act(state, mafia[0], doctor, 'vote');
    const mine = buildPrivate(state, mafia[1]).dig;
    expect(mine?.result).toMatchObject({ target: doctor, role: 'doctor' });
    expect(mine?.ready).toBe(false);
    expect(applyPlayerAction(state, { type: 'vote', seat: mafia[1], target: police }, NOW).error).toMatch(/이미/);
  });
});
