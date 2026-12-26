import { beforeEach, expect, it, vi } from 'vitest';
import { editions, pickEdition, pickedEdition } from './dlc';
import { readJourney } from './journeyStore';
import { markNewsSeen, newsUnread } from './ui/news';

const box = new Map<string, string>();
beforeEach(() => {
  box.clear();
  vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
});

it('중국편과 일본편은 누구나 고를 수 있고, 처음에는 본편이 골라져 있다', () => {
  expect(editions()).toEqual(['joseon', 'china', 'japan']);
  expect(pickedEdition()).toBe('joseon');
  pickEdition('japan');
  expect(pickedEdition()).toBe('japan');
});

it('여정 칸만 남는 곳(비춤 놀이터)에서도 고른 편과 본 소식을 기억하고, 별은 그대로다', () => {
  box.set('dhs-journey', JSON.stringify({ marks: { jeolla: { win: true, task: true, fast: false } }, tries: { gangwon: 2 } }));
  pickEdition('china');
  markNewsSeen();
  for (const k of [...box.keys()]) if (k !== 'dhs-journey') box.delete(k);
  expect(pickedEdition()).toBe('china');
  expect(newsUnread()).toBe(false);
  expect(readJourney().marks.jeolla?.task).toBe(true);
  expect(readJourney().tries.gangwon).toBe(2);
});
