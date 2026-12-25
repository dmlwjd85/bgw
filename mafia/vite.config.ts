import fs from 'node:fs';
import { offlineBuild, trialGate } from '../shared/offline-build.mjs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vitest/config';

const assetRoot = path.resolve('assets');

function classroomAssets(): Plugin {
  const types: Record<string, string> = {
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
  };
  return {
    name: 'mafia-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const raw = req.url?.split('?')[0] ?? '';
        const mark = '/assets/';
        const at = raw.indexOf(mark);
        if (at < 0) return next();
        const rel = decodeURIComponent(raw.slice(at + mark.length));
        if (!rel || rel.includes('..') || rel.includes('\\')) return next();
        const file = path.join(assetRoot, rel);
        if (!file.startsWith(assetRoot) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
      });
    },
    closeBundle() {
      if (!fs.existsSync(assetRoot)) return;
      const dest = path.resolve('dist/assets');
      fs.mkdirSync(dest, { recursive: true });
      for (const name of fs.readdirSync(assetRoot)) {
        if (name.endsWith('.md')) continue;
        const from = path.join(assetRoot, name);
        if (fs.statSync(from).isFile()) fs.copyFileSync(from, path.join(dest, name));
      }
    },
  };
}

// GitHub Pages: https://dmlwjd85.github.io/bgw/mafia/
// 스토어 앱용(VITE_BGW_APP=1)은 기기 안의 파일을 /mafia/ 에서 연다. app/README.md 참고.
const appBuild = process.env.VITE_BGW_APP === '1';
export default defineConfig({
  base: appBuild ? '/mafia/' : '/bgw/mafia/',
  plugins: [trialGate(), classroomAssets(), offlineBuild('mafia')],
  build: { sourcemap: false },
  server: { port: 5174 },
  preview: { port: 4174 },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // AI끼리 여러 판을 끝까지 돌리는 테스트가 있어, 느린 CI에서도 넉넉하게 기다린다.
    testTimeout: 60000,
  },
});
