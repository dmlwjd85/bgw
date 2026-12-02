import { describe, expect, it } from 'vitest';
import { buildDirective, livingIndexes } from './directives';
import { createRoom, joinSeat, leaveGame, setConfig, setSeatReady, skipPhase, startGame } from './engine';
import type { GameState } from './types';

const zero = () => 0;

function room(n = 8): GameState {
  let state = createRoom('6666');
  for (let i = 0; i < n; i++) state = joinSeat(state, i, `tok-${i}`, `학생${i + 1}`).state;
  state = setConfig(state, { mafia: 2, police: 1, doctor: 1, rolesCustom: true }).state;
  for (let i = 0; i < n; i++) state = setSeatReady(state, i, true).state;
  return startGame(state, zero, 1_000_000).state;
}

describe('게임 중 나가기와 지령', () => {
  it('나간 사람은 자리·표·물음표에서 완전히 빠진다', () => {
    let state = room();
    const seat = state.secret.roles.findIndex((r) => r === 'citizen');
    state.secret.suspects[seat] = 0;
    state.secret.suspects[1] = seat;
    state = leaveGame(state, seat, 1_000_100, zero);
    expect(state.public.seats[seat].joined).toBe(false);
    expect(state.public.seats[seat].alive).toBe(false);
    expect(state.seatTokens[seat]).toBeNull();
    expect(state.secret.suspects[seat]).toBeNull();
    expect(state.secret.suspects[1]).toBeNull();
    expect(state.public.leftNote?.name).toBe(`학생${seat + 1}`);
    expect(livingIndexes(state)).not.toContain(seat);
  });

  it('나간 사람이 걸린 지령은 산 사람만 걸린 지령으로 바뀐다', () => {
    let state = room();
    state.secret.directive = buildDirective(state, 'votes_on_citizen', zero);
    const target = state.secret.directive.targetIds[0];
    state = leaveGame(state, target, 1_000_100, zero);
    const ids = state.secret.directive?.targetIds ?? [];
    expect(ids).not.toContain(target);
    const alive = new Set(livingIndexes(state));
    for (const id of ids) expect(alive.has(id)).toBe(true);
  });

  it('밤 지령은 밤이 끝날 때 판정하고, 낮에는 죽은 사람이 없는 새 지령이 온다', () => {
    let state = room();
    state = skipPhase(skipPhase(state, 1_000_000, zero), 1_000_100, zero); // 낮 → 투표
    // 투표·개표를 건너뛰어 밤까지
    for (let i = 0; i < 6 && state.public.phase !== 'night'; i++) state = skipPhase(state, 1_000_200 + i, zero);
    expect(state.public.phase).toBe('night');
    state.secret.directive = buildDirective(state, 'night_target_list', zero);
    const before = state.secret.history.length;
    state = skipPhase(state, 1_010_000, zero);
    expect(state.public.phase === 'day' || state.public.phase === 'ended').toBe(true);
    if (state.public.phase !== 'day') return;
    expect(state.secret.history.length).toBe(before + 1);
    const order = state.secret.directive!;
    expect(['night_target_list', 'night_unanimous', 'night_spare']).not.toContain(order.kind);
    const alive = new Set(livingIndexes(state));
    for (const id of order.targetIds) expect(alive.has(id)).toBe(true);
  });
});
