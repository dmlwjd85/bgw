import { describe, expect, it } from 'vitest';
import { METHODS, NOISES } from './content';
import { josa, spoken, w } from './ko';

describe('말투 바꾸기', () => {
  it("수첩 말투('-ㅁ/-음')를 입으로 하는 말로 바꾼다", () => {
    const rows: [string, string][] = [
      ['젖은 장갑을 말림', '젖은 장갑을 말렸어요.'],
      ['포도 주스를 따름', '포도 주스를 따랐어요.'],
      ['값을 치름', '값을 치렀어요.'],
      ['악보를 고름', '악보를 골랐어요.'],
      ['주방에 들름', '주방에 들렀어요.'],
      ['은쟁반을 닦음', '은쟁반을 닦았어요.'],
      ['간식을 먹음', '간식을 먹었어요.'],
      ['종이배를 만듦', '종이배를 만들었어요.'],
      ['앞치마를 빪', '앞치마를 빨았어요.'],
      ['촛불을 켬', '촛불을 켰어요.'],
      ['편지를 씀', '편지를 썼어요.'],
      ['창밖을 봄', '창밖을 봤어요.'],
      ['문을 잠금', '문을 잠갔어요.'],
      ['손님을 기다림', '손님을 기다렸어요.'],
      ['짐을 챙김', '짐을 챙겼어요.'],
      ['피아노를 연습함', '피아노를 연습했어요.'],
      ['시계를 맞춤', '시계를 맞췄어요.'],
      ['혼자 쉬었어요', '혼자 쉬었어요.'],
    ];
    for (const [note, speech] of rows) expect(spoken(note)).toBe(speech);
  });

  it('사건 글에 쓰는 모든 행동 문장이 "~어요."로 끝난다', () => {
    // '~어요.' 앞 글자의 받침은 언제나 ㅆ이다.
    for (const act of [...METHODS, ...NOISES].map((x) => x.act)) {
      const said = spoken(act);
      expect(said.endsWith('어요.')).toBe(true);
      expect((said.charCodeAt(said.length - 4) - 0xac00) % 28).toBe(20);
    }
  });

  it('받침에 맞춰 조사를 고른다', () => {
    expect(w('대도', '은/는')).toBe('대도는');
    expect(w('공범', '은/는')).toBe('공범은');
    expect(w('운반책', '이었/였')).toBe('운반책이었');
    expect(w('망잡이', '이었/였')).toBe('망잡이였');
    expect(josa('시민', '이에요/예요')).toBe('이에요');
    expect(josa('변호사', '이에요/예요')).toBe('예요');
    expect(w('연회장', '으로/로')).toBe('연회장으로');
    expect(w('서재', '으로/로')).toBe('서재로');
    expect(w('귀빈실', '으로/로')).toBe('귀빈실로');
  });
});
