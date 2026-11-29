/**
 * 이어하기
 *
 * 방·자리·패·차례는 서버 방 문서에 그대로 있습니다.
 * 이 파일은 그 문서를 고치지 않습니다.
 * 이 기기가 어느 방의 어느 로그인으로 앉아 있었는지만 브라우저에 기억합니다.
 * 다시 들어올 때는 그 방이 아직 내 자리인지 확인한 뒤에만 화면을 엽니다.
 * 자리를 새로 만들거나 다른 사람 자리를 바꾸지 않습니다.
 */

export const RESUME_STORAGE_KEY = 'bgw.resume.v1';

/** 이 시간보다 오래 쉬면 이어하기 버튼을 보여 주지 않고 기록을 지웁니다. */
export const RESUME_MAX_AGE_MS = 3 * 60 * 60 * 1000;

const GAME_LABEL = {
  themind: '침묵의 1to100',
  uno: '남은 카드 한 장!'
};

const KID_MESSAGE = {
  missing: '방을 찾을 수 없어요.',
  closed: '이미 끝난 게임이에요.',
  finished: '이미 끝난 게임이에요.',
  'seat-gone': '내 자리가 없어요. 새로 들어가면 돼요.',
  duplicate: '자리가 이상해서 들어가지 않았어요.',
  stale: '너무 오래되어 이어할 수 없어요.',
  'uid-mismatch': '이 기기의 자리가 아니에요.',
  none: ''
};

export function kidMessage(reason) {
  return KID_MESSAGE[reason] || '이어할 수 없어요.';
}

export function isTerminalGame(room) {
  if (!room) return false;
  if (room.status === 'closed') return true;
  const gs = room.gameState;
  if (room.status === 'playing' && gs && (gs.status === 'gameover' || gs.status === 'won')) return true;
  return false;
}

export function buildResumeRecord({ roomCode, uid, name, now = Date.now() }) {
  const code = String(roomCode || '').trim().toUpperCase();
  const id = String(uid || '').trim();
  const displayName = String(name || '').trim();
  if (!code || !id || !displayName) return null;
  if (!Number.isFinite(now)) return null;
  return { v: 1, roomCode: code, uid: id, name: displayName, savedAt: now };
}

export function rememberResume(storage, record) {
  if (!storage || !record) return false;
  storage.setItem(RESUME_STORAGE_KEY, JSON.stringify(record));
  return true;
}

export function forgetResume(storage) {
  if (!storage) return;
  try {
    storage.removeItem(RESUME_STORAGE_KEY);
  } catch {
    /* 저장소를 쓸 수 없어도 게임은 그대로 둡니다. */
  }
}

export function readResumeRecord(storage) {
  if (!storage) return null;
  let raw;
  try {
    raw = storage.getItem(RESUME_STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || data.v !== 1) return null;
    if (typeof data.roomCode !== 'string' || !data.roomCode.trim()) return null;
    if (typeof data.uid !== 'string' || !data.uid.trim()) return null;
    if (typeof data.name !== 'string' || !data.name.trim()) return null;
    if (typeof data.savedAt !== 'number' || !Number.isFinite(data.savedAt)) return null;
    return {
      v: 1,
      roomCode: data.roomCode.trim().toUpperCase(),
      uid: data.uid,
      name: data.name.trim(),
      savedAt: data.savedAt
    };
  } catch {
    return null;
  }
}

/**
 * 서버 방을 보기 전에, 이 기기의 기록만 검사합니다.
 * clear가 true이면 기록을 지웁니다. 방 문서는 건드리지 않습니다.
 */
export function inspectLocalResume(storage, uid, now = Date.now()) {
  const record = readResumeRecord(storage);
  if (!record) return { record: null, clear: false, reason: 'none' };
  if (!uid || record.uid !== uid) {
    return { record: null, clear: true, reason: 'uid-mismatch' };
  }
  if (!Number.isFinite(now) || now - record.savedAt >= RESUME_MAX_AGE_MS || record.savedAt - now > 60_000) {
    return { record: null, clear: true, reason: 'stale' };
  }
  return { record, clear: false, reason: 'ok' };
}

/**
 * 방 문서를 보고 이어하기 버튼을 보여줄지 정합니다.
 * 플레이어 목록은 읽기만 하고 바꾸지 않습니다.
 */
export function assessRoomForResume(record, room, uid) {
  const players = Array.isArray(room?.players) ? room.players : [];
  const base = {
    ok: false,
    clear: false,
    reason: 'none',
    message: '',
    seatIndex: -1,
    name: record?.name || '',
    gameLabel: '',
    myTurn: false,
    playerCount: players.length
  };

  if (!record || !uid || record.uid !== uid) {
    return { ...base, clear: true, reason: 'uid-mismatch', message: kidMessage('uid-mismatch') };
  }
  if (!room) {
    return { ...base, clear: true, reason: 'missing', message: kidMessage('missing') };
  }
  if (room.status !== 'lobby' && room.status !== 'playing') {
    return { ...base, clear: true, reason: 'closed', message: kidMessage('closed') };
  }
  if (isTerminalGame(room)) {
    return { ...base, clear: true, reason: 'finished', message: kidMessage('finished') };
  }

  const matches = players.filter((p) => p && p.uid === uid);
  if (matches.length > 1) {
    return { ...base, clear: true, reason: 'duplicate', message: kidMessage('duplicate') };
  }
  if (matches.length !== 1 || matches[0].isAi) {
    return { ...base, clear: true, reason: 'seat-gone', message: kidMessage('seat-gone') };
  }

  const seatIndex = players.findIndex((p) => p && p.uid === uid);
  const gs = room.gameState || {};
  const myTurn =
    room.status === 'playing' && gs.status === 'playing' && players[gs.turnIndex]?.uid === uid;
  const gameLabel = room.status === 'lobby' ? '기다리던 테이블' : GAME_LABEL[room.game] || '하던 게임';

  return {
    ok: true,
    clear: false,
    reason: 'ok',
    message: '',
    seatIndex,
    name: matches[0].name || record.name,
    gameLabel,
    myTurn,
    playerCount: players.length
  };
}

/**
 * 앉아 있는 동안, 화면이 꺼질 때, 탭이 닫히거나 새로고침될 때 같은 기록을 남깁니다.
 * 끝난 게임이면 기록만 지우고, 방 문서는 바꾸지 않습니다.
 */
export function syncResumeBookmark(storage, { room, uid, now = Date.now() } = {}) {
  if (!storage || !room || !uid) return { saved: false, cleared: false };
  if (isTerminalGame(room) || (room.status !== 'lobby' && room.status !== 'playing')) {
    forgetResume(storage);
    return { saved: false, cleared: true };
  }
  const players = Array.isArray(room.players) ? room.players : [];
  const matches = players.filter((p) => p && p.uid === uid);
  const me = matches.length === 1 && !matches[0].isAi ? matches[0] : null;
  if (!me) return { saved: false, cleared: false };
  const record = buildResumeRecord({
    roomCode: room.code,
    uid,
    name: me.name,
    now
  });
  if (!record) return { saved: false, cleared: false };
  rememberResume(storage, record);
  return { saved: true, cleared: false };
}

/** 폰 화면이 꺼지면 브라우저가 hidden을 알립니다. 다시 켜질 때는 기록을 지우지 않습니다. */
export function shouldSaveOnVisibility(visibilityState) {
  return visibilityState === 'hidden';
}
