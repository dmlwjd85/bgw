import { roleName, type RoleId } from './roles';
import type { Directive, DirectiveKind, GameState, VoteBallot } from './types';

export const DIRECTIVE_KINDS: readonly DirectiveKind[] = [
  'votes_on_citizen',
  'night_target_list',
  'vote_last_10',
  'vote_unanimous',
  'no_votes_on_mafia',
];

const LAST_WINDOW_MS = 10_000;

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function euro(word: string): string {
  const last = [...word].pop() ?? '';
  const code = last.codePointAt(0) ?? 0;
  if (code < 0xac00 || code > 0xd7a3) return '로';
  const bat = (code - 0xac00) % 28;
  if (bat === 0 || bat === 8) return '로';
  return '으로';
}

export function livingIndexes(state: GameState): number[] {
  const out: number[] = [];
  const seats = Array.isArray(state.public.seats)
    ? state.public.seats
    : (Object.assign([], state.public.seats ?? []) as typeof state.public.seats);
  seats.forEach((seat, index) => {
    if (seat?.joined && seat.alive) out.push(index);
  });
  return out;
}

export function livingMafia(state: GameState): number[] {
  return livingIndexes(state).filter((index) => state.secret.roles[index] === 'mafia');
}

export function livingTown(state: GameState): number[] {
  return livingIndexes(state).filter((index) => state.secret.roles[index] && state.secret.roles[index] !== 'mafia');
}

function nameOf(state: GameState, seat: number): string {
  return state.public.seats[seat]?.name ?? `${seat + 1}번`;
}

export function createDirective(state: GameState, rng: () => number): Directive {
  const town = livingTown(state);
  const last = state.secret.history[state.secret.history.length - 1]?.kind;
  let pool = DIRECTIVE_KINDS.filter((kind) => kind !== last);
  if (town.length === 0) pool = pool.filter((kind) => kind !== 'votes_on_citizen' && kind !== 'night_target_list');
  if (pool.length === 0) pool = [...DIRECTIVE_KINDS];
  const kind = shuffle([...pool], rng)[0];
  const picked = shuffle(town, rng);
  const suspectPool = (['police', 'doctor', 'citizen'] as RoleId[]).filter((role) =>
    state.secret.roles.some((item) => item === role),
  );
  const suspectRole = suspectPool.length ? shuffle(suspectPool, rng)[0] : 'citizen';
  const day = state.public.day;
  if (kind === 'votes_on_citizen') {
    const target = picked[0];
    return {
      day,
      kind,
      text: `${nameOf(state, target)} 님이 오늘 낮 투표에서 2표 이상 받게 하세요.`,
      targetIds: [target],
      suspectRole: null,
      status: 'pending',
    };
  }
  if (kind === 'night_target_list') {
    const targets = picked.slice(0, Math.min(3, picked.length));
    const names = targets.map((seat) => `${nameOf(state, seat)} 님`).join(', ');
    const role = roleName(suspectRole);
    return {
      day,
      kind,
      text: `오늘 밤, ${role}${euro(role)} 의심되는 ${names} 중 한 명을 지목하세요.`,
      targetIds: targets,
      suspectRole,
      status: 'pending',
    };
  }
  if (kind === 'vote_last_10') {
    return {
      day,
      kind,
      text: '오늘 낮 투표는 마감 10초 안에, 살아 있는 마피아 전원이 누르세요.',
      targetIds: [],
      suspectRole: null,
      status: 'pending',
    };
  }
  if (kind === 'vote_unanimous') {
    return {
      day,
      kind,
      text: '오늘 낮 투표에서 살아 있는 마피아 전원이 같은 사람을 지목하세요. 한 명이라도 빠지거나 갈라지면 실패입니다.',
      targetIds: [],
      suspectRole: null,
      status: 'pending',
    };
  }
  return {
    day,
    kind: 'no_votes_on_mafia',
    text: '오늘 낮 투표에서 살아 있는 마피아는 한 표도 받지 마세요.',
    targetIds: [],
    suspectRole: null,
    status: 'pending',
  };
}

function voteList(state: GameState): (VoteBallot | null)[] {
  const votes = state.secret.votes;
  if (Array.isArray(votes)) return votes;
  return Object.assign([], votes ?? []) as (VoteBallot | null)[];
}

export function directiveSucceeds(state: GameState): boolean {
  const directive = state.secret.directive;
  if (!directive) return false;
  const mafia = livingMafia(state);
  const votes = voteList(state);
  if (directive.kind === 'votes_on_citizen') {
    const target = directive.targetIds[0];
    const count = votes.filter((vote) => vote && vote.target === target).length;
    return count >= 2;
  }
  if (directive.kind === 'night_target_list') {
    const target = state.secret.resolvedTarget;
    return target != null && directive.targetIds.includes(target);
  }
  if (directive.kind === 'vote_last_10') {
    const deadline = state.secret.voteDeadline;
    if (deadline == null || mafia.length === 0) return false;
    const openAt = deadline - LAST_WINDOW_MS;
    return mafia.every((seat) => {
      const vote = votes[seat];
      return !!vote && vote.at >= openAt;
    });
  }
  if (directive.kind === 'vote_unanimous') {
    if (mafia.length === 0) return false;
    const targets = mafia.map((seat) => votes[seat]?.target);
    if (targets.some((target) => target == null)) return false;
    return targets.every((target) => target === targets[0]);
  }
  const mafiaSet = new Set(mafia);
  return votes.every((vote) => !vote || !mafiaSet.has(vote.target));
}

export const VOTE_LAST_WINDOW_MS = LAST_WINDOW_MS;
