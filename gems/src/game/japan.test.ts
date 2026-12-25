import { afterEach, describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { card, CARDS } from './cards';
import { boardAt, canLine, courtPayment, dhsNeed, JAPAN_COURTS, payText, specialOf, wayName, whenText } from './daehaengsu';
import { act, createGame, points, tokenCount, type JourneySetup } from './engine';
import { JAPAN_STAGES, stageOf, taskDone, windRound } from './journey';
import { orderIds } from './orders';
import { MASTER, masterHave, pathHave } from './paths';
import { GOLD, type BotLevel, type Color, type GameState, type StageId } from './types';
import { setWorld, W, WORLDS } from './world';

afterEach(() => void setWorld('joseon'));

function stage(id: StageId, seed = 9): GameState {
  const s = stageOf(id);
  const setup: JourneySetup = { stage: id, color: s.color, rival: 1, gift: [] };
  const seats = [{ id: 'me', name: '나', bot: true, level: 2 as BotLevel }, ...s.rivals.map((r, i) => ({ id: `r${i}`, name: r.name, bot: true, level: 2 as BotLevel }))];
  const g = createGame(seats, seed, s.goal, 0, 'daehaengsu', false, setup);
  g.event = null;
  g.rumor = null;
  g.rumorPick = null;
  g.rumorDeck = [];
  g.eventRounds = [];
  g.phase = 'play';
  g.turn = 0;
  return g;
}
const total = (g: GameState) => g.players.reduce((a, p) => a + tokenCount(p), 0) + g.bank.reduce((a, b) => a + b, 0);
const T = (tier: number, c: number, k = 0) => CARDS.filter((x) => x.tier === tier && x.color === c)[k].id;

describe('일본편: 규칙은 그대로, 설정만 일본', () => {
  it('이름표가 빠짐없이 짝을 이룬다', () => {
    const { joseon, japan } = WORLDS;
    for (const key of ['orders', 'items', 'specials', 'rumors', 'immuneWhy', 'startLore', 'rankLore'] as const) {
      expect(Object.keys(japan[key]).sort()).toEqual(Object.keys(joseon[key]).sort());
    }
    expect(Object.keys(japan.courts).sort()).toEqual(JAPAN_COURTS.map((c) => c.id).sort());
    expect(new Set(JAPAN_COURTS.map((c) => c.portrait)).size).toBe(12);
    for (const id of orderIds()) expect(japan.orders[id]).toBeTruthy();
    expect(new Set(japan.provinces.map((p) => p.color)).size).toBe(5);
    expect(new Set(JAPAN_STAGES.map((s) => s.color)).size).toBe(5);
    for (const s of JAPAN_STAGES) {
      expect(s.history).toBeTruthy();
      expect(stage(s.id).world).toBe('japan');
    }
  });
  it('조선과 중국의 관직·물산 이름, 전쟁 이야기가 섞이지 않는다', () => {
    const text = JSON.stringify(WORLDS.japan) + JSON.stringify(JAPAN_STAGES);
    for (const w of ['육의전', '보부상', '객주', '관아', '엽전', '측근', '임금', '한양', '청자', '홍삼', '유기', '판서', '상궁', '귀인', '상서', '노포', '왜란', '전쟁', '칼']) expect(text).not.toContain(w);
  });
});

describe('명사 줄대기', () => {
  it('방식이 열 가지 넘고, 때도 여러 가지', () => {
    setWorld('japan');
    expect(new Set(JAPAN_COURTS.map((c) => wayName(c.id))).size).toBeGreaterThanOrEqual(10);
    expect(new Set(JAPAN_COURTS.filter((c) => c.when).map((c) => whenText(c.id).tag)).size).toBeGreaterThanOrEqual(7);
  });
  it('다도 명인은 짐이 가벼운 사람만, 해녀 대장은 한 가지 물산만', () => {
    setWorld('japan');
    const g = stage('tomo');
    const me = g.players[0];
    me.cards = [T(1, 0), T(1, 1), T(1, 2)];
    me.tokens = [1, 1, 0, 3, 0, 0];
    g.courts = [{ id: 'dado', slots: [] }, { id: 'haenyeo', slots: [] }];
    expect(canLine(g, 0, 'dado')).toContain('지닌 물산 4개 이하');
    me.tokens = [1, 0, 0, 3, 0, 0];
    expect(canLine(g, 0, 'dado')).toBeNull();
    expect(canLine(g, 0, 'haenyeo')).toBeNull();
    expect(courtPayment(me, 'haenyeo')).toEqual([0, 0, 0, 3, 0, 0]);
    expect(payText(JAPAN_COURTS.find((c) => c.id === 'haenyeo')!.pay, (c) => W().goods[c].name)).toBe('같은 물산 3개');
    g.round = 15;
    expect(canLine(g, 0, 'haenyeo')).toContain('14바퀴까지');
  });
});

describe('다섯 고장의 규칙', () => {
  it('쓰시마: 순풍 바퀴엔 한 사람이 이어서 두 번 둔다', () => {
    let g = stage('tsushima');
    expect(windRound(3)).toBe(true);
    const step = (n: number) => {
      const r = act(g, g.turn, { type: 'take', gems: ([0, 1, 2, 3, 4] as Color[]).filter((c) => g.bank[c] > 0).slice(0, 1) });
      expect(r.error).toBeUndefined();
      g = r.state;
      expect(g.turn).toBe(n);
    };
    step(1); // 1바퀴
    step(0);
    g.round = 3;
    step(0); // 순풍: 나 한 번 더
    step(1);
    step(1); // 하루도 두 번
    step(0);
    expect(g.round).toBe(4);
    step(1);
  });
  it('쓰시마: 명성이 충분히 벌어지면 그 자리에서 이긴다', () => {
    const g = stage('tsushima');
    g.players[1].extra = 2;
    g.players[0].extra = 2 + g.path!.need;
    const r = act(g, 0, { type: 'take', gems: [0] });
    expect(r.state.phase).toBe('over');
    expect(r.state.winners).toEqual([0]);
  });
  it('도모노우라: 서로 다른 물산 3개를 나누면 명성 1점, 첫 물산은 옆 사람에게', () => {
    const g = stage('tomo');
    g.players[0].tokens = [1, 1, 2, 0, 0, 0];
    for (const c of [0, 1]) g.bank[c] -= 1;
    g.bank[2] -= 2;
    const n = total(g);
    expect(act(g, 0, { type: 'share', gems: [2, 2, 0] }).ok).toBe(false);
    expect(act(g, 0, { type: 'share', gems: [0, 1, 3] }).ok).toBe(false);
    const r = act(g, 0, { type: 'share', gems: [2, 0, 1] });
    expect(r.ok).toBe(true);
    expect(r.state.players[0].tokens).toEqual([0, 0, 1, 0, 0, 0]);
    expect(r.state.players[1].tokens[2]).toBe(1);
    expect(points(r.state.players[0])).toBe(1);
    expect(pathHave(r.state, r.state.path!)).toBe(1);
    expect(total(r.state)).toBe(n);
    expect(act(stage('osaka'), 0, { type: 'share', gems: [0, 1, 2] }).ok).toBe(false);
  });
  it('오사카: 오른 물산은 1개만 팔아도 동전, 내린 물산은 못 판다', () => {
    const g = stage('osaka');
    const { up, down } = boardAt(g, g.round)!;
    expect(up).not.toBe(down);
    const mid = ([0, 1, 2, 3, 4] as Color[]).find((c) => c !== up && c !== down)!;
    g.players[0].tokens = [2, 2, 2, 2, 2, 0];
    const a = act(g, 0, { type: 'sell', gems: [up] });
    expect(a.ok).toBe(true);
    expect(a.state.players[0].tokens[GOLD]).toBe(1);
    expect(taskDone(a.state).have).toBe(1);
    expect(act(g, 0, { type: 'sell', gems: [up, up] }).state.players[0].tokens[GOLD]).toBe(2);
    expect(act(g, 0, { type: 'sell', gems: [mid] }).ok).toBe(false);
    expect(act(g, 0, { type: 'sell', gems: [mid, down] }).error).toContain('내렸어요');
    const seen = new Set(Array.from({ length: 30 }, (_, r) => boardAt(g, r + 1)!.up));
    expect(seen.size).toBe(5);
  });
  it('오사카: 현판 달린 가게를 센다', () => {
    const g = stage('osaka');
    const signed = CARDS.filter((c) => specialOf(c.id)).map((c) => c.id);
    g.players[0].cards = [...signed.slice(0, 3), CARDS.find((c) => !specialOf(c.id))!.id];
    expect(pathHave(g, g.path!)).toBe(3);
    expect(signed.length).toBeGreaterThanOrEqual(20);
  });
  it('교토: 색마다 첫 가게는 1개 더, 둘째부터는 1개 덜', () => {
    const g = stage('kyoto');
    const me = g.players[0];
    delete me.prov;
    const id = T(1, 2, 3);
    const full = card(id).cost.reduce((a, b) => a + b, 0);
    const sum = () => dhsNeed(g, me, id, null).reduce((a, b) => a + b, 0);
    expect(sum()).toBe(full + 1);
    me.cards = [T(1, 2, 0)];
    const own = card(id).cost[2] > 0 ? 1 : 0;
    expect(sum()).toBe(full - 1 - own);
  });
  it('교토: 아무것도 내지 않고 들인 가게만 센다', () => {
    const g = stage('kyoto');
    const me = g.players[0];
    const id = g.market[0][0]!;
    me.cards = CARDS.filter((c) => c.tier === 1 && c.id !== id).slice(0, 34).map((c) => c.id);
    const r = act(g, 0, { type: 'buy', card: id });
    expect(r.ok).toBe(true);
    expect(pathHave(r.state, r.state.path!)).toBe(1);
  });
  it('에도: 가게가 하나 팔리면 맨 왼쪽 가게도 새 가게로 바뀐다', () => {
    const g = stage('edo');
    g.players[0].tokens = [9, 9, 9, 9, 9, 0];
    const [left, mid, x, y] = g.market[0];
    const deck = g.decks[0].length;
    const r = act(g, 0, { type: 'buy', card: x! });
    expect(r.ok).toBe(true);
    expect(r.state.market[0]).not.toContain(left);
    expect(r.state.market[0]).toContain(mid);
    expect(r.state.market[0]).toContain(y);
    expect(r.state.decks[0]).toContain(left);
    expect(r.state.decks[0].length).toBe(deck - 1);
  });
  it('에도: 열네 길을 다시 밟고, 한 번 밟은 길은 남는다', () => {
    const g = stage('edo');
    expect(MASTER).toHaveLength(14);
    expect(new Set(MASTER.map((m) => m.id)).size).toBe(14);
    const me = g.players[0];
    me.orders = 2;
    me.extra = 6;
    me.shares = 1;
    expect(masterHave(g, 'share')).toBe(1);
    const r = act(g, 0, { type: 'take', gems: [0] });
    expect(new Set(r.state.mastered)).toEqual(new Set(['orders', 'swift', 'lead']));
    const later = structuredClone(r.state);
    later.players[1].extra = 20;
    later.round = 30;
    expect(masterHave(later, 'lead')).toBe(4);
    expect(pathHave(later, later.path!)).toBe(3);
    expect(taskDone(later)).toEqual({ have: 1, need: 1 });
  });
});

describe('컴퓨터끼리 끝까지', () => {
  it.each(JAPAN_STAGES.map((s) => s.id))('%s: 판이 멈추지 않고 물산 수도 그대로', (id) => {
    for (const seed of [3, 8]) {
      let g = stage(id, seed);
      const n = total(g);
      for (let k = 0; g.phase !== 'over' && k < 900; k += 1) {
        const r = act(g, g.turn, botAction(g));
        expect(r.error).toBeUndefined();
        g = r.state;
      }
      expect(g.phase).toBe('over');
      expect(total(g)).toBe(n);
    }
  });
});
