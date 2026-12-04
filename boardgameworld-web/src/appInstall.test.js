import test from 'node:test';
import assert from 'node:assert/strict';
import { inAppBrowser, installSteps } from './appInstall.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';

test('기기·브라우저마다 맞는 설치 안내', () => {
  assert.match(installSteps(IPHONE).title, /아이폰/);
  assert.match(installSteps(IPHONE).items.join(' '), /홈 화면에 추가/);
  assert.match(installSteps(ANDROID).title, /안드로이드/);
  assert.match(installSteps(`${ANDROID} KAKAOTALK 10.0`).title, /카카오톡에서는 설치가 안 돼요/);
  assert.match(installSteps(`${IPHONE} KAKAOTALK`).items.join(' '), /Safari로 열기/);
  assert.match(installSteps('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0').title, /컴퓨터/);
  assert.equal(inAppBrowser(ANDROID), null);
});
