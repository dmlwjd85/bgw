import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { offlineBuild, trialGate } from '../shared/offline-build.mjs';
import { woff2Only } from '../shared/woff2-only.mjs';

// 두 빌드가 /bgw/gems/ 아래의 공용 그림과 소리를 함께 쓴다.
// 앱에는 대행수만 넣고, 웹 초대용 파일은 Pages 배포 직전에만 합친다.
export default defineConfig(({ mode }) => {
  const invite = mode === 'invite';
  return {
    // 스토어 앱용(VITE_BGW_APP=1)은 기기 안의 파일을 /gems/ 에서 연다.
    base: process.env.VITE_BGW_APP === '1' ? '/gems/' : '/bgw/gems/',
    plugins: [woff2Only(), ...(invite ? [trialGate()] : [trialGate(), offlineBuild('gems')])],
    server: { port: 5175 },
    preview: { port: 4175 },
    build: {
      sourcemap: false,
      copyPublicDir: !invite,
      outDir: invite ? 'dist-invite' : 'dist',
      assetsDir: invite ? 'invite-assets' : 'assets',
      rollupOptions: {
        input: resolve(__dirname, invite ? 'index.html' : 'dhs/index.html'),
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
      setupFiles: ['src/testSetup.ts'],
      testTimeout: 60000,
    },
  };
});
