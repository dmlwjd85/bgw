import { describe, expect, it } from 'vitest';
import { COSTS, createRoom, joinSeat, SEAT_COUNT } from '../game/engine';
import { restoreHostState } from './restore';

describe('방 복원', () => {
  it('자리 배열이 빠진 RTDB 스냅샷도 6칸 비밀·공개 상태를 만든다', () => {
    const { state, seatUids } = restoreHostState({ roomCode: '4980', phase: 'lobby' }, { tamperPool: 0 });
    expect(state.secret.chambers).toEqual(Array(SEAT_COUNT).fill(false));
    expect(state.secret.credits).toEqual(Array(SEAT_COUNT).fill(COSTS.startingCredits));
    expect(state.secret.contributions).toEqual([]);
    expect(state.secret.log).toEqual([]);
    expect(state.seatTokens).toEqual(Array(SEAT_COUNT).fill(null));
    expect(seatUids).toEqual(Array(SEAT_COUNT).fill(null));
    expect(state.privates).toHaveLength(SEAT_COUNT);
    expect(state.public.seats).toHaveLength(SEAT_COUNT);
    expect(state.public.publicChambers).toEqual(Array(SEAT_COUNT).fill('unknown'));
    expect(state.public.stars).toEqual(Array(SEAT_COUNT).fill(0));
    expect(state.public.roomCode).toBe('4980');
  });

  it('듬성듬성한 자리 객체도 6칸 배열로 채운다', () => {
    const { state, seatUids } = restoreHostState(
      { roomCode: '4980', phase: 'lobby', seats: { 2: { name: '3모둠', joined: true, broke: false, icon: 3 } } },
      { seatTokens: { 2: 'tok-c' }, seatUids: { 2: 'uid-c' }, chambers: { 1: true } },
    );
    expect(state.public.seats[2].joined).toBe(true);
    expect(state.public.seats[0].joined).toBe(false);
    expect(state.seatTokens[2]).toBe('tok-c');
    expect(seatUids[2]).toBe('uid-c');
    expect(state.secret.chambers[1]).toBe(true);
    expect(state.secret.chambers[0]).toBe(false);
    expect(state.privates[2].seat).toBe(2);
  });

  it('복원 뒤 자리 입장이 된다', () => {
    const { state } = restoreHostState({ roomCode: '4980', phase: 'lobby' }, { tamperPool: 0 });
    const joined = joinSeat(state, 0, 'tok-a', '1모둠');
    expect(joined.error).toBeUndefined();
    expect(joined.seat).toBe(0);
    expect(joined.state.public.seats[0].joined).toBe(true);
    expect(joined.state.seatTokens[0]).toBe('tok-a');
    expect(joined.state.privates).toHaveLength(SEAT_COUNT);
  });

  it('빠진 비공개 행을 기본값으로 채운다', () => {
    const fresh = createRoom('4980');
    const { state } = restoreHostState({ roomCode: '4980', phase: 'lobby' }, { privates: { 0: { seat: 0, memo: '메모' } } });
    expect(state.privates[0].memo).toBe('메모');
    expect(state.privates[0].lastResult).toBeNull();
    expect(state.privates[0].seen).toEqual([]);
    expect(state.privates[5]).toEqual(fresh.privates[5]);
  });
});
