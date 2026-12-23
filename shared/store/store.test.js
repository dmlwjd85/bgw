import test from 'node:test';
import assert from 'node:assert/strict';
import { FULL_PASS, REMOVE_ADS, baseGames, freeTier, productName, isAdFreeProduct } from './catalog.js';
import { createEntitlements } from './entitlements.js';
import { createTrial } from './trial.js';
import { createAccess } from './access.js';
import { makeGate, checkGate } from './guardian.js';

function memoryStorage() {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}

function fakeBilling(account = []) {
  return {
    available: true,
    account,
    async queryPurchases() {
      return this.account.map((productId) => ({ productId, purchasedAt: 1 }));
    },
    async purchase(productId) {
      this.account.push(productId);
      return { productId, purchasedAt: 2 };
    },
  };
}

function setup({ billing, storage = memoryStorage() } = {}) {
  const entitlements = createEntitlements({ storage, billing: () => billing });
  const trial = createTrial({ storage, now: () => new Date(2026, 11, 13, 10) });
  return { entitlements, trial, storage, access: createAccess({ entitlements, trial }) };
}

test('기본 게임은 모두 무료이고, 상품 이름은 광고 제거 후원 패스다', () => {
  assert.deepEqual(Object.keys(freeTier).sort(), [...baseGames].sort());
  for (const id of baseGames) assert.equal(freeTier[id].open, true);
  assert.equal(productName(FULL_PASS), '광고 제거 · 후원 패스');
  assert.equal(isAdFreeProduct(FULL_PASS), true);
  assert.equal(isAdFreeProduct(REMOVE_ADS), true);
});

test('결제 여부와 상관없이 7종 게임은 모두 열려 있다', () => {
  const locked = setup({ billing: fakeBilling() });
  const open = setup({ billing: { available: false } });
  for (const { access } of [locked, open]) {
    assert.deepEqual(access.can('mafia', 'host'), { ok: true, why: 'open' });
    assert.deepEqual(access.begin('dhs', 'play'), { ok: true, why: 'open' });
    assert.deepEqual(access.canUseItem('chess', 'ai', { id: 'hard' }), { ok: true, why: 'open' });
    assert.deepEqual(access.canUseItem('lens', 'scene', { id: 'a2', indexInGroup: 1 }), { ok: true, why: 'open' });
    assert.deepEqual(access.canUseItem('aquarium', 'fish', { id: 'ray', index: 3 }), { ok: true, why: 'open' });
    assert.equal(access.hubLabel('mafia'), null);
    assert.equal(access.hostPass('mafia'), true);
    assert.equal(access.roomUnlocked('mafia', false), true);
  }
});

test('예전 평생 이용권과 새 광고 제거 상품은 모두 광고 제거로 인정한다', async () => {
  const { entitlements } = setup({ billing: fakeBilling() });
  assert.equal(entitlements.hasAdFree(), false);
  assert.equal(await entitlements.buy(FULL_PASS), true);
  assert.equal(entitlements.hasPass(), true);
  assert.equal(entitlements.hasAdFree(), true);

  const other = setup({ billing: fakeBilling([REMOVE_ADS]) });
  assert.equal(await other.entitlements.restore(), 1);
  assert.equal(other.entitlements.hasAdFree(), true);
});

test('구매 복원: 로그인 없이 스토어 계정의 구매 목록을 다시 읽는다', async () => {
  const billing = fakeBilling([FULL_PASS]);
  const fresh = setup({ billing });
  assert.equal(fresh.entitlements.hasPass(), false);
  assert.equal(await fresh.entitlements.restore(), 1);
  assert.equal(fresh.entitlements.hasPass(), true);
  const again = createEntitlements({ storage: fresh.storage, billing: () => billing });
  assert.equal(again.hasPass(), true);
  billing.account.length = 0;
  await again.restore();
  assert.equal(again.hasPass(), false);
});

test('기기에 적힌 구매·체험 값이 깨져 있어도 게임은 열리고 기록 키는 그대로다', () => {
  const storage = memoryStorage();
  storage.setItem('bgw.store.owned.v1', '{oops');
  storage.setItem('bgw.store.trial.v1', '[1,2');
  storage.setItem('bgw-pond-garden-1', '{"points":4}');
  const { access, entitlements } = setup({ billing: fakeBilling(), storage });
  assert.equal(entitlements.hasPass(), false);
  assert.equal(access.can('mafia', 'host').ok, true);
  assert.equal(storage.getItem('bgw-pond-garden-1'), '{"points":4}');
});

test('보호자 확인은 곱셈 답이 맞을 때만 통과한다', () => {
  const gate = makeGate(() => 0.5);
  assert.deepEqual(gate, { a: 16, b: 6, question: '16 × 6 = ?' });
  assert.equal(checkGate(gate, '96'), true);
  assert.equal(checkGate(gate, ' 96 '), true);
  assert.equal(checkGate(gate, '95'), false);
  assert.equal(checkGate(gate, ''), false);
  assert.equal(checkGate(gate, '96a'), false);
});
