import { describe, expect, it } from 'vitest';
import { balanceOf, balanceStep } from './balance';
import { recommendRoles } from './roles';
import { createClassicRoom } from './engine';
import { MANOR } from './trial';

const cfg = (mafia: number, over = {}) => ({ ...createClassicRoom('1').public.config, mafia, police: 1, doctor: 1, avenger: 0, ...over });

describe('구성 균형 안내', () => {
  it('재 본 구성만 어느 쪽이 유리한지 말한다', () => {
    for (const n of [8, 9, 10]) expect(balanceOf(n, cfg(2))).toBe('even');
    expect(balanceOf(7, cfg(2))).toBe('mafia');
    expect(balanceOf(10, cfg(3))).toBe('mafia');
  });
  it('복수의 화신을 넣으면 마피아 쪽으로 덜 기운다', () => {
    expect(balanceOf(11, cfg(3))).toBe('mafia');
    expect(balanceOf(11, cfg(3, { avenger: 1 }))).toBe('even');
  });
  it('사건 현장을 켜면 단서가 늘어 시민 쪽으로 기운다', () => {
    expect(balanceOf(9, cfg(2))).toBe('even');
    expect(balanceOf(9, cfg(2, { sight: true }))).toBe('town');
  });
  it('추천 구성은 5명부터 15명까지 어느 쪽으로도 기울지 않는다', () => {
    for (let n = 5; n <= 15; n++) expect(balanceOf(n, cfg(recommendRoles(n).mafia)), `${n}명`).toBe('even');
  });
  it('기운 구성에는 마피아를 한 명 줄일지 늘릴지 알려 준다', () => {
    expect(balanceStep(7, cfg(2))).toBe(-1);
    expect(balanceStep(12, cfg(2, { sight: true }))).toBe(1);
    expect(balanceStep(9, cfg(2))).toBe(0);
    expect(balanceStep(9, cfg(2, { sight: true }))).toBe(0);
  });
  it('저택의 밤은 따로 잰 표를 쓴다', () => {
    expect(balanceOf(7, cfg(1))).toBe('even');
    expect(balanceOf(7, cfg(1, MANOR))).toBe('town');
  });
  it('재 보지 않은 구성에는 아무 말도 하지 않는다', () => {
    expect(balanceOf(4, cfg(1))).toBeNull();
    expect(balanceOf(8, cfg(2, { police: 2 }))).toBeNull();
    expect(balanceOf(8, cfg(2, { doctor: 0 }))).toBeNull();
    expect(balanceOf(8, cfg(2, { orders: true }))).toBeNull();
    expect(balanceOf(8, cfg(2, { ...MANOR, sight: true }))).toBeNull();
  });
});
