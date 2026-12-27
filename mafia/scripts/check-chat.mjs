// npm run preview -- --port 4174 에서 node scripts/check-chat.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.BASE ?? 'http://127.0.0.1:4174/bgw/mafia/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ko-KR' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + '?local=1#solo');
  await page.tap('[data-act=solo-start]');
  await page.tap('[data-act=flip-role]');
  await page.tap('.primary[data-act=role-seen]');
  await page.locator('[data-file=close]:visible').first().tap();
  await page.tap('[data-fullscreen]:visible');
  await page.waitForFunction(() => !!document.fullscreenElement);
  const feed = page.locator('[data-log-feed]');
  await feed.locator('.log-talk').first().waitFor();
  await page.evaluate(() => document.fonts.ready);

  // 실제 대사에 이름과 수첩 버튼을 남기고 두 줄을 넣어 AI의 말 길이와 관계없이 잰다.
  async function measure(minimum) {
    const result = await feed.evaluate(log => {
      const row = log.querySelector('.log-talk').cloneNode(true);
      row.replaceChildren(...row.querySelectorAll('.pin-talk, img, b'), ' 첫 번째 단서', document.createElement('br'), '두 번째 단서');
      const sample = log.cloneNode(false);
      sample.style.cssText = 'position:fixed;visibility:hidden;width:' + log.offsetWidth + 'px;height:' + log.offsetHeight + 'px';
      for (let i = 0; i < 20; i++) sample.append(row.cloneNode(true));
      log.after(sample);
      sample.scrollTop = sample.scrollHeight;
      const top = sample.getBoundingClientRect().top;
      const count = [...sample.children].filter(item => item.getBoundingClientRect().top >= top).length;
      sample.remove();
      return [log.clientHeight, count];
    });
    console.log(page.viewportSize(), result[0] + 'px', result[1] + '개');
    assert.ok(result[1] >= minimum, '두 줄 대화가 ' + minimum + '개 이상 보여야 합니다');
    assert.ok(await page.locator('.say-bar').evaluate(bar => bar.getBoundingClientRect().bottom <= innerHeight + 1));
  }
  await measure(5);
  await page.tap('.read-toggle');
  await measure(10);
  assert.ok(await page.locator('.split-board').isHidden());
  await page.tap('.read-toggle');
  assert.ok(await page.locator('.split-board').isVisible());
  for (const [width, height, minimum, expanded] of [[360, 640, 3, false], [844, 390, 3, false], [768, 1024, 5, false], [1180, 820, 5, true]]) {
    await page.setViewportSize({ width, height });
    await page.locator(`.reply-toggle[aria-expanded="${expanded}"]`).waitFor();
    await measure(minimum);
  }
  await page.setViewportSize({ width: 360, height: 640 });
  await page.locator('.reply-toggle[aria-expanded=false]').tap();
  await page.locator('.say-opt').first().tap();
  await page.locator('.reply-toggle[aria-expanded=false]').waitFor();
  // 새 대사를 받을 때 끝을 따라가고, 위로 올려 지난 말을 읽을 때는 멈춘다.
  await page.waitForFunction(() => {
    const log = document.querySelector('[data-log-feed]');
    return log.scrollTop > 80 && log.scrollHeight - log.scrollTop - log.clientHeight < 2;
  }, null, { timeout: 45000 });
  const n = await feed.evaluate(log => { log.scrollTop = 12; return log.children.length; });
  await feed.locator('li').nth(n).waitFor();
  assert.equal(await feed.evaluate(log => log.scrollTop), 12);
  assert.deepEqual(errors, []);
  console.log('전체화면 · 대화 크게 · 답장 · 읽던 위치 유지 확인');
} finally {
  await browser.close();
}
