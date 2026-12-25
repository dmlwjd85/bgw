import { describe, expect, it } from 'vitest';
import { hear, HEARD_KEEP, leastHeard, lineMark, lineShape } from './line-memory';

describe('전에 들은 말 기억', () => {
  it('이름과 말버릇만 다른 말은 같은 말로 친다', () => {
    const names = ['노아', '루이', '하늘'];
    expect(lineShape('흠. 제 표는 노아 님이에요. 논리상 그래요.', names)).toBe('제 표는 ○ 님이에요.');
    expect(lineMark('제 표는 노아 님이에요.', names)).toBe(lineMark('흠. 제 표는 루이 님이에요.', names));
    expect(lineMark('제 표는 노아 님이에요.', names)).not.toBe(lineMark('노아 님을 찍었어요.', names));
  });
  it('안 들은 말을 먼저 고르고, 다 들었으면 가장 오래된 말로 돌아간다', () => {
    const lines = ['가', '나', '다', '라', '마'];
    let heard = ['가', '나', '다'].reduce<string[]>((all, text) => hear(all, lineMark(text, [])), []);
    expect(leastHeard(lines, heard, [])).toEqual(['라', '마']);
    heard = ['라', '마', '가'].reduce((all, text) => hear(all, lineMark(text, [])), heard);
    expect(leastHeard(lines, heard, [])).toEqual(['나', '다', '라']);
    expect(leastHeard(lines, undefined, [])).toEqual(lines);
  });
  it('기억은 정해진 만큼만 남긴다', () => {
    let heard: string[] = [];
    for (let i = 0; i < HEARD_KEEP + 50; i++) heard = hear(heard, `m${i}`);
    expect(heard).toHaveLength(HEARD_KEEP);
    expect(heard.at(-1)).toBe(`m${HEARD_KEEP + 49}`);
  });
});
