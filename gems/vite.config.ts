import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

// GitHub Pages: https://dmlwjd85.github.io/bgw/gems/
export default defineConfig({
  base: '/bgw/gems/',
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
