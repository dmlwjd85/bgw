import test from 'node:test';
import assert from 'node:assert/strict';
import { FULL_PASS, baseGames, freeTier, productFor, productName } from './catalog.js';
import { createEntitlements } from './entitlements.js';
import { createTrial, dayKey } from './trial.js';
import { createAccess } from './access.js';
import { makeGate, checkGate } from './guardian.js';

function memoryStorage() {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}

/** 시험용 결제: 스토어 계정이 가진 구매 목록을 흉내 낸다. */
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

function setup({ billing, now = () => new Date(2026, 11, 13, 10), storage = memoryStorage() } = {}) {
  const entitlements = createEntitlements({ storage, billing: () => billing });
  const trial = createTrial({ storage, now });
  return { entitlements, trial, storage, access: createAccess({ entitlements, trial }) };
}

test('무료 범위 표에는 기본 게임이 모두 있고, 기본 게임은 평생 이용권으로 열린다', () => {
  assert.deepEqual(Object.keys(freeTier).sort(), [...baseGames].sort());
  for (const id of baseGames) assert.equal(productFor(id), FULL_PASS);
  assert.equal(productFor('omok'), null);
  const packs = [{ id: 'omok-pack', productId: 'bgw_pack_omok', games: ['omok'] }];
  assert.equal(productFor('omok', { baseGames, packs }), 'bgw_pack_omok');
  assert.equal(productName(FULL_PASS), '보드게임월드 평생 이용권');
  assert.equal(productName('bgw_pack_omok', { packs: [{ ...packs[0], name: '오목 확장팩' }] }), '오목 확장팩');
});

test('결제가 붙기 전에는 아무것도 막지 않는다', () => {
  const { access, entitlements } = setup({ billing: { available: false } });
  assert.equal(entitlements.enforced, false);
  assert.deepEqual(access.can('mafia', 'host'), { ok: true, why: 'open' });
  assert.deepEqual(access.canUseItem('chess', 'ai', { id: 'hard' }), { ok: true, why: 'open' });
  assert.equal(access.hubLabel('mafia'), null);
  assert.equal(access.hostPass('mafia'), true);
});

test('구매 전: 에어하키는 전부 무료, 마피아 방 만들기는 하루 한 번', () => {
  const { access } = setup({ billing: fakeBilling() });
  assert.deepEqual(access.can('hockey', 'play'), { ok: true, why: 'open' });
  assert.deepEqual(access.can('mafia', 'host'), { ok: true, why: 'trial', left: 1 });
  assert.deepEqual(access.begin('mafia', 'host'), { ok: true, why: 'trial', left: 0 });
  assert.deepEqual(access.can('mafia', 'host'), { ok: false, why: 'limit', left: 0 });
  assert.deepEqual(access.begin('mafia', 'host'), { ok: false, why: 'limit', left: 0 });
});

test('하루 무료 횟수는 다음 날 다시 찬다', () => {
  let today = new Date(2026, 11, 13, 23, 50);
  const { access } = setup({ billing: fakeBilling(), now: () => today });
  access.begin('gems', 'play');
  assert.equal(access.can('gems', 'play').ok, false);
  today = new Date(2026, 11, 14, 0, 5);
  assert.deepEqual(access.can('gems', 'play'), { ok: true, why: 'trial', left: 1 });
  assert.equal(dayKey(today), '2026-12-14');
});

test('연습은 횟수 없이 무료이고, 표에 없는 행동은 구매가 필요하다', () => {
  const { access } = setup({ billing: fakeBilling() });
  for (let i = 0; i < 5; i += 1) assert.deepEqual(access.begin('dhs', 'practice'), { ok: true, why: 'free' });
  assert.deepEqual(access.can('dhs', 'host'), { ok: false, why: 'limit', left: 0 });
});

test('콘텐츠 무료 범위: 테마별 첫 그림, 기본 어항과 물고기 3종, 체스 쉬움 단계', () => {
  const { access } = setup({ billing: fakeBilling() });
  assert.equal(access.canUseItem('lens', 'scene', { id: 'a1', indexInGroup: 0 }).ok, true);
  assert.equal(access.canUseItem('lens', 'scene', { id: 'a2', indexInGroup: 1 }).ok, false);
  assert.equal(access.canUseItem('aquarium', 'tank', { id: 'basic' }).ok, true);
  assert.equal(access.canUseItem('aquarium', 'tank', { id: 'coral' }).ok, false);
  assert.equal(access.canUseItem('aquarium', 'fish', { id: 'koi', index: 2 }).ok, true);
  assert.equal(access.canUseItem('aquarium', 'fish', { id: 'ray', index: 3 }).ok, false);
  assert.equal(access.canUseItem('chess', 'ai', { id: 'easy' }).ok, true);
  assert.equal(access.canUseItem('chess', 'ai', { id: 'hard' }).ok, false);
  assert.equal(access.canUseItem('chess', 'board', { id: 'wood' }).ok, false);
});

test('구매하면 기본 게임이 전부 열리고 무료 횟수를 쓰지 않는다', async () => {
  const { access, entitlements, trial } = setup({ billing: fakeBilling() });
  assert.equal(access.hubLabel('hockey'), '바로 하기');
  assert.equal(access.hubLabel('mafia'), '무료 체험');
  assert.equal(await entitlements.buy(FULL_PASS), true);
  assert.equal(entitlements.hasPass(), true);
  assert.deepEqual(access.begin('mafia', 'host'), { ok: true, why: 'owned' });
  assert.equal(trial.used('mafia', 'host'), 0);
  assert.deepEqual(access.canUseItem('chess', 'ai', { id: 'hard' }), { ok: true, why: 'owned' });
  assert.equal(access.hubLabel('mafia'), null);
  assert.deepEqual(entitlements.history(), [{ productId: FULL_PASS, purchasedAt: 2 }]);
});

test('방장이 구매한 방에서는 손님도 전부 쓰고, 들어가기는 언제나 무료다', () => {
  const host = setup({ billing: fakeBilling() });
  const guest = setup({ billing: fakeBilling() });
  assert.deepEqual(guest.access.canJoin(), { ok: true, why: 'guest' });
  assert.equal(host.access.hostPass('mafia'), false);
  assert.equal(guest.access.roomUnlocked('mafia', false), false);
  assert.equal(guest.access.roomUnlocked('mafia', true), true);
  assert.equal(guest.access.roomUnlocked('mafia', 'true'), false);
});

test('구매 복원: 로그인 없이 스토어 계정의 구매 목록을 다시 읽는다', async () => {
  const billing = fakeBilling([FULL_PASS]);
  const fresh = setup({ billing }); // 새 기기나 다시 설치한 앱: 기기에 적힌 것이 없다
  assert.equal(fresh.entitlements.hasPass(), false);
  assert.equal(await fresh.entitlements.restore(), 1);
  assert.equal(fresh.entitlements.hasPass(), true);
  // 기기에 적어 두어, 다음에 켤 때 스토어에 묻기 전에도 열려 있다
  const again = createEntitlements({ storage: fresh.storage, billing: () => billing });
  assert.equal(again.hasPass(), true);
  // 환불 등으로 스토어 목록에서 빠지면 복원할 때 함께 빠진다
  billing.account.length = 0;
  await again.restore();
  assert.equal(again.hasPass(), false);
});

test('기기에 적힌 값이 깨져 있어도 멈추지 않는다', () => {
  const storage = memoryStorage();
  storage.setItem('bgw.store.owned.v1', '{oops');
  storage.setItem('bgw.store.trial.v1', '[1,2');
  const { access, entitlements } = setup({ billing: fakeBilling(), storage });
  assert.equal(entitlements.hasPass(), false);
  assert.equal(access.can('mafia', 'host').left, 1);
});

test('저장 공간이 없어도 이번 실행 동안은 무료 횟수를 센다', () => {
  const entitlements = createEntitlements({ storage: null, billing: () => fakeBilling() });
  const trial = createTrial({ storage: null, now: () => new Date(2026, 11, 13) });
  const access = createAccess({ entitlements, trial });
  access.begin('mafia', 'host');
  assert.equal(access.can('mafia', 'host').ok, false);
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
