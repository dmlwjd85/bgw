import { orderFrom } from '../game/orders';
import { card, noble } from '../game/cards';
import type { GameState, LogEntry } from '../game/types';
import { THEME, gemName } from '../theme';
import { nobleName } from '../art';
import { closedWhy, provinceOf, rumor } from '../game/daehaengsu';
import { MASTER } from '../game/paths';
import { courtTitle, iGa, W } from '../game/world';

function josaIGa(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code % 28 ? '이' : '가';
}

function josaEulReul(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code % 28 ? '을' : '를';
}

export function cardLabel(id: string): string {
  const c = card(id);
  const pts = c.points ? ` ${c.points}점` : '';
  return `${THEME.tierNames[c.tier - 1]} ${gemName(c.color)}${pts} ${THEME.cardWord}`;
}

export function logText(state: GameState, entry: LogEntry): string {
  const who = state.players[entry.seat]?.name ?? '?';
  switch (entry.kind) {
    case 'take': {
      const names = entry.gems.map(gemName);
      return `${who}: ${THEME.token} ${names.join('·')} 가져옴`;
    }
    case 'reserve':
      return `${who}: ${entry.card ? cardLabel(entry.card) : `${THEME.tierNames[entry.tier - 1]} 더미 맨 위`} ${THEME.reserveWord}${entry.gold ? ` (+${THEME.gold})` : ''}`;
    case 'buy': {
      return `${who}: ${cardLabel(entry.card)} ${THEME.buyWord}`;
    }
    case 'sell':
      return `${who}: ${entry.gems.map(gemName).join('·')} 팔아 ${THEME.gold} ${entry.coins ?? 1}개`;
    case 'line':
      return `${who}: ${courtTitle(entry.court)}에게 줄대기 (명성 +${entry.fame})`;
    case 'event': {
      const r = rumor(entry.card);
      return `장날 · ${W().rumors[r.kind].name}: ${W().rumors[r.kind].text(gemName(r.color))}`;
    }
    case 'order':
      return `${who}: ${orderFrom(entry.id)} 의뢰 납품 (명성 +${entry.fame}${entry.coin ? `, ${THEME.gold} ${entry.coin}` : ''})`;
    case 'spread':
      return `${iGa(who)} 소문을 퍼뜨렸어요: ${W().rumors[rumor(entry.card).kind].name}`;
    case 'ban':
      return `${who}의 ${W().w.ban}: 한 바퀴 동안 ${gemName(entry.color)}${josaEulReul(gemName(entry.color))} 남이 못 받아요`;
    case 'stage':
      if (entry.stage === 'chaekmun') return `${who}: 팔포를 꼭 채워 ${THEME.gold} 1개`;
      if (entry.stage === 'simyang') return '눈보라! 이번 바퀴엔 물산을 1개만 받아요';
      if (entry.stage === 'yeolha') return '등불 잔치! 이번 바퀴엔 모든 귀인이 문을 열고, 줄을 대면 명성 1점 더';
      if (entry.stage === 'tsushima') return '순풍! 이번 바퀴엔 모두 두 번씩 두어요';
      return '가마가 열렸어요! 모두 청자 1개를 받아요';
    case 'share':
      return `${who}: ${entry.gems.map(gemName).join('·')} 나눔 (명성 +1)`;
    case 'mastered': {
      const m = MASTER.find((x) => x.id === entry.way);
      return m ? `${who}: ${m.name}의 길을 다시 밟음 (${state.mastered?.length ?? 0}/${state.path?.need ?? 0})` : '';
    }
    case 'tax':
      return `${who}: ${W().w.office} 세금으로 ${THEME.token} ${entry.gems.length}개`;
    case 'discard':
      return `${who}: ${THEME.token} ${entry.gems.length}개 내려놓음`;
    case 'noble':
      return `귀인 ${nobleName(entry.noble)}${josaIGa(nobleName(entry.noble))} ${who}${josaEulReul(who)} 방문 (명성 +${noble(entry.noble).points})`;
    case 'pass':
      return `${who}: 할 수 있는 게 없어 넘김`;
    case 'last':
      if (state.path && state.path.id !== 'crown') return `${iGa(who)} 먼저 닿았어요! 내게 남은 건 한 차례예요`;
      return state.variant === 'daehaengsu'
        ? `${iGa(who)} ${W().w.guild} 추천을 받았어요! 이번 바퀴가 마지막이에요`
        : `${who}가 ${state.goal}점! 이번 바퀴가 마지막이에요`;
    case 'prov': {
      const pv = provinceOf(entry.color);
      return `${who}: ${pv.name}(${pv.town}) 상인으로 시작 · ${gemName(entry.color)} 1개 덜 내요`;
    }
    case 'closing':
      return state.goal === 0 ? `${closedWhy(state)}! 이번 바퀴가 마지막이에요` : `${entry.round}바퀴째, ${W().w.closing}`;
    case 'rank':
      return `${iGa(who)} ${iGa(W().ranks[entry.rank])} 되었어요!`;
    case 'start':
      return W().w.start;
    case 'hold':
      return `${iGa(who)} 찜한 ${state.variant === 'daehaengsu' ? '계약' : '카드'} ${entry.left}장을 아직 들고 있어요. 다 처리할 때까지 한 바퀴 더!`;
    case 'drop':
      return `${who}: 찜한 ${cardLabel(entry.card)} 내려놓음`;
    case 'timeout':
      return `${who}의 시간이 다 돼서 자동으로 뒀어요`;
  }
}
