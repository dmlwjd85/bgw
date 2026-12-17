/**
 * 폰이 방장에게 보내는 동작 한 번을 숫자 하나로 적는다.
 * 방의 규칙이 허락하는 통로는 {kind 네 가지, id 0~99, choice 0~99}뿐이라 그 안에 접어 넣는다.
 */
export const GO = 0, LOOK = 1, DIG = 2, HANDLE = 3, SHOW = 4, RECHECK = 5, ASK_WHERE = 6, ASK_WHO = 7, ASK_KNOW = 8,
  ASK_PRESS = 9, PLEA = 10, SAW = 11, ANSWER = 12, MATCH = 13, MARK = 14, NOMINATE = 15, VOTE = 16, READY = 17,
  ABILITY = 18, SABOTAGE_OP = 19;
/** PLEA의 인자. 지목되지 않았어도 스스로 비밀을 털어놓는다. */
export const CONFESS = 9;

const SPAN = 2000;
const KINDS = ['reveal', 'solve', 'hint', 'forge'] as const;
export type SlipKind = (typeof KINDS)[number];

export function op(family: number, arg = 0): number {
  return family * SPAN + arg;
}
export function familyOf(code: number): number {
  return Math.floor(code / SPAN);
}
export function argOf(code: number): number {
  return code % SPAN;
}

export function toSlip(code: number): { kind: SlipKind; id: number; choice: number } {
  return { kind: KINDS[Math.floor(code / 10000)], id: Math.floor((code % 10000) / 100), choice: code % 100 };
}

export function fromSlip(kind: string, id: number, choice: number): number {
  const k = KINDS.indexOf(kind as SlipKind);
  if (k < 0 || !Number.isInteger(id) || !Number.isInteger(choice) || id < 0 || id > 99 || choice < 0 || choice > 99) return -1;
  return k * 10000 + id * 100 + choice;
}

/** 지목·투표·다음 동의는 단계가 바뀐 뒤 늦게 도착하면 버린다. */
export function stamp(day: number, stage: number): number {
  return (day * 7 + stage) % 50;
}
