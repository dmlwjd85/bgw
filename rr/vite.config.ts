import { trialGate } from '../shared/offline-build.mjs';
import fs from 'node:fs';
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
    '.woff2': 'font/woff2',
  };
  return {
    name: 'rr-assets',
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

// GitHub Pages 프로젝트 사이트 하위 경로: https://dmlwjd85.github.io/bgw/rr/
// 스토어 앱용(VITE_BGW_APP=1)은 기기 안의 파일을 /rr/ 에서 연다. app/README.md 참고.
const appBuild = process.env.VITE_BGW_APP === '1';
export default defineConfig({
  base: appBuild ? '/rr/' : '/bgw/rr/',
  plugins: [trialGate(), classroomAssets()],
  build: { sourcemap: false },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
