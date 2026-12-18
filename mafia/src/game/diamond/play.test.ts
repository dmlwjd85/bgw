import { describe, expect, it } from 'vitest';
import { addBot, runBots } from '../bots';
import { randomFor } from '../casebook';
import { createWitnessRoom, joinSeat, setConfig, setSeatReady, startGame, tick } from '../engine';
import type { GameState } from '../types';
import { autoPlay } from './bots';
import { roleOf, thiefCount } from './case';
import * as K from './codec';
import { active, caseOf, fileAction, fileAdvance, handFor, HOLD, key, normalizeFile, restoreHand } from './play';

const T0 = 1_000_000;

/** 사람 humans명과 AI로 n명 방을 열고 사건 파일을 시작한다. */
function room(n: number, seed: number, humans = 0): GameState {
  let s = setConfig(createWitnessRoom('7324'), { caseFile: true }).state;
  const rng = randomFor(seed);
  for (let i = 0; i < humans; i++) s = setSeatReady(joinSeat(s, i, 'user' + i, '친구' + (i + 1)).state, i, true).state;
  for (let i = humans; i < n; i++) s = addBot(s, rng).state;
  const res = startGame(s, rng, T0);
  expect(res.error).toBeUndefined();
  return res.state;
}

/** AI끼리 끝까지 둔다. proxy가 0 이상이면 0번 자리를 그 솜씨로 대신 둔다. */
function play(start: GameState, seed: number, proxy = -1): GameState {
  const rng = randomFor(seed * 31 + 7), mine = randomFor(seed * 17 + 3);
  let s = start, now = T0, next = now + 2000;
  for (let step = 0; step < 60000 && s.public.phase !== 'ended'; step++) {
    now += 250;
    s = runBots(tick(s, now, rng), now, rng);
    if (proxy >= 0 && now >= next) {
      const before = s;
      s = autoPlay(s, 0, now, mine, proxy);
      next = now + (s === before ? 1500 : 2500);
    }
  }
  return s;
}

const stageOf = (s: GameState) => s.public.file!.stage;
const push = (s: GameState, now: number) => fileAdvance(s, now, true);
function toStage(s: GameState, stage: number, now: number): GameState {
  for (let i = 0; i < 8 && stageOf(s) !== stage; i++) s = push(s, now);
  expect(stageOf(s)).toBe(stage);
  return s;
}
const stampOf = (s: GameState) => K.stamp(s.public.day, stageOf(s));
function nominate(s: GameState, seat: number, target: number, now: number): GameState {
  const res = fileAction(s, seat, K.op(K.NOMINATE, target + 20 * stampOf(s)), now);
  expect(res.error).toBeUndefined();
  return res.state;
}
function vote(s: GameState, seat: number, yes: boolean, now: number): GameState {
  const res = fileAction(s, seat, K.op(K.VOTE, (yes ? 1 : 0) + 2 * stampOf(s)), now);
  expect(res.error).toBeUndefined();
  return res.state;
}
const texts = (s: GameState, kind: string) => s.public.file!.lines.filter((l) => l.kind === kind).map((l) => l.text);
const seatsOf = (s: GameState) => s.public.file!.crew.map((g) => g.seat);

/** 한 사람을 지목해 체포 투표까지 치른다. yes는 찬성하는 사람 수. */
function trial(s: GameState, suspect: number, yes: number, now: number): GameState {
  s = toStage(s, 2, now);
  for (const seat of seatsOf(s).filter((x) => active(s.public, x))) s = nominate(s, seat, seat === suspect ? HOLD : suspect, now);
  s = push(s, now);
  expect(stageOf(s)).toBe(3);
  expect(s.public.file!.suspect).toBe(suspect);
  s = toStage(s, 5, now);
  const voters = seatsOf(s).filter((x) => active(s.public, x) && x !== suspect);
  voters.forEach((seat, i) => { s = vote(s, seat, i < yes, now); });
  s = push(s, now);
  return s;
}

describe('자정의 다이아몬드 진행', () => {
  it('4~15인 모두 AI끼리 4턴 안에 결말까지 간다', () => {
    for (const n of [4, 5, 6, 8, 11, 15]) {
      const s = play(room(n, 500 + n), n);
      const c = s.public.file!;
      expect(s.public.phase).toBe('ended');
      expect(['town', 'mafia']).toContain(s.public.winner);
      expect(s.public.day).toBeLessThanOrEqual(4);
      expect(c.count).toBe(thiefCount(n));
      expect(c.ending).toBeDefined();
      expect(c.ending!.scenes.length).toBeGreaterThanOrEqual(5);
      expect(s.public.revealedRoles?.length).toBe(n);
      const cs = caseOf(s.secret.file!);
      const free = cs.thieves.some((t) => active(s.public, t));
      expect(s.public.winner).toBe(free ? 'mafia' : 'town');
    }
  }, 120000);

  it('사람이 시민이든 도둑이든 대신 두어도 끝까지 간다', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const s = play(room(6, 900 + seed, 1), seed, seed % 4);
      expect(s.public.phase).toBe('ended');
      expect(s.public.file!.ending!.goals.every((g) => typeof g.done === 'boolean')).toBe(true);
    }
  }, 120000);

  it('시민의 손에는 일당이 드러나지 않고, 일당은 서로와 계획을 안다', () => {
    const s = room(6, 77, 6);
    const cs = caseOf(s.secret.file!);
    for (const seat of seatsOf(s)) {
      const hand = handFor(s, seat)!;
      expect(hand.card.timeline.length).toBe(5);
      expect(hand.card.goal).not.toBe('');
      if (roleOf(cs, seat) >= 0) {
        expect(hand.team!.mates.map((m) => m.seat).sort()).toEqual(cs.thieves.filter((t) => t !== seat).sort());
        expect(hand.team!.plan.length).toBeGreaterThan(3);
      } else {
        expect(hand.team).toBeUndefined();
        expect(hand.card.role).toBe(-1);
        expect(hand.card.secret).not.toBe('');
      }
    }
    // 모두가 보는 판에는 누가 도둑인지 적힌 곳이 없다.
    const open = JSON.stringify(s.public.file);
    expect(open).not.toContain('thieves');
    expect(s.public.revealedRoles ?? []).toEqual([]);
    expect(handFor(s, 14)).toBeUndefined();
  });
});

describe('지목과 체포 규칙', () => {
  it('한 사람이라도 지목하면 심문이 열리고, 보류는 막지 못한다', () => {
    let s = toStage(room(6, 11, 6), 2, T0 + 1000);
    s = nominate(s, 0, 3, T0 + 2000);
    for (const seat of [1, 2, 3, 4, 5]) s = nominate(s, seat, HOLD, T0 + 2000);
    s = fileAdvance(s, T0 + 6000);
    expect(stageOf(s)).toBe(3);
    expect(s.public.file!.suspect).toBe(3);
    expect(texts(s, 'nominate').pop()).toContain('1표로 지목');
  });

  it('모두 보류하거나 아무도 고르지 않으면 심문 없이 넘어간다', () => {
    let s = toStage(room(6, 12, 6), 2, T0 + 1000);
    for (const seat of seatsOf(s)) s = nominate(s, seat, HOLD, T0 + 2000);
    s = push(s, T0 + 3000);
    expect(stageOf(s)).toBe(6);
    expect(texts(s, 'result').pop()).toContain('모두 보류');

    let idle = toStage(room(6, 13, 6), 2, T0 + 1000);
    idle = push(idle, T0 + 3000);
    expect(stageOf(idle)).toBe(6);
    expect(texts(idle, 'result').pop()).toContain('아무도 지목하지 않아');
    expect(idle.public.file!.idle[key(0)]).toBe(1);
  });

  it('표가 똑같고 수첩으로도 가릴 수 없으면 아무도 심문하지 않는다', () => {
    let s = toStage(room(6, 14, 6), 2, T0 + 1000);
    for (const seat of [0, 1, 2]) s = nominate(s, seat, 4, T0 + 2000);
    for (const seat of [3, 4, 5]) s = nominate(s, seat, 1, T0 + 2000);
    s = push(s, T0 + 3000);
    expect(stageOf(s)).toBe(6);
    expect(texts(s, 'result').pop()).toContain('똑같이 갈려서');
  });

  it('단계가 지난 뒤 늦게 온 지목은 버린다', () => {
    const s = toStage(room(6, 15, 6), 2, T0 + 1000);
    const late = fileAction(s, 0, K.op(K.NOMINATE, 3 + 20 * K.stamp(s.public.day, 1)), T0 + 2000);
    expect(late.state.secret.file!.noms[key(0)]).toBeUndefined();
    const self = fileAction(s, 0, K.op(K.NOMINATE, 0 + 20 * stampOf(s)), T0 + 2000);
    expect(self.error).toBeDefined();
  });

  it('찬성이 절반을 넘어야 체포하고, 딱 절반이면 물증이 없을 때 풀어 준다', () => {
    const start = room(6, 21, 6);
    const cs = caseOf(start.secret.file!);
    const innocent = seatsOf(start).find((x) => roleOf(cs, x) < 0)!;
    // 6명: 지목된 사람을 뺀 5명 가운데 3명 찬성은 딱 절반(6명의 절반)이다.
    const even = trial(start, innocent, 3, T0 + 1000);
    expect(even.public.file!.arrests).toEqual([]);
    expect(active(even.public, innocent)).toBe(true);
    expect(texts(even, 'result').pop()).toContain('딱 절반');
    const over = trial(start, innocent, 4, T0 + 1000);
    expect(over.public.file!.arrests).toEqual([{ seat: innocent, day: 1, role: -1 }]);
    expect(active(over.public, innocent)).toBe(false);
    // 체포된 사람은 더 움직일 수 없다.
    const after = toStage(push(over, T0 + 2000), 0, T0 + 3000);
    expect(fileAction(after, innocent, K.op(K.GO, 1), T0 + 4000).error).toBeDefined();
    expect(handFor(after, innocent)).toBeDefined();
  });

  it('대도를 붙잡으면 공범 단서가 나오고, 남은 일당까지 붙잡으면 시민이 이긴다', () => {
    const start = room(6, 22, 6);
    const cs = caseOf(start.secret.file!);
    const boss = cs.thieves.find((t) => roleOf(cs, t) === 0)!;
    const mate = cs.thieves.find((t) => t !== boss)!;
    let s = trial(start, boss, 5, T0 + 1000);
    expect(s.public.file!.arrests).toEqual([{ seat: boss, day: 1, role: 0 }]);
    expect(texts(s, 'arrest').pop()).toContain('아직 저택 안에 공범이 남아 있습니다');
    expect(texts(s, 'lead').length).toBe(1);
    expect(s.public.phase).toBe('day');
    s = toStage(push(s, T0 + 2000), 0, T0 + 3000);
    expect(s.public.day).toBe(2);
    s = trial(s, mate, 4, T0 + 4000);
    s = push(s, T0 + 5000);
    expect(s.public.phase).toBe('ended');
    expect(s.public.winner).toBe('town');
    expect(s.public.file!.ending!.winner).toBe('town');
  });

  it('4턴 동안 아무도 붙잡지 못하면 대도 팀이 이긴다', () => {
    let s = room(6, 23, 6);
    let now = T0;
    for (let i = 0; i < 40 && s.public.phase !== 'ended'; i++) s = push(s, (now += 1000));
    expect(s.public.phase).toBe('ended');
    expect(s.public.day).toBe(4);
    expect(s.public.winner).toBe('mafia');
    const e = s.public.file!.ending!;
    expect(e.missed).toBeGreaterThan(0);
    expect(e.scenes.length).toBeGreaterThanOrEqual(5);
  });

  it('11인 이상에서는 범인을 붙잡은 턴에 한 번 더 지목한다', () => {
    const start = room(11, 24, 11);
    const cs = caseOf(start.secret.file!);
    expect(cs.thieves.length).toBe(3);
    let s = trial(start, cs.thieves[1], 10, T0 + 1000);
    expect(s.public.file!.arrests.length).toBe(1);
    s = push(s, T0 + 2000);
    expect(s.public.day).toBe(1);
    expect(stageOf(s)).toBe(2);
    expect(texts(s, 'turn').pop()).toContain('한 번 더 지목');
  });
});

describe('현장 조사와 토론', () => {
  it('방을 옮기고 살펴보는 것은 자유롭고, 정밀 조사는 턴마다 정해진 횟수뿐이다', () => {
    let s = room(6, 31, 6);
    const now = T0 + 1000;
    for (let r = 0; r < 8; r++) {
      const res = fileAction(s, 0, K.op(K.GO, r), now);
      expect(res.error).toBeUndefined();
      s = res.state;
      for (let spot = 0; spot < 6; spot++) s = fileAction(s, 0, K.op(K.LOOK, spot), now).state;
    }
    const hand = handFor(s, 0)!;
    expect(hand.room).toBe(7);
    expect(hand.spots.every((x) => x.state > 0)).toBe(true);
    const digs = hand.digs;
    expect(digs).toBeGreaterThan(0);
    let used = 0;
    for (let spot = 0; spot < 6; spot++) {
      const res = fileAction(s, 0, K.op(K.DIG, spot), now);
      if (!res.error) { used++; s = res.state; }
    }
    expect(used).toBe(digs);
    expect(handFor(s, 0)!.digs).toBe(0);
  });

  it('찾은 물건은 공개해야 모두의 증거가 된다', () => {
    let s = play(room(6, 32), 3);
    // 끝난 판의 기록으로, 공개된 증거에는 누가 공개했는지가 남는다.
    const c = s.public.file!;
    expect(c.found.length).toBeGreaterThan(0);
    for (const f of c.found) expect(typeof f.day).toBe('number');
    s = room(6, 33, 6);
    expect(s.public.file!.found).toEqual([]);
    expect(fileAction(s, 0, K.op(K.SHOW, 5), T0 + 1000).error).toBeDefined();
  });

  it('질문을 받으면 대답 고르기가 뜨고, 고른 대답이 수첩에 적힌다', () => {
    let s = toStage(room(6, 34, 6), 1, T0 + 1000);
    const res = fileAction(s, 0, K.op(K.ASK_WHERE, 2 * 5 + 1), T0 + 2000);
    expect(res.error).toBeUndefined();
    s = res.state;
    const pending = handFor(s, 2)!.pending!;
    expect(pending.from).toBe(0);
    expect(pending.choices.length).toBeGreaterThan(0);
    s = fileAction(s, 2, K.op(K.ANSWER, 0), T0 + 3000).state;
    expect(handFor(s, 2)!.pending).toBeUndefined();
    const answers = s.public.file!.lines.filter((l) => l.kind === 'answer');
    expect(answers.length).toBe(1);
    expect(answers[0].actor).toBe(2);
    expect(answers[0].text).toMatch(/있었어요\./);
    // 대답하지 않으면 시간이 지나 첫 대답이 저절로 적힌다.
    let slow = fileAction(toStage(room(6, 35, 6), 1, T0 + 1000), 0, K.op(K.ASK_WHO, 3 * 5 + 2), T0 + 2000).state;
    slow = fileAdvance(slow, T0 + 2000 + 46000);
    expect(handFor(slow, 3)!.pending).toBeUndefined();
    expect(slow.public.file!.lines.some((l) => l.kind === 'answer' && l.actor === 3)).toBe(true);
  });

  it('시민은 비밀을 스스로 털어놓을 수 있고, 한 번뿐이다', () => {
    let s = toStage(room(6, 36, 6), 1, T0 + 1000);
    const cs = caseOf(s.secret.file!);
    const seat = seatsOf(s).find((x) => roleOf(cs, x) < 0 && handFor(s, x)!.confessLeft)!;
    expect(seat).toBeDefined();
    const res = fileAction(s, seat, K.op(K.PLEA, K.CONFESS), T0 + 2000);
    expect(res.error).toBeUndefined();
    s = res.state;
    expect(s.public.file!.confessed).toContain(seat);
    expect(handFor(s, seat)!.confessLeft).toBe(false);
    expect(fileAction(s, seat, K.op(K.PLEA, K.CONFESS), T0 + 3000).error).toBeDefined();
    const thief = cs.thieves[0];
    expect(fileAction(s, thief, K.op(K.PLEA, K.CONFESS), T0 + 3000).error).toBeDefined();
  });

  it('도둑은 방해 공작을 조사 때 턴마다 하나만 쓸 수 있고 흔적이 남는다', () => {
    let s = room(6, 37, 6);
    const cs = caseOf(s.secret.file!);
    const thief = cs.thieves[0], citizen = seatsOf(s).find((x) => roleOf(cs, x) < 0)!;
    expect(fileAction(s, citizen, K.op(K.SABOTAGE_OP, 1 * 100 + 2), T0 + 1000).error).toBeDefined();
    const before = s.secret.file!.sab.kinds.length;
    const res = fileAction(s, thief, K.op(K.SABOTAGE_OP, 1 * 100 + 2), T0 + 1000);
    expect(res.error).toBeUndefined();
    s = res.state;
    expect(s.secret.file!.sab.kinds.length).toBe(before + 1);
    expect(texts(s, 'lock').length).toBe(1);
    // 같은 턴에 하나 더는 안 된다.
    expect(fileAction(s, thief, K.op(K.SABOTAGE_OP, 2 * 100 + citizen), T0 + 2000).error).toBeDefined();
    // 잠긴 방에서는 정밀 조사를 할 수 없다.
    s = fileAction(s, citizen, K.op(K.GO, 2), T0 + 2000).state;
    expect(handFor(s, citizen)!.locked).toBe(true);
    expect(fileAction(s, citizen, K.op(K.DIG, 0), T0 + 3000).error).toBeDefined();
  });
});

describe('저장과 복원, 전송', () => {
  /** 실시간 DB처럼 빈 배열과 빈 객체를 지우고, 배열을 번호 붙은 객체로 바꾼다. */
  function wire(value: unknown): unknown {
    if (Array.isArray(value)) {
      const rows = value.map(wire);
      if (!rows.length) return undefined;
      return Object.fromEntries(rows.map((v, i) => [String(i), v]).filter(([, v]) => v !== undefined));
    }
    if (value && typeof value === 'object') {
      const out = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, wire(v)]).filter(([, v]) => v !== undefined));
      return Object.keys(out).length ? out : undefined;
    }
    return value;
  }

  it('판 도중에 저장했다 되살려도 모든 사람의 손이 그대로다', () => {
    const rng = randomFor(5), start = room(7, 41);
    let s = start, now = T0;
    while (s.public.day < 3 && s.public.phase !== 'ended') {
      now += 250;
      s = runBots(tick(s, now, rng), now, rng);
    }
    expect(s.public.phase).toBe('day');
    const pub = wire(JSON.parse(JSON.stringify(s.public.file))) as GameState['public']['file'];
    const back = wire(JSON.parse(JSON.stringify(s.secret.file))) as GameState['secret']['file'];
    const copy = structuredClone(s);
    copy.public.file = pub;
    copy.secret.file = back;
    normalizeFile(copy.public, copy.secret.file);
    for (const seat of seatsOf(s)) {
      expect(handFor(copy, seat)).toEqual(handFor(s, seat));
      const hand = restoreHand(wire(JSON.parse(JSON.stringify(handFor(s, seat)))) as NonNullable<ReturnType<typeof handFor>>);
      expect(hand.card.timeline.length).toBe(5);
      expect(Array.isArray(hand.bag) && Array.isArray(hand.know) && Array.isArray(hand.notes)).toBe(true);
    }
    // 되살린 판으로도 끝까지 간다.
    const end = play(copy, 9);
    expect(end.public.phase).toBe('ended');
  }, 120000);

  it('끝난 판을 되살려도 결말 재현이 그대로다', () => {
    const s = play(room(6, 42), 2);
    const copy = structuredClone(s);
    copy.public.file = wire(JSON.parse(JSON.stringify(s.public.file))) as GameState['public']['file'];
    normalizeFile(copy.public, copy.secret.file);
    expect(copy.public.file!.ending).toEqual(s.public.file!.ending);
  }, 60000);

  it('모든 동작은 방의 쪽지 통로를 오가도 같은 숫자로 돌아온다', () => {
    for (let fam = 0; fam <= K.SABOTAGE_OP; fam++)
      for (const arg of [0, 1, 16, 99, 100, 437, 999, 1999]) {
        const code = K.op(fam, arg);
        const slip = K.toSlip(code);
        expect(slip.id).toBeGreaterThanOrEqual(0);
        expect(slip.id).toBeLessThanOrEqual(99);
        expect(slip.choice).toBeGreaterThanOrEqual(0);
        expect(slip.choice).toBeLessThanOrEqual(99);
        expect(K.fromSlip(slip.kind, slip.id, slip.choice)).toBe(code);
        expect(K.familyOf(code)).toBe(fam);
        expect(K.argOf(code)).toBe(arg);
      }
    expect(K.fromSlip('nope', 0, 0)).toBe(-1);
    expect(K.fromSlip('solve', 100, 0)).toBe(-1);
  });
});

describe('체포 뒤의 단서', () => {
  it('일당 한 명을 붙잡으면 인원과 사건에 상관없이 남은 일당의 단서가 하나 나온다', () => {
    for (const n of [4, 5, 6, 7, 9, 12])
      for (let seed = 1; seed <= 12; seed++) {
        const start = room(n, 700 + seed * n, n);
        const cs = caseOf(start.secret.file!);
        const caught = cs.thieves[seed % cs.thieves.length];
        const before = start.public.file!.entries.length;
        const s = trial(start, caught, n - 1, T0 + 1000);
        expect(s.public.file!.arrests.length).toBe(1);
        expect(texts(s, 'lead').length).toBe(1);
        expect(s.public.file!.entries.length).toBe(before + 1);
        expect(s.public.file!.found.some((f) => f.owner === caught && f.by === -1)).toBe(true);
      }
  }, 120000);
});
