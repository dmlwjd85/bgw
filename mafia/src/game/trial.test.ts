import { describe, expect, it } from 'vitest';
import { addBot, runBots } from './bots';
import { randomFor } from './casebook';
import { applyHumanSay, sayOptions } from './chat';
import { applyPlayerAction, buildPrivate, createClassicRoom, createRoom, joinSeat, leaveGame, publicSnapshot, revealStalled, setConfig, setSeatReady, skipPhase, startGame, tick, ABSTAIN_TARGET } from './engine';
import { countBeat, houseMode, JUDGE_MS, MANOR, orderBallots, outNeed, PLEA_MS, trialOn } from './trial';
import { restoreHostState, publicFromRtdb } from '../sync/restore';
import { toRtdb } from '../sync/rtdb-sim';
import { planVoice, voiceSnap } from '../voice/cues';
import { ROLES, skillsOf } from './roles';
import type { GameState } from './types';

const T = 1797312000000;
const rng = () => 0.42;
function room(n = 7, patch = {}): GameState {
  let s = setConfig(createClassicRoom('4321'), patch).state;
  for (let i = 0; i < n; i++) s = setSeatReady(joinSeat(s, i, 'user' + i, '손' + i).state, i, true).state;
  return startGame(s, randomFor(11), T).state;
}
const living = (s: GameState) => s.public.seats.flatMap((x, i) => (x.joined && x.alive ? [i] : []));
const vote = (s: GameState, seat: number, target: number, now: number) => applyPlayerAction(s, { type: 'vote', seat, target }, now);
/** 모두가 who를 지목하게 하고, 변론이 열릴 때까지 돌린다. */
function toPlea(s: GameState, who: number, votes = 99) {
  let now = T + 1000;
  s = skipPhase(s, now, rng);
  expect(s.public.phase).toBe('vote');
  living(s).filter((i) => i !== who).slice(0, votes).forEach((i) => { s = vote(s, i, who, now).state; });
  s = skipPhase(s, now, rng);
  for (let i = 0; i < 60 && !s.public.trial && s.public.phase === 'reveal'; i++) s = tick(s, (now += 500), rng);
  return { s, now };
}
const run = (s: GameState, now: number, until: (s: GameState) => boolean) => {
  for (let i = 0; i < 200 && !until(s); i++) s = tick(s, (now += 200), rng);
  return { s, now };
};

describe('최후의 변론', () => {
  it('새 방은 정통이다: 변론은 있고 지령·저택 사건·뒷조사는 없다', () => {
    const s = room();
    expect(houseMode(s.public.config)).toBe('classic');
    expect(s.secret.directive).toBeNull();
    const mafia = s.secret.roles.indexOf('mafia');
    expect(buildPrivate(s, mafia).dig ?? null).toBeNull();
    expect(applyPlayerAction(s, { type: 'dig', seat: mafia, target: living(s).find((i) => s.secret.roles[i] !== 'mafia')! } as never, T).state.secret.dig).toBeNull();
    const manor = room(7, MANOR);
    expect(houseMode(manor.public.config)).toBe('manor');
    expect(manor.secret.directive).not.toBeNull();
  });

  it('예전 방과 혼자 하기에는 끼어들지 않는다', () => {
    expect(trialOn(createRoom('1').public.config)).toBe(false);
    expect(trialOn({ ...createClassicRoom('1').public.config, soloLevel: 'normal' })).toBe(false);
  });

  it('지목 → 변론 20초 → 정하기 → 하나씩 열기 → 판결 → 추방 순서로 간다', () => {
    const town = room().secret.roles.findIndex((r) => r === 'citizen');
    let { s, now } = toPlea(room(), town);
    expect(s.public.trial).toMatchObject({ seat: town, step: 'plea', ms: PLEA_MS, jury: 6, votes: 6 });
    expect(s.public.phase).toBe('reveal');
    // 변론 중에는 투표도 다른 사람의 끼어들기도 안 된다.
    const other = living(s).find((i) => i !== town)!;
    expect(vote(s, other, town, now).error).toBeTruthy();
    ({ s, now } = run(s, now, (x) => x.public.trial?.step === 'judge'));
    expect(s.public.phase).toBe('vote');
    expect(s.public.phaseDurationMs).toBe(JUDGE_MS);
    expect(vote(s, town, ABSTAIN_TARGET, now).error).toBeTruthy();
    expect(buildPrivate(s, town).actKind).toBe('none');
    for (const i of living(s).filter((x) => x !== town).slice(0, 4)) s = vote(s, i, town, now).state;
    for (const i of living(s).filter((x) => x !== town).slice(4)) s = vote(s, i, ABSTAIN_TARGET, now).state;
    // 모두 정하면 마감을 당긴다.
    expect(s.public.phaseEndsAt! - now).toBeLessThan(2000);
    ({ s, now } = run(s, now, (x) => x.public.trial?.step === 'count'));
    // 누가 어느 쪽이었는지는 새지 않는다.
    expect(JSON.stringify(publicSnapshot(s).trial)).not.toContain('ballots');
    ({ s, now } = run(s, now, (x) => x.public.trial?.step === 'verdict'));
    expect(s.public.trial).toMatchObject({ out: 4, stay: 2, result: 'out' });
    expect(s.public.seats[town].alive).toBe(true);
    ({ s, now } = run(s, now, (x) => x.public.phase === 'night'));
    expect(s.public.trial).toBeNull();
    expect(s.public.runoff).toBeNull();
    expect(s.public.seats[town].alive).toBe(false);
    expect(s.public.outcome).toContain('마피아는 아니었습니다');
    expect(s.public.voteCounts?.[0]).toEqual({ seat: town, count: 6 });
  });

  it('절반을 넘기지 못하면 살아남는다. 정하지 않은 사람은 살리는 표다', () => {
    const mafia = room().secret.roles.indexOf('mafia');
    let { s, now } = toPlea(room(), mafia, 2);
    expect(s.public.trial).toMatchObject({ seat: mafia, votes: 2 });
    ({ s, now } = run(s, now, (x) => x.public.trial?.step === 'judge'));
    for (const i of living(s).filter((x) => x !== mafia).slice(0, 3)) s = vote(s, i, mafia, now).state;
    ({ s, now } = run(s, now, (x) => x.public.phase === 'night'));
    expect(s.public.seats[mafia].alive).toBe(true);
    expect(s.public.outcome).toContain('살아남았습니다');
    // 되감기에는 놓친 마피아로 남는다.
    expect(s.secret.highlights!.some((row) => row.kind === 'spared' && row.seat === mafia)).toBe(true);
  });

  it('한 표만 받은 사람은 서지 않는다', () => {
    const { s } = toPlea(room(), 0, 1);
    expect(s.public.trial).toBeNull();
    expect(s.public.phase).toBe('night');
    expect(s.public.outcome).toContain('아무도 불빛 아래 서지 않았습니다');
  });

  it('둘이 두 표씩 비겨도 결선으로 간다. 결선에서도 비기면 아무도 서지 않는다', () => {
    let now = T + 1000;
    let s = skipPhase(room(), now, rng);
    for (const [i, t] of [[0, 1], [2, 1], [1, 0], [3, 0]]) s = vote(s, i, t, now).state;
    s = skipPhase(s, now, rng);
    ({ s, now } = run(s, now, (x) => !!x.public.runoff || x.public.phase === 'night'));
    expect(s.public.runoff?.cands.sort()).toEqual([0, 1]);
    for (const [i, t] of [[2, 1], [3, 0]]) s = vote(s, i, t, now).state;
    s = skipPhase(s, now, rng);
    ({ s, now } = run(s, now, (x) => !!x.public.trial || x.public.phase === 'night'));
    expect(s.public.trial ?? null).toBeNull();
    expect(s.public.phase).toBe('night');
  });

  it('직업 카드에는 이번 판에 쓰는 기술만 적힌다', () => {
    const lines = (house: { dig: boolean; events: boolean }) => ROLES.flatMap((role) => skillsOf(role, house)).join('\n');
    expect(lines({ dig: true, events: true })).toMatch(/뒷조사[\s\S]*정전/);
    expect(lines({ dig: false, events: false })).not.toMatch(/뒷조사|정전/);
  });

  it('목소리는 불빛 아래 설 때 한 번만 읽고, 정하는 동안은 조용하다', () => {
    const base = room();
    const { s, now } = toPlea(base, 1);
    const before = voiceSnap({ ...s, public: { ...s.public, trial: null } } as GameState);
    expect(planVoice(before, s)).toContain('defense_start');
    const judging = run(s, now, (x) => x.public.trial?.step === 'judge').s;
    expect(planVoice(voiceSnap(s), judging)).toEqual([]);
  });

  it('변론하는 사람은 일찍 마칠 수 있고, 대사 세 가지가 주어진다', () => {
    let { s, now } = toPlea(room(), 2);
    const options = sayOptions(s.public, 2);
    expect(options.map((o) => o.kind)).toEqual(['self', 'counter', 'defend']);
    expect(sayOptions(s.public, 3)).toEqual([]);
    const said = applyHumanSay(s, 2, options[0], now);
    expect(said.error).toBeUndefined();
    expect(said.state.public.botTalk!.at(-1)).toMatchObject({ seat: 2, tag: 'plea', key: 'reveal:1', text: options[0].text });
    expect(applyHumanSay(s, 3, options[0], now).error).toBeTruthy();
    const done = vote(said.state, 2, 2, now).state;
    s = tick(done, now + 1, rng);
    expect(s.public.trial?.step).toBe('judge');
  });

  it('변론하던 사람이 나가면 재판을 접고 밤으로 간다', () => {
    const town = room().secret.roles.findIndex((r) => r === 'citizen');
    const { s, now } = toPlea(room(), town);
    const left = leaveGame(s, town, now, rng);
    expect(left.public.trial).toBeNull();
    expect(left.public.phase).toBe('night');
    expect(left.public.outcome).toContain('재판이 멈췄습니다');
  });

  it('방장이 넘어가기를 거듭 눌러도 순서대로 끝난다', () => {
    let { s, now } = toPlea(room(), 1);
    const steps: string[] = [];
    for (let i = 0; i < 8 && s.public.phase !== 'night' && s.public.phase !== 'ended'; i++) {
      steps.push(s.public.trial?.step ?? '');
      s = skipPhase(s, (now += 100), rng);
    }
    expect(steps).toEqual(['plea', 'judge', 'count', 'verdict'].filter((x) => steps.includes(x)));
    expect(['night', 'ended']).toContain(s.public.phase);
  });

  it('어느 순간에 저장했다 불러와도 이어진다', () => {
    let { s, now } = toPlea(room(9), 2);
    const seen = new Set<string>();
    for (let i = 0; i < 400 && s.public.trial; i++) {
      seen.add(s.public.trial.step);
      s = restoreHostState(toRtdb(publicSnapshot(s)), toRtdb({ ...s.secret, seatTokens: s.seatTokens })).state;
      expect(publicFromRtdb(toRtdb(publicSnapshot(s)))!.trial).toEqual(s.public.trial);
      if (s.public.trial?.step === 'judge' && !s.secret.votes[4]) s = vote(s, 4, 2, now).state;
      s = tick(s, (now += 200), rng);
    }
    expect([...seen]).toEqual(['plea', 'judge', 'count', 'verdict']);
    expect(s.public.phase).toBe('night');
  });

  it('변론 20초를 시계가 멈춘 것으로 오해하지 않는다', () => {
    const { s, now } = toPlea(room(), 1);
    expect(revealStalled(s, now + 21_000, now)).toBe(false);
    expect(revealStalled(s, now + 60_000, now)).toBe(true);
  });

  it('표를 여는 순서는 결과를 바꾸지 않고, 승부는 가장 늦게 갈린다', () => {
    const r = randomFor(3);
    for (let jury = 3; jury <= 14; jury++) for (let out = 0; out <= jury; out++) {
      const list = orderBallots(out, jury - out, r);
      expect(list).toHaveLength(jury);
      expect(list.filter(Boolean)).toHaveLength(out);
      const need = outNeed(jury), safe = jury - need + 1;
      const at = list.findIndex((_, i) => { const o = list.slice(0, i + 1).filter(Boolean).length; return o >= need || i + 1 - o >= safe; });
      const loser = out >= need ? jury - out : out;
      expect(at + 1).toBe(loser + (out >= need ? need : safe));
      expect(countBeat(list, at)).toBeGreaterThan(countBeat(list, at + 1));
    }
  });

  it('AI끼리도 변론하고 정하며 끝까지 간다. 변론 중에는 선 사람만 말한다', () => {
    let judged = 0, spared = 0;
    for (let k = 0; k < 12; k++) {
      const r = randomFor(900 + k);
      let s = createClassicRoom('77' + k);
      for (let i = 0; i < 8; i++) s = addBot(s, r).state;
      s = startGame(s, r, T).state;
      let now = T;
      for (let i = 0; i < 8000 && s.public.phase !== 'ended'; i++) {
        const before = s.public.trial;
        s = runBots(tick(s, (now += 400), r), now, r);
        const t = s.public.trial;
        if (t && t.step !== 'plea') { const last = s.public.botTalk!.at(-1)!; if (last.key.startsWith('reveal')) expect(last.seat).toBe(t.seat); }
        if (before?.step === 'count' && t?.step === 'verdict') { judged += 1; if (t.result === 'stay') spared += 1; }
      }
      expect(s.public.phase).toBe('ended');
    }
    expect(judged).toBeGreaterThan(12);
    // 살아남기도, 떠나기도 한다.
    expect(spared / judged).toBeGreaterThan(0.15);
    expect(spared / judged).toBeLessThan(0.75);
  });
});
