import { describe, expect, it } from 'vitest';
import { parseSq } from './engine';
import { layoutFor } from './layout';
import { CLOCK_MODES, Match, modeById, resultText } from './match';

const mv = (m: Match, uci: string, now: number) =>
  m.move(parseSq(uci.slice(0, 2)), parseSq(uci.slice(2, 4)), uci[4] as never, now);
const mode = (id: string) => modeById(id);

describe('대국 시계', () => {
  it('백이 첫 수를 두기 전에는 흐르지 않는다', () => {
    const m = new Match(mode('10m'));
    m.tick(0);
    m.tick(30_000);
    expect(m.remaining).toEqual({ w: 600_000, b: 600_000 });
  });
  it('첫 수 뒤부터 차례인 쪽만 줄고, 증가 시간이 더해진다', () => {
    const m = new Match(mode('5m3s'));
    m.tick(0);
    mv(m, 'e2e4', 1000); // 백 +3초
    expect(m.remaining.w).toBe(303_000);
    mv(m, 'e7e5', 11_000); // 흑이 10초 쓰고 +3초
    expect(m.remaining.b).toBe(300_000 - 10_000 + 3_000);
    m.tick(16_000); // 백이 5초
    expect(m.remaining.w).toBe(298_000);
  });
  it('시간이 다하면 상대가 이긴다', () => {
    const m = new Match(mode('3m2s'));
    mv(m, 'e2e4', 0);
    m.tick(181_000);
    expect(m.result).toEqual({ kind: 'timeout', winner: 'w' });
    expect(m.remaining.b).toBe(0);
    expect(mv(m, 'e7e5', 182_000)).toBeNull();
  });
  it('상대가 이길 말이 없으면 시간 초과도 무승부', () => {
    const m = new Match(mode('10m'));
    // 백 룩이 있으니 흑 시간이 다하면 백 승
    m.game.positions = [parsePosForTest('4k3/8/8/8/8/8/8/R3K3 w - - 0 1')];
    mv(m, 'a1a2', 0);
    m.tick(700_000);
    expect(m.result).toEqual({ kind: 'timeout', winner: 'w' });
    const n = new Match(mode('10m'));
    n.game.positions = [parsePosForTest('4k3/8/8/8/8/8/p7/4K3 w - - 0 1')];
    mv(n, 'e1e2', 0);
    n.tick(700_000); // 흑 시간 초과인데 백은 킹뿐이라 이길 수 없다
    expect(n.result).toEqual({ kind: 'material' });
  });
  it('시계 없음이면 시간이 줄지 않는다', () => {
    const m = new Match(CLOCK_MODES[0]);
    mv(m, 'e2e4', 0);
    m.tick(9_999_999);
    expect(m.result).toBeNull();
  });
  it('화면이 가려진 시간은 세지 않는다', () => {
    const m = new Match(mode('10m'));
    mv(m, 'e2e4', 0);
    m.tick(1000);
    m.pause();
    m.resume(500_000);
    m.tick(501_000);
    expect(m.remaining.b).toBe(600_000 - 2000);
  });
});

describe('기권·제안·무르기', () => {
  it('기권하면 상대 승', () => {
    const m = new Match();
    m.resign('b');
    expect(m.result).toEqual({ kind: 'resign', winner: 'w' });
    expect(resultText(m.result!).title).toBe('백 승리!');
  });
  it('무승부 제안은 상대가 받아야 성립하고, 수를 두면 사라진다', () => {
    const m = new Match();
    expect(m.offerDraw('w')).toBe(true);
    expect(m.offerDraw('b')).toBe(false); // 이미 제안 있음
    m.declineOffer();
    expect(m.offer).toBeNull();
    m.offerDraw('w');
    mv(m, 'e2e4', 0);
    expect(m.offer).toBeNull();
    m.offerDraw('b');
    expect(m.acceptOffer(0)).toBe(true);
    expect(m.result).toEqual({ kind: 'agreed' });
  });
  it('무르기는 수와 시계를 같이 되돌린다', () => {
    const m = new Match(mode('5m3s'));
    mv(m, 'e2e4', 0);
    mv(m, 'e7e5', 10_000);
    expect(m.remaining.b).toBe(293_000);
    expect(m.undo(20_000)).toBe(true);
    expect(m.remaining).toEqual({ w: 303_000, b: 300_000 });
    expect(m.game.moves.length).toBe(1);
    expect(m.undo(21_000)).toBe(true);
    expect(m.remaining).toEqual({ w: 300_000, b: 300_000 });
    expect(m.undo(22_000)).toBe(false);
  });
  it('무르기 제안을 받으면 되돌린다', () => {
    const m = new Match();
    mv(m, 'e2e4', 0);
    expect(m.requestUndo('w')).toBe(true);
    expect(m.acceptOffer(1)).toBe(true);
    expect(m.game.moves.length).toBe(0);
    expect(m.requestUndo('w')).toBe(false);
  });
  it('체크메이트 직후에는 무를 수 있지만, 기권·시간 초과 뒤에는 못 무른다', () => {
    const m = new Match();
    for (const u of ['f2f3', 'e7e5', 'g2g4', 'd8h4']) mv(m, u, 0);
    expect(m.result).toEqual({ kind: 'checkmate', winner: 'b' });
    expect(m.canUndo()).toBe(true);
    m.undo(0);
    expect(m.result).toBeNull();
    m.resign('w');
    expect(m.canUndo()).toBe(false);
  });
});

describe('컴퓨터 대전 무르기', () => {
  const hard = { level: 'king', color: 'b' } as const;

  it('어려움에서 응수까지 한 번에 무르고 시계와 내 차례를 복원한다', () => {
    const m = new Match(mode('5m3s'), hard);
    mv(m, 'e2e4', 0);
    mv(m, 'e7e5', 1000);
    const before = m.serialize();
    mv(m, 'g1f3', 3000);
    mv(m, 'b8c6', 5000);
    expect(m.undo(6000)).toBe(true);
    expect(m.turn).toBe('w');
    expect(m.serialize()).toEqual({ ...before, hardUndoUsed: true });
    expect(m.canUndo()).toBe(false);
    expect(m.undo(7000)).toBe(false);
    expect(m.requestUndo('w')).toBe(false);
    const saved = Match.restore(JSON.parse(JSON.stringify(m.serialize())), 8000, hard)!;
    mv(saved, 'd2d4', 9000);
    expect(saved.undosLeft).toBe(0);
    expect(saved.undo(10000)).toBe(false);
    expect(saved.game.uciList()).toEqual(['e2e4', 'e7e5', 'd2d4']);
  });

  it('컴퓨터가 생각하는 동안 첫 수를 무르면 빈 판을 다시 열어도 기회가 생기지 않는다', () => {
    const m = new Match(undefined, hard);
    expect(m.undo(0)).toBe(false);
    expect(m.undosLeft).toBe(1);
    mv(m, 'e2e4', 1);
    expect(m.undo(2)).toBe(true);
    expect(m.game.moves).toHaveLength(0);
    const restored = Match.restore(m.serialize(), 3, hard)!;
    mv(restored, 'd2d4', 4);
    expect(restored.undo(5)).toBe(false);
    expect(new Match(undefined, hard).undosLeft).toBe(1);
  });

  it('흑으로 두면 컴퓨터의 첫 수에는 기회를 쓰지 않고 내 수부터 무른다', () => {
    const m = new Match(undefined, { level: 'king', color: 'w' });
    mv(m, 'e2e4', 1);
    expect(m.undo(2)).toBe(false);
    expect(m.undosLeft).toBe(1);
    mv(m, 'e7e5', 3);
    mv(m, 'g1f3', 4);
    expect(m.undo(5)).toBe(true);
    expect(m.game.uciList()).toEqual(['e2e4']);
    expect(m.undosLeft).toBe(0);
  });

  it('이전 저장본은 한 번 무를 수 있고 체크메이트가 다시 나와도 추가 기회는 없다', () => {
    const m = new Match();
    for (const u of ['f2f3', 'e7e5', 'g2g4', 'd8h4']) mv(m, u, 0);
    const restored = Match.restore(m.serialize(), 1, hard)!;
    expect(restored.undo(2)).toBe(true);
    expect(restored.result).toBeNull();
    mv(restored, 'g2g4', 3);
    mv(restored, 'd8h4', 4);
    expect(restored.result?.kind).toBe('checkmate');
    expect(restored.undo(5)).toBe(false);
  });

  it.each(['pawn', 'knight'])('%s 단계에서는 계속 무를 수 있다', (level) => {
    const m = new Match(undefined, { level, color: 'b' });
    for (const u of ['e2e4', 'e7e5', 'g1f3', 'b8c6']) mv(m, u, 0);
    expect(m.undo(1)).toBe(true);
    expect(m.undo(2)).toBe(true);
    expect(m.game.moves).toHaveLength(0);
  });
});

describe('저장과 복원', () => {
  it('저장했다가 같은 판·시계로 복원한다', () => {
    const m = new Match(mode('5m3s'));
    for (const [i, u] of ['e2e4', 'e7e5', 'g1f3'].entries()) mv(m, u, i * 5000);
    m.offerDraw('b');
    const json = JSON.parse(JSON.stringify(m.serialize()));
    const r = Match.restore(json, 99_999)!;
    expect(r.game.fen()).toBe(m.game.fen());
    expect(r.remaining).toEqual(m.remaining);
    expect(r.offer).toEqual({ by: 'b', kind: 'draw' });
    expect(r.snaps.length).toBe(3);
    r.tick(100_999); // 복원 시각부터 다시 센다
    expect(r.remaining.b).toBe(m.remaining.b - 1_000);
  });
  it('끝난 판도 그대로 복원된다', () => {
    const m = new Match();
    m.resign('w');
    const r = Match.restore(JSON.parse(JSON.stringify(m.serialize())), 0)!;
    expect(r.result).toEqual({ kind: 'resign', winner: 'b' });
  });
  it('망가진 저장값은 버린다', () => {
    expect(Match.restore(null, 0)).toBeNull();
    expect(Match.restore({ v: 2 }, 0)).toBeNull();
    expect(Match.restore({ v: 1, mode: 'none', moves: ['e2e5'], snaps: [], remaining: { w: 0, b: 0 }, result: null, offer: null }, 0)).toBeNull();
  });
});

describe('앉는 방법', () => {
  it('긴 변: 백 아래·오른쪽 패널, 흑 위·왼쪽 패널(180도)', () => {
    const l = layoutFor('long');
    expect(l.board).toBe(0);
    expect(l.panels.w).toEqual({ side: 'right', rot: 0 });
    expect(l.panels.b).toEqual({ side: 'left', rot: 180 });
  });
  it('짧은 변: 판 90도, 왼쪽 패널은 왼쪽 사람(시계 방향 90), 오른쪽은 270', () => {
    const l = layoutFor('short-wl');
    expect(l.board).toBe(90);
    expect(l.panels.w).toEqual({ side: 'left', rot: 90 });
    expect(l.panels.b).toEqual({ side: 'right', rot: 270 });
    const r = layoutFor('short-wr');
    expect(r.board).toBe(270);
    expect(r.panels.w).toEqual({ side: 'right', rot: 270 });
    expect(r.panels.b).toEqual({ side: 'left', rot: 90 });
  });
});

import { parseFen } from './engine';
function parsePosForTest(fen: string) {
  return parseFen(fen);
}
