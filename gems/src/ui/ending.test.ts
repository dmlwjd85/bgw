import { describe, expect, it } from 'vitest';
import { CARDS } from '../game/cards';
import { createGame } from '../game/engine';
import { stageOf } from '../game/journey';
import type { GameState, StageId } from '../game/types';
import { whyLost } from './ending';
import { emptyUi, gameHtml } from './view';

const top = CARDS.filter((c) => c.tier === 3).map((c) => c.id);
const low = CARDS.filter((c) => c.tier === 1 && c.points === 0).map((c) => c.id);
const solo = (): GameState => {
  const g = createGame([0, 1].map((i) => ({ id: `p${i}`, name: ['나', '토리'][i], bot: i > 0, level: 3 as const })), 7, 15, 0, 'daehaengsu');
  g.phase = 'over';
  g.winners = [1];
  return g;
};
const road = (id: StageId): GameState => {
  const s = stageOf(id);
  const g = createGame([{ id: 'me', name: '나', bot: false }, { id: 'r', name: s.rivals[0].name, bot: true, level: 2 }], 7, s.goal, 0, 'daehaengsu', true, { stage: id, color: s.color, rival: 1, gift: [] });
  g.phase = 'over';
  g.winners = [1];
  return g;
};
const qualify = (g: GameState, seat: number) => {
  g.players[seat].cards = [top[seat], ...low.slice(0, 5)];
  g.players[seat].lines = g.courts!.slice(0, 2).map((c) => c.id);
};

describe('진 까닭', () => {
  it('이겼거나 TV 화면이면 말하지 않는다', () => {
    const g = solo();
    expect(whyLost(g, 1)).toEqual([]);
    expect(whyLost(g, null)).toEqual([]);
    g.phase = 'play';
    expect(whyLost(g, 0)).toEqual([]);
  });

  it('명성이 더 높아도 자격이 없어 졌으면 무엇이 모자랐는지 알려 준다', () => {
    const g = solo();
    qualify(g, 1);
    g.players[0].cards = top.slice(2, 8);
    g.players[0].lines = [];
    const [how, me] = whyLost(g, 0);
    expect(how).toContain('토리가 대행수 자격');
    expect(me).toContain('측근 2명이 모자랐어요');
    expect(me).not.toContain('육의전');
    expect(me).toContain('명성이 더 높아도');
  });

  it('객주로 육의전 가게를 열었지만 거상이 못 됐으면, 모자란 가게 수를 알려 준다', () => {
    const g = solo();
    qualify(g, 1);
    g.players[0].cards = [top[3], ...low.slice(5, 9)];
    g.players[0].lines = g.courts!.slice(0, 2).map((c) => c.id);
    expect(whyLost(g, 0)[1]).toContain('자격에 거상이 될 가게 1곳이 모자랐어요');
    // 모자란 육의전 가게도 가게 한 곳이라, 두 번 세지 않는다
    g.players[0].cards = low.slice(5, 9);
    expect(whyLost(g, 0)[1]).toContain('육의전 가게 1곳, 거상이 될 가게 1곳이 모자랐어요');
    g.players[0].cards = low.slice(5, 10);
    expect(whyLost(g, 0)[1]).toContain('자격에 육의전 가게 1곳이 모자랐어요');
  });

  it('고장의 길: 맞수가 같은 길을 먼저 채웠는지, 추천을 먼저 받았는지, 바퀴가 다 됐는지 가린다', () => {
    const same = road('gangwon');
    same.closer = 1;
    same.players[0].orders = 5;
    expect(whyLost(same, 0)[0]).toBe('산돌이 납품 9번을 먼저 채웠어요.');
    expect(whyLost(same, 0)[1]).toContain('납품 5/9');

    const crown = road('jeolla');
    crown.closer = 1;
    expect(whyLost(crown, 0)[0]).toContain('연화가 육의전 가게 1곳과 측근 2명을 갖추고 명성 10점을 먼저');

    const late = road('simyang');
    late.round = 22;
    expect(whyLost(late, 0)[0]).toBe('정해진 22바퀴가 다 지났어요.');
  });

  it('내 명성이 높았는데 진 고장 판에서는 왜 그런지 덧붙인다', () => {
    const g = road('jeolla');
    g.closer = 1;
    g.players[0].cards = top.slice(0, 3);
    expect(whyLost(g, 0).join(' ')).toContain("'구색의 길'을 먼저 끝내야");
  });

  it('결과 창에 까닭이 나오고, 컴퓨터 실력은 고를 때 본 이름 그대로다', () => {
    const g = solo();
    qualify(g, 1);
    const html = gameHtml(g, 0, emptyUi(), { canRestart: true, sound: true, voice: true });
    expect(html).toContain('class="why-lost"');
    expect(html).toContain('<i class="lv lv3">어려움</i>');
    expect(html).not.toContain('<i class="lv lv3">거상</i>');
  });
});
