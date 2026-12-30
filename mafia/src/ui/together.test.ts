import { readFileSync, existsSync } from 'node:fs';
import { MANOR } from '../game/trial';
import { describe, expect, it } from 'vitest';
import { ART } from '../assets';
import { addBot } from '../game/bots';
import { applyRecommendation, createClassicRoom, setConfig } from '../game/engine';
import { rouletteSceneHtml, settingsHtml } from './markup';
import { seatIcon } from './icons';

function room(n: number) {
  let s = createClassicRoom('1234');
  for (let i = 0; i < n; i++) s = addBot(s).state;
  return s;
}
const file = (src: string) => new URL(`../../public/art/${src.split('/art/')[1]}`, import.meta.url);

describe('같이 하기 방장 설정', () => {
  it('직업 수는 그림과 − + 단추로 고친다', () => {
    const html = settingsHtml(room(8).public);
    for (const key of ['mafia', 'police', 'doctor', 'day', 'night', 'vote']) {
      expect(html).toContain(`data-cfg="${key}"`);
      expect(html.split(`data-act="cfg-step" data-k="${key}"`)).toHaveLength(3);
    }
    expect(html).toContain(ART.roles.mafia);
    expect(html).toContain('추천 구성이에요');
    expect(html).toContain('어느 쪽이 이겨도');
  });
  it('10명은 마피아 2명을 권하고, 한쪽으로 기울었다고 말하지 않는다', () => {
    const s = room(10);
    expect(s.public.config.mafia).toBe(2);
    expect(settingsHtml(s.public)).toContain('어느 쪽이 이겨도');
    expect(s.public.warning).toBe('');
  });
  it('규칙은 정통이 기본이고, 저택의 밤을 고르면 덤이 모두 켜진다', () => {
    const s = room(9);
    expect(settingsHtml(s.public)).toMatch(/data-v="classic" aria-pressed="true"/);
    const manor = setConfig(s, MANOR).state;
    expect(settingsHtml(manor.public)).toMatch(/data-v="manor" aria-pressed="true"/);
    expect(manor.public.config).toMatchObject({ trial: true, orders: true, events: true, dig: true });
    // 하나만 끄면 어느 쪽도 아니라고 말한다.
    expect(settingsHtml(setConfig(manor, { events: false }).state.public)).toContain('직접 고른 규칙이에요');
  });
  it('추천에서 벗어나 기울면, 어떻게 하면 팽팽해지는지 알려 준다', () => {
    const s = room(11);
    expect(settingsHtml(s.public)).toContain('어느 쪽이 이겨도');
    expect(settingsHtml(setConfig(s, { mafia: 3 }).state.public)).toContain('마피아를 한 명 줄이면 더 팽팽해져요');
    expect(settingsHtml(setConfig(s, { avenger: 1 }).state.public)).not.toContain('복수의 화신을 넣으면');
  });
  it('직접 고치면 추천으로 되돌리는 단추가 살아난다', () => {
    const s = setConfig(room(9), { mafia: 1 }).state;
    expect(settingsHtml(s.public)).toContain('추천으로 되돌리기');
    expect(settingsHtml(applyRecommendation(s).state.public)).toContain('추천 구성이에요');
  });
  it('혼자 하기 설정은 예전 칸 그대로다', () => {
    const html = settingsHtml(room(8).public, true);
    expect(html).not.toContain('cfg-step');
    expect(html).toContain('인원에 맞게 직업 수 정하기');
  });
});

describe('러시안 룰렛', () => {
  const pub = room(8).public;
  const at = (step: 'spin' | 'shot') => rouletteSceneHtml({ ...pub, phase: 'roulette', roulette: { ...pub.roulette, step, count: 2, victim: 3 } } as typeof pub);
  it('총이 도는 동안에는 누구인지 새지 않고, 쏜 뒤에만 얼굴과 이름이 나온다', () => {
    expect(at('spin')).not.toContain(pub.seats[3]!.name);
    expect(at('spin')).not.toContain(seatIcon(pub.seats[3]!, 3));
    expect(at('spin').split(ART.roles.mafia)).toHaveLength(3);
    expect(at('shot')).toContain(pub.seats[3]!.name);
    expect(at('shot')).toContain(seatIcon(pub.seats[3]!, 3));
  });
});

describe('직업 카드 그림', () => {
  it('모든 직업과 카드 뒷면, 투표 봉투가 실제 그림 파일로 있다', () => {
    for (const src of [...Object.values(ART.roles), ART.ballot]) {
      expect(existsSync(file(src)), src).toBe(true);
      // 색만 칠한 임시 그림은 몇백 바이트다.
      expect(readFileSync(file(src)).length, src).toBeGreaterThan(5000);
    }
  });
});
