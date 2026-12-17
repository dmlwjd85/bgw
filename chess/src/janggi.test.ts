import { describe, it, expect } from 'vitest';
import { startJanggi, jCheck, jLegal, jApply, jResult, facing, pass, formations, jIllegal } from './janggi';
import { index, square } from './table';
import { puzzle } from './lessons';
import { jSearch } from './janggi-search';
import { colorOf, type Position } from './engine';
const pos = (s: string) => puzzle(true, s);
const sq = (s: string) => index(true, s);
const targets = (p: Position, q: string) =>
  jLegal(p)
    .filter((m) => m.from === sq(q))
    .map((m) => square(p, m.to));
describe('장기 규칙', () => {
  it('초와 한의 네 차림을 각자 보는 방향에서 배치한다', () => {
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 4; k++) {
        const p = startJanggi(i, k);
        expect(p.board.filter(Boolean)).toHaveLength(32);
        const wing = (a: number[]) => a.map((x) => (p.board[x].toLowerCase() === 'n' ? '마' : '상')).join('');
        expect(wing([1, 2, 6, 7])).toBe(formations[i]);
        expect(wing([88, 87, 83, 82])).toBe(formations[k]);
        expect(jCheck(p)).toBe(false);
        expect(jCheck(p, 'b')).toBe(false);
        expect(targets(p, 'b3')).toHaveLength(0);
        expect(jLegal(p)).toHaveLength(31);
      }
  });
  it('궁과 사는 궁성 선에 묶인다', () => {
    expect(targets(pos('Ke2 kd9'), 'e2')).toHaveLength(8);
    expect(targets(pos('Ke2 kd9 Sd1'), 'd1').sort()).toEqual(['d2', 'e1']);
    expect(targets(pos('Ke2 kd9 Se1'), 'e1').sort()).toEqual(['d1', 'f1']);
  });
  it('마는 한 길목, 상은 두 길목이 열려야 한다', () => {
    for (const [piece, goal, block] of [
      ['N', 'f6', 'e5'],
      ['B', 'g7', 'e5'],
      ['B', 'g7', 'f6'],
    ]) {
      const setup = 'Ke2 kd9 ' + piece + 'e4';
      expect(targets(pos(setup), 'e4')).toContain(goal);
      expect(targets(pos(setup + ' P' + block), 'e4')).not.toContain(goal);
    }
  });
  it('포는 다리 하나가 있어야 하고 양편 포는 넘거나 잡지 못한다', () => {
    for (const [path, valid] of [
      ['', false],
      ['Pb5', true],
      ['pb5', true],
      ['cb5', false],
      ['Cb5', false],
      ['pb5 pb6', false],
    ] as const) {
      const p = pos(('Ke2 kd9 Cb3 pb8 ' + path).trim());
      expect(targets(p, 'b3').includes('b8')).toBe(valid);
    }
    expect(targets(pos('Ke2 kd9 Cb3 pb5 cb8'), 'b3')).not.toContain('b8');
  });
  it('궁성의 빗금은 차와 포, 앞으로 가는 졸도 쓴다', () => {
    expect(targets(pos('Ke2 kf9 Rd8'), 'd8')).toContain('f10');
    expect(targets(pos('Ke2 kf9 Cd8'), 'd8')).not.toContain('f10');
    expect(targets(pos('Ke2 kf9 Cd8 Se9'), 'd8')).toContain('f10');
    expect(targets(pos('Ke2 kd8 Pe9'), 'e9').sort()).toEqual(['d10', 'd9', 'e10', 'f10', 'f9']);
  });
  it('장군 중에는 막거나 피하고, 궁은 잡지 않는다', () => {
    const p = pos('Ke2 kd9 re7 Pd4');
    expect(jCheck(p)).toBe(true);
    expect(targets(p, 'd4')).toEqual(['e4']);
    expect(jIllegal(p, sq('d4'), sq('d5'))).toContain('궁');
    expect(targets(pos('Ke2 kd9 Rd4'), 'd4')).not.toContain('d9');
  });
  it('궁이 마주 보면 빅장을 풀거나 수락한다', () => {
    const p = pos('Ke2 ke9 Ra1');
    expect(facing(p.board)).toBe(true);
    expect(jCheck(p)).toBe(false);
    expect(targets(p, 'e2')).not.toContain('e3');
    const m = pass(p),
      n = jApply(p, m);
    expect(jResult(n, [p, n], [m])).toContain('빅장');
  });
  it('외통과 한 수 쉼, 반복을 구분한다', () => {
    const p = pos('Kd1 kf9 rd4 re4');
    expect(jCheck(p)).toBe(true);
    expect(jResult(p, [p], [])).toContain('외통');
    const s = startJanggi(),
      m = pass(s),
      n = jApply(s, m);
    expect(jResult(s, [s, n, s], [m, pass(n)])).toContain('연달아');
    expect(jResult(s, [s, n, s, n, s], [])).toContain('세 번');
  });
  it('AI가 자기 궁을 지키는 합법적인 수만 둔다', () => {
    let p = startJanggi();
    for (let n = 0; n < 12; n++) {
      const pick = jSearch(p, 1, 250).best;
      expect(jLegal(p)).toContainEqual(pick);
      expect(colorOf(pick.piece)).toBe(p.turn);
      const q = jApply(p, pick);
      expect(jCheck(q, p.turn)).toBe(false);
      p = q;
    }
  });
});
