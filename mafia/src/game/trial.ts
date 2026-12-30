import type { PublicState, RoomConfig, VoteCount } from './types';

/**
 * 최후의 변론.
 *
 * 마피아의 가장 오래된 규칙이다. 지목당한 한 사람이 모두의 앞에 혼자 서고, 마지막 말을 하고,
 * 나머지가 살릴지 내보낼지 정한다.
 *
 *   지목 투표 → 변론(plea) → 살릴까 내보낼까(judge) → 개표(count) → 판결(verdict)
 *
 * 지목은 가장 많은 표를 받으면 되지만, 내보내려면 나머지의 절반을 넘겨야 한다.
 * 그래서 지목당해도 말로 살아날 수 있고, 표를 던진 사람도 끝까지 마음이 흔들린다.
 */
export interface Trial {
  seat: number;
  step: 'plea' | 'judge' | 'count' | 'verdict';
  /** 이 단계가 끝나는 때(방장 시계). 개표와 판결은 null. */
  endsAt: number | null;
  ms: number;
  /** 지목 투표에서 받은 표와 그때의 득표표. 결과 창에 쓴다. */
  votes: number;
  counts: VoteCount[];
  /** 정할 수 있는 사람 수(변론하는 사람은 빼고). */
  jury: number;
  /** 지금까지 열린 표. */
  out: number;
  stay: number;
  result?: 'out' | 'stay';
}

export interface TrialSecret {
  /** 여는 순서대로. true = 내보낸다. */
  ballots: boolean[];
  shown: number;
}

/** 사람이 변론하는 시간. AI가 설 때는 말풍선 두세 줄 읽을 만큼만. */
export const PLEA_MS = 20_000;
export const PLEA_BOT_MS = 13_000;
export const JUDGE_MS = 15_000;
/** 모두 정한 뒤 이만큼 있다가 표를 연다. 그 사이에는 마음을 바꿀 수 있다. */
export const JUDGE_GRACE_MS = 1_600;
/** 불빛 아래 서려면 적어도 이만큼은 지목받아야 한다. */
export const STAND_MIN_VOTES = 2;

export const trialOn = (config: RoomConfig): boolean => config.trial === true && !config.soloLevel;
/** 예전 방에는 이 값이 없다. 없으면 켜진 것이다. */
export const ordersOn = (config: RoomConfig): boolean => config.orders !== false;
export const eventsOn = (config: RoomConfig): boolean => config.events !== false;
export const digOn = (config: RoomConfig): boolean => config.dig !== false;

/** 정통: 누구나 아는 마피아. 저택의 밤: 두목의 지령·러시안 룰렛·정전·뒷조사까지. */
export type HouseMode = 'classic' | 'manor' | 'custom';
export const CLASSIC = { trial: true, orders: false, events: false, dig: false } as const;
export const MANOR = { trial: true, orders: true, events: true, dig: true } as const;
export function houseMode(config: RoomConfig): HouseMode {
  const on = [ordersOn(config), eventsOn(config), digOn(config)];
  if (config.trial !== true) return 'custom';
  return on.every((v) => v) ? 'manor' : on.some((v) => v) ? 'custom' : 'classic';
}

/** 내보내는 데 필요한 표: 절반을 넘겨야 한다. 정하지 않은 사람은 살리는 표로 센다. */
export const outNeed = (jury: number): number => Math.floor(jury / 2) + 1;

/**
 * 표를 여는 순서. 결과는 그대로 두고, 승부가 가장 늦게 갈리도록 놓는다.
 * 이기는 쪽의 마지막 한 표를 뺀 나머지와 지는 쪽 표를 섞어 먼저 열고, 결정타는 그 뒤에 연다.
 */
export function orderBallots(out: number, stay: number, rng: () => number): boolean[] {
  const jury = out + stay;
  const won = out >= outNeed(jury);
  const need = won ? outNeed(jury) : jury - outNeed(jury) + 1;
  const winners = won ? out : stay;
  const early = [...Array(won ? stay : out).fill(!won), ...Array(Math.max(0, Math.min(winners, need) - 1)).fill(won)] as boolean[];
  for (let i = early.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [early[i], early[j]] = [early[j], early[i]];
  }
  return [...early, ...(Array(jury - early.length).fill(won) as boolean[])];
}

/** 다음 표까지 뜸. 결정타 앞에서 한 번 크게 멈춘다. */
export function countBeat(ballots: boolean[], shown: number): number {
  const jury = ballots.length;
  const out = ballots.slice(0, shown).filter(Boolean).length;
  const stay = shown - out;
  const need = outNeed(jury), safe = jury - need + 1;
  if (out >= need || stay >= safe) return 260;
  if (out === need - 1 || stay === safe - 1) return 1_250;
  return 620;
}

/** 표를 다 연 뒤, 정체를 밝히기 전의 정적. */
export const VERDICT_MS = 2_600;

/** 추방 장면: 끌려 나감 → 문이 닫힘 → 정체. 정체가 드러나는 때(ms)에 목소리도 맞춘다. */
export const JUDGED_CUT_MS = 9_400;
export const JUDGED_AT_MS = 6_200;
/** 아침 장면: 문 → 장전 → 탕 → 불빛이 얼굴을 훑다가 멈춤. */
export const DAWN_CUT_MS = 9_600;
export const DAWN_SWEEP_AT_MS = 2_750;
export const DAWN_LAND_MS = 5_900;

/** 불빛이 옮겨 가는 때들(ms). 빠르게 훑다가 점점 느려져 마지막에 멈춘다. */
export function sweepTimes(steps: number): number[] {
  const span = DAWN_LAND_MS - DAWN_SWEEP_AT_MS;
  return Array.from({ length: steps }, (_, k) => Math.round(DAWN_SWEEP_AT_MS + span * Math.pow(k / Math.max(1, steps - 1), 1.9)));
}
/** 몇 번 옮겨 가야 마지막에 target에서 멈추는지. 적어도 열 번은 훑는다. */
export function sweepSteps(count: number, target: number): number {
  let steps = target + 1;
  while (steps < Math.max(10, count + 2)) steps += count;
  return steps;
}

/** 재판에 표를 낼 수 있는 사람인지. */
export const onJury = (pub: PublicState, seat: number): boolean =>
  !!pub.trial && pub.trial.seat !== seat && pub.seats[seat]?.joined === true && pub.seats[seat]?.alive === true;
