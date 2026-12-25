import { describe, expect, it } from 'vitest';
import { CARDS } from '../game/cards';
import { court } from '../game/daehaengsu';
import { createGame } from '../game/engine';
import type { Color, GameState } from '../game/types';
import { courtSheet, dhsHelp, fairHtml, goalSheet, priced, rumorName } from './dhsView';
import { emptyUi, gameHtml } from './view';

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
    expect(court(g.courts![0].id).title).toBeTruthy();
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
