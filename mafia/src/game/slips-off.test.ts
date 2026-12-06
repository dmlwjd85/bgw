import { describe, expect, it } from 'vitest';
import { SAY_KINDS, unpackSay } from './chat';
import { applySlipPick, applySuspectPick, buildPrivate, createRoom, joinSeat, setConfig, setSeatReady, skipPhase, startGame } from './engine';
import { privateFromRtdb, restoreHostState } from '../sync/restore';

function ready(slips: boolean) {
  let state = createRoom('1357');
  for (let i = 0; i < 6; i++) state = joinSeat(state, i, `t${i}`, `학생${i + 1}`).state;
  state = setConfig(state, { slips, mafia: 1, police: 1, doctor: 1, rolesCustom: true }).state;
  for (let i = 0; i < 6; i++) state = setSeatReady(state, i, true).state;
  return state;
}

describe('쪽지 모드 스위치', () => {
  it('꺼지면 비밀과 공개에 쪽지 칸이 생기지 않는다', () => {
    const started = startGame(ready(false), () => 0.2, 1_000_000);
    expect(started.error).toBeUndefined();
    expect(started.state.secret.slips).toBeUndefined();
    expect(started.state.secret.fakeWorld).toBeUndefined();
    expect(started.state.public.slipPublic).toBeUndefined();
    expect(started.state.public.slipProgress).toBeUndefined();
    expect(started.state.public.config.daySeconds).toBe(180);
  });

  it('쪽지 신호는 의심 표시로 읽히지 않는다', () => {
    expect(SAY_KINDS).not.toContain('solve');
    expect(SAY_KINDS).not.toContain('forge');
    expect(unpackSay(1, 1_700_000_000_000)).toBeNull();
    const started = startGame(ready(true), () => 0.31, 1_000_000);
    expect(started.error, started.error).toBeUndefined();
    const marked = applySuspectPick(started.state, 0, 2);
    expect(marked.state.secret.slips).toEqual(started.state.secret.slips);
  });

  it('틀린 퍼즐은 쪽지를 열지 않고, 복원하면 내 쪽지만 돌아온다', () => {
    const started = startGame(ready(true), () => 0.31, 1_000_000);
    expect(started.error, started.error).toBeUndefined();
    const slip = started.state.secret.slips!.find((item) => item.delivered && !item.forged);
    expect(slip).toBeTruthy();
    const wrong = (slip!.puzzle.answer + 1) % slip!.puzzle.choices.length;
    const missed = applySlipPick(started.state, slip!.owner, { kind: 'solve', id: slip!.id, choice: wrong, at: 5 });
    expect(missed.error).toBeTruthy();
    expect(missed.state.secret.slips!.find((item) => item.id === slip!.id)?.status).toBe('locked');
    const opened = applySlipPick(started.state, slip!.owner, { kind: 'solve', id: slip!.id, choice: slip!.puzzle.answer, at: 6 });
    expect(opened.error).toBeUndefined();
    expect(opened.state.secret.slips!.find((item) => item.id === slip!.id)?.status).toBe('full');

    const mine = buildPrivate(opened.state, slip!.owner);
    const otherSeat = opened.state.public.seats.findIndex((_, index) => index !== slip!.owner && opened.state.public.seats[index]?.joined);
    const other = buildPrivate(opened.state, otherSeat);
    const mineIds = new Set((mine.mySlips ?? []).map((row) => row.id));
    for (const row of other.mySlips ?? []) expect(mineIds.has(row.id)).toBe(false);
    expect(mine.mySlips?.some((row) => row.id === slip!.id && row.text.length > 0)).toBe(true);
    expect(JSON.stringify(mine.mySlips)).not.toContain('answer');

    const back = privateFromRtdb(JSON.parse(JSON.stringify(mine)));
    expect(back?.mySlips?.map((row) => row.id)).toEqual(mine.mySlips?.map((row) => row.id));
    expect(back?.seat).toBe(slip!.owner);

    const dumped = JSON.parse(JSON.stringify(opened.state));
    dumped.secret.slips = Object.fromEntries(opened.state.secret.slips!.map((item, index) => [String(index), item]));
    const restored = restoreHostState(dumped.public, dumped.secret);
    expect(restored.state.secret.slips?.find((item) => item.id === slip!.id)?.owner).toBe(slip!.owner);
    const again = buildPrivate(restored.state, otherSeat);
    for (const row of again.mySlips ?? []) expect(mineIds.has(row.id)).toBe(false);
  });

  it('투표가 시작되면 못 푼 쪽지는 반쪽이 된다', () => {
    let state = startGame(ready(true), () => 0.31, 1_000_000).state;
    let guard = 0;
    while (state.public.phase !== 'vote' && state.public.phase !== 'ended' && guard++ < 12) {
      state = skipPhase(state, 1_000_000 + guard * 200_000, () => 0.2);
    }
    expect(state.public.phase).toBe('vote');
    const locked = (state.secret.slips ?? []).filter((item) => item.delivered && !item.forged && item.status === 'locked');
    expect(locked).toEqual([]);
    expect((state.secret.slips ?? []).some((item) => item.status === 'half' || item.status === 'full')).toBe(true);
  });
});
