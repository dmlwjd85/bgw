import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth, type User } from 'firebase/auth';
import { getDatabase, onChildAdded, onValue, ref, remove, runTransaction, set, type Database } from 'firebase/database';
import {
  advanceFiring,
  applyPlayerAction,
  applyTimeout,
  chooseSeatIcon,
  createRoom,
  emptyPrivate,
  ensureSeatIcons,
  extendTurn,
  EXTEND_MS,
  forcePass,
  joinSeat,
  pauseGame,
  publicSnapshot,
  releaseSeat,
  renameSeat,
  resumeGame,
  returnToLobby,
  setMemo,
  startGame,
} from '../game/engine';
import type { GameState, PlayerAction, PrivateState, PublicState, SecretState } from '../game/types';
import { afterAction, beforeAction } from '../game/question-hook';
import type { FirebaseSettings } from './config';
import { noUndef, padList } from './fb-clean';
import type { HostHandle, PlayerHandle } from './types';

const HOST_CODE = 'rr-host-code';

interface SecretDoc extends SecretState {
  seatTokens: (string | null)[];
  seatUids: (string | null)[];
  turnsThisRound: number;
  eventSeq: number;
  privates: GameState['privates'];
}

function unref(timer: ReturnType<typeof setInterval>) {
  (timer as { unref?: () => void }).unref?.();
}

/** Firebase가 버린 빈 자리 비공개 상태를 6칸으로 다시 채웁니다. */
function normalizePrivates(value: unknown) {
  return padList(value, 6, (seat) => emptyPrivate(seat)).map((row, seat) => ({
    ...emptyPrivate(seat),
    ...row,
    seat,
    seen: Array.isArray(row.seen) ? row.seen : [],
    lastResult: row.lastResult ?? null,
    memo: typeof row.memo === 'string' ? row.memo : '',
  }));
}

async function signIn(auth: Auth): Promise<User> {
  const cred = await signInAnonymously(auth);
  return cred.user;
}

export class FirebaseHost implements HostHandle {
  readonly mode = 'firebase' as const;
  private app: FirebaseApp;
  private db: Database;
  private uid = '';
  private state: GameState | null = null;
  private seatUids: (string | null)[] = Array(6).fill(null);
  private listeners = new Set<(state: GameState) => void>();
  private notices = new Set<(message: string) => void>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private firingTimer: ReturnType<typeof setInterval> | null = null;
  private stops: Array<() => void> = [];
  private queue: Promise<void> = Promise.resolve();
  private seenIconAt = new Map<string, number>();
  private seenNameAt = new Map<string, number>();

  constructor(settings: FirebaseSettings) {
    this.app = initializeApp(settings, 'rr-host');
    this.db = getDatabase(this.app);
  }

  async ready(): Promise<void> {
    const user = await signIn(getAuth(this.app));
    this.uid = user.uid;
    const code = localStorage.getItem(HOST_CODE);
    if (code) await this.restoreRoom(code);
    this.timer = setInterval(() => this.tick(), 250);
    unref(this.timer);
  }

  getState(): GameState | null {
    return this.state;
  }

  async createRoom(): Promise<void> {
    for (let i = 0; i < 20; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const claimed = await this.claim(code);
      if (!claimed) continue;
      this.state = createRoom(code);
      this.seatUids = Array(6).fill(null);
      localStorage.setItem(HOST_CODE, code);
      this.listen(code);
      this.enqueue();
      return;
    }
    this.tell('방 코드를 만들지 못했습니다. 다시 눌러 주세요.');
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

  pause(): void {
    this.patch((state, now) => pauseGame(state, now));
  }
  resume(): void {
    this.patch((state, now) => resumeGame(state, now));
  }
  extend(): void {
    this.patch((state) => extendTurn(state, EXTEND_MS));
  }
  forcePass(): void {
    this.patch((state, now) => forcePass(state, now));
  }
  rename(seat: number, name: string): void {
    if (!this.state) return;
    const res = renameSeat(this.state, seat, name);
    if (res.error) {
      this.tell(res.error);
      return;
    }
    this.state = res.state;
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
    if (uid) void remove(ref(this.db, `rooms/${this.state.public.roomCode}/private/${uid}`));
    this.enqueue();
  }
  rematch(): void {
    this.patch((state) => returnToLobby(state));
  }

  onState(cb: (state: GameState) => void): () => void {
    this.listeners.add(cb);
    if (this.state) cb(this.state);
    return () => this.listeners.delete(cb);
  }
  onNotice(cb: (message: string) => void): () => void {
    this.notices.add(cb);
    return () => this.notices.delete(cb);
  }
  destroy(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.firingTimer) clearInterval(this.firingTimer);
    for (const stop of this.stops) stop();
    this.listeners.clear();
    this.notices.clear();
  }

  private patch(fn: (state: GameState, now: number) => GameState) {
    if (!this.state) return;
    this.state = fn(this.state, Date.now());
    this.enqueue();
  }

  private tell(message: string) {
    for (const cb of this.notices) cb(message);
  }

  private async claim(code: string): Promise<boolean> {
    const result = await runTransaction(ref(this.db, `rooms/${code}/hostUid`), (cur) => {
      if (cur === null || cur === this.uid) return this.uid;
      return;
    });
    return result.committed && result.snapshot.val() === this.uid;
  }

  private async restoreRoom(code: string) {
    const hostUid = await new Promise<string | null>((resolve) => {
      const stop = onValue(
        ref(this.db, `rooms/${code}/hostUid`),
        (snap) => {
          stop();
          resolve((snap.val() as string | null) ?? null);
        },
        () => resolve(null),
        { onlyOnce: true },
      );
    });
    if (hostUid !== this.uid) return;
    const [pub, secret] = await Promise.all([this.once<PublicState>(`rooms/${code}/public`), this.once<SecretDoc>(`rooms/${code}/secret`)]);
    if (!pub || !secret) return;
    this.seatUids = padList(secret.seatUids, 6, null);
    this.state = ensureSeatIcons({
      public: pub,
      secret: {
        chambers: secret.chambers,
        credits: secret.credits,
        tamperPool: secret.tamperPool,
        contributions: secret.contributions ?? [],
        log: secret.log ?? [],
      },
      privates: normalizePrivates(secret.privates),
      seatTokens: padList(secret.seatTokens, 6, null),
      turnsThisRound: secret.turnsThisRound ?? 0,
      eventSeq: secret.eventSeq ?? 0,
    });
    this.listen(code);
    this.enqueue();
  }

  private once<T>(path: string): Promise<T | null> {
    return new Promise((resolve) => {
      const stop = onValue(
        ref(this.db, path),
        (snap) => {
          stop();
          resolve((snap.val() as T | null) ?? null);
        },
        () => resolve(null),
        { onlyOnce: true },
      );
    });
  }

  private listen(code: string) {
    for (const stop of this.stops) stop();
    this.stops = [];
    const joins = onChildAdded(ref(this.db, `rooms/${code}/joinRequests`), (snap) => {
      void this.takeJoin(code, snap.key ?? '', snap.val());
    });
    const actions = onChildAdded(ref(this.db, `rooms/${code}/actions`), (snap) => {
      void this.takeAction(code, snap.key ?? '', snap.val());
    });
    const memos = onValue(ref(this.db, `rooms/${code}/memos`), (snap) => {
      const all = snap.val() as Record<string, string> | null;
      if (!all || !this.state || this.state.public.roomCode !== code) return;
      let changed = false;
      for (const [uid, memo] of Object.entries(all)) {
        const seat = this.seatUids.indexOf(uid);
        if (seat < 0 || this.state.privates[seat].memo === memo) continue;
        this.state = setMemo(this.state, seat, memo);
        changed = true;
      }
      if (changed) this.enqueue();
    });
    const icons = onValue(ref(this.db, `rooms/${code}/iconPicks`), (snap) => {
      const all = snap.val() as Record<string, { icon?: number; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) {
        this.queueIcon(code, uid, Number(raw?.icon), Number(raw?.at));
      }
    });
    const names = onValue(ref(this.db, `rooms/${code}/namePicks`), (snap) => {
      const all = snap.val() as Record<string, { name?: string; at?: number }> | null;
      if (!all) return;
      for (const [uid, raw] of Object.entries(all)) {
        this.queueName(code, uid, String(raw?.name ?? ''), Number(raw?.at));
      }
    });
    this.stops.push(() => joins(), () => actions(), () => memos(), () => icons(), () => names());
  }

  private queueName(code: string, uid: string, name: string, at: number) {
    if (!uid || !Number.isFinite(at)) return;
    this.queue = this.queue.then(async () => {
      if (!this.state || this.state.public.roomCode !== code) return;
      if (this.seenNameAt.get(uid) === at) return;
      this.seenNameAt.set(uid, at);
      const seat = this.seatUids.indexOf(uid);
      if (seat < 0) {
        await set(ref(this.db, `rooms/${code}/notices/${uid}`), '먼저 자리에 앉으세요.');
        return;
      }
      const res = renameSeat(this.state, seat, name);
      if (res.error) {
        await set(ref(this.db, `rooms/${code}/notices/${uid}`), res.error);
        return;
      }
      this.state = res.state;
      await this.flush();
    }).catch((err: unknown) => {
      this.tell(err instanceof Error ? err.message : '이름을 저장하지 못했습니다.');
    });
  }

  private queueIcon(code: string, uid: string, icon: number, at: number) {
    if (!uid || !Number.isFinite(at)) return;
    this.queue = this.queue.then(async () => {
      if (!this.state || this.state.public.roomCode !== code) return;
      if (this.seenIconAt.get(uid) === at) return;
      this.seenIconAt.set(uid, at);
      const seat = this.seatUids.indexOf(uid);
      if (seat < 0) {
        await set(ref(this.db, `rooms/${code}/notices/${uid}`), '먼저 자리에 앉으세요.');
        return;
      }
      const res = chooseSeatIcon(this.state, seat, icon);
      if (res.error) {
        await set(ref(this.db, `rooms/${code}/notices/${uid}`), res.error);
        return;
      }
      this.state = res.state;
      await this.flush();
    }).catch((err: unknown) => {
      this.tell(err instanceof Error ? err.message : '아이콘을 저장하지 못했습니다.');
    });
  }

  private async takeJoin(code: string, uid: string, raw: { seat?: number; token?: string; name?: string } | null) {
    if (!this.state || !raw?.token || this.state.public.roomCode !== code) return;
    const res = joinSeat(this.state, Number(raw.seat), raw.token, raw.name ?? '');
    await remove(ref(this.db, `rooms/${code}/joinRequests/${uid}`));
    if (res.error) {
      await set(ref(this.db, `rooms/${code}/notices/${uid}`), res.error);
      return;
    }
    this.seatUids[res.seat] = uid;
    this.state = res.state;
    this.enqueue();
  }

  private async takeAction(code: string, uid: string, raw: PlayerAction | null) {
    await remove(ref(this.db, `rooms/${code}/actions/${uid}`));
    if (!this.state || !raw || this.state.public.roomCode !== code) return;
    const seat = this.seatUids.indexOf(uid);
    if (seat < 0) return;
    const action = { ...raw, seat };
    const gate = await beforeAction({
      seat,
      actionType: action.type,
      roomCode: code,
      questionSetEnabled: false,
    });
    if (!gate.proceed || !this.state) return;
    const res = applyPlayerAction(this.state, action, Date.now());
    if (res.error) {
      await set(ref(this.db, `rooms/${code}/notices/${uid}`), res.error);
      return;
    }
    this.state = res.state;
    await afterAction({ seat, actionType: action.type, roomCode: code, questionSetEnabled: false });
    this.enqueue();
  }

  private enqueue() {
    this.queue = this.queue.then(() => this.flush()).catch((err: unknown) => {
      this.tell(err instanceof Error ? err.message : '저장에 실패했습니다.');
    });
  }

  private async flush() {
    const state = this.state;
    if (!state) return;
    for (const cb of this.listeners) cb(state);
    this.syncFiring(state);
    const code = state.public.roomCode;
    const secret: SecretDoc = {
      ...state.secret,
      seatTokens: padList(state.seatTokens, 6, null),
      seatUids: padList(this.seatUids, 6, null),
      turnsThisRound: state.turnsThisRound,
      eventSeq: state.eventSeq,
      privates: normalizePrivates(state.privates),
    };
    await set(ref(this.db, `rooms/${code}/public`), noUndef(publicSnapshot(state)));
    await set(ref(this.db, `rooms/${code}/config`), noUndef(state.public.config));
    await set(ref(this.db, `rooms/${code}/secret`), noUndef(secret));
    for (let seat = 0; seat < 6; seat++) {
      const uid = this.seatUids[seat];
      if (!uid) continue;
      await set(ref(this.db, `rooms/${code}/private/${uid}`), noUndef(secret.privates[seat]));
    }
  }

  private syncFiring(state: GameState) {
    if (state.public.phase === 'firing' && !this.firingTimer) {
      this.firingTimer = setInterval(() => {
        if (!this.state || this.state.public.phase !== 'firing') {
          this.stopFiring();
          return;
        }
        this.state = advanceFiring(this.state);
        this.enqueue();
        if (this.state.public.phase !== 'firing') this.stopFiring();
      }, 1600);
      unref(this.firingTimer);
    }
    if (state.public.phase !== 'firing') this.stopFiring();
  }

  private stopFiring() {
    if (!this.firingTimer) return;
    clearInterval(this.firingTimer);
    this.firingTimer = null;
  }

  private tick() {
    if (!this.state || this.state.public.phase !== 'playing' || this.state.public.turnEndsAt == null) return;
    if (Date.now() < this.state.public.turnEndsAt) return;
    this.state = applyTimeout(this.state, Date.now());
    this.enqueue();
  }
}

export class FirebasePlayer implements PlayerHandle {
  readonly mode = 'firebase' as const;
  private app: FirebaseApp;
  private db: Database;
  private uid = '';
  private code = '';
  private stops: Array<() => void> = [];
  private publicCb = new Set<(state: PublicState) => void>();
  private privateCb = new Set<(state: PrivateState) => void>();
  private noticeCb = new Set<(message: string) => void>();
  private latestPublic: PublicState | null = null;

  constructor(
    settings: FirebaseSettings,
    private token: string,
  ) {
    this.app = initializeApp(settings, 'rr-player');
    this.db = getDatabase(this.app);
  }

  async ready(): Promise<void> {
    const user = await signIn(getAuth(this.app));
    this.uid = user.uid;
  }

  watch(code: string): Promise<string | null> {
    this.code = code.replace(/\D/g, '').slice(0, 4);
    this.reset();
    return new Promise((resolve) => {
      let settled = false;
      const finish = (message: string | null) => {
        if (settled) return;
        settled = true;
        resolve(message);
      };
      const timer = setTimeout(() => finish('없는 방 코드이거나 선생님 화면이 아직 없습니다.'), 4000);
      const stop = onValue(
        ref(this.db, `rooms/${this.code}/public`),
        (snap) => {
          const value = snap.val() as PublicState | null;
          if (!value) return;
          this.latestPublic = value;
          for (const cb of this.publicCb) cb(value);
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
    await set(ref(this.db, `rooms/${this.code}/joinRequests/${this.uid}`), {
      seat,
      token: this.token,
      name,
    });
    return new Promise((resolve) => {
      let settled = false;
      const finish = (message: string | null) => {
        if (settled) return;
        settled = true;
        resolve(message);
      };
      const timer = setTimeout(() => finish('자리 입장 응답이 없습니다.'), 5000);
      const stopPrivate = onValue(ref(this.db, `rooms/${this.code}/private/${this.uid}`), (snap) => {
        const value = snap.val() as PrivateState | null;
        if (!value) return;
        for (const cb of this.privateCb) cb(value);
        clearTimeout(timer);
        finish(null);
      });
      const stopNotice = onValue(ref(this.db, `rooms/${this.code}/notices/${this.uid}`), (snap) => {
        const message = snap.val() as string | null;
        if (!message) return;
        for (const cb of this.noticeCb) cb(message);
        void remove(ref(this.db, `rooms/${this.code}/notices/${this.uid}`));
        clearTimeout(timer);
        finish(message);
      });
      this.stops.push(() => stopPrivate(), () => stopNotice(), () => clearTimeout(timer));
    });
  }

  submit(action: PlayerAction): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `rooms/${this.code}/actions/${this.uid}`), action);
  }

  setMemo(memo: string): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `rooms/${this.code}/memos/${this.uid}`), memo.slice(0, 500));
  }

  chooseIcon(icon: number): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `rooms/${this.code}/iconPicks/${this.uid}`), { icon, at: Date.now() }).catch(() => {
      for (const cb of this.noticeCb) cb('아이콘을 저장하지 못했습니다. 데이터베이스 규칙을 확인하세요.');
    });
  }

  chooseName(name: string): void {
    if (!this.code || !this.uid) return;
    void set(ref(this.db, `rooms/${this.code}/namePicks/${this.uid}`), { name, at: Date.now() }).catch(() => {
      for (const cb of this.noticeCb) cb('이름을 저장하지 못했습니다. 데이터베이스 규칙을 확인하세요.');
    });
  }

  onPublic(cb: (state: PublicState) => void): () => void {
    this.publicCb.add(cb);
    if (this.latestPublic) cb(this.latestPublic);
    return () => this.publicCb.delete(cb);
  }
  onPrivate(cb: (state: PrivateState) => void): () => void {
    this.privateCb.add(cb);
    return () => this.privateCb.delete(cb);
  }
  onNotice(cb: (message: string) => void): () => void {
    this.noticeCb.add(cb);
    return () => this.noticeCb.delete(cb);
  }
  destroy(): void {
    this.reset();
    this.publicCb.clear();
    this.privateCb.clear();
    this.noticeCb.clear();
  }

  private reset() {
    for (const stop of this.stops) stop();
    this.stops = [];
  }
}
