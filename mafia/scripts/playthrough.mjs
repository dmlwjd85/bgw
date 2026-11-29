import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.env.BASE ?? 'http://127.0.0.1:4174/bgw/mafia/';
const out = '/opt/cursor/artifacts';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext();
const host = await context.newPage();
await host.setViewportSize({ width: 1920, height: 1080 });
const players = [];
const names = ['하늘', '바다', '별빛', '달님', '구름', '노을'];

async function attr(page, name) {
  return page.locator('#app').getAttribute(name);
}

async function still(page) {
  await page.locator('.mosaic').waitFor({ state: 'detached', timeout: 2500 }).catch(() => undefined);
  await page.waitForTimeout(160);
}

async function skip() {
  const before = `${await attr(host, 'data-phase')}|${await attr(host, 'data-night-step')}|${await attr(host, 'data-roulette')}|${await attr(host, 'data-winner')}`;
  await host.getByRole('button', { name: '넘어가기' }).click();
  await host.waitForFunction((prev) => {
    const el = document.querySelector('#app');
    const now = `${el?.getAttribute('data-phase')}|${el?.getAttribute('data-night-step')}|${el?.getAttribute('data-roulette')}|${el?.getAttribute('data-winner')}`;
    return now !== prev;
  }, before, { timeout: 8000 });
}

async function openCard(page) {
  if ((await attr(page, 'data-card')) === 'open') return;
  await page.locator('[data-hold]').focus();
  await page.keyboard.press('Enter');
  await page.locator('#app[data-card="open"]').waitFor({ timeout: 4000 });
}

async function livingSeats() {
  const seats = [];
  for (let i = 0; i < players.length; i++) {
    if ((await attr(players[i], 'data-alive')) === 'true') seats.push(i);
  }
  return seats;
}

async function cycleVote() {
  await host.locator('#app[data-phase="vote"]').waitFor({ timeout: 8000 });
  const living = await livingSeats();
  for (let k = 0; k < living.length; k++) {
    const voter = living[k];
    const target = living[(k + 1) % living.length];
    const page = players[voter];
    await page.locator('#app[data-act-kind="vote"]').waitFor({ timeout: 8000 });
    await page.locator(`[data-target="${target}"]`).click();
    await page.locator(`[data-target="${target}"].is-on`).waitFor({ timeout: 4000 });
  }
}

try {
  await host.goto(`${base}?local=1`);
  await host.getByRole('button', { name: '교실 화면 (선생님)' }).click();
  await host.getByRole('button', { name: '방 만들기' }).click();
  await host.locator('#app[data-room-code]').waitFor();
  const code = await attr(host, 'data-room-code');
  if (!code || code.length !== 4) throw new Error(`방 코드가 없습니다: ${code}`);

  for (let i = 0; i < 6; i++) {
    const page = await context.newPage();
    await page.setViewportSize({ width: 412, height: 915 });
    await page.addInitScript((token) => {
      sessionStorage.setItem('mafia-player-token', token);
    }, `player-${i}-${crypto.randomUUID()}`);
    await page.goto(`${base}?local=1&room=${code}`);
    await page.locator(`[data-seat-pick="${i}"]`).click();
    await page.locator(`#app[data-seat="${i}"]`).waitFor({ timeout: 8000 });
    await page.locator('#seat-name').fill(names[i]);
    await page.locator(`[data-icon="${i + 13}"]`).click();
    await page.waitForTimeout(700);
    players.push(page);
  }

  await host.locator('#app[data-joined="6"]').waitFor();
  await host.getByRole('button', { name: '하늘 빼기' }).waitFor();
  await still(host);
  await host.screenshot({ path: `${out}/mafia-tv-lobby.png` });

  await host.getByRole('button', { name: '시작' }).click();
  await host.locator('#app[data-phase="night"]').waitFor();
  await still(host);
  await host.screenshot({ path: `${out}/mafia-tv-night.png` });

  await skip();
  await host.locator('#app[data-night-step="mafia"]').waitFor();
  const mafiaPages = [];
  for (const page of players) {
    if ((await attr(page, 'data-act-kind')) === 'kill') mafiaPages.push(page);
  }
  if (mafiaPages.length < 1) throw new Error('마피아 화면을 찾지 못했습니다.');
  await openCard(mafiaPages[0]);
  await still(mafiaPages[0]);
  await mafiaPages[0].screenshot({ path: `${out}/mafia-player-role.png` });
  const directive = (await mafiaPages[0].locator('[data-directive]').innerText()).trim();
  if (!directive) throw new Error('마피아 지령이 보이지 않습니다.');
  await mafiaPages[0].getByRole('button', { name: '카드 닫기' }).click();

  let shotMorning = false;
  for (let guard = 0; guard < 6; guard++) {
    const phase = await attr(host, 'data-phase');
    if (phase === 'morning' && !shotMorning) {
      await still(host);
      await host.screenshot({ path: `${out}/mafia-tv-morning.png` });
      shotMorning = true;
    }
    if (phase === 'day' || phase === 'ended') break;
    if (phase === 'night' || phase === 'morning') await skip();
    else break;
  }
  await host.locator('#app[data-phase="day"]').waitFor({ timeout: 8000 });
  await still(host);
  await host.screenshot({ path: `${out}/mafia-tv-day.png` });
  await players[2].getByRole('button', { name: '보드 화면' }).click();
  await players[2].locator('#app[data-view="board"]').waitFor();
  await still(players[2]);
  await players[2].screenshot({ path: `${out}/mafia-player-board.png` });
  await players[2].getByRole('button', { name: '개인 화면' }).click();

  let roulette = false;
  for (let day = 0; day < 4 && !roulette; day++) {
    if ((await attr(host, 'data-phase')) === 'day') await skip();
    await cycleVote();
    await skip();
    await host.getByText('마지막 표').waitFor({ timeout: 20000 });
    if (day === 0) {
      await still(host);
      await host.screenshot({ path: `${out}/mafia-tv-reveal.png` });
    }
    await skip();
    roulette = (await attr(host, 'data-phase')) === 'roulette';
    if (!roulette && ((await attr(host, 'data-phase')) === 'night' || (await attr(host, 'data-phase')) === 'morning')) {
      for (let guard = 0; guard < 6; guard++) {
        const phase = await attr(host, 'data-phase');
        if (phase !== 'night' && phase !== 'morning') break;
        await skip();
      }
    }
  }
  if ((await attr(host, 'data-phase')) !== 'roulette') {
    throw new Error(`룰렛이 열리지 않았습니다. 단계 ${await attr(host, 'data-phase')} 지령 ${directive}`);
  }
  await still(host);
  await host.screenshot({ path: `${out}/mafia-tv-roulette.png` });

  await host.locator('#app[data-phase="night"], #app[data-phase="ended"]').waitFor({ timeout: 12000 });
  let spectator = null;
  for (const page of players) {
    if ((await attr(page, 'data-spectate')) === 'true') spectator = page;
  }
  if (!spectator) throw new Error('관전자가 없습니다.');
  await still(spectator);
  await spectator.screenshot({ path: `${out}/mafia-player-spectate.png` });
  const spectateText = await spectator.locator('body').innerText();
  if (!spectateText.includes('소리 내어 말하지')) throw new Error('관전 안내가 없습니다.');

  for (let guard = 0; guard < 8 && (await attr(host, 'data-phase')) !== 'ended'; guard++) {
    const phase = await attr(host, 'data-phase');
    if (phase === 'night' || phase === 'morning' || phase === 'day') {
      await skip();
      continue;
    }
    if (phase === 'vote') {
      const living = await livingSeats();
      const mafiaSeat = [];
      for (const seat of living) {
        await openCard(players[seat]).catch(() => undefined);
        const text = await players[seat].locator('body').innerText();
        if (text.includes('같은 편') || (await players[seat].locator('.role-name').innerText().catch(() => '')) === '마피아') {
          mafiaSeat.push(seat);
        }
        if ((await attr(players[seat], 'data-card')) === 'open') {
          await players[seat].getByRole('button', { name: '카드 닫기' }).click().catch(() => undefined);
        }
      }
      const target = mafiaSeat[0] ?? living[0];
      for (const seat of living) {
        await players[seat].locator('#app[data-act-kind="vote"]').waitFor({ timeout: 8000 });
        await players[seat].locator(`[data-target="${target}"]`).click();
        await players[seat].locator(`[data-target="${target}"].is-on`).waitFor({ timeout: 4000 });
      }
      await skip();
      await host.getByText('마지막 표').waitFor({ timeout: 20000 }).catch(() => undefined);
      if ((await attr(host, 'data-phase')) === 'reveal') await skip();
      continue;
    }
    if (phase === 'reveal' || phase === 'roulette') {
      await skip();
      continue;
    }
    break;
  }

  await host.locator('#app[data-phase="ended"]').waitFor({ timeout: 8000 });
  await still(host);
  await host.screenshot({ path: `${out}/mafia-tv-result.png` });
  const result = await host.locator('body').innerText();
  if (!result.includes('승리')) throw new Error('결과 화면에 승리가 없습니다.');
  if (!result.includes('마피아') && !result.includes('시민')) throw new Error('결과 문장이 없습니다.');
  console.log('playthrough ok', await attr(host, 'data-winner'));
} catch (error) {
  await host.screenshot({ path: `${out}/mafia-error-host.png` }).catch(() => undefined);
  if (players[0]) await players[0].screenshot({ path: `${out}/mafia-error-player.png` }).catch(() => undefined);
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
}
