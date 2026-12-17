import { describe, it, expect } from 'vitest';
import type { Move, Position } from './engine';
import { jApply, jLegal, pass, startJanggi } from './janggi';
import { puzzle } from './lessons';
import { index } from './table';
import { battleCries, trophies } from './janggi-stage';

function step(p: Position, from: string, to: string) {
  return jLegal(p).find((m) => m.from === index(true, from) && m.to === index(true, to))!;
}
describe('장기의 양쪽 보관칸과 구호', () => {
  it('잡은 쪽에 말이 차례대로 쌓이고 복기와 무르기에서는 해당 시점까지만 보인다', () => {
    let p = startJanggi();
    const log: Move[] = [];
    for (const [from, to] of [
      ['a4', 'a5'],
      ['a7', 'a6'],
      ['a5', 'a6'],
      ['a10', 'a6'],
      ['a1', 'a6'],
    ]) {
      const m = step(p, from, to);
      log.push(m);
      const next = jApply(p, m);
      expect(battleCries(p, next)).toEqual([]);
      p = next;
    }
    log.push(pass(p));
    expect(trophies(log, 6)).toEqual({ w: ['p', 'r'], b: ['P'] });
    expect(trophies(log, 4)).toEqual({ w: ['p'], b: ['P'] });
    expect(trophies(log, 3)).toEqual({ w: ['p'], b: [] });
    expect(trophies(log, 2)).toEqual({ w: [], b: [] });
  });
  it('장군을 건 수와 피한 수에 각각 한 번씩만 외친다', () => {
    const start = puzzle(true, 'Ke2 kf9 Nd5 rc8');
    const check = jApply(start, step(start, 'd5', 'e7'));
    const escape = jApply(check, step(check, 'f9', 'f10'));
    expect(battleCries(start, check)).toEqual(['check']);
    expect(battleCries(check, escape)).toEqual(['escape']);
    expect(battleCries(escape, jApply(escape, step(escape, 'e7', 'c8')))).toEqual([]);
  });
  it('상대의 차를 잡아 장군을 풀면서 되받아치면 멍군 다음에 장군이다', () => {
    const start = puzzle(true, 'Kf2 ke9 re2 Ra2');
    expect(battleCries(start, jApply(start, step(start, 'a2', 'e2')))).toEqual(['escape', 'check']);
  });
  it('빅장을 풀거나 한 수 쉬는 경우에는 외치지 않는다', () => {
    const start = puzzle(true, 'Ke2 ke9');
    const next = jApply(start, step(start, 'e2', 'f2'));
    expect(battleCries(start, next)).toEqual([]);
    expect(battleCries(next, jApply(next, pass(next)))).toEqual([]);
  });
});
