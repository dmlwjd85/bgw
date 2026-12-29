import { shopsFull } from '../game/paths';
import { card } from '../game/cards';
import { act, bannedFor, bonuses, isDhs, overflow, payment, reserveLimit, shelf, tokenCount } from '../game/engine';
import { deedFirst, DEED_RANK, dhsNeed, eventFor, gateToll, goodsCount, RANK_LINES, RANK_SHOPS, rankOf, shopLocked, takeMax, taxLimit } from '../game/daehaengsu';
import { GOLD, type Color, type GameState, type Tier } from '../game/types';
import { THEME, gemName } from '../theme';
import { cardLabel } from './text';
import { euro, eunNeun, iGa, josa, W } from '../game/world';

/** "왜 안 돼요?" 팝업 내용 */
export interface Why {
  title: string;
  lines: string[];
  tip?: string;
}

const eun = eunNeun;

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
  if (state.phase === 'discard' && isDhs(state)) {
    return { title: '세금부터 바쳐요', lines: [`물산이 ${taxLimit(state, state.players[me])}개를 넘었어요. ${W().w.office}에 ${overflow(state, me)}개를 바쳐야 다음으로 넘어가요.`] };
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
  const inMarket = shelf(state).includes(id);
  if (!inMarket && !p.reserved.includes(id)) return { title: '들일 수 없는 가게예요', lines: ['진열된 가게나 내가 찜한 가게만 들일 수 있어요.'] };
  const dhs = isDhs(state);
  if (dhs && shopLocked(state, p, id)) {
    const [low, mid, high] = W().ranks;
    const top = W().w.top;
    const shops = `가게 ${RANK_SHOPS[1]}곳을 들여 ${iGa(mid)} 되면`;
    const deed = '계약해 두면 남이 못 가져가고, 들일 때 1개 깎아 줘요.';
    // 산해관은 점주부터 바로. 계약해 둔 가게는 객주가 되면 들인다 (여기까지 왔으면 아직 보부상)
    if (!deedFirst(state, p) || p.reserved.includes(id))
      return { title: `${top} 가게는 ${mid}부터`, lines: [`지금은 ${josa(low, '이에요', '예요')}. ${shops} ${p.reserved.includes(id) ? '계약해 둔 이' : top} 가게를 들일 수 있어요. (지금 ${p.cards.length}곳)`], tip: p.reserved.includes(id) ? undefined : deed };
    return {
      title: `${top} 가게는 계약부터`,
      lines: [
        rankOf(state, p) >= DEED_RANK ? `${eunNeun(mid)} 미리 계약해 둔 ${top} 가게만 들일 수 있어요. '계약'을 먼저 눌러 주세요.` : `지금은 ${josa(low, '이에요', '예요')}. 계약해 두면, ${shops} 들일 수 있어요.`,
        `가게 ${RANK_SHOPS[2]}곳 + ${W().w.court} ${RANK_LINES}명을 갖춰 ${iGa(high)} 되면 계약 없이 바로 들여요. (지금 가게 ${p.cards.length}곳 · 줄 ${p.lines?.length ?? 0}명)`,
      ],
      tip: deed,
    };
  }
  if (state.path && shopsFull(state, me)) {
    return { title: `가게는 ${state.path.cap}곳까지`, lines: ['이 고장에서는 가게를 더 들일 수 없어요. 남은 명성은 줄대기와 납품으로 쌓아야 해요.'], tip: '가게 하나하나를 명성이 높은 것으로 고르는 고장이에요.' };
  }
  if (dhs && payment(p, id, state)) return null;
  const b = bonuses(p);
  const after5 = dhs ? dhsNeed(state, p, id, null) : null;
  const short: string[] = [];
  let missing = 0;
  c.cost.forEach((need, col) => {
    if (!need) return;
    const after = after5 ? after5[col] : Math.max(0, need - b[col]);
    const lack = after - p.tokens[col];
    if (lack > 0) {
      missing += lack;
      const price = dhs && eventFor(state, p, 'dro') === col ? 1 : 0;
      const parts = [`필요 ${need}${price > 0 ? ` (시세 +${price})` : price < 0 ? ` (시세 ${price})` : ''}`];
      const disc = b[col] + (dhs && p.prov === col ? 1 : 0);
      if (disc) parts.push(`할인 ${disc}`);
      parts.push(`가진 물산 ${p.tokens[col]}`);
      short.push(`${gemName(col)} ${lack}개 모자라요 (${parts.join(' · ')})`);
    }
  });
  const toll = dhs ? gateToll(state, id) : 0; // 산해관 통행세
  if (missing + toll <= p.tokens[GOLD]) return null;
  const lines = [...short];
  if (toll) lines.push(`통행세로 ${THEME.gold} ${toll}개도 있어야 해요.`);
  if (p.tokens[GOLD]) lines.push(`${THEME.gold} ${p.tokens[GOLD]}개로 메워도 ${missing + toll - p.tokens[GOLD]}개가 더 필요해요.`);
  return {
    title: `${cardLabel(id)}: 아직 못 들여요`,
    lines,
    tip: dhs
      ? p.reserved.length < reserveLimit(state, p) && inMarket
        ? `계약해 두면 남이 못 가져가고, 들일 때 1개 깎아 줘요. 남는 물산 2개를 팔면 ${W().coin} 1개.`
        : `물산을 더 모으거나, 남는 물산을 팔아 ${euro(W().coin)} 메워 보세요.`
      : p.reserved.length < reserveLimit(state, p) && inMarket
        ? `물산을 더 모으거나, 남이 먼저 들이지 못하게 찜해 두세요. 찜하면 ${THEME.gold}도 1개 받아요.`
        : '물산을 더 모아 오면 들일 수 있어요.',
  };
}

export function whyNotReserve(state: GameState, me: number, tier?: Tier): Why | null {
  const now = whyNotNow(state, me);
  if (now) return now;
  const p = state.players[me];
  const limit = reserveLimit(state, p);
  if (isDhs(state) && tier) return { title: '계약은 펼쳐진 가게로만', lines: ['더미 속 가게와는 계약할 수 없어요.'] };
  if (p.reserved.length >= limit) {
    if (isDhs(state)) return { title: `계약증은 ${limit}장까지예요`, lines: [`이미 ${p.reserved.length}장을 갖고 있어요.`], tip: '계약한 가게를 들이면 자리가 생겨요.' };
    return {
      title: `찜은 ${limit}곳까지예요`,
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
  if (g === GOLD && isDhs(state)) {
    return { title: `${eun(THEME.gold)} 그냥 못 받아요`, lines: [`남는 물산 2개를 팔면 ${W().coin} 1개를 받아요 (내 칸 팔기).`, `${eunNeun(W().coin)} 아무 물산 대신 낼 수 있어요.`] };
  }
  if (isDhs(state) && me !== null && bannedFor(state, me, g)) {
    return { title: `${iGa(W().w.ban)} 걸린 물산이에요`, lines: [`${state.players[state.ban!.seat].name}의 ${W().w.top} 특권으로 지금은 ${josa(gemName(g), '을', '를')} 받을 수 없어요.`], tip: `${state.players[state.ban!.seat].name}의 차례가 돌아오면 풀려요.` };
  }
  if (isDhs(state) && me !== null && eventFor(state, state.players[me], 'sink') === g) {
    return { title: W().rumors.sink.name, lines: [`이번 바퀴엔 ${josa(gemName(g), '을', '를')} 받을 수 없어요.`], tip: '다음 바퀴엔 다시 들어와요.' };
  }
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
  if (isDhs(state)) {
    const cap = me !== null ? takeMax(state, state.players[me]) : 2;
    if (picks.length >= cap) return { title: `한 번에 ${cap}개까지예요`, lines: [cap === 3 ? `${eunNeun(W().ranks[0])} 발품으로 서로 다른 물산을 3개까지 받아요.` : `${W().ranks[1]}부터는 물산을 2개까지 받아요.`], tip: '고른 걸 다시 누르면 빠져요.' };
    return null;
  }
  if (picks.length >= 3) return { title: '한 번에 3개까지예요', lines: ['서로 다른 물산 3개를 이미 골랐어요.'], tip: '고른 걸 다시 누르면 빠져요.' };
  return null;
}

/** 가져오기를 눌렀는데 규칙에 안 맞을 때: 무엇이 틀렸고 어떻게 고치는지 */
export function whyNotTake(state: GameState, me: number, picks: Color[]): Why | null {
  const now = whyNotNow(state, me);
  if (now) return now;
  if (isDhs(state)) {
    if (!picks.length) return { title: '물산을 골라 주세요', lines: [`서로 다른 것 1~2개(${eunNeun(W().ranks[0])} 3개까지), 또는 같은 것 2개(4개 이상 남았을 때)를 받아요.`] };
    const r = act(state, me, { type: 'take', gems: picks });
    return r.ok ? null : { title: '이렇게는 못 받아요', lines: [r.error ?? '규칙에 안 맞아요.'] };
  }
  const rule = '물산은 서로 다른 것 1~3개, 또는 같은 것 2개를 가져와요.';
  if (!picks.length) return { title: '물산을 골라 주세요', lines: [rule] };
  const kinds = new Set(picks);
  if (picks.length === 2 && kinds.size === 1) {
    const g = picks[0];
    if (state.bank[g] < 4) {
      return {
        title: `${gemName(g)} 2개는 못 가져와요`,
        lines: [`같은 물산 2개는 그 물산이 4개 이상 남았을 때만 돼요.`, `지금 ${eun(gemName(g))} ${state.bank[g]}개 남았어요.`],
        tip: '서로 다른 물산으로 바꿔 골라 보세요(1~3개).',
      };
    }
    return null;
  }
  return null;
}

export function whyNotDiscard(state: GameState, me: number, chosen: number): Why | null {
  const need = overflow(state, me);
  if (chosen === need) return null;
  if (isDhs(state)) {
    return chosen < need
      ? { title: `${need - chosen}개 더 골라 주세요`, lines: [`물산 ${goodsCount(state.players[me])}개 · 세금으로 ${need}개를 바쳐야 해요.`] }
      : { title: '너무 많이 골랐어요', lines: [`${need}개만 바치면 돼요.`], tip: '다시를 눌러 처음부터 골라 주세요.' };
  }
  return chosen < need
    ? { title: `${need - chosen}개 더 골라 주세요`, lines: [`봇짐에 ${tokenCount(state.players[me])}개가 있어요. 10개가 되게 ${need}개를 내려놓아야 해요.`] }
    : { title: '너무 많이 골랐어요', lines: [`${need}개만 내려놓으면 돼요.`], tip: '다시를 눌러 처음부터 골라 주세요.' };
}

/** 엔진이 막았는데 이유를 따로 못 찾았을 때 */
export function whyFromError(error: string): Why {
  return { title: '할 수 없어요', lines: [error] };
}
