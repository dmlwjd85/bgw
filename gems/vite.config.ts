import { defineConfig } from 'vitest/config';

// GitHub Pages: https://dmlwjd85.github.io/bgw/gems/
export default defineConfig({
  base: '/bgw/gems/',
  server: { port: 5175 },
  preview: { port: 4175 },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    testTimeout: 60000,
  },
});
