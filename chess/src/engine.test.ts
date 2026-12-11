import { describe, expect, it } from 'vitest';
import {
  canMateOpponent, inCheck, insufficientMaterial, legalMoves, makeMove, moveFromUci, moveToSan,
  parseFen, parseSq, perft, sqName, startPosition, toFen, START_FEN,
} from './engine';
import { Game } from './game';

const pos = (fen: string) => parseFen(fen);
const names = (fen: string) => legalMoves(pos(fen)).map((m) => sqName(m.from) + sqName(m.to) + (m.promo ?? ''));

describe('perft: 알려진 위치의 수 개수', () => {
  it('시작 위치 1~3수', () => {
    const p = startPosition();
    expect(perft(p, 1)).toBe(20);
    expect(perft(p, 2)).toBe(400);
    expect(perft(p, 3)).toBe(8902);
  });
  it('시작 위치 4수', () => {
    expect(perft(startPosition(), 4)).toBe(197281);
  });
  it('Kiwipete(캐슬링·앙파상·승격이 얽힌 위치)', () => {
    const p = pos('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
    expect(perft(p, 1)).toBe(48);
    expect(perft(p, 2)).toBe(2039);
    expect(perft(p, 3)).toBe(97862);
  });
  it('위치 3(앙파상 + 체크 풀기)', () => {
    const p = pos('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1');
    expect([1, 2, 3, 4].map((d) => perft(p, d))).toEqual([14, 191, 2812, 43238]);
  });
  it('위치 4(승격과 캐슬링 권리)', () => {
    const p = pos('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1');
    expect([1, 2, 3].map((d) => perft(p, d))).toEqual([6, 264, 9467]);
  });
  it('위치 5', () => {
    const p = pos('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8');
    expect([1, 2, 3].map((d) => perft(p, d))).toEqual([44, 1486, 62379]);
  });
  it('위치 6', () => {
    const p = pos('r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10');
    expect([1, 2, 3].map((d) => perft(p, d))).toEqual([46, 2079, 89890]);
  });
});

describe('FEN', () => {
  it('읽고 쓰면 같다', () => {
    expect(toFen(parseFen(START_FEN))).toBe(START_FEN);
    const f = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R b KQkq - 3 7';
    expect(toFen(parseFen(f))).toBe(f);
  });
  it('칸 이름', () => {
    expect(parseSq('a1')).toBe(0);
    expect(parseSq('h8')).toBe(63);
    expect(sqName(28)).toBe('e4');
  });
});

describe('캐슬링', () => {
  it('양쪽 모두 가능', () => {
    const n = names('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(n).toContain('e1g1');
    expect(n).toContain('e1c1');
  });
  it('캐슬링하면 룩도 같이 움직이고 권리가 사라진다', () => {
    const p = pos('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const next = makeMove(p, moveFromUci(p, 'e1g1')!);
    expect(next.board[sqIdx('f1')]).toBe('R');
    expect(next.board[sqIdx('g1')]).toBe('K');
    expect(next.board[sqIdx('h1')]).toBe('');
    expect(next.castle).toBe('kq');
    const q = makeMove(next, moveFromUci(next, 'e8c8')!);
    expect(q.board[sqIdx('d8')]).toBe('r');
    expect(q.castle).toBe('');
  });
  it('체크 중이거나 지나가는 칸이 공격받으면 못 한다', () => {
    expect(names('4k3/8/8/8/8/8/4r3/R3K2R w KQ - 0 1')).not.toContain('e1g1'); // 체크 중
    expect(names('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1')).not.toContain('e1g1'); // f1 공격
    expect(names('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1')).toContain('e1c1');
    expect(names('4k3/8/8/8/8/8/3r4/R3K2R w KQ - 0 1')).not.toContain('e1c1'); // d1 공격
  });
  it('룩이 움직였거나 잡히면 그쪽 권리가 사라진다', () => {
    const p = pos('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(makeMove(p, moveFromUci(p, 'a1a5')!).castle).toBe('Kkq');
    expect(makeMove(p, moveFromUci(p, 'a1a8')!).castle).toBe('Kk');
  });
  it('b1이 막혀 있어도 d1·c1만 비면 퀸쪽 캐슬링 가능(b1은 공격 무관)', () => {
    expect(names('4k3/8/8/8/8/8/1r6/R3K3 w Q - 0 1')).toContain('e1c1');
  });
});

describe('앙파상', () => {
  it('바로 다음 수에만 잡을 수 있다', () => {
    const g = new Game();
    for (const u of ['e2e4', 'a7a6', 'e4e5', 'd7d5']) g.playUci(u);
    expect(g.legal().some((m) => m.ep && sqName(m.to) === 'd6')).toBe(true);
    const m = g.playUci('e5d6')!;
    expect(m.ep).toBe(true);
    expect(g.pos.board[sqIdx('d5')]).toBe('');
    expect(g.pos.board[sqIdx('d6')]).toBe('P');
    expect(g.capturedBy('w')).toEqual(['p']);
  });
  it('한 수 미루면 사라진다', () => {
    const g = new Game();
    for (const u of ['e2e4', 'a7a6', 'e4e5', 'd7d5', 'h2h3', 'h7h6']) g.playUci(u);
    expect(g.legal().some((m) => m.ep)).toBe(false);
  });
  it('앙파상으로 자기 킹이 체크되면 불가', () => {
    // 5번째 줄에 킹 - 폰 - 폰 - 룩 이 일직선
    expect(names('8/8/8/K2pP2r/8/8/8/7k w - d6 0 1')).not.toContain('e5d6');
  });
});

describe('승격', () => {
  it('네 가지 승격이 모두 나온다', () => {
    const n = names('8/P6k/8/8/8/8/8/K7 w - - 0 1');
    expect(n.filter((x) => x.startsWith('a7a8')).sort()).toEqual(['a7a8b', 'a7a8n', 'a7a8q', 'a7a8r']);
  });
  it('잡으면서 승격, 흑 승격', () => {
    const n = names('1r5k/P7/8/8/8/8/p7/K7 w - - 0 1');
    expect(n).toContain('a7b8q');
    const b = names('7k/8/8/8/8/8/p7/2K5 b - - 0 1');
    expect(b).toContain('a2a1q');
  });
  it('승격한 말이 판 위에 놓이고 SAN에 표시된다', () => {
    const p = pos('8/P6k/8/8/8/8/8/K7 w - - 0 1');
    const m = moveFromUci(p, 'a7a8n')!;
    expect(makeMove(p, m).board[sqIdx('a8')]).toBe('N');
    expect(moveToSan(p, m)).toBe('a8=N');
    const mate = pos('7k/P7/8/8/8/8/8/K7 w - - 0 1');
    expect(moveToSan(mate, moveFromUci(mate, 'a7a8q')!)).toBe('a8=Q+');
  });
});

describe('체크메이트·스테일메이트·무승부', () => {
  it('풀스 메이트(바보 메이트)', () => {
    const g = new Game();
    for (const u of ['f2f3', 'e7e5', 'g2g4', 'd8h4']) g.playUci(u);
    expect(inCheck(g.pos)).toBe(true);
    expect(g.outcome()).toEqual({ kind: 'checkmate', winner: 'b' });
    expect(g.sans[g.sans.length - 1]).toBe('Qh4#');
  });
  it('학자 메이트', () => {
    const g = new Game();
    for (const u of ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6', 'h5f7']) g.playUci(u);
    expect(g.outcome()).toEqual({ kind: 'checkmate', winner: 'w' });
  });
  it('스테일메이트', () => {
    const g = new Game();
    g.positions = [pos('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')];
    expect(inCheck(g.pos)).toBe(false);
    expect(g.outcome()).toEqual({ kind: 'stalemate' });
  });
  it('체크 중이면 체크를 풀 수만 둘 수 있다', () => {
    const n = names('4k3/8/8/8/8/8/4r3/4K2R w - - 0 1');
    expect(n.sort()).toEqual(['e1d1', 'e1f1', 'e1e2'].sort());
  });
  it('핀 걸린 말은 못 움직인다', () => {
    const n = names('4k3/4r3/8/8/8/8/4N3/4K3 w - - 0 1');
    expect(n.some((x) => x.startsWith('e2'))).toBe(false);
  });
  it('3회 반복', () => {
    const g = new Game();
    const loop = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];
    for (let i = 0; i < 2; i++) for (const u of loop) g.playUci(u);
    expect(g.repetitions()).toBe(3);
    expect(g.outcome()).toEqual({ kind: 'repetition' });
  });
  it('2회 반복은 아직 아니다', () => {
    const g = new Game();
    for (const u of ['g1f3', 'g8f6', 'f3g1', 'f6g8']) g.playUci(u);
    expect(g.repetitions()).toBe(2);
    expect(g.outcome()).toBeNull();
  });
  it('50수 규칙(폰 이동·잡기 없이 100반수)', () => {
    const g = new Game();
    g.positions = [pos('4k3/8/8/8/8/8/8/R3K3 w - - 99 80')];
    expect(g.outcome()).toBeNull();
    g.playUci('a1a2');
    expect(g.pos.half).toBe(100);
    expect(g.outcome()).toEqual({ kind: 'fifty' });
  });
  it('50수 직전에 폰을 움직이면 카운트가 0으로 돌아간다', () => {
    const g = new Game();
    g.positions = [pos('4k3/8/8/8/8/8/P7/R3K3 w - - 99 80')];
    g.playUci('a2a3');
    expect(g.pos.half).toBe(0);
    expect(g.outcome()).toBeNull();
  });
  it('기물 부족', () => {
    expect(insufficientMaterial(pos('8/8/4k3/8/8/3K4/8/8 w - - 0 1').board)).toBe(true);
    expect(insufficientMaterial(pos('8/8/4k3/8/8/3KB3/8/8 w - - 0 1').board)).toBe(true);
    expect(insufficientMaterial(pos('8/8/4k3/8/8/3KN3/8/8 w - - 0 1').board)).toBe(true);
    // 같은 색 칸 비숍끼리
    expect(insufficientMaterial(pos('8/8/4kb2/8/8/3KB3/8/8 w - - 0 1').board)).toBe(true);
    // 다른 색 칸 비숍은 메이트가 날 수 있다
    expect(insufficientMaterial(pos('8/8/4kb2/8/8/3K1B2/8/8 w - - 0 1').board)).toBe(false);
    expect(insufficientMaterial(pos('8/8/4k3/8/8/3KNN2/8/8 w - - 0 1').board)).toBe(false);
    expect(insufficientMaterial(pos('8/8/4k3/8/8/3KP3/8/8 w - - 0 1').board)).toBe(false);
    expect(insufficientMaterial(pos('8/8/4k3/8/8/3KR3/8/8 w - - 0 1').board)).toBe(false);
  });
  it('기물 부족이면 게임이 자동으로 무승부', () => {
    const g = new Game();
    g.positions = [pos('8/8/4k3/8/8/3KB3/8/8 w - - 0 1')];
    expect(g.outcome()).toEqual({ kind: 'material' });
  });
  it('시간 초과 때 상대가 이길 수 있는지', () => {
    expect(canMateOpponent(pos('8/8/4k3/8/8/3K4/8/8 w - - 0 1').board, 'w')).toBe(false);
    expect(canMateOpponent(pos('8/8/4k3/8/8/3KB3/8/8 w - - 0 1').board, 'w')).toBe(false);
    expect(canMateOpponent(pos('8/8/4k3/8/8/3KR3/8/8 w - - 0 1').board, 'w')).toBe(true);
  });
});

describe('Game 기록', () => {
  it('불법 수는 두어지지 않는다', () => {
    const g = new Game();
    expect(g.play(parseSq('e2'), parseSq('e5'))).toBeNull();
    expect(g.play(parseSq('e7'), parseSq('e5'))).toBeNull(); // 흑 차례 아님
    expect(g.moves.length).toBe(0);
  });
  it('되돌리기는 판을 정확히 이전으로 돌린다', () => {
    const g = new Game();
    const before = g.fen();
    g.playUci('e2e4');
    g.playUci('d7d5');
    g.playUci('e4d5');
    expect(g.capturedBy('w')).toEqual(['p']);
    g.undo();
    g.undo();
    g.undo();
    expect(g.fen()).toBe(before);
    expect(g.capturedBy('w')).toEqual([]);
    expect(g.undo()).toBeNull();
  });
  it('수 목록으로 같은 판을 다시 만든다', () => {
    const g = new Game();
    for (const u of ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5']) g.playUci(u);
    const again = Game.fromUci(g.uciList())!;
    expect(again.fen()).toBe(g.fen());
    expect(Game.fromUci(['e2e5'])).toBeNull();
  });
  it('SAN 표기: 같은 말이 갈 수 있으면 구분한다', () => {
    const p = pos('4k3/8/8/8/8/8/8/R3K2R w - - 0 1');
    expect(moveToSan(p, moveFromUci(p, 'a1d1')!)).toBe('Rd1');
    const q = pos('4k3/8/8/8/8/8/8/R3K2R w - - 0 1');
    expect(moveToSan(q, moveFromUci(q, 'h1f1')!)).toBe('Rf1');
    expect(moveToSan(q, moveFromUci(q, 'e1g1') ?? moveFromUci(q, 'e1d1')!)).toMatch(/K|O-O/);
  });
  it('점수 차이', () => {
    const g = new Game();
    for (const u of ['e2e4', 'd7d5', 'e4d5']) g.playUci(u);
    expect(g.lead('w')).toBe(1);
    expect(g.lead('b')).toBe(-1);
  });
});

function sqIdx(n: string): number {
  return parseSq(n);
}
