import { roleName, type RoleId } from './roles';
import type { Directive, DirectiveKind, GameState, VoteBallot } from './types';

/**
 * 마피아 두목의 지령.
 * 낮 투표·물음표·밤 지목을 섞어, 여러 판을 해도 시민이 패턴으로 알아채기 어렵게 여러 가지를 돌린다.
 * 지령마다 한 줄 지령(text), 쉬운 설명(howTo), 수행 힌트(hint)가 있다.
 */
export const DAY_DIRECTIVE_KINDS: readonly DirectiveKind[] = [
  'votes_on_citizen',
  'mafia_vote_named',
  'zero_votes_on_citizen',
  'vote_last_10',
  'vote_first_15',
  'vote_unanimous',
  'vote_split',
  'abstain_exactly_one',
  'no_votes_on_mafia',
  'marks_on_citizen',
  'mark_fellow',
  'few_marks_on_mafia',
];

/** 밤이 열릴 때 만든 지령에만 쓴다(게임 시작 첫 낮에는 밤이 지나지 않았다). */
export const NIGHT_DIRECTIVE_KINDS: readonly DirectiveKind[] = ['night_target_list', 'night_unanimous', 'night_spare'];

export const DIRECTIVE_KINDS: readonly DirectiveKind[] = [...DAY_DIRECTIVE_KINDS, ...NIGHT_DIRECTIVE_KINDS];

/** 마피아가 둘 이상일 때만 뜻이 있는 지령. */
const NEEDS_TWO: ReadonlySet<DirectiveKind> = new Set(['vote_split', 'mark_fellow', 'night_unanimous']);
/** 시민 이름이 필요한 지령. */
const NEEDS_TOWN: ReadonlySet<DirectiveKind> = new Set([
  'votes_on_citizen',
  'mafia_vote_named',
  'zero_votes_on_citizen',
  'marks_on_citizen',
  'night_target_list',
  'night_spare',
]);

const LAST_WINDOW_MS = 10_000;
const FIRST_WINDOW_MS = 15_000;

/** 두목이 보내는 메시지의 머리말. 모든 지령 앞에 붙는다. */
export const BOSS_WARNING = '너희 중에 배신자가 있다.. 지령을 수행하지 않으면 배신자로 확신하고 처단하겠다..';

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

/** 물음표 지령에서 채워야 할 개수. 사람이 적으면 2개, 많으면 3개. */
export function marksNeeded(state: GameState): number {
  return livingIndexes(state).length <= 6 ? 2 : 3;
}

function firstWindowMs(state: GameState): number {
  const voteMs = (state.public.config?.voteSeconds ?? 40) * 1000;
  return Math.min(FIRST_WINDOW_MS, Math.floor(voteMs / 2));
}

/**
 * 오늘의 지령을 만든다. withNight이면 밤 지목 지령도 후보에 넣는다.
 * 최근 두 번 나온 종류는 피한다.
 */
export function createDirective(state: GameState, rng: () => number, withNight = true): Directive {
  const town = livingTown(state);
  const mafiaCount = livingMafia(state).length;
  const recent = new Set(state.secret.history.slice(-2).map((row) => row.kind));
  const base = withNight ? DIRECTIVE_KINDS : DAY_DIRECTIVE_KINDS;
  const usable = base.filter((kind) => (mafiaCount >= 2 || !NEEDS_TWO.has(kind)) && (town.length > 0 || !NEEDS_TOWN.has(kind)));
  let pool = usable.filter((kind) => !recent.has(kind));
  if (pool.length === 0) pool = usable.length ? [...usable] : ['no_votes_on_mafia'];
  const kind = shuffle([...pool], rng)[0];
  return buildDirective(state, kind, rng);
}

/** 종류를 정해 지령을 만든다. 시험에서 특정 지령을 만들 때도 쓴다. */
export function buildDirective(state: GameState, kind: DirectiveKind, rng: () => number): Directive {
  const picked = shuffle(livingTown(state), rng);
  const day = state.public.day;
  const make = (text: string, howTo: string, hint: string, targetIds: number[] = [], suspectRole: RoleId | null = null): Directive => ({
    day,
    kind,
    text,
    howTo,
    hint,
    targetIds,
    suspectRole,
    status: 'pending',
  });
  const x = picked[0];
  const X = x != null ? `${nameOf(state, x)} 님` : '';
  switch (kind) {
    case 'votes_on_citizen':
      return make(
        `오늘 투표에서 ${X}이 2표 이상 받게 하라.`,
        `${X}에게 2표 이상 들어가면 성공. 누구 표든 괜찮아요.`,
        `마피아 둘이 ${X}을 찍으면 바로 2표예요.`,
        [x],
      );
    case 'mafia_vote_named':
      return make(
        `마피아 모두 ${X}에게 투표하라.`,
        `살아 있는 마피아 전원이 ${X}을 찍으면 성공. 기권하면 실패.`,
        '한 명은 일찍, 한 명은 늦게 누르면 덜 티 나요.',
        [x],
      );
    case 'zero_votes_on_citizen':
      return make(
        `오늘 ${X}이 한 표도 받지 않게 하라.`,
        `${X}이 0표면 성공. 시민이 찍어도 실패예요.`,
        `${X} 편을 들어 주고, 의심을 다른 사람에게 돌리세요.`,
        [x],
      );
    case 'vote_last_10':
      return make(
        '마피아 모두 마지막 10초에 투표하라.',
        '남은 시간이 10초 이하일 때 눌러야 성공(기권도 돼요). 미리 눌렀으면 10초 안에 한 번 더!',
        '"아직 고민 중이에요" 하며 참으세요.',
      );
    case 'vote_first_15': {
      const sec = Math.round(firstWindowMs(state) / 1000);
      return make(
        `투표가 열리면 ${sec}초 안에 마피아 모두 투표하라.`,
        `투표 시작 후 ${sec}초 안에 누르면 성공(기권도 돼요). 나중에 바꾸면 실패.`,
        '누구를 찍을지 토론 때 미리 정해 두세요.',
      );
    }
    case 'vote_unanimous':
      return make(
        '마피아 모두 같은 사람에게 투표하라.',
        '마피아 표가 한 사람에게 모이면 성공. 누구든 괜찮아요.',
        '한 마피아가 의심하면 다른 마피아가 "저도요" 하고 따라가세요.',
      );
    case 'vote_split':
      return make(
        '마피아끼리 서로 다른 사람에게 투표하라.',
        '마피아 표가 겹치지 않으면 성공. 기권하면 실패.',
        '서로 다른 사람을 의심하는 척하면 같은 편처럼 안 보여요.',
      );
    case 'abstain_exactly_one':
      return make(
        '마피아 중 딱 한 명만 기권하라.',
        '한 명은 기권, 나머지는 투표하면 성공. (혼자 남았으면 혼자 기권)',
        '누가 기권할지 먼저 정하세요.',
      );
    case 'no_votes_on_mafia':
      return make(
        '오늘 마피아는 한 표도 받지 마라.',
        '마피아에게 들어간 표가 0표면 성공.',
        '먼저 다른 사람을 의심하고, ?가 붙으면 바로 해명하세요.',
      );
    case 'marks_on_citizen': {
      const need = marksNeeded(state);
      return make(
        `${X}에게 물음표를 ${need}개 이상 붙여라.`,
        `낮이 끝날 때 ${X} 위에 ?가 ${need}개 이상이면 성공. 누가 붙였든 괜찮아요.`,
        `${X} 카드를 눌러 ?를 붙이고 떼지 마세요.`,
        [x],
      );
    }
    case 'mark_fellow':
      return make(
        '마피아끼리 서로에게 물음표를 붙여라.',
        '낮이 끝날 때 마피아마다 다른 마피아 한 명에게 ?를 붙이고 있으면 성공.',
        '같은 편을 살짝 의심하는 척하면 시민이 속아요.',
      );
    case 'few_marks_on_mafia':
      return make(
        '마피아 누구도 물음표 2개를 넘기지 마라.',
        '낮이 끝날 때 마피아마다 ?가 1개 이하면 성공.',
        '?가 쌓이면 바로 해명하고, 같은 편이 몰리면 도와주세요.',
      );
    case 'night_target_list': {
      const targets = picked.slice(0, Math.min(3, picked.length));
      const role = roleName(shuffle((['police', 'doctor', 'citizen'] as RoleId[]).filter((r) => state.secret.roles.includes(r)), rng)[0] ?? 'citizen');
      const names = targets.map((seat) => `${nameOf(state, seat)} 님`).join(', ');
      return make(
        `오늘 밤 ${names} 중 한 명을 노려라. ${role}${euro(role)} 의심된다.`,
        `밤에 마피아가 고른 사람이 이 중 한 명이면 성공. 의사가 살려도 괜찮아요.`,
        '먼저 고른 마피아를 따라 고르세요.',
        targets,
      );
    }
    case 'night_unanimous':
      return make(
        '오늘 밤 마피아 모두 같은 사람을 골라라.',
        '밤이 끝날 때 마피아 모두 같은 사람을 골랐으면 성공.',
        '먼저 고른 마피아를 그대로 따라 고르세요.',
      );
    case 'night_spare': {
      const spared = picked.slice(0, Math.min(2, picked.length));
      const names = spared.map((seat) => `${nameOf(state, seat)} 님`).join(', ');
      return make(
        `오늘 밤 ${names}은 건드리지 마라.`,
        `밤에 마피아가 이 사람들 말고 다른 사람을 고르면 성공. 아무도 안 고르면 실패.`,
        `${names}을 빼고 골라 마피아끼리 맞추세요.`,
        spared,
      );
    }
  }
  return make('오늘 투표에서 살아 있는 마피아는 한 표도 받지 마라.', '마피아에게 표가 0표여야 성공.', '의심을 다른 사람에게 돌리세요.');
}

function voteList(state: GameState): (VoteBallot | null)[] {
  const votes = state.secret.votes;
  if (Array.isArray(votes)) return votes;
  return Object.assign([], votes ?? []) as (VoteBallot | null)[];
}

function suspectList(state: GameState): (number | null)[] {
  const list = state.secret.suspects;
  if (Array.isArray(list)) return list;
  return Object.assign([], list ?? []) as (number | null)[];
}

/** 살아 있는 사람이 붙인 ?를 자리별로 센다. */
function marksOn(state: GameState, seat: number): number {
  const alive = new Set(livingIndexes(state));
  return suspectList(state).filter((target, from) => target === seat && alive.has(from)).length;
}

function resolvedNightTarget(state: GameState): number | null {
  return state.secret.resolvedTarget ?? null;
}

export function directiveSucceeds(state: GameState): boolean {
  const directive = state.secret.directive;
  if (!directive) return false;
  const mafia = livingMafia(state);
  const votes = voteList(state);
  // RTDB는 빈 배열을 지우므로 복원된 지령에는 targetIds가 없을 수 있다.
  const ids = Array.isArray(directive.targetIds) ? directive.targetIds : (Object.values(directive.targetIds ?? {}) as number[]);
  const target = ids[0];
  const counted = (seat: number) => votes.filter((vote) => vote && vote.target === seat).length;
  switch (directive.kind) {
    case 'votes_on_citizen':
      return counted(target) >= 2;
    case 'mafia_vote_named':
      return mafia.length > 0 && mafia.every((seat) => votes[seat]?.target === target);
    case 'zero_votes_on_citizen':
      return counted(target) === 0;
    case 'vote_last_10': {
      const deadline = state.secret.voteDeadline;
      if (deadline == null || mafia.length === 0) return false;
      const openAt = deadline - LAST_WINDOW_MS;
      return mafia.every((seat) => {
        const vote = votes[seat];
        return !!vote && vote.at >= openAt;
      });
    }
    case 'vote_first_15': {
      const deadline = state.secret.voteDeadline;
      if (deadline == null || mafia.length === 0) return false;
      const startAt = deadline - (state.public.config?.voteSeconds ?? 40) * 1000;
      const closeAt = startAt + firstWindowMs(state);
      return mafia.every((seat) => {
        const vote = votes[seat];
        return !!vote && vote.at <= closeAt;
      });
    }
    case 'vote_unanimous': {
      if (mafia.length === 0) return false;
      const targets = mafia.map((seat) => votes[seat]?.target);
      if (targets.some((t) => t == null || t < 0)) return false;
      return targets.every((t) => t === targets[0]);
    }
    case 'vote_split': {
      if (mafia.length === 0) return false;
      const targets = mafia.map((seat) => votes[seat]?.target);
      if (targets.some((t) => t == null || t < 0)) return false;
      return new Set(targets).size === targets.length;
    }
    case 'abstain_exactly_one': {
      if (mafia.length === 0) return false;
      const rows = mafia.map((seat) => votes[seat]);
      if (rows.some((vote) => !vote)) return false;
      return rows.filter((vote) => vote!.target < 0).length === 1;
    }
    case 'no_votes_on_mafia': {
      const mafiaSet = new Set(mafia);
      return votes.every((vote) => !vote || !mafiaSet.has(vote.target));
    }
    case 'marks_on_citizen':
      return target != null && marksOn(state, target) >= marksNeeded(state);
    case 'mark_fellow': {
      if (mafia.length < 2) return false;
      const marks = suspectList(state);
      return mafia.every((seat) => {
        const on = marks[seat];
        return on != null && on !== seat && mafia.includes(on);
      });
    }
    case 'few_marks_on_mafia':
      return mafia.every((seat) => marksOn(state, seat) <= 1);
    case 'night_target_list': {
      const hit = resolvedNightTarget(state);
      return hit != null && ids.includes(hit);
    }
    case 'night_unanimous': {
      const picks = state.secret.picks ?? [];
      const nightMafia = mafia.filter((seat) => picks[seat] != null);
      if (mafia.length === 0 || nightMafia.length !== mafia.length) return false;
      const first = picks[mafia[0]];
      return first != null && first >= 0 && mafia.every((seat) => picks[seat] === first);
    }
    case 'night_spare': {
      const hit = resolvedNightTarget(state);
      return hit != null && !ids.includes(hit);
    }
  }
  return false;
}

export const VOTE_LAST_WINDOW_MS = LAST_WINDOW_MS;
export const VOTE_FIRST_WINDOW_MS = FIRST_WINDOW_MS;
