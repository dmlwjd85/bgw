import { defineConfig } from 'vitest/config';

// GitHub Pages: https://dmlwjd85.github.io/bgw/chess/
export default defineConfig({
  base: '/bgw/chess/',
  server: { port: 5176 },
  preview: { port: 4176 },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    testTimeout: 60000,
  },
});
