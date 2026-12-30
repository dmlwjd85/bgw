import { steadyInterval } from './ticker';
import { prepareRematch } from '../game/rematch';
import { addBot, clearBots, runBots } from '../game/bots';
import { applyHumanSay, packSay, sayText, unpackSay, type SayPick } from '../game/chat';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, inMemoryPersistence, initializeAuth, signInAnonymously, type Auth, type User } from 'firebase/auth';
import { setHostSkew, skewFromOffsets } from '../clock';
import { stampPhase } from './phase-stamp';
import { get, getDatabase, onChildAdded, onValue, ref, remove, runTransaction, serverTimestamp, set, update, type Database } from 'firebase/database';
import {
  applyPlayerAction,
  applySlipPick,
  applyRecommendation,
  applySuspectPick,
  buildDossier,
  buildMafiaBoard,
  buildPrivate,
  chooseSeatIcon,
  createClassicRoom,
  joinSeat,
  leaveGame,
  publicSnapshot,
  releaseSeat,
  renameSeat,
  setConfig,
  setSeatReady,
  skipPhase,
  revealStalled,
  startGame,
  tick,
  hydrateGameState,
  ABSTAIN_TARGET,
  ICON_COUNT,
  SEAT_COUNT,
  type ConfigPatch,
} from '../game/engine';
import type { Dossier, GameState, MafiaBoard, PlayerAction, PrivateState, PublicState, SecretState } from '../game/types';
import type { FirebaseSettings } from './config';
import { clearHostRestore, HOST_CODE_KEY, ROOM_ENDED, writeHostRestore, IDLE_CLOSE_MS, IDLE_CLOSED } from './end-game';
import { noUndef, padList } from './fb-clean';
import { isStale, LOBBY_BEAT_MS, rowsOf, summaryOf, summarySig, SWEEP_EVERY_MS, type RoomSummary } from './room-list';
import { applyNamePick, seatIndexOfUid } from './name-pick';
import { dossierFromRtdb, privateFromRtdb, publicFromRtdb, restoreHostState } from './restore';
import type { HostHandle, PlayerHandle, SecretView } from './types';

interface SecretDoc extends SecretState {
  seatTokens: (string | null)[];
  seatUids: (string | null)[];
}

function unref(timer: ReturnType<typeof setInterval>) {
  (timer as { unref?: () => void }).unref?.();
}

async function signIn(auth: Auth): Promise<User> {
  const cred = await signInAnonymously(auth);
  return cred.user;
}

function timeout<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

/**
 * 익명 로그인. 브라우저 저장소(IndexedDB)가 막히거나 멈추면 로그인이 끝나지 않아
 * 화면이 '준비하는 중'에 머문다. 7초 안에 안 되면 저장소를 쓰지 않는 로그인으로 다시 한다.
 */
async function signInSafe(app: FirebaseApp, settings: FirebaseSettings, name: string): Promise<{ app: FirebaseApp; db: Database; user: User }> {
  try {
    const user = await timeout(signIn(getAuth(app)), 7000);
    return { app, db: getDatabase(app), user };
  } catch {
    const spare = initializeApp(settings, `${name}-mem-${Date.now().toString(36)}`);
    const auth = initializeAuth(spare, { persistence: inMemoryPersistence });
    const user = await timeout(signIn(auth), 10000);
    return { app: spare, db: getDatabase(spare), user };
  }
}

function stripPublic(value: PublicState & { eliminated?: unknown }): PublicState {
  const copy = { ...value };
  delete copy.eliminated;
  return copy;
}

/** 서버 시각과 이 기기 시각의 차이를 계속 받아 둔다(방 정리는 서버 시각으로 잰다). */
function watchServerOffset(db: Database, set: (offset: number) => void): () => void {
  return onValue(
    ref(db, '.info/serverTimeOffset'),
    (snap) => set(Number(snap.val()) || 0),
    () => {},
  );
}

/**
 * 소식이 서버에서 이 기기까지 오는 데 걸리는 시간(ms).
 * 서버 시각 차이(.info/serverTimeOffset)는 이만큼 늦게 재어진다. 인터넷이 느린 폰일수록 시계가 뒤처져 장면이 늦게 뜨던 까닭이다.
 * 몇 번 다녀와서 가장 빨랐던 왕복의 절반을 쓴다.
 */
async function measureLag(db: Database, path: string): Promise<number> {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < 5; i++) {
    const from = performance.now();
    try {
      await get(ref(db, path));
    } catch {
      break;
    }
    // 첫 번째는 길을 여는 시간이 섞인다.
    if (i > 0) best = Math.min(best, performance.now() - from);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return Number.isFinite(best) ? Math.min(1500, best / 2) : 0;
}

/**
 * 20분 넘게 사람의 반응이 없는 방을 찾아 통째로 지운다(방과 목록 줄 모두).
 * 데이터베이스 규칙이 '오래된 방'일 때만 남의 방 지우기를 허락한다. 규칙이 아직 없으면 조용히 넘어간다.
 */
export async function sweepStaleRooms(db: Database, serverNow: number, keep = ''): Promise<number> {
  let rows: RoomSummary[] = [];
  try {
    rows = await new Promise<RoomSummary[]>((resolve) => {
      const timer = setTimeout(() => resolve([]), 8000);
      const stop = onValue(
        ref(db, 'mafiaLobby'),
        (snap) => {
          clearTimeout(timer);
          stop();
          resolve(rowsOf(snap.val()));
        },
        () => {
          clearTimeout(timer);
          resolve([]);
        },
        { onlyOnce: true },
      );
    });
  } catch {
    return 0;
  }
  let gone = 0;
  for (const row of rows) {
    if (row.code === keep || !isStale(row, serverNow)) continue;
    try {
      await remove(ref(db, `mafiaRooms/${row.code}`));
    } catch {
      /* 규칙이 막으면 목록 줄만이라도 지워 본다 */
    }
    try {
      await remove(ref(db, `mafiaLobby/${row.code}`));
      gone += 1;
    } catch {
      /* 무시 */
    }
  }
  return gone;
}

/** '진행 중인 방' 화면: 목록을 실시간으로 보여 주고, 열 때 오래된 방을 한 번 정리한다. */
export async function watchRoomList(
  settings: FirebaseSettings,
  cb: (view: { rows: RoomSummary[]; serverNow: number; denied: boolean }) => void,
): Promise<() => void> {
  const app = initializeApp(settings, `mafia-rooms-${Date.now().toString(36)}`);
  const signed = await signInSafe(app, settings, 'mafia-rooms');
  const db = signed.db;
  let offset = 0;
  const stopOffset = watchServerOffset(db, (value) => (offset = value));
  void sweepStaleRooms(db, Date.now() + offset);
  const stop = onValue(
    ref(db, 'mafiaLobby'),
    (snap) => cb({ rows: rowsOf(snap.val()), serverNow: Date.now() + offset, denied: false }),
    () => cb({ rows: [], serverNow: Date.now() + offset, denied: true }),
  );
  const timer = setInterval(() => void sweepStaleRooms(db, Date.now() + offset), SWEEP_EVERY_MS);
  return () => {
    stop();
    stopOffset();
    clearInterval(timer);
  };
}

export class FirebaseHost implements HostHandle {
  /** 사람이 마지막으로 무언가 누른 때. AI·자동 진행은 세지 않는다. */
  private lastActivity = Date.now();
  private ticking = false;
  /** 진행 중인 방 목록에 올리는 요약 관련. */
  private serverOffset = 0;
  /** 소식이 오는 데 걸리는 시간. 서버 시각을 견줄 때 더한다. */
  private lag = 0;
  private stopClock: () => void = () => {};
  private lobbyBeatAt = 0;
  private lobbySig = '';
  private roomCreatedAt = 0;
  private lastSweep = 0;
  private touch() {
    this.lastActivity = Date.now();
  }

  readonly mode = 'firebase' as const;
  private app: FirebaseApp;
  private db: Database;
  private uid = '';
  private state: GameState | null = null;
  private seatUids: (string | null)[] = Array(SEAT_COUNT).fill(null);
  private listeners = new Set<(state: GameState | null) => void>();
  private notices = new Set<(message: string) => void>();
  private timer: (() => void) | null = null;
  /** 개표가 멈춘 듯 보이면 넘기기 위한 마지막 진행 시각 */
  private movedAt = Date.now();
  private stops: Array<() => void> = [];
  private queue: Promise<void> = Promise.resolve();
  private seenIconAt = new Map<string, number>();
  private seenNameAt = new Map<string, number>();
  private seenReadyAt = new Map<string, number>();
  private seenSuspectAt = new Map<string, number>();
  private seenSlipAt = new Map<string, number>();
  private seenActionAt = new Map<string, number>();
  private seenLeaveAt = new Map<string, number>();

  constructor(private settings: FirebaseSettings) {
    this.app = initializeApp(settings, 'mafia-host');
    this.db = getDatabase(this.app);
  }

  async ready(): Promise<void> {
    const signed = await signInSafe(this.app, this.settings, 'mafia-host');
    this.app = signed.app;
    this.db = signed.db;
    const user = signed.user;
    this.uid = user.uid;
    const code = (() => {
      try {
        return localStorage.getItem(HOST_CODE_KEY);
      } catch {
        return null;
      }
    })();
    // 방을 새로 열거나 닫아도 끊기지 않게 따로 둔다.
    this.stopClock = watchServerOffset(this.db, (value) => (this.serverOffset = value));
    if (code) {
      // 예전 방을 되살리다 실패해도 화면은 열려야 한다(새 방을 만들면 된다).
      try {
        const row = await this.once<Partial<RoomSummary>>(`mafiaLobby/${code}`);
        if (row && isStale({ activeAt: Number(row.activeAt) || 0, updatedAt: 0 }, this.serverNow())) {
          // 20분 넘게 아무도 움직이지 않은 방은 되살리지 않고 지운다.
          await remove(ref(this.db, `mafiaLobby/${code}`)).catch(() => {});
          await remove(ref(this.db, `mafiaRooms/${code}`)).catch(() => {});
          clearHostRestore();
          this.tell('20분 넘게 반응이 없던 방이라 정리했어요. 새 방을 만들어 주세요.');
        } else {
          this.roomCreatedAt = Number(row?.createdAt) || this.serverNow();
          await this.restoreRoom(code);
        }
      } catch {
        this.state = null;
        clearHostRestore();
      }
    }
    this.timer = steadyInterval(() => this.tick(), 250);
    this.lastSweep = Date.now();
    void sweepStaleRooms(this.db, this.serverNow(), this.state?.public.roomCode ?? '');
  }

  private serverNow(): number {
    return Date.now() + this.serverOffset;
  }

  /** 진행 중인 방 목록에 내 방 요약을 올린다(30초마다, 단계·인원이 바뀌면 바로). */
  private beatLobby(force = false) {
    if (!this.state) return;
    const row = summaryOf(this.state);
    const sig = summarySig(row);
    const now = Date.now();
    if (!force && sig === this.lobbySig && now - this.lobbyBeatAt < LOBBY_BEAT_MS) return;
    this.lobbySig = sig;
    this.lobbyBeatAt = now;
    if (!this.roomCreatedAt) this.roomCreatedAt = this.serverNow();
    void update(ref(this.db, `mafiaLobby/${row.code}`), {
      ...row,
      activeAt: this.lastActivity + this.serverOffset,
      createdAt: this.roomCreatedAt,
      updatedAt: serverTimestamp(),
    }).catch(() => {
      /* 규칙이 아직 없으면 목록에만 안 보일 뿐 게임은 그대로 */
    });
  }

  getState(): GameState | null {
    return this.state;
  }

  async createRoom(): Promise<void> {
    this.touch();
    for (let i = 0; i < 20; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const claimed = await this.claim(code);
      if (!claimed) continue;
      this.state = createClassicRoom(code);
      this.seatUids = Array(SEAT_COUNT).fill(null);
      writeHostRestore(code);
      this.listen(code);
      this.enqueue();
      this.roomCreatedAt = this.serverNow();
      this.beatLobby(true);
      return;
    }
    this.tell('방 코드를 만들지 못했습니다. 다시 눌러 주세요.');
  }

  setConfig(patch: ConfigPatch): void {
    if (!this.state) return;
    const res = setConfig(this.state, patch);
    if (res.error) {
      this.tell(res.error);
      return;
    }
    this.state = res.state;
    this.enqueue();
  }

  applyRecommendation(): void {
    if (!this.state) return;
    this.state = applyRecommendation(this.state).state;
    this.enqueue();
  }

  start(): void {
    if (!this.state) return;
    const res = startGame(this.state, () => Math.random(), Date.now());
    if (res.error) {
      this.tell(res.error);
      return;
    }
    this.state = res.state;
    this.enqueue();
  }

  skip(): void {
    if (!this.state) return;
    try {
      hydrateGameState(this.state);
      this.state = skipPhase(this.state, Date.now(), () => Math.random());
    } catch (err: unknown) {
      this.tell(err instanceof Error ? err.message : '이 단계를 넘기지 못했습니다. 다시 눌러 주세요.');
      return;
    }
    this.enqueue();
  }

  rename(seat: number, name: string): void {
    if (!this.state) return;
    const res = renameSeat(this.state, seat, name);
    if (res.error) {
      this.tell(res.error);
      return;
    }
    this.state = res.state;
    this.tell('정해졌어요');
    this.enqueue();
  }

  setIcon(seat: number, icon: number): void {
    if (!this.state) return;
    const res = chooseSeatIcon(this.state, seat, icon);
    if (res.error) {
      this.tell(res.error);
      return;
    }
    this.state = res.state;
    this.enqueue();
  }

  release(seat: number): void {
    if (!this.state) return;
    const uid = this.seatUids[seat];
    this.seatUids[seat] = null;
    this.state = releaseSeat(this.state, seat);
    if (uid) void this.forgetPlayer(this.state.public.roomCode, uid);
    this.enqueue();
  }

  addBot(): void {
    if (!this.state) return;
    const res = addBot(this.state);
    if (res.error) {
      this.tell(res.error);
      return;
    }
    this.state = res.state;
    this.enqueue();
  }

  clearBots(): void {
    if (!this.state) return;
    this.state = clearBots(this.state);
    this.enqueue();
  }

  rematch(hostToken?: string): void {
    if (this.state?.public.phase !== 'ended') return;
    this.state = prepareRematch(this.state, hostToken);
    this.enqueue();
  }

  async endGame(): Promise<void> {
    this.written.clear();
    const code = this.state?.public.roomCode;
    this.state = null;
    this.seatUids = Array(SEAT_COUNT).fill(null);
    for (const stop of this.stops) stop();
    this.stops = [];
    this.seenIconAt.clear();
    this.seenNameAt.clear();
    this.seenReadyAt.clear();
    this.seenSuspectAt.clear();
    this.seenSlipAt.clear();
    this.seenActionAt.clear();
    this.seenLeaveAt.clear();
    clearHostRestore();
    this.lobbySig = '';
    this.roomCreatedAt = 0;
    if (code) {
      await remove(ref(this.db, `mafiaLobby/${code}`)).catch(() => {});
      try {
        await remove(ref(this.db, `mafiaRooms/${code}`));
      } catch (err: unknown) {
        this.tell(err instanceof Error ? err.message : '방을 지우지 못했습니다.');
      }
    }
    for (const cb of this.listeners) cb(null);
  }

  onState(cb: (state: GameState | null) => void): () => void {
    this.listeners.add(cb);
    if (this.state) cb(this.state);
    return () => this.listeners.delete(cb);
  }

  onNotice(cb: (message: string) => void): () => void {
    this.notices.add(cb);
    return () => this.notices.delete(cb);
  }

  destroy(): void {
    this.timer?.();
    this.stopClock();
    for (const stop of this.stops) stop();
    this.listeners.clear();
    this.notices.clear();
  }

  private tell(message: string) {
    for (const cb of this.notices) cb(message);
  }

  private async claim(code: string): Promise<boolean> {
    const result = await runTransaction(ref(this.db, `mafiaRooms/${code}/hostUid`), (cur) => {
      if (cur === null || cur === this.uid) return this.uid;
      return;
    });
    return result.committed && result.snapshot.val() === this.uid;
  }

  private async restoreRoom(code: string) {
    const hostUid = await this.once<string>(`mafiaRooms/${code}/hostUid`);
    if (hostUid !== this.uid) return;
    const [pub, secret] = await Promise.all([
      this.once<PublicState & { eliminated?: unknown }>(`mafiaRooms/${code}/public`),
      this.once<SecretDoc>(`mafiaRooms/${code}/secret`),
    ]);
    if (!pub || !secret) return;
    const restored = restoreHostState(pub, secret);
    this.seatUids = restored.seatUids;
    this.state = restored.state;
    this.listen(code);
    this.enqueue();
  }

  private once<T>(path: string): Promise<T | null> {
    return new Promise((resolve) => {
      // 응답이 오지 않으면 8초 뒤 없는 것으로 친다(화면이 멈추지 않게).
      const timer = setTimeout(() => resolve(null), 8000);
      unref(timer as unknown as ReturnType<typeof setInterval>);
      const stop = onValue(
        ref(this.db, path),
        (snap) => {
          stop();
          clearTimeout(timer);
          resolve((snap.val() as T | null) ?? null);
        },
        () => {
          clearTimeout(timer);
          resolve(null);
        },
        { onlyOnce: true },
      );
    });
  }

  private listen(code: string) {
    for (const stop of this.stops) stop();
    this.stops = [];
    void measureLag(this.db, `mafiaRooms/${code}/hostUid`).then((ms) => (this.lag = ms));
    const joins = onChildAdded(ref(this.db, `mafiaRooms/${code}/joinRequests`), (snap) => {
      this.queue = this.queue
        .then(() => this.takeJoin(code, snap.key ?? '', snap.val()))
        .catch((err: unknown) => {
          this.tell(err instanceof Error ? err.message : '입장을 처리하지 못했습니다.');
        });
    });
    const actions = onValue(ref(this.db, `mafiaRooms/${code}/actions`), (snap) => {
      const all = snap.val() as Record<string, { type?: string; target?: number; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) this.queueAction(code, uid, raw);
    });
    const icons = onValue(ref(this.db, `mafiaRooms/${code}/iconPicks`), (snap) => {
      const all = snap.val() as Record<string, { icon?: number; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) this.queueIcon(code, uid, Number(raw?.icon), Number(raw?.at));
    });
    const names = onValue(ref(this.db, `mafiaRooms/${code}/namePicks`), (snap) => {
      const all = snap.val() as Record<string, { name?: string; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) this.queueName(code, uid, String(raw?.name ?? ''), Number(raw?.at));
    });
    const readies = onValue(ref(this.db, `mafiaRooms/${code}/readyPicks`), (snap) => {
      const all = snap.val() as Record<string, { ready?: boolean; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) this.queueReady(code, uid, raw?.ready === true, Number(raw?.at));
    });
    const suspects = onValue(ref(this.db, `mafiaRooms/${code}/suspectPicks`), (snap) => {
      const all = snap.val() as Record<string, { target?: number; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) this.queueSuspect(code, uid, Number(raw?.target), Number(raw?.at));
    });
    const slips = onValue(ref(this.db, `mafiaRooms/${code}/slipPicks`), (snap) => {
      const all = snap.val() as Record<string, { kind?: string; id?: number; choice?: number; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) this.queueSlip(code, uid, raw);
    });
    const leaves = onChildAdded(ref(this.db, `mafiaRooms/${code}/leaveRequests`), (snap) => {
      this.queue = this.queue
        .then(() => this.takeLeave(code, snap.key ?? '', snap.val()))
        .catch((err: unknown) => {
          this.tell(err instanceof Error ? err.message : '나가기를 처리하지 못했습니다.');
        });
    });
    this.stops.push(
      () => joins(),
      () => actions(),
      () => icons(),
      () => names(),
      () => readies(),
      () => suspects(),
      () => slips(),
      () => leaves(),
    );
  }

  private queueName(code: string, uid: string, name: string, at: number) {
    this.touch();
    if (!uid || !Number.isFinite(at)) return;
    this.queue = this.queue
      .then(async () => {
        if (!this.state || this.state.public.roomCode !== code) return;
        if (this.seenNameAt.get(uid) === at) return;
        this.seenNameAt.set(uid, at);
        this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
        const res = applyNamePick(this.state, this.seatUids, uid, name);
        await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), res.notice);
        if (!res.applied) return;
        this.state = res.state;
        await this.flush();
      })
      .catch((err: unknown) => {
        this.tell(err instanceof Error ? err.message : '이름을 저장하지 못했습니다.');
      });
  }

  private queueReady(code: string, uid: string, ready: boolean, at: number) {
    this.touch();
    if (!uid || !Number.isFinite(at)) return;
    this.queue = this.queue
      .then(async () => {
        if (!this.state || this.state.public.roomCode !== code) return;
        if (this.seenReadyAt.get(uid) === at) return;
        this.seenReadyAt.set(uid, at);
        this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
        const seat = seatIndexOfUid(this.seatUids, uid);
        if (seat < 0) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), '먼저 자리에 앉으세요.');
          return;
        }
        const res = setSeatReady(this.state, seat, ready);
        if (res.error) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), res.error);
          return;
        }
        this.state = res.state;
        await this.flush();
      })
      .catch((err: unknown) => {
        this.tell(err instanceof Error ? err.message : '준비를 저장하지 못했습니다.');
      });
  }

  private queueSlip(code: string, uid: string, raw: { kind?: string; id?: number; choice?: number; at?: number }) {
    this.touch();
    const at = Number(raw?.at);
    if (!uid || !Number.isFinite(at)) return;
    this.queue = this.queue
      .then(async () => {
        if (!this.state || this.state.public.roomCode !== code) return;
        if (this.seenSlipAt.get(uid) === at) return;
        this.seenSlipAt.set(uid, at);
        this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
        const seat = seatIndexOfUid(this.seatUids, uid);
        if (seat < 0) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), '먼저 자리에 앉으세요.');
          return;
        }
        const kind = raw.kind;
        if (kind !== 'solve' && kind !== 'hint' && kind !== 'reveal' && kind !== 'forge') return;
        const res = applySlipPick(this.state, seat, { kind, id: Number(raw.id), choice: Number(raw.choice), at });
        if (res.error) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), res.error);
          return;
        }
        this.state = res.state;
        await this.flush();
      })
      .catch((err: unknown) => {
        this.tell(err instanceof Error ? err.message : '쪽지를 저장하지 못했습니다.');
      });
  }

  private queueSuspect(code: string, uid: string, target: number, at: number) {
    this.touch();
    if (!uid || !Number.isFinite(at) || !Number.isInteger(target)) return;
    this.queue = this.queue
      .then(async () => {
        if (!this.state || this.state.public.roomCode !== code) return;
        if (this.seenSuspectAt.get(uid) === at) return;
        this.seenSuspectAt.set(uid, at);
        this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
        const seat = seatIndexOfUid(this.seatUids, uid);
        if (seat < 0) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), '먼저 자리에 앉으세요.');
          return;
        }
        // 낮 토론 채팅은 의심 표시 칸에 실려 온다(game/chat.ts의 packSay).
        const said = unpackSay(target, at);
        if (said) {
          // 방장이 화면을 새로 열었을 때 예전 말을 다시 올리지 않는다(기기 시계가 조금 달라도 받아 준다).
          if (Math.abs(Date.now() - said.sentAt) > 90000) return;
          const mineLast = [...(this.state.public.botTalk ?? [])].reverse().find((line) => line.seat === seat);
          if (mineLast && mineLast.text === sayText(this.state.public, said.pick)) return;
          const spoke = applyHumanSay(this.state, seat, said.pick, Date.now());
          if (spoke.error) {
            await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), spoke.error);
            return;
          }
          this.state = spoke.state;
          await this.flush();
          return;
        }
        const res = applySuspectPick(this.state, seat, target);
        if (res.error) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), res.error);
          return;
        }
        this.state = res.state;
        await this.flush();
      })
      .catch((err: unknown) => {
        this.tell(err instanceof Error ? err.message : '의심 표시를 저장하지 못했습니다.');
      });
  }

  private queueIcon(code: string, uid: string, icon: number, at: number) {
    this.touch();
    if (!uid || !Number.isFinite(at)) return;
    this.queue = this.queue
      .then(async () => {
        if (!this.state || this.state.public.roomCode !== code) return;
        if (this.seenIconAt.get(uid) === at) return;
        this.seenIconAt.set(uid, at);
        this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
        const seat = seatIndexOfUid(this.seatUids, uid);
        if (seat < 0) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), '먼저 자리에 앉으세요.');
          return;
        }
        // 시각에 실려 온 진짜 번호가 있으면 그것을 쓴다(예전 학생 화면은 icon만 보낸다).
        const packed = at > 1e14 ? at % 64 : 0;
        const res = chooseSeatIcon(this.state, seat, packed >= 1 && packed <= ICON_COUNT ? packed : icon);
        if (res.error) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), res.error);
          return;
        }
        this.state = res.state;
        await this.flush();
      })
      .catch((err: unknown) => {
        this.tell(err instanceof Error ? err.message : '아이콘을 저장하지 못했습니다.');
      });
  }

  private queueAction(code: string, uid: string, raw: { type?: string; target?: number; at?: number } | null) {
    this.touch();
    if (!uid || !raw || !Number.isFinite(raw.at)) return;
    const stamp = Number(raw.at);
    const { at, dark } = unpackActionAt(stamp);
    this.queue = this.queue
      .then(async () => {
        if (!this.state || this.state.public.roomCode !== code) return;
        if (this.seenActionAt.get(uid) === stamp) return;
        this.seenActionAt.set(uid, stamp);
        // 방금 받은 그 행동일 때만 칸을 비운다. 예전에는 무조건 지워서, 그 사이 학생이 다시 고른 것(또는 확인)이
        // 지우기에 묻혀 방장 기기에 닿지 않았고, 학생 화면의 선택이 몇 초 뒤 예전 것으로 되돌아갔다.
        void runTransaction(
          ref(this.db, `mafiaRooms/${code}/actions/${uid}`),
          (cur: { at?: number } | null) => (cur && Number(cur.at) === stamp ? null : undefined),
          { applyLocally: false },
        ).catch(() => undefined);
        this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
        const seat = seatIndexOfUid(this.seatUids, uid);
        if (seat < 0) return;
        const type = raw.type === 'vote' ? 'vote' : raw.type === 'night' ? 'night' : null;
        if (!type) return;
        // 투표에서 내 자리를 고른 것은 기권이다(자기 자신에게는 투표할 수 없다).
        const picked = Number(raw.target);
        // 단, 개표 뒤 변호사의 최후 변론 때는 내 자리를 고른 것이 '자기 변론'이다.
        const target = type === 'vote' && picked === seat && this.state.public.phase === 'vote' ? ABSTAIN_TARGET : picked;
        const res = applyPlayerAction(this.state, type === 'night' ? { type, seat, target, dark } : { type, seat, target }, at);
        if (res.error) {
          await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), res.error);
          return;
        }
        this.state = res.state;
        await this.flush();
      })
      .catch((err: unknown) => {
        this.tell(err instanceof Error ? err.message : '행동을 저장하지 못했습니다.');
      });
  }

  private async takeJoin(code: string, uid: string, raw: { seat?: number; token?: string; name?: string } | null) {
    this.touch();
    if (!this.state || !raw?.token || this.state.public.roomCode !== code) return;
    this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
    const res = joinSeat(this.state, Number(raw.seat), raw.token, raw.name ?? '');
    await remove(ref(this.db, `mafiaRooms/${code}/joinRequests/${uid}`));
    if (res.error) {
      await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), res.error);
      return;
    }
    this.seatUids[res.seat] = uid;
    this.state = res.state;
    this.enqueue();
  }

  private async takeLeave(code: string, uid: string, raw: { token?: string; at?: number } | null) {
    this.touch();
    if (!this.state || this.state.public.roomCode !== code) return;
    await remove(ref(this.db, `mafiaRooms/${code}/leaveRequests/${uid}`));
    const at = Number(raw?.at);
    if (uid && Number.isFinite(at)) {
      if (this.seenLeaveAt.get(uid) === at) return;
      this.seenLeaveAt.set(uid, at);
    }
    this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
    const seat = seatIndexOfUid(this.seatUids, uid);
    if (seat < 0) {
      await this.forgetPlayer(code, uid);
      return;
    }
    if (this.state.public.phase !== 'lobby') {
      // 게임 중에 나가면 그 사람은 방에서 완전히 빠진다.
      if (raw?.token && this.state.seatTokens[seat] && raw.token !== this.state.seatTokens[seat]) return;
      this.seatUids[seat] = null;
      this.state = leaveGame(this.state, seat, Date.now(), Math.random);
      await this.forgetPlayer(code, uid);
      this.enqueue();
      return;
    }
    if (raw?.token && this.state.seatTokens[seat] && raw.token !== this.state.seatTokens[seat]) {
      await set(ref(this.db, `mafiaRooms/${code}/notices/${uid}`), '자리를 비우지 못했습니다.');
      return;
    }
    this.seatUids[seat] = null;
    this.state = releaseSeat(this.state, seat);
    await this.forgetPlayer(code, uid);
    this.enqueue();
  }

  private async forgetPlayer(code: string, uid: string) {
    this.written.delete(`players/${uid}`);
    await Promise.all([
      remove(ref(this.db, `mafiaRooms/${code}/players/${uid}`)),
      remove(ref(this.db, `mafiaRooms/${code}/namePicks/${uid}`)),
      remove(ref(this.db, `mafiaRooms/${code}/iconPicks/${uid}`)),
      remove(ref(this.db, `mafiaRooms/${code}/readyPicks/${uid}`)),
      remove(ref(this.db, `mafiaRooms/${code}/suspectPicks/${uid}`)),
      remove(ref(this.db, `mafiaRooms/${code}/leaveRequests/${uid}`)),
      remove(ref(this.db, `mafiaRooms/${code}/actions/${uid}`)),
    ]);
  }

  /** 이미 저장이 줄에 서 있으면 하나로 합친다. 저장은 늘 그 순간의 최신 상태를 쓴다. */
  private flushQueued = false;
  private phaseStamp = { key: '' };
  /** 마지막으로 쓴 값(경로 → JSON). 바뀐 칸만 다시 쓴다. */
  private written = new Map<string, string>();
  private writtenRoom = '';

  private enqueue() {
    if (!this.ticking) this.touch();
    if (this.flushQueued) return;
    this.flushQueued = true;
    this.queue = this.queue
      .then(() => {
        this.flushQueued = false;
        return this.flush();
      })
      .catch((err: unknown) => {
        this.flushQueued = false;
        this.tell(err instanceof Error ? err.message : '저장에 실패했습니다.');
      });
  }

  private async flush() {
    const state = this.state;
    if (!state) return;
    hydrateGameState(state);
    stampPhase(state, this.phaseStamp, Date.now());
    state.public.hostClock = Math.round(this.serverOffset + this.lag);
    this.seatUids = padList(this.seatUids, SEAT_COUNT, null);
    for (const cb of this.listeners) cb(state);
    const code = state.public.roomCode;
    const eliminated: Record<string, true> = {};
    if (state.public.phase !== 'lobby') {
      this.seatUids.forEach((uid, seat) => {
        const row = state.public.seats[seat];
        if (uid && row?.joined && !row.alive) eliminated[uid] = true;
      });
    }
    const secret: SecretDoc = {
      ...state.secret,
      roles: padList(state.secret.roles, SEAT_COUNT, null),
      picks: padList(state.secret.picks, SEAT_COUNT, null),
      acks: padList(state.secret.acks, SEAT_COUNT, null),
      doctorLast: padList(state.secret.doctorLast, SEAT_COUNT, null),
      votes: padList(state.secret.votes, SEAT_COUNT, null),
      suspects: padList(state.secret.suspects, SEAT_COUNT, null),
      seatTokens: padList(state.seatTokens, SEAT_COUNT, null),
      seatUids: padList(this.seatUids, SEAT_COUNT, null),
    };
    // 바뀐 칸만 모아 한 번에 쓴다(한 번 왕복, 한꺼번에 반영).
    // 예전에는 15번 넘게 차례로 기다려 저장했고, 그동안 학생 행동이 줄을 서서 반응이 느렸다.
    if (this.writtenRoom !== code) {
      this.written.clear();
      this.writtenRoom = code;
    }
    const docs: Record<string, unknown> = {};
    for (let seat = 0; seat < SEAT_COUNT; seat++) {
      const uid = this.seatUids[seat];
      if (uid) docs[`players/${uid}`] = noUndef(buildPrivate(state, seat));
    }
    docs.public = noUndef({ ...publicSnapshot(state), eliminated });
    docs.config = noUndef(state.public.config);
    const board = buildMafiaBoard(state);
    docs.mafiaBoard = board ? noUndef(board) : null;
    docs.dossier = state.public.phase === 'lobby' ? null : noUndef(buildDossier(state));
    docs.secret = noUndef(secret);
    const patch: Record<string, unknown> = {};
    for (const [path, value] of Object.entries(docs)) {
      const json = JSON.stringify(value);
      if (this.written.get(path) === json) continue;
      patch[path] = value;
    }
    if (!Object.keys(patch).length) return;
    try {
      await update(ref(this.db, `mafiaRooms/${code}`), patch);
      for (const path of Object.keys(patch)) this.written.set(path, JSON.stringify(docs[path]));
    } catch (err: unknown) {
      this.written.clear();
      this.tell(err instanceof Error ? err.message : '저장하지 못했습니다.');
    }
  }

  private tick() {
    if (!this.state) return;
    if (Date.now() - this.lastActivity > IDLE_CLOSE_MS) {
      // 모두가 10분 넘게 아무것도 누르지 않았다: 방을 닫고 학생 폰도 처음 화면으로.
      this.tell(IDLE_CLOSED);
      this.lastActivity = Date.now();
      void this.endGame();
      return;
    }
    this.beatLobby();
    if (Date.now() - this.lastSweep > SWEEP_EVERY_MS) {
      this.lastSweep = Date.now();
      void sweepStaleRooms(this.db, this.serverNow(), this.state.public.roomCode);
    }
    this.ticking = true;
    try {
      hydrateGameState(this.state);
      const now = Date.now();
      const next = runBots(tick(this.state, now, () => Math.random()), now);
      if (next === this.state) {
        if (revealStalled(this.state, now, this.movedAt)) {
          // 개표가 20초 넘게 한 장도 안 열렸다: 남은 표를 한꺼번에 열고 결과로 넘긴다.
          this.movedAt = now;
          this.state = skipPhase(this.state, now, () => Math.random());
          this.enqueue();
        }
        this.ticking = false;
        return;
      }
      this.movedAt = now;
      this.state = next;
      this.enqueue();
    } catch (err: unknown) {
      this.tell('진행이 멈춘 것 같아 다음 단계로 넘깁니다.');
      try {
        this.state = skipPhase(this.state, Date.now(), () => Math.random());
        this.enqueue();
      } catch {
        this.tell(err instanceof Error ? err.message : '진행에 실패했습니다. 넘어가기를 눌러 주세요.');
      }
    }
    this.ticking = false;
  }
}

export class FirebasePlayer implements PlayerHandle {
  readonly mode = 'firebase' as const;
  private app: FirebaseApp;
  private db: Database;
  private uid = '';
  private code = '';
  private stops: Array<() => void> = [];
  private extraStops: Array<() => void> = [];
  private publicCb = new Set<(state: PublicState | null) => void>();
  private secretCb = new Set<(view: SecretView) => void>();
  private noticeCb = new Set<(message: string) => void>();
  private latestPublic: PublicState | null = null;
  private self: PrivateState | null = null;
  private dossier: Dossier | null = null;
  private mafiaBoard: MafiaBoard | null = null;
  private watchingDossier = false;
  private watchingBoard = false;
  /** 서버 시각 − 이 기기 시각. 방장의 값과 견주어 방장 시계를 알아낸다 */
  private myOffset = 0;
  private lag = 0;
  private stopClock: () => void = () => {};

  constructor(
    private settings: FirebaseSettings,
    private token: string,
  ) {
    this.app = initializeApp(settings, 'mafia-player');
    this.db = getDatabase(this.app);
    this.watchClock();
  }

  /**
   * 방장 시계를 계속 알아 둔다. 방을 옮길 때 끊는 목록(stops)에 넣지 않는다:
   * 예전에는 방에 들어가며 함께 끊겨서, 서버 시각이 오기 전에 들어온 느린 폰은 시계를 끝내 못 맞췄다.
   */
  private watchClock() {
    this.stopClock();
    this.stopClock = watchServerOffset(this.db, (value) => {
      this.myOffset = value;
      this.alignClock();
    });
  }

  private alignClock() {
    if (typeof this.latestPublic?.hostClock === 'number') setHostSkew(skewFromOffsets(this.myOffset + this.lag, this.latestPublic.hostClock));
  }

  async ready(): Promise<void> {
    const signed = await signInSafe(this.app, this.settings, 'mafia-player');
    const moved = this.db !== signed.db;
    this.app = signed.app;
    this.db = signed.db;
    this.uid = signed.user.uid;
    if (moved) this.watchClock();
  }

  watch(code: string): Promise<string | null> {
    this.code = code.replace(/\D/g, '').slice(0, 4);
    this.reset();
    void measureLag(this.db, `mafiaRooms/${this.code}/hostUid`).then((ms) => {
      this.lag = ms;
      this.alignClock();
    });
    return new Promise((resolve) => {
      let settled = false;
      const finish = (message: string | null) => {
        if (settled) return;
        settled = true;
        resolve(message);
      };
      const timer = setTimeout(() => finish('없는 방 번호이거나 방장 화면이 아직 열리지 않았어요.'), 4000);
      const stop = onValue(
        ref(this.db, `mafiaRooms/${this.code}/public`),
        (snap) => {
          const value = snap.val() as (PublicState & { eliminated?: unknown }) | null;
          if (!value) {
            if (settled) this.emitRoomGone();
            return;
          }
          this.latestPublic = publicFromRtdb(stripPublic(value)) ?? stripPublic(value);
          this.alignClock();
          if (this.latestPublic.phase === 'lobby' && (this.mafiaBoard || this.dossier)) {
            this.dropExtra();
            this.emitSecret();
          }
          for (const cb of this.publicCb) cb(this.latestPublic);
          clearTimeout(timer);
          finish(null);
        },
        () => finish('방을 읽지 못했습니다. Firebase 규칙을 확인하세요.'),
      );
      this.stops.push(() => {
        clearTimeout(timer);
        stop();
      });
    });
  }

  async join(seat: number, name: string): Promise<string | null> {
    if (!this.code || !this.uid) return '아직 연결되지 않았습니다.';
    await set(ref(this.db, `mafiaRooms/${this.code}/joinRequests/${this.uid}`), { seat, token: this.token, name });
    return new Promise((resolve) => {
      let settled = false;
      const finish = (message: string | null) => {
        if (settled) return;
        settled = true;
        resolve(message);
      };
      const timer = setTimeout(() => finish('자리 입장 응답이 없습니다.'), 5000);
      const stopPrivate = onValue(ref(this.db, `mafiaRooms/${this.code}/players/${this.uid}`), (snap) => {
        const value = privateFromRtdb(snap.val());
        if (!value) {
          if (this.self?.joined) {
            this.self = { ...this.self, joined: false };
            this.emitSecret();
          }
          return;
        }
        this.self = value;
        this.syncExtra();
        this.emitSecret();
        clearTimeout(timer);
        finish(null);
      });
      const stopNotice = onValue(ref(this.db, `mafiaRooms/${this.code}/notices/${this.uid}`), (snap) => {
        const message = snap.val() as string | null;
        if (!message) return;
        for (const cb of this.noticeCb) cb(message);
        void remove(ref(this.db, `mafiaRooms/${this.code}/notices/${this.uid}`));
        clearTimeout(timer);
        finish(message);
      });
      this.stops.push(() => stopPrivate(), () => stopNotice(), () => clearTimeout(timer));
    });
  }

  submit(action: PlayerAction): void {
    if (!this.code || !this.uid) return;
    // 기권(-1)은 '내 자리'로 보낸다. 데이터베이스 규칙이 예전 것(0~14만 허용)이어도 기권이 막히지 않게.
    const target = action.type === 'vote' && action.target === ABSTAIN_TARGET ? action.seat : action.target;
    // 정전 중 어둠 속에서 누른 손은 시각 끝자리에 표시를 실어 보낸다(데이터베이스 규칙을 바꾸지 않으려고).
    const dark = action.type === 'night' && action.dark === true;
    void set(ref(this.db, `mafiaRooms/${this.code}/actions/${this.uid}`), {
      type: action.type,
      target,
      at: packActionAt(Date.now(), dark),
    }).catch(() => {
      for (const cb of this.noticeCb) cb('선택을 보내지 못했습니다. 다시 눌러 주세요.');
    });
  }

  chooseIcon(icon: number): void {
    if (!this.code || !this.uid) return;
    // 데이터베이스 규칙이 예전 것(1~18만 허용)이어도 19~30번을 고를 수 있게, 진짜 번호는 시각(at)에 실어 보낸다.
    const safe = ((icon - 1) % 18) + 1;
    void set(ref(this.db, `mafiaRooms/${this.code}/iconPicks/${this.uid}`), { icon: safe, at: Date.now() * 64 + icon }).catch(() => {
      for (const cb of this.noticeCb) cb('아이콘을 저장하지 못했습니다. 데이터베이스 규칙을 확인하세요.');
    });
  }

  chooseName(name: string): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `mafiaRooms/${this.code}/namePicks/${this.uid}`), { name, at: Date.now() }).catch(() => {
      for (const cb of this.noticeCb) cb('이름을 저장하지 못했습니다. 데이터베이스 규칙을 확인하세요.');
    });
  }

  setReady(ready: boolean): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `mafiaRooms/${this.code}/readyPicks/${this.uid}`), { ready, at: Date.now() }).catch(() => {
      for (const cb of this.noticeCb) cb('준비를 저장하지 못했습니다. 데이터베이스 규칙을 확인하세요.');
    });
  }

  setSuspect(target: number): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `mafiaRooms/${this.code}/suspectPicks/${this.uid}`), { target, at: Date.now() }).catch(() => {
      for (const cb of this.noticeCb) cb('의심 표시를 저장하지 못했습니다. 데이터베이스 규칙을 확인하세요.');
    });
  }

  say(pick: SayPick): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `mafiaRooms/${this.code}/suspectPicks/${this.uid}`), packSay(pick, Date.now())).catch(() => {
      for (const cb of this.noticeCb) cb('말을 전하지 못했습니다. 잠시 뒤 다시 눌러 주세요.');
    });
  }

  solveSlip(id: number, choice: number): void {
    this.sendSlip('solve', id, choice);
  }

  hintSlip(id: number): void {
    this.sendSlip('hint', id, -1);
  }

  revealSlip(id: number, choice=-1): void {
    this.sendSlip('reveal', id, choice);
  }

  forgeSlip(choice: number): void {
    this.sendSlip('forge', 0, choice);
  }

  private sendSlip(kind: 'solve' | 'hint' | 'reveal' | 'forge', id: number, choice: number) {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `mafiaRooms/${this.code}/slipPicks/${this.uid}`), { kind, id, choice, at: Date.now() }).catch(() => {
      for (const cb of this.noticeCb) cb('쪽지를 전하지 못했습니다. 데이터베이스 규칙을 확인하세요.');
    });
  }

  leave(): Promise<void> {
    if (!this.code || !this.uid) return Promise.resolve();
    return set(ref(this.db, `mafiaRooms/${this.code}/leaveRequests/${this.uid}`), {
      token: this.token,
      at: Date.now(),
    }).catch(() => {
      /* 보내지 못해도 나는 나간다(방장이 자리를 정리하지 못할 뿐). */
    });
  }

  onPublic(cb: (state: PublicState | null) => void): () => void {
    this.publicCb.add(cb);
    if (this.latestPublic) cb(this.latestPublic);
    return () => this.publicCb.delete(cb);
  }

  onSecret(cb: (view: SecretView) => void): () => void {
    this.secretCb.add(cb);
    if (this.self) cb({ self: this.self, dossier: this.dossier, mafiaBoard: this.mafiaBoard });
    return () => this.secretCb.delete(cb);
  }

  onNotice(cb: (message: string) => void): () => void {
    this.noticeCb.add(cb);
    return () => this.noticeCb.delete(cb);
  }

  /** 서버 연결 상태. 처음 연결되기 전의 '끊김'은 알리지 않는다(화면을 막 열었을 때 안내 띠가 깜빡이지 않게). */
  onConnection(cb: (online: boolean) => void): () => void {
    let seenOnline = false;
    return onValue(
      ref(this.db, '.info/connected'),
      (snap) => {
        const on = snap.val() === true;
        if (on) seenOnline = true;
        if (!seenOnline) return;
        cb(on);
      },
      () => {},
    );
  }

  destroy(): void {
    this.reset();
    this.stopClock();
    this.publicCb.clear();
    this.secretCb.clear();
    this.noticeCb.clear();
  }

  private emitRoomGone() {
    this.latestPublic = null;
    this.self = null;
    this.dossier = null;
    this.mafiaBoard = null;
    for (const cb of this.noticeCb) cb(ROOM_ENDED);
    for (const cb of this.publicCb) cb(null);
  }

  private reset() {
    for (const stop of this.stops) stop();
    for (const stop of this.extraStops) stop();
    this.stops = [];
    this.extraStops = [];
    this.watchingBoard = false;
    this.watchingDossier = false;
  }

  private emitSecret() {
    if (!this.self) return;
    const view = { self: this.self, dossier: this.dossier, mafiaBoard: this.mafiaBoard };
    for (const cb of this.secretCb) cb(view);
  }

  /** 마피아 판·관전 기록 구독을 끊고 들고 있던 값을 버린다(다시 하기·직업이 바뀔 때). */
  private dropExtra() {
    for (const stop of this.extraStops) stop();
    this.extraStops = [];
    this.watchingBoard = false;
    this.watchingDossier = false;
    this.mafiaBoard = null;
    this.dossier = null;
  }

  private syncExtra() {
    if (!this.self || !this.code) return;
    const phase = this.latestPublic?.phase;
    // 다시 하기로 대기실에 오거나, 마피아였다가 이번 판에 다른 직업이 되면 지난 판 동료 목록을 버린다.
    // (읽기 권한이 사라지면 구독이 조용히 끊기고 옛 값이 남아 '같은 편'으로 잘못 보였다.)
    const mafiaNow = this.self.role === 'mafia' && this.self.alive && phase !== 'lobby';
    const needDossier = this.self.spectate || phase === 'ended';
    if ((this.watchingBoard && !mafiaNow) || (this.watchingDossier && !needDossier) || (phase === 'lobby' && (this.mafiaBoard || this.dossier))) {
      this.dropExtra();
    }
    if (needDossier && !this.watchingDossier) {
      this.watchingDossier = true;
      const stop = onValue(
        ref(this.db, `mafiaRooms/${this.code}/dossier`),
        (snap) => {
          this.dossier = dossierFromRtdb(snap.val());
          this.emitSecret();
        },
        () => {
          this.watchingDossier = false;
          this.dossier = null;
        },
      );
      this.extraStops.push(() => stop());
    }
    if (mafiaNow && !this.watchingBoard) {
      this.watchingBoard = true;
      const stop = onValue(
        ref(this.db, `mafiaRooms/${this.code}/mafiaBoard`),
        (snap) => {
          const board = snap.val() as MafiaBoard | null;
          this.mafiaBoard = board ? { ...board, members: Array.isArray(board.members) ? board.members : [] } : null;
          this.emitSecret();
        },
        () => {
          // 권한이 사라지면(마피아가 아니게 됨) 옛 동료 목록을 버린다.
          this.watchingBoard = false;
          this.mafiaBoard = null;
          this.emitSecret();
        },
      );
      this.extraStops.push(() => stop());
    }
  }

}

/** 행동 시각에 '어둠 속에서 누름' 표시를 싣는다: 시각×10 + 7. 예전 폰이 보낸 시각(10조보다 작음)은 그대로 읽는다. */
export function packActionAt(now: number, dark: boolean): number {
  return dark ? now * 10 + 7 : now;
}
export function unpackActionAt(stamp: number): { at: number; dark: boolean } {
  if (stamp > 1e13) return { at: Math.floor(stamp / 10), dark: stamp % 10 === 7 };
  return { at: stamp, dark: false };
}
