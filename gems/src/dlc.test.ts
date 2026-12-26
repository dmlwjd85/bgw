import { beforeEach, expect, it, vi } from 'vitest';
import { editions, pickEdition, pickedEdition } from './dlc';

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
