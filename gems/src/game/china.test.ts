import { afterEach, describe, expect, it } from 'vitest';
import { botAction } from './bots';
import { card, CARDS } from './cards';
import { canLine, CHINA_COURTS, courtOpen, courtPayment, dhsNeed, gateToll, payText, taxLimit, wayName, whenText } from './daehaengsu';
import { act, createGame, GOALS, payment, points, shelf, tokenCount, type JourneySetup } from './engine';
import { CHINA_STAGES, feastDay, snowRound, stageOf, starsOf, taskDone } from './journey';
import { orderIds } from './orders';
import { GOLD, type BotLevel, type Color, type GameState, type StageId } from './types';
import { setWorld, W, WORLDS } from './world';

afterEach(() => void setWorld('joseon'));

function stage(id: StageId, seed = 9, level: BotLevel = 2): GameState {
  const s = stageOf(id);
  const setup: JourneySetup = { stage: id, color: s.color, rival: 1, gift: [] };
  const seats = [{ id: 'me', name: '나', bot: true, level }, ...s.rivals.map((r, i) => ({ id: `r${i}`, name: r.name, bot: true, level: 2 as BotLevel }))];
  const g = createGame(seats, seed, s.goal, 0, 'daehaengsu', false, setup);
  g.event = null;
  g.rumor = null;
  g.rumorPick = null;
  g.eventRounds = [];
  g.phase = 'play';
  g.turn = 0;
  return g;
}
const total = (g: GameState) => g.players.reduce((a, p) => a + tokenCount(p), 0) + g.bank.reduce((a, b) => a + b, 0);
/** 내 손에 물산을 쥐여 준다 (창고에서 옮겨 합은 그대로) */
function give(g: GameState, tokens: number[]) {
  tokens.forEach((n, c) => {
    g.bank[c] += g.players[0].tokens[c] - n;
    g.players[0].tokens[c] = n;
  });
}

describe('중국편: 규칙은 그대로, 설정만 중국', () => {
  it('두 편의 이름표가 빠짐없이 짝을 이룬다', () => {
    const { joseon, china } = WORLDS;
    for (const key of ['orders', 'items', 'specials', 'rumors', 'immuneWhy', 'startLore', 'rankLore'] as const) {
      expect(Object.keys(china[key]).sort()).toEqual(Object.keys(joseon[key]).sort());
    }
    expect(Object.keys(china.courts).sort()).toEqual(CHINA_COURTS.map((c) => c.id).sort());
    for (const c of CHINA_COURTS) expect(china.courts[c.id]?.line).toBeTruthy();
    expect(new Set(CHINA_COURTS.map((c) => c.portrait)).size).toBe(12);
    for (const id of orderIds()) expect(china.orders[id]).toBeTruthy();
    expect(china.goods).toHaveLength(5);
    expect(new Set(china.provinces.map((p) => p.color)).size).toBe(5);
  });
  it('중국편 글에 조선의 관직·물산 이름이 섞이지 않는다', () => {
    const text = JSON.stringify(WORLDS.china);
    for (const w of ['육의전', '보부상', '객주', '관아', '엽전', '측근', '임금', '한양', '청자', '홍삼', '유기', '한지', '판서', '상궁', '귀빈']) expect(text).not.toContain(w);
  });
  it('같은 씨앗이면 줄댈 사람 말고는 어느 편이든 같은 판이다', () => {
    const seats = [1, 2].map((i) => ({ id: `b${i}`, name: `b${i}`, bot: true, level: 2 as BotLevel }));
    const a = createGame(seats, 77, GOALS[0], 0, 'daehaengsu');
    const b = createGame(seats, 77, GOALS[0], 0, 'daehaengsu', false, undefined, 'china');
    expect(b.world).toBe('china');
    expect({ ...b, world: undefined, courts: null }).toEqual({ ...a, world: undefined, courts: null });
    expect(b.courts!.every((c) => CHINA_COURTS.some((x) => x.id === c.id))).toBe(true);
  });
  it('여정의 다섯 고장은 물산이 하나씩이고, 판에 편이 적힌다', () => {
    expect(new Set(CHINA_STAGES.map((s) => s.color)).size).toBe(5);
    for (const s of CHINA_STAGES) {
      expect(s.history).toBeTruthy();
      expect(stage(s.id).world).toBe('china');
    }
  });
});

describe('귀인 줄대기: 사람마다 방식과 때가 다르다', () => {
  const T1 = (c: number, k = 0) => CARDS.filter((x) => x.tier === 1 && x.color === c)[k].id;
  /** 0번이 가게 넷(색 0~3)을 가진 점주 */
  function met(id: string, tokens: number[], round = 5): GameState {
    setWorld('china');
    const g = stage('chaekmun');
    g.players[0].cards = [T1(0), T1(1), T1(2), T1(3)];
    g.players[0].tokens = [...tokens] as GameState['players'][0]['tokens'];
    g.courts = [{ id, slots: [] }];
    g.round = round;
    return g;
  }
  it('방식이 여섯 가지 넘고, 때가 정해진 사람이 절반 넘는다', () => {
    setWorld('china');
    expect(new Set(CHINA_COURTS.map((c) => wayName(c.id))).size).toBeGreaterThanOrEqual(7);
    expect(new Set(CHINA_COURTS.filter((c) => c.when).map((c) => whenText(c.id).tag)).size).toBeGreaterThanOrEqual(7);
  });
  it('홀수·짝수·3의 배수 바퀴, 초반까지, 중반부터', () => {
    setWorld('china');
    const g = stage('chaekmun');
    const at = (id: string, rounds: number[]) => rounds.map((r) => courtOpen({ ...g, round: r }, 0, id));
    expect(at('daehak', [4, 5])).toEqual([false, true]);
    expect(at('yebu', [4, 5])).toEqual([true, false]);
    expect(at('joun', [5, 6])).toEqual([false, true]);
    expect(at('gongbu', [14, 15])).toEqual([true, false]);
    expect(at('ibu', [7, 8])).toEqual([false, true]);
    expect(at('hobu', [1, 30])).toEqual([true, true]);
    expect(canLine(met('yebu', [2, 0, 2, 0, 0, 0], 5), 0, 'yebu')).toContain('짝수');
    expect(canLine(met('yebu', [2, 0, 2, 0, 0, 0], 6), 0, 'yebu')).toBeNull();
  });
  it('장날에만 나오는 친왕, 혼자 1등은 안 만나는 태후', () => {
    const g = met('chinwang', [1, 1, 1, 1, 1, 0]);
    expect(canLine(g, 0, 'chinwang')).toContain('장날');
    g.event = 'insp-0';
    expect(canLine(g, 0, 'chinwang')).toBeNull();
    const t = met('taehu', [0, 3, 0, 0, 0, 0]);
    t.players[0].extra = 5;
    expect(canLine(t, 0, 'taehu')).toContain('1등');
    t.players[1].extra = 9;
    expect(canLine(t, 0, 'taehu')).toBeNull();
  });
  it('값 올리기: 뒷사람은 1개 더, 골라 바치기: 많이 가진 쪽으로', () => {
    const g = met('byeongbu', [0, 0, 3, 0, 0, 0]);
    expect(canLine(g, 0, 'byeongbu')).toBeNull();
    g.courts = [{ id: 'byeongbu', slots: [1] }];
    expect(canLine(g, 0, 'byeongbu')).toContain('바칠');
    expect(payText(CHINA_COURTS.find((c) => c.id === 'byeongbu')!.pay, (c) => W().goods[c].name, 1)).toBe('차 4');
    const d = met('daehak', [0, 0, 0, 1, 3, 0]);
    expect(courtPayment(d.players[0], 'daehak')).toEqual([0, 0, 0, 0, 3, 0]);
  });
  it('몽땅 싣기: 5개부터, 가진 물산을 모두 낸다', () => {
    const g = met('joun', [1, 1, 1, 1, 0, 2], 6);
    expect(canLine(g, 0, 'joun')).toContain('바칠');
    g.players[0].tokens = [1, 2, 1, 1, 1, 2];
    const r = act(g, 0, { type: 'line', court: 'joun' });
    expect(r.ok).toBe(true);
    expect(r.state.players[0].tokens).toEqual([0, 0, 0, 0, 0, 2]);
  });
  it('납품 실적과 소개, 봇짐장수도 만나 주는 표국 총수', () => {
    const g = met('ibu', [0, 0, 0, 0, 0, 0], 9);
    expect(canLine(g, 0, 'ibu')).toContain('납품 의뢰 2번');
    g.players[0].orders = 2;
    expect(canLine(g, 0, 'ibu')).toBeNull();
    const p = met('gongju', [2, 0, 0, 0, 0, 0]);
    expect(canLine(p, 0, 'gongju')).toContain('먼저 줄댄');
    p.players[0].lines = ['hobu'];
    expect(canLine(p, 0, 'gongju')).toBeNull();
    const e = met('pyoguk', [1, 1, 0, 0, 0, 1], 2);
    e.players[0].cards = [T1(0)];
    expect(canLine(e, 0, 'pyoguk')).toBeNull();
    e.courts = [{ id: 'hobu', slots: [] }];
    expect(canLine(e, 0, 'hobu')).toContain('문전박대');
  });
});

describe('다섯 고장의 규칙', () => {
  it('책문: 차례를 마칠 때 짐이 꼭 8개면 은자 1개, 9개면 세금', () => {
    const g = stage('chaekmun');
    give(g, [2, 2, 1, 1, 0]);
    const n = total(g);
    const a = act(g, 0, { type: 'take', gems: [0, 4] });
    expect(a.ok).toBe(true);
    expect(a.state.players[0].tokens[GOLD]).toBe(1);
    expect(total(a.state)).toBe(n);
    expect(taskDone(a.state)).toEqual({ have: 1, need: 3 });
    give(g, [2, 2, 2, 1, 0]);
    const b = act(g, 0, { type: 'take', gems: [0, 4] });
    expect(b.state.phase).toBe('discard');
    expect(b.state.players[0].tokens[GOLD]).toBe(0);
  });
  it('심양: 4개 이상 남은 물산은 3개까지, 눈보라 바퀴엔 1개만', () => {
    const g = stage('simyang');
    g.bank[2] = 4;
    const ok = act(g, 0, { type: 'take', gems: [2, 2, 2] });
    expect(ok.ok).toBe(true);
    expect(taskDone(ok.state).have).toBe(1);
    g.bank[2] = 3;
    expect(act(g, 0, { type: 'take', gems: [2, 2, 2] }).ok).toBe(false);
    g.round = 3;
    g.bank[2] = 4;
    expect(snowRound(3)).toBe(true);
    expect(act(g, 0, { type: 'take', gems: [2, 2] }).ok).toBe(false);
    expect(act(g, 0, { type: 'take', gems: [0, 1] }).ok).toBe(false);
    expect(act(g, 0, { type: 'take', gems: [0] }).ok).toBe(true);
  });
  it('산해관: 회관 가게는 은자 1개를 더 내고 물산은 2개 덜 낸다', () => {
    const g = stage('sanhae');
    const id = CARDS.find((c) => c.tier === 2)!.id;
    g.market[1][0] = id;
    delete g.players[0].prov;
    const need = dhsNeed(g, g.players[0], id, null);
    const full = card(id).cost.reduce((a, b) => a + b, 0);
    expect(gateToll(g, id)).toBe(1);
    expect(need.reduce((a, b) => a + b, 0)).toBe(full - 2);
    g.players[0].tokens = [...need, 0];
    expect(payment(g.players[0], id, g)).toBeNull();
    g.players[0].tokens = [...need, 1];
    expect(payment(g.players[0], id, g)?.[GOLD]).toBe(1);
    const t1 = CARDS.find((c) => c.tier === 1)!.id;
    expect(gateToll(g, t1)).toBe(0);
  });
  it('유리창: 더미 맨 위 가게를 들이거나 계약하면 다음 가게가 펼쳐진다', () => {
    const g = stage('yurichang');
    const [top, next] = g.decks[0];
    expect(shelf(g)).toHaveLength(15);
    expect(shelf(g)).toContain(top);
    g.players[0].tokens = [9, 9, 9, 9, 9, 0];
    const b = act(g, 0, { type: 'buy', card: top });
    expect(b.ok).toBe(true);
    expect(b.state.decks[0][0]).toBe(next);
    expect(b.state.market[0]).toEqual(g.market[0]);
    expect(taskDone(b.state).have).toBe(0); // 과제는 계약만 센다
    const r = act(stage('yurichang'), 0, { type: 'reserve', card: top });
    expect(r.ok).toBe(true);
    expect(r.state.players[0].reserved).toEqual([top]);
    expect(taskDone(r.state).have).toBe(1);
    // 다른 고장에서는 더미 속 가게를 못 산다
    const other = stage('chaekmun');
    expect(act(other, 0, { type: 'reserve', card: other.decks[0][0] }).ok).toBe(false);
  });
  it('열하: 네 바퀴마다 잔칫날, 닫힌 귀인도 만나고 명성 1점 더', () => {
    expect([1, 2, 3, 4, 8].map(feastDay)).toEqual([false, false, false, true, true]);
    const g = stage('yeolha');
    g.players[0].cards = CARDS.filter((c) => c.tier === 1 && c.color === 4).slice(0, 3).map((c) => c.id);
    g.players[0].tokens = [0, 0, 0, 0, 3, 0];
    g.courts = [{ id: 'daehak', slots: [] }];
    g.round = 6;
    expect(canLine(g, 0, 'daehak')).toContain('홀수');
    g.round = 8;
    expect(canLine(g, 0, 'daehak')).toBeNull();
    const before = points(g.players[0]);
    const r = act(g, 0, { type: 'line', court: 'daehak' });
    expect(points(r.state.players[0])).toBe(before + 4);
    expect(taskDone(r.state).have).toBe(1);
  });
  it('컴퓨터끼리 끝까지 두어도 물산 수가 맞고 판이 끝난다', () => {
    for (const s of CHINA_STAGES) {
      for (const seed of [3, 104]) {
        let g = createGame([{ id: 'me', name: '나', bot: true, level: 2 }, ...s.rivals.map((r, i) => ({ id: `r${i}`, name: r.name, bot: true, level: 2 as BotLevel }))], seed, s.goal, 0, 'daehaengsu', true, { stage: s.id, color: s.color, rival: 1, gift: CHINA_STAGES.slice(0, CHINA_STAGES.indexOf(s)).map((x) => x.color as Color) });
        const n = total(g);
        let k = 0;
        while (g.phase !== 'over') {
          const r = act(g, g.turn, botAction(g));
          expect(r.error ?? '').toBe('');
          g = r.state;
          expect(total(g)).toBe(n);
          for (const p of g.players) expect(Math.min(...p.tokens)).toBeGreaterThanOrEqual(0);
          if ((k += 1) > 1500) throw new Error('끝나지 않음');
        }
        expect(starsOf(g).count).toBeGreaterThanOrEqual(0);
        expect(taxLimit(g)).toBe(8);
      }
    }
  });
});

it('편을 바꾸면 부르는 이름만 바뀐다', () => {
  expect(W().hero).toBe('대행수');
  expect(setWorld('china')).toBe(true);
  expect(W().hero).toBe('천하거상');
  expect(W().goods.map((g) => g.name)).toEqual(['도자기', '비단', '차', '옥', '서책']);
  expect(setWorld('china')).toBe(false);
});
