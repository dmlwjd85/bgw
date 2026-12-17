import { describe, it, expect } from 'vitest';
import {
  createWitnessRoom,
  joinSeat,
  setSeatReady,
  setConfig,
  startGame,
  buildPrivate,
  buildDossier,
  publicSnapshot,
  applySlipPick,
  returnToLobby,
  leaveGame,
  skipPhase,
  tick,
} from './engine';
import { addBot, runBots } from './bots';
import { randomFor } from './casebook';
import { beats, heist, passage, stops } from './diamond-banquet';
import {
  parts,
  completeStop,
  paired,
  fileAction,
  handFor,
  guest,
  filePick,
  readFilePick,
  possible,
  compareWitnesses,
  visible,
} from './diamond';
import { bitAt, jobs, rooms, thiefCount, position, offset } from './diamond-story';
import { privateFromRtdb, publicFromRtdb, restoreHostState } from '../sync/restore';
import { toRtdb } from '../sync/rtdb-sim';
import type { GameState } from './types';

const now = Date.now();
const advance = (s: GameState) => skipPhase(s, s.public.phaseAt! + 1000, Math.random);
const hand = (s: GameState, i: number) => handFor(s, i)!;
const bad = (s: GameState) => s.secret.file!.thieves;
const good = (s: GameState) => s.public.file!.crew.map((g) => g.seat).filter((i) => !bad(s).includes(i));
function room(n = 6, seed = 52, bots = false) {
  let s = setConfig(createWitnessRoom('7324'), { caseFile: true }).state;
  const rng = randomFor(seed);
  for (let i = 0; i < n; i++)
    s = bots ? addBot(s, rng).state : setSeatReady(joinSeat(s, i, 'user' + i, '손님' + i).state, i, true).state;
  return startGame(s, rng, now).state;
}
function restored(s: GameState) {
  return restoreHostState(toRtdb(publicSnapshot(s)), toRtdb({ ...s.secret, seatTokens: s.seatTokens })).state;
}
function act(s: GameState, i: number, op: number) {
  const res = fileAction(s, i, op, s.public.phaseAt! + 200);
  if (res.error) throw new Error(op + ' / ' + res.error);
  return res.state;
}
const denied = (s: GameState, i: number, op: number) =>
  expect(fileAction(s, i, op, s.public.phaseAt! + 300).state).toBe(s);
function nominate(s: GameState, i: number) {
  s = advance(s);
  for (const g of s.public.file!.crew)
    if (s.public.seats[g.seat].alive) s = act(s, g.seat, g.seat === i ? 145 : 130 + i);
  return advance(s);
}
function verdict(s: GameState, yes = true) {
  s = advance(advance(s));
  for (const g of s.public.file!.crew)
    if (s.public.seats[g.seat].alive && g.seat !== s.public.file!.suspect) s = act(s, g.seat, yes ? 150 : 151);
  return advance(s);
}

describe('사건 파일 · 자정의 다이아몬드', () => {
  it('4~15인에게 서로 다른 시점과 행동을 배정하고, 두 단서로는 한 명을 확정하지 못한다', () => {
    for (let n = 4; n <= 15; n++)
      for (let seed = 1; seed <= 10; seed++) {
        const s = room(n, seed * 8729),
          c = s.public.file!;
        expect(c.count).toBe(thiefCount(n));
        expect(new Set(c.crew.map((g) => jobs[g.job][0])).size).toBe(n);
        expect(new Set(c.crew.map((g) => g.look)).size).toBe(n);
        expect(new Set(c.crew.map((g) => hand(s, g.seat).angle)).size).toBe(n);
        for (const g of c.crew) {
          const h = hand(s, g.seat);
          const job = jobs[h.incident!],
            role = position(h.incident!);
          expect(h.route[1 + role.stop]).toContain(job[1]);
          expect(job[0]).toBe(jobs[g.job][0]);
          expect(job[4]).toBe(stops[role.stop][1]);
          expect(new Set([g.seat, h.witness, h.context]).size).toBe(3);
          for (const [target, slot] of [
            [h.witness, 3],
            [h.context!, 4],
          ] as const) {
            const j = hand(s, target).incident!,
              other = position(j);
            const glimpse = slot === 3 ? h.saw : h.otherView!;
            expect(glimpse).toContain(other.acts[(j - offset) % 2][slot]);
            expect(glimpse).toContain(passage(s.secret.file!.path!)[other.stop][slot - 3]);
            expect(glimpse).not.toContain(jobs[j][2]);
            expect(h.route[other.stop + 1]).toContain(glimpse.slice(8));
            expect(other.stop).not.toBe(role.stop);
          }
          expect(h.glimpse).toContain(heist(s.secret.file!.path!, c.scenario, c.count).account[h.angle]);
          expect(h.trail).toBe([1, 0, c.count - 1][beats[h.angle]]);
          expect(h.start).toBe(hand(s, h.partner).start);
          expect(h.exit).toBeLessThan(rooms.length);
          expect(h.sign.value).toBe(bitAt(guest(c, bad(s)[h.trail]).look, h.sign.part));
          expect(s.secret.roles[g.seat] === 'mafia').toBe(h.thief >= 0);
          if (h.thief < 0) expect(h.team).toBeUndefined();
        }
        const players = c.crew.map((g) => hand(s, g.seat));
        expect(players.map((m) => jobs[m.incident!][0])).toEqual(
          expect.arrayContaining(['귀족', '감정사', '주방장', '웨이터']),
        );
        expect(new Set(players.map((m) => m.witness)).size).toBe(n);
        expect(new Set(players.map((m) => m.context)).size).toBe(n);
        expect(new Set(players.map((m) => beats[m.angle])).size).toBe(3);
        const next = advance(advance(advance(s))).public.file!;
        for (const [t, i] of bad(s).entries()) {
          expect(possible(next, t).length).toBeGreaterThan(1);
          expect(possible(next, t).map((g) => g.seat)).toContain(i);
        }
      }
  });
  it('같은 난수를 다시 써도 전원 동선·첫 증언·직업과 대도 일당을 바꾼다', () => {
    for (let n = 4; n <= 15; n++) {
      const s = room(n);
      let lobby = restored(returnToLobby(restored(s)));
      for (let i = 0; i < n; i++) lobby = setSeatReady(lobby, i, true).state;
      const next = startGame(lobby, randomFor(52), now + 91000).state;
      expect(next.secret.file!.path).not.toBe(s.secret.file!.path);
      expect(next.public.file!.scenario).not.toBe(s.public.file!.scenario);
      expect(bad(next).some((i) => bad(s).includes(i))).toBe(false);
      for (let i = 0; i < n; i++) {
        const a = hand(s, i),
          b = hand(next, i);
        expect([a.start, a.exit]).not.toEqual([b.start, b.exit]);
        expect(a.sign.part).not.toBe(b.sign.part);
        expect(jobs[guest(s.public.file!, i).job][0]).not.toBe(jobs[guest(next.public.file!, i).job][0]);
      }
    }
  });
  it('공개 데이터와 관전에는 비밀이 없고 개인 화면과 호스트의 기록을 복구한다', () => {
    let s = room(8);
    s = act(s, 0, 0);
    s = act(s, 1, 2);
    s = act(advance(s), 1, 130);
    const pub = publicSnapshot(s);
    expect(JSON.stringify(pub.file)).not.toMatch(/"(votes|thieves|team|route|badge|mission|thief|ballot|notes)"/);
    expect(buildDossier(s).roles).toHaveLength(0);
    expect(publicFromRtdb(toRtdb(pub))!.file).toEqual(pub.file);
    for (let i = 0; i < 8; i++) {
      const me = privateFromRtdb(toRtdb(buildPrivate(s, i)))!;
      expect(me.file).toEqual(hand(s, i));
      expect(me.file!.ballot).toBe(i === 1 ? 0 : undefined);
    }
    expect(restored(s).secret.file).toEqual(s.secret.file);
  });
  it('전송 형식과 시간, 단계, 대상, 재전송을 검증한다', () => {
    const s = room(),
      p = s.public;
    for (let op = 0; op <= 236; op++) {
      const { id, choice } = filePick(p, op);
      expect(Math.max(id, choice)).toBeLessThan(100);
      expect(readFilePick(p, id, choice)).toBe(op);
      expect(readFilePick(advance(s).public, id, choice)).toBe(-1);
    }
    const pick = { kind: 'reveal' as const, at: now, ...filePick(p, 0) };
    const a = applySlipPick(s, 0, pick).state;
    expect(a.public.file!.statements.length).toBe(1);
    denied(a, 0, 0);
    denied(a, 4, 145);
    denied(a, 5, 4);
    denied(a, 0, 19);
    denied(a, 0, 999);
    expect(fileAction(s, 0, 0, p.phaseEndsAt!).state).toBe(s);
  });
  it('거짓 증언을 정정하면 일치한 두 증언의 후보만 바뀌고 실제 물증은 그대로다', () => {
    let s = room(),
      c = s.public.file!;
    const [one, pair] = c.crew.map((g) => hand(s, g.seat)).filter((m) => m.trail === 0);
    const i = one.seat,
      j = pair.seat;
    expect(one.sign).toEqual(pair.sign);
    s = act(act(s, i, 0), j, 1);
    expect(compareWitnesses(s.public.file!, 0).consensus).toHaveLength(0);
    denied(s, i, 211 + i);
    s = act(s, i, 211 + j);
    denied(s, i, 211 + j);
    expect(s.public.file!.lines.at(-1)?.kind).toBe('challenge');
    s = act(s, j, 6);
    denied(s, j, 211 + i);
    expect(compareWitnesses(s.public.file!, 0).consensus).toHaveLength(1);
    expect(s.public.file!.proofs).toEqual(c.proofs);
    denied(s, j, 6);
  });
  it('시민의 행동만 밝히기, 비밀 공개, 질문, 대답, 변론, 체포, 익명 보고를 구분한다', () => {
    let s = room();
    const i = good(s)[0],
      x = s.public.file!.crew.find((g) => hand(s, g.seat).witness === i)!.seat;
    const job = jobs[hand(s, i).incident!];
    s = act(act(s, x, 2), i, 4);
    expect(JSON.stringify(s.public.file)).toContain(job[1]);
    expect(JSON.stringify(s.public.file)).not.toContain(job[2]);
    s = act(s, i, 3);
    expect(JSON.stringify(s.public.file)).toContain(job[2]);
    s = nominate(s, i);
    denied(s, i, 205);
    denied(s, i, 209);
    s = act(act(s, x, 206), i, 209);
    denied(s, x, 205);
    denied(s, i, 210);
    s = act(advance(s), i, 147);
    denied(s, i, 146);
    s = act(s, hand(s, i).partner, 115 + i);
    s = advance(s);
    denied(s, i, 150);
    for (let j = 0; j < 6; j++) if (i !== j) s = act(s, j, 150);
    s = advance(advance(s));
    expect(s.public.alive).toBe(5);
    denied(s, i, 0);
    s = act(s, i, 175 + x);
    denied(s, i, 175 + x);
    expect(s.public.file!.lines.at(-1)?.actor).toBeUndefined();
  });
  it('능력과 개인 조사는 별도이며 다른 방을 조사하더라도 물증을 잃지 않는다', () => {
    let s = room();
    const c = s.public.file!;
    for (const i of good(s)) {
      const h = hand(s, i);
      s = act(s, i, 190);
      denied(s, i, 190);
      if (h.badge === 3) {
        denied(s, i, 10 + c.rooms[1]);
        s = act(s, i, 7);
      }
      s = act(s, i, 20);
      denied(s, i, 20);
    }
    expect(s.public.file!.proofs).toHaveLength(c.count + 1);
  });
  it.each([0, 1, 2, 3, 4, 5])('임무 %i는 실제 상호작용으로 성공하고 다음 조사까지 유지된다', (mission) => {
    let s = room(6, 153);
    const i = bad(s)[0],
      [a, b] = good(s);
    s.secret.file!.cards['s' + i].mission = mission;
    const other = good(s)[0];
    if (mission === 3) {
      const signer = s.secret.file!.cards['s' + other];
      signer.trail = hand(s, i).trail;
      signer.first = hand(s, i).first;
    }
    if (mission === 0) s = act(act(s, i, 100 + a), b, 100 + a);
    if (mission === 1) s = act(act(s, i, 0), a, 115 + i);
    if (mission === 2) s = nominate(s, a);
    if (mission === 3) s = act(act(s, i, 1), other, 0);
    if (mission === 4) s = act(act(s, b, 100 + i), b, 100 + a);
    if (mission === 5) {
      const checked = act(s, a, 10 + hand(s, i).missionRoom);
      expect(hand(advance(checked), i).won).not.toBe(true);
      s = advance(s);
    }
    expect(hand(s, i).won).toBe(true);
    while (s.public.day === 1) s = advance(s);
    expect(hand(s, i).mission).toBe(mission);
    expect(hand(s, i).power).toBe(true);
    s = act(s, i, 152);
    denied(s, i, 153);
  });
  it.each([0, 1, 2, 3, 4, 5])('지지를 얻은 대도의 소동 %i, 흔적, 유인 제한과 보호', (kind) => {
    let s = room();
    const i = bad(s)[0],
      j = good(s)[0];
    s.secret.file!.cards['s' + i].mission = 1;
    denied(s, i, 152);
    s = act(act(s, i, 0), j, 115 + i);
    expect(hand(s, i).power).toBe(true);
    s = act(s, j, 65 + j);
    s = act(s, i, 152 + kind);
    denied(s, j, 152);
    denied(s, i, 152);
    expect(s.public.file!.lines.at(-1)?.kind).toBe('trace');
    if (kind === 0) denied(s, i, 10);
    if (kind === 1) expect(s.public.phaseEndsAt).toBe(now + 130000);
    if (kind === 2) denied(s, i, 10 + hand(s, i).missionRoom);
    if (kind === 3) expect(visible(s.public.file!)).toHaveLength(s.public.file!.count - 1);
    if (kind === 4) expect(s.public.file!.lines.some((l) => l.kind === 'rumor')).toBe(true);
    if (kind === 5) expect(hand(s, j).delay).toBe(2);
    expect(fileAction(s, i, 160 + j, now + 18000).error).toBeTruthy();
    s = act(s, i, 160 + j);
    denied(s, i, 160 + j);
    s = advance(advance(advance(s)));
    expect(s.public.alive).toBe(6);
    expect(hand(s, j).delay).toBeUndefined();
    expect(s.public.file!.effect).toBeUndefined();
  });
  it('시민을 잘못 체포한 턴에는 또 다른 시민이 실종되지 않는다', () => {
    let s = room();
    const i = bad(s)[0],
      [a, b] = good(s);
    s.secret.file!.cards['s' + i].won = true;
    s = act(act(s, i, 152), i, 160 + a);
    expect(verdict(nominate(s, b)).public.alive).toBe(5);
    expect(advance(advance(s)).public.seats[a].alive).toBe(false);
  });
  it('4턴 마지막 투표를 마치고 나서만 탈출하며 모든 일당 검거 시 바로 끝난다', () => {
    let s = room(11);
    for (let d = 1; d <= 3; d++) s = advance(advance(advance(s)));
    expect(s.public.day).toBe(4);
    const jailed = nominate(s, bad(s)[0]);
    expect(jailed.public.phase).toBe('day');
    const escape = verdict(jailed);
    expect(escape.public.winner).toBe('mafia');
    expect(restored(escape).public.file).toEqual(escape.public.file);
    s = room(11);
    for (const i of bad(s)) {
      s = verdict(nominate(s, i));
      if (s.public.phase !== 'ended') s = advance(s);
    }
    expect(s.public.winner).toBe('town');
    expect(s.public.file!.reveal).toHaveLength(11);
  });
  it('지목 동점, 과반 미달, 지목된 사람의 퇴장에 대응한다', () => {
    let s = room(5);
    const [a, b] = good(s);
    expect(advance(act(act(advance(s), a, 130 + b), b, 130 + a)).public.file!.stage).toBe(5);
    s = nominate(s, b);
    expect(leaveGame(s, b, now + 4000, Math.random).public.file!.stage).toBe(5);
    expect(advance(act(act(advance(advance(s)), a, 150), bad(s)[0], 150)).public.alive).toBe(5);
  });
  it('대도의 신호와 공범의 위조는 별개이며 한 사람의 말만으로는 거짓 사본을 판정할 수 없다', () => {
    let s = room();
    const [leader, ally] = bad(s),
      [civil] = good(s);
    denied(s, civil, 227);
    denied(s, ally, 227);
    denied(s, ally, 231);
    const before = publicSnapshot(s);
    s = act(s, leader, 227);
    expect(publicSnapshot(s)).toEqual(before);
    expect(hand(s, civil).ring).toBeUndefined();
    expect(hand(s, ally).ring?.plan).toBe(0);
    denied(s, leader, 231);
    denied(s, leader, 228);
    s = act(restored(s), ally, 231);
    expect(s.public.file!.tampered).toBe(0);
    denied(s, ally, 231);
    const owner = s.public.file!.crew.find((g) => jobs[g.job][0] === '귀족')!.seat;
    const observers = s.public.file!.crew.map((g) => hand(s, g.seat));
    const a = observers.find((h) => h.witness === owner)!.seat,
      d = observers.find((h) => h.context === owner)!.seat;
    s = act(s, a, 2);
    expect(completeStop(s.public.file!, 0)).toBe(false);
    denied(s, a, 226);
    s = act(s, d, 226);
    expect(paired(s.public.file!, owner)).toBe(true);
    expect(s.public.file!.tampered).toBeUndefined();
    expect(completeStop(s.public.file!, 0)).toBe(true);
    expect(JSON.stringify(s.public.file)).not.toContain(jobs[hand(s, owner).incident!][2]);
    expect(s.public.file!.lines.find((l) => l.kind === 'linked')!.text).toContain(
      passage(s.secret.file!.path!)[0][2],
    );
    expect(restored(s).public.file).toEqual(s.public.file);
  });
  it('모든 시점을 모아야 전시 경로를 복원하고 자정의 사진을 대조한다', () => {
    let s = room(4);
    for (let i = 0; i < 4; i++) {
      s = act(act(s, i, 236), i, 2);
      denied(s, i, 236);
    }
    expect(s.public.file!.lines.filter((l) => l.kind === 'midnight')).toHaveLength(4);
    for (let k = 0; k < 4; k++) expect(parts(s.public.file!, k).filter(Boolean)).toHaveLength(1);
    s = advance(advance(advance(s)));
    for (let i = 0; i < 4; i++) {
      denied(s, i, 2);
      s = act(s, i, 226);
    }
    for (let k = 0; k < 4; k++) expect(completeStop(s.public.file!, k)).toBe(true);
    expect(s.public.file!.proofs).toHaveLength(6);
    s = advance(advance(advance(s)));
    expect(s.public.file!.proofs).toHaveLength(8);
    expect(possible(s.public.file!, 0).map((g) => g.seat)).toEqual([bad(s)[0]]);
  });
  it('목격자가 침묵하거나 떠나도 원본 대조로 전시 기록을 복원한다', () => {
    let s = room(5);
    s = act(s, 0, 235);
    denied(s, 0, 234);
    s = act(s, 1, 235);
    denied(s, 2, 235);
    expect(completeStop(s.public.file!, 3)).toBe(true);
    expect(s.public.file!.lines.filter((l) => l.kind === 'archive')).toHaveLength(2);
  });
  it('대도 체포 뒤 공범 단독 탈출과 보석 인계가 모두 가능하다', () => {
    for (const n of [4, 6, 11, 15]) {
      let s = room(n);
      const team = bad(s);
      for (const who of team.slice(0, -1)) {
        s = verdict(nominate(s, who));
        expect(s.public.phase).toBe('day');
        s = advance(s);
      }
      for (let i = 0; i < 12 && s.public.phase !== 'ended'; i++) s = advance(s);
      expect(s.public.winner).toBe('mafia');
      expect(s.public.winReason).toContain(s.public.seats[team.at(-1)!].name);
      expect(s.public.file!.resolution).toHaveLength(7);
      expect(restored(s).public.file).toEqual(s.public.file);
      s = room(n);
      const [boss] = bad(s),
        holder = s.secret.file!.holder!;
      s = verdict(nominate(s, holder));
      expect(s.secret.file!.holder).toBe(boss);
      expect(s.public.phase).toBe('day');
      expect(s.public.file!.lines.at(-1)!.text).toContain('남은 일당');
    }
  });
  it('가짜 사본이 남으면 사진 대조가 멈추고 원본을 복원하면 바로 대조한다', () => {
    let s = room(6);
    const [boss, ally] = bad(s),
      [a, b, c, d] = good(s);
    s = act(act(s, boss, 230), ally, 231);
    s = act(act(s, a, 236), b, 236);
    for (const [i, op] of [
      [a, 232],
      [b, 232],
      [c, 233],
      [d, 233],
    ])
      s = act(s, i, op);
    s = advance(advance(advance(s)));
    expect(s.public.file!.proofs).toHaveLength(4);
    s = act(act(s, c, 235), d, 235);
    expect(s.public.file!.tampered).toBeUndefined();
    expect(s.public.file!.proofs).toHaveLength(6);
  });
  it('4인 지목이 2대2이면 공개 물증이 한 명을 가리킬 때만 심문한다', () => {
    let s = room(4);
    const [boss, ally] = bad(s),
      [a, b] = good(s);
    const split = (src: GameState) => {
      let next = advance(src);
      for (const [who, suspect] of [
        [boss, a],
        [ally, a],
        [a, boss],
        [b, boss],
      ])
        next = act(next, who, 130 + suspect);
      return advance(next);
    };
    expect(split(s).public.file!.stage).toBe(5);
    for (let i = 0; i < 4; i++) s = act(act(s, i, 236), i, 2);
    s = advance(advance(advance(s)));
    for (let i = 0; i < 4; i++) s = act(s, i, 226);
    s = advance(advance(advance(s)));
    expect(split(s).public.file!.suspect).toBe(boss);
    const arrested = verdict(split(s));
    expect(arrested.public.phase).toBe('day');
    expect(arrested.public.seats[boss].alive).toBe(false);
    expect(arrested.public.seats[ally].alive).toBe(true);
  });
  it('운반책이 먼저 잡히고 대도까지 잡히면 망잡이 혼자서도 일당을 승리시킨다', () => {
    let s = room(11);
    const [boss, lookout, courier] = bad(s);
    for (const who of [courier, boss]) s = advance(verdict(nominate(s, who)));
    expect(s.secret.file!.holder).toBe(lookout);
    s = restored(s);
    for (let step = 0; step < 6 && s.public.phase !== 'ended'; step++) s = advance(s);
    expect(s.public.day).toBe(4);
    expect(s.public.winner).toBe('mafia');
    expect(s.public.winReason).toContain('망잡이 ' + s.public.seats[lookout].name);
  });
  it('모든 AI가 비공개 수첩으로 조사하고 제한 시간 안에 결말에 도달한다', () => {
    for (const n of [4, 6, 8, 15]) {
      let s = room(n, 392, true);
      const rng = randomFor(28);
      for (let at = now; at <= now + 1100000 && s.public.phase !== 'ended'; at += 1900) {
        s = tick(runBots(s, at, rng), at, rng);
      }
      expect(s.public.phase).toBe('ended');
      expect(s.public.file!.statements.length).toBeGreaterThanOrEqual(n);
      expect(s.public.file!.lines.some((l) => l.kind === 'nominate')).toBe(true);
    }
  });
});
