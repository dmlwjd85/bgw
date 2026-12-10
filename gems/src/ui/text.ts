import { card, noble } from '../game/cards';
import type { GameState, LogEntry } from '../game/types';
import { THEME, gemName } from '../theme';
import { nobleName } from '../art';
import { closedWhy, court, provinceOf, rumor, RUMOR_INFO } from '../game/daehaengsu';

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
      const friend = entry.partner !== undefined ? state.players[entry.partner]?.name : null;
      return `${who}: ${cardLabel(entry.card)} ${THEME.buyWord}${friend ? ` (동업 · ${friend} 명성 +1)` : ''}`;
    }
    case 'sell':
      return `${who}: ${entry.gems.map(gemName).join('·')} 팔아 ${THEME.gold} 1개`;
    case 'line':
      return `${who}: ${court(entry.court).title}에게 줄대기 (명성 +${entry.fame})`;
    case 'event': {
      const r = rumor(entry.card);
      return `장날 · ${RUMOR_INFO[r.kind].name}: ${RUMOR_INFO[r.kind].text(gemName(r.color))}`;
    }
    case 'tax':
      return `${who}: 관아 세금으로 ${THEME.token} ${entry.gems.length}개`;
    case 'discard':
      return `${who}: ${THEME.token} ${entry.gems.length}개 내려놓음`;
    case 'noble':
      return `귀인 ${nobleName(entry.noble)}${josaIGa(nobleName(entry.noble))} ${who}${josaEulReul(who)} 방문 (명성 +${noble(entry.noble).points})`;
    case 'pass':
      return `${who}: 할 수 있는 게 없어 넘김`;
    case 'last':
      return state.variant === 'daehaengsu'
        ? `${who}${josaIGa(who)} 육의전 추천을 받았어요! 이번 바퀴가 마지막이에요`
        : `${who}가 ${state.goal}점! 이번 바퀴가 마지막이에요`;
    case 'prov': {
      const pv = provinceOf(entry.color);
      return `${who}: ${pv.name}(${pv.town}) 상인으로 시작 · ${gemName(entry.color)} 1개 덜 내요`;
    }
    case 'closing':
      return state.goal === 0 ? `${closedWhy(state)}! 이번 바퀴가 마지막이에요` : `${entry.round}바퀴째, 해가 저물어 장이 파해요! 이번 바퀴가 마지막이에요`;
    case 'hold':
      return `${who}${josaIGa(who)} 찜한 ${state.variant === 'daehaengsu' ? '계약' : '카드'} ${entry.left}장을 아직 들고 있어요. 다 처리할 때까지 한 바퀴 더!`;
    case 'drop':
      return `${who}: 찜한 ${cardLabel(entry.card)} 내려놓음`;
    case 'timeout':
      return `${who}의 시간이 다 돼서 자동으로 뒀어요`;
  }
}
