import { isLevel,levels,preset,type SoloLevel } from '../game/solo-level';
import { makePlan, stories, type Plan, type Choice } from '../game/casebook';
import { HEARD_KEEP } from '../game/line-memory';
import { clearedStory } from '../game/hearing';
import { dealEpisode } from '../game/reconstruction';
import { startCase, investigate, pauseCase, fastEnding } from '../game/investigate';
import { goalById, MISSION_BOTS } from '../game/missions';
import { completedStory, type StoryDeal } from '../game/story-deal';
import { readArchive, recordEnd } from './case-archive';
import { stampPhase } from './phase-stamp';
import { steadyInterval } from './ticker';
import { prepareRematch } from '../game/rematch';
import { addBot, clearBots, runBots } from '../game/bots';
import { applyHumanSay, type SayPick } from '../game/chat';
import {
  applyPlayerAction,
  applySlipPick,
  applyRecommendation,
  applySuspectPick,
  buildDossier,
  buildMafiaBoard,
  buildPrivate,
  chooseSeatIcon,
  createRoom,
  createWitnessRoom,
  joinSeat,
  leaveGame,
  publicSnapshot,
  randomRoomCode,
  releaseSeat,
  renameSeat,
  setConfig,
  setSeatReady,
  skipPhase,
  revealStalled,
  startGame,
  tick,
  hydrateGameState,
  vacantPrivate,
  type ConfigPatch,
} from '../game/engine';
import type { GameState, PlayerAction } from '../game/types';
import { decryptJson, encryptJson, newKeyB64 } from './crypto';
import { NAME_SAVED } from './name-pick';
import { ROOM_ENDED, IDLE_CLOSE_MS, IDLE_CLOSED } from './end-game';
import { LOCAL_CHANNEL, type HostHandle, type LocalMessage, type PlayerHandle, type SecretView } from './types';

const HOST_SESSION = 'mafia-host-v1';
const SOLO_SESSION = 'mafia-solo-v1';
/** 지난 판들에서 들은 AI 대사. 다음 판에서 같은 말을 뒤로 미루는 데 쓴다. */
const HEARD = 'mafia-heard-v1';
function loadHeard():string[] {
  try {
    const stored:unknown=JSON.parse(localStorage.getItem(HEARD)??'[]');
    if(Array.isArray(stored) && stored.every((mark)=>typeof mark==='string')) return stored.slice(-HEARD_KEEP);
  } catch { /* storage may be blocked */ }
  return [];
}
const SOLO_NAME = 'mafia-solo-name-v1';

// Solo traffic stays inside this document, even if another local game is open.
export async function createSoloGame() {
  const key = await newKeyB64();
  const { port1, port2 } = new MessageChannel();
  const host = new LocalHost(port1);
  try {
    const token = host.prepareSolo();
    const player = new LocalPlayer(token, key, port2);
    return { host, player, token };
  } catch (error) {
    host.destroy();
    port2.close();
    throw error;
  }
}

function sessionStore(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}


export class LocalHost implements HostHandle {
  private phaseStamp = { key: '' };
  /** 사람이 마지막으로 무언가 누른 때. AI·자동 진행은 세지 않는다. */
  private lastActivity = Date.now();
  private ticking = false;
  private touch() {
    this.lastActivity = Date.now();
  }

  readonly mode = 'local' as const;
  private state: GameState | null = null;
  private keys = new Map<string, string>();
  private channel: BroadcastChannel | MessagePort;
  private listeners = new Set<(state: GameState | null) => void>();
  private notices = new Set<(message: string) => void>();
  private timer: () => void;
  private movedAt = Date.now();
  private queue: Promise<void> = Promise.resolve();
  private parting: { token: string; key: string; seat: number }[] = [];

  private readonly sessionKey: string;

  constructor(port?: MessagePort) {
    this.sessionKey = port ? SOLO_SESSION : HOST_SESSION;
    this.channel = port ?? new BroadcastChannel(LOCAL_CHANNEL);
    this.channel.onmessage = (event: MessageEvent<LocalMessage>) => {
      void this.onMessage(event.data);
    };
    this.restore();
    this.timer = steadyInterval(() => this.tick(), 250);
  }

  prepareSolo(): string {
    if (this.sessionKey !== SOLO_SESSION) throw new Error('혼자 하기 전용입니다.');
    const current = this.state?.seatTokens?.[0];
    // The player sends a fresh key on join, including after a reload.
    this.keys.clear();
    if (current && this.state) {
      pauseCase(this.state,false,Date.now());
      return current;
    }
    const token = crypto.randomUUID();
    let name='하늘';
    try { name=localStorage.getItem(SOLO_NAME)?.trim()||name; } catch { /* device storage disabled */ }
    const joined = joinSeat(createRoom(randomRoomCode()), 0, token, name);
    if (joined.error) throw new Error(joined.error);
    let roster = setSeatReady(joined.state, 0, true).state;
    for (let i = 0; i < 5; i++) {
      const result = addBot(roster);
      if (result.error) throw new Error(result.error);
      roster = result.state;
    }
    this.state = applyRecommendation(roster).state;
    let saved:unknown;
    try { saved=localStorage.getItem('mafia-solo-level'); } catch { /* Session-only play */ }
    this.setSoloLevel(isLevel(saved)?saved:'normal');
    this.enqueue();
    return token;
  }

  getState(): GameState | null {
    return this.state;
  }

  async createRoom(): Promise<void> {
    this.touch();
    this.keys.clear();
    this.state = createWitnessRoom(randomRoomCode());
    this.enqueue();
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
    const res = applyRecommendation(this.state);
    this.state = res.state;
    if (res.error) this.tell(res.error);
    this.enqueue();
  }

  setSoloLevel(level:SoloLevel) {
    if(this.sessionKey!==SOLO_SESSION || this.state?.public.phase!=='lobby' || !isLevel(level)) return;
    this.state=setConfig(this.state,preset(level)).state;
    this.state.public.config.soloLevel=level;
    try { localStorage.setItem('mafia-solo-level',level); } catch { /* Session-only play */ }
    this.enqueue();
  }

  private readonly storyDeals=new Map<number,StoryDeal>();

  startDiamond() {
    if(this.sessionKey!==SOLO_SESSION || this.state?.public.phase!=='lobby')return;
    let room=this.state;
    if(!room.secret.previousFile){
      try{
        const prev=JSON.parse(localStorage.getItem('mafia-diamond-previous')??'null');
        if(Array.isArray(prev?.thieves)&&prev.thieves.every(Number.isInteger)&&prev.thieves.length<=3&&
          Number.isInteger(prev.scenario)&&prev.cards&&Object.values(prev.cards).every(a=>typeof a==='string')){
          room.secret.previousFile=prev;
        }
      }catch{ /* Session-only play */ }
    }
    const size=levels[room.public.config.soloLevel??'normal'].file+1;
    if(room.public.joined>size)room=clearBots(room);
    while(room.public.joined<size){
      const next=addBot(room);
      if(next.error)return this.tell(next.error);
      room=next.state;
    }
    room=setConfig(room,{caseFile:true}).state;
    const result=startGame(room,Math.random,Date.now());
    if(result.error)return this.tell(result.error);
    this.state=result.state;
    this.touch();
    this.enqueue();
  }

  startMystery(plan:Plan) {
    if(this.sessionKey!==SOLO_SESSION || this.state?.public.phase!=='lobby') return;
    let lobby=this.state;
    const count=plan.mode==='quick'&&goalById(plan.goal)?.role?MISSION_BOTS:levels[plan.level??lobby.public.config.soloLevel??'normal'].bots;
    if(plan.mode!=='custom' && lobby.public.joined!==count+1) {
      lobby=clearBots(lobby);
      for(let i=0;i<count;i++) lobby=addBot(lobby).state;
    }
    let deck:number[]|undefined;
    const key='mafia-episodes-v1';
    if(plan.mode==='quick' && plan.variation==null) {
      let recent:number[]=[];
      try {
        const stored:unknown=JSON.parse(localStorage.getItem(key)??'[]');
        if(Array.isArray(stored) && stored.every(Number.isInteger)) recent=stored;
      } catch { /* storage may be blocked */ }
      const deal=dealEpisode(plan,recent);
      plan=deal.plan;
      deck=deal.history;
    }
    const previous=plan.mode==='story'?
      this.storyDeals.get(plan.chapter) ?? readArchive().storyDeals?.[plan.chapter]:undefined;
    const res=startCase(lobby,plan,Date.now(),crypto.randomUUID(),previous);
    if(res.error) return this.tell(res.error);
    if(deck) try { localStorage.setItem(key,JSON.stringify(deck)); } catch { /* session only */ }
    res.state.secret.heard=loadHeard();
    this.state=res.state;
    // Hold the clock until the role is read and the opening notebook closes.
    pauseCase(this.state,true,Date.now());
    this.enqueue();
  }

  async retryMystery() {
    const m=this.state?.secret.mystery;
    if(!m || this.sessionKey!==SOLO_SESSION || this.state?.public.phase!=='ended') return;
    this.rematch(this.state.seatTokens[0]!);
    const lobby=this.state;
    const plan=m.plan.mode==='story'
      ? {...makePlan('story',m.plan.chapter),level:m.plan.level,goal:m.plan.goal}
      : m.plan;
    if(plan.mode!=='story') lobby.secret.roleHistory=m.openingHistory;
    // Send the lobby snapshot first so the player's previous role and vote UI reset.
    await this.queue;
    if(this.state===lobby) this.startMystery(plan);
  }

  /** 결말에서 바로 다음 판으로. 이야기는 다음 장(못 풀었으면 같은 장), 나머지는 새 사건. */
  async nextMystery() {
    const m=this.state?.secret.mystery;
    if(!m || this.sessionKey!==SOLO_SESSION || this.state?.public.phase!=='ended') return;
    const {mode,chapter}=m.plan, cleared=clearedStory(this.state);
    this.rematch(this.state.seatTokens[0]!);
    const lobby=this.state;
    await this.queue;
    if(this.state!==lobby) return;
    const story=mode==='story' && !(cleared && chapter===stories.length-1);
    this.startMystery(story?makePlan('story',cleared?chapter+1:chapter):makePlan(mode==='custom'?'custom':'quick'));
  }

  study(open:boolean) {
    if(this.sessionKey!==SOLO_SESSION || !this.state) return;
    this.touch();
    pauseCase(this.state,open,Date.now());
    this.enqueue();
  }

  investigate(choice:Choice) {
    if(this.sessionKey!==SOLO_SESSION || !this.state) return false;
    this.touch();
    const next=investigate(this.state,choice,Date.now());
    if(next===this.state) return false;
    this.state=next;
    this.enqueue();
    return true;
  }

  finishMystery() {
    if(this.sessionKey!==SOLO_SESSION || !this.state) return;
    this.state=fastEnding(this.state,Date.now());
    this.enqueue();
  }

  start(): void {
    if (this.sessionKey===SOLO_SESSION) return this.startMystery(makePlan('custom'));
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
    } catch {
      this.tell('이 단계를 넘기지 못했습니다. 다시 눌러 주세요.');
      return;
    }
    this.enqueue();
  }

  // The profile is local to this device. A stage name already used by a bot
  // may be taken by the player, with that bot taking the old player name.
  saveSoloName(raw:string) {
    if(!this.state||this.sessionKey!==SOLO_SESSION||this.state.public.phase!=='lobby') return '시작 전에 이름을 바꿔요.';
    if(!raw.trim()) return '사용할 이름을 입력해 주세요.';
    let lobby=this.state;
    const name=raw.normalize('NFC').trim().replace(/[ 　]+/g,' ');
    const owner=lobby.public.seats.findIndex((r,i)=>i>0&&r.name===name);
    if(owner>0 && lobby.public.seats[owner].joined) {
      lobby=structuredClone(lobby);
      lobby.public.seats[owner].name=lobby.public.seats[0].name;
    }
    const result=renameSeat(lobby,0,name);
    if(result.error) return result.error;
    this.state=result.state;
    this.enqueue();
    try { localStorage.setItem(SOLO_NAME,this.state.public.seats[0].name); }
    catch { this.tell('이름이 이번 게임에만 적용돼요.'); }
    return '';
  }

  rename(seat: number, name: string): void {
    if (!this.state) return;
    if(this.sessionKey===SOLO_SESSION&&seat===0) {
      this.tell(this.saveSoloName(name)||NAME_SAVED);
      return;
    }
    const res = renameSeat(this.state, seat, name);
    if (res.error) {
      this.tell(res.error);
      return;
    }
    this.state = res.state;
    this.tell(NAME_SAVED);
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
    if (!this.state || (this.sessionKey===SOLO_SESSION && seat===0)) return;
    this.state = releaseSeat(this.state, seat);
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
    // Also works with storage blocked, or when replaying a save from an older build.
    const last=completedStory(this.state);
    if(last) this.storyDeals.set(this.state.secret.mystery!.plan.chapter,last);
    this.state = prepareRematch(this.state, hostToken);
    if(this.sessionKey===SOLO_SESSION)this.state.public.config.caseFile=false;
    this.enqueue();
  }

  async endGame(): Promise<void> {
    const code = this.state?.public.roomCode;
    this.state = null;
    this.keys.clear();
    this.parting = [];
    const store = sessionStore();
    try { store?.removeItem(this.sessionKey); } catch { /* still close the session */ }
    if (code) this.channel.postMessage({ kind: 'closed', code } satisfies LocalMessage);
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
    this.timer();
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
    try {
      const raw = store.getItem(this.sessionKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as { state: GameState; keys: [string, string][] };
      this.state = saved.state;
      this.keys = new Map(saved.keys);
      this.enqueue();
    } catch {
      try { store.removeItem(this.sessionKey); } catch { /* no storage access */ }
    }
  }

  private lastHeard:string|undefined;

  private persist() {
    const store = sessionStore();
    if (!this.state || !store) return;
    try {
      store.setItem(this.sessionKey, JSON.stringify({ state: this.state, keys: this.sessionKey === SOLO_SESSION ? [] : [...this.keys] }));
    } catch {
      // Storage can be full or disabled. Still deliver the in-memory snapshot.
    }
  }

  private enqueue() {
    if (!this.ticking) this.touch();
    this.queue = this.queue.then(() => this.flush()).catch(() => undefined);
  }

  private async flush() {
    const state = this.state;
    if (!state) return;
    stampPhase(state, this.phaseStamp, Date.now());
    recordEnd(state);
    if(this.sessionKey===SOLO_SESSION&&state.public.phase==='ended'&&state.secret.file){
      try{localStorage.setItem('mafia-diamond-previous',JSON.stringify(state.secret.file.recent));}catch{ /* Session-only play */ }
    }
    if(this.sessionKey===SOLO_SESSION&&state.secret.heard&&state.secret.heard.at(-1)!==this.lastHeard){
      this.lastHeard=state.secret.heard.at(-1);
      try{localStorage.setItem(HEARD,JSON.stringify(state.secret.heard));}catch{ /* Session-only play */ }
    }
    this.persist();
    for (const cb of this.listeners) cb(state);
    const code = state.public.roomCode;
    const board = buildMafiaBoard(state);
    const dossier = state.public.phase === 'lobby' ? null : buildDossier(state);
    this.channel.postMessage({ kind: 'public', code, state: publicSnapshot(state) } satisfies LocalMessage);
    for (let seat = 0; seat < state.seatTokens.length; seat++) {
      const token = state.seatTokens[seat];
      if (!token) continue;
      const key = this.keys.get(token);
      if (!key) continue;
      const self = buildPrivate(state, seat);
      const payload = await encryptJson(key, {
        self,
        dossier: (self.spectate && !state.secret.mystery) || state.public.phase === 'ended' ? dossier : null,
        mafiaBoard: self.directive ? board : null,
      } satisfies SecretView);
      this.channel.postMessage({ kind: 'private', code, token, payload } satisfies LocalMessage);
    }
    for (const row of this.parting) {
      const payload = await encryptJson(row.key, {
        self: vacantPrivate(row.seat),
        dossier: null,
        mafiaBoard: null,
      } satisfies SecretView);
      this.channel.postMessage({ kind: 'private', code, token: row.token, payload } satisfies LocalMessage);
    }
    this.parting = [];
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
    if (this.state.secret.mystery?.pausedAt != null) return;
    this.ticking = true;
    try {
      hydrateGameState(this.state);
      const now = Date.now();
      const next = runBots(tick(this.state, now, () => Math.random()), now);
      if (next === this.state) {
        if (revealStalled(this.state, now, this.movedAt)) {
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
    } catch {
      this.tell('진행이 멈춘 것 같아 다음 단계로 넘깁니다.');
      try {
        this.state = skipPhase(this.state, Date.now(), () => Math.random());
        this.enqueue();
      } catch {
        this.tell('진행에 실패했습니다. 넘어가기를 눌러 주세요.');
      }
    }
    this.ticking = false;
  }

  private notice(token: string, message: string) {
    if (!this.state) return;
    this.channel.postMessage({
      kind: 'notice',
      code: this.state.public.roomCode,
      token,
      message,
    } satisfies LocalMessage);
  }

  private async onMessage(msg: LocalMessage) {
    if (msg.kind !== 'snapshot') this.touch();
    if (!msg || !this.state || msg.code !== this.state.public.roomCode) return;
    if (msg.kind === 'snapshot') {
      this.enqueue();
      return;
    }
    if (msg.kind === 'join') {
      if (msg.key) this.keys.set(msg.token, msg.key);
      const res = joinSeat(this.state, msg.seat, msg.token, msg.name);
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'name') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0) {
        this.notice(msg.token, '먼저 자리에 앉으세요.');
        return;
      }
      if(this.sessionKey===SOLO_SESSION&&seat===0) {
        this.notice(msg.token,this.saveSoloName(msg.name)||NAME_SAVED);
        return;
      }
      const res = renameSeat(this.state, seat, msg.name);
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.notice(msg.token, NAME_SAVED);
      this.enqueue();
      return;
    }
    if (msg.kind === 'ready') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0) {
        this.notice(msg.token, '먼저 자리에 앉으세요.');
        return;
      }
      const res = setSeatReady(this.state, seat, msg.ready);
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'slip') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0) return;
      const res = applySlipPick(this.state, seat, msg.pick);
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'say') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0) return;
      const res = applyHumanSay(this.state, seat, msg.pick, Date.now());
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'suspect') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0) {
        this.notice(msg.token, '먼저 자리에 앉으세요.');
        return;
      }
      const res = applySuspectPick(this.state, seat, msg.target);
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'leave') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0) return;
      if (this.state.public.phase !== 'lobby') {
        // 게임 중에 나가면 그 사람은 방에서 완전히 빠진다.
        this.keys.delete(msg.token);
        this.state = leaveGame(this.state, seat, Date.now(), Math.random);
        this.enqueue();
        return;
      }
      const key = this.keys.get(msg.token);
      if (key) this.parting.push({ token: msg.token, key, seat });
      this.keys.delete(msg.token);
      this.state = releaseSeat(this.state, seat);
      this.enqueue();
      return;
    }
    if (msg.kind === 'icon') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0) {
        this.notice(msg.token, '먼저 자리에 앉으세요.');
        return;
      }
      const res = chooseSeatIcon(this.state, seat, msg.icon);
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.enqueue();
      return;
    }
    if (msg.kind === 'action') {
      const seat = this.state.seatTokens.findIndex((token) => token === msg.token);
      if (seat < 0 || !msg.action) return;
      const action = { ...msg.action, seat };
      const res = applyPlayerAction(this.state, action, Date.now());
      if (res.error) {
        this.notice(msg.token, res.error);
        return;
      }
      this.state = res.state;
      this.enqueue();
    }
  }
}

export class LocalPlayer implements PlayerHandle {
  readonly mode = 'local' as const;
  code = '';
  token: string;
  private key = '';
  private channel: BroadcastChannel | MessagePort;
  private publicCb = new Set<(state: import('../game/types').PublicState | null) => void>();
  private secretCb = new Set<(view: SecretView) => void>();
  private noticeCb = new Set<(message: string) => void>();
  private waitPublic: (() => void) | null = null;
  private waitPrivate: (() => void) | null = null;
  private waitNotice: ((message: string) => void) | null = null;

  constructor(token: string, key: string, port?: MessagePort) {
    this.token = token;
    this.key = key;
    this.channel = port ?? new BroadcastChannel(LOCAL_CHANNEL);
    this.channel.onmessage = (event: MessageEvent<LocalMessage>) => {
      void this.onMessage(event.data);
    };
  }

  async watch(code: string): Promise<string | null> {
    this.code = code.replace(/\D/g, '').slice(0, 4);
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.waitPublic = null;
        resolve('방장 화면이 응답하지 않아요. 방 번호와 방장 화면을 확인하세요.');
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
        resolve('방장 화면이 응답하지 않아요.');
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
    this.channel.postMessage({ kind: 'action', code: this.code, token: this.token, action } satisfies LocalMessage);
  }

  chooseIcon(icon: number): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'icon', code: this.code, token: this.token, icon } satisfies LocalMessage);
  }

  chooseName(name: string): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'name', code: this.code, token: this.token, name } satisfies LocalMessage);
  }

  setReady(ready: boolean): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'ready', code: this.code, token: this.token, ready } satisfies LocalMessage);
  }

  setSuspect(target: number): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'suspect', code: this.code, token: this.token, target } satisfies LocalMessage);
  }

  say(pick: SayPick): void {
    if (!this.code) return;
    this.channel.postMessage({ kind: 'say', code: this.code, token: this.token, pick } satisfies LocalMessage);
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
    if (!this.code) return;
    this.channel.postMessage({ kind: 'slip', code: this.code, token: this.token, pick: { kind, id, choice, at: Date.now() } } satisfies LocalMessage);
  }

  leave(): Promise<void> {
    if (this.code) this.channel.postMessage({ kind: 'leave', code: this.code, token: this.token } satisfies LocalMessage);
    return Promise.resolve();
  }

  onPublic(cb: (state: import('../game/types').PublicState | null) => void): () => void {
    this.publicCb.add(cb);
    return () => this.publicCb.delete(cb);
  }

  onSecret(cb: (view: SecretView) => void): () => void {
    this.secretCb.add(cb);
    return () => this.secretCb.delete(cb);
  }

  onNotice(cb: (message: string) => void): () => void {
    this.noticeCb.add(cb);
    return () => this.noticeCb.delete(cb);
  }

  destroy(): void {
    this.channel.close();
    this.publicCb.clear();
    this.secretCb.clear();
    this.noticeCb.clear();
  }

  private async onMessage(msg: LocalMessage) {
    if (!msg || msg.code !== this.code) return;
    if (msg.kind === 'closed') {
      for (const cb of this.noticeCb) cb(ROOM_ENDED);
      for (const cb of this.publicCb) cb(null);
      return;
    }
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
        const view = await decryptJson<SecretView>(this.key, msg.payload);
        for (const cb of this.secretCb) cb(view);
        this.waitPrivate?.();
      } catch {
        /* 키가 바뀌기 전의 암호문은 무시한다 */
      }
    }
  }
}
