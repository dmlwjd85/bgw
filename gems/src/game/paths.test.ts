import { describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { CARDS } from './cards';
import { act, createGame, type JourneySetup } from './engine';
import { ACTS, FILMS } from './film';
import { easedNeed } from '../journeyStore';
import { CHINA_STAGES, JAPAN_STAGES, pathText, STAGES, stageOf, starsOf } from './journey';
import { pathDone, pathHave, shopsFull } from './paths';
import { GOLD, type BotLevel, type GameState, type StageId } from './types';

const ALL = [...STAGES, ...CHINA_STAGES, ...JAPAN_STAGES];
function game(id: StageId, bot = false): GameState {
  const s = stageOf(id);
  const setup: JourneySetup = { stage: id, color: s.color, rival: 1, gift: [] };
  const g = createGame([{ id: 'me', name: '나', bot, level: 2 }, ...s.rivals.map((r, i) => ({ id: `r${i}`, name: r.name, bot: true, level: Math.min(2, r.level) as BotLevel }))], 9, s.goal, 0, 'daehaengsu', false, setup);
  g.event = null;
  g.rumor = null;
  g.rumorPick = null;
  g.eventRounds = [];
  g.phase = 'play';
  g.turn = 0;
  return g;
}
const shop = (tier: number, color: number, k = 0) => CARDS.filter((c) => c.tier === tier && c.color === color)[k].id;

describe('승리 길', () => {
  it('고장마다 이기는 길이 모두 다르다', () => {
    expect(new Set(ALL.map((s) => s.path.rule.id)).size).toBe(ALL.length);
    expect(new Set(ALL.map((s) => s.path.name)).size).toBe(ALL.length);
    expect(new Set(ALL.map((s) => s.path.lesson)).size).toBe(ALL.length);
  });

  it('이기는 법 글의 수가 실제로 채워야 할 수와 같고, 여러 번 지면 조금 줄어든다', () => {
    for (const s of ALL) expect(pathText(s)).toContain(String(s.path.rule.need));
    for (const s of ALL) expect(pathText(s)).not.toContain('{n}');
    const lost = (n: number) => ({ marks: {}, tries: { simyang: n, gyeonggi: 9 } });
    expect(easedNeed(lost(2), 'simyang')).toBe(14);
    expect(easedNeed(lost(3), 'simyang')).toBe(13);
    expect(easedNeed(lost(6), 'simyang')).toBe(12);
    expect(easedNeed(lost(0), 'gyeonggi')).toBe(15);
  });

  it('길에 닿으면 그 자리에서 이긴다 (구색의 길)', () => {
    let g = game('jeolla');
    const all = [0, 1, 2, 3, 4].flatMap((c) => [shop(1, c), shop(1, c, 1)]);
    g.players[0].cards = all.slice(0, 9);
    const last = all[9];
    for (const row of g.market) { const i = row.indexOf(last); if (i >= 0) row[i] = null; }
    g.players[0].reserved = [last];
    g.players[0].tokens = [2, 2, 2, 2, 0, 3];
    expect(pathHave(g, g.path!)).toBe(9);
    const r = act(g, 0, { type: 'buy', card: last });
    expect(r.ok).toBe(true);
    g = r.state;
    expect(pathDone(g)).toBe(true);
    expect(g.phase).toBe('over');
    expect(g.winners).toEqual([0]);
    expect(starsOf(g).win).toBe(true);
  });

  it('맞수가 먼저 추천을 받으면 내게 한 차례가 남고, 그래도 못 닿으면 진다', () => {
    let g = game('jeolla');
    const foe = g.players[1];
    foe.cards = [shop(3, 0), shop(3, 1), shop(3, 2), shop(2, 0), shop(2, 1), shop(1, 0), shop(1, 1)];
    foe.lines = ['hojo', 'u'];
    foe.extra = 4;
    g.turn = 1;
    const a = act(g, 1, { type: 'take', gems: [0, 1] });
    expect(a.ok).toBe(true);
    g = a.state;
    expect(g.lastRound).toBe(true);
    expect(g.phase).not.toBe('over');
    while (g.phase === 'rumor') g = act(g, g.turn, { type: 'rumor', card: g.rumorPick![0] }).state;
    expect(g.turn).toBe(0);
    const b = act(g, 0, { type: 'take', gems: [2, 3] });
    expect(b.state.phase).toBe('over');
    expect(b.state.winners).toEqual([1]);
  });

  it('약속의 길: 맞수도 같은 길로 겨뤄, 먼저 채우면 내게 한 차례만 남는다', () => {
    const g = game('gangwon');
    expect(g.path?.foe).toBeGreaterThan(0);
    g.players[1].orders = g.path!.foe;
    g.players[1].cards = [shop(3, 0), shop(3, 1), shop(3, 2)];
    g.turn = 1;
    const a = act(g, 1, { type: 'take', gems: [0, 1] }).state;
    expect(a.lastRound).toBe(true);
    expect(a.phase).not.toBe('over');
    // 명성을 아무리 쌓아도 이 고장에서는 납품을 채워야 이긴다
    const h = game('gangwon');
    h.players[1].cards = [shop(3, 0), shop(3, 1), shop(3, 2), shop(2, 0), shop(2, 1), shop(1, 0), shop(1, 1)];
    h.players[1].lines = ['hojo', 'u'];
    h.players[1].extra = 9;
    h.turn = 1;
    expect(act(h, 1, { type: 'take', gems: [0, 1] }).state.lastRound).toBe(false);
  });

  it('바람의 길: 정한 바퀴가 지나면 맞수가 이긴다', () => {
    let g = game('simyang');
    g.round = g.path!.limit!;
    g.turn = 1;
    const r = act(g, 1, { type: 'take', gems: [0] });
    expect(r.ok).toBe(true);
    g = r.state;
    expect(g.phase).toBe('over');
    expect(g.winners).toEqual([1]);
  });

  it('알짜의 길: 가게를 정한 수보다 더 들일 수 없다 (나에게만)', () => {
    const g = game('yeolha');
    const cards = [0, 1, 2, 3, 4].flatMap((c) => [shop(1, c), shop(1, c, 1)]);
    g.players[0].cards = cards.slice(0, 9);
    g.players[1].cards = cards.slice(0, 9);
    expect(shopsFull(g, 0)).toBe(true);
    expect(shopsFull(g, 1)).toBe(false);
    g.players[0].tokens = [5, 5, 5, 5, 5, 2];
    const r = act(g, 0, { type: 'buy', card: g.market[0].find((x) => !!x)! });
    expect(r.ok).toBe(false);
    expect(r.error).toContain(`${g.path!.cap}곳`);
  });

  it('문서의 길: 계약해 둔 가게만 센다', () => {
    let g = game('yurichang');
    const id = shop(2, 1);
    g.players[0].cards = [shop(1, 0), shop(1, 1), shop(1, 2)];
    for (const row of g.market) { const i = row.indexOf(id); if (i >= 0) row[i] = null; }
    g.players[0].reserved = [id];
    g.players[0].tokens = [5, 5, 5, 5, 5, 0];
    g = act(g, 0, { type: 'buy', card: id }).state;
    expect(pathHave(g, g.path!)).toBe(CARDS.find((c) => c.id === id)!.points);
  });

  it('예전에 저장한 여정 판(길이 없는 판)은 예전처럼 명성으로 끝난다', () => {
    let g = game('gangwon', true);
    delete g.path;
    let n = 0;
    while (g.phase !== 'over' && n++ < 4000) {
      const r = act(g, g.turn, botAction(g));
      if (!r.ok) throw new Error(r.error);
      g = r.state;
    }
    expect(g.phase).toBe('over');
    expect(g.winners.length).toBeGreaterThan(0);
  });

  it.each(ALL.map((s) => s.id))('%s: 컴퓨터끼리 끝까지 두고 물산이 새지 않는다', (id) => {
    let g = game(id, true);
    const total = (x: GameState) => x.players.reduce((a, p) => a + p.tokens.reduce((m, k) => m + k, 0), 0) + x.bank.reduce((a, b) => a + b, 0);
    const sum = total(g);
    let n = 0;
    while (g.phase !== 'over' && n++ < 4000) {
      const r = act(g, g.turn, botAction(g));
      if (!r.ok) throw new Error(`${id} ${r.error}`);
      g = r.state;
      expect(total(g)).toBe(sum);
      expect(g.bank[GOLD]).toBeGreaterThanOrEqual(0);
    }
    expect(g.phase).toBe('over');
    expect(g.winners.length).toBeGreaterThan(0);
  });
});

describe('영화', () => {
  it('고장마다 막 이름·이야기·맞수 자막이 있고 겹치지 않는다', () => {
    for (const s of ALL) {
      const a = ACTS[s.id];
      expect(a.name.length).toBeGreaterThan(1);
      for (const t of [a.open.line, a.close.line, ...Object.values(a.beats)]) expect(t.length).toBeGreaterThan(8);
      expect(a.open.seal).toBe(s.path.seal);
      expect(a.close.name).toBe(s.path.name);
    }
    expect(new Set(ALL.map((s) => ACTS[s.id].name)).size).toBe(ALL.length);
    expect(FILMS.joseon?.prologue.length).toBeGreaterThan(1);
    expect(FILMS.china?.after.line).toBeTruthy();
  });
});
