import { describe, expect, it } from 'vitest';
import { buildPrivate, emptySecret, joinSeat, SEAT_COUNT } from '../game/engine';
import { restoreHostState } from './restore';

describe('방 복원', () => {
  it('failCount와 revealDone만 있는 RTDB 스냅샷도 완전한 비밀 상태를 만든다', () => {
    const { state, seatUids } = restoreHostState({ roomCode: '9775', phase: 'lobby' }, { failCount: 0, revealDone: false });
    const defaults = emptySecret();
    expect(state.secret.roles).toEqual(defaults.roles);
    expect(state.secret.picks).toEqual(defaults.picks);
    expect(state.secret.acks).toEqual(defaults.acks);
    expect(state.secret.votes).toEqual(defaults.votes);
    expect(state.secret.doctorLast).toEqual(defaults.doctorLast);
    expect(state.secret.roles).toHaveLength(SEAT_COUNT);
    expect(state.secret.directive).toBeNull();
    expect(state.secret.history).toEqual([]);
    expect(state.secret.logs).toEqual([]);
    expect(state.secret.investigations).toEqual([]);
    expect(state.secret.guessLog).toEqual([]);
    expect(state.secret.suspects).toEqual(Array(SEAT_COUNT).fill(null));
    expect(state.public.suspectCounts).toEqual(Array(SEAT_COUNT).fill(0));
    expect(state.secret.ballots).toEqual([]);
    expect(state.secret.failCount).toBe(0);
    expect(state.secret.revealDone).toBe(false);
    expect(state.seatTokens).toEqual(Array(SEAT_COUNT).fill(null));
    expect(seatUids).toEqual(Array(SEAT_COUNT).fill(null));
    expect(state.public.seats).toHaveLength(SEAT_COUNT);
    expect(state.public.roomCode).toBe('9775');
  });

  it('듬성듬성한 자리 객체도 SEAT_COUNT칸 배열로 채운다', () => {
    const { state, seatUids } = restoreHostState(
      { roomCode: '9775', phase: 'lobby', seats: { 1: { name: '학생2', joined: true, alive: false, icon: 2 } } },
      { roles: { 0: 'mafia' }, picks: { 2: 4 }, seatTokens: { 1: 'tok-b' }, seatUids: { 1: 'uid-b' } },
    );
    expect(state.secret.roles[0]).toBe('mafia');
    expect(state.secret.roles[1]).toBeNull();
    expect(state.secret.roles).toHaveLength(SEAT_COUNT);
    expect(state.secret.picks[2]).toBe(4);
    expect(state.secret.picks[0]).toBeNull();
    expect(state.public.seats[1].joined).toBe(true);
    expect(state.public.seats[1].name).toBe('학생2');
    expect(state.public.seats[0].joined).toBe(false);
    expect(state.seatTokens[1]).toBe('tok-b');
    expect(seatUids[1]).toBe('uid-b');
    expect(seatUids[0]).toBeNull();
  });

  it('바꾼 이름은 듬성듬성한 자리 객체에서도 복원된다', () => {
    const { state, seatUids } = restoreHostState(
      { roomCode: '4503', phase: 'lobby', seats: { 0: { name: '하늘빛', joined: true, alive: false, icon: 3 } } },
      { seatTokens: { 0: 'tok-a' }, seatUids: { 0: 'uid-a' } },
    );
    expect(state.public.seats[0].name).toBe('하늘빛');
    expect(state.public.seats[0].joined).toBe(true);
    expect(state.public.seats[0].icon).toBe(3);
    expect(state.public.seats[0].ready).toBe(false);
    expect(state.public.seats[1].name).toBe('2번');
    expect(state.seatTokens[0]).toBe('tok-a');
    expect(seatUids[0]).toBe('uid-a');
    expect(state.public.seats).toHaveLength(SEAT_COUNT);
  });

  it('복원 뒤 buildPrivate와 자리 입장이 된다', () => {
    const { state } = restoreHostState({ roomCode: '9775', phase: 'lobby' }, { failCount: 0, revealDone: false });
    const priv = buildPrivate(state, 0);
    expect(priv.seat).toBe(0);
    expect(priv.role).toBeNull();
    expect(priv.joined).toBe(false);
    const joined = joinSeat(state, 0, 'tok-a', '학생1');
    expect(joined.error).toBeUndefined();
    expect(joined.seat).toBe(0);
    expect(joined.state.public.seats[0].joined).toBe(true);
    expect(joined.state.seatTokens[0]).toBe('tok-a');
    const after = buildPrivate(joined.state, 0);
    expect(after.joined).toBe(true);
    expect(after.role).toBeNull();
  });
});
