import { describe, expect, it } from 'vitest';
import { addBot, runBots } from './bots';
import { randomFor } from './casebook';
import { ABSTAIN_TARGET, applyPlayerAction, buildMafiaBoard, buildPrivate, enterDay, createClassicRoom, createRoom, ghostReady, joinSeat, setConfig, setSeatReady, skipPhase, startGame, tick } from './engine';
import { prepareRematch } from './rematch';
import { ghostTurn } from '../ui/trial-view';
import { GHOST_THINK_MS, ghostKeep, ghostTurned, JUDGE_MS, outNeed } from './trial';
import { privateFromRtdb, restoreHostState } from '../sync/restore';
import { toRtdb } from '../sync/rtdb-sim';
import type { GameState } from './types';

const T = 1797312000000;
const rng = () => 0.42;
const living = (s: GameState) => s.public.seats.flatMap((x, i) => (x.joined && x.alive ? [i] : []));
const vote = (s: GameState, seat: number, target: number, now: number) => applyPlayerAction(s, { type: 'vote', seat, target }, now);
const night = (s: GameState, seat: number, target: number, now: number) => applyPlayerAction(s, { type: 'night', seat, target }, now);
/** 아홉 명이 시작하고, 시민 하나가 이미 유령이 된 판. */
function haunted(n = 9): { s: GameState; ghost: number } {
  let s = createClassicRoom('4321');
  for (let i = 0; i < n; i++) s = setSeatReady(joinSeat(s, i, 'user' + i, '손' + i).state, i, true).state;
  s = startGame(s, randomFor(11), T).state;
  const ghost = s.secret.roles.indexOf('citizen');
  s = structuredClone(s);
  s.public.seats[ghost].alive = false;
  s.public.alive -= 1;
  return { s, ghost };
}
/** who를 세워 '살릴까 내보낼까'까지 간다. */
function toJudge(s: GameState, who: number, from = T + 1000) {
  let now = from;
  s = skipPhase(s, now, rng);
  living(s).filter((i) => i !== who).forEach((i) => { s = vote(s, i, who, now).state; });
  s = skipPhase(s, now, rng);
  for (let i = 0; i < 400 && s.public.trial?.step !== 'judge'; i++) s = tick(s, (now += 200), rng);
  expect(s.public.trial?.step).toBe('judge');
  return { s, now };
}
const until = (s: GameState, now: number, ok: (s: GameState) => boolean) => {
  for (let i = 0; i < 600 && !ok(s); i++) s = tick(s, (now += 100), rng);
  return { s, now };
};

describe('유령의 마지막 한 표', () => {
  it('지목 투표에는 못 끼지만, 재판에서는 딱 한 번 던질 수 있다', () => {
    const { s: start, ghost } = haunted();
    const who = living(start).at(-1)!;
    const voting = skipPhase(start, T + 1000, rng);
    expect(vote(voting, ghost, who, T + 1000).error).toBeTruthy();
    let { s, now } = toJudge(start, who);
    expect(buildPrivate(s, ghost).ghost).toMatchObject({ vote: 'ready', eye: false, cast: null });
    expect(buildPrivate(s, living(s)[0]).ghost).toBeUndefined();
    s = vote(s, ghost, who, now).state;
    expect(buildPrivate(s, ghost).ghost?.cast).toBe(who);
    // 공개된 '정한 사람 수'에는 넣지 않는다(누가 던졌는지 새지 않게).
    expect(s.public.voteCast).toBe(0);
    ({ s, now } = until(s, now, (x) => x.public.trial?.step === 'count'));
    expect(s.public.trial).toMatchObject({ jury: 8, ghosts: 1 });
    ({ s, now } = until(s, now, (x) => x.public.trial?.step === 'verdict'));
    expect(s.public.trial).toMatchObject({ out: 1, stay: 7, gOut: 1, gStay: 0, result: 'stay' });
    expect(buildPrivate(s, ghost).ghost?.vote).toBe('used');
    expect(ghostReady(s, ghost)).toBe(false);
  });

  it('유령의 표가 결과를 뒤집는다: 산 사람은 반반인데 유령이 내보낸다', () => {
    const { s: start, ghost } = haunted(8);
    const who = living(start).at(-1)!;
    let { s, now } = toJudge(start, who);
    const jury = living(s).filter((i) => i !== who);
    expect(jury).toHaveLength(6);
    jury.forEach((i, k) => { s = vote(s, i, k < 3 ? who : ABSTAIN_TARGET, now).state; });
    const plain = until(s, now, (x) => x.public.trial?.step === 'verdict').s;
    expect(plain.public.trial).toMatchObject({ out: 3, stay: 3, result: 'stay' });
    s = vote(s, ghost, who, now).state;
    const flipped = until(s, now, (x) => x.public.trial?.step === 'verdict').s;
    expect(outNeed(7)).toBe(4);
    expect(flipped.public.trial).toMatchObject({ out: 4, stay: 3, result: 'out' });
    expect(ghostTurned(flipped.public.trial!)).toBe(true);
    expect(ghostTurned(plain.public.trial!)).toBe(false);
    const after = until(flipped, now + 5000, (x) => !x.public.trial).s;
    expect(after.secret.highlights!.some((row) => row.kind === 'ghost')).toBe(true);
  });

  it('유령의 표는 산 사람의 표를 다 연 뒤에 나타난다', () => {
    const { s: start, ghost } = haunted();
    const who = living(start).at(-1)!;
    let { s, now } = toJudge(start, who);
    living(s).filter((i) => i !== who).forEach((i, k) => { s = vote(s, i, k % 2 ? who : ABSTAIN_TARGET, now).state; });
    s = vote(s, ghost, who, now).state;
    let appeared = 0;
    for (let i = 0; i < 600 && s.public.trial?.step !== 'verdict'; i++) {
      const next = tick(s, (now += 100), rng);
      if (ghostTurn(s.public.trial, next.public.trial)) {
        appeared += 1;
        expect(next.public.trial).toMatchObject({ gOut: 0, gStay: 0 });
        expect(next.public.trial!.out + next.public.trial!.stay).toBe(7);
      }
      s = next;
    }
    expect(appeared).toBe(1);
  });

  it('열기 전에는 바꾸거나 도로 거둘 수 있고, 거두면 한 표가 남는다', () => {
    const { s: start, ghost } = haunted();
    const who = living(start).at(-1)!;
    let { s, now } = toJudge(start, who);
    s = vote(s, ghost, who, now).state;
    s = vote(s, ghost, ABSTAIN_TARGET, now).state;
    expect(buildPrivate(s, ghost).ghost?.cast).toBe(ABSTAIN_TARGET);
    // 실제 방에서는 '살려 둔다'가 내 자리 번호로 온다. 거두기로 오해하지 않는다.
    expect(buildPrivate(vote(s, ghost, ghost, now).state, ghost).ghost?.cast).toBe(ABSTAIN_TARGET);
    s = vote(s, ghost, ghostKeep(ghost, who), now).state;
    expect(buildPrivate(s, ghost).ghost?.cast).toBeNull();
    s = until(s, now, (x) => x.public.trial?.step === 'verdict').s;
    expect(s.public.trial?.ghosts).toBe(0);
    expect(buildPrivate(s, ghost).ghost?.vote).toBe('ready');
  });

  it('산 사람이 다 정해도, 한 표를 쥔 유령이 있으면 고민할 틈을 준다', () => {
    const { s: start, ghost } = haunted();
    const who = living(start).at(-1)!;
    const go = (s: GameState, now: number) => {
      living(s).filter((i) => i !== who).forEach((i) => { s = vote(s, i, ABSTAIN_TARGET, now + 500).state; });
      return s.public.phaseEndsAt! - (s.secret.voteDeadline! - JUDGE_MS);
    };
    const a = toJudge(start, who);
    expect(go(a.s, a.now)).toBeGreaterThanOrEqual(GHOST_THINK_MS);
    const blind = night(a.s, ghost, ghost, a.now).state;
    expect(go(blind, a.now)).toBeLessThan(GHOST_THINK_MS);
  });

  it('유령의 눈을 뜨면 한 표가 사라진다', () => {
    const { s: start, ghost } = haunted();
    const who = living(start).at(-1)!;
    let { s, now } = toJudge(start, who);
    s = vote(s, ghost, who, now).state;
    s = night(s, ghost, ghost, now).state;
    expect(buildPrivate(s, ghost).ghost).toMatchObject({ vote: 'gone', eye: true, cast: null });
    expect(vote(s, ghost, who, now).error).toBeTruthy();
    s = until(s, now, (x) => x.public.trial?.step === 'verdict').s;
    expect(s.public.trial).toMatchObject({ out: 0, ghosts: 0 });
  });

  it('눈을 감은 유령은 밤마다 짚어 추리왕을 계속 겨룬다. 밤의 결과에는 끼어들지 않는다', () => {
    const { s: start, ghost } = haunted();
    let now = T + 1000;
    let s = skipPhase(skipPhase(start, now, rng), now, rng);
    ({ s, now } = until(s, now, (x) => x.public.phase === 'night'));
    const mafia = s.secret.roles.findIndex((r, i) => r === 'mafia' && s.public.seats[i].alive);
    s = night(s, ghost, mafia, now).state;
    expect(buildPrivate(s, ghost).ghost?.pick).toBe(mafia);
    expect(s.public.nightCast).toBe(0);
    s = skipPhase(s, now, rng);
    expect(s.secret.guessLog).toContainEqual({ day: s.public.day, seat: ghost, target: mafia, correct: true });
    expect(s.public.seats[mafia].alive).toBe(true);
  });

  it('저장했다 불러와도 쓴 표와 뜬 눈을 기억하고, 새 판에서는 되돌린다', () => {
    const { s: start, ghost } = haunted();
    const who = living(start).at(-1)!;
    let { s, now } = toJudge(start, who);
    s = vote(s, ghost, who, now).state;
    s = until(s, now, (x) => x.public.trial?.step === 'count').s;
    const back = restoreHostState(toRtdb(s.public), toRtdb({ ...s.secret, seatTokens: s.seatTokens })).state;
    expect(buildPrivate(back, ghost).ghost?.vote).toBe('used');
    expect(until(back, now, (x) => x.public.trial?.step === 'verdict').s.public.trial?.gOut).toBe(1);
    const again = prepareRematch({ ...s, public: { ...s.public, phase: 'ended' } } as GameState);
    expect(again.secret.ghosts).toBeUndefined();
  });

  it('유령의 표는 실제 방의 폰까지 빠짐없이 간다', () => {
    // 폰은 데이터베이스에서 온 문서를 칸마다 옮겨 담는다. 새 칸을 빠뜨리면 혼자 시험할 때는 되는데 실제 방에서만 안 된다.
    const { s: start, ghost } = haunted();
    const who = living(start).at(-1)!;
    const { s, now } = toJudge(start, who);
    const phone = (x: GameState) => privateFromRtdb(toRtdb(buildPrivate(x, ghost)))!;
    expect(phone(s).ghost).toEqual({ vote: 'ready', eye: false, cast: null, pick: null });
    expect(phone(vote(s, ghost, who, now).state).ghost?.cast).toBe(who);
    expect(phone(night(s, ghost, ghost, now).state).ghost).toMatchObject({ vote: 'gone', eye: true });
    for (const seat of [ghost, who, living(s)[0]]) {
      const full = buildPrivate(s, seat);
      const got = privateFromRtdb(toRtdb(full))! as unknown as Record<string, unknown>;
      const lost = Object.entries(full).filter(([key, value]) => value != null && JSON.stringify(got[key]) !== JSON.stringify(value)).map(([key]) => key);
      expect(lost, `${seat}번 자리에서 사라진 칸`).toEqual([]);
    }
  });

  it('재판이 없는 판의 유령에게는 아무 일도 생기지 않는다', () => {
    let s = createRoom('1');
    for (let i = 0; i < 6; i++) s = setSeatReady(joinSeat(s, i, 'user' + i, '손' + i).state, i, true).state;
    s = structuredClone(startGame(s, randomFor(3), T).state);
    s.public.seats[0].alive = false;
    expect(buildPrivate(s, 0).ghost).toBeUndefined();
    expect(night(s, 0, 0, T).error).toBeTruthy();
  });

  it('사람이 줄수록 낮 토론이 짧아진다(재판이 있는 판만)', () => {
    const { s } = haunted();
    const full = enterDay(structuredClone(s), T).public.phaseDurationMs;
    expect(full).toBe(Math.round(180_000 * (8 / 9)));
    const few = structuredClone(s);
    living(few).slice(0, 5).forEach((i) => { few.public.seats[i].alive = false; });
    expect(enterDay(structuredClone(few), T).public.phaseDurationMs).toBe(99_000);
    expect(enterDay(setConfigRaw(few, { trial: false }), T).public.phaseDurationMs).toBe(180_000);
  });

  it('지령이 없는 정통에서도 마피아 동료끼리 고른 사람이 보인다', () => {
    const { s } = haunted();
    const board = buildMafiaBoard(s)!;
    expect(board.members).toHaveLength(2);
    expect(board.directiveText).toBe('');
  });

  it('AI 유령도 한 판에 한 번만 쓴다', () => {
    for (let k = 0; k < 6; k++) {
      const r = randomFor(900 + k);
      let s = createClassicRoom('1');
      for (let i = 0; i < 9; i++) s = addBot(s, r).state;
      s = startGame(s, r, T).state;
      let now = T, cast = 0, dead = 0;
      for (let i = 0; i < 9000 && s.public.phase !== 'ended'; i++) {
        const before = s.public.trial?.step;
        s = runBots(tick(s, (now += 500), r), now, r);
        if (before === 'judge' && s.public.trial?.step === 'count') cast += s.public.trial.ghosts ?? 0;
        dead = s.public.seats.filter((x) => x.joined && !x.alive).length;
      }
      expect(cast).toBeLessThanOrEqual(dead);
      expect(s.secret.ghosts?.used.filter(Boolean).length ?? 0).toBe(cast);
    }
  });
});

const setConfigRaw = (s: GameState, patch: Parameters<typeof setConfig>[1]): GameState => ({ ...s, public: { ...s.public, config: { ...s.public.config, ...patch } } }) as GameState;
