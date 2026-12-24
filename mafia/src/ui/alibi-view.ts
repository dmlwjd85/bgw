import { currentAlibi, roomHints, roomName, ROOM_TRAIL, type Alibi } from '../game/alibi';
import type { GameState } from '../game/types';
import { clueArt } from './clue-art';
import { esc } from './text';
import { seatIcon } from './icons';

/** 아직 만나 보지 않은 첫 사람. */
export const nextWitness = (a: Alibi) => a.seats.find((i) => !a.checked.includes(i)) ?? a.seats[0];

/** 아침 쪽지: 왼쪽은 그 사람이 있었다고 한 방, 오른쪽은 쪽지. '두 장 비교'와 같은 모양이다. */
export function alibiView(s: GameState, selected: number) {
  const a = currentAlibi(s);
  if (!a) return '';
  const m = s.secret.mystery!, evil = s.secret.roles[0] === 'mafia', easy = m.plan.level === 'easy';
  const name = (i: number) => esc(s.public.seats[i].name);
  const img = (i: number) => '<img src="' + seatIcon(s.public.seats[i], i) + '" alt="">';
  const source = a.from ? name(a.from) + ' 님이 마지막으로 남긴 쪽지' : '집사의 순찰 기록';
  if (a.result) return '<section class="proof alibi is-done"><small>' + source + '</small>' +
    '<figure>' + img(a.clear) + clueArt(ROOM_TRAIL, a.room) + '</figure>' +
    '<h3>' + (evil ? '쪽지를 숨겼어요' : name(a.clear) + ' 님은 결백해요!') + '</h3>' +
    '<p>' + (evil ? name(a.clear) + ' 님은 이제 결백을 밝힐 수 없어요. 오늘은 그쪽으로 의심을 돌려 봐요.'
      : '그 시각 ' + roomName(a.room) + '에 있었어요. 이제 남은 사람만 살펴봐요.') + '</p></section>';
  const i = a.seats.includes(selected) ? selected : nextWitness(a);
  const room = a.said[a.seats.indexOf(i)], gone = a.checked.includes(i);
  const button = (key: string, label: string) => '<button type="button" class="case-gold" data-file="' + key + '">' + label + '</button>';
  const rest = a.seats.filter((j) => !a.checked.includes(j));
  return '<section class="proof alibi">' +
    '<p class="case-lead">' + (evil
      ? '이 쪽지가 알려지면 한 사람의 결백이 밝혀져요. 누구 이야기인지 찾아 <b>먼저 숨겨요.</b>'
      : '마피아가 복도를 지날 때 <b>이 방에 있던 사람은 마피아가 아니에요.</b>') + '</p>' +
    '<div class="proof-people" style="--n:' + a.seats.length + '">' + a.seats.map((j) => '<button type="button" data-file="guest-' + j + '" class="' + (j === i ? 'chosen' : '') + '" aria-pressed="' + (j === i) + '">' + img(j) +
      '<span>' + name(j) + '</span><small>' + (a.checked.includes(j) ? '다른 방' : j === i ? '확인 중' : '아직') + '</small></button>').join('') + '</div>' +
    '<h3>' + (gone ? name(i) + ' 님은 다른 방에 있었어요' : '쪽지에 나온 방인가요?') + '</h3>' +
    '<div class="proof-pair"><span class="proof-card">' + clueArt(ROOM_TRAIL, room) + '<small>' + name(i) + ' 님이 있었던 곳</small><b>' + roomName(room) + '</b></span>' +
    '<i aria-hidden="true">' + (gone ? '≠' : '?') + '</i>' +
    '<span class="proof-card is-letter">' + (easy ? clueArt(ROOM_TRAIL, a.room) : '<i class="relic letter" aria-hidden="true"></i>') + '<small>' + source + '</small><b>' + (easy ? roomName(a.room) : roomHints[a.room][a.hint]) + '</b></span></div>' +
    (gone ? '<p class="proof-quote">쪽지와 다르다고 수상한 건 아니에요.</p>' + button('guest-' + rest[0], '다음은 ' + name(rest[0]) + ' 님 →')
      : '<div class="case-choices proof-judge">' + button('room-' + i + '-yes', '같아요') + button('room-' + i + '-no', '달라요') + '</div>') +
    '</section>';
}
