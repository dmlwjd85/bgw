import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

// GitHub Pages: https://dmlwjd85.github.io/bgw/gems/
// 스토어 앱용(VITE_BGW_APP=1)은 기기 안의 파일을 /gems/ 에서 연다. app/README.md 참고.
const appBuild = process.env.VITE_BGW_APP === '1';
export default defineConfig({
  base: appBuild ? '/gems/' : '/bgw/gems/',
  server: { port: 5175 },
  preview: { port: 4175 },
  // 두 판: 조선의 거상(/gems/) · 조선 대행수(/gems/dhs/)
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        dhs: resolve(__dirname, 'dhs/index.html'),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    testTimeout: 60000,
  },
});
