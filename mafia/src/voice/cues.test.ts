import { describe, expect, it } from 'vitest';
import {
  applyPlayerAction,
  createRoom,
  joinSeat,
  setConfig,
  setSeatReady,
  skipPhase,
  startGame,
} from '../game/engine';
import { NIGHT_CAPTION } from '../game/night';
import type { GameState, RoleId } from '../game/types';
import { captionHasVoice, clockLine, linesFromText, lobbyBlockLine, planVoice, voiceSnap, PLAY_DIRECTIVE_ARRIVED } from './cues';

const zero = () => 0;

function sit(count: number): GameState {
  let state = createRoom('2468');
  for (let i = 0; i < count; i++) state = joinSeat(state, i, `tok-${i}`, `학생${i + 1}`).state;
  return state;
}

function ready(state: GameState): GameState {
  let next = state;
  next.public.seats.forEach((seat, index) => {
    if (seat.joined) next = setSeatReady(next, index, true).state;
  });
  return next;
}

function seatsOf(state: GameState, role: RoleId): number[] {
  return state.secret.roles.flatMap((item, index) => (item === role ? [index] : []));
}

describe('안내 음성 시점', () => {
  it('대기실에서 환영, 입장, 모두 준비를 순서대로 고른다', () => {
    const empty = createRoom('2468');
    const welcome = planVoice(null, empty);
    expect(welcome).toEqual(['lobby_welcome']);
    let room = sit(1);
    const joined = planVoice(voiceSnap(empty), room);
    expect(joined).toEqual(['lobby_join_guide']);
    room = ready(sit(4));
    const all = planVoice(voiceSnap(sit(3)), room);
    expect(all).toContain('lobby_all_ready');
  });

  it('시작이 막히면 인원·준비 안내를 고른다', () => {
    expect(lobbyBlockLine('최소 4명이 앉아야 시작합니다.')).toBe('lobby_need_four');
    expect(lobbyBlockLine('아직 준비하지 않은 학생이 1명 있습니다.')).toBe('lobby_wait_ready');
    expect(lobbyBlockLine('마피아는 1명 이상이어야 합니다.')).toBeNull();
  });

  it('첫 낮에는 켜진 직업만 소개하고 지령은 말하지 않는다', () => {
    let state = ready(sit(8));
    state = setConfig(state, { mafia: 3, police: 1, doctor: 1, lawyer: 1, detective: 1, avenger: 1, lovers: true, rolesCustom: true }).state;
    const lobby = voiceSnap(state);
    const started = startGame(state, zero, 1_000_000).state;
    const lines = planVoice(lobby, started);
    expect(lines[0]).toBe('game_start');
    expect(lines).toContain('roles_intro');
    expect(lines).toEqual(expect.arrayContaining(['role_mafia', 'role_police', 'role_doctor', 'role_lawyer', 'role_detective', 'role_avenger', 'role_citizen', 'role_godfather', 'role_lovers']));
    expect(lines.indexOf('role_mafia')).toBeLessThan(lines.indexOf('role_citizen'));
    expect(lines.at(-1)).toBe('day_first');
    expect(lines.some((id) => id.startsWith('directive_'))).toBe(false);
    expect(PLAY_DIRECTIVE_ARRIVED).toBe(false);
  });

  it('경찰·의사가 없는 판의 밤 안내에는 그 직업이 없다', () => {
    let state = ready(sit(4));
    state = setConfig(state, { mafia: 1, police: 0, doctor: 0, rolesCustom: true }).state;
    const started = startGame(state, zero, 1_000_000, 'night').state;
    const lines = planVoice(voiceSnap(state), started);
    expect(lines).toContain('night_start');
    expect(lines).toContain('night_mafia');
    expect(lines).toContain('night_citizen');
    expect(lines).toContain('night_confirm');
    expect(lines).not.toContain('night_police');
    expect(lines).not.toContain('night_doctor');
    expect(lines).not.toContain('night_detective');
    expect(lines).not.toContain('directive_arrived');
  });

  it('밤사이 사라진 아침과 투표로 쫓겨난 결과를 문장에서 고른다', () => {
    let state = ready(sit(6));
    state = setConfig(state, { mafia: 1, police: 0, doctor: 0, rolesCustom: true }).state;
    state = startGame(state, zero, 1_000_000, 'night').state;
    const night = voiceSnap(state);
    const mafia = seatsOf(state, 'mafia')[0];
    const victim = state.secret.roles.findIndex((role, index) => role === 'citizen' && index !== mafia);
    const acted = applyPlayerAction(state, { type: 'night', seat: mafia, target: victim }, 1_000_000).state;
    const morning = skipPhase(acted, 2_000_000, zero);
    const morningLines = planVoice(night, morning);
    expect(morningLines).toContain('morning_killed');
    expect(morningLines).toContain('day_start');
    expect(morningLines.some((id) => id.startsWith('directive_'))).toBe(false);

    const vote = skipPhase(morning, 3_000_000, zero);
    expect(vote.public.phase).toBe('vote');
    const voteLines = planVoice(voiceSnap(morning), vote);
    expect(voteLines[0]).toBe('vote_start');
    expect(voteLines).toContain('vote_rule');
    const target = vote.secret.roles.findIndex((role, index) => role !== 'mafia' && vote.public.seats[index]?.alive);
    expect(target).toBeGreaterThanOrEqual(0);
    let cast = vote;
    for (const seat of cast.public.seats.map((_, index) => index).filter((index) => cast.public.seats[index]?.alive)) {
      const res = applyPlayerAction(cast, { type: 'vote', seat, target }, 3_000_100);
      if (res.error) throw new Error(`${seat}→${target}: ${res.error}`);
      cast = res.state;
    }
    expect(cast.public.subcaption).toContain('모두 투표했습니다');
    expect(planVoice(voiceSnap(vote), cast)).toContain('vote_all_cast');
    let closed = skipPhase(cast, 4_000_000, zero);
    if (closed.public.phase === 'reveal') closed = skipPhase(closed, 4_000_000, zero);
    const exile = planVoice(voiceSnap(cast), closed);
    expect(exile).toContain('exile_town');
    expect(exile.some((id) => id.startsWith('directive_'))).toBe(false);
  });

  it('결과 화면에서만 지령을 읽고, 같은 지령도 횟수만큼 읽는다', () => {
    const state = startGame(ready(sit(4)), zero, 1_000_000).state;
    state.public.phase = 'ended';
    state.public.winner = 'town';
    state.public.winReason = '마피아가 모두 사라졌습니다. 시민의 승리입니다.';
    state.public.detectiveKings = [0];
    state.public.revealedDirectives = [
      { day: 1, kind: 'vote_unanimous', text: '모두 같은 사람', success: true },
      { day: 2, kind: 'vote_unanimous', text: '모두 같은 사람', success: false },
      { day: 3, kind: 'night_spare', text: '건드리지 마라', success: false, unjudged: true },
    ];
    const lines = planVoice(voiceSnap({ ...state, public: { ...state.public, phase: 'day' } }), state);
    expect(lines[0]).toBe('end_town');
    expect(lines).toContain('end_reveal_roles');
    expect(lines).toContain('end_detective_king');
    expect(lines).toContain('end_directive_intro');
    expect(lines.filter((id) => id === 'directive_vote_unanimous')).toHaveLength(2);
    expect(lines).toContain('directive_result_success');
    expect(lines).toContain('directive_result_fail');
    expect(lines).toContain('directive_result_unjudged');
    expect(lines).not.toContain('directive_arrived');
    expect(lines.at(-1)).toBe('end_again');
  });

  it('무효 승과 룰렛 승을 가른다', () => {
    expect(linesFromText('어젯밤 총성이 울렸지만, 의사의 손길로 아무도 사라지지 않았습니다!')).toEqual(['morning_saved']);
    expect(linesFromText('불이 들어오자 학생1 님이 쓰러져 있습니다! 학생2 님도 슬픔을 견디지 못하고 떠났습니다.')).toEqual(['blackout_lights_down', 'grief_follow']);
    expect(linesFromText('마피아 색출에 성공했습니다! 학생1 님은 마피아였습니다.')).toEqual(['exile_mafia']);
    const state = createRoom('2468');
    state.public.phase = 'ended';
    state.public.winner = 'town';
    state.public.winReason = '마피아가 수에서 앞섰지만, 지령이 실패 상태라 그 승리는 무효입니다. 시민의 승리입니다.';
    state.public.revealedDirectives = [];
    state.public.detectiveKings = [];
    expect(planVoice(null, state)[0]).toBe('end_town_void');
    state.public.winReason = '룰렛 끝에 마피아가 남지 않았습니다. 시민의 승리입니다.';
    expect(planVoice(null, state)[0]).toBe('end_town_roulette');
  });

  it('30초·10초 안내는 그 선을 넘는 순간 한 번이다', () => {
    expect(clockLine('day', 29, 31, 180_000)).toBe('day_time_30');
    expect(clockLine('day', 28, 29, 180_000)).toBeNull();
    expect(clockLine('day', 9, 11, 180_000)).toBe('day_time_10');
    expect(clockLine('vote', 9, 11, 60_000)).toBe('vote_time_10');
    expect(clockLine('night', 9, 11, 40_000)).toBe('night_time_10');
    expect(clockLine('day', 20, null, 20_000)).toBeNull();
    expect(clockLine('day', 20, 25, 20_000)).toBeNull();
  });

  it('mp3가 있는 자막만 브라우저 TTS를 끈다', () => {
    expect(captionHasVoice('직업을 확인하고, 낮 토론을 시작하세요.')).toBe(true);
    expect(captionHasVoice(NIGHT_CAPTION)).toBe(true);
    expect(captionHasVoice('지목할 사람을 모두 함께 고르세요.')).toBe(true);
    expect(captionHasVoice('모든 표가 드러났습니다.')).toBe(false);
    expect(captionHasVoice('발소리가 멈췄습니다…')).toBe(false);
  });
});
