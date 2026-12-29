import { BALANCE_LINES, balanced, RANK_SHOPS, topShops } from '../game/daehaengsu';
import { isDhs, isEndless, points } from '../game/engine';
import { stageOf } from '../game/journey';
import { onPath, pathHave } from '../game/paths';
import type { GameState } from '../game/types';
import { iGa, W } from '../game/world';

/**
 * 진 까닭 (결과 창). 명성이 더 높은데도 지는 일이 있어서(고장의 길, 대행수 자격) 숫자만 보면 왜 졌는지 알 수 없다.
 * 첫 줄은 이긴 사람이 무엇을 했는지, 다음 줄은 내가 어디까지 왔는지.
 */
export function whyLost(state: GameState, me: number | null): string[] {
  if (me === null || !isDhs(state) || state.phase !== 'over' || !state.winners.length || state.winners.includes(me)) return [];
  const mine = state.players[me];
  const foe = state.players[state.winners[0]];
  const w = W().w;
  const quals = `${w.top} 가게 1곳과 ${w.court} ${BALANCE_LINES}명`;
  const rule = onPath(state, me);
  if (rule && state.stage) {
    const { unit, name: way } = stageOf(state.stage).path;
    const closer = state.closer !== undefined && state.closer !== me ? state.closer : null;
    const same = closer !== null ? onPath(state, closer) : null;
    const how = closer !== null && same
      ? `${iGa(state.players[closer].name)} ${unit} ${same.need}번을 먼저 채웠어요.`
      : closer !== null
        ? `${iGa(state.players[closer].name)} ${quals}을 갖추고 명성 ${state.goal}점을 먼저 채웠어요.`
        : rule.limit !== undefined && state.round >= rule.limit
          ? `정해진 ${rule.limit}바퀴가 다 지났어요.`
          : `${state.round}바퀴가 지나 장이 파했어요.`;
    const out = [how, `나는 ${unit} ${Math.min(pathHave(state, rule, me), rule.need)}/${rule.need}까지 왔어요.`];
    if (points(mine) >= points(foe)) out.push(`이 고장에서는 명성이 높아도 '${way}'을 먼저 끝내야 이겨요.`);
    return out;
  }
  if (!isEndless(state) && balanced(state, foe) && !balanced(state, mine)) {
    const lines = mine.lines?.length ?? 0;
    const noTop = topShops(mine) < 1;
    // 객주도 육의전 가게를 가질 수 있어서, 거상이 될 가게 수가 모자랄 수도 있다 (모자란 육의전 가게도 한 곳으로 친다)
    const shops = RANK_SHOPS[2] - mine.cards.length - (noTop ? 1 : 0);
    const lack = [noTop ? `${w.top} 가게 1곳` : '', lines < BALANCE_LINES ? `${w.court} ${BALANCE_LINES - lines}명` : '', shops > 0 ? `${iGa(W().ranks[2])} 될 가게 ${shops}곳` : ''].filter(Boolean).join(', ');
    return [`${iGa(foe.name)} ${W().hero} 자격(${quals})을 갖췄어요.`, `나는 자격에 ${iGa(lack)} 모자랐어요.${points(mine) > points(foe) ? ' 명성이 더 높아도 자격이 있는 사람이 이겨요.' : ''}`];
  }
  const gap = points(foe) - points(mine);
  if (gap > 0) return [`명성이 ${gap}점 모자랐어요.`];
  return ['명성은 같았지만, 남은 물산과 돈이 더 많은 사람이 이겼어요.'];
}
