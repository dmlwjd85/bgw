import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { offlineBuild } from '../shared/offline-build.mjs';

// GitHub Pages 프로젝트 사이트: https://dmlwjd85.github.io/bgw/ → base는 /bgw/
export default defineConfig(({ command }) => ({
  plugins: [react(), offlineBuild('hub')],
  build: {
    sourcemap: false,
    rollupOptions: { input: ['index.html', 'aquarium/index.html', 'hockey/index.html', 'lens/index.html'] },
  },
  base: command === 'build' ? '/bgw/' : '/',
}));
