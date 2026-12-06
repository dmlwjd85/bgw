import { describe, expect, it } from 'vitest';
import { PORTRAIT_TRAITS, traitsOf } from './portrait-traits';

describe('초상화 특징', () => {
  it('폐기된 8번은 태그가 없다', () => {
    expect(PORTRAIT_TRAITS[8]).toBeUndefined();
    expect(traitsOf(8)).toEqual([]);
  });

  it('명세 표의 번호와 태그가 같다', () => {
    expect(traitsOf(1)).toEqual(['necktie']);
    expect(traitsOf(14)).toEqual(['glasses']);
    expect(traitsOf(16)).toEqual(['glasses', 'braid']);
    expect(traitsOf(23)).toEqual([]);
    expect(traitsOf(26)).toEqual(['hat', 'goggles', 'braid']);
    expect(traitsOf(30)).toEqual(['headwrap', 'earrings']);
    expect(Object.keys(PORTRAIT_TRAITS).map(Number).sort((a, b) => a - b)).not.toContain(8);
  });
});
