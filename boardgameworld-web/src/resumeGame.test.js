import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RESUME_MAX_AGE_MS,
  syncResumeBookmark,
  inspectLocalResume,
  assessRoomForResume,
  shouldSaveOnVisibility,
  forgetResume,
  readResumeRecord,
  isTerminalGame
} from './resumeGame.js';

const ME = 'uid-minsu';
const FRIEND = 'uid-haneul';

function memoryStorage(initial) {
  const map = new Map(initial ? [...initial.entries()] : []);
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
    entries() {
      return map.entries();
    }
  };
}

function cloneStorage(storage) {
  return memoryStorage(new Map(storage.entries()));
}

function table(overrides = {}) {
  const players = overrides.players || [
    { uid: ME, name: '민수', isHost: true },
    { uid: FRIEND, name: '하늘', isHost: false }
  ];
  const gameState = {
    status: 'playing',
    turnIndex: 0,
    ...(overrides.gameState || {})
  };
  return {
    code: overrides.code || 'AB12',
    status: overrides.status || 'playing',
    game: overrides.game || 'uno',
    players,
    gameState
  };
}

function comeBack(storage, room, uid, now) {
  const local = inspectLocalResume(storage, uid, now);
  if (!local.record) return { local, verdict: null };
  return { local, verdict: assessRoomForResume(local.record, room, uid) };
}

test('화면이 꺼졌다가 다시 켜지면 같은 자리와 차례로 이어지고 자리는 늘지 않는다', () => {
  const storage = memoryStorage();
  const room = table({ gameState: { status: 'playing', turnIndex: 0 } });
  const before = JSON.stringify(room);
  const players = room.players;

  syncResumeBookmark(storage, { room, uid: ME, now: 1_000 });
  assert.equal(shouldSaveOnVisibility('hidden'), true);
  assert.equal(shouldSaveOnVisibility('visible'), false);

  if (shouldSaveOnVisibility('hidden')) {
    syncResumeBookmark(storage, { room, uid: ME, now: 2_000 });
  }
  assert.equal(shouldSaveOnVisibility('visible'), false);

  const reopened = cloneStorage(storage);
  const { local, verdict } = comeBack(reopened, room, ME, 3_000);
  assert.equal(local.reason, 'ok');
  assert.equal(verdict.ok, true);
  assert.equal(verdict.seatIndex, 0);
  assert.equal(verdict.myTurn, true);
  assert.equal(verdict.name, '민수');
  assert.equal(verdict.playerCount, 2);
  assert.equal(room.players, players);
  assert.equal(JSON.stringify(room), before);
});

test('새로고침 후에도 같은 방, 같은 자리로 돌아오고 자리는 하나다', () => {
  const storage = memoryStorage();
  const room = table({ gameState: { status: 'playing', turnIndex: 1 } });
  syncResumeBookmark(storage, { room, uid: ME, now: 10_000 });

  const afterRefresh = cloneStorage(storage);
  const { verdict } = comeBack(afterRefresh, room, ME, 12_000);
  assert.equal(verdict.ok, true);
  assert.equal(verdict.seatIndex, 0);
  assert.equal(verdict.myTurn, false);
  assert.equal(verdict.gameLabel, '남은 카드 한 장!');
  assert.equal(room.players.filter((p) => p.uid === ME).length, 1);
  assert.equal(room.players.length, 2);
});

test('탭을 닫았다 다시 열어도 같은 자리로 돌아온다', () => {
  const storage = memoryStorage();
  const room = table({
    game: 'themind',
    gameState: { status: 'playing', turnIndex: 0, level: 3 }
  });
  syncResumeBookmark(storage, { room, uid: ME, now: 20_000 });

  const { verdict } = comeBack(cloneStorage(storage), room, ME, 21_000);
  assert.equal(verdict.ok, true);
  assert.equal(verdict.seatIndex, 0);
  assert.equal(verdict.name, '민수');
  assert.equal(verdict.gameLabel, '침묵의 1to100');
  assert.equal(room.players.map((p) => p.uid).join(','), `${ME},${FRIEND}`);
});

test('끝난 게임은 버튼을 보여 주지 않고 기록만 지운다', () => {
  const storage = memoryStorage();
  const playing = table();
  syncResumeBookmark(storage, { room: playing, uid: ME, now: 1_000 });
  assert.ok(readResumeRecord(storage));

  const finished = table({ gameState: { status: 'gameover', turnIndex: 0 } });
  const before = JSON.stringify(finished.players);
  const synced = syncResumeBookmark(storage, { room: finished, uid: ME, now: 2_000 });
  assert.equal(synced.cleared, true);
  assert.equal(readResumeRecord(storage), null);
  assert.equal(isTerminalGame(finished), true);

  const won = table({ game: 'themind', gameState: { status: 'won', turnIndex: 0 } });
  rememberFor(storage, playing, 3_000);
  const { local, verdict } = comeBack(storage, won, ME, 4_000);
  assert.equal(local.reason, 'ok');
  assert.equal(verdict.ok, false);
  assert.equal(verdict.clear, true);
  assert.equal(verdict.reason, 'finished');
  assert.equal(JSON.stringify(won.players), before);
});

test('레벨을 막 클리어한 판은 아직 끝나지 않아서 이어할 수 있다', () => {
  const storage = memoryStorage();
  const room = table({
    game: 'themind',
    gameState: { status: 'level_cleared', turnIndex: 0, level: 2 }
  });
  syncResumeBookmark(storage, { room, uid: ME, now: 5_000 });
  const { verdict } = comeBack(storage, room, ME, 6_000);
  assert.equal(verdict.ok, true);
  assert.equal(verdict.myTurn, false);
});

test('너무 오래된 기록은 버튼을 보여 주지 않고 정리한다', () => {
  const storage = memoryStorage();
  const room = table();
  const start = 1_000_000;
  syncResumeBookmark(storage, { room, uid: ME, now: start });
  const stale = inspectLocalResume(storage, ME, start + RESUME_MAX_AGE_MS);
  assert.equal(stale.record, null);
  assert.equal(stale.clear, true);
  assert.equal(stale.reason, 'stale');
  if (stale.clear) forgetResume(storage);
  assert.equal(readResumeRecord(storage), null);
  assert.equal(JSON.stringify(room.players), JSON.stringify(table().players));
});

test('앉아 있는 동안 기록을 다시 적으면 오래 플레이한 게임은 바로 지우지 않는다', () => {
  const storage = memoryStorage();
  const room = table();
  const start = 50_000;
  syncResumeBookmark(storage, { room, uid: ME, now: start });
  const later = start + RESUME_MAX_AGE_MS - 1_000;
  if (shouldSaveOnVisibility('hidden')) {
    syncResumeBookmark(storage, { room, uid: ME, now: later });
  }
  const { verdict } = comeBack(storage, room, ME, later + 2_000);
  assert.equal(verdict.ok, true);
});

test('다른 사람 자리는 이어하지 않고 같은 자리를 새로 만들지 않는다', () => {
  const storage = memoryStorage();
  const room = table();
  syncResumeBookmark(storage, { room, uid: ME, now: 1_000 });
  const before = room.players.map((p) => ({ ...p }));

  const asFriend = comeBack(storage, room, FRIEND, 2_000);
  assert.equal(asFriend.local.clear, true);
  assert.equal(asFriend.local.reason, 'uid-mismatch');
  assert.equal(asFriend.verdict, null);

  const stolen = table({
    players: [
      { uid: 'ai-1', name: '민수 (AI)', isAi: true, isHost: false },
      { uid: FRIEND, name: '하늘', isHost: true }
    ]
  });
  const stolenBefore = JSON.stringify(stolen.players);
  const { verdict } = comeBack(storage, stolen, ME, 3_000);
  assert.equal(verdict.ok, false);
  assert.equal(verdict.reason, 'seat-gone');
  assert.equal(verdict.clear, true);
  assert.equal(JSON.stringify(stolen.players), stolenBefore);
  assert.equal(JSON.stringify(room.players), JSON.stringify(before));
});

test('같은 아이디가 이미 두 자리면 버튼을 보여 주지 않고 자리를 더 만들지 않는다', () => {
  const storage = memoryStorage();
  const room = table({
    players: [
      { uid: ME, name: '민수', isHost: true },
      { uid: ME, name: '민수', isHost: false }
    ]
  });
  const before = JSON.stringify(room.players);
  syncResumeBookmark(storage, { room, uid: ME, now: 1_000 });
  assert.equal(readResumeRecord(storage), null);

  rememberFor(storage, table(), 1_000);
  const { verdict } = comeBack(storage, room, ME, 2_000);
  assert.equal(verdict.ok, false);
  assert.equal(verdict.reason, 'duplicate');
  assert.equal(room.players.length, 2);
  assert.equal(JSON.stringify(room.players), before);
});

test('로비에서 기다리던 테이블도 같은 자리로 이어진다', () => {
  const storage = memoryStorage();
  const room = table({ status: 'lobby', game: 'none', gameState: {} });
  syncResumeBookmark(storage, { room, uid: ME, now: 8_000 });
  const { verdict } = comeBack(storage, room, ME, 9_000);
  assert.equal(verdict.ok, true);
  assert.equal(verdict.myTurn, false);
  assert.equal(verdict.gameLabel, '기다리던 테이블');
  assert.equal(verdict.seatIndex, 0);
});

test('방을 나가면 이어하기 기록을 지운다', () => {
  const storage = memoryStorage();
  syncResumeBookmark(storage, { room: table(), uid: ME, now: 1_000 });
  forgetResume(storage);
  const local = inspectLocalResume(storage, ME, 2_000);
  assert.equal(local.record, null);
  assert.equal(local.clear, false);
});

function rememberFor(storage, room, now) {
  syncResumeBookmark(storage, { room, uid: ME, now });
}
