import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.env.BASE ?? 'http://127.0.0.1:4174/bgw/mafia/';
const outDir = process.env.OUT ?? '/tmp/mafia-wrap';
fs.mkdirSync(outDir, { recursive: true });

const TV = [
  { name: 'tv-1920', width: 1920, height: 1080 },
  { name: 'tv-1366', width: 1366, height: 768 },
  { name: 'tv-1280', width: 1280, height: 720 },
];
const PHONE = [
  { name: 'phone-360', width: 360, height: 740 },
  { name: 'phone-390', width: 390, height: 844 },
  { name: 'phone-412', width: 412, height: 915 },
];
const NAMES = ['가나다라마바사아', '하늘빛바다노을별', '별님달님구름바람', '노을저녁바람소리', '푸른소나무잎사귀', '빨간단풍잎새숲길', '노란해바라기꽃밭', '하얀민들레꽃송이', '검은고양이눈동자', '작은다람쥐꼬리털', '높은산골마을앞길', '깊은바다물결소리'];

const browser = await chromium.launch();
const context = await browser.newContext();
const findings = [];

function auditSource() {
  const skip = (el) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return true;
    const rect = el.getBoundingClientRect();
    return rect.width < 2 || rect.height < 2;
  };
  const textOf = (el) => (el.innerText || '').replace(/\s+/g, ' ').trim();
  const linesOf = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const tops = [];
    let node;
    let lastWidth = 0;
    while ((node = walker.nextNode())) {
      if (!node.textContent.trim()) continue;
      if (node.parentElement && node.parentElement !== el && node.parentElement.closest('button, input, textarea') && node.parentElement !== el) {
        continue;
      }
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (rect.width < 1 || rect.height < 1) continue;
        const top = Math.round(rect.top);
        if (!tops.length || top - tops[tops.length - 1] > 3) tops.push(top);
        lastWidth = rect.width;
      }
    }
    return { lines: tops.length, lastWidth };
  };
  const issues = [];
  const root = document.scrollingElement || document.documentElement;
  if (root.scrollWidth > root.clientWidth + 8) {
    issues.push({ kind: 'hscroll', text: `${root.scrollWidth}>${root.clientWidth}` });
  }
  const shortSel = 'button, h1, h2, h3, .phase, .eyebrow, .code, .role-name, .timer b, .chip b, .chip span, .chip em, .ask, .citizen-count, label, small, .target span, .seat-pick span, .seat-pick small, .icon-choice small';
  for (const el of document.querySelectorAll(shortSel)) {
    if (skip(el)) continue;
    if (el.querySelector('br')) continue;
    if (el.querySelector('input, textarea, button, img') && el.tagName === 'LABEL') continue;
    const text = textOf(el);
    if (!text || text.length > 24) continue;
    const { lines, lastWidth } = linesOf(el);
    const font = parseFloat(getComputedStyle(el).fontSize) || 16;
    if (lines >= 2) issues.push({ kind: 'wrap', text, lines, lastWidth: Math.round(lastWidth), font: Math.round(font) });
    else if (lines >= 2 && lastWidth < font * 1.35) issues.push({ kind: 'orphan', text, lines });
  }
  for (const el of document.querySelectorAll('p, li, .directive, .sub, .outcome, .warn, .caption, .log li, .reveal-orders li')) {
    if (skip(el)) continue;
    const text = textOf(el);
    if (!text) continue;
    const { lines, lastWidth } = linesOf(el);
    const font = parseFloat(getComputedStyle(el).fontSize) || 16;
    if (lines >= 2 && lastWidth < font * 1.25) issues.push({ kind: 'orphan', text: text.slice(0, 80), lines });
    const style = getComputedStyle(el);
    if ((style.overflowX === 'hidden' || style.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2) {
      issues.push({ kind: 'clip', text: text.slice(0, 80) });
    }
  }
  for (const el of document.querySelectorAll('.chip span, .chip em, .survivors span, .target span, .seat-pick span, .seat-pick small, .icon-choice small, button')) {
    if (skip(el)) continue;
    const style = getComputedStyle(el);
    const text = textOf(el);
    if (!text) continue;
    if (el.scrollWidth > el.clientWidth + 2 && (style.overflowX === 'hidden' || style.textOverflow === 'ellipsis' || style.whiteSpace === 'nowrap')) {
      issues.push({ kind: 'clip', text: text.slice(0, 40) });
    }
  }
  const boxes = [...document.querySelectorAll('button, .chip, .rail, .narration, .title-copy, .player-top, .role-plate, .view-switch, .pocket')].filter((el) => !skip(el));
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      if (a.contains(b) || b.contains(a)) continue;
      const r1 = a.getBoundingClientRect();
      const r2 = b.getBoundingClientRect();
      const x = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
      const y = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
      if (x > 6 && y > 6) {
        issues.push({ kind: 'overlap', text: `${textOf(a).slice(0, 24)} × ${textOf(b).slice(0, 24)}` });
      }
    }
  }
  const seen = new Set();
  return issues.filter((item) => {
    const key = `${item.kind}:${item.text}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function look(page, where, size) {
  await page.setViewportSize({ width: size.width, height: size.height });
  await page.waitForTimeout(180);
  const issues = await page.evaluate(auditSource);
  for (const issue of issues) findings.push({ where, size: size.name, ...issue });
  if (issues.length && process.env.SHOT === '1') {
    const file = `${outDir}/${where}-${size.name}.png`;
    await page.screenshot({ path: file, fullPage: false });
  }
  return issues.length;
}

async function lookAll(page, where, sizes) {
  let n = 0;
  for (const size of sizes) n += await look(page, where, size);
  return n;
}

async function attr(page, name) {
  return page.locator('#app').getAttribute(name);
}
async function still(page) {
  await page.locator('.mosaic').waitFor({ state: 'detached', timeout: 2500 }).catch(() => undefined);
  await page.waitForTimeout(80);
}
async function skip(host) {
  const before = `${await attr(host, 'data-phase')}|${await attr(host, 'data-night-step')}|${await attr(host, 'data-roulette')}`;
  await host.getByRole('button', { name: '넘어가기' }).click();
  await host.waitForFunction((prev) => {
    const el = document.querySelector('#app');
    const now = `${el?.getAttribute('data-phase')}|${el?.getAttribute('data-night-step')}|${el?.getAttribute('data-roulette')}`;
    return now !== prev;
  }, before, { timeout: 8000 });
  await still(host);
}

const host = await context.newPage();
await host.setViewportSize({ width: 1920, height: 1080 });
const players = [];

try {
  await host.goto(`${base}?local=1`);
  await lookAll(host, 'home', [...TV, ...PHONE]);
  await host.setViewportSize(TV[0]);
  await host.getByRole('button', { name: '교실 화면 (선생님)' }).click();
  await host.getByRole('button', { name: '방 만들기' }).waitFor();
  await lookAll(host, 'create', TV);
  await host.setViewportSize(TV[0]);
  await host.getByRole('button', { name: '방 만들기' }).click();
  await host.locator('#app[data-room-code]').waitFor();
  const code = await attr(host, 'data-room-code');

  const joiner = await context.newPage();
  await joiner.setViewportSize(PHONE[2]);
  await joiner.addInitScript((token) => sessionStorage.setItem('mafia-player-token', token), `audit-join-${crypto.randomUUID()}`);
  await joiner.goto(`${base}?local=1#play`);
  await lookAll(joiner, 'code', PHONE);
  await joiner.close();

  for (let i = 0; i < 12; i++) {
    const page = await context.newPage();
    await page.setViewportSize(PHONE[2]);
    await page.addInitScript((token) => sessionStorage.setItem('mafia-player-token', token), `audit-${i}-${crypto.randomUUID()}`);
    await page.goto(`${base}?local=1&room=${code}`);
    if (i === 0) await lookAll(page, 'seats', PHONE);
    await page.setViewportSize(PHONE[2]);
    await page.locator(`[data-seat-pick="${i}"]`).click();
    await page.locator(`#app[data-seat="${i}"]`).waitFor({ timeout: 8000 });
    await page.locator('#seat-name').fill(NAMES[i]);
    await page.waitForTimeout(200);
    players.push(page);
  }
  await host.locator('#app[data-joined="12"]').waitFor({ timeout: 15000 });
  await host.getByRole('button', { name: '빼기' }).first().waitFor();
  await lookAll(host, 'lobby', TV);
  await host.setViewportSize(TV[2]);
  await host.screenshot({ path: `${outDir}/after-lobby-tv.png` });
  await lookAll(players[0], 'lobby-self', PHONE);
  await players[0].setViewportSize(PHONE[2]);

  await host.setViewportSize(TV[0]);
  await host.getByRole('button', { name: '시작' }).click();
  await host.locator('#app[data-phase="night"]').waitFor();
  await still(host);
  await lookAll(host, 'night', TV);

  await skip(host);
  await host.locator('#app[data-night-step="mafia"]').waitFor();
  const mafia = [];
  const doctors = [];
  const police = [];
  for (const page of players) {
    const kind = await attr(page, 'data-act-kind');
    if (kind === 'kill') mafia.push(page);
    if (kind === 'protect') doctors.push(page);
    if (kind === 'investigate') police.push(page);
  }
  if (!mafia.length) throw new Error('마피아 없음');
  await mafia[0].locator('[data-hold]').focus();
  await mafia[0].keyboard.press('Enter');
  await mafia[0].locator('#app[data-card="open"]').waitFor();
  await lookAll(mafia[0], 'mafia-card', PHONE);
  await mafia[0].setViewportSize(PHONE[0]);
  await mafia[0].screenshot({ path: `${outDir}/after-night-phone.png` });

  for (let guard = 0; guard < 4 && (await attr(host, 'data-night-step')) !== 'doctor'; guard++) await skip(host);
  if (doctors[0]) {
    await doctors[0].locator('#app[data-act-kind="protect"]').waitFor({ timeout: 8000 });
    await doctors[0].locator('[data-hold]').focus();
    await doctors[0].keyboard.press('Enter');
    await doctors[0].locator('#app[data-card="open"]').waitFor();
    await lookAll(doctors[0], 'doctor-card', PHONE);
    await doctors[0].getByRole('button', { name: '카드 닫기' }).click();
  }
  for (let guard = 0; guard < 4 && (await attr(host, 'data-night-step')) !== 'police'; guard++) await skip(host);
  if (police[0]) {
    await police[0].locator('#app[data-act-kind="investigate"]').waitFor({ timeout: 8000 });
    await police[0].locator('[data-hold]').focus();
    await police[0].keyboard.press('Enter');
    await police[0].locator('#app[data-card="open"]').waitFor();
    await lookAll(police[0], 'police-card', PHONE);
    await police[0].getByRole('button', { name: '카드 닫기' }).click();
  }

  let sawMorning = false;
  for (let guard = 0; guard < 6; guard++) {
    const phase = await attr(host, 'data-phase');
    if (phase === 'morning' && !sawMorning) {
      await still(host);
      await lookAll(host, 'morning', TV);
      sawMorning = true;
    }
    if (phase === 'day') break;
    if (phase === 'night' || phase === 'morning') await skip(host);
    else break;
  }
  await host.locator('#app[data-phase="day"]').waitFor();
  await still(host);
  await lookAll(host, 'day', TV);
  await host.setViewportSize(TV[0]);
  await host.screenshot({ path: `${outDir}/after-day-tv.png` });
  await players[1].getByRole('button', { name: '보드 화면' }).click();
  await players[1].locator('#app[data-view="board"]').waitFor();
  await lookAll(players[1], 'board', PHONE);
  await players[1].setViewportSize(PHONE[2]);
  await players[1].getByRole('button', { name: '개인 화면' }).click();

  await skip(host);
  await host.locator('#app[data-phase="vote"]').waitFor();
  await lookAll(host, 'vote-tv', TV);
  await lookAll(players[2], 'vote-phone', PHONE);
  await players[2].setViewportSize(PHONE[2]);

  const living = [];
  for (let i = 0; i < players.length; i++) {
    if ((await attr(players[i], 'data-alive')) === 'true') living.push(i);
  }
  for (let k = 0; k < living.length; k++) {
    const voter = living[k];
    const target = living[(k + 1) % living.length];
    const page = players[voter];
    await page.locator('#app[data-act-kind="vote"]').waitFor({ timeout: 8000 });
    await page.locator(`[data-target="${target}"]`).click();
    await page.locator(`[data-target="${target}"].is-on`).waitFor({ timeout: 4000 });
  }
  await skip(host);
  await host.getByText('마지막 표').waitFor({ timeout: 20000 });
  await still(host);
  await lookAll(host, 'reveal', TV);

  await skip(host);
  for (let guard = 0; guard < 8 && (await attr(host, 'data-phase')) !== 'roulette' && (await attr(host, 'data-phase')) !== 'ended'; guard++) {
    const phase = await attr(host, 'data-phase');
    if (phase === 'night' || phase === 'morning' || phase === 'day') {
      await skip(host);
      continue;
    }
    if (phase === 'vote') {
      const alive = [];
      for (let i = 0; i < players.length; i++) if ((await attr(players[i], 'data-alive')) === 'true') alive.push(i);
      for (let k = 0; k < alive.length; k++) {
        const page = players[alive[k]];
        const target = alive[(k + 1) % alive.length];
        await page.locator('#app[data-act-kind="vote"]').waitFor({ timeout: 8000 });
        await page.locator(`[data-target="${target}"]`).click();
        await page.locator(`[data-target="${target}"].is-on`).waitFor({ timeout: 4000 });
      }
      await skip(host);
      if ((await attr(host, 'data-phase')) === 'reveal') {
        await host.getByText('마지막 표').waitFor({ timeout: 20000 }).catch(() => undefined);
        await skip(host);
      }
      continue;
    }
    if (phase === 'reveal') await skip(host);
    else break;
  }
  if ((await attr(host, 'data-phase')) === 'roulette') {
    await still(host);
    await lookAll(host, 'roulette', TV);
    await host.locator('#app[data-phase="night"], #app[data-phase="ended"]').waitFor({ timeout: 12000 });
  }
  let ghost = null;
  for (const page of players) if ((await attr(page, 'data-spectate')) === 'true') ghost = page;
  if (ghost) await lookAll(ghost, 'spectate', PHONE);

  for (let guard = 0; guard < 6 && (await attr(host, 'data-phase')) !== 'ended'; guard++) {
    const phase = await attr(host, 'data-phase');
    if (phase === 'night' || phase === 'morning' || phase === 'day' || phase === 'reveal' || phase === 'roulette') {
      await skip(host);
      continue;
    }
    if (phase === 'vote') {
      const alive = [];
      for (let i = 0; i < players.length; i++) if ((await attr(players[i], 'data-alive')) === 'true') alive.push(i);
      let boss = alive[0];
      for (const seat of alive) {
        await players[seat].locator('[data-hold]').focus().catch(() => undefined);
        await players[seat].keyboard.press('Enter').catch(() => undefined);
        const role = await players[seat].locator('.role-name').innerText().catch(() => '');
        if (role === '마피아') boss = seat;
        if ((await attr(players[seat], 'data-card')) === 'open') await players[seat].getByRole('button', { name: '카드 닫기' }).click().catch(() => undefined);
      }
      for (const seat of alive) {
        await players[seat].locator('#app[data-act-kind="vote"]').waitFor({ timeout: 8000 });
        await players[seat].locator(`[data-target="${boss}"]`).click();
        await players[seat].locator(`[data-target="${boss}"].is-on`).waitFor({ timeout: 4000 });
      }
      await skip(host);
      if ((await attr(host, 'data-phase')) === 'reveal') await skip(host);
      continue;
    }
    break;
  }
  await host.locator('#app[data-phase="ended"]').waitFor({ timeout: 20000 }).catch(async () => {
    console.log('ended timeout', await attr(host, 'data-phase'), await attr(host, 'data-night-step'));
  });
  if ((await attr(host, 'data-phase')) === 'ended') {
  await still(host);
  await lookAll(host, 'result', TV);
  }

  const summary = {};
  for (const item of findings) {
    const key = `${item.where}|${item.size}|${item.kind}|${item.text}`;
    summary[key] = (summary[key] || 0) + 1;
  }
  const rows = Object.keys(summary).sort();
  fs.writeFileSync(`${outDir}/report.json`, JSON.stringify(findings, null, 2));
  console.log(`issues ${findings.length}`);
  for (const row of rows) console.log(row);
} catch (error) {
  console.error(error);
  fs.writeFileSync(`${outDir}/report.json`, JSON.stringify(findings, null, 2));
  console.log(`issues before crash ${findings.length}`);
  await host.screenshot({ path: `${outDir}/error-host.png` }).catch(() => undefined);
  process.exitCode = 1;
} finally {
  await browser.close();
}
