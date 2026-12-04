/**
 * 직업 밝히기 기록과, 공개된 정보만으로 찾는 거짓말 단서.
 * 누가 무슨 직업이라고 했는지는 모두가 들었으니 공개 상태(public.claims)에 남긴다.
 * 진짜 직업과 맞는지는 여기서 보지 않는다(그건 아무도 모른다).
 */
import type { ClaimRole, CatchCode } from './bot-lines-claim';
import { CLAIM_ROLES } from './bot-lines-claim';
import type { PublicState, RoleClaim } from './types';

/** 이번 판에 그 직업이 몇 명인지(설정에서 공개). 시민은 제한 없음. */
export function roleCount(pub: PublicState, role: ClaimRole): number {
  const c = pub.config;
  switch (role) {
    case 'police':
      return c.police ?? 0;
    case 'doctor':
      return c.doctor ?? 0;
    case 'lawyer':
      return c.lawyer ?? 0;
    case 'detective':
      return c.detective ?? 0;
    case 'avenger':
      return c.avenger ?? 0;
    default:
      return Infinity;
  }
}

/** 이번 판에 밝힐 수 있는(있는) 직업들. 시민은 늘 포함. */
export function rolesInGame(pub: PublicState): ClaimRole[] {
  return CLAIM_ROLES.filter((role) => roleCount(pub, role) > 0);
}

export function claimsOf(pub: PublicState, seat: number): RoleClaim[] {
  return (pub.claims ?? []).filter((row) => row.seat === seat);
}

export function latestClaim(pub: PublicState, seat: number): RoleClaim | null {
  const rows = claimsOf(pub, seat);
  return rows.length ? rows[rows.length - 1] : null;
}

export interface ClaimConflict {
  seat: number;
  code: Exclude<CatchCode, 'real' | 'generic'>;
  role: ClaimRole;
  /** dup: 같은 직업을 먼저 밝힌 사람. */
  other?: number;
  /** flip: 예전에 밝힌 직업. */
  prev?: ClaimRole;
}

/** 한 사람의 가장 센 거짓말 단서(없으면 null). 순서: 없는 직업 > 말 바꾸기 > 같은 직업 둘 > 몰리고 나서. */
export function conflictOf(pub: PublicState, seat: number): ClaimConflict | null {
  const mine = claimsOf(pub, seat);
  const last = mine[mine.length - 1];
  if (!last) return null;
  const role = last.role;
  if (roleCount(pub, role) === 0) return { seat, code: 'absent', role };
  const prev = [...mine].reverse().find((row) => row.role !== role);
  if (prev) return { seat, code: 'flip', role, prev: prev.role };
  if (roleCount(pub, role) === 1) {
    // 같은 직업을 나보다 먼저 밝힌 사람(지금도 그 직업을 주장하는 사람).
    const other = (pub.claims ?? []).find((row) => row.seat !== seat && row.role === role && row.at < last.at && latestClaim(pub, row.seat)?.role === role);
    if (other) return { seat, code: 'dup', role, other: other.seat };
    const later = (pub.claims ?? []).find((row) => row.seat !== seat && row.role === role && row.at > last.at && latestClaim(pub, row.seat)?.role === role);
    if (later) return { seat, code: 'dup', role, other: later.seat };
  }
  if (role !== 'citizen' && (last.marks ?? 0) >= 2) return { seat, code: 'late', role };
  return null;
}

export function claimConflicts(pub: PublicState): ClaimConflict[] {
  const seats = [...new Set((pub.claims ?? []).map((row) => row.seat))];
  return seats.map((seat) => conflictOf(pub, seat)).filter((row): row is ClaimConflict => row != null);
}

/** catcher가 target의 직업 주장을 잡을 때 쓸 이유. 밝힌 직업이 없으면 null. */
export function catchFor(pub: PublicState, catcher: number, target: number): { code: CatchCode; role: ClaimRole; other?: number; prev?: ClaimRole } | null {
  const claim = latestClaim(pub, target);
  if (!claim) return null;
  const mine = latestClaim(pub, catcher);
  const conflict = conflictOf(pub, target);
  if (conflict?.code === 'absent' || conflict?.code === 'flip') return conflict;
  // 같은 직업을 내가 밝혔으면 "진짜는 나예요".
  if (mine && mine.role === claim.role && roleCount(pub, claim.role) === 1) return { code: 'real', role: claim.role };
  if (conflict) return conflict;
  return { code: 'generic', role: claim.role };
}
