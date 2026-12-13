import { defineConfig } from 'vite';
// 스토어 앱용(VITE_BGW_APP=1)은 기기 안의 파일을 /gostop/ 에서 연다. app/README.md 참고.
const appBuild = process.env.VITE_BGW_APP === '1';
export default defineConfig({
  base: appBuild ? '/gostop/' : '/bgw/gostop/',
  server: {
    fs: { allow: ['.', '../shared/resume-kit.js', '../shared/app-shell.js'] },
    proxy: { '/bgw/gostop/ws': { target: 'ws://127.0.0.1:3000', ws: true } },
  },
  build: { copyPublicDir: true },
});
