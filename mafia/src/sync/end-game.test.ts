import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const memory = new Map<string, string>();
const fakeStorage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memory.set(key, value);
  },
  removeItem: (key: string) => {
    memory.delete(key);
  },
};

afterEach(() => memory.clear());
import {
  clearHostRestore,
  HOST_CODE_KEY,
  isRoomGone,
  readHostRestore,
  ROOM_ENDED,
  writeHostRestore,
} from './end-game';
import { MemoryRtdb } from './rtdb-sim';

describe('게임 끝내기', () => {
  it('호스트 복원 키를 지운다', () => {
    const previous = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: fakeStorage });
    writeHostRestore('2468');
    expect(readHostRestore()).toBe('2468');
    expect(HOST_CODE_KEY).toBe('mafia-host-code');
    clearHostRestore();
    expect(readHostRestore()).toBeNull();
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: previous });
  });

  it('방이 없으면 학생은 끝 안내를 본다', () => {
    expect(isRoomGone(null)).toBe(true);
    expect(isRoomGone(undefined)).toBe(true);
    expect(isRoomGone({ phase: 'lobby' })).toBe(false);
    expect(ROOM_ENDED).toBe('방이 닫혔어요');
  });

  it('가짜 RTDB에서 방 루트를 지우면 비밀과 개인 문서도 사라진다', () => {
    const db = new MemoryRtdb();
    db.set('mafiaRooms/2468/hostUid', 'host-1');
    db.set('mafiaRooms/2468/public', { phase: 'night', roomCode: '2468' });
    db.set('mafiaRooms/2468/secret', { picks: { 0: 2 } });
    db.set('mafiaRooms/2468/players/uid-0', { seat: 0, joined: true });
    db.set('mafiaRooms/2468/namePicks/uid-0', { name: '하늘빛', at: 1 });
    db.set('mafiaRooms/2468/readyPicks/uid-0', { ready: true, at: 1 });
    db.set('mafiaRooms/2468/suspectPicks/uid-0', { target: 2, at: 1 });
    db.set('mafiaRooms/2468/leaveRequests/uid-0', { token: 'tok-xxxx', at: 1 });
    db.set('mafiaRooms/2468/actions/uid-0', { type: 'night', target: 2, at: 1 });
    db.set('mafiaRooms/2468/joinRequests/uid-0', { seat: 0, token: 'tok-xxxx' });
    expect(db.get('mafiaRooms/2468/secret')).toBeTruthy();
    db.remove('mafiaRooms/2468');
    expect(db.get('mafiaRooms/2468')).toBeNull();
    expect(db.get('mafiaRooms/2468/public')).toBeNull();
    expect(db.get('mafiaRooms/2468/secret')).toBeNull();
    expect(db.get('mafiaRooms/2468/players/uid-0')).toBeNull();
    expect(isRoomGone(db.get('mafiaRooms/2468/public'))).toBe(true);
  });

  it('규칙 JSON은 방 루트 지우기를 호스트와 20분 넘게 반응 없는 방에만 허락한다', () => {
    const rulesPath = join(fileURLToPath(dirname(import.meta.url)), '../../../rr/firebase/database.rules.json');
    const json = readFileSync(rulesPath, 'utf8');
    expect(json).toMatch(/mafiaRooms/);
    expect(json).toMatch(/!newData\.exists\(\) && auth != null && \(data\.child\('hostUid'\)\.val\(\) === auth\.uid \|\| root\.child\('mafiaLobby'\)\.child\(\$code\)\.child\('activeAt'\)\.val\(\) < now - 1200000\)/);
    expect(json).toMatch(/"mafiaLobby"/);
    expect(json).toMatch(/suspectPicks/);
  });
});
