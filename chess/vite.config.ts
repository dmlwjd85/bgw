import { copyFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import { offlineBuild } from '../shared/offline-build.mjs';
import { woff2Only } from '../shared/woff2-only.mjs';

// AI 대전 엔진(Stockfish.js, GPLv3)을 public/engine/ 에 복사해 둔다. AI와 둘 때만 불러온다.
const SF = 'node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232';
function engineFiles() {
  return {
    name: 'chess-engine-files',
    buildStart() {
      mkdirSync('public/engine', { recursive: true });
      copyFileSync(`${SF}.js`, 'public/engine/sf.js');
      copyFileSync(`${SF}.wasm`, 'public/engine/sf.wasm');
      copyFileSync('node_modules/stockfish/Copying.txt', 'public/engine/LICENSE.txt');
    },
  };
}

// GitHub Pages: https://dmlwjd85.github.io/bgw/chess/
export default defineConfig({
  base: '/bgw/chess/',
  plugins: [woff2Only(), engineFiles(), offlineBuild('chess')],
  build: { sourcemap: false },
  server: { port: 5176 },
  preview: { port: 4176 },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    testTimeout: 60000,
  },
});
