import { card } from '../game/cards';
import { bonuses, overflow, RESERVE_LIMIT, tokenCount } from '../game/engine';
import { GOLD, type Color, type GameState, type Tier } from '../game/types';
import { THEME, gemName } from '../theme';
import { cardLabel } from './text';

/** "왜 안 돼요?" 팝업 내용 */
export interface Why {
  title: string;
  lines: string[];
  tip?: string;
}

export const josa = (word: string, withBatchim: string, without: string) => {
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return word + without;
  return word + ((last - 0xac00) % 28 ? withBatchim : without);
};

const eun = (w: string) => josa(w, '은', '는');

/** 차례·단계 때문에 막힌 거면 그 이유 */
export function whyNotNow(state: GameState, me: number | null): Why | null {
  if (me === null) return null;
  if (state.phase === 'over') return { title: '판이 끝났어요', lines: ['결과 창에서 한 판 더 하거나 나갈 수 있어요.'] };
  if (state.turn !== me) {
    const who = state.players[state.turn];
    return {
      title: '아직 내 차례가 아니에요',
      lines: [`지금은 ${josa(who.name, '이', '가')} 두는 중이에요.`],
      tip: who.bot ? 'AI는 금방 둬요. 위쪽 이름표가 빛나면 내 차례예요.' : '위쪽 이름표가 빛나면 내 차례예요.',
    };
  }
  if (state.phase === 'discard') {
    return { title: '봇짐부터 정리해요', lines: [`물산이 10개를 넘었어요. ${overflow(state, me)}개를 내려놓아야 다음으로 넘어가요.`] };
  }
  if (state.phase === 'noble') return { title: `${josa(THEME.nobleWord, '을', '를')} 먼저 골라 주세요`, lines: ['찾아온 귀인 가운데 한 명을 모셔야 차례가 끝나요.'] };
  return null;
}

/** 가게를 왜 못 들이나: 모자란 물산을 하나하나 */
export function whyNotBuy(state: GameState, me: number, id: string): Why | null {
  const now = whyNotNow(state, me);
  if (now) return now;
  const p = state.players[me];
  const c = card(id);
  const inMarket = state.market.flat().includes(id);
  if (!inMarket && !p.reserved.includes(id)) return { title: '들일 수 없는 가게예요', lines: ['진열된 가게나 내가 찜한 가게만 들일 수 있어요.'] };
  const b = bonuses(p);
  const short: string[] = [];
  let missing = 0;
  c.cost.forEach((need, col) => {
    if (!need) return;
    const after = Math.max(0, need - b[col]);
    const lack = after - p.tokens[col];
    if (lack > 0) {
      missing += lack;
      const parts = [`필요 ${need}`];
      if (b[col]) parts.push(`할인 ${b[col]}`);
      parts.push(`가진 물산 ${p.tokens[col]}`);
      short.push(`${gemName(col)} ${lack}개 모자라요 (${parts.join(' · ')})`);
    }
  });
  if (missing <= p.tokens[GOLD]) return null;
  const lines = [...short];
  if (p.tokens[GOLD]) lines.push(`${THEME.gold} ${p.tokens[GOLD]}개로 메워도 ${missing - p.tokens[GOLD]}개가 더 필요해요.`);
  return {
    title: `${cardLabel(id)}: 아직 못 들여요`,
    lines,
    tip:
      p.reserved.length < RESERVE_LIMIT && inMarket
        ? `물산을 더 모으거나, 남이 먼저 들이지 못하게 찜해 두세요. 찜하면 ${THEME.gold}도 1개 받아요.`
        : '물산을 더 모아 오면 들일 수 있어요.',
  };
}

export function whyNotReserve(state: GameState, me: number, tier?: Tier): Why | null {
  const now = whyNotNow(state, me);
  if (now) return now;
  const p = state.players[me];
  if (p.reserved.length >= RESERVE_LIMIT) {
    return {
      title: `찜은 ${RESERVE_LIMIT}곳까지예요`,
      lines: [`이미 ${p.reserved.length}곳을 찜했어요.`],
      tip: '찜한 가게를 하나 들이면 자리가 생겨요. 찜한 가게는 내 칸 아래에 있어요.',
    };
  }
  if (tier && !state.decks[tier - 1].length) return { title: '더미가 비었어요', lines: [`${THEME.tierNames[tier - 1]} 더미에 남은 가게가 없어요.`] };
  return null;
}

/** 물산 더미를 눌렀는데 못 고를 때 */
export function whyNotPick(state: GameState, me: number | null, g: number, picks: Color[]): Why | null {
  const now = whyNotNow(state, me);
  if (now) return now;
  if (g === GOLD) {
    return {
      title: `${eun(THEME.gold)} 그냥 못 가져와요`,
      lines: [`${eun(THEME.gold)} 가게를 찜할 때 1개씩 받아요.`, '가게를 들일 때 아무 물산 대신 낼 수 있어요.'],
    };
  }
  // 이미 고른 걸 다시 누르면 빼거나 2개로 바꾸는 것 — 막지 않는다
  if (picks.includes(g as Color)) return null;
  const left = state.bank[g] - picks.filter((x) => x === g).length;
  if (left <= 0) {
    return state.bank[g] <= 0
      ? { title: `${gemName(g)} 더미가 비었어요`, lines: ['누가 가게를 들이며 물산을 내면 다시 채워져요.'], tip: '다른 물산을 골라 보세요.' }
      : { title: `${eun(gemName(g))} 더 못 골라요`, lines: ['남은 걸 다 골랐어요.'] };
  }
  if (picks.length >= 3) return { title: '한 번에 3개까지예요', lines: ['서로 다른 물산 3개를 이미 골랐어요.'], tip: '고른 걸 다시 누르면 빠져요.' };
  return null;
}

/** 가져오기를 눌렀는데 규칙에 안 맞을 때: 무엇이 틀렸고 어떻게 고치는지 */
export function whyNotTake(state: GameState, me: number, picks: Color[]): Why | null {
  const now = whyNotNow(state, me);
  if (now) return now;
  const rule = '물산은 서로 다른 것 3개, 또는 같은 것 2개를 가져와요.';
  if (!picks.length) return { title: '물산을 골라 주세요', lines: [rule] };
  const kinds = new Set(picks);
  if (picks.length === 2 && kinds.size === 1) {
    const g = picks[0];
    if (state.bank[g] < 4) {
      return {
        title: `${gemName(g)} 2개는 못 가져와요`,
        lines: [`같은 물산 2개는 그 물산이 4개 이상 남았을 때만 돼요.`, `지금 ${eun(gemName(g))} ${state.bank[g]}개 남았어요.`],
        tip: '서로 다른 물산 3개로 바꿔 골라 보세요.',
      };
    }
    return null;
  }
  const avail = ([0, 1, 2, 3, 4] as Color[]).filter((c) => state.bank[c] > 0).length;
  if (picks.length < 3 && avail > picks.length) {
    return {
      title: `${3 - picks.length}개 더 골라 주세요`,
      lines: [rule, `아직 남은 물산이 ${avail}가지라 서로 다른 것 3개를 채워야 해요.`],
      tip: picks.length === 1 ? '같은 걸 한 번 더 누르면 같은 것 2개가 돼요.' : undefined,
    };
  }
  return null;
}

export function whyNotDiscard(state: GameState, me: number, chosen: number): Why | null {
  const need = overflow(state, me);
  if (chosen === need) return null;
  return chosen < need
    ? { title: `${need - chosen}개 더 골라 주세요`, lines: [`봇짐에 ${tokenCount(state.players[me])}개가 있어요. 10개가 되게 ${need}개를 내려놓아야 해요.`] }
    : { title: '너무 많이 골랐어요', lines: [`${need}개만 내려놓으면 돼요.`], tip: '다시를 눌러 처음부터 골라 주세요.' };
}

/** 엔진이 막았는데 이유를 따로 못 찾았을 때 */
export function whyFromError(error: string): Why {
  return { title: '할 수 없어요', lines: [error] };
}
