import { readyTally } from '../game/engine';
import { NIGHT_CAPTION } from '../game/night';
import type { GameState } from '../game/types';
import { voiceFile } from './catalog';

/**
 * 지령이 도착했다는 사실도 마피아 정보다.
 * lines.json tvSafe:false. 기본은 끄고, 진행 중에는 재생하지 않는다.
 */
export const PLAY_DIRECTIVE_ARRIVED = false;

/** 브라우저 TTS를 끄고 mp3로 대신 읽는 자막. */
const VOICED_CAPTIONS = new Set<string>([
  '저택의 문이 열렸습니다.',
  '직업을 확인하고, 낮 토론을 시작하세요.',
  '낮이 되었습니다. 서로 이야기하세요.',
  '낮이 되었습니다. 밤사이 일을 이야기하세요.',
  NIGHT_CAPTION,
  '지목할 사람을 모두 함께 고르세요.',
  '마지막 투표! 시간이 절반뿐입니다.',
  '결선 투표!',
  '표가 하나씩 드러납니다…',
  '던져진 표가 없습니다.',
  '마지막 표 앞에서 저택이 숨을 죽입니다…',
  '최후의 변론',
  '복수의 화신!',
  '정전!',
  '불이 다시 들어왔습니다.',
  '마피아가 지령을 두 번 어겼습니다. 러시안 룰렛!',
  '탕!',
  '시민의 승리',
  '마피아의 승리',
  '낮이 저물었습니다.',
  '아침이 밝았습니다…',
]);

export function captionHasVoice(caption: string): boolean {
  return VOICED_CAPTIONS.has(caption);
}

/** 시작이 막혔을 때 눌러 보면 나오는 줄. 없으면 null. */
export function lobbyBlockLine(reason: string | null): string | null {
  if (!reason) return null;
  if (reason.includes('최소') && reason.includes('앉아')) return 'lobby_need_four';
  if (reason.includes('준비하지 않은')) return 'lobby_wait_ready';
  return null;
}

export interface VoiceSnap {
  phase: string;
  day: number;
  caption: string;
  subcaption: string;
  outcome: string;
  blackout: string;
  roulette: string;
  nightHush: boolean;
  defense: boolean;
  revenge: boolean;
  joined: number;
  readyAll: boolean;
  leftAt: number;
  voteAll: boolean;
}

export function voiceSnap(state: GameState): VoiceSnap {
  const pub = state.public;
  const tally = readyTally(state);
  return {
    phase: pub.phase,
    day: pub.day,
    caption: pub.caption,
    subcaption: pub.subcaption,
    outcome: pub.outcome,
    blackout: pub.blackout?.state ?? '',
    roulette: pub.roulette?.step ?? '',
    nightHush: pub.nightHush === true,
    defense: pub.defense != null,
    revenge: (pub.revenge?.endsAt ?? 0) > 0,
    joined: pub.joined,
    readyAll: tally.joined >= 4 && tally.ready === tally.joined,
    leftAt: pub.leftNote?.at ?? 0,
    voteAll: pub.subcaption.includes('모두 투표했습니다'),
  };
}

/**
 * 이전 스냅과 지금 상태를 비교해, 이번에 새로 읽을 줄만 돌려준다.
 * 지령 본문(directive_*)은 phase가 ended이고 revealedDirectives가 있을 때만 넣는다.
 */
export function planVoice(prev: VoiceSnap | null, state: GameState): string[] {
  const before = prev ?? emptySnap();
  const pub = state.public;
  const lines: string[] = [];

  if (before.phase === 'vote' && pub.phase !== 'vote' && pub.phase !== 'reveal' && pub.revealTotal === 0) {
    lines.push('reveal_no_votes');
  }
  if (pub.outcome && pub.outcome !== before.outcome) lines.push(...linesFromText(pub.outcome));
  if (before.phase === 'roulette' && pub.phase !== 'roulette' && before.roulette !== 'dark' && before.roulette !== 'done') {
    lines.push('roulette_result');
  }
  if (pub.phase !== before.phase) lines.push(...enterPhase(before.phase, state));

  if (pub.phase === 'lobby' && before.phase === 'lobby') {
    if (before.joined === 0 && pub.joined >= 1) lines.push('lobby_join_guide');
    if (voiceSnap(state).readyAll && !before.readyAll) lines.push('lobby_all_ready');
  }
  if (pub.leftNote && pub.leftNote.at !== before.leftAt) lines.push(`player_left@${pub.leftNote.at}`);
  if (pub.phase === 'night' && pub.nightHush && !before.nightHush) lines.push('night_hush');
  if (pub.phase === 'vote' && pub.subcaption.includes('모두 투표했습니다') && !before.voteAll) lines.push('vote_all_cast');
  if (pub.phase === 'reveal' && pub.caption.startsWith('마지막 표') && before.caption !== pub.caption) lines.push('reveal_last');
  if (pub.defense && !before.defense) lines.push('defense_start');
  if ((pub.revenge?.endsAt ?? 0) > 0 && !before.revenge) lines.push('revenge_start');
  if (pub.blackout?.state === 'dark' && before.blackout !== 'dark') lines.push('blackout_start');
  if (pub.phase === 'roulette' && pub.roulette?.step === 'dark' && before.roulette !== 'dark' && before.phase === 'roulette') {
    lines.push('roulette_result');
    if (pub.subcaption.includes('슬픔을 견디지')) lines.push('grief_follow');
  }

  return squeeze(lines.filter((id) => voiceFile(id)));
}

/** 남은 시간이 30초·10초 선을 넘는 순간만. 더 짧은 단계에서는 울리지 않는다. */
export function clockLine(phase: string, leftSec: number, prevLeft: number | null, durationMs: number): string | null {
  if (prevLeft == null) return null;
  const dur = durationMs / 1000;
  if (phase === 'day' && dur > 30 && prevLeft > 30 && leftSec <= 30 && leftSec > 10) return 'day_time_30';
  if (phase === 'day' && dur > 10 && prevLeft > 10 && leftSec <= 10 && leftSec > 0) return 'day_time_10';
  if (phase === 'vote' && dur > 10 && prevLeft > 10 && leftSec <= 10 && leftSec > 0) return 'vote_time_10';
  if (phase === 'night' && dur > 10 && prevLeft > 10 && leftSec <= 10 && leftSec > 0) return 'night_time_10';
  return null;
}

function emptySnap(): VoiceSnap {
  return {
    phase: '',
    day: -1,
    caption: '',
    subcaption: '',
    outcome: '',
    blackout: '',
    roulette: '',
    nightHush: false,
    defense: false,
    revenge: false,
    joined: 0,
    readyAll: false,
    leftAt: 0,
    voteAll: false,
  };
}

function enterPhase(from: string, state: GameState): string[] {
  const pub = state.public;
  if (pub.phase === 'lobby') {
    const lines = ['lobby_welcome'];
    if (pub.joined >= 1) lines.push('lobby_join_guide');
    if (voiceSnap(state).readyAll) lines.push('lobby_all_ready');
    return lines;
  }
  const lines: string[] = [];
  if (from === 'lobby') lines.push('game_start', 'roles_intro', ...roleLines(state));
  if (pub.phase === 'day') lines.push(...dayFlavor(state, pub.day <= 1 && from === 'lobby'));
  else if (pub.phase === 'night') {
    if (from === 'roulette') lines.push('roulette_next');
    lines.push(...nightGuide(state));
  } else if (pub.phase === 'vote') {
    if (pub.runoff) lines.push('vote_runoff');
    else if (pub.lastStand) lines.push('vote_last_stand', 'vote_rule');
    else lines.push('vote_start', 'vote_rule');
  } else if (pub.phase === 'reveal') lines.push(pub.revealTotal ? 'reveal_start' : 'reveal_no_votes');
  else if (pub.phase === 'roulette') lines.push(...rouletteEnter(state));
  else if (pub.phase === 'ended') lines.push(...endLines(state));
  else if (pub.phase === 'morning') lines.push(...linesFromText(pub.morningText || pub.outcome));
  return lines;
}

/** 설정에 켜진 직업만. 누가 그 직업인지는 말하지 않는다. */
function roleLines(state: GameState): string[] {
  const config = state.public.config;
  const lines: string[] = [];
  if (config.mafia >= 1) lines.push('role_mafia');
  if (config.police >= 1) lines.push('role_police');
  if (config.doctor >= 1) lines.push('role_doctor');
  if ((config.lawyer ?? 0) >= 1) lines.push('role_lawyer');
  if ((config.detective ?? 0) >= 1) lines.push('role_detective');
  if ((config.avenger ?? 0) >= 1) lines.push('role_avenger');
  lines.push('role_citizen');
  if (config.mafia >= 3) lines.push('role_godfather');
  if (config.lovers === true && state.public.joined >= 6) lines.push('role_lovers');
  return lines;
}

/** 밤 안내는 살아 있는 사람이 아니라 켜진 직업만 본다. */
function nightGuide(state: GameState): string[] {
  const config = state.public.config;
  const lines = ['night_start'];
  if (config.mafia >= 1) lines.push('night_mafia');
  if (config.police >= 1) lines.push('night_police');
  if (config.doctor >= 1) lines.push('night_doctor');
  if ((config.detective ?? 0) >= 1) lines.push('night_detective');
  lines.push('night_citizen', 'night_confirm');
  if (PLAY_DIRECTIVE_ARRIVED) lines.push('directive_arrived');
  return lines;
}

function dayFlavor(state: GameState, first: boolean): string[] {
  if (first) return ['day_first'];
  const lines = ['day_start', 'day_howto'];
  const kind = state.public.event?.kind;
  if (kind === 'calm' || kind === 'blackout' || kind === 'storm' || kind === 'feast') lines.push(`event_${kind}`);
  if (state.public.lastStand) lines.push('last_stand');
  return lines;
}

function rouletteEnter(state: GameState): string[] {
  const count = state.public.roulette?.count ?? 0;
  const lines = ['roulette_start'];
  if (count >= 1 && count <= 7) lines.push(`roulette_shadows_${count}`);
  lines.push('roulette_tension');
  return lines;
}

/** 결과 화면에서만 지령을 읽는다. */
function endLines(state: GameState): string[] {
  const pub = state.public;
  if (pub.phase !== 'ended') return [];
  const reason = pub.winReason || '';
  const lines: string[] = [];
  if (pub.winner === 'town' && reason.includes('무효')) lines.push('end_town_void');
  else if (pub.winner === 'town' && reason.includes('룰렛')) lines.push('end_town_roulette');
  else if (pub.winner === 'town') lines.push('end_town');
  else if (pub.winner === 'mafia') lines.push('end_mafia');
  else return lines;
  lines.push('end_reveal_roles');
  if ((pub.detectiveKings?.length ?? 0) > 0) lines.push('end_detective_king');
  const rows = pub.revealedDirectives ?? [];
  if (rows.length) {
    lines.push('end_directive_intro');
    for (const row of rows) {
      lines.push(`directive_${row.kind}`);
      if (row.unjudged) lines.push('directive_result_unjudged');
      else lines.push(row.success ? 'directive_result_success' : 'directive_result_fail');
    }
  }
  lines.push('end_again');
  return lines;
}

/** 공개 문장에서 결과 줄을 고른다. 이름·자리 번호는 대사에 없다. */
export function linesFromText(text: string): string[] {
  const lines: string[] = [];
  if (text.includes('의사의 손길')) lines.push('morning_saved');
  else if (text.includes('밤사이 사라졌')) lines.push('morning_killed');
  else if (text.includes('아무도 사라지지 않았습니다')) lines.push('morning_quiet');

  if (text.includes('복수 성공')) lines.push('revenge_success');
  else if (text.includes('아무도 데려가지 못했습니다')) lines.push('revenge_none');
  else if (text.includes('데려갔습니다')) lines.push('revenge_miss');

  if (text.includes('추방을 면했습니다')) lines.push('lawyer_saved');
  else if (text.includes('마피아 색출에 성공')) lines.push('exile_mafia');
  else if (text.includes('추방당해') || (text.includes('마피아는 아니었습니다') && text.includes('추방'))) lines.push('exile_town');
  else if (text.includes('결선에서도')) lines.push('exile_none_runoff');
  else if (text.includes('절반') && text.includes('떠나지 않았습니다')) lines.push('exile_none_short');
  else if (text.includes('표가 갈려')) lines.push('exile_none_split');

  if (text.includes('다행히 모두 무사')) lines.push('blackout_lights_safe');
  else if (text.includes('간신히 몸을 피')) lines.push('blackout_lights_dodge');
  else if (text.includes('쓰러져 있습니다')) lines.push('blackout_lights_down');

  if (text.includes('슬픔을 견디지 못하고')) lines.push('grief_follow');
  return lines;
}

function squeeze(lines: string[]): string[] {
  const out: string[] = [];
  for (const id of lines) {
    if (out[out.length - 1] === id) continue;
    out.push(id);
  }
  return out;
}
