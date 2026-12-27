import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { offlineBuild, trialGate } from '../shared/offline-build.mjs';

// GitHub Pages 프로젝트 사이트: https://dmlwjd85.github.io/bgw/ → base는 /bgw/
// 스토어 앱용(VITE_BGW_APP=1)은 기기 안의 파일을 맨 위(/)에서 연다. app/README.md 참고.
const appBuild = process.env.VITE_BGW_APP === '1';

export default defineConfig(({ command }) => ({
  plugins: [trialGate(), react(), offlineBuild('hub')],
  build: {
    sourcemap: false,
    manifest: appBuild, // 앱용 게임마다 필요한 공유 청크와 동적 import를 수집한다.
    rollupOptions: { input: ['index.html', 'aquarium/index.html', 'hockey/index.html', 'lens/index.html', 'mansion/index.html'] },
  },
  base: command === 'build' && !appBuild ? '/bgw/' : '/',
}));
