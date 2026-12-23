#!/usr/bin/env node
// shared/ads/config.js 의 앱 ID를 안드로이드 strings.xml 에 넣는다.
// 실제 ID로 바꿀 때는 config.js (또는 VITE_ADMOB_APP_ID)만 고치고 이 스크립트를 다시 돌리면 된다.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { adsConfig } from '../../shared/ads/config.js';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const strings = path.join(appDir, 'android/app/src/main/res/values/strings.xml');
const xml = readFileSync(strings, 'utf8');
const next = xml.replace(
  /<string name="admob_app_id">[^<]*<\/string>/,
  `<string name="admob_app_id">${adsConfig.appId}</string>`
);
if (next === xml && !xml.includes('admob_app_id')) {
  throw new Error('strings.xml 에 admob_app_id 가 없습니다');
}
writeFileSync(strings, next);
console.log('AdMob 앱 ID:', adsConfig.appId);
