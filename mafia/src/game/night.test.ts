import { describe, expect, it } from 'vitest';
import {
  doctorSavedTarget,
  morningCardOf,
  nightCardOf,
  nightPromptOf,
  NIGHT_PROMPT,
  policeInvestigations,
  resolveMafiaTarget,
} from './night';

const living = (n: number) => new Set(Array.from({ length: n }, (_, i) => i));

describe('마피아 다수결', () => {
  it('가장 많은 지목을 고르고, 자기 자신은 세지 않는다', () => {
    const picks = [2, 2, 3, null, null];
    expect(resolveMafiaTarget(picks, [0, 1], living(5), () => 0)).toBe(2);
    expect(resolveMafiaTarget([0, 2, 2], [0, 1], living(3), () => 0)).toBe(2);
  });

  it('동점이면 rng로 하나를 고른다', () => {
    const picks = [2, 3, null, null];
    expect(resolveMafiaTarget(picks, [0, 1], living(4), () => 0)).toBe(3);
    expect(resolveMafiaTarget(picks, [0, 1], living(4), () => 0.99)).toBe(2);
  });

  it('지목이 없으면 null이다', () => {
    expect(resolveMafiaTarget([null, null], [0, 1], living(2), () => 0)).toBeNull();
    expect(resolveMafiaTarget([0, 1], [0, 1], living(2), () => 0)).toBeNull();
  });
});

describe('의사 보호', () => {
  it('지목과 같으면 살리고, 바로 전 밤과 같으면 실패한다', () => {
    const alive = living(4);
    expect(doctorSavedTarget([null, 2, null, null], [1], [null, null, null, null], 2, alive)).toBe(true);
    expect(doctorSavedTarget([null, 2, null, null], [1], [null, 2, null, null], 2, alive)).toBe(false);
    expect(doctorSavedTarget([null, 3, null, null], [1], [null, null, null, null], 2, alive)).toBe(false);
    expect(doctorSavedTarget([null, null, null, null], [1], [null, null, null, null], 2, alive)).toBe(false);
  });
});

describe('경찰 조사 시각', () => {
  it('조사 목록은 고른 뒤에 만들어지고, 자기 자신은 빼다', () => {
    const rows = policeInvestigations([null, 0, null], [1], ['mafia', 'police', 'citizen'], living(3), 2);
    expect(rows).toEqual([{ seat: 1, target: 0, mafia: true, day: 2 }]);
    expect(policeInvestigations([null, 1, null], [1], ['mafia', 'police', 'citizen'], living(3), 2)).toEqual([]);
  });
});

describe('밤 제목과 아침 카드', () => {
  it('제목은 짧고 직업마다 다르다', () => {
    expect(nightPromptOf('mafia')).toBe('제거할 사람');
    expect(nightPromptOf('doctor')).toBe('지킬 사람');
    expect(nightPromptOf('police')).toBe('조사할 사람');
    expect(nightPromptOf('citizen')).toBe('의심가는 사람');
    const lengths = Object.values(NIGHT_PROMPT).map((text) => [...text].length);
    expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(2);
  });

  it('아침 카드는 직업과 관계없이 같은 제목·머리글·본문이다', () => {
    const police = morningCardOf({ role: 'police', investigation: { name: '하늘빛', mafia: true } });
    const citizen = morningCardOf({ role: 'citizen', investigation: null });
    const mafia = morningCardOf({ role: 'mafia', investigation: null });
    expect(police.title).toBe(citizen.title);
    expect(police.kicker).toBe(citizen.kicker);
    expect(mafia.title).toBe(citizen.title);
    expect(police.detail).toBe('특이 사항 없음');
    expect(citizen.detail).toBe('특이 사항 없음');
    expect(mafia.detail).toBe(citizen.detail);
  });

  it('밤 확인 카드는 같은 제목·머리글이고 경찰만 조사 결과가 있다', () => {
    const policeHit = nightCardOf({ role: 'police', targetSeat: 2, mafia: true });
    const policeMiss = nightCardOf({ role: 'police', targetSeat: 4, mafia: false });
    const mafia = nightCardOf({ role: 'mafia', targetSeat: 1, mafia: false });
    const doctor = nightCardOf({ role: 'doctor', targetSeat: 1, mafia: false });
    const citizen = nightCardOf({ role: 'citizen', targetSeat: 1, mafia: true });
    expect(policeHit.title).toBe(mafia.title);
    expect(policeHit.kicker).toBe(citizen.kicker);
    expect(doctor.title).toBe(citizen.title);
    expect(policeHit.detail).toBe('3번 · 마피아');
    expect(policeMiss.detail).toBe('5번 · 시민');
    expect(mafia.detail).toBe('지목 완료');
    expect(doctor.detail).toBe('보호 완료');
    expect(citizen.detail).toBe('의심 기록 완료');
    const lengths = [mafia.detail, doctor.detail, citizen.detail].map((text) => [...text].length);
    expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(4);
  });
});
