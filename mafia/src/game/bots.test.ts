import { describe, expect, it } from 'vitest';
import { LINES, PERSONAS, drawPool } from './bot-lines';
import { addBot, BOT_NAMES, botSeats, clearBots, personaOf, runBots } from './bots';
import { createRoom, joinSeat, setSeatReady, startGame, tick } from './engine';
import type { BotLine, GameState } from './types';

function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function play(bots: number, humans: number, seed: number, config?: { mafia: number; police: number; doctor: number }) {
  const rng = seeded(seed);
  let state: GameState = createRoom('1234');
  for (let i = 0; i < humans; i++) {
    state = joinSeat(state, i, `human-${i}`, `사람${i + 1}`).state;
    state = setSeatReady(state, i, true).state;
  }
  for (let i = 0; i < bots; i++) state = addBot(state, rng).state;
  if (config) state.public.config = { ...state.public.config, ...config, rolesCustom: true };
  const started = startGame(state, rng, 1_000_000);
  expect(started.error).toBeUndefined();
  state = started.state;
  let now = 1_000_000;
  const all: BotLine[] = [];
  const seenLines = new Set<string>();
  const collect = () => {
    for (const line of state.public.botTalk ?? []) {
      const id = `${line.seat}:${line.at}:${line.text}`;
      if (seenLines.has(id)) continue;
      seenLines.add(id);
      all.push(line);
    }
  };
  const seenPhases = new Set<string>();
  const firstDayAlive: number[] = [];
  for (let i = 0; i < 60000 && state.public.phase !== 'ended'; i++) {
    now += 250;
    state = runBots(tick(state, now, rng), now, rng);
    collect();
    seenPhases.add(state.public.phase);
    if (state.public.phase === 'day' && state.public.day === 1) firstDayAlive.push(state.public.alive);
  }
  for (let i = 0; i < 200; i++) {
    now += 250;
    state = runBots(tick(state, now, rng), now, rng);
    collect();
  }
  return { state, all, seenPhases, firstDayAlive };
}

describe('시험용 AI', () => {
  it('대기실에 AI를 넣고 빼며, 넣으면 바로 준비한다', () => {
    let state: GameState = createRoom('1234');
    for (let i = 0; i < 3; i++) state = addBot(state).state;
    expect(botSeats(state)).toEqual([0, 1, 2]);
    expect(state.public.seats.slice(0, 3).every((s) => s.ready)).toBe(true);
    expect(BOT_NAMES).toContain(state.public.seats[0].name);
    expect(new Set(BOT_NAMES).size).toBe(50);
    // AI 이름도 사람 이름과 같이 3글자까지
    expect(BOT_NAMES.every((name) => [...name].length <= 3)).toBe(true);
    expect(new Set(state.public.seats.slice(0, 3).map((s) => s.name)).size).toBe(3);
    state = clearBots(state);
    expect(botSeats(state)).toEqual([]);
  });

  it('옆자리 AI끼리는 성격이 다르다', () => {
    let state: GameState = createRoom('1234');
    for (let i = 0; i < 6; i++) state = addBot(state).state;
    expect(new Set(botSeats(state).map((seat) => personaOf(state, seat))).size).toBe(6);
  });

  it('사람 한 명과 AI 다섯이 끝까지 게임을 마치고, 첫 낮에는 모두 살아 있다', () => {
    const { state, all, seenPhases, firstDayAlive } = play(5, 1, 7);
    expect(state.public.phase).toBe('ended');
    expect(seenPhases.has('vote')).toBe(true);
    expect(firstDayAlive.length).toBeGreaterThan(0);
    expect(firstDayAlive.every((n) => n === 6)).toBe(true);
    expect(all.length).toBeGreaterThan(15);
    // 같은 말을 되풀이하지 않는다.
    const texts = all.map((line) => line.text);
    expect(new Set(texts).size).toBeGreaterThan(texts.length * 0.8);
  });

  it('여러 판을 돌리면 직업에 맞는 말이 나온다: 경찰의 조사 결과, 해명, 맞장구, 투표 선언', () => {
    const tags = new Set<string>();
    let lines = 0;
    for (const seed of [3, 11, 29, 47, 71, 97]) {
      const { state, all } = play(8, 0, seed, { mafia: 2, police: 1, doctor: 1 });
      expect(state.public.phase).toBe('ended');
      lines += all.length;
      for (const line of all) if (line.tag) tags.add(line.tag);
      // 경찰이라고 밝힌 줄은 진짜 경찰이거나 마피아(가짜)다. 시민·의사는 경찰을 자처하지 않는다.
      for (const line of all.filter((row) => row.tag?.startsWith('police'))) {
        expect(['police', 'mafia']).toContain(state.secret.roles[line.seat]);
      }
      // 진짜 경찰이 마피아라고 지목한 사람은 정말 마피아다.
      for (const line of all.filter((row) => row.tag === 'police-mafia' && state.secret.roles[row.seat] === 'police' && row.to != null)) {
        const target = line.to as number;
        const fakeClaimer = all.some((row) => row.seat === target && row.tag?.startsWith('police'));
        expect(state.secret.roles[target] === 'mafia' || fakeClaimer).toBe(true);
      }
      // 마피아는 동료를 지목하지 않는다.
      for (const line of all.filter((row) => (row.tag === 'accuse' || row.tag === 'police-mafia') && state.secret.roles[row.seat] === 'mafia' && row.to != null)) {
        expect(state.secret.roles[line.to as number]).not.toBe('mafia');
      }
    }
    expect(lines).toBeGreaterThan(150);
    for (const tag of ['accuse', 'defend', 'agree', 'vote', 'police-mafia', 'night', 'morning', 'end']) expect(tags.has(tag)).toBe(true);
  });

  it('대화가 사건 기록에 근거한다: 단서로 지목하면 그 단서는 실제로 있었던 일이다', () => {
    const codes = new Set<string>();
    let rebuts = 0;
    for (const seed of [3, 5, 11, 12, 29, 47, 71, 97, 101, 131, 157, 199]) {
      const { state, all } = play(8, 0, seed, { mafia: 2, police: 1, doctor: 1 });
      const memo = state.secret.botMemo ?? [];
      const roleOf = (seat: number) => state.secret.roles[seat];
      for (const line of all.filter((row) => row.why && (row.tag === 'accuse' || row.tag === 'vouch'))) {
        const [code, about, x] = (line.why as string).split(':');
        const i = Number(about);
        const t = Number(x);
        codes.add(code);
        // 마피아는 동료를 단서로 몰지 않는다.
        if (roleOf(line.seat) === 'mafia') expect(roleOf(i)).not.toBe('mafia');
        if (code === 'shielded') {
          expect(roleOf(t)).toBe('mafia');
          expect(memo.some((m) => m.s === i && m.k === 'def' && m.t === t)).toBe(true);
        }
        if (code === 'hunted') {
          expect(roleOf(t)).toBe('mafia');
          expect(memo.some((m) => m.s === i && m.t === t && ['acc', 'vote', 'ans'].includes(m.k))).toBe(true);
        }
        if (code === 'pushedTown' || code === 'pushedFirst') {
          expect(roleOf(t)).not.toBe('mafia');
          expect(memo.some((m) => m.s === i && m.t === t && ['acc', 'vote', 'ans'].includes(m.k))).toBe(true);
        }
        if (code === 'never') {
          expect(roleOf(t)).toBe('mafia');
          expect(memo.some((m) => m.s === i && m.k === 'acc' && m.t === t)).toBe(false);
        }
        if (code === 'slip') {
          // 표에 대한 말이 바뀌는 것은 마피아뿐이다(시민은 사실대로 대답한다).
          expect(roleOf(i)).toBe('mafia');
        }
      }
      // 단서로 지목당한 사람은 그 단서에 맞춰 해명한다.
      for (const line of all.filter((row) => row.why && row.tag === 'accuse' && row.to != null)) {
        if (all.some((row) => row.seat === line.to && row.to === line.seat && row.tag === 'defend' && row.at > line.at && row.at - line.at < 20000)) rebuts += 1;
      }
      // 시민은 어제 누구를 찍었느냐는 물음에 실제 표대로 대답한다.
      for (const m of memo.filter((row) => row.k === 'ans' && roleOf(row.s) !== 'mafia')) {
        expect(memo.some((row) => row.k === 'cast' && row.s === m.s && row.d === m.d - 1 && row.t === m.t)).toBe(true);
      }
    }
    expect(codes.size).toBeGreaterThanOrEqual(4);
    expect(rebuts).toBeGreaterThan(3);
  });

  it('물음표가 몰린 AI는 더 자주, 더 세게 해명한다', () => {
    const count = (marks: number) => {
      const rng = seeded(5);
      let state: GameState = createRoom('1234');
      for (let i = 0; i < 6; i++) state = addBot(state, rng).state;
      state = startGame(state, rng, 1_000_000).state;
      let now = 1_000_000;
      while (state.public.phase !== 'day') {
        now += 250;
        state = runBots(tick(state, now, rng), now, rng);
      }
      const target = 0;
      let mine = 0;
      const start = now;
      while (state.public.phase === 'day' && now - start < 30000) {
        now += 250;
        state = structuredClone(state);
        // 다른 자리들이 0번에게 물음표를 붙인 것으로 둔다.
        state.public.suspectCounts[target] = marks;
        state.public.nextReady = state.public.nextReady.map(() => false);
        const before = state.public.botTalk.length;
        state = runBots(state, now, rng);
        mine += state.public.botTalk.slice(before).filter((line) => line.seat === target).length;
      }
      return { mine, texts: state.public.botTalk.filter((line) => line.seat === target && line.key.startsWith('day:')) };
    };
    const calm = count(0);
    const pressed = count(4);
    expect(pressed.mine).toBeGreaterThan(calm.mine);
    expect(pressed.texts.some((line) => ['defend', 'police-claim', 'police-mafia', 'doctor-claim', 'accuse'].includes(line.tag ?? ''))).toBe(true);
  });

  it('대사 묶음마다 빈 줄이 없고, 성격마다 고유한 말투가 있다', () => {
    const pools = [LINES.hello(), LINES.morningDeath('가 님'), LINES.accuse('가 님'), LINES.defend('가 님'), LINES.defendHeavy(3), LINES.unsure()];
    for (const pool of pools) {
      expect(pool.all.length).toBeGreaterThan(3);
      for (const persona of PERSONAS) for (const text of drawPool(pool, persona)) expect(text.trim().length).toBeGreaterThan(1);
    }
    for (const persona of PERSONAS) expect(LINES.accuse('가 님')[persona]?.length).toBeGreaterThan(0);
  });

  it('사람이 다음 단계로를 누르면 AI는 곧바로 따라 동의해 투표로 넘어간다', () => {
    const rng = seeded(11);
    let state: GameState = createRoom('4321');
    state = joinSeat(state, 0, 'human-0', '사람').state;
    state = setSeatReady(state, 0, true).state;
    for (let i = 0; i < 7; i++) state = addBot(state, rng).state;
    state = startGame(state, rng, 1_000_000).state;
    let now = 1_000_000;
    // 사람이 누르기 전에는 AI가 서둘러 넘기지 않는다(첫 낮은 충분히 기다린다).
    for (let i = 0; i < 20; i++) {
      now += 250;
      state = runBots(tick(state, now, rng), now, rng);
    }
    expect(state.public.phase).toBe('day');
    state = setSeatReady(state, 0, true).state;
    for (let i = 0; i < 40 && state.public.phase === 'day'; i++) {
      now += 250;
      state = runBots(tick(state, now, rng), now, rng);
    }
    expect(state.public.phase).toBe('vote');
  });

  it('마피아 AI는 두목의 지령을 따른다', () => {
    let wins = 0;
    let total = 0;
    for (const seed of [3, 5, 8, 13, 21, 34]) {
      const rng = seeded(seed);
      let state: GameState = createRoom('5555');
      for (let i = 0; i < 8; i++) state = addBot(state, rng).state;
      state.public.config = { ...state.public.config, mafia: 2, police: 1, doctor: 1, rolesCustom: true };
      state = startGame(state, rng, 1_000_000).state;
      let now = 1_000_000;
      for (let i = 0; i < 40000 && state.public.phase !== 'ended'; i++) {
        now += 250;
        state = runBots(tick(state, now, rng), now, rng);
      }
      for (const row of state.secret.history) {
        if (row.unjudged) continue;
        total += 1;
        if (row.success) wins += 1;
      }
    }
    // 시민 표에 따라 달라지는 지령도 있으니 전부는 아니어도, 대부분 해낸다.
    expect(total).toBeGreaterThan(5);
    expect(wins / total).toBeGreaterThan(0.5);
  });
});
