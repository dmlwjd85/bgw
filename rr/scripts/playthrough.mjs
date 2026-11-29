import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.env.BASE ?? 'http://127.0.0.1:4173/bgw/rr/';
const out = '/opt/cursor/artifacts';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext();
const host = await context.newPage();
await host.setViewportSize({ width: 1920, height: 1080 });
const players = [];

try {
  await host.goto(base);
  await host.getByRole('button', { name: '교실 화면' }).click();
  await host.getByRole('button', { name: '방 만들기' }).click();
  await host.locator('#app[data-room-code]').waitFor();
  const code = await host.locator('#app').getAttribute('data-room-code');
  if (!code || code.length !== 4) throw new Error(`방 코드가 없습니다: ${code}`);

  for (let i = 0; i < 6; i++) {
    const page = await context.newPage();
    await page.setViewportSize({ width: 412, height: 915 });
    await page.addInitScript((token) => {
      sessionStorage.setItem('rr-player-token', token);
    }, `seat-${i}-${crypto.randomUUID()}`);
    await page.goto(`${base}?room=${code}`);
    await page.locator(`[data-seat-pick="${i}"]`).click();
    await page.locator(`#app[data-seat="${i}"]`).waitFor({ timeout: 8000 });
    players.push(page);
  }

  await host.locator('#app[data-joined="6"]').waitFor();
  await host.screenshot({ path: `${out}/host-lobby.png` });
  await host.getByRole('button', { name: '시작' }).click();
  await host.locator('#app[data-phase="playing"]').waitFor();
  await players[0].locator('#app[data-can-act="true"]').waitFor();
  await host.screenshot({ path: `${out}/host-board.png` });
  await players[0].screenshot({ path: `${out}/player-turn.png` });

  await players[0].locator('[data-act="public_investigate"]').click();
  await players[0].locator('[data-act="pair"]').first().click();
  await host.waitForFunction(() => document.querySelector('#app')?.getAttribute('data-current-turn') === '1');
  await host.screenshot({ path: `${out}/host-public.png` });

  await players[1].locator('#app[data-can-act="true"]').waitFor();
  await players[1].locator('[data-act="private_investigate"]').click();
  await players[1].locator('[data-pair="2,3"]').click();
  await players[1].locator('[data-last-result]').waitFor();
  const privateText = await players[1].locator('[data-last-result]').innerText();
  if (!privateText.includes('우리 모둠만')) throw new Error(`비공개 결과가 없습니다: ${privateText}`);
  const hostText = await host.locator('body').innerText();
  if (hostText.includes('우리 모둠만')) throw new Error('비공개 조사가 교실 화면에 보입니다.');
  if (hostText.includes('크레딧')) throw new Error('남은 크레딧이 교실 화면에 보입니다.');
  await players[1].screenshot({ path: `${out}/player-private.png` });

  await players[3].reload();
  await players[3].locator('#app[data-seat="3"]').waitFor({ timeout: 8000 });

  let guard = 0;
  while (guard < 90) {
    const before = await read(host);
    if (before.phase === 'firing' || before.phase === 'ended') break;
    const seat = Number(before.current);
    const page = players[seat];
    if (before.swap) {
      await page.locator('#app[data-pending-swap="true"]').waitFor({ timeout: 8000 });
      await page.locator('[data-act="pair"]').first().click();
    } else {
      await page.locator('#app[data-can-act="true"]').waitFor({ timeout: 8000 });
      if (seat <= 2) {
        const rotate = page.locator('[data-act="rotate_2"]');
        if (await rotate.isEnabled()) await rotate.click();
        else if (await page.locator('[data-act="public_investigate"]').isEnabled()) {
          await page.locator('[data-act="public_investigate"]').click();
          await page.locator('[data-act="pair"]').first().click();
        } else await page.locator('[data-act="pass"]').click();
      } else {
        await page.locator('[data-act="pass"]').click();
      }
    }
    await host.waitForFunction((prev) => {
      const el = document.querySelector('#app');
      const phase = el?.getAttribute('data-phase');
      if (phase === 'firing' || phase === 'ended') return true;
      return el?.getAttribute('data-turn-index') !== prev.turn || (el?.getAttribute('data-pending-swap') ?? '') !== prev.swap;
    }, before, { timeout: 8000 });
    guard += 1;
  }

  await host.locator('#app[data-phase="ended"]').waitFor({ timeout: 20000 });
  await host.screenshot({ path: `${out}/host-result.png` });
  const eliminated = [];
  for (const page of players) {
    const status = await page.locator('.status').innerText();
    if (status.includes('아웃')) eliminated.push(page);
  }
  if (eliminated.length !== 2) throw new Error(`아웃 모둠이 2개가 아닙니다: ${eliminated.length}`);
  await eliminated[0].screenshot({ path: `${out}/player-out.png` });
  const survivor = players.find((page) => !eliminated.includes(page));
  await survivor.screenshot({ path: `${out}/player-result.png` });
  console.log(`한 판 종료. 방 ${code}. 턴 ${guard}번.`);
} catch (error) {
  await host.screenshot({ path: `${out}/failure-host.png` }).catch(() => {});
  if (players[0]) await players[0].screenshot({ path: `${out}/failure-player.png` }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}

async function read(page) {
  const el = page.locator('#app');
  return {
    phase: await el.getAttribute('data-phase'),
    turn: await el.getAttribute('data-turn-index'),
    current: await el.getAttribute('data-current-turn'),
    swap: (await el.getAttribute('data-pending-swap')) ?? '',
  };
}
