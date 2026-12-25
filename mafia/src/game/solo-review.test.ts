import { describe, expect, it } from 'vitest';
import { addBot } from './bots';
import { makePlan } from './casebook';
import { applyRecommendation, createRoom, joinSeat, setSeatReady } from './engine';
import { startCase } from './investigate';
import { soloReview } from './solo-review';

function ended() {
  let lobby = setSeatReady(joinSeat(createRoom('123456'), 0, 'me', '나').state, 0, true).state;
  for (let i = 0; i < 6; i++) lobby = addBot(lobby).state;
  const s = startCase(applyRecommendation(lobby).state, makePlan('quick', 0, '20261215', 34), 1000, 'id').state;
  const roles = s.secret.roles;
  const police = roles.indexOf('police');
  [roles[0], roles[police]] = ['police', roles[0]!];
  s.public.phase = 'ended';
  s.public.winner = 'mafia';
  const bad = roles.indexOf('mafia');
  s.secret.investigations = [{ seat: 0, target: bad, mafia: true, day: 2 }] as typeof s.secret.investigations;
  return { s, bad };
}

describe('다음 판에 해 볼 것', () => {
  it('마피아를 찾고도 말하지 않아 졌으면 그 얘기를 해 준다', () => {
    const { s, bad } = ended();
    expect(soloReview(s)!.tip).toContain('조사 결과');
    s.secret.mystery!.history = [{ seat: 0, to: bad, tag: 'police-mafia', text: '', key: 'day:2', day: 2 }];
    expect(soloReview(s)!.tip).not.toContain('아무도 몰랐어요');
  });
});
