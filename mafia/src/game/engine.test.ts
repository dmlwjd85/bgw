import { describe, expect, it } from 'vitest';
import { DIRECTIVE_KINDS } from './directives';
import {
  ICON_COUNT,
  MIN_PLAYERS,
  NAME_MAX,
  SEAT_COUNT,
  applyPlayerAction,
  applyRecommendation,
  applySuspectPick,
  buildDossier,
  buildMafiaBoard,
  buildPrivate,
  chooseSeatIcon,
  citizenCount,
  createRoom,
  joinSeat,
  publicSnapshot,
  recommendRoles,
  createClassicRoom,
  releaseSeat,
  renameSeat,
  returnToLobby,
  roleWarning,
  setConfig,
  setSeatReady,
  skipPhase,
  startBlockReason,
  startGame,
  tick,
  hydrateGameState,
  forceAdvance,
  validateSeatName,
  ABSTAIN_TARGET,
  SAVED_MORNING_TEXT,
  DAY_SUBCAPTION,
  FIRST_DAY_EXTRA_MS,
  nextAgreeTally,
} from './engine';
import { recommendRoles as recommendFromRoles } from './roles';
import { MANOR } from './trial';
import { DETECTIVE_KING } from './guess';
import { NIGHT_CAPTION, NIGHT_CONFIRM_TARGET } from './night';
import { SUSPECT_CLEAR_TARGET } from './suspect';
import type { DirectiveKind, GameState, RoleId } from './types';

const zero = () => 0;
const high = () => 0.99;

function seatsOf(state: GameState, role: RoleId): number[] {
  return state.secret.roles.flatMap((item, index) => (item === role ? [index] : []));
}

function sit(count: number, config?: { mafia: number; police: number; doctor: number }): GameState {
  let state = createRoom('2468');
  for (let i = 0; i < count; i++) {
    state = joinSeat(state, i, `tok-${i}`, `학생${i + 1}`).state;
  }
  if (config) {
    state = setConfig(state, { ...config, rolesCustom: true }).state;
  }
  return state;
}

function markReady(state: GameState): GameState {
  let next = state;
  next.public.seats.forEach((seat, index) => {
    if (seat.joined) next = setSeatReady(next, index, true).state;
  });
  return next;
}

function begin(count: number, config: { mafia: number; police: number; doctor: number }, now = 1_000_000, rng = zero): GameState {
  // 밤·투표 처리만 따로 보려고 옛 흐름(밤부터)으로 연다.
  const started = startGame(markReady(sit(count, config)), rng, now, 'night');
  if (started.error) throw new Error(started.error);
  return started.state;
}

function confirm(state: GameState, seat: number, now: number): GameState {
  const res = applyPlayerAction(state, { type: 'night', seat, target: NIGHT_CONFIRM_TARGET }, now);
  if (res.error) throw new Error(res.error);
  return res.state;
}

function act(state: GameState, seat: number, target: number, now: number): GameState {
  const res = applyPlayerAction(state, { type: 'night', seat, target }, now);
  if (res.error) throw new Error(res.error);
  return res.state;
}

function vote(state: GameState, seat: number, target: number, at: number): GameState {
  const res = applyPlayerAction(state, { type: 'vote', seat, target }, at);
  if (res.error) throw new Error(res.error);
  return res.state;
}

/** 밤 행동을 마치고 아침 화면까지. 확인을 안 눌러도 지목은 반영된다. */
function resolveNight(
  state: GameState,
  plan: { kill?: [number, number][]; save?: [number, number][]; look?: [number, number][] },
  now: number,
  rng = zero,
): GameState {
  let next = state;
  for (const [seat, target] of plan.kill ?? []) next = act(next, seat, target, now);
  for (const [seat, target] of plan.save ?? []) next = act(next, seat, target, now);
  for (const [seat, target] of plan.look ?? []) next = act(next, seat, target, now);
  return skipPhase(next, now, rng);
}

function openVote(state: GameState, now: number): GameState {
  let next = state;
  if (next.public.phase === 'morning') next = skipPhase(next, now, zero);
  if (next.public.phase === 'day') next = skipPhase(next, now, zero);
  return next;
}

function closeVote(state: GameState, now: number, rng = zero): GameState {
  let next = skipPhase(state, now, rng);
  if (next.public.phase === 'reveal') next = skipPhase(next, now, rng);
  // 3표 이상 동률이면 결선 투표가 열린다. 여기서는 아무도 다시 찍지 않은 채 닫는다(아무도 안 떠남).
  if (next.public.phase === 'vote' && next.public.runoff) {
    next = skipPhase(next, now, rng);
    if (next.public.phase === 'reveal') next = skipPhase(next, now, rng);
  }
  return next;
}

function setDirective(state: GameState, kind: DirectiveKind, targetIds: number[] = []): GameState {
  const next = structuredClone(state);
  next.secret.directive = {
    day: next.public.day,
    kind,
    text: `시험 지령 ${kind}`,
    targetIds,
    suspectRole: null,
    status: 'pending',
  };
  return next;
}

describe('직업 배정', () => {
  it('재판이 없는 판의 12명 기본 비율은 마피아 3, 경찰 1, 의사 1, 시민 7이다', () => {
    expect(recommendRoles(12, 'plain')).toEqual({ mafia: 3, police: 1, doctor: 1, citizen: 7 });
    expect(recommendFromRoles(12)).toEqual(recommendRoles(12));
    const state = sit(12);
    expect(state.public.config).toMatchObject({ mafia: 3, police: 1, doctor: 1 });
    expect(citizenCount(12, state.public.config)).toBe(7);
  });

  it('인원이 바뀌면 마피아가 나머지보다 적게 추천된다', () => {
    const all = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    // 재판이 있는 판. 저택의 밤 7명은 룰렛 때문에 한 명 더 둔다.
    expect(all.map((n) => recommendRoles(n).mafia)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3]);
    expect(all.map((n) => recommendRoles(n, 'manor').mafia)).toEqual([1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3]);
    // 혼자 하기와 예전 방은 그대로다. 6·10·14명(딱 반 명이 남는 자리)은 내린다.
    expect(all.map((n) => recommendRoles(n, 'plain').mafia)).toEqual([1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4]);
    // 규칙을 바꾸면 추천도 따라 바뀐다(직접 고치지 않았을 때만).
    let seven = createClassicRoom('1');
    for (let i = 0; i < 7; i++) seven = joinSeat(seven, i, `t${i}aaaaaa`, `손${i}`).state;
    expect(seven.public.config.mafia).toBe(1);
    expect(setConfig(seven, MANOR).state.public.config.mafia).toBe(2);
    expect(setConfig(setConfig(seven, { mafia: 1 }).state, MANOR).state.public.config.mafia).toBe(1);
    for (const n of [4, 5, 6, 8, 9, 10, 11]) {
      const rec = recommendRoles(n);
      expect(rec.mafia).toBeGreaterThanOrEqual(1);
      expect(rec.mafia).toBeLessThan(n - rec.mafia);
      expect(rec.mafia + rec.police + rec.doctor + rec.citizen).toBe(n);
    }
  });

  it('시작 때 설정한 인원대로 직업을 나누고 빈 자리에는 주지 않는다', () => {
    const state = begin(8, { mafia: 2, police: 1, doctor: 1 });
    expect(seatsOf(state, 'mafia')).toHaveLength(2);
    expect(seatsOf(state, 'police')).toHaveLength(1);
    expect(seatsOf(state, 'doctor')).toHaveLength(1);
    expect(seatsOf(state, 'citizen')).toHaveLength(4);
    expect(state.secret.roles.slice(8).every((role) => role == null)).toBe(true);
    expect(state.public.phase).toBe('night');
    expect(state.public.nightStep).toBe('all');
    expect(state.public.caption).toBe(NIGHT_CAPTION);
  });

  it('마피아가 너무 많으면 막고, 너무 적으면 경고만 한다', () => {
    const even = sit(6, { mafia: 3, police: 0, doctor: 0 });
    expect(startBlockReason(even)).toMatch(/많거나 같/);
    expect(even.public.warning).toMatch(/많거나 같/);
    const few = sit(8, { mafia: 1, police: 1, doctor: 1 });
    expect(few.public.warning).toMatch(/적습/);
    expect(startBlockReason(few)).toMatch(/준비/);
    expect(startBlockReason(markReady(few))).toBeNull();
    expect(startGame(markReady(few), zero, 10).error).toBeUndefined();
    expect(roleWarning(0, { mafia: 0, police: 0, doctor: 0 })).toMatch(/없습니다/);
    expect(MIN_PLAYERS).toBe(4);
    expect(SEAT_COUNT).toBe(15);
  });

  it('13~15명 권장 직업 수는 마피아가 나머지보다 적다', () => {
    expect(recommendRoles(13)).toEqual({ mafia: 3, police: 1, doctor: 1, citizen: 8 });
    expect(recommendRoles(14)).toEqual({ mafia: 3, police: 1, doctor: 1, citizen: 9 });
    expect(recommendRoles(15)).toEqual({ mafia: 3, police: 1, doctor: 1, citizen: 10 });
    for (const n of [13, 14, 15]) {
      const rec = recommendRoles(n);
      expect(rec.mafia).toBeLessThan(n - rec.mafia);
      expect(rec.mafia + rec.police + rec.doctor + rec.citizen).toBe(n);
    }
    const fifteen = sit(15);
    expect(fifteen.public.config).toMatchObject({ mafia: 4, police: 1, doctor: 1 });
    expect(startBlockReason(fifteen)).toMatch(/준비/);
    expect(startBlockReason(markReady(fifteen))).toBeNull();
  });

  it('추천 적용은 직접 고친 직업 수를 비율로 되돌린다', () => {
    let state = sit(12, { mafia: 1, police: 0, doctor: 0 });
    state = applyRecommendation(state).state;
    expect(state.public.config.rolesCustom).toBe(false);
    expect(state.public.config.mafia).toBe(3);
  });
});

describe('밤 처리', () => {
  it('직업이 없어도 밤은 한 화면이고 길이가 같다', () => {
    const withRoles = begin(6, { mafia: 1, police: 1, doctor: 1 });
    const noRoles = begin(6, { mafia: 1, police: 0, doctor: 0 });
    expect(withRoles.public.caption).toBe(NIGHT_CAPTION);
    expect(noRoles.public.caption).toBe(NIGHT_CAPTION);
    expect(withRoles.public.nightStep).toBe('all');
    expect(withRoles.public.phaseDurationMs).toBe(noRoles.public.phaseDurationMs);
    expect(withRoles.public.caption).not.toMatch(/눈을/);
    // 아침 확인 단계 없이 바로 낮 토론이 된다.
    const morning = skipPhase(withRoles, 5_000, zero);
    expect(morning.public.phase).toBe('day');
    expect(morning.public.caption).toMatch(/밤사이/);
    expect(skipPhase(morning, 5_000, zero).public.phase).toBe('vote');
  });

  it('게임은 낮 토론부터 시작하고, 첫 투표 뒤의 밤부터 사람이 사라진다', () => {
    const now = 2_000_000;
    const ready = markReady(sit(6, { mafia: 2, police: 1, doctor: 1 }));
    let state = startGame(ready, zero, now).state;
    expect(state.public.phase).toBe('day');
    expect(state.public.day).toBe(1);
    expect(state.public.alive).toBe(6);
    expect(state.public.subcaption).toBe(DAY_SUBCAPTION);
    expect(state.public.phaseDurationMs).toBe(state.public.config.daySeconds * 1000 + FIRST_DAY_EXTRA_MS);
    expect(state.secret.directive?.status).toBe('pending');
    const mafia = seatsOf(state, 'mafia');
    const town = seatsOf(state, 'citizen');
    // 마피아는 시작하자마자 동료와 지령을 본다.
    expect(buildPrivate(state, mafia[0]).fellows.length).toBeGreaterThan(0);
    expect(buildPrivate(state, mafia[0]).directive?.fails).toBe(0);
    expect(buildPrivate(state, town[0]).directive).toBeNull();

    state = closeVote(openVote(state, now), now);
    expect(state.public.phase).toBe('night');
    expect(state.public.day).toBe(2);
    expect(state.public.alive).toBe(6);
    state = act(state, mafia[0], town[0], now);
    state = act(state, mafia[1], town[0], now);
    state = skipPhase(state, now, zero);
    expect(state.public.phase).toBe('day');
    expect(state.public.seats[town[0]].alive).toBe(false);
  });

  it('마피아 지목이 갈리면 난수로 정하고, 의사가 지키면 아무도 사라지지 않는다', () => {
    const now = 2_000_000;
    let state = begin(6, { mafia: 2, police: 1, doctor: 1 }, now);
    const mafia = seatsOf(state, 'mafia');
    const doctor = seatsOf(state, 'doctor')[0];
    const town = seatsOf(state, 'citizen');
    state = act(state, mafia[0], town[0], now);
    state = act(state, mafia[1], town[1], now);
    state = skipPhase(state, now, high);
    expect([town[0], town[1]]).toContain(state.secret.resolvedTarget);
    expect(state.public.phase).toBe('day');

    let saved = begin(6, { mafia: 2, police: 1, doctor: 1 }, now, high);
    const killers = seatsOf(saved, 'mafia');
    const doc = seatsOf(saved, 'doctor')[0];
    const marks = seatsOf(saved, 'citizen');
    saved = act(saved, killers[0], marks[0], now);
    saved = act(saved, killers[1], marks[0], now);
    saved = act(saved, doc, marks[0], now);
    saved = skipPhase(saved, now, zero);
    expect(saved.public.morningText).toBe(SAVED_MORNING_TEXT);
    expect(saved.public.seats[marks[0]].alive).toBe(true);
    expect(saved.secret.pendingWin).toBeNull();

    let again = openVote(saved, now);
    again = setDirective(again, 'no_votes_on_mafia');
    const alive = again.public.seats.flatMap((seat, index) => (seat.alive ? [index] : []));
    alive.forEach((seat, index) => {
      again = vote(again, seat, alive[index % 2], now);
    });
    again = closeVote(again, now);
    expect(again.public.phase).toBe('night');
    // 어젯밤 지킨 사람은 바로 거절한다(예전에는 받아 두고 밤 끝에 조용히 무효였다).
    const same = applyPlayerAction(again, { type: 'night', seat: doc, target: marks[0] }, now);
    expect(same.error).toMatch(/어젯밤 지킨 사람/);
    const selfPick = applyPlayerAction(again, { type: 'night', seat: doc, target: doc }, now);
    expect(selfPick.error).toBeUndefined();
    expect(doctor).toBeGreaterThanOrEqual(0);
  });

  it('경찰 결과는 확인 직후 같은 모양의 밤 카드로 오고, 아침 카드는 직업과 같다', () => {
    const now = 3_000_000;
    let state = begin(5, { mafia: 1, police: 1, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const police = seatsOf(state, 'police')[0];
    const citizen = seatsOf(state, 'citizen')[0];
    state = act(state, police, mafia, now);
    expect(buildPrivate(state, police).investigation).toBeNull();
    expect(buildPrivate(state, police).nightCard).toBeNull();
    expect(buildPrivate(state, police).morningCard).toBeNull();
    expect(buildPrivate(state, citizen).morningCard).toBeNull();
    state = confirm(state, police, now);
    const nightPriv = buildPrivate(state, police);
    expect(nightPriv.nightCard?.title).toBe('밤 보고');
    expect(nightPriv.nightCard?.detail).toBe(`${mafia + 1}번 · 마피아`);
    expect(buildPrivate(state, citizen).nightCard).toBeNull();
    state = skipPhase(state, now, zero);
    const priv = buildPrivate(state, police);
    expect(priv.investigation).toMatchObject({ seat: mafia, mafia: true });
    expect(priv.morningCard?.title).toBe('아침 보고');
    expect(priv.morningCard?.detail).toBe('특이 사항 없음');
    const other = buildPrivate(state, citizen);
    expect(other.morningCard?.title).toBe(priv.morningCard?.title);
    expect(other.morningCard?.kicker).toBe(priv.morningCard?.kicker);
    expect(other.morningCard?.detail).toBe('특이 사항 없음');
    expect(other.investigation).toBeNull();
    let guard = 0;
    while (state.public.phase !== 'night' && state.public.phase !== 'ended' && guard++ < 12) {
      state = skipPhase(state, now, zero);
    }
    expect(state.public.phase).toBe('night');
    state = resolveNight(state, { look: [[police, citizen]] }, now);
    expect(buildPrivate(state, police).investigation?.mafia).toBe(false);
    const pub = JSON.stringify(publicSnapshot(state));
    expect(pub).not.toContain('마피아입니다');
    expect(publicSnapshot(state).revealedRoles).toBeNull();
    expect(pub).not.toMatch(/"correct":true/);
  });

  it('지목 대상은 마피아가 아니다', () => {
    for (let i = 0; i < 24; i++) {
      const rng = () => ((i * 17 + 3) % 97) / 97;
      const state = begin(8, { mafia: 2, police: 1, doctor: 1 }, 10 + i, rng);
      const targets = state.secret.directive?.targetIds ?? [];
      for (const target of targets) expect(state.secret.roles[target]).not.toBe('mafia');
      expect(DIRECTIVE_KINDS).toContain(state.secret.directive?.kind);
    }
  });
});

describe('투표', () => {
  it('최다 득표자만 떠나고, 동률이면 아무도 떠나지 않으며 표는 숫자만 공개된다', () => {
    const now = 4_000_000;
    let state = begin(5, { mafia: 1, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const town = seatsOf(state, 'citizen');
    state = resolveNight(state, { kill: [[mafia, town[0]]] }, now);
    state = openVote(state, now);
    state = setDirective(state, 'no_votes_on_mafia');
    state = vote(state, mafia, town[1], now);
    state = vote(state, town[1], town[1], now);
    state = vote(state, town[2], town[1], now);
    state = vote(state, town[3], mafia, now);
    const closed = closeVote(state, now);
    expect(closed.public.seats[town[1]].alive).toBe(false);
    expect(closed.public.voteCounts).toEqual([
      { seat: town[1], count: 3 },
      { seat: mafia, count: 1 },
    ]);
    for (const row of closed.public.voteCounts ?? []) expect(Object.keys(row).sort()).toEqual(['count', 'seat']);

    let tied = begin(4, { mafia: 1, police: 0, doctor: 0 }, now);
    const boss = seatsOf(tied, 'mafia')[0];
    const folk = seatsOf(tied, 'citizen');
    tied = resolveNight(tied, {}, now);
    tied = openVote(tied, now);
    tied = setDirective(tied, 'no_votes_on_mafia');
    tied = vote(tied, boss, folk[0], now);
    tied = vote(tied, folk[0], folk[0], now);
    tied = vote(tied, folk[1], folk[1], now);
    tied = vote(tied, folk[2], folk[1], now);
    tied = closeVote(tied, now);
    expect(tied.public.outcome).toMatch(/아무도 떠나지/);
    expect(folk.every((seat) => tied.public.seats[seat].alive)).toBe(true);
  });

  it('마지막 표 직전에 공개를 멈춘다', () => {
    const now = 5_000_000;
    let state = begin(4, { mafia: 1, police: 0, doctor: 0 }, now);
    const all = [0, 1, 2, 3].filter((seat) => state.public.seats[seat].joined);
    state = resolveNight(state, {}, now);
    state = openVote(state, now);
    for (const seat of all) state = vote(state, seat, all[0], now + 10);
    state = tick(state, state.public.phaseEndsAt ?? now, zero);
    expect(state.public.phase).toBe('reveal');
    const captions: string[] = [];
    let guard = 0;
    while (state.public.phase === 'reveal' && guard++ < 12) {
      captions.push(state.public.caption);
      const at = state.secret.beatAt ?? now;
      state = tick(state, at, zero);
    }
    expect(captions).toContain('마지막 표 앞에서 저택이 숨을 죽입니다…');
    expect(state.public.revealTotal).toBe(4);
  });
});

describe('지령 판정', () => {
  function played(kind: DirectiveKind, targets: number[], ballots: [number, number, number][], now = 6_000_000) {
    let state = begin(6, { mafia: 2, police: 0, doctor: 0 }, now);
    state = resolveNight(state, {}, now);
    state = openVote(state, now);
    state = setDirective(state, kind, targets);
    for (const [seat, target, at] of ballots) state = vote(state, seat, target, at);
    return closeVote(state, now);
  }

  it('다섯 지령을 성공과 실패로 가른다', () => {
    const now = 6_000_000;
    let sample = begin(6, { mafia: 2, police: 1, doctor: 1 }, now);
    const mafia = seatsOf(sample, 'mafia');
    const town = [...seatsOf(sample, 'citizen'), ...seatsOf(sample, 'police'), ...seatsOf(sample, 'doctor')];
    sample = resolveNight(sample, { kill: [[mafia[0], town[0]], [mafia[1], town[0]]] }, now);
    expect(sample.secret.resolvedTarget).toBe(town[0]);

    let nightHit = openVote(setDirective(sample, 'night_target_list', [town[0], town[1]]), now);
    nightHit = closeVote(nightHit, now);
    expect(nightHit.secret.history.at(-1)?.success).toBe(true);

    let nightMiss = openVote(setDirective(sample, 'night_target_list', [town[1]]), now);
    nightMiss = closeVote(nightMiss, now);
    expect(nightMiss.secret.history.at(-1)?.success).toBe(false);

    // played()와 같은 상황(밤에 아무도 안 죽음)에서 마감을 잰다. 마지막 밤이면 투표 시간이 절반이 되기 때문.
    const deadline = (openVote(resolveNight(begin(6, { mafia: 2, police: 0, doctor: 0 }, now), {}, now), now).secret.voteDeadline ?? now) as number;
    const late = deadline - 1_000;
    const early = deadline - 30_000;
    const voters = [mafia[0], mafia[1], town[1], town[2], town[3]];
    const rest = voters.slice(2);

    const same = played(
      'vote_unanimous',
      [],
      [
        [mafia[0], town[1], late],
        [mafia[1], town[1], late],
        ...rest.map((seat, index): [number, number, number] => [seat, town[1 + (index % 2)], early]),
      ],
      now,
    );
    expect(same.secret.history.at(-1)?.success).toBe(true);

    const split = played(
      'vote_unanimous',
      [],
      [
        [mafia[0], town[1], late],
        [mafia[1], town[2], late],
        [town[1], town[2], early],
        [town[2], town[1], early],
        [town[3], mafia[0], early],
      ],
      now,
    );
    expect(split.secret.history.at(-1)?.success).toBe(false);
    expect(split.secret.failCount).toBe(1);
    expect(split.public.phase).not.toBe('roulette');

    const onTime = played(
      'vote_last_10',
      [],
      voters.map((seat): [number, number, number] => [seat, town[1], late]),
      now,
    );
    expect(onTime.secret.history.at(-1)?.success).toBe(true);

    const tooSoon = played(
      'vote_last_10',
      [],
      [
        [mafia[0], town[1], early],
        [mafia[1], town[1], late],
        ...rest.map((seat): [number, number, number] => [seat, town[2], early]),
      ],
      now,
    );
    expect(tooSoon.secret.history.at(-1)?.success).toBe(false);

    const clean = played(
      'no_votes_on_mafia',
      [],
      voters.map((seat, index): [number, number, number] => [seat, town[1 + (index % 2)], early]),
      now,
    );
    expect(clean.secret.history.at(-1)?.success).toBe(true);

    const stained = played(
      'no_votes_on_mafia',
      [],
      [
        [town[1], mafia[0], early],
        [mafia[0], town[1], early],
        [mafia[1], town[1], early],
        [town[2], town[1], early],
        [town[3], town[2], early],
      ],
      now,
    );
    expect(stained.secret.history.at(-1)?.success).toBe(false);

    const marked = played(
      'votes_on_citizen',
      [town[1]],
      [
        [mafia[0], town[1], early],
        [mafia[1], town[1], early],
        [town[1], town[2], early],
        [town[2], town[2], early],
        [town[3], town[2], early],
      ],
      now,
    );
    expect(marked.secret.history.at(-1)?.success).toBe(true);

    const unmarked = played(
      'votes_on_citizen',
      [town[1]],
      voters.map((seat): [number, number, number] => [seat, town[2], early]),
      now,
    );
    expect(unmarked.secret.history.at(-1)?.success).toBe(false);
  });

  it('마피아 한 명이 빠지면 같은 사람 지령은 실패다', () => {
    const now = 7_000_000;
    let state = begin(6, { mafia: 2, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia');
    const town = seatsOf(state, 'citizen');
    state = resolveNight(state, {}, now);
    state = openVote(state, now);
    state = setDirective(state, 'vote_unanimous');
    state = vote(state, mafia[0], town[0], now);
    state = vote(state, town[0], town[1], now);
    state = vote(state, town[1], town[0], now);
    state = vote(state, town[2], town[1], now);
    state = vote(state, town[3], town[0], now);
    state = closeVote(state, now);
    expect(state.secret.history.at(-1)?.success).toBe(false);
  });
});

describe('룰렛과 승리', () => {
  it('실패가 2번 쌓일 때마다 마피아 한 명을 부르고, 전멸하면 시민 승리다', () => {
    const now = 8_000_000;
    let state = begin(6, { mafia: 2, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia');
    const town = seatsOf(state, 'citizen');
    const split = () => {
      state = resolveNight(state, {}, now, high);
      state = openVote(state, now);
      state = setDirective(state, 'vote_unanimous');
      state = vote(state, mafia[0], town[0], now);
      state = vote(state, mafia[1], town[1], now);
      state = vote(state, town[0], town[1], now);
      state = vote(state, town[1], town[0], now);
      state = vote(state, town[2], town[1], now);
      state = vote(state, town[3], town[0], now);
      const locked = skipPhase(state, now, high);
      state = skipPhase(locked, now, zero);
      // 3:3 동률은 결선 투표로 간다. 아무도 다시 찍지 않으면 아무도 떠나지 않는다.
      if (state.public.runoff) state = closeVote(state, now, zero);
    };
    split();
    expect(state.secret.failCount).toBe(1);
    expect(state.public.phase).toBe('night');
    split();
    expect(state.secret.failCount).toBe(2);
    expect(state.public.phase).toBe('roulette');
    // 총이 멈출 때까지 누가 걸릴지는 숨기고, 그림자 수만 알린다.
    expect(state.public.roulette?.victim).toBeNull();
    expect(state.public.roulette?.count).toBe(mafia.length);
    expect(mafia).toContain(state.secret.rouletteVictim);
    state = skipPhase(state, now, high);
    expect(state.public.phase).toBe('night');
    expect(seatsOf(state, 'mafia').filter((seat) => state.public.seats[seat].alive)).toHaveLength(1);

    const last = seatsOf(state, 'mafia').find((seat) => state.public.seats[seat].alive) as number;
    state = resolveNight(state, {}, now, high);
    state = openVote(state, now);
    state = setDirective(state, 'votes_on_citizen', [town[0]]);
    for (const seat of [last, ...town]) {
      if (!state.public.seats[seat].alive) continue;
      state = vote(state, seat, last, now);
    }
    state = closeVote(state, now, high);
    expect(state.public.winner).toBe('town');
    expect(state.public.phase).toBe('ended');
    expect(state.public.roulette).toBeNull();
  });

  it('네 번째 실패에도 룰렛이 다시 열린다', () => {
    const now = 8_500_000;
    let state = begin(6, { mafia: 2, police: 0, doctor: 0 }, now, high);
    const mafia = () => seatsOf(state, 'mafia').filter((seat) => state.public.seats[seat].alive);
    const failDay = () => {
      state = resolveNight(state, {}, now, high);
      if (state.public.phase !== 'day') return;
      state = openVote(state, now);
      state = setDirective(state, 'vote_last_10');
      const alive = state.public.seats.flatMap((seat, index) => (seat.joined && seat.alive ? [index] : []));
      const towns = seatsOf(state, 'citizen').filter((seat) => state.public.seats[seat].alive);
      alive.forEach((seat, index) => {
        state = vote(state, seat, towns[index % 2], now);
      });
      state = closeVote(state, now, high);
    };
    failDay();
    expect(state.secret.failCount).toBe(1);
    failDay();
    expect(state.public.phase).toBe('roulette');
    state = skipPhase(state, now, high);
    failDay();
    expect(state.secret.failCount).toBe(3);
    expect(state.public.phase).not.toBe('roulette');
    failDay();
    expect(state.secret.failCount).toBe(4);
    expect(state.public.phase).toBe('roulette');
    expect(mafia().length).toBeGreaterThan(0);
  });

  it('아침의 수적 우위는 대기 중인 지령이라 마피아 승리고, 실패 상태면 무효다', () => {
    const now = 9_000_000;
    let morning = begin(5, { mafia: 2, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(morning, 'mafia');
    const town = seatsOf(morning, 'citizen');
    morning = resolveNight(morning, { kill: [[mafia[0], town[0]], [mafia[1], town[0]]] }, now);
    // 아침 단계 없이 밤이 끝나는 순간 승패가 난다.
    expect(morning.public.phase).toBe('ended');
    expect(morning.public.winner).toBe('mafia');
    expect(morning.public.revealedDirectives?.some((row) => row.unjudged)).toBe(true);
    expect(morning.secret.failCount).toBe(0);

    let failed = begin(4, { mafia: 1, police: 0, doctor: 0 }, now);
    const boss = seatsOf(failed, 'mafia')[0];
    const folk = seatsOf(failed, 'citizen');
    failed = resolveNight(failed, { kill: [[boss, folk[0]]] }, now);
    failed = openVote(failed, now);
    failed = setDirective(failed, 'votes_on_citizen', [folk[2]]);
    failed = vote(failed, boss, folk[1], now);
    failed = vote(failed, folk[1], folk[1], now);
    failed = vote(failed, folk[2], boss, now);
    failed = closeVote(failed, now);
    expect(failed.secret.directive?.status).toBe('fail');
    expect(failed.public.winner).toBe('town');
    expect(failed.public.winReason).toMatch(/무효/);
    expect(failed.public.phase).toBe('ended');

    let earned = begin(4, { mafia: 1, police: 0, doctor: 0 }, now);
    const one = seatsOf(earned, 'mafia')[0];
    const people = seatsOf(earned, 'citizen');
    earned = resolveNight(earned, { kill: [[one, people[0]]] }, now);
    earned = openVote(earned, now);
    earned = setDirective(earned, 'no_votes_on_mafia');
    earned = vote(earned, one, people[1], now);
    earned = vote(earned, people[1], people[1], now);
    earned = vote(earned, people[2], people[1], now);
    earned = closeVote(earned, now);
    expect(earned.secret.directive?.status).toBe('success');
    expect(earned.public.winner).toBe('mafia');
  });

  it('결과 화면은 직업과 지령 기록을 공개하고, 다시 하기는 대기실로 돌린다', () => {
    const now = 9_500_000;
    let state = begin(5, { mafia: 2, police: 0, doctor: 0 }, now);
    const bosses = seatsOf(state, 'mafia');
    const folk = seatsOf(state, 'citizen');
    state = resolveNight(state, { kill: [[bosses[0], folk[0]], [bosses[1], folk[0]]] }, now);
    state = skipPhase(state, now, zero);
    expect(state.public.phase).toBe('ended');
    expect(state.public.revealedRoles).toHaveLength(5);
    const back = returnToLobby(state);
    expect(back.public.phase).toBe('lobby');
    expect(back.secret.roles.every((role) => role == null)).toBe(true);
    expect(back.public.seats[0].name).toBe(state.public.seats[0].name);
    expect(back.public.revealedRoles).toBeNull();
    expect(back.public.guessScores).toBeNull();
    expect(back.public.detectiveKings).toBeNull();
  });
});

describe('시민 추리와 추리왕', () => {
  it('시민 승리에서 맞힌 횟수가 가장 많은 시민이 추리왕이고, 진행 중에는 맞았는지를 숨긴다', () => {
    const now = 23_000_000;
    let state = begin(5, { mafia: 1, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const town = seatsOf(state, 'citizen');
    state = act(state, town[0], mafia, now);
    state = act(state, town[1], town[2], now);
    state = act(state, town[2], town[1], now);
    state = resolveNight(state, { kill: [[mafia, town[3]]] }, now);
    expect(state.secret.guessLog.some((row) => row.seat === town[0] && row.correct)).toBe(true);
    expect(JSON.stringify(publicSnapshot(state))).not.toMatch(/"correct":true/);
    expect(state.public.guessScores).toBeNull();
    expect(state.public.detectiveKings).toBeNull();
    state = openVote(state, now);
    state = setDirective(state, 'no_votes_on_mafia');
    for (const seat of [mafia, ...town.filter((item) => state.public.seats[item].alive)]) {
      state = vote(state, seat, mafia, now);
    }
    state = closeVote(state, now);
    expect(state.public.phase).toBe('ended');
    expect(state.public.winner).toBe('town');
    expect(state.public.guessScores?.find((row) => row.seat === town[0])?.total).toBe(1);
    expect(state.public.detectiveKings).toEqual([town[0]]);
    expect(DETECTIVE_KING).toBe('추리왕');
  });

  it('마피아가 이겨도 추리왕을 뽑고, 동점이면 모두 추리왕이다', () => {
    const now = 23_500_000;
    let mafiaWin = begin(5, { mafia: 2, police: 0, doctor: 0 }, now);
    const bosses = seatsOf(mafiaWin, 'mafia');
    const folk = seatsOf(mafiaWin, 'citizen');
    mafiaWin = act(mafiaWin, folk[0], bosses[0], now);
    mafiaWin = resolveNight(mafiaWin, { kill: [[bosses[0], folk[1]], [bosses[1], folk[1]]] }, now);
    mafiaWin = skipPhase(mafiaWin, now, zero);
    expect(mafiaWin.public.winner).toBe('mafia');
    expect(mafiaWin.public.guessScores?.some((row) => row.total > 0)).toBe(true);
    expect(mafiaWin.public.detectiveKings).toEqual([folk[0]]);

    let tied = begin(5, { mafia: 1, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(tied, 'mafia')[0];
    const town = seatsOf(tied, 'citizen');
    tied = act(tied, town[0], mafia, now);
    tied = act(tied, town[1], mafia, now);
    tied = resolveNight(tied, { kill: [[mafia, town[2]]] }, now);
    tied = openVote(tied, now);
    tied = setDirective(tied, 'no_votes_on_mafia');
    for (const seat of [mafia, ...town.filter((item) => tied.public.seats[item].alive)]) {
      tied = vote(tied, seat, mafia, now);
    }
    tied = closeVote(tied, now);
    expect(tied.public.winner).toBe('town');
    expect(tied.public.detectiveKings).toEqual([town[0], town[1]].sort((a, b) => a - b));
  });
});

describe('낮 의심 표시', () => {
  it('낮과 투표에서 토글·집계하고, 새 낮이 되면 지운다', () => {
    const now = 24_000_000;
    let state = begin(5, { mafia: 1, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const town = seatsOf(state, 'citizen');
    expect(applySuspectPick(state, town[0], town[1]).error).toMatch(/의심/);
    state = resolveNight(state, { kill: [[mafia, town[3]]] }, now);
    expect(state.public.phase).toBe('day');
    expect(state.public.suspectCounts.every((n) => n === 0)).toBe(true);
    state = applySuspectPick(state, town[0], town[1]).state;
    state = applySuspectPick(state, town[2], town[1]).state;
    expect(state.public.suspectCounts[town[1]]).toBe(2);
    expect(buildPrivate(state, town[0]).suspect).toBe(town[1]);
    expect(JSON.stringify(publicSnapshot(state))).not.toMatch(/suspects/);
    state = applySuspectPick(state, town[0], town[1]).state;
    expect(state.public.suspectCounts[town[1]]).toBe(1);
    expect(buildPrivate(state, town[0]).suspect).toBeNull();
    state = applySuspectPick(state, town[2], town[0]).state;
    expect(state.public.suspectCounts[town[0]]).toBe(1);
    expect(state.public.suspectCounts[town[1]]).toBe(0);
    expect(applySuspectPick(state, town[2], town[2]).error).toMatch(/자신/);
    expect(applySuspectPick(state, town[3], town[0]).error).toMatch(/떠난/);
    state = applySuspectPick(state, town[0], SUSPECT_CLEAR_TARGET).state;
    state = openVote(state, now);
    expect(state.public.phase).toBe('vote');
    expect(state.public.suspectCounts[town[0]]).toBe(1);
    state = applySuspectPick(state, town[1], town[0]).state;
    expect(state.public.suspectCounts[town[0]]).toBe(2);
    state = setDirective(state, 'no_votes_on_mafia');
    for (const seat of [mafia, ...town.filter((item) => state.public.seats[item].alive)]) {
      state = vote(state, seat, mafia, now);
    }
    state = closeVote(state, now);
    expect(state.public.suspectCounts.every((n) => n === 0)).toBe(true);
    expect(state.secret.suspects.every((item) => item == null)).toBe(true);
  });
});

describe('비밀 화면', () => {
  it('살아 있는 마피아만 동료와 지령을 보고, 탈락자는 기록만 본다', () => {
    const now = 10_000_000;
    let state = begin(5, { mafia: 2, police: 1, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia');
    const police = seatsOf(state, 'police')[0];
    const town = seatsOf(state, 'citizen');
    state = act(state, mafia[0], town[0], now);
    const board = buildMafiaBoard(state);
    expect(board?.members.map((member) => member.seat).sort()).toEqual([...mafia].sort());
    expect(board?.directiveText).toBe(state.secret.directive?.text);
    expect(buildPrivate(state, mafia[1]).fellows.find((fellow) => fellow.seat === mafia[0])?.pick).toBe(town[0]);
    expect(buildPrivate(state, police).fellows).toEqual([]);
    expect(buildPrivate(state, police).directive).toBeNull();
    state = resolveNight(state, { kill: [[mafia[0], town[0]], [mafia[1], town[0]]] }, now);
    const dead = buildPrivate(state, town[0]);
    expect(dead.spectate).toBe(true);
    expect(dead.canAct).toBe(false);
    expect(dead.directive).toBeNull();
    expect(dead.fellows).toEqual([]);
    const dossier = buildDossier(state);
    expect(dossier.roles.map((row) => row.role).sort()).toEqual(['citizen', 'citizen', 'mafia', 'mafia', 'police'].sort());
    expect(dossier.nights.some((row) => row.action === '지목')).toBe(true);
    expect(dossier.directives).toEqual([]);
  });
});

describe('자리 이름', () => {
  it('앞뒤 공백을 정리하고 비어 있으면 기본 이름으로 되돌린다', () => {
    let state = createRoom('4500');
    state = renameSeat(state, 0, '  달  빛  ').state;
    expect(state.public.seats[0].name).toBe('달 빛');
    state = renameSeat(state, 0, '   ').state;
    expect(state.public.seats[0].name).toBe('1번');
    expect(NAME_MAX).toBe(3);
  });

  it('3글자까지 받고 더 긴 이름과 제어문자는 거절한다', () => {
    const room = createRoom('4501');
    expect(validateSeatName('김민준', 0)).toEqual({ name: '김민준' });
    expect(renameSeat(room, 0, '김민준이').error).toMatch(/3글자/);
    expect(renameSeat(room, 0, '달빛\n모둠').error).toMatch(/쓸 수 없는/);
    expect(room.public.seats[0].name).toBe('1번');
  });

  it('같은 이름은 나중에 정한 쪽이 거절된다', () => {
    let state = createRoom('4502');
    state = renameSeat(state, 0, '달빛').state;
    const late = renameSeat(state, 2, '달빛');
    expect(late.error).toMatch(/먼저/);
    expect(late.state.public.seats[2].name).toBe('3번');
    expect(late.state.public.seats[0].name).toBe('달빛');
  });

  it('시작한 뒤에는 이름을 바꿀 수 없다', () => {
    const state = begin(4, { mafia: 1, police: 1, doctor: 0 });
    const res = renameSeat(state, 0, '푸른');
    expect(res.error).toMatch(/대기실/);
    expect(res.state.public.seats[0].name).toBe('학생1');
  });
});

describe('자리 아이콘', () => {
  it('아이콘은 18개 중 비어 있는 것만 고른다', () => {
    expect(ICON_COUNT).toBe(30);
    const state = sit(2);
    expect(chooseSeatIcon(state, 1, state.public.seats[0].icon).error).toMatch(/먼저/);
    const icon = chooseSeatIcon(state, 1, 30);
    expect(icon.error).toBeUndefined();
    expect(icon.state.public.seats[1].icon).toBe(30);
  });
});

describe('RTDB가 버린 자리 배열', () => {
  it('투표 목록이 듬성듬성한 객체여도 마감되고 죽은 자리 표를 기다리지 않는다', () => {
    const now = 11_000_000;
    let state = begin(5, { mafia: 1, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const town = seatsOf(state, 'citizen');
    state = resolveNight(state, { kill: [[mafia, town[0]]] }, now);
    state = openVote(state, now);
    state = setDirective(state, 'no_votes_on_mafia');
    const voter = town[1];
    state = vote(state, voter, mafia, now);
    const sparse = structuredClone(state);
    sparse.secret.votes = { [voter]: sparse.secret.votes[voter] } as unknown as typeof sparse.secret.votes;
    hydrateGameState(sparse);
    expect(sparse.secret.votes).toHaveLength(SEAT_COUNT);
    const locked = forceAdvance(sparse, now, zero);
    expect(locked.public.phase).toBe('reveal');
    expect(locked.secret.ballots).toContain(mafia);
    const closed = forceAdvance(locked, now, zero);
    expect(closed.public.phase).not.toBe('vote');
    // 살아 있는 4명 중 1표뿐이라 과반(2표)에 못 미쳐 아무도 끌려 나가지 않는다.
    expect(closed.public.seats[mafia].alive).toBe(true);
    expect(closed.public.outcome).toMatch(/절반/);
  });
});

describe('대기실 준비', () => {
  it('앉아 있는 학생이 모두 준비해야 시작한다', () => {
    let state = sit(4);
    expect(startBlockReason(state)).toMatch(/준비하지 않은 사람이 4명/);
    state = setSeatReady(state, 0, true).state;
    state = setSeatReady(state, 1, true).state;
    state = setSeatReady(state, 2, true).state;
    expect(startBlockReason(state)).toMatch(/1명/);
    expect(startGame(state, zero, 10).error).toMatch(/1명/);
    state = setSeatReady(state, 3, true).state;
    expect(startBlockReason(state)).toBeNull();
    expect(startGame(state, zero, 10).error).toBeUndefined();
  });

  it('준비 취소하면 다시 막힌다', () => {
    let state = markReady(sit(4));
    expect(startBlockReason(state)).toBeNull();
    state = setSeatReady(state, 1, false).state;
    expect(state.public.seats[1].ready).toBe(false);
    expect(startBlockReason(state)).toMatch(/1명/);
  });
});

describe('대기실 나가기', () => {
  it('자리를 비우면 이름·준비·토큰이 돌아가고 다른 사람이 앉는다', () => {
    let state = sit(2);
    state = setSeatReady(state, 0, true).state;
    state = renameSeat(state, 0, '하늘빛').state;
    expect(state.public.seats[0].joined).toBe(true);
    expect(state.seatTokens[0]).toBe('tok-0');
    state = releaseSeat(state, 0);
    expect(state.public.seats[0].joined).toBe(false);
    expect(state.public.seats[0].ready).toBe(false);
    expect(state.public.seats[0].name).toBe('1번');
    expect(state.seatTokens[0]).toBeNull();
    const reuse = joinSeat(state, 0, 'tok-new', '민수');
    expect(reuse.error).toBeUndefined();
    expect(reuse.state.public.seats[0].joined).toBe(true);
    expect(reuse.state.public.seats[0].name).toBe('민수');
    expect(reuse.state.public.seats[0].ready).toBe(false);
    expect(reuse.state.seatTokens[0]).toBe('tok-new');
  });

  it('게임이 시작된 뒤에는 자리를 비우지 않는다', () => {
    const started = begin(4, { mafia: 1, police: 0, doctor: 0 });
    const next = releaseSeat(started, 0);
    expect(next.public.seats[0].joined).toBe(true);
    expect(next.seatTokens[0]).toBe('tok-0');
  });
});

describe('동시 밤 확인', () => {
  it('살아 있는 모두가 같은 밤에 고르고 확인하며, 시민 선택은 지목에 쓰이지 않는다', () => {
    const now = 21_000_000;
    let state = begin(5, { mafia: 1, police: 1, doctor: 1 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const doctor = seatsOf(state, 'doctor')[0];
    const police = seatsOf(state, 'police')[0];
    const citizen = seatsOf(state, 'citizen')[0];
    const living = () => state.public.seats.flatMap((seat, index) => (seat.joined && seat.alive ? [index] : []));

    expect(state.public.nightStep).toBe('all');
    expect(state.public.caption).toBe(NIGHT_CAPTION);
    expect(buildPrivate(state, mafia).actKind).toBe('kill');
    expect(buildPrivate(state, doctor).actKind).toBe('protect');
    expect(buildPrivate(state, police).actKind).toBe('investigate');
    expect(buildPrivate(state, citizen).actKind).toBe('ack');

    state = act(state, mafia, citizen, now);
    state = act(state, doctor, mafia, now);
    state = act(state, police, doctor, now);
    for (const seat of living()) {
      if (state.secret.picks[seat] == null) {
        state = act(state, seat, mafia, now);
      }
      expect(buildPrivate(state, seat).investigation).toBeNull();
    }
    expect(state.secret.picks[mafia]).toBe(citizen);
    expect(state.secret.picks[citizen]).toBe(mafia);
    expect(state.public.nightCast).toBe(0);
    for (const seat of living()) state = confirm(state, seat, now);
    expect(state.public.nightCast).toBe(living().length);
    expect(buildPrivate(state, mafia).nightCard?.detail).toBe('지목 완료');
    expect(buildPrivate(state, doctor).nightCard?.detail).toBe('보호 완료');
    expect(buildPrivate(state, police).nightCard?.detail).toBe(`${doctor + 1}번 · 시민`);
    expect(buildPrivate(state, citizen).nightCard?.detail).toBe('의심 기록 완료');
    expect(buildPrivate(state, mafia).nightCard?.title).toBe(buildPrivate(state, citizen).nightCard?.title);
    expect(buildPrivate(state, police).nightCard?.kicker).toBe(buildPrivate(state, doctor).nightCard?.kicker);
    // 모두 확인하면 발소리가 멎고, 3초 뒤에 밤이 끝난다.
    state = tick(state, now, zero);
    expect(state.public.phase).toBe('night');
    expect(state.public.nightHush).toBe(true);
    state = tick(state, now + 3000, zero);
    expect(state.public.phase).toBe('day');
    expect(state.public.seats[citizen].alive).toBe(false);
    expect(state.secret.resolvedTarget).toBe(citizen);
    expect(state.secret.picks[citizen]).toBe(mafia);
    expect(buildPrivate(state, police).morningCard?.title).toBe(buildPrivate(state, citizen).morningCard?.title);
    expect(buildPrivate(state, police).morningCard?.detail).toBe(buildPrivate(state, citizen).morningCard?.detail);
  });

  it('모두 확인하면 타이머 전에 아침이 되고, 호스트 넘어가기도 된다', () => {
    const now = 21_500_000;
    let state = begin(4, { mafia: 1, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const town = seatsOf(state, 'citizen');
    const ends = state.public.phaseEndsAt ?? now + 60_000;
    for (const seat of [mafia, ...town]) {
      state = act(state, seat, town[0] === seat ? town[1] : town[0], now);
      state = confirm(state, seat, now);
    }
    expect(state.public.nightCast).toBe(4);
    const hush = tick(state, now + 10, zero);
    expect(hush.public.phase).toBe('night');
    expect(hush.public.nightHush).toBe(true);
    expect(hush.public.phaseEndsAt).toBe(now + 10 + 3000);
    const early = tick(hush, now + 10 + 3000, zero);
    expect(early.public.phase).toBe('day');
    expect(ends).toBeGreaterThan(now + 10 + 3000);

    // 마피아·경찰·의사가 모두 확인하면(시민은 기다리지 않음) 발소리가 멎고 3초 뒤에 끝난다.
    let quick = begin(6, { mafia: 1, police: 1, doctor: 1 }, now);
    const m = seatsOf(quick, 'mafia')[0];
    const p = seatsOf(quick, 'police')[0];
    const d = seatsOf(quick, 'doctor')[0];
    const t = seatsOf(quick, 'citizen');
    quick = confirm(act(quick, m, t[0], now), m, now);
    quick = confirm(act(quick, p, t[0], now), p, now);
    expect(tick(quick, now + 2000, zero).public.nightHush).toBeFalsy();
    quick = confirm(act(quick, d, t[1], now + 2000), d, now + 2000);
    const closing = tick(quick, now + 2000, zero);
    expect(closing.public.nightHush).toBe(true);
    expect(closing.public.phaseEndsAt).toBe(now + 5000);
    expect(tick(closing, now + 5000, zero).public.phase).toBe('day');

    let forced = begin(4, { mafia: 1, police: 0, doctor: 0 }, now);
    forced = forceAdvance(forced, now, zero);
    expect(forced.public.phase).toBe('day');
  });
});

describe('투표 메아리', () => {
  it('표를 바꾸거나 기권하면 공개 숫자만 올라가고 대상은 숨긴다', () => {
    const now = 22_000_000;
    let state = begin(4, { mafia: 1, police: 0, doctor: 0 }, now);
    const mafia = seatsOf(state, 'mafia')[0];
    const town = seatsOf(state, 'citizen');
    state = resolveNight(state, { kill: [[mafia, town[0]]] }, now);
    state = openVote(state, now);
    expect(state.public.voteCast).toBe(0);
    const voter = town[1];
    state = vote(state, voter, mafia, now);
    expect(buildPrivate(state, voter).vote).toBe(mafia);
    expect(state.public.voteCast).toBe(1);
    expect(publicSnapshot(state).voteCounts).toEqual([]);
    state = vote(state, voter, town.find((seat) => seat !== voter && state.public.seats[seat].alive) ?? voter, now);
    expect(buildPrivate(state, voter).vote).not.toBe(mafia);
    expect(state.public.voteCast).toBe(1);
    state = vote(state, voter, ABSTAIN_TARGET, now);
    expect(buildPrivate(state, voter).vote).toBe(ABSTAIN_TARGET);
    expect(state.public.voteCast).toBe(1);
    const closed = closeVote(state, now);
    expect(closed.secret.ballots).not.toContain(ABSTAIN_TARGET);
  });
});

describe('처음 하는 사람을 위한 흐름', () => {
  it('첫 밤은 직업 카드를 볼 시간을 20초 더 주고, 둘째 밤부터는 원래 길이다', () => {
    const now = 1_000_000;
    const state = begin(6, { mafia: 1, police: 1, doctor: 1 }, now);
    expect(state.public.phase).toBe('night');
    expect(state.public.phaseDurationMs).toBe(state.public.config.nightStepSeconds * 1000 + 20000);
    expect(state.public.subcaption).toContain('직업 카드');
    let next = resolveNight(state, {}, now + 1000);
    next = openVote(next, now + 2000);
    next = closeVote(next, now + 3000);
    while (next.public.phase === 'reveal' || next.public.phase === 'roulette') next = skipPhase(next, now + 4000, zero);
    expect(next.public.phase).toBe('night');
    expect(next.public.phaseDurationMs).toBe(next.public.config.nightStepSeconds * 1000);
  });

  it('살아 있는 모두가 표를 내면 3초 뒤 저절로 표를 연다', () => {
    const now = 1_000_000;
    let state = openVote(resolveNight(begin(5, { mafia: 1, police: 0, doctor: 0 }, now), {}, now + 10), now + 20);
    expect(state.public.phase).toBe('vote');
    const alive = state.public.seats.flatMap((seat, index) => (seat.joined && seat.alive ? [index] : []));
    alive.slice(0, -1).forEach((seat) => {
      state = vote(state, seat, alive[0] === seat ? alive[1] : alive[0], now + 100);
    });
    expect(state.public.phaseEndsAt).toBeGreaterThan(now + 10_000);
    state = vote(state, alive[alive.length - 1], ABSTAIN_TARGET, now + 200);
    expect(state.public.phaseEndsAt).toBe(now + 3200);
    expect(state.public.subcaption).toContain('모두 투표');
    expect(tick(state, now + 3100, zero).public.phase).toBe('vote');
    expect(tick(state, now + 3300, zero).public.phase).not.toBe('vote');
  });
});

describe('다음 단계 동의', () => {
  it('낮에 살아 있는 사람의 80%가 동의하면 시간이 남아도 투표로 넘어간다', () => {
    const now = 1_000_000;
    let state = resolveNight(begin(10, { mafia: 2, police: 1, doctor: 1 }, now), {}, now + 10);
    expect(state.public.phase).toBe('day');
    const alive = state.public.seats.flatMap((seat, index) => (seat.joined && seat.alive ? [index] : []));
    const tally = nextAgreeTally(state.public);
    expect(tally.need).toBe(Math.ceil(alive.length * 0.8));
    for (const seat of alive.slice(0, tally.need - 1)) state = setSeatReady(state, seat, true).state;
    expect(tick(state, now + 30, zero).public.phase).toBe('day');
    state = setSeatReady(state, alive[0], false).state;
    state = setSeatReady(state, alive[tally.need - 1], true).state;
    expect(nextAgreeTally(state.public).agree).toBe(tally.need - 1);
    state = setSeatReady(state, alive[0], true).state;
    const after = tick(state, now + 40, zero);
    expect(after.public.phase).toBe('vote');
    expect(after.public.nextReady.every((v) => v === false)).toBe(true);
  });

  it('떠난 사람과 밤·투표 중의 동의는 세지 않는다', () => {
    const now = 1_000_000;
    let state = begin(6, { mafia: 1, police: 0, doctor: 0 }, now);
    expect(setSeatReady(state, 0, true).state.public.nextReady[0]).toBe(false);
    state = openVote(resolveNight(state, {}, now + 10), now + 20);
    expect(state.public.phase).toBe('vote');
    expect(setSeatReady(state, 0, true).state.public.nextReady[0]).toBe(false);
  });
});
