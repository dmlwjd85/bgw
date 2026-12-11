import type { RoleId } from './roles';
import type { Investigation, MorningCard, PrivateState } from './types';

/** 확인 신호. 투표 기권과 같은 -1이며, 규칙의 actions/target 최솟값을 그대로 쓴다. */
export const NIGHT_CONFIRM_TARGET = -1;

/** 교실 TV가 밤에 한 번만 보여 주는 자막. */
export const NIGHT_CAPTION = '마피아가 희생자를 물색하고 있습니다…';

/**
 * 직업마다 다른 짧은 제목. 화면 상자 크기는 같고, 글자 수만 비슷하게 맞춘다.
 * 마피아·의사·경찰·시민 모두 같은 자리 격자와 확인 단추를 쓴다.
 */
export const NIGHT_PROMPT: Record<RoleId, string> = {
  mafia: '제거할 사람',
  doctor: '지킬 사람',
  police: '조사할 사람',
  lawyer: '의심가는 사람',
  detective: '대조할 두 명',
  avenger: '의심가는 사람',
  citizen: '의심가는 사람',
};

export function nightPromptOf(role: RoleId | null | undefined): string {
  if (!role) return NIGHT_PROMPT.citizen;
  return NIGHT_PROMPT[role] ?? NIGHT_PROMPT.citizen;
}

export function nightActKind(role: RoleId | null | undefined): PrivateState['actKind'] {
  if (role === 'mafia') return 'kill';
  if (role === 'doctor') return 'protect';
  if (role === 'police' || role === 'detective') return 'investigate';
  if (role === 'citizen') return 'ack';
  return 'ack';
}

function shuffleInPlace<T>(items: T[], rng: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

/**
 * 살아 있는 마피아 지목을 다수결로 합친다.
 * 자기 자신 지목과 죽은·빈 자리는 세지 않는다.
 * 동점이면 그 안에서 rng로 하나 고른다. 지목이 없으면 null.
 */
export function resolveMafiaTarget(
  picks: Array<number | null | undefined>,
  mafiaSeats: number[],
  living: ReadonlySet<number>,
  rng: () => number,
): number | null {
  const tally = new Map<number, number>();
  for (const seat of mafiaSeats) {
    if (!living.has(seat)) continue;
    const target = picks[seat];
    if (target == null || !living.has(target) || target === seat) continue;
    tally.set(target, (tally.get(target) ?? 0) + 1);
  }
  let max = 0;
  for (const count of tally.values()) max = Math.max(max, count);
  if (max <= 0) return null;
  const leaders = [...tally.keys()].filter((seat) => tally.get(seat) === max).sort((a, b) => a - b);
  if (leaders.length === 1) return leaders[0];
  return shuffleInPlace(leaders, rng)[0] ?? null;
}

/**
 * 의사가 지목을 지켰으면 true.
 * 바로 앞 밤에 지킨 사람과 같으면 이번 밤은 실패로 본다.
 */
export function doctorSavedTarget(
  picks: Array<number | null | undefined>,
  doctorSeats: number[],
  doctorLast: Array<number | null | undefined>,
  target: number | null,
  living: ReadonlySet<number>,
): boolean {
  if (target == null || !living.has(target)) return false;
  return doctorSeats.some((seat) => {
    if (!living.has(seat)) return false;
    const pick = picks[seat];
    if (pick !== target) return false;
    return doctorLast[seat] !== pick;
  });
}

/** 경찰 조사는 밤이 끝날 때 한 번에 기록한다. 자기 자신은 조사로 세지 않는다. */
export function policeInvestigations(
  picks: Array<number | null | undefined>,
  policeSeats: number[],
  roles: Array<RoleId | null | undefined>,
  living: ReadonlySet<number>,
  day: number,
  /** 대부 자리. 경찰 조사에는 시민으로 나온다. */
  godfather: number | null = null,
): Investigation[] {
  const rows: Investigation[] = [];
  for (const seat of policeSeats) {
    if (!living.has(seat)) continue;
    const target = picks[seat];
    if (target == null || !living.has(target) || target === seat) continue;
    rows.push({
      seat,
      target,
      mafia: roles[target] === 'mafia' && target !== godfather,
      day,
    });
  }
  return rows;
}

const MORNING_TITLE = '아침 보고';
const MORNING_KICKER = '밤이 지났습니다.';
const MORNING_NEUTRAL = '특이 사항 없음';

const NIGHT_CARD_TITLE = '밤 보고';
const NIGHT_CARD_KICKER = '선택이 기록되었습니다.';

/** 탐정 조사: 두 사람이 같은 편인지(대부도 진짜 편으로 나온다). */
export function sameTeam(roles: Array<RoleId | null | undefined>, a: number, b: number): boolean {
  return (roles[a] === 'mafia') === (roles[b] === 'mafia');
}

export function nightCardDetailOf(args: {
  role: RoleId | null | undefined;
  targetSeat: number | null;
  mafia: boolean;
  /** 탐정: 두 번째로 고른 자리와 같은 편 여부. */
  second?: number | null;
  same?: boolean;
  /** 탐정: 고른 두 사람의 이름(없으면 자리 번호로 적는다). */
  names?: [string, string] | null;
}): string {
  if (args.role === 'mafia') return '지목 완료';
  if (args.role === 'detective') {
    if (args.targetSeat == null || args.second == null) return '조사 결과 없음';
    const [a, b] = args.names ?? [`${args.targetSeat + 1}번`, `${args.second + 1}번`];
    return `${a} ${args.same ? '＝' : '≠'} ${b} · ${args.same ? '같은 편' : '다른 편'}`;
  }
  if (args.role === 'doctor') return '보호 완료';
  if (args.role === 'citizen' || args.role === 'lawyer' || args.role === 'avenger') return '의심 기록 완료';
  if (args.role === 'police') {
    if (args.targetSeat == null) return '조사 결과 없음';
    return `${args.targetSeat + 1}번 · ${args.mafia ? '마피아' : '시민'}`;
  }
  return '의심 기록 완료';
}

/**
 * 확인 직후 살아 있는 모두가 받는 같은 모양의 카드.
 * 제목·머리글·상자 크기는 같고, 경찰만 조사 결과가 본문에 있다.
 */
export function nightCardOf(args: {
  role: RoleId | null | undefined;
  targetSeat: number | null;
  mafia: boolean;
  second?: number | null;
  same?: boolean;
  names?: [string, string] | null;
}): MorningCard {
  return {
    title: NIGHT_CARD_TITLE,
    kicker: NIGHT_CARD_KICKER,
    detail: nightCardDetailOf(args),
  };
}

/** 아침 카드는 직업과 관계없이 같다. 경찰 결과는 밤 확인 카드에서 이미 본다. */
export function morningCardOf(args?: {
  role?: RoleId | null;
  investigation?: { name: string; mafia: boolean } | null;
  /** 의사가 마피아의 총에서 살린 사람(의사 본인 카드에만). */
  saved?: string | null;
}): MorningCard {
  if (args?.role === 'doctor' && args.saved) {
    return { title: MORNING_TITLE, kicker: MORNING_KICKER, detail: `${args.saved} 님을 살렸어요! 마피아가 노린 사람이었어요.` };
  }
  return { title: MORNING_TITLE, kicker: MORNING_KICKER, detail: MORNING_NEUTRAL };
}
