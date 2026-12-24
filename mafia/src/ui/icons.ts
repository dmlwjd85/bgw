import { ART } from '../assets';
import { effectiveIcon, ICON_COUNT } from '../game/engine';
import type { PublicState } from '../game/types';

/** 번호 1~30. 홀수는 남자, 짝수는 여자 도트 초상화다. 그림 속에는 글자가 없어서 화면에서 이 이름을 붙인다. */
export const ICON_NAMES = [
  '집사', '메이드', '탐정', '수녀', '학생', '여학생', '요리사', '제빵사', '의사', '꽃집 주인',
  '선원', '점쟁이', '화가', '교장 선생님', '노병', '책벌레', '귀족', '정비공', '사서', '여의사',
  '소매치기', '바이올린 연주자', '권투 선수', '가수', '할아버지', '비행사', '트럼펫 연주자', '할머니', '어부', '선생님',
] as const;

export function iconName(id: number): string {
  return ICON_NAMES[id - 1] ?? `${id}`;
}

export function iconImage(id: number): string {
  const index = Math.min(ICON_COUNT, Math.max(1, id)) - 1;
  return ART.icons[index] ?? ART.icons[0];
}

export function seatIcon(seat: { icon?: number }, index: number): string {
  return iconImage(effectiveIcon(seat, index));
}

/** 의심을 몰아붙이는 말(이 말을 들은 사람이 긴장한다). */
const HIT_TAGS = ['accuse', 'police-mafia', 'agree', 'band', 'intent', 'ask'];

/**
 * 표정이 살아 있는 초상화. 방금 말한 사람은 입을 벌렸다 닫았다 하고(말하는 얼굴과 번갈아),
 * 방금 지목당했거나 당황했거나 물음표가 2개 이상 붙은 사람은 땀 흘리는 얼굴이 된다.
 */
export function faceHtml(pub: PublicState | null, seat: { icon?: number }, index: number, now = Date.now()): string {
  const id = Math.min(ICON_COUNT, Math.max(1, effectiveIcon(seat, index))) - 1;
  const base = ART.icons[id] ?? ART.icons[0];
  if (!pub || (pub.phase !== 'day' && pub.phase !== 'vote' && pub.phase !== 'morning' && pub.phase !== 'reveal')) {
    return `<span class="face"><img src="${base}" alt=""></span>`;
  }
  const today = (pub.botTalk ?? []).filter((line) => line.key.endsWith(`:${pub.day}`) && now - line.at < 9000);
  const mine = [...today].reverse().find((line) => line.seat === index);
  const talking = mine != null && (pub.phase !== 'day' || mine === today.at(-1)) && now - mine.at < Math.min(4200, 1400 + mine.text.length * 55);
  const hit = today.some((line) => line.to === index && line.seat !== index && now - line.at < 6500 && HIT_TAGS.includes(line.tag ?? ''));
  const flustered = mine?.tag === 'fluster' && now - mine.at < 7000;
  const marked = (pub.suspectCounts?.[index] ?? 0) >= 2;
  const worried = !talking && (hit || flustered || marked);
  const face = worried ? (ART.iconsWorry[id] ?? base) : base;
  const talk = talking ? `<img class="face-talk" src="${ART.iconsTalk[id] ?? base}" alt="">` : '';
  return `<span class="face ${talking ? 'is-talking' : ''} ${worried ? 'is-worried' : ''}"><img src="${face}" alt="">${talk}</span>`;
}
