import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { stagesOf } from '../game/journey';
import { setWorld, WORLDS } from '../game/world';
import type { WorldId } from '../game/worlds/types';
import { heroArt, journeyHtml, rivalArt, stageArt } from './journeyView';

afterEach(() => void setWorld('joseon'));

describe('여정 화면', () => {
  it.each(['joseon', 'china', 'japan'] as WorldId[])('%s: 첫 화면 바탕과 길 지도, 고장마다 안내가 그려진다', (id) => {
    setWorld(id);
    expect(heroArt()).toMatch(/art\/.+\.webp$/);
    expect(journeyHtml(null)).toContain(WORLDS[id].w.roadEnd);
    for (const s of stagesOf(id)) expect(journeyHtml(s.id)).toContain(s.town);
  });

  it('본편 그림은 옮기지 않았다 (파일이 모두 그 자리에 있다)', () => {
    const file = (url: string) => url.replace(/^.*art\//, 'public/art/');
    for (const url of [heroArt(), ...stagesOf('joseon').flatMap((s) => [stageArt(s.id), rivalArt(s.id)])]) expect(existsSync(file(url)), url).toBe(true);
  });
});
