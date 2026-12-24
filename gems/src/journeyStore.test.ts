import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createGame } from './game/engine';
import { STAGES } from './game/journey';
import type { GameState, StageId } from './game/types';
import { cleared, easedLevel, journeyDone, readJourney, recordStage, startGift, totalStars, travelGift, unlocked } from './journeyStore';
import { clearSolo, readSolo, saveSolo } from './soloSave';

const box = new Map<string, string>();
beforeEach(() => {
  box.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => void box.set(k, v),
    removeItem: (k: string) => void box.delete(k),
  });
});

const seats = [
  { id: 'me', name: '나', bot: false },
  { id: 'r', name: '연화', bot: true },
];
function ended(id: StageId, seed: number, win: boolean, round = 99): GameState {
  const s = STAGES.find((x) => x.id === id)!;
  const g = createGame(seats, seed, s.goal, 0, 'daehaengsu', false, { stage: id, color: s.color, rival: 1, gift: [] });
  return { ...g, phase: 'over', winners: [win ? 0 : 1], round };
}

describe('팔도 여정 진행', () => {
  it('지면 다음 도가 안 열리고, 이기면 열리며 노잣돈이 는다', () => {
    expect(unlocked(readJourney(), 'jeolla')).toBe(true);
    recordStage(ended('jeolla', 1, false));
    expect(unlocked(readJourney(), 'gangwon')).toBe(false);
    expect(readJourney().tries.jeolla).toBe(1);
    expect(startGift(readJourney(), 'jeolla')).toEqual([5]); // 다시 온 손님 대접: 엽전 1개
    const r = recordStage(ended('jeolla', 2, true));
    expect(r?.firstClear).toBe(true);
    expect(cleared(readJourney(), 'jeolla')).toBe(true);
    expect(unlocked(readJourney(), 'gangwon')).toBe(true);
    expect(travelGift(readJourney(), 'gangwon')).toEqual([0]);
    expect(startGift(readJourney(), 'jeolla')).toEqual([]);
  });
  it('같은 판을 두 번 적어도 도전 수는 한 번, 한 번 딴 별은 남는다', () => {
    const g = ended('jeolla', 5, true, 10);
    recordStage(g);
    recordStage(g);
    expect(readJourney().tries.jeolla).toBe(1);
    expect(totalStars(readJourney())).toBe(2); // 이기기 + 빨리
    recordStage(ended('jeolla', 6, false));
    expect(totalStars(readJourney())).toBe(2);
  });
  it('다섯 도를 모두 이긴 판에서만 여정이 끝난다', () => {
    const done = STAGES.map((s, i) => recordStage(ended(s.id, 10 + i, true))!.finished);
    expect(done).toEqual([false, false, false, false, true]);
    expect(journeyDone(readJourney())).toBe(true);
    expect(recordStage(ended('gyeonggi', 40, true))!.finished).toBe(false);
  });
  it('세 번 지면 맞수가 한 단계 봐주고, 이기면 제 실력으로 돌아온다', () => {
    const lv = () => easedLevel(readJourney(), 'jeolla', 3);
    for (let i = 0; i < 3; i += 1) {
      expect(lv()).toBe(3);
      recordStage(ended('jeolla', 60 + i, false));
    }
    expect(lv()).toBe(2);
    expect(easedLevel(readJourney(), 'jeolla', 1)).toBe(1);
    recordStage(ended('jeolla', 70, true));
    expect(lv()).toBe(3);
  });
  it('저장이 깨져 있어도 처음부터 열린다', () => {
    box.set('dhs-journey', '{oops');
    expect(totalStars(readJourney())).toBe(0);
  });
});

describe('하던 판 이어하기', () => {
  it('판을 그대로 되살리고, 끝난 판·깨진 저장은 버린다', () => {
    const g = createGame(seats, 3, undefined, 0);
    saveSolo({ state: g, seats, goal: g.goal });
    expect(readSolo()?.state).toEqual(g);
    saveSolo({ state: { ...g, phase: 'over' }, seats, goal: g.goal });
    expect(readSolo()).toBeNull();
    clearSolo();
    expect(readSolo()).toBeNull();
  });
});
