import { describe, expect, it } from 'vitest';
import { createRoom } from '../game/engine';
import { addBot } from '../game/bots';
import { agoText, isStale, leftText, phaseText, rowsOf, STALE_MS, summaryOf } from './room-list';

describe('진행 중인 방 목록', () => {
  it('방 요약은 사람·AI·단계를 센다', () => {
    let state = createRoom('4321');
    state.public.seats[0] = { ...state.public.seats[0], joined: true, name: '나' };
    state = addBot(state, () => 0.3).state;
    const row = summaryOf(state);
    expect(row).toMatchObject({ code: '4321', phase: 'lobby', humans: 1, bots: 1 });
  });

  it('사람의 반응이 20분 없으면 오래된 방이다', () => {
    const now = 10_000_000;
    expect(STALE_MS).toBe(20 * 60 * 1000);
    expect(isStale({ activeAt: now - STALE_MS + 1000, updatedAt: now }, now)).toBe(false);
    expect(isStale({ activeAt: now - STALE_MS, updatedAt: now }, now)).toBe(true);
    expect(leftText({ activeAt: now - 5 * 60_000 }, now)).toBe('15분 뒤 정리');
    expect(agoText(3 * 60_000 + 5000)).toBe('3분 전');
  });

  it('데이터베이스에서 읽은 목록을 정리한다(코드 아닌 키는 버리고, 최근 순)', () => {
    const rows = rowsOf({ '1234': { phase: 'day', day: 2, activeAt: 5 }, '9999': { phase: 'lobby', activeAt: 9 }, junk: { activeAt: 1 } });
    expect(rows.map((row) => row.code)).toEqual(['9999', '1234']);
    expect(phaseText(rows[1])).toBe('2번째 낮 토론');
  });
});
