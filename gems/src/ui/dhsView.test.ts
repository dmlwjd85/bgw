import { describe, expect, it } from 'vitest';
import { CARDS } from '../game/cards';
import { courtTitle } from '../game/world';
import { createGame } from '../game/engine';
import { stageOf } from '../game/journey';
import type { Color, GameState, StageId } from '../game/types';
import { canLine, courtMet, dhsNeed } from '../game/daehaengsu';
import { balanceHtml, canDoHtml, courtSheet, courtsHtml, dhsHelp, fairHtml, goalSheet, priced, rumorName, topsFrom } from './dhsView';
import { DhsCoach } from './dhsTutorial';
import { raceChip, raceHtml, rivalWay } from './filmView';
import { emptyUi, gameHtml } from './view';
import { whyNotBuy } from './why';

const game = (goal = 15): GameState =>
  createGame([0, 1, 2].map((i) => ({ id: `p${i}`, name: ['나', '토리', '모모'][i], bot: i > 0 })), 7, goal, 0, 'daehaengsu');

describe('대행수 안내 글', () => {
  it('물산이 정해지지 않은 장날 이름엔 물산이 붙지 않는다', () => {
    expect(rumorName('qing-0')).toBe('청나라 사신 접대');
    expect(rumorName('insp-0')).toBe('암행어사 출두');
    expect(rumorName('dro-0')).toContain('청자');
    expect(rumorName('fest-1')).toContain('홍삼');
  });
  it('목표 창은 그 판의 바퀴 한도를 알려 준다', () => {
    expect(goalSheet(game(15), 0)).toContain('40바퀴째');
    expect(goalSheet(game(21), 0)).toContain('50바퀴째');
  });
  it('없앤 규칙과 겹친 말이 없다', () => {
    const g = game();
    expect(courtSheet(g, 0, g.courts![0].id, true, true)).not.toContain('명성 조건이 낮아져요');
    expect(dhsHelp(15)).not.toContain('판 내내 판 내내');
    expect(courtTitle(g.courts![0].id)).toBeTruthy();
  });
  it('가뭄 값은 면역인 사람 카드엔 오르지 않은 값으로 보인다', () => {
    const g = game();
    const id = CARDS.find((c) => c.cost[1] > 0)!.id;
    g.event = 'dro-1';
    g.prices = [0, 1, 0, 0, 0];
    g.players[0].prov = 0 as Color; // 전라: 가뭄 면역
    g.players[1].prov = 1 as Color;
    const base = CARDS.find((c) => c.id === id)!.cost[1];
    expect(priced(g, id, g.players[0])[1]).toBe(base);
    expect(priced(g, id, g.players[1])[1]).toBe(base + 1);
    expect(priced(g, id)[1]).toBe(base + 1);
  });
  it('장날도 소문도 없으면 한 줄로 줄인다', () => {
    const g = game();
    g.event = null;
    g.rumor = null;
    expect(fairHtml(g, 0)).toContain('fair quiet');
  });
});

describe('손잡이 칸', () => {
  it('내 자리가 있으면 창고·내 힘·할 일 단추가 한데 있고, 단추는 한 벌뿐이다', () => {
    const g = game();
    const html = gameHtml(g, 0, emptyUi(), { canRestart: false, sound: true, voice: true });
    const dock = html.slice(html.indexOf('class="dock"'), html.indexOf('class="me-panel'));
    expect(dock).toContain('data-gem="0"');
    expect(dock).toContain('dock-mine');
    expect(dock).toContain('data-act="sell-open"');
    expect(html.split('data-act="sell-open"').length).toBe(2);
    expect(html.split('data-gem="0"').length).toBe(2);
  });
  it('TV 공개판엔 손잡이 칸이 없다', () => {
    const html = gameHtml(game(), null, emptyUi(), { canRestart: false, sound: true, voice: true });
    expect(html).not.toContain('class="dock"');
    expect(html).toContain('data-gem="0"');
  });
});

describe('휴대폰: 아직 못 쓰는 줄 접기', () => {
  const opts = { canRestart: false, sound: true, voice: true };
  /** 신분을 올린다: 가게 수와 줄 */
  const rise = (g: GameState, shops: number, lines: number) => {
    g.players[0].cards = CARDS.filter((c) => c.tier === 1).slice(0, shops).map((c) => c.id);
    g.players[0].lines = g.courts!.slice(0, lines).map((c) => c.id);
    for (const c of g.courts!.slice(0, lines)) c.slots = [0];
  };
  const head = (html: string) => html.slice(0, html.indexOf('>') + 1);

  it('보부상일 때는 측근과 육의전을 접고, 신분이 오르면 차례로 펼친다', () => {
    const g = game();
    g.phase = 'play';
    let html = gameHtml(g, 0, emptyUi(), opts);
    expect(head(html)).toContain('fold-c fold-t');
    expect(html).toContain('data-id="courts"');
    expect(html).toContain('data-id="tops"');
    // 접혀도 온전한 줄은 함께 그려 둔다 (큰 화면에서는 그대로 보인다)
    expect(html.match(/class="court[ "]/g)?.length).toBe(g.courts!.length);
    rise(g, 3, 0);
    html = gameHtml(g, 0, emptyUi(), opts);
    expect(head(html)).not.toContain('fold-c');
    expect(head(html)).toContain('fold-t');
    rise(g, 6, 1);
    html = gameHtml(g, 0, emptyUi(), opts);
    expect(head(html)).not.toMatch(/fold-/);
    expect(html).not.toContain('foldband');
  });

  it('잠긴 육의전 줄은 계약부터라고 알려 준다 (산해관은 점주부터)', () => {
    const g = game();
    g.phase = 'play';
    for (const shops of [0, 3]) {
      rise(g, shops, 0);
      const html = gameHtml(g, 0, emptyUi(), opts);
      expect(html).toContain('<em class="deck-shut">계약<i>부터</i></em>');
      expect(html).toMatch(/data-id="tops"[^>]*aria-label="육의전 가게 [^"]*거상은 바로, 객주는 미리 계약해 둔 것만 들일 수 있어요/);
    }
    expect(topsFrom({ ...g, stage: 'sanhae' } as GameState, g.players[0])).not.toBe('계약');
  });

  it('손으로 펼친 줄은 그대로 두고, TV 공개판은 접지 않는다', () => {
    const g = game();
    g.phase = 'play';
    const html = gameHtml(g, 0, emptyUi(), { ...opts, unfold: { courts: true, tops: false } });
    expect(head(html)).not.toContain('fold-c');
    expect(html).toMatch(/data-id="courts" aria-expanded="true"/);
    expect(html).toMatch(/data-id="tops" aria-expanded="false"/);
    expect(gameHtml(g, null, emptyUi(), opts)).not.toContain('foldband');
  });

  it('배워 보기가 접힌 줄을 가리키면 펼친다', () => {
    const g = game();
    g.phase = 'play';
    const coach = new DhsCoach();
    for (let guard = 0; guard < 20 && coach.stepId !== 'court'; guard++) coach.next();
    expect(head(gameHtml(g, 0, emptyUi(), { ...opts, coach: coach.view(g) }))).not.toContain('fold-c');
    for (let guard = 0; guard < 20 && coach.stepId !== 'contract'; guard++) coach.next();
    expect(head(gameHtml(g, 0, emptyUi(), { ...opts, coach: coach.view(g) }))).not.toContain('fold-t');
  });
});

describe('여정: 이름표 안의 승부 막대', () => {
  const road = (id: StageId) => {
    const s = stageOf(id);
    return createGame([{ id: 'me', name: '나', bot: false }, ...s.rivals.map((r, i) => ({ id: `r${i}`, name: r.name, bot: true, level: r.level }))], 7, s.goal, 0, 'daehaengsu', true, { stage: id, color: s.color, rival: 1, gift: [] });
  };
  it('나와 앞선 맞수에게만 붙고, 두 줄 저울과 같은 수를 말한다', () => {
    const g = road('hwanghae');
    g.players[2].cards = CARDS.filter((c) => c.points > 0).slice(0, 2).map((c) => c.id);
    const seat = rivalWay(g).seat;
    expect(raceChip(g, 0)).toContain('줄대기 0/4');
    expect(raceChip(g, seat)).toContain('명성');
    expect(raceChip(g, seat)).toContain('pc-bar foe');
    expect(raceChip(g, seat === 1 ? 2 : 1)).toBe('');
    const told = /명성 (\d+\/\d+)/.exec(raceChip(g, seat))![1];
    expect(raceHtml(g)).toContain(told);
  });
  it('맞수도 같은 길로 겨루는 고장, 가게 수 한도가 있는 고장', () => {
    const g = road('gangwon');
    expect(raceChip(g, 1)).toContain('납품 0/9');
    const slim = road('yeolha');
    expect(raceChip(slim, 0)).toContain('가게 0/7');
  });
  it('혼자 하기에는 붙지 않는다', () => {
    expect(raceChip(game(), 0)).toBe('');
  });
});

describe('할 수 있는 일 단추', () => {
  it('줄댈 수 있는 측근, 들일 수 있는 계약 가게, 들일 가게, 납품을 알려 준다', () => {
    const g = game();
    g.phase = 'play';
    expect(canDoHtml(g, 0)).toBe('');
    const p = g.players[0];
    p.cards = CARDS.filter((c) => c.tier === 1).slice(0, 12).map((c) => c.id);
    p.tokens = [4, 4, 4, 4, 4, 4] as GameState['players'][0]['tokens'];
    p.reserved = [CARDS.find((c) => c.tier === 2)!.id];
    const html = canDoHtml(g, 0);
    const ready = g.courts!.filter((c) => !canLine(g, 0, c.id));
    expect(ready.length).toBeGreaterThan(0);
    for (const c of ready) expect(html).toContain(`data-court="${c.id}"`);
    expect(html).toContain(`data-card="${p.reserved[0]}"`);
    expect(html).toContain('data-act="show-shops"');
    expect(html).toContain('data-order=');
  });
  it('객주가 됐는데 할 일이 없으면 육의전 가게 계약을 권한다', () => {
    const g = game();
    g.phase = 'play';
    const p = g.players[0];
    const low = CARDS.filter((c) => c.tier === 1 && c.points === 0).map((c) => c.id);
    const plan = 'data-act="show-tops"';
    p.tokens = [0, 0, 0, 0, 0, 0];
    p.cards = low.slice(0, 2);
    expect(canDoHtml(g, 0)).not.toContain(plan); // 보부상은 아직
    p.cards = low.slice(0, 3);
    g.courts = [];
    expect(canDoHtml(g, 0)).toContain(plan);
    expect(canDoHtml(g, 0)).toContain('육의전 <b>계약하기</b>');
    p.reserved = [g.market[2][0]!];
    expect(canDoHtml(g, 0)).toBe(''); // 이미 하나 쥐었으면 그만
    p.reserved = [];
    p.cards = [...low.slice(0, 2), CARDS.find((c) => c.tier === 3)!.id];
    expect(canDoHtml(g, 0)).toBe('');
    // 고장의 길로 겨루는 판에서는 권하지 않는다
    const s = stageOf('jeolla');
    const j = createGame([{ id: 'me', name: '나', bot: false }, { id: 'r', name: '연화', bot: true, level: 1 }], 7, s.goal, 0, 'daehaengsu', true, { stage: 'jeolla', color: s.color, rival: 1, gift: [] });
    j.phase = 'play';
    j.courts = [];
    j.players[0].cards = low.slice(0, 3);
    j.players[0].tokens = [0, 0, 0, 0, 0, 0];
    expect(canDoHtml(j, 0)).not.toContain(plan);
  });
  it('배워 보기 중에는 안내 말만 보인다', () => {
    const g = game();
    g.phase = 'play';
    g.players[0].tokens = [4, 4, 4, 4, 4, 4] as GameState['players'][0]['tokens'];
    const plain = gameHtml(g, 0, emptyUi(), { canRestart: false, sound: true, voice: true });
    expect(plain).toContain('class="candos"');
    const taught = gameHtml(g, 0, emptyUi(), { canRestart: false, sound: true, voice: true, coach: new DhsCoach().view(g) });
    expect(taught).not.toContain('class="candos"');
    expect(taught).toContain('물산을 고르거나');
  });
});

describe('육의전 가게 창', () => {
  const opts = { canRestart: false, sound: true, voice: true };
  const low = CARDS.filter((c) => c.tier === 1 && c.points === 0).map((c) => c.id);
  const open = (shops: number, lines = 0) => {
    const g = game();
    g.phase = 'play';
    g.turn = 0;
    g.players[0].cards = low.slice(0, shops);
    g.players[0].lines = g.courts!.slice(0, lines).map((c) => c.id);
    const id = g.market[2][0]!;
    const html = gameHtml(g, 0, { ...emptyUi(), sheet: { kind: 'card' as const, id } }, opts);
    return { g, id, html: html.slice(html.indexOf('class="sheet-card"')) };
  };
  it('거상이 되기 전에는 계약이 먼저라고 알려 주고, 계약 단추를 앞세운다', () => {
    const poor = open(0);
    expect(poor.html).toContain('계약해 두면 객주가 됐을 때 들일 수 있어요');
    const mid = open(3);
    expect(mid.html).toContain('계약해 두면 객주도 들일 수 있어요');
    // 모자란 수는 계약으로 1개 깎은 값이다
    const need = dhsNeed(mid.g, mid.g.players[0], mid.id, null).reduce((a, n) => a + n, 0);
    expect(mid.html).toContain(`물산 ${need - 1}개를 더 모으면 돼요`);
    expect(mid.html).toMatch(/class="btn go" data-act="reserve"/);
    expect(mid.html).toMatch(/class="btn" data-act="buy"/);
    const big = open(6, 1);
    expect(big.html).not.toContain('deed-line');
    expect(big.html).toMatch(/class="btn go" data-act="buy"/);
  });
  it("못 들이는 까닭: 객주는 계약부터, 보부상은 객주부터, 계약해 둔 것은 모자란 물산만", () => {
    const mid = open(3);
    expect(whyNotBuy(mid.g, 0, mid.id)!.title).toBe('육의전 가게는 계약부터');
    expect(whyNotBuy(mid.g, 0, mid.id)!.lines[0]).toContain("'계약'을 먼저");
    const poor = open(1);
    expect(whyNotBuy(poor.g, 0, poor.id)!.lines[0]).toContain('지금은 보부상이에요');
    poor.g.players[0].reserved = [poor.id];
    poor.g.market[2][0] = null;
    expect(whyNotBuy(poor.g, 0, poor.id)!.title).toBe('육의전 가게는 객주부터');
    mid.g.players[0].reserved = [mid.id];
    mid.g.market[2][0] = null;
    expect(whyNotBuy(mid.g, 0, mid.id)!.title).toContain('아직 못 들여요');
  });
  it('육의전과 줄을 갖췄는데 거상이 아직이면 남은 가게 수를 보여 준다', () => {
    const { g } = open(4);
    const p = g.players[0];
    p.cards = [...low.slice(0, 4), CARDS.find((c) => c.tier === 3)!.id];
    p.lines = ['a', 'b'];
    expect(balanceHtml(g, p)).toContain('가게 5/6');
    p.cards.push(low[5]);
    expect(balanceHtml(g, p)).toContain('✓ 대행수 자격');
  });
});

describe('글자가 겹치거나 틀리던 곳', () => {
  it('값이 네 가지인 가게는 값을 두 줄로 놓는다', () => {
    const g = game();
    const four = CARDS.find((c) => c.tier === 3 && c.cost.filter((n) => n > 0).length === 4)!;
    const two = CARDS.find((c) => c.tier === 3 && c.cost.filter((n) => n > 0).length <= 3)!;
    g.market[2] = [four.id, two.id, null, null];
    const html = gameHtml(g, 0, emptyUi(), { canRestart: false, sound: true, voice: true });
    const at = (id: string) => html.slice(html.indexOf(`data-card="${id}"`), html.indexOf('</button>', html.indexOf(`data-card="${id}"`)));
    expect(at(four.id)).toContain('cd-cost many');
    expect(at(two.id)).not.toContain('cd-cost many');
  });
  it('가뭄에 면역이면 가게 창 그림에도 오르지 않은 값이 나온다', () => {
    const g = game();
    g.phase = 'play';
    const c = CARDS.find((x) => x.tier === 1 && x.cost[1] === 2 && x.cost.filter((n) => n > 0).length > 1)!;
    g.market[0] = [c.id, null, null, null];
    g.event = 'dro-1';
    g.prices = [0, 1, 0, 0, 0];
    g.players[0].prov = 0 as Color; // 전라: 가뭄 면역
    const ui = { ...emptyUi(), sheet: { kind: 'card' as const, id: c.id } };
    const sheet = (seat: number) => {
      const html = gameHtml(g, seat, ui, { canRestart: false, sound: true, voice: true });
      return html.slice(html.indexOf('class="sheet-card"'), html.indexOf('class="sheet-title"'));
    };
    expect(sheet(0)).toContain('<span class="cost g1">2</span>');
    g.players[1].prov = 1 as Color;
    expect(sheet(1)).toContain('<span class="cost g1">3</span>');
  });
  it('측근 조건 숫자는 여럿을 채워야 하는데 덜 채웠을 때만 붙는다', () => {
    const g = game();
    g.phase = 'play';
    for (const row of g.courts!) {
      const html = courtsHtml({ ...g, courts: [row] }, 0);
      if (courtMet(g.players[0], row.id)) expect(html).not.toContain('ct-count');
      expect(html).not.toMatch(/ct-count">\d\/1</);
    }
  });
  it('세금 안내는 내 한도를 그대로 말한다', () => {
    const g = game();
    g.phase = 'play';
    const coach = new DhsCoach();
    for (let guard = 0; guard < 20 && coach.stepId !== 'tax'; guard++) coach.next();
    expect(coach.view(g)!.text).toContain("'물산 ○/8'");
    const port = CARDS.map((c) => c.id).find((id) => {
      const h = structuredClone(g);
      h.players[0].cards = [id];
      return coach.view(h)!.text.includes("'물산 ○/10'");
    });
    expect(port).toBeTruthy();
  });
});
