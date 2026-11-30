import { describe, expect, it } from 'vitest';
import {
  applyPlayerAction,
  buildDossier,
  buildMafiaBoard,
  buildPrivate,
  createRoom,
  hydrateGameState,
  joinSeat,
  publicSnapshot,
  recommendRoles,
  SEAT_COUNT,
  skipPhase,
  startGame,
  tick,
} from '../game/engine';
import type { GameState, PlayerAction, PrivateState, PublicState } from '../game/types';
import { canVoteNow } from '../ui/act';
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
      doctorLast: padList(state.secret.doctorLast, SEAT_COUNT, null),
      votes: padList(state.secret.votes, SEAT_COUNT, null),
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

function nightKill(room: SimRoom, target: number) {
  room.advanceTo('night', 'mafia');
  const mafia = room.rolesOf('mafia').filter((seat) => room.state.public.seats[seat].alive);
  for (const seat of mafia) room.act(seat, 'night', target);
  room.advanceTo('morning');
}

function dayVote(room: SimRoom, target: number, skipSeats: number[] = []) {
  if (room.state.public.phase === 'morning') room.advanceTo('day');
  if (room.state.public.phase === 'day') room.advanceTo('vote');
  expect(room.state.public.phase).toBe('vote');
  const skip = new Set(skipSeats);
  for (const seat of room.living()) {
    const view = room.playerView(seat);
    expect(canVoteNow(view.pub, view.self)).toBe(true);
    if (skip.has(seat)) continue;
    const mark = target === seat ? room.living().find((item) => item !== seat) ?? target : target;
    room.act(seat, 'vote', mark);
  }
  room.skip();
  if (room.state.public.phase === 'reveal') room.skip();
}

function playUntilEnd(room: SimRoom, favor: 'mafia' | 'town') {
  let guard = 0;
  while (room.state.public.phase !== 'ended' && guard++ < 80) {
    const phase = room.state.public.phase;
    if (phase === 'night' || phase === 'morning' || phase === 'day') {
      if (phase === 'night' && room.state.public.nightStep === 'mafia' && favor === 'mafia') {
        const town = room.rolesOf('citizen').concat(room.rolesOf('police'), room.rolesOf('doctor')).filter((seat) => room.state.public.seats[seat].alive);
        if (town.length) {
          nightKill(room, town[0]);
          continue;
        }
      }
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
    mafiaRoom.start();
    playUntilEnd(mafiaRoom, 'mafia');
    expect(mafiaRoom.state.public.winner).toBe('mafia');

    const townRoom = new SimRoom('4002', () => 0.22);
    townRoom.sit(4);
    townRoom.start();
    playUntilEnd(townRoom, 'town');
    expect(townRoom.state.public.winner).toBe('town');
  });

  it('12명과 15명 판을 끝까지 돌린다', () => {
    for (const n of [12, 15]) {
      const rec = recommendRoles(n);
      const room = new SimRoom(`1${n}00`, () => 0.31);
      room.sit(n);
      expect(room.state.public.config).toMatchObject({ mafia: rec.mafia, police: rec.police, doctor: rec.doctor });
      room.start();
      expect(room.state.secret.roles).toHaveLength(SEAT_COUNT);
      playUntilEnd(room, n === 12 ? 'town' : 'mafia');
      expect(room.state.public.winner).toBe(n === 12 ? 'town' : 'mafia');
      expect(room.state.public.revealedRoles).toHaveLength(n);
    }
  });

  it('게임 중간에 호스트를 복원해도 투표 화면이 열리고 끝난다', () => {
    const room = new SimRoom('5505', () => 0.4);
    room.sit(5);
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
    room.start();
    room.advanceTo('vote');
    const uid = room.seatUids[0] as string;
    room.db.set(`mafiaRooms/${room.state.public.roomCode}/players/${uid}`, { seat: 0, joined: true, alive: true, actKind: 'none' });
    const view = room.playerView(0);
    expect(view.self.fellows).toEqual([]);
    expect(view.self.actKind).toBe('none');
    expect(canVoteNow(view.pub, view.self)).toBe(true);
  });
});
