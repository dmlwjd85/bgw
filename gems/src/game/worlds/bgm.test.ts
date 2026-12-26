import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { WORLDS } from '../world';

it('편마다 정해 둔 배경 음악은 파일이 실제로 있다', () => {
  const names = Object.values(WORLDS).flatMap((w) => Object.values(w.bgm ?? {}));
  for (const n of names) expect(existsSync(`public/bgm/${n}.mp3`), n).toBe(true);
});
