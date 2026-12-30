import { describe, expect, it } from 'vitest';
import {
  ABSTAIN_TARGET,
  applyPlayerAction,
  applySuspectPick,
  buildDossier,
  buildMafiaBoard,
  buildPrivate,
  createRoom,
  hydrateGameState,
  joinSeat,
  publicSnapshot,
  recommendRoles,
  SEAT_COUNT,
  releaseSeat,
  skipPhase,
  setSeatReady,
  startGame,
  tick,
} from '../game/engine';
import { applyNamePick } from './name-pick';
import {
  NAME_SAVED,
  NAME_SAVING,
  emptyNameUi,
  onNameCommitStart,
  onNameNotice,
  onNamePublic,
  onNameTyped,
  shownSeatName,
} from '../ui/name-commit';
import { NIGHT_CONFIRM_TARGET } from '../game/night';
import { isRoomGone } from './end-game';
import type { GameState, PlayerAction, PrivateState, PublicState } from '../game/types';
import { canVoteNow, voteConfirmLabel } from '../ui/act';
import { noUndef, padList } from './fb-clean';
import { MemoryRtdb, toRtdb } from './rtdb-sim';
import { privateFromRtdb, publicFromRtdb, restoreHostState } from './restore';

interface SecretDoc {
  [key: string]: unknown;
}

class SimRoom {
  db = new MemoryRtdb();
  state: GameState;
  seatUids: (string | null)[] = Array(SEAT_COUNT).fill(null);
  rng: () => number;
  now: number;

  constructor(code: string, rng = () => 0.17, now = 1_000_000) {
    this.state = createRoom(code);
    this.rng = rng;
    this.now = now;
    this.flush();
  }

  flush() {
    hydrateGameState(this.state);
    const state = this.state;
    const code = state.public.roomCode;
    const eliminated: Record<string, true> = {};
    if (state.public.phase !== 'lobby') {
      this.seatUids.forEach((uid, seat) => {
        const row = state.public.seats[seat];
        if (uid && row?.joined && !row.alive) eliminated[uid] = true;
      });
    }
    const secret: SecretDoc = noUndef({
      ...state.secret,
      roles: padList(state.secret.roles, SEAT_COUNT, null),
      picks: padList(state.secret.picks, SEAT_COUNT, null),
      acks: padList(state.secret.acks, SEAT_COUNT, null),
      doctorLast: padList(state.secret.doctorLast, SEAT_COUNT, null),
      votes: padList(state.secret.votes, SEAT_COUNT, null),
      suspects: padList(state.secret.suspects, SEAT_COUNT, null),
      seatTokens: padList(state.seatTokens, SEAT_COUNT, null),
      seatUids: padList(this.seatUids, SEAT_COUNT, null),
    });
    // 개인 문서를 공개보다 먼저 쓴다.
    for (let seat = 0; seat < SEAT_COUNT; seat++) {
      const uid = this.seatUids[seat];
      if (!uid) continue;
      this.db.set(`mafiaRooms/${code}/players/${uid}`, noUndef(buildPrivate(state, seat)));
    }
    this.db.set(`mafiaRooms/${code}/public`, noUndef({ ...publicSnapshot(state), eliminated }));
    const board = buildMafiaBoard(state);
    if (board) this.db.set(`mafiaRooms/${code}/mafiaBoard`, noUndef(board));
    else this.db.remove(`mafiaRooms/${code}/mafiaBoard`);
    if (state.public.phase === 'lobby') this.db.remove(`mafiaRooms/${code}/dossier`);
    else this.db.set(`mafiaRooms/${code}/dossier`, noUndef(buildDossier(state)));
    this.db.set(`mafiaRooms/${code}/secret`, secret);
  }

  restore() {
    const code = this.state.public.roomCode;
    const pub = this.db.get(`mafiaRooms/${code}/public`);
    const secret = this.db.get(`mafiaRooms/${code}/secret`);
    const restored = restoreHostState(pub, secret);
    this.state = restored.state;
    this.seatUids = restored.seatUids;
    hydrateGameState(this.state);
  }

  sit(count: number) {
    for (let i = 0; i < count; i++) {
      const uid = `uid-${i}`;
      const res = joinSeat(this.state, i, `tok-${i}`, `학생${i + 1}`);
      if (res.error) throw new Error(res.error);
      this.state = res.state;
      this.seatUids[res.seat] = uid;
    }
    this.flush();
  }

  readyAll() {
    this.state.public.seats.forEach((seat, index) => {
      if (seat.joined) this.state = setSeatReady(this.state, index, true).state;
    });
    this.flush();
  }

  start() {
    const res = startGame(this.state, this.rng, this.now);
    if (res.error) throw new Error(res.error);
    this.state = res.state;
    this.flush();
  }

  skip() {
    this.state = skipPhase(this.state, this.now, this.rng);
    this.flush();
  }

  advanceTo(phase: PublicState['phase'], nightStep?: PublicState['nightStep']) {
    let guard = 0;
    while (guard++ < 40) {
      if (this.state.public.phase === phase && (nightStep == null || this.state.public.nightStep === nightStep)) return;
      if (this.state.public.phase === 'ended') return;
      this.now += Math.max(1, this.state.public.phaseDurationMs || 1000);
      this.state = tick(this.state, this.now, this.rng);
      this.flush();
    }
    throw new Error(`단계 ${phase}에 닿지 못했습니다. 지금 ${this.state.public.phase}/${this.state.public.nightStep}`);
  }

  act(seat: number, type: PlayerAction['type'], target: number) {
    const res = applyPlayerAction(this.state, { type, seat, target }, this.now);
    if (res.error) throw new Error(res.error);
    this.state = res.state;
    this.flush();
  }

  living(): number[] {
    return this.state.public.seats.flatMap((seat, index) => (seat.joined && seat.alive ? [index] : []));
  }

  rolesOf(role: string): number[] {
    return this.state.secret.roles.flatMap((item, index) => (item === role ? [index] : []));
  }

  playerView(seat: number): { pub: PublicState; self: PrivateState } {
    const uid = this.seatUids[seat];
    if (!uid) throw new Error(`자리 ${seat}에 uid가 없습니다.`);
    const code = this.state.public.roomCode;
    const pub = publicFromRtdb(this.db.get(`mafiaRooms/${code}/public`));
    const self = privateFromRtdb(this.db.get(`mafiaRooms/${code}/players/${uid}`));
    if (!pub || !self) throw new Error('학생 문서를 읽지 못했습니다.');
    return { pub, self };
  }

  storedVotes(): unknown {
    const secret = this.db.get(`mafiaRooms/${this.state.public.roomCode}/secret`) as { votes?: unknown } | null;
    return secret?.votes;
  }
}

function dummyTarget(room: SimRoom, seat: number): number {
  return room.living().find((item) => item !== seat) ?? seat;
}

function nightTapAll(room: SimRoom, killTarget?: number) {
  expect(room.state.public.phase).toBe('night');
  expect(room.state.public.nightStep).toBe('all');
  const doctorSave = killTarget == null ? undefined : room.living().find((item) => item !== killTarget);
  for (const seat of room.living()) {
    const view = room.playerView(seat);
    expect(view.self.canAct).toBe(true);
    expect(view.self.actKind).not.toBe('none');
    expect(view.self.investigation).toBeNull();
    expect(view.self.morningCard).toBeNull();
    if (room.state.secret.acks[seat] != null) continue;
    const role = room.state.secret.roles[seat];
    let target = room.state.secret.picks[seat] ?? dummyTarget(room, seat);
    if (room.state.secret.picks[seat] == null) {
      if (role === 'mafia' && killTarget != null) {
        target = killTarget === seat ? dummyTarget(room, seat) : killTarget;
      } else if (role === 'doctor' && doctorSave != null) {
        target = doctorSave;
      }
      // 의사는 어젯밤 지킨 사람을 다시 지킬 수 없다.
      if (role === 'doctor' && room.state.secret.doctorLast[seat] === target) {
        target = room.living().find((item) => item !== target && item !== killTarget) ?? target;
      }
      room.act(seat, 'night', target);
    }
    const picked = room.playerView(seat);
    expect(picked.self.pick).toBe(target);
    expect(picked.self.investigation).toBeNull();
    room.act(seat, 'night', NIGHT_CONFIRM_TARGET);
    const after = room.playerView(seat);
    expect(after.self.ack).not.toBeNull();
    expect(after.self.pick).toBe(target);
    expect(after.self.nightCard?.title).toBe('밤 보고');
    if (role === 'mafia') expect(after.self.nightCard?.detail).toBe('지목 완료');
    else if (role === 'doctor') expect(after.self.nightCard?.detail).toBe('보호 완료');
    else if (role === 'citizen') expect(after.self.nightCard?.detail).toBe('의심 기록 완료');
    else if (role === 'police') expect(after.self.nightCard?.detail).toMatch(/번 · (마피아|시민)$/);
    expect(after.self.nightCard?.kicker).toBe('선택이 기록되었습니다.');
  }
  expect(room.state.public.nightCast).toBe(room.living().length);
}

function nightKill(room: SimRoom, target: number) {
  if (room.state.public.phase !== 'night') room.advanceTo('night');
  expect(room.state.public.phase).toBe('night');
  nightTapAll(room, target);
  room.state = tick(room.state, room.now, room.rng);
  room.flush();
  if (room.state.public.phase === 'night') room.advanceTo('day');
}

function markOneSuspect(room: SimRoom) {
  if (room.state.public.phase !== 'day' && room.state.public.phase !== 'vote') return;
  const living = room.living();
  const marker = living[0];
  const mark = living.find((seat) => seat !== marker);
  if (marker == null || mark == null) return;
  const res = applySuspectPick(room.state, marker, mark);
  if (res.error) return;
  room.state = res.state;
  room.flush();
  expect(room.state.public.suspectCounts[mark]).toBeGreaterThan(0);
  expect(room.playerView(marker).self.suspect).toBe(mark);
  expect(JSON.stringify(room.playerView(marker).pub)).not.toMatch(/"suspects"/);
}

function dayVote(room: SimRoom, target: number, skipSeats: number[] = []) {
  if (room.state.public.phase === 'morning') room.advanceTo('day');
  if (room.state.public.phase === 'day') {
    markOneSuspect(room);
    room.advanceTo('vote');
  }
  expect(room.state.public.phase).toBe('vote');
  const skip = new Set(skipSeats);
  for (const seat of room.living()) {
    const view = room.playerView(seat);
    expect(canVoteNow(view.pub, view.self)).toBe(true);
    if (skip.has(seat)) continue;
    const mark = target === seat ? room.living().find((item) => item !== seat) ?? target : target;
    room.act(seat, 'vote', mark);
    const echoed = room.playerView(seat);
    expect(echoed.self.vote).toBe(mark);
    expect(voteConfirmLabel(echoed.pub, echoed.self)).toMatch(/^투표 완료:/);
  }
  expect(room.state.public.voteCast).toBe(room.living().filter((seat) => !skip.has(seat)).length);
  expect(JSON.stringify(room.playerView(room.living()[0]).pub)).not.toMatch(/투표 완료:/);
  room.skip();
  if (room.state.public.phase === 'reveal') room.skip();
}

function playUntilEnd(room: SimRoom, favor: 'mafia' | 'town') {
  let guard = 0;
  while (room.state.public.phase !== 'ended' && guard++ < 80) {
    const phase = room.state.public.phase;
    if (phase === 'night' || phase === 'morning' || phase === 'day') {
      if (phase === 'night') {
        const town = room.rolesOf('citizen').concat(room.rolesOf('police'), room.rolesOf('doctor')).filter((seat) => room.state.public.seats[seat].alive);
        const target = town[0] ?? room.living()[0];
        if (target != null) {
          nightKill(room, target);
          continue;
        }
      }
      if (phase === 'day') markOneSuspect(room);
      room.skip();
      continue;
    }
    if (phase === 'vote') {
      const mafia = room.rolesOf('mafia').filter((seat) => room.state.public.seats[seat].alive);
      const town = room.living().filter((seat) => !mafia.includes(seat));
      const target = favor === 'town' ? mafia[0] ?? town[0] : town[0] ?? mafia[0];
      dayVote(room, target);
      continue;
    }
    if (phase === 'reveal' || phase === 'roulette') {
      room.skip();
      continue;
    }
    room.skip();
  }
  expect(room.state.public.phase).toBe('ended');
}

describe('가짜 RTDB 전체 판', () => {
  it('전부-null 배열은 버리고 구멍 난 배열은 객체로 돌린다', () => {
    expect(toRtdb(Array(SEAT_COUNT).fill(null))).toBeUndefined();
    expect(toRtdb([null, { target: 2, at: 9 }, null])).toEqual({ 1: { target: 2, at: 9 } });
    expect(toRtdb({ fellows: [], vote: null, actKind: 'vote' })).toEqual({ actKind: 'vote' });
  });

  it('4명 마피아 승리와 시민 승리를 끝까지 돌린다', () => {
    const mafiaRoom = new SimRoom('4001', () => 0.11);
    mafiaRoom.sit(4);
    mafiaRoom.readyAll();
    mafiaRoom.start();
    playUntilEnd(mafiaRoom, 'mafia');
    expect(mafiaRoom.state.public.winner).toBe('mafia');

    const townRoom = new SimRoom('4002', () => 0.22);
    townRoom.sit(4);
    townRoom.readyAll();
    townRoom.start();
    playUntilEnd(townRoom, 'town');
    expect(townRoom.state.public.winner).toBe('town');
  });

  it('5명과 15명 판을 끝까지 돌린다', () => {
    for (const n of [5, 15]) {
      const rec = recommendRoles(n, 'plain');
      const room = new SimRoom(`1${n}00`, () => 0.31);
      room.sit(n);
      expect(room.state.public.config).toMatchObject({ mafia: rec.mafia, police: rec.police, doctor: rec.doctor });
      room.readyAll();
      room.start();
      expect(room.state.secret.roles).toHaveLength(SEAT_COUNT);
      playUntilEnd(room, n === 5 ? 'town' : 'mafia');
      // 15명 판은 마피아 쪽으로 표를 몰아도, 마지막 날 지령이 실패 상태면 수적 우위가 무효라 시민이 이길 수 있다.
      if (n === 5) expect(room.state.public.winner).toBe('town');
      else expect(['mafia', 'town']).toContain(room.state.public.winner);
      expect(room.state.public.revealedRoles).toHaveLength(n);
      expect(room.state.public.guessScores).toBeTruthy();
      expect(room.state.secret.guessLog).toBeTruthy();
      expect(room.state.public.suspectCounts).toHaveLength(SEAT_COUNT);
      // 추리왕은 어느 편이 이겨도 뽑는다(점수가 있으면).
      expect(Array.isArray(room.state.public.detectiveKings)).toBe(true);
    }
  });

  it('12명 판을 끝까지 돌린다', () => {
    const n = 12;
    const rec = recommendRoles(n, 'plain');
    const room = new SimRoom('11200', () => 0.31);
    room.sit(n);
    expect(room.state.public.config).toMatchObject({ mafia: rec.mafia, police: rec.police, doctor: rec.doctor });
    room.readyAll();
    room.start();
    playUntilEnd(room, 'town');
    expect(room.state.public.winner).toBe('town');
    expect(room.state.public.revealedRoles).toHaveLength(n);
  });

  it('호스트가 방을 끝내면 루트와 비밀이 사라진다', () => {
    const room = new SimRoom('1122');
    room.sit(4);
    room.readyAll();
    room.start();
    const code = room.state.public.roomCode;
    expect(room.db.get(`mafiaRooms/${code}/secret`)).toBeTruthy();
    expect(room.db.get(`mafiaRooms/${code}/players/uid-0`)).toBeTruthy();
    room.db.remove(`mafiaRooms/${code}`);
    expect(room.db.get(`mafiaRooms/${code}`)).toBeNull();
    expect(isRoomGone(room.db.get(`mafiaRooms/${code}/public`))).toBe(true);
    expect(publicFromRtdb(room.db.get(`mafiaRooms/${code}/public`))).toBeNull();
  });

  it('밤 중간에 호스트를 복원해도 같은 밤 지목·확인이 남는다', () => {
    const room = new SimRoom('3311', () => 0.19);
    room.sit(4);
    room.readyAll();
    room.start();
    expect(room.state.public.phase).toBe('day');
    room.advanceTo('night');
    expect(room.state.public.nightStep).toBe('all');
    const mafia = room.rolesOf('mafia')[0];
    const mark = room.living().find((seat) => seat !== mafia) ?? 1;
    room.act(mafia, 'night', mark);
    room.act(mafia, 'night', NIGHT_CONFIRM_TARGET);
    expect(room.state.secret.picks[mafia]).toBe(mark);
    expect(room.state.public.nightCast).toBe(1);
    room.restore();
    expect(room.state.public.phase).toBe('night');
    expect(room.state.public.nightStep).toBe('all');
    expect(room.state.secret.picks).toHaveLength(SEAT_COUNT);
    expect(room.state.secret.acks).toHaveLength(SEAT_COUNT);
    expect(room.state.secret.picks[mafia]).toBe(mark);
    expect(room.state.secret.acks[mafia]).not.toBeNull();
    const view = room.playerView(mafia);
    expect(view.self.pick).toBe(mark);
    expect(view.self.ack).not.toBeNull();
    expect(view.self.investigation).toBeNull();
    nightKill(room, mark);
    expect(['day', 'ended']).toContain(room.state.public.phase);
    playUntilEnd(room, 'town');
    expect(room.state.public.winner).toBeTruthy();
  });

  it('게임 중간에 호스트를 복원해도 투표 화면이 열리고 끝난다', () => {
    const room = new SimRoom('5505', () => 0.4);
    room.sit(5);
    room.readyAll();
    room.start();
    nightKill(room, room.rolesOf('citizen')[0] ?? 4);
    room.advanceTo('vote');
    const before = room.state.public.phase;
    expect(before).toBe('vote');
    expect(room.storedVotes() == null).toBe(true);
    room.restore();
    expect(room.state.public.phase).toBe('vote');
    expect(room.state.secret.votes).toHaveLength(SEAT_COUNT);
    const view = room.playerView(room.living()[0]);
    expect(canVoteNow(view.pub, view.self)).toBe(true);
    playUntilEnd(room, 'town');
    expect(room.state.public.winner).toBeTruthy();
  });

  it('죽은 사람과 투표를 안 한 생존자가 있어도 투표가 마감된다', () => {
    const room = new SimRoom('6606', () => 0.08);
    room.sit(6);
    room.readyAll();
    room.start();
    const town = room.rolesOf('citizen').filter((seat) => room.state.public.seats[seat].alive);
    nightKill(room, town[0]);
    expect(room.state.public.seats[town[0]].alive).toBe(false);
    room.advanceTo('vote');
    const living = room.living();
    const absent = living[0];
    const target = living.find((seat) => seat !== absent) ?? living[0];
    dayVote(room, target, [absent, town[0]]);
    expect(room.state.public.phase).not.toBe('vote');
    expect(room.state.public.seats[town[0]].alive).toBe(false);
  });

  it('개인 문서 fellows가 빠져도 투표 화면을 연다', () => {
    const room = new SimRoom('7707');
    room.sit(4);
    room.readyAll();
    room.start();
    room.advanceTo('vote');
    const uid = room.seatUids[0] as string;
    room.db.set(`mafiaRooms/${room.state.public.roomCode}/players/${uid}`, { seat: 0, joined: true, alive: true, actKind: 'none' });
    const view = room.playerView(0);
    expect(view.self.fellows).toEqual([]);
    expect(view.self.actKind).toBe('none');
    expect(canVoteNow(view.pub, view.self)).toBe(true);
  });

  it('모두 준비하기 전에는 시작하지 않는다', () => {
    const room = new SimRoom('8808');
    room.sit(4);
    expect(() => room.start()).toThrow(/준비/);
    room.readyAll();
    room.start();
    expect(room.state.public.phase).toBe('day');
  });

  it('가짜 RTDB에서 정하기를 호스트가 적용하고 다시 그려도 이름이 남는다', () => {
    const room = new SimRoom('4503');
    room.sit(3);
    const uid = 'uid-2';
    expect(room.state.public.seats[2].name).toBe('학생3');
    // 호스트가 알림을 공개 보드보다 먼저 쓰는 순서
    const sparseUids = { 2: uid };
    const applied = applyNamePick(room.state, sparseUids, uid, '하늘빛');
    expect(applied.applied).toBe(true);
    expect(applied.notice).toBe(NAME_SAVED);
    room.state = applied.state;
    room.db.set(`mafiaRooms/${room.state.public.roomCode}/notices/${uid}`, applied.notice);
    const noticeBeforePublic = room.db.get(`mafiaRooms/${room.state.public.roomCode}/notices/${uid}`);
    const pubBefore = publicFromRtdb(room.db.get(`mafiaRooms/${room.state.public.roomCode}/public`));
    expect(noticeBeforePublic).toBe(NAME_SAVED);
    expect(pubBefore?.seats[2].name).toBe('학생3');
    let ui = emptyNameUi();
    ui = onNameTyped(ui, '하늘빛');
    ui = onNameCommitStart(ui, '하늘빛', 2);
    expect(ui.notice).toBe(NAME_SAVING);
    ui = onNameNotice(ui, String(noticeBeforePublic), pubBefore?.seats[2].name ?? '3번');
    expect(shownSeatName(ui, pubBefore?.seats[2].name ?? '3번')).toBe('하늘빛');
    ui = onNamePublic(ui, pubBefore?.seats[2].name ?? '학생3');
    expect(shownSeatName(ui, '학생3')).toBe('하늘빛');
    room.flush();
    room.restore();
    expect(room.state.public.seats[2].name).toBe('하늘빛');
    const view = room.playerView(2);
    expect(view.pub.seats[2].name).toBe('하늘빛');
    ui = onNamePublic(ui, view.pub.seats[2].name);
    expect(ui.draft).toBeNull();
    expect(ui.notice).toBe(NAME_SAVED);
    expect(shownSeatName(ui, view.pub.seats[2].name)).toBe('하늘빛');
  });

  it('가짜 RTDB에서 표를 바꾸면 메아리가 따라오고 기권도 된다', () => {
    const room = new SimRoom('2210', () => 0.12);
    room.sit(4);
    room.readyAll();
    room.start();
    nightKill(room, room.rolesOf('citizen')[0] ?? 3);
    room.advanceTo('vote');
    const voter = room.living()[0];
    const other = room.living().find((seat) => seat !== voter) ?? voter;
    room.act(voter, 'vote', other);
    const first = room.playerView(voter);
    expect(first.self.vote).toBe(other);
    expect(voteConfirmLabel(first.pub, first.self)).toBe(`투표 완료: ${first.pub.seats[other].name}`);
    expect(first.pub.voteCast).toBe(1);
    room.act(voter, 'vote', ABSTAIN_TARGET);
    const abstain = room.playerView(voter);
    expect(abstain.self.vote).toBe(ABSTAIN_TARGET);
    expect(voteConfirmLabel(abstain.pub, abstain.self)).toBe('투표 완료: 기권');
    expect(abstain.pub.voteCast).toBe(1);
  });

  it('나가면 자리가 비고 다른 학생이 앉는다', () => {
    const room = new SimRoom('9909');
    room.sit(2);
    room.state = setSeatReady(room.state, 0, true).state;
    room.flush();
    const code = room.state.public.roomCode;
    const oldUid = room.seatUids[0] as string;
    room.seatUids[0] = null;
    room.state = releaseSeat(room.state, 0);
    room.db.remove(`mafiaRooms/${code}/players/${oldUid}`);
    room.flush();
    expect(room.state.public.seats[0].joined).toBe(false);
    expect(room.state.public.seats[0].ready).toBe(false);
    const res = joinSeat(room.state, 0, 'tok-new', '민수');
    expect(res.error).toBeUndefined();
    room.state = res.state;
    room.seatUids[0] = 'uid-new';
    room.flush();
    const view = room.playerView(0);
    expect(view.pub.seats[0].name).toBe('민수');
    expect(view.self.joined).toBe(true);
  });
});
