#!/usr/bin/env node
// 스토어 앱에 담을 웹 화면을 app/www/ 에 모은다.
//
//   node app/scripts/build-web.mjs            이미 설치된 의존성으로 빌드만
//   node app/scripts/build-web.mjs --install  각 폴더에서 npm ci 부터
//   node app/scripts/build-web.mjs --test     빌드 전에 각 폴더의 테스트도 실행
//
// GitHub Pages 배포(.github/workflows/deploy-pages.yml)와 같은 순서로 허브와 게임을 빌드하되,
// VITE_BGW_APP=1 을 주어 주소가 /bgw/ 가 아니라 / 에서 시작하게 한다(shared/app-shell.js 참고).
import { spawnSync } from 'node:child_process';
import { buildPacks } from './game-packs.mjs';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.resolve(appDir, '..');
const www = path.join(appDir, 'www');
const flags = new Set(process.argv.slice(2));
const install = flags.has('--install');
const runTests = flags.has('--test');

/** [폴더, www 안의 자리]. 허브가 먼저여야 한다(맨 위에 놓이고 게임이 그 아래로 들어간다). */
const projects = [
  ['boardgameworld-web', ''],
  ['rr', 'rr'],
  ['mafia', 'mafia'],
  ['gems', 'gems'],
  ['chess', 'chess'],
];

// 빌드할 때만 앱용 값을 준다. 설치와 테스트는 웹과 같은 환경에서 돈다(테스트는 웹 주소 /bgw/ 를 기준으로 쓴다).
// 앱 안에서는 웹 설치판의 '새 버전 확인'을 쓰지 않으므로 버전 값을 넘기지 않는다(스토어가 업데이트한다).
const webEnv = { ...process.env };
delete webEnv.VITE_BGW_APP;
const appEnv = { ...webEnv, VITE_BGW_APP: '1' };
delete appEnv.VITE_APP_VERSION;
delete appEnv.VITE_APP_BUILT_AT;

function run(dir, args, env = webEnv) {
  console.log(`\n▶ ${dir}: npm ${args.join(' ')}`);
  const result = spawnSync('npm', args, {
    cwd: path.join(repo, dir),
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    console.error(`\n✖ ${dir}: npm ${args.join(' ')} 실패 (종료 코드 ${result.status ?? result.signal})`);
    process.exit(result.status || 1);
  }
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) walk(file, out);
    else out.push(file);
  }
  return out;
}

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

for (const [dir, slot] of projects) {
  if (install) run(dir, [existsSync(path.join(repo, dir, 'package-lock.json')) ? 'ci' : 'install']);
  if (runTests) run(dir, ['test']);
  run(dir, ['run', 'build'], appEnv);
  const dist = path.join(repo, dir, 'dist');
  const dest = path.join(www, slot);
  mkdirSync(dest, { recursive: true });
  cpSync(dist, dest, { recursive: true });
}

// 서비스 워커는 브라우저 설치판용이다. 앱에서는 등록하지 않으므로 파일도 뺀다.
for (const file of ['sw.js', 'mafia/sw.js']) rmSync(path.join(www, file), { force: true });

// 확인: 화면마다 index.html 이 있고, 웹 전용 주소(/bgw/)로 파일을 찾는 화면이 없어야 한다.
const pages = ['', 'aquarium', 'hockey', 'lens', 'mansion', 'rr', 'mafia', 'gems/dhs', 'chess'];
const problems = [];
for (const page of pages) {
  const file = path.join(www, page, 'index.html');
  if (!existsSync(file)) {
    problems.push(`${page || '(허브)'}: index.html 이 없습니다`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  const stale = html.match(/(?:src|href)="\/bgw\/[^"]*"/g);
  if (stale) problems.push(`${page || '(허브)'}: 웹 전용 주소가 남아 있습니다 → ${stale.slice(0, 3).join(', ')}`);
}
if (problems.length) {
  console.error('\n✖ 앱용 웹 화면 확인 실패\n - ' + problems.join('\n - '));
  process.exit(1);
}

// 앱의 오프라인 기준 목록과 웹 배포용 변경 파일은 반드시 같은 앱 빌드로 만든다.
buildPacks(www, flags.has('--feed') ? path.join(repo, 'pages/mobile/v1') : null);
rmSync(path.join(www, '.vite'), { recursive: true, force: true });
const files = walk(www);
const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
console.log(`\n✔ app/www 준비 완료: 파일 ${files.length}개, ${(bytes / 1024 / 1024).toFixed(1)} MB`);
console.log('  다음: (app 폴더에서) npx cap sync android');
