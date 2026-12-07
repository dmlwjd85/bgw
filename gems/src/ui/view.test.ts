import { describe, expect, it } from 'vitest';
import { act, createGame, type Seat } from '../game/engine';
import type { GameState } from '../game/types';
import { emptyUi, gameHtml } from './view';
import { logText } from './text';

const seats: Seat[] = [
  { id: 'a', name: '나나', bot: false },
  { id: 'b', name: '모모', bot: true },
];
const opts = { canRestart: true };

/** 내 봇짐이 넘쳐 '버리기' 단계가 된 판 */
function discardState(): GameState {
  const g = createGame(seats, 7);
  g.players[0].tokens = [3, 3, 3, 3, 0, 0];
  g.phase = 'discard';
  g.turn = 0;
  return g;
}

describe('버리기 창 내리기', () => {
  it('처음엔 버리기 창이 뜨고, 창을 내릴 수 있는 단추가 있다', () => {
    const html = gameHtml(discardState(), 0, emptyUi(), opts);
    expect(html).toContain('봇짐이 너무 무거워요');
    expect(html).toContain('data-act="discard-away"');
    expect(html).not.toContain('discard-bar');
  });

  it('창을 내리면 시장이 보이고, 다시 펴는 단추가 계속 떠 있다', () => {
    const ui = { ...emptyUi(), discardAway: true, discard: [0] as never[] };
    const html = gameHtml(discardState(), 0, ui, opts);
    expect(html).not.toContain('봇짐이 너무 무거워요');
    expect(html).toContain('data-act="discard-back"');
    expect(html).toContain('2개');
    expect(html).toContain('(1/2 골랐어요)');
    expect(html).toContain('discard-away');
    expect(html).toContain('data-card='); // 시장 카드는 그대로 보인다
  });

  it('창을 내려도 버리기를 건너뛸 수 없다 (단계가 그대로)', () => {
    const g = discardState();
    expect(act(g, 0, { type: 'pass' }).ok).toBe(false);
    expect(act(g, 0, { type: 'take', gems: [0, 1, 2] }).ok).toBe(false);
    expect(act(g, 0, { type: 'discard', gems: [0, 1] }).ok).toBe(true);
  });

  it('TV(내 자리 없음)에는 버리기 창도 띠도 없다', () => {
    const html = gameHtml(discardState(), null, { ...emptyUi(), discardAway: true }, opts);
    expect(html).not.toContain('discard-bar');
    expect(html).not.toContain('data-act="discard-away"');
  });
});

describe('귀인 표시', () => {
  function withNobles(): GameState {
    const g = createGame(seats, 7);
    const mine = g.nobles[0];
    const theirs = g.nobles[1];
    g.nobles = g.nobles.slice(2);
    g.players[0].nobles = [mine];
    g.players[1].nobles = [theirs];
    g.log.push({ seat: 0, kind: 'noble', noble: mine });
    return g;
  }

  it('내 귀인 줄에 내가 영입한 귀인이 이름과 함께 보인다', () => {
    const html = gameHtml(withNobles(), 0, emptyUi(), opts);
    expect(html).toContain('class="me-nobles has"');
    expect(html).toContain('내 귀인');
  });

  it('귀인이 없으면 안내만 보인다', () => {
    const html = gameHtml(createGame(seats, 7), 0, emptyUi(), opts);
    expect(html).toContain('class="me-nobles"');
    expect(html).toContain('아직 없어요');
  });

  it('판 위에서 방문한 귀인은 주인 이름표가 붙고, 내 귀인과 남의 귀인이 다르다', () => {
    const html = gameHtml(withNobles(), 0, emptyUi(), opts);
    expect(html).toContain('noble visited mine');
    expect(html).toContain('→ 모모');
    expect(html.match(/noble visited/g)).toHaveLength(2);
  });

  it('TV에서는 모두 남의 귀인으로, 이름표에 주인 이름이 나온다', () => {
    const html = gameHtml(withNobles(), null, emptyUi(), opts);
    expect(html).not.toContain('visited mine');
    expect(html).toContain('→ 나나');
    expect(html).toContain('→ 모모');
  });

  it('기록에 누가 누구를 방문했는지 적는다', () => {
    const g = withNobles();
    const text = logText(g, g.log[g.log.length - 1]);
    expect(text).toContain('나나를 방문');
    expect(text).toContain('명성 +3');
  });
});

describe('결과 화면 AI 수준', () => {
  function overGame(people: Seat[], winners: number[]): GameState {
    const g = createGame(people, 7);
    g.phase = 'over';
    g.winners = winners;
    return g;
  }

  it('AI를 이긴 화면에 그 판의 AI 수준이 게임에서 쓰는 이름으로 나온다', () => {
    const hard = overGame(
      [
        { id: 'a', name: '나나', bot: false },
        { id: 'b', name: '모모', bot: true, level: 3 },
      ],
      [0],
    );
    const html = gameHtml(hard, 0, emptyUi(), opts);
    expect(html).toContain('이겼어요! 🎉');
    expect(html).toContain('AI 수준: 거상');

    const easy = overGame(
      [
        { id: 'a', name: '나나', bot: false },
        { id: 'b', name: '모모', bot: true, level: 1 },
      ],
      [0],
    );
    expect(gameHtml(easy, 0, emptyUi(), opts)).toContain('AI 수준: 보부상');

    const mid = overGame(
      [
        { id: 'a', name: '나나', bot: false },
        { id: 'b', name: '모모', bot: true, level: 2 },
      ],
      [0],
    );
    expect(gameHtml(mid, 0, emptyUi(), opts)).toContain('AI 수준: 객주');
  });

  it('AI 수준이 다르면 이름과 함께 각각 보여 준다', () => {
    const g = overGame(
      [
        { id: 'a', name: '나나', bot: false },
        { id: 'b', name: '모모', bot: true, level: 1 },
        { id: 'c', name: '토리', bot: true, level: 3 },
      ],
      [0],
    );
    const html = gameHtml(g, 0, emptyUi(), opts);
    expect(html).toContain('AI 수준: 모모 보부상 · 토리 거상');
  });

  it('AI 수준이 같으면 한 번만 보여 준다', () => {
    const g = overGame(
      [
        { id: 'a', name: '나나', bot: false },
        { id: 'b', name: '모모', bot: true, level: 2 },
        { id: 'c', name: '토리', bot: true, level: 2 },
      ],
      [0],
    );
    const html = gameHtml(g, 0, emptyUi(), opts);
    expect(html).toContain('AI 수준: 객주');
    expect(html).not.toContain('모모 객주');
  });

  it('사람끼리만 두면 AI 수준을 보여 주지 않는다', () => {
    const g = overGame(
      [
        { id: 'a', name: '나나', bot: false },
        { id: 'b', name: '모모', bot: false },
      ],
      [0],
    );
    expect(gameHtml(g, 0, emptyUi(), opts)).not.toContain('AI 수준');
  });

  it('내가 져도 AI가 있으면 그 판의 수준은 보여 준다', () => {
    const g = overGame(
      [
        { id: 'a', name: '나나', bot: false },
        { id: 'b', name: '모모', bot: true, level: 3 },
      ],
      [1],
    );
    const html = gameHtml(g, 0, emptyUi(), opts);
    expect(html).toContain('모모 승리');
    expect(html).toContain('AI 수준: 거상');
  });
});
