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
import { FOCUS_LINES, captionHasVoice, clockLine, isFocusLine, linesFromText, lobbyBlockLine, planVoice, voiceSnap, PLAY_DIRECTIVE_ARRIVED } from './cues';
import { SHORT_LINES } from './lines-short';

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
  it('대기실 안내는 소리로 틀지 않는다', () => {
    const empty = createRoom('2468');
    expect(planVoice(null, empty)).toEqual([]);
    expect(planVoice(voiceSnap(empty), sit(1))).toEqual([]);
    expect(planVoice(voiceSnap(sit(3)), ready(sit(4)))).toEqual([]);
  });

  it('시작이 막히면 인원·준비 안내를 고른다', () => {
    expect(lobbyBlockLine('최소 4명이 앉아야 시작합니다.')).toBe('lobby_need_four');
    expect(lobbyBlockLine('아직 준비하지 않은 학생이 1명 있습니다.')).toBe('lobby_wait_ready');
    expect(lobbyBlockLine('마피아는 1명 이상이어야 합니다.')).toBeNull();
  });

  it('게임 시작은 공통 한 줄만 내고 직업 소개는 소리로 틀지 않는다', () => {
    let state = ready(sit(8));
    state = setConfig(state, { mafia: 3, police: 1, doctor: 1, lawyer: 1, detective: 1, avenger: 1, lovers: true, rolesCustom: true }).state;
    const lobby = voiceSnap(state);
    const started = startGame(state, zero, 1_000_000).state;
    const lines = planVoice(lobby, started);
    expect(lines).toEqual(['game_start']);
    expect(lines.some((id) => id.startsWith('role_') || id.startsWith('directive_'))).toBe(false);
    expect(PLAY_DIRECTIVE_ARRIVED).toBe(false);
    const again = planVoice(lobby, started.public);
    expect(again).toEqual(lines);
  });

  it('밤 시작은 모두에게 같은 한 줄이고 직업 차례는 틀지 않는다', () => {
    let state = ready(sit(4));
    state = setConfig(state, { mafia: 1, police: 0, doctor: 0, rolesCustom: true }).state;
    const started = startGame(state, zero, 1_000_000, 'night').state;
    const lines = planVoice(voiceSnap(state), started);
    expect(lines).toEqual(['game_start', 'night_start']);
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
    expect(morningLines).toEqual(['morning_killed']);
    expect(morningLines.some((id) => id.startsWith('directive_'))).toBe(false);

    const vote = skipPhase(morning, 3_000_000, zero);
    expect(vote.public.phase).toBe('vote');
    const voteLines = planVoice(voiceSnap(morning), vote);
    expect(voteLines).toEqual(['vote_start']);
    const target = vote.secret.roles.findIndex((role, index) => role !== 'mafia' && vote.public.seats[index]?.alive);
    expect(target).toBeGreaterThanOrEqual(0);
    let cast = vote;
    for (const seat of cast.public.seats.map((_, index) => index).filter((index) => cast.public.seats[index]?.alive)) {
      const res = applyPlayerAction(cast, { type: 'vote', seat, target }, 3_000_100);
      if (res.error) throw new Error(`${seat}→${target}: ${res.error}`);
      cast = res.state;
    }
    expect(cast.public.subcaption).toContain('모두 투표했습니다');
    expect(planVoice(voiceSnap(vote), cast)).toEqual([]);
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
    expect(lines).toEqual(['end_town']);
    expect(lines.some((id) => id.startsWith('directive_') || id.startsWith('end_directive') || id === 'end_again')).toBe(false);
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
    expect(isFocusLine('vote_time_10')).toBe(true);
    expect(isFocusLine('day_time_30')).toBe(false);
    expect(isFocusLine('day_time_10')).toBe(false);
    expect(isFocusLine('night_time_10')).toBe(false);
    expect(FOCUS_LINES.every((id) => isFocusLine(id))).toBe(true);
  });

  it('짧은 대사는 재생 키와 같고, 밤 시작은 메아리 길이까지 적혀 있다', () => {
    expect(Object.keys(SHORT_LINES).sort()).toEqual([...FOCUS_LINES].sort());
    expect(SHORT_LINES.night_start).toMatchObject({ text: '밤이 되었습니다… 모두 눈을 감으세요.', seconds: 8.47, ghost: true });
    expect(SHORT_LINES.game_start.text).toBe('카드를 몰래 확인하세요.');
    expect(SHORT_LINES.vote_runoff).toMatchObject({ text: '결선 투표입니다.', seconds: 2.33 });
    expect(SHORT_LINES.end_town_void).toMatchObject({ text: '지령 실패로 시민의 승리입니다.', seconds: 3.84 });
    expect('provisional' in SHORT_LINES.vote_runoff).toBe(false);
    expect('provisional' in SHORT_LINES.end_town_void).toBe(false);
  });

  it('mp3가 있는 자막만 브라우저 TTS를 끈다', () => {
    expect(captionHasVoice('직업을 확인하고, 낮 토론을 시작하세요.')).toBe(true);
    expect(captionHasVoice(NIGHT_CAPTION)).toBe(true);
    expect(captionHasVoice('지목할 사람을 모두 함께 고르세요.')).toBe(true);
    expect(captionHasVoice('모든 표가 드러났습니다.')).toBe(false);
    expect(captionHasVoice('발소리가 멈췄습니다…')).toBe(false);
  });
});
