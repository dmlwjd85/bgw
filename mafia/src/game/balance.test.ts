import { describe, expect, it } from 'vitest';
import { balanceOf } from './balance';

const cfg = (mafia: number, over = {}) => ({ mafia, police: 1, doctor: 1, avenger: 0, ...over });

describe('구성 균형 안내', () => {
  it('재 본 구성만 어느 쪽이 유리한지 말한다', () => {
    expect(balanceOf(8, cfg(2))).toBe('even');
    expect(balanceOf(9, cfg(2))).toBe('even');
    expect(balanceOf(7, cfg(1))).toBe('town');
    expect(balanceOf(12, cfg(2))).toBe('town');
    expect(balanceOf(10, cfg(3))).toBe('mafia');
  });
  it('10명은 복수의 화신을 넣으면 마피아 쪽으로 덜 기운다', () => {
    expect(balanceOf(10, cfg(3))).toBe('mafia');
    expect(balanceOf(11, cfg(3, { avenger: 1 }))).toBe('even');
  });
  it('사건 현장을 켜면 단서가 늘어 시민 쪽으로 기운다', () => {
    expect(balanceOf(9, cfg(2))).toBe('even');
    expect(balanceOf(9, cfg(2, { sight: true }))).toBe('town');
  });
  it('재 보지 않은 구성에는 아무 말도 하지 않는다', () => {
    expect(balanceOf(6, cfg(1))).toBeNull();
    expect(balanceOf(8, cfg(2, { police: 2 }))).toBeNull();
    expect(balanceOf(8, cfg(2, { doctor: 0 }))).toBeNull();
  });
});
