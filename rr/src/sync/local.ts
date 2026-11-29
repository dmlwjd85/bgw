import {
  applyPlayerAction,
  applyTimeout,
  advanceFiring,
  chooseSeatIcon,
  createRoom,
  ensureSeatIcons,
  extendTurn,
  EXTEND_MS,
  forcePass,
  joinSeat,
  pauseGame,
  privateSnapshot,
  publicSnapshot,
  randomRoomCode,
  releaseSeat,
  renameSeat,
  resumeGame,
  returnToLobby,
  setMemo,
  startGame,
} from '../game/engine';
import type { GameState, PlayerAction, PrivateState, PublicState } from '../game/types';
import { afterAction, beforeAction } from '../game/question-hook';
import { decryptJson, encryptJson } from './crypto';
import { LOCAL_CHANNEL, type HostHandle, type LocalMessage, type PlayerHandle } from './types';

const HOST_SESSION = 'rr-host-v1';

function sessionStore(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

function unref(timer: ReturnType<typeof setInterval>) {
  (timer as { unref?: () => void }).unref?.();
}

export class LocalHost implements HostHandle {
  readonly mode = 'local' as const;
  private state: GameState | null = null;
  private keys = new Map<string, string>();
  private channel: BroadcastChannel;
  private listeners = new Set<(state: GameState) => void>();
  private notices = new Set<(message: string) => void>();
  private timer: ReturnType<typeof setInterval>;
  private firingTimer: ReturnType<typeof setInterval> | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor() {
    this.channel = new BroadcastChannel(LOCAL_CHANNEL);
    this.channel.onmessage = (ev) => {
      void this.onMessage(ev.data as LocalMessage);
    };
    this.restore();
    this.timer = setInterval(() => this.tick(), 250);
    unref(this.timer);
  }

  getState(): GameState | null {
    return this.state;
  }

  async createRoom(): Promise<void> {
    this.keys.clear();
    this.state = createRoom(randomRoomCode());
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

  pause(): void {
    if (!this.state) return;
    this.state = pauseGame(this.state, Date.now());
    this.enqueue();
  }

  resume(): void {
    if (!this.state) return;
    this.state = resumeGame(this.state, Date.now());
    this.enqueue();
  }

  extend(): void {
    if (!this.state) return;
    this.state = extendTurn(this.state, EXTEND_MS);
    this.enqueue();
  }

  forcePass(): void {
    if (!this.state) return;
    this.state = forcePass(this.state, Date.now());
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
    this.state = releaseSeat(this.state, seat);
    this.enqueue();
  }

  rematch(): void {
    if (!this.state) return;
    this.state = returnToLobby(this.state);
    this.enqueue();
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
    clearInterval(this.timer);
    if (this.firingTimer) clearInterval(this.firingTimer);
    this.channel.close();
    this.listeners.clear();
    this.notices.clear();
  }

  private tell(message: string) {
    for (const cb of this.notices) cb(message);
  }

  private restore() {
    const store = sessionStore();
    if (!store) return;
    const raw = store.getItem(HOST_SESSION);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as { state: GameState; keys: [string, string][] };
      this.state = ensureSeatIcons(saved.state);
      this.keys = new Map(saved.keys);
      this.enqueue();
    } catch {
      store.removeItem(HOST_SESSION);
    }
  }

  private persist() {
    const store = sessionStore();
    if (!store || !this.state) return;
    store.setItem(HOST_SESSION, JSON.stringify({ state: this.state, keys: [...this.keys] }));
  }

  private enqueue() {
    this.queue = this.queue.then(() => this.flush()).catch(() => undefined);
  }

  private async flush() {
    const state = this.state;
    if (!state) return;
    this.persist();
    for (const cb of this.listeners) cb(state);
    this.syncFiring(state);
    const code = state.public.roomCode;
    this.channel.postMessage({ kind: 'public', code, state: publicSnapshot(state) } satisfies LocalMessage);
    for (let seat = 0; seat < 6; seat++) {
      const token = state.seatTokens[seat];
      if (!token) continue;
      const key = this.keys.get(token);
      if (!key) continue;
      const payload = await encryptJson(key, privateSnapshot(state, seat));
      this.channel.postMessage({ kind: 'private', code, token, payload } satisfies LocalMessage);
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

  private async onMessage(msg: LocalMessage) {
    if (!msg || !this.state || msg.code !== this.state.public.roomCode) return;
    if (msg.kind === 'snapshot') {
      this.enqueue();
      return;
    }
    if (msg.kind === 'join') {
      if (msg.key) this.keys.set(msg.token, msg.key);
      const res = joinSeat(this.state, msg.seat, msg.token, msg.name);
      if (res.error) {
        this.channel.postMessage({
          kind: 'notice',
          code: this.state.public.roomCode,
          token: msg.token,
          message: res.error,
        } satisfies LocalMessage);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'memo') {
      const seat = this.state.seatTokens.findIndex((t) => t === msg.token);
      if (seat < 0) return;
      this.state = setMemo(this.state, seat, msg.memo);
      this.enqueue();
      return;
    }
    if (msg.kind === 'name') {
      const seat = this.state.seatTokens.findIndex((t) => t === msg.token);
      if (seat < 0) {
        this.channel.postMessage({
          kind: 'notice',
          code: this.state.public.roomCode,
          token: msg.token,
          message: '먼저 자리에 앉으세요.',
        } satisfies LocalMessage);
        return;
      }
      const res = renameSeat(this.state, seat, msg.name);
      if (res.error) {
        this.channel.postMessage({
          kind: 'notice',
          code: this.state.public.roomCode,
          token: msg.token,
          message: res.error,
        } satisfies LocalMessage);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'icon') {
      const seat = this.state.seatTokens.findIndex((t) => t === msg.token);
      if (seat < 0) {
        this.channel.postMessage({
          kind: 'notice',
          code: this.state.public.roomCode,
          token: msg.token,
          message: '먼저 자리에 앉으세요.',
        } satisfies LocalMessage);
        return;
      }
      const res = chooseSeatIcon(this.state, seat, msg.icon);
      if (res.error) {
        this.channel.postMessage({
          kind: 'notice',
          code: this.state.public.roomCode,
          token: msg.token,
          message: res.error,
        } satisfies LocalMessage);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'action') {
      const seat = this.state.seatTokens.findIndex((t) => t === msg.token);
      if (seat < 0 || !msg.action) return;
      const action = { ...msg.action, seat };
      const gate = await beforeAction({
        seat,
        actionType: action.type,
        roomCode: this.state.public.roomCode,
        questionSetEnabled: false,
      });
      if (!gate.proceed || !this.state) return;
      const res = applyPlayerAction(this.state, action, Date.now());
      if (res.error) {
        this.channel.postMessage({
          kind: 'notice',
          code: this.state.public.roomCode,
          token: msg.token,
          message: res.error,
        } satisfies LocalMessage);
        return;
      }
      this.state = res.state;
      await afterAction({
        seat,
        actionType: action.type,
        roomCode: this.state.public.roomCode,
        questionSetEnabled: false,
      });
      this.enqueue();
    }
  }
}

export class LocalPlayer implements PlayerHandle {
  readonly mode = 'local' as const;
  code = '';
  token: string;
  private key = '';
  private channel: BroadcastChannel;
  private publicCb = new Set<(state: PublicState) => void>();
  private privateCb = new Set<(state: PrivateState) => void>();
  private noticeCb = new Set<(message: string) => void>();
  private waitPublic: (() => void) | null = null;
  private waitPrivate: (() => void) | null = null;
  private waitNotice: ((message: string) => void) | null = null;

  constructor(token: string, key: string) {
    this.token = token;
    this.key = key;
    this.channel = new BroadcastChannel(LOCAL_CHANNEL);
    this.channel.onmessage = (ev) => {
      void this.onMessage(ev.data as LocalMessage);
    };
  }

  setKey(key: string) {
    this.key = key;
  }

  async watch(code: string): Promise<string | null> {
    this.code = code.replace(/\D/g, '').slice(0, 4);
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.waitPublic = null;
        resolve('교실 화면이 응답하지 않습니다. 방 코드와 선생님 화면을 확인하세요.');
      }, 4000);
      this.waitPublic = () => {
        clearTimeout(timer);
        this.waitPublic = null;
        resolve(null);
      };
      this.channel.postMessage({ kind: 'snapshot', code: this.code } satisfies LocalMessage);
    });
  }

  async join(seat: number, name: string): Promise<string | null> {
    if (!this.code || !this.key) return '방 코드가 없습니다.';
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.waitPrivate = null;
        this.waitNotice = null;
        resolve('교실 화면이 응답하지 않습니다.');
      }, 4000);
      const done = (message: string | null) => {
        clearTimeout(timer);
        this.waitPrivate = null;
        this.waitNotice = null;
        resolve(message);
      };
      this.waitNotice = (message) => done(message);
      this.waitPrivate = () => done(null);
      this.channel.postMessage({
        kind: 'join',
        code: this.code,
        seat,
        token: this.token,
        key: this.key,
        name,
      } satisfies LocalMessage);
    });
  }

  submit(action: PlayerAction): void {
    if (!this.code) return;
    this.channel.postMessage({
      kind: 'action',
      code: this.code,
      token: this.token,
      action,
    } satisfies LocalMessage);
  }

  setMemo(memo: string): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'memo', code: this.code, token: this.token, memo } satisfies LocalMessage);
  }

  chooseIcon(icon: number): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'icon', code: this.code, token: this.token, icon } satisfies LocalMessage);
  }

  chooseName(name: string): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'name', code: this.code, token: this.token, name } satisfies LocalMessage);
  }

  onPublic(cb: (state: PublicState) => void): () => void {
    this.publicCb.add(cb);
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
    this.channel.close();
    this.publicCb.clear();
    this.privateCb.clear();
    this.noticeCb.clear();
  }

  private async onMessage(msg: LocalMessage) {
    if (!msg || msg.code !== this.code) return;
    if (msg.kind === 'public') {
      for (const cb of this.publicCb) cb(msg.state);
      this.waitPublic?.();
      return;
    }
    if (msg.kind === 'notice' && msg.token === this.token) {
      for (const cb of this.noticeCb) cb(msg.message);
      this.waitNotice?.(msg.message);
      return;
    }
    if (msg.kind === 'private' && msg.token === this.token && this.key) {
      try {
        const state = await decryptJson<PrivateState>(this.key, msg.payload);
        for (const cb of this.privateCb) cb(state);
        this.waitPrivate?.();
      } catch {
        /* 키가 바뀌기 전의 암호문은 무시한다 */
      }
    }
  }
}
