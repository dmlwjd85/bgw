import { describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { CARDS } from './cards';
import { rankOf, rumorSeat, taxLimit } from './daehaengsu';
import { act, bannedFor, createGame, tokenCount, type JourneySetup } from './engine';
import { stageOf, STAGES, starsOf, taskDone } from './journey';
import { orderFrom, orderGoods, orderIds, orderReady } from './orders';
import type { BotLevel, Color, GameState, StageId } from './types';

const seats = (levels: BotLevel[]) => levels.map((level, i) => ({ id: `b${i}`, name: `b${i}`, bot: true, level }));
const fresh = (n = 2, seed = 7) => {
  const g = createGame(seats(Array(n).fill(1)), seed, undefined, 0, 'daehaengsu');
  g.event = null;
  g.rumor = null;
  return g;
};
const total = (g: GameState) => g.players.reduce((a, p) => a + tokenCount(p), 0) + g.bank.reduce((a, b) => a + b, 0);
const pts = (g: GameState, i: number) => g.players[i].extra ?? 0;

describe('납품 의뢰', () => {
  it('의뢰서는 15가지, 모두 같은 것 2 + 다른 것 1', () => {
    const ids = orderIds();
    expect(ids.length).toBe(15);
    for (const id of ids) expect([...orderGoods(id)].sort()).toEqual([0, 0, 0, 1, 2]);
    for (const id of ids) expect(orderFrom(id)).toBeTruthy();
  });
  it('물산 3개를 내면 명성 1·엽전 1, 의뢰서는 새로 채워진다', () => {
    const g = fresh();
    expect(g.orders?.length).toBe(3);
    const id = g.orders![1];
    const need = orderGoods(id);
    expect(act(g, 0, { type: 'order', id }).ok).toBe(false); // 물산이 없다
    g.players[0].tokens = [...need, 0];
    need.forEach((n, c) => (g.bank[c] -= n));
    const before = total(g);
    const r = act(g, 0, { type: 'order', id });
    expect(r.ok).toBe(true);
    expect(pts(r.state, 0)).toBe(1);
    expect(r.state.players[0].tokens).toEqual([0, 0, 0, 0, 0, 1]);
    expect(total(r.state)).toBe(before);
    expect(r.state.orders).not.toContain(id);
    expect(r.state.orders?.length).toBe(3);
    expect(r.state.orderDeck?.length).toBe(12);
    expect(r.state.turn).toBe(1);
  });
  it('엽전은 물산을 대신하지 못한다', () => {
    expect(orderReady([1, 1, 0, 0, 0, 5], 'o01')).toBe(false);
    expect(orderReady([2, 1, 0, 0, 0, 0], 'o01')).toBe(true);
  });
});

describe('소문 퍼뜨리기', () => {
  it('명성이 가장 낮은 사람이 고르고, 같으면 먼저 두는 사람이 고른다', () => {
    const g = fresh(3);
    const fame = (p: GameState['players'][number]) => p.extra ?? 0;
    g.players[0].extra = 3;
    expect(rumorSeat(g, fame)).toBe(1);
    g.players[2].extra = 1;
    g.players[1].extra = 2;
    expect(rumorSeat(g, fame)).toBe(2);
  });
  it('고른 소문이 다음 바퀴에 터지고, 안 고른 소문은 맨 뒤로 간다', () => {
    let g = createGame(seats([1, 1, 1]), 5, undefined, 0, 'daehaengsu');
    let k = 0;
    while (g.phase !== 'rumor' && k++ < 400) g = act(g, g.turn, botAction(g)).state;
    expect(g.phase).toBe('rumor');
    const [a, b] = g.rumorPick!;
    expect(act(g, g.turn, { type: 'take', gems: [0] }).ok).toBe(false);
    const r = act(g, g.turn, { type: 'rumor', card: b });
    expect(r.ok).toBe(true);
    expect(r.state.rumor).toBe(b);
    expect(r.state.rumorDeck![0]).toBe(b);
    expect(r.state.rumorDeck!.at(-1)).toBe(a);
    expect(r.state.turn).toBe(r.state.first ?? 0);
    let n = r.state;
    const round = n.round;
    while (n.round === round) n = act(n, n.turn, botAction(n)).state;
    expect(n.event).toBe(b);
  });
});

describe('금난전권', () => {
  it('육의전 가게를 들이면 물산 하나를 막고, 내 차례가 돌아오면 풀린다', () => {
    const g = fresh(3);
    const top = CARDS.find((c) => c.tier === 3)!.id;
    g.market[2][0] = top;
    // 거상: 가게 6곳 + 측근 1명
    g.players[0].cards = CARDS.filter((c) => c.tier === 1).slice(0, 6).map((c) => c.id);
    g.players[0].lines = [g.courts![0].id];
    g.players[0].tokens = [9, 9, 9, 9, 9, 0];
    const bought = act(g, 0, { type: 'buy', card: top });
    expect(bought.ok).toBe(true);
    expect(bought.state.phase).toBe('ban');
    expect(bought.state.turn).toBe(0);
    let s = act(bought.state, 0, { type: 'ban', color: 2 }).state;
    if (s.phase === 'discard') s = act(s, 0, botAction(s)).state;
    expect(s.turn).toBe(1);
    expect(bannedFor(s, 1, 2)).toBe(true);
    expect(bannedFor(s, 0, 2)).toBe(false);
    expect(act(s, 1, { type: 'take', gems: [2, 3] }).ok).toBe(false);
    s.players[1].tokens = [0, 0, 0, 0, 0, 0];
    s.players[2].tokens = [0, 0, 0, 0, 0, 0];
    s = act(s, 1, { type: 'take', gems: [3] }).state;
    s = act(s, 2, { type: 'take', gems: [3] }).state;
    if (s.phase === 'rumor') s = act(s, s.turn, botAction(s)).state;
    expect(s.turn).toBe(0);
    expect(s.ban ?? null).toBeNull();
  });
  it('막지 않고 넘어갈 수도 있다', () => {
    const g = fresh();
    g.phase = 'ban';
    const r = act(g, 0, { type: 'ban', color: null });
    expect(r.ok).toBe(true);
    expect(r.state.ban ?? null).toBeNull();
    expect(r.state.turn).toBe(1);
  });
});

/** 나 + 맞수로 여정 판을 연다 */
function stageGame(id: StageId, seed = 9, gift: Color[] = [], level: BotLevel = 2) {
  const s = stageOf(id);
  const setup: JourneySetup = { stage: id, color: s.color, rival: 1, gift };
  return createGame(
    [{ id: 'me', name: '나', bot: true, level }, ...s.rivals.map((r, i) => ({ id: `r${i}`, name: r.name, bot: true, level: Math.min(r.level, 2) as BotLevel }))],
    seed,
    s.goal,
    0,
    'daehaengsu',
    false,
    setup,
  );
}
const settle = (g: GameState) => (g.phase === 'prov' ? act(g, g.turn, botAction(g)).state : g);

describe('팔도 여정', () => {
  it('맞수는 개성과 유리창에서만 육의전 가게를 거상이 되기 전에 계약한다 (다른 길에서는 맞수만 빨라지므로)', () => {
    const early = (id: StageId) => {
      let n = 0;
      for (let seed = 1; seed <= 6; seed += 1) {
        let g = settle(stageGame(id, seed * 131));
        for (let k = 0; g.phase !== 'over' && k < 3000; k += 1) {
          const seat = g.turn;
          const rank = rankOf(g, g.players[seat]);
          const a = botAction(g);
          const r = act(g, seat, a);
          if (!r.ok) throw new Error(r.error);
          const m = a.type === 'with-discard' ? a.move : a;
          if (seat > 0 && m.type === 'reserve' && m.card && CARDS.find((c) => c.id === m.card)!.tier === 3 && rank < 2) n += 1;
          g = r.state;
        }
      }
      return n;
    };
    for (const id of ['hwanghae', 'pyeongan', 'yeolha'] as StageId[]) expect(early(id)).toBe(0);
    for (const id of ['gyeonggi', 'yurichang'] as StageId[]) expect(early(id)).toBeGreaterThan(0);
  });
  it('다섯 도가 서로 다른 특산물이고, 맞수는 그 도 출신', () => {
    expect(new Set(STAGES.map((s) => s.color)).size).toBe(5);
    for (const s of STAGES) expect(stageGame(s.id).players[1].prov).toBe(s.color);
  });
  it('노잣돈은 판에서 하나씩 받아 쥐고 시작한다 (물산 수는 그대로)', () => {
    const plain = stageGame('hwanghae');
    const g = stageGame('hwanghae', 9, [0, 3]);
    expect(total(g)).toBe(total(plain));
    expect(g.players[0].tokens[0] - plain.players[0].tokens[0]).toBe(1);
    expect(g.players[0].tokens[3] - plain.players[0].tokens[3]).toBe(1);
  });
  it('강원: 짐 한도가 2개 적고 납품 명성이 1점 더', () => {
    const g = settle(stageGame('gangwon'));
    expect(taxLimit(g, g.players[0])).toBe(6);
    const id = g.orders![0];
    g.turn = 0;
    g.phase = 'play';
    g.players[0].tokens = [...orderGoods(id), 0];
    expect(pts(act(g, 0, { type: 'order', id }).state, 0)).toBe(2);
  });
  it('황해: 밀물엔 2개만 남아도 같은 물산 2개, 썰물엔 못 받는다', () => {
    const g = settle(stageGame('hwanghae'));
    g.phase = 'play';
    g.turn = 0;
    g.event = null;
    g.bank[0] = 2;
    g.round = 3;
    expect(act(g, 0, { type: 'take', gems: [0, 0] }).ok).toBe(true);
    g.round = 4;
    g.bank[0] = 5;
    expect(act(g, 0, { type: 'take', gems: [0, 0] }).ok).toBe(false);
  });
  it('평안: 물산은 색마다 1개 적고 엽전은 2개 많다', () => {
    const a = stageGame('hwanghae');
    const b = stageGame('pyeongan');
    const sum = (g: GameState, c: number) => g.bank[c] + g.players.reduce((n, p) => n + p.tokens[c], 0);
    for (let c = 0; c < 5; c += 1) expect(sum(b, c)).toBe(sum(a, c) - 1);
    expect(sum(b, 5)).toBe(sum(a, 5) + 2);
  });
  it('경기: 송대방과 일대일, 송대방은 홍삼 1개·엽전 1개를 쥐고 시작', () => {
    const g = stageGame('gyeonggi');
    const plain = stageGame('jeolla');
    expect(g.players.length).toBe(2);
    expect(g.players[1].tokens[1] - plain.players[1].tokens[1]).toBe(1);
    expect(g.players[1].tokens[5] - plain.players[1].tokens[5]).toBe(1);
    expect(total(g)).toBe(total(plain));
  });
  it('전라: 세 바퀴마다 모두가 청자를 받는다', () => {
    let g = stageGame('jeolla', 21, [], 1);
    let gifts = 0;
    let k = 0;
    while (g.phase !== 'over' && g.round < 7 && k++ < 300) g = act(g, g.turn, botAction(g)).state;
    gifts = g.log.filter((e) => e.kind === 'stage').length;
    expect(gifts).toBeGreaterThanOrEqual(1);
  });
  it('도마다 AI끼리 끝까지 (물산 보존 · 규칙 위반 없음 · 별은 이긴 판에만)', () => {
    for (const s of STAGES)
      for (let seed = 1; seed <= 6; seed += 1) {
        let g = stageGame(s.id, seed * 101 + 3);
        const n = total(g);
        let k = 0;
        while (g.phase !== 'over' && k++ < 4000) {
          const a = botAction(g);
          const r = act(g, g.turn, a);
          if (!r.ok) throw new Error(`${s.id} ${JSON.stringify(a)} → ${r.error}`);
          g = r.state;
          expect(total(g)).toBe(n);
        }
        expect(g.phase).toBe('over');
        const st = starsOf(g);
        if (!g.winners.includes(0)) expect(st.count).toBe(0);
        else expect(st.count).toBe(1 + Number(taskDone(g).have >= taskDone(g).need) + Number(g.round <= s.fast));
      }
  });
});
