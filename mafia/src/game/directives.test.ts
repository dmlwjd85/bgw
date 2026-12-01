import { describe, expect, it } from 'vitest';
import {
  BOSS_WARNING,
  DAY_DIRECTIVE_KINDS,
  DIRECTIVE_KINDS,
  NIGHT_DIRECTIVE_KINDS,
  buildDirective,
  createDirective,
  directiveSucceeds,
  livingMafia,
  livingTown,
  marksNeeded,
} from './directives';
import { applySuspectPick, createRoom, joinSeat, setConfig, setSeatReady, startGame, skipPhase, applyPlayerAction, ABSTAIN_TARGET } from './engine';
import type { DirectiveKind, GameState } from './types';

const zero = () => 0;

/** 8명(마피아 2, 경찰 1, 의사 1), 첫 낮에서 시작. */
function room(mafia = 2): GameState {
  let state = createRoom('7777');
  for (let i = 0; i < 8; i++) state = joinSeat(state, i, `tok-${i}`, `학생${i + 1}`).state;
  state = setConfig(state, { mafia, police: 1, doctor: 1, rolesCustom: true }).state;
  for (let i = 0; i < 8; i++) state = setSeatReady(state, i, true).state;
  const started = startGame(state, zero, 1_000_000);
  if (started.error) throw new Error(started.error);
  return started.state;
}

function withOrder(state: GameState, kind: DirectiveKind): GameState {
  const next = structuredClone(state);
  next.secret.directive = buildDirective(next, kind, zero);
  return next;
}

/** 투표 단계로 가서 표를 넣는다. at은 투표가 열린 뒤 몇 ms인지. */
function voteAll(state: GameState, plan: Array<[number, number, number?]>): GameState {
  let next = skipPhase(state, 1_000_000, zero);
  expect(next.public.phase).toBe('vote');
  const open = (next.secret.voteDeadline ?? 0) - next.public.config.voteSeconds * 1000;
  for (const [seat, target, after = 1000] of plan) {
    const res = applyPlayerAction(next, { type: 'vote', seat, target }, open + after);
    if (res.error) throw new Error(res.error);
    next = res.state;
  }
  return next;
}

describe('마피아 두목의 지령', () => {
  it('지령마다 한 줄 지령·쉬운 설명·힌트가 있고, 두목의 경고 문구가 있다', () => {
    const state = room();
    expect(BOSS_WARNING).toMatch(/배신자/);
    for (const kind of DIRECTIVE_KINDS) {
      const order = buildDirective(state, kind, zero);
      expect(order.kind).toBe(kind);
      expect(order.text.length).toBeGreaterThan(8);
      expect(order.howTo?.length ?? 0).toBeGreaterThan(15);
      expect(order.hint?.length ?? 0).toBeGreaterThan(10);
      expect(order.text).not.toMatch(/undefined|NaN/);
    }
    expect(DIRECTIVE_KINDS.length).toBeGreaterThanOrEqual(15);
  });

  it('게임 시작(아직 밤이 없음)에는 밤 지령이 나오지 않고, 최근 두 번 나온 종류는 피한다', () => {
    let rolls = 0;
    const rng = () => ((rolls = (rolls * 7 + 3) % 97) / 97);
    const state = room();
    for (let i = 0; i < 60; i++) {
      const order = createDirective(state, rng, false);
      expect(DAY_DIRECTIVE_KINDS).toContain(order.kind);
    }
    const kinds = new Set<string>();
    const sim = structuredClone(state);
    for (let i = 0; i < 40; i++) {
      const order = createDirective(sim, rng, true);
      const recent = sim.secret.history.slice(-2).map((row) => row.kind);
      expect(recent).not.toContain(order.kind);
      kinds.add(order.kind);
      sim.secret.history.push({ day: i, kind: order.kind, text: order.text, success: true });
    }
    // 여러 판을 해도 골고루 나온다.
    expect(kinds.size).toBeGreaterThanOrEqual(10);
    expect([...kinds].some((kind) => NIGHT_DIRECTIVE_KINDS.includes(kind as DirectiveKind))).toBe(true);
  });

  it('마피아가 한 명이면 둘 이상이 필요한 지령은 나오지 않는다', () => {
    const state = room(1);
    let n = 0;
    const rng = () => ((n = (n + 0.137) % 1));
    for (let i = 0; i < 80; i++) {
      const kind = createDirective(state, rng, true).kind;
      expect(['vote_split', 'mark_fellow', 'night_unanimous']).not.toContain(kind);
    }
  });

  it('투표 지령을 판정한다', () => {
    const base = room();
    const mafia = livingMafia(base);
    const town = livingTown(base);
    const [a, b] = mafia;

    // 마피아 전원이 지정한 시민에게
    let s = withOrder(base, 'mafia_vote_named');
    const x = s.secret.directive!.targetIds[0];
    expect(directiveSucceeds(voteAll(s, [[a, x], [b, x]]))).toBe(true);
    expect(directiveSucceeds(voteAll(s, [[a, x], [b, ABSTAIN_TARGET]]))).toBe(false);

    // 지정한 시민 0표
    s = withOrder(base, 'zero_votes_on_citizen');
    const y = s.secret.directive!.targetIds[0];
    const other = town.find((t) => t !== y)!;
    expect(directiveSucceeds(voteAll(s, [[a, other], [b, other]]))).toBe(true);
    expect(directiveSucceeds(voteAll(s, [[a, other], [town.find((t) => t !== y && t !== other)!, y]]))).toBe(false);

    // 서로 다른 사람, 기권 불가
    s = withOrder(base, 'vote_split');
    expect(directiveSucceeds(voteAll(s, [[a, town[0]], [b, town[1]]]))).toBe(true);
    expect(directiveSucceeds(voteAll(s, [[a, town[0]], [b, town[0]]]))).toBe(false);
    expect(directiveSucceeds(voteAll(s, [[a, town[0]], [b, ABSTAIN_TARGET]]))).toBe(false);

    // 딱 한 명만 기권
    s = withOrder(base, 'abstain_exactly_one');
    expect(directiveSucceeds(voteAll(s, [[a, ABSTAIN_TARGET], [b, town[1]]]))).toBe(true);
    expect(directiveSucceeds(voteAll(s, [[a, ABSTAIN_TARGET], [b, ABSTAIN_TARGET]]))).toBe(false);
    expect(directiveSucceeds(voteAll(s, [[a, town[0]], [b, town[1]]]))).toBe(false);

    // 투표가 열리고 15초 안에
    s = withOrder(base, 'vote_first_15');
    expect(directiveSucceeds(voteAll(s, [[a, town[0], 3000], [b, town[1], 14000]]))).toBe(true);
    expect(directiveSucceeds(voteAll(s, [[a, town[0], 3000], [b, town[1], 20000]]))).toBe(false);
  });

  it('물음표 지령을 판정한다', () => {
    const base = room();
    const mafia = livingMafia(base);
    const town = livingTown(base);
    const [a, b] = mafia;

    let s = withOrder(base, 'marks_on_citizen');
    const x = s.secret.directive!.targetIds[0];
    const need = marksNeeded(s);
    const markers = [a, b, ...town.filter((t) => t !== x)].slice(0, need);
    let marked = s;
    for (const seat of markers.slice(0, need - 1)) marked = applySuspectPick(marked, seat, x).state;
    expect(directiveSucceeds(marked)).toBe(false);
    marked = applySuspectPick(marked, markers[need - 1], x).state;
    expect(directiveSucceeds(marked)).toBe(true);

    s = withOrder(base, 'mark_fellow');
    let fellows = applySuspectPick(s, a, b).state;
    expect(directiveSucceeds(fellows)).toBe(false);
    fellows = applySuspectPick(fellows, b, a).state;
    expect(directiveSucceeds(fellows)).toBe(true);

    s = withOrder(base, 'few_marks_on_mafia');
    let few = applySuspectPick(s, town[0], a).state;
    expect(directiveSucceeds(few)).toBe(true);
    few = applySuspectPick(few, town[1], a).state;
    expect(directiveSucceeds(few)).toBe(false);
  });

  it('밤 지령을 판정한다', () => {
    const base = room();
    const [a, b] = livingMafia(base);
    let s = withOrder(base, 'night_unanimous');
    s.secret.picks[a] = 5;
    s.secret.picks[b] = 5;
    expect(directiveSucceeds(s)).toBe(true);
    s.secret.picks[b] = 6;
    expect(directiveSucceeds(s)).toBe(false);

    s = withOrder(base, 'night_spare');
    const spared = s.secret.directive!.targetIds;
    s.secret.resolvedTarget = spared[0];
    expect(directiveSucceeds(s)).toBe(false);
    s.secret.resolvedTarget = livingTown(s).find((t) => !spared.includes(t)) ?? null;
    expect(directiveSucceeds(s)).toBe(true);
  });
});
