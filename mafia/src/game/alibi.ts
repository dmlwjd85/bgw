import { randomFor, shuffled, trails, type Mystery } from './casebook';
import { privateFindings } from './case-memory';
import { levels } from './solo-level';
import type { GameState } from './types';

/**
 * 아침마다 오는 쪽지 하나. 마피아가 복도를 지날 때 어느 방에 있었는지 적혀 있고,
 * 말한 방이 쪽지와 맞는 한 사람은 확실히 마피아가 아니다.
 * 나머지 사람은 아무것도 밝혀지지 않는다(수상하다는 뜻이 아니다).
 */
export interface Alibi {
  day: number; room: number; hint: number; from?: number;
  /** 만나 볼 사람들과 각자 있었다고 한 방(같은 순서). */
  seats: number[]; said: number[]; clear: number;
  /** 쪽지와 다르다고 확인한 사람. */
  checked: number[];
  /** cleared: 모두에게 알림(시민 편). hidden: 쪽지를 숨김(내가 마피아). */
  result?: 'cleared' | 'hidden';
}

export const ROOM_TRAIL = 1;
export const roomName = (room: number) => trails[ROOM_TRAIL][4].split('|')[room];
/** 방 이름을 말하지 않는 단서. 다른 방과 헷갈리지 않는 것만 적는다. */
export const roomHints = [
  ['책장 넘기는 소리가 났어요.', '오래된 책 냄새가 가득했어요.', '높은 책장 앞 사다리가 삐걱거렸어요.'],
  ['젖은 흙냄새가 났어요.', '화분에 물 주는 소리가 났어요.', '유리 천장에 빗방울이 떨어졌어요.'],
  ['접시 부딪치는 소리가 났어요.', '갓 구운 빵 냄새가 났어요.', '포크가 바닥에 떨어졌어요.'],
  ['피아노 소리가 들렸어요.', '바이올린 줄이 툭 끊어졌어요.', '메트로놈이 똑딱거렸어요.'],
  ['푹신한 소파가 삐걱거렸어요.', '손님에게 차를 따르는 소리가 났어요.', '손님용 방명록이 펼쳐져 있었어요.'],
  ['벽에 걸린 액자가 흔들렸어요.', '물감 냄새가 났어요.', '그림을 덮은 천이 스르륵 떨어졌어요.'],
] as const;

export const cleared = (m?: Mystery | null) => (m?.alibis ?? []).flatMap((a) => (a.result === 'cleared' ? [a.clear] : []));
export const buried = (m?: Mystery | null) => (m?.alibis ?? []).flatMap((a) => (a.result === 'hidden' ? [a.clear] : []));

export function currentAlibi(s: GameState): Alibi | undefined {
  const last = s.secret.mystery?.alibis?.at(-1);
  return last?.day === s.public.day ? last : undefined;
}

/** 둘째 날부터 아침마다. 휴머노이드는 날마다 누명을 벗는 일이 따로 있어 쪽지가 오지 않는다. */
export function beginAlibi(s: GameState) {
  const m = s.secret.mystery, day = s.public.day;
  if (!m || m.plan.level === 'humanoid' || day < 2 || !s.public.seats[0].alive || currentAlibi(s)) return;
  const living = m.actors.filter((i) => s.public.seats[i].alive);
  const known = new Set([...cleared(m), ...buried(m), ...privateFindings(s, 0).clear]);
  const honest = living.filter((i) => s.secret.roles[i] !== 'mafia');
  const fresh = honest.filter((i) => !known.has(i));
  if (!fresh.length) return;
  const rng = randomFor(m.plan.seed ^ Math.imul(day, 0x51ed270b));
  const clear = shuffled(fresh, rng)[0];
  const size = levels[m.plan.level ?? 'normal'].letters;
  const rest = shuffled(living.filter((i) => i !== clear && !known.has(i)), rng);
  if (!rest.length) return;
  const seats = shuffled([clear, ...rest.slice(0, size - 1)], rng);
  const rooms = shuffled([0, 1, 2, 3, 4, 5], rng);
  const room = rooms[0];
  let other = 1;
  const from = s.secret.highlights?.filter((h) => h.kind === 'death' && h.day === day).at(-1)?.seat;
  (m.alibis ??= []).push({
    day, room, hint: Math.floor(rng() * roomHints[room].length), seats, clear, checked: [],
    said: seats.map((i) => (i === clear ? room : rooms[other++])),
    ...(from ? { from } : {}),
  });
}
