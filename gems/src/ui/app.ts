import morphdom from 'morphdom';
import QRCode from 'qrcode';
import { APP_BUILD, shareRoot } from '../../../shared/app-shell.js';
import { showRewarded } from '../../../shared/ads/rewarded.js';
import { afterSoloResult, beforeSoloStart, initBreakAds } from '../../../shared/ads/breaks.js';
import { act, cleanGoal, goalsFor, isDhs, isEndless, MAX_PLAYERS, MIN_PLAYERS, overflow } from '../game/engine';
import { SHARE_GOODS, cartLoad, provinceOf, rankOf, rumor, RUMOR_VOICE } from '../game/daehaengsu';
import { courtTitle, eunNeun, setWorld, W, WORLDS, type WorldId } from '../game/world';
import { editions, pickedEdition, pickEdition } from '../dlc';
import { addRecord } from '../records';
import { isDhsApp, VARIANT } from '../variant';
import type { Move, BotLevel, Color, GameState, Gem, StageId, Tier } from '../game/types';
import { getNet } from '../sync/net';
import { GuestRoom, HostRoom, isGemsCode, NAME_MAX, guestKey, saveHost, savedHostCode, type Room, type RoomMode } from '../sync/room';
import { setTurnHold, SoloTable, type Table } from '../sync/table';
import { paintTheme, THEME } from '../theme';
import { card } from '../game/cards';
import { LEVEL_LABEL } from '../game/bots';
import { canSay, MARKET_ABROAD_MINE, MARKET_ABROAD_OTHER, MARKET_MINE, MARKET_OTHER, playBgm, preloadSounds, setVoicePack, setSoundOn, setVoiceOn, setVolume, sfx, soundOn, unlockAudio, voice, voiceOn, volume, watchPageVisibility, type VolKind, type Voice } from '../audio';
import { emptyUi, gameHtml, helpHtml, type Ui, type Unfold } from './view';
import { courtFull, dhsHelp, rankArt, recordsHtml } from './dhsView';
import { markNewsSeen, NEWS, newsButton, newsSheet, newsUnread } from './news';
import { heroArt, journeyHtml, rivalArt, stageArt } from './journeyView';
import { climax, closeScene, endFilm, ledgerHtml, masteryCount, masteryTitle, nextBeat, openScenes, rematchScene, replay } from './filmView';
import { showBeat, hideBeat } from './beat';
import { easedLevel, easedNeed, nextStage, readJourney, recordStage, startGift, totalStars, unlocked, worldOpen, type StageResult } from '../journeyStore';
import { snowRound, stageOf, stagesOf } from '../game/journey';
import { MASTER } from '../game/paths';
import { clearSolo, readSolo, saveSolo, type SoloSave } from '../soloSave';
import { setSpeed, speed, SPEED_LABEL, type Speed } from '../speed';
import { closeTip, openTip, tipHtml } from './tips';
import { whyFromError, whyNotBuy, whyNotDiscard, whyNotNow, whyNotPick, whyNotReserve, whyNotTake, type Why } from './why';
import { clearScenes, courtScene, nobleScene, scenePlaying, storyScene } from './cutscene';
import { Coach, TUTORIAL_BOT_DELAY, TUTORIAL_DONE_KEY as GS_DONE_KEY, TUTORIAL_SEED as GS_SEED } from './tutorial';
import { DhsCoach, DHS_TUTORIAL_DONE_KEY, DHS_TUTORIAL_SEED } from './dhsTutorial';

/** 판 길이 줄 이름 (대행수는 '끝까지'가 있어서 '판 길이') */
const goalTitle = () => (isDhsApp() ? '판 길이' : '목표 명성');

/** 거상·대행수 튜토리얼 열쇠 (판마다 따로) */
const tutorialKey = () => (isDhsApp() ? DHS_TUTORIAL_DONE_KEY : GS_DONE_KEY);
const tutorialSeed = () => (isDhsApp() ? DHS_TUTORIAL_SEED : GS_SEED);

const NAME_KEY = 'gems-name';
const BOTS_KEY = 'gems-bots';
const LEVEL_KEY = 'gems-level';
const GOAL_KEY = 'gems-goal';
const GOAL_HINT: Record<number, string> = { 15: '기본 · 느긋한 한 판', 16: '조금 더 길게', 21: '큰 판 · 긴 장기전', 0: '추천 없이 50바퀴까지 · 가장 긴 판' };
/** 목표 이름: 끝까지(0)는 점수 대신 */
const goalLabel = (g: number) => (g === 0 ? '끝까지' : `${g}점`);

function savedLevel(): BotLevel {
  const n = Number(load(LEVEL_KEY, '2'));
  return (n === 1 || n === 3 || n === 4 ? n : 2) as BotLevel;
}

function savedGoal(): number {
  return cleanGoal(load(GOAL_KEY, '15'), VARIANT);
}

function goalSegs(current: number): string {
  return goalsFor(VARIANT).map((g) => `<button class="seg${g === current ? ' on' : ''}" aria-pressed="${g === current}" data-goal="${g}">${goalLabel(g)}</button>`).join('');
}

function levelSegs(): string {
  const lv = savedLevel();
  return ([1, 2, 3, 4] as BotLevel[])
    .map((n) => `<button class="seg${n === lv ? ' on' : ''}" aria-pressed="${n === lv}" data-level="${n}">${LEVEL_LABEL[n]}</button>`)
    .join('');
}
/** 컴퓨터 빠르기 고르기 (첫 화면 설정과 판 안의 설정 창에서 같이 쓴다) */
function speedField(): string {
  if (!isDhsApp()) return '';
  const now = speed();
  const segs = (Object.keys(SPEED_LABEL) as Speed[]).map((k) => `<button class="seg${k === now ? ' on' : ''}" aria-pressed="${k === now}" data-speed="${k}">${SPEED_LABEL[k]}</button>`).join('');
  return `<div class="field"><span>컴퓨터 빠르기 · ${now === 'fast' ? '바로 두고, 남의 줄대기는 짧게' : '천천히 두고, 줄대기 장면도 다 보여 줘요'}</span><div class="segs speeds">${segs}</div></div>`;
}
const BOT_NAMES = ['토리', '모모', '루루'];

function load(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 사생활 보호 모드 */
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

function joinUrl(code: string): string {
  // 스토어 앱 안의 주소(localhost)는 다른 기기에서 열 수 없어, 앱에서는 공개 사이트의 같은 게임 주소로 초대한다.
  const url = new URL(APP_BUILD ? shareRoot(location.pathname, location.origin) : location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('join', code);
  if (new URLSearchParams(location.search).get('local') === '1') url.searchParams.set('local', '1');
  return url.toString();
}

type Screen = 'home' | 'join' | 'busy' | 'journey';

export function boot(root: HTMLElement) {
  // 귀인·측근 장면이 나오는 동안은 AI가 다음 수를 두지 않는다
  setTurnHold(scenePlaying);
  // 차례 시계: 숫자만 1초마다 고친다 (판 전체를 다시 그리지 않게). 내 차례 마지막 5초는 째깍 소리
  let lastTick = -1;
  setInterval(() => {
    root.querySelectorAll<HTMLElement>('.clock[data-deadline]').forEach((el) => {
      const left = Math.max(0, Math.ceil((Number(el.dataset.deadline) - Date.now()) / 1000));
      const text = `${left}초`;
      if (el.textContent !== text) el.textContent = text;
      el.classList.toggle('low', left <= 10);
      if (el.classList.contains('mine') && left <= 5 && left > 0 && left !== lastTick) {
        lastTick = left;
        void sfx('pick', 0.5);
      }
    });
  }, 250);
  let table: Table | null = null;
  let room: Room | null = null;
  let screen: Screen = 'home';
  let busyText = '';
  let homeHelp = false;
  /** 업데이트 안내: 전에 해 본 사람에게만 한 번 저절로 연다 (처음 온 사람에겐 모두 새것이라) */
  let homeNews = isDhsApp() && newsUnread() && !!(load(NAME_KEY, '') || load(tutorialKey(), '') || load('dhs-journey', ''));
  let ui: Ui = emptyUi();
  let prevMarket: string[] = [];
  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let audioReady = false;
  let qr = { code: '', src: '' };
  let coach: Coach | DhsCoach | null = null;
  let lastCoachKey = '';
  /** 여정 두루마리에서 펼쳐 본 도 */
  let openStage: StageId | null = null;
  let openLedger = false;
  /** 방금 끝난 여정 판의 별 (같은 판을 다시 그려도 그대로) */
  let stageResult: { seed: number; r: StageResult } | null = null;
  const params = new URLSearchParams(location.search);
  let draftName = load(NAME_KEY, '');
  let showOptions = false;
  let joinCode = params.get('join') ?? '';
  if (joinCode && navigator.onLine) screen = 'join';
  // A late room lookup must never replace a local game the player has started.
  let resumeAllowed = true;
  function connectionChanged() {
    if (!navigator.onLine) resumeAllowed = false;
    if (!table && !room && screen !== 'busy') render();
  }
  window.addEventListener('offline', connectionChanged);
  window.addEventListener('online', connectionChanged);

  /** 지금 그릴 편의 이름·색·소리로 갈아입는다 (판이 있으면 그 판의 편, 없으면 첫 화면에서 고른 편) */
  let dressed = '';
  function dress(id: WorldId = 'joseon') {
    if (!isDhsApp()) return;
    setWorld(id);
    if (dressed === id) return;
    dressed = id;
    paintTheme();
    setVoicePack(id);
    document.title = THEME.title;
    document.documentElement.style.setProperty('--hero', `url('${heroArt()}')`);
  }

  const paint = (html: string) => {
    const next = document.createElement('div');
    next.innerHTML = html;
    morphdom(root, next, { childrenOnly: true });
  };

  // ---------- 화면 ----------
  /** 보드게임월드 첫 화면(게임 목록) 주소: /bgw/gems/ → /bgw/ */
  const HUB_URL = import.meta.env.BASE_URL.replace(/gems\/?$/, '');
  let volOpen = false;
  /** 휴대폰에서 접어 둔 줄(측근·육의전)을 손으로 펼쳤나 */
  let unfold: Unfold = { courts: false, tops: false };

  function volRow(kind: VolKind, label: string, off: boolean): string {
    const pct = Math.round(volume(kind) * 100);
    return `<label class="vol-row${off ? ' off' : ''}"><span>${label}</span><input type="range" min="0" max="100" step="5" value="${pct}" data-vol="${kind}" aria-label="${label} 크기"${off ? ' disabled' : ''} /><output data-vol-out="${kind}">${pct}</output></label>`;
  }

  /** 소리 설정: 전체 켬/끔, 배경 음악·말소리·효과음 크기를 따로 */
  function volSheetHtml(): string {
    if (!volOpen) return '';
    const on = soundOn();
    // 판 안에서는 컴퓨터 빠르기도 여기서 바꾼다 (방에서는 방장만)
    const pace = table && (!room || room.isHost) ? speedField() : '';
    const title = pace ? '소리와 빠르기' : '소리 설정';
    return `<div class="veil" data-act="vol-close"></div><div class="sheet vol-sheet" role="dialog" aria-label="${title}">
      <h2>${title}</h2>
      <div class="two">
        <button class="btn${on ? ' go' : ''}" data-act="sound">소리 ${on ? '켬' : '끔'}</button>
        <button class="btn${on && voiceOn() ? ' go' : ''}" data-act="voice"${on ? '' : ' disabled'}>말소리 ${voiceOn() ? '켬' : '끔'}</button>
      </div>
      ${volRow('bgm', '배경 음악', !on)}
      ${volRow('voice', '말소리', !on || !voiceOn())}
      ${volRow('sfx', '효과음', !on)}
      ${pace}
      <button class="btn ghost" data-act="vol-close">닫기</button>
    </div>`;
  }

  function nameField(): string {
    return `<label class="field"><span>내 이름</span><input id="name" maxlength="${NAME_MAX}" value="${esc(draftName)}" placeholder="안 쓰면 ‘나’로 나와요" autocomplete="off" /></label>`;
  }

  /** 첫 화면의 편 고르기 (확장편이 있을 때만) */
  function editionHtml(): string {
    const list = editions();
    if (!isDhsApp() || list.length < 2) return '';
    const now = pickedEdition();
    return `<div class="editions" role="group" aria-label="편 고르기">${list.map((id) => `<button class="ed${id === now ? ' on' : ''}" aria-pressed="${id === now}" data-edition="${id}"><b>${WORLDS[id].name}</b><small>${id === 'joseon' ? '본편' : '확장판'}</small></button>`).join('')}</div>`;
  }

  function homeHtml(): string {
    const main = !isDhsApp() || W().id === 'joseon';
    const bots = Number(load(BOTS_KEY, '2'));
    const botBtns = [1, 2, 3].map((n) => `<button class="seg${n === bots ? ' on' : ''}" aria-pressed="${n === bots}" data-bots="${n}">${n}명</button>`).join('');
    return `<div class="lobby">
      <div class="lobby-card">
        <a class="hub-link" href="${HUB_URL}" aria-label="보드게임월드 게임 목록으로 나가기">‹ 게임 목록</a>
        ${isDhsApp() ? newsButton() : ''}
        <h1>${isDhsApp() ? WORLDS.joseon.title : THEME.title}</h1>
        <p class="tag">${THEME.tagline}</p>
        ${editionHtml()}
        ${nameField()}
        ${main ? `<button class="btn${load(tutorialKey(), '') ? '' : ' fresh'}" data-act="tutorial">배워 보기<small>처음부터 한 수씩 알려 줘요</small></button>` : ''}
        ${resumeHtml()}
        ${isDhsApp() ? journeyDoor() : ''}
        <button class="btn go big" data-act="solo">혼자 하기<small>컴퓨터 ${bots}명 · ${LEVEL_LABEL[savedLevel()]}${speed() === 'fast' ? ' · 빠르게' : ''} · ${goalLabel(savedGoal())}</small></button>
        <button class="btn ghost" data-act="options" aria-expanded="${showOptions}" aria-controls="preferences">${showOptions ? '설정 접기 ▴' : '컴퓨터와 목표 바꾸기 ▾'}</button>
        <div id="preferences"${showOptions ? '' : ' hidden'}>
          <div class="field"><span>컴퓨터 몇 명과 할까요?</span><div class="segs">${botBtns}</div></div>
          <div class="field"><span>컴퓨터 실력</span><div class="segs">${levelSegs()}</div></div>
          ${speedField()}
          <div class="field"><span>${goalTitle()} · ${GOAL_HINT[savedGoal()]}</span><div class="segs">${goalSegs(savedGoal())}</div></div>
        </div>
        ${!main ? `<p class="tag">${W().name}은 혼자 하기 전용이에요. 규칙은 본편과 같아요.</p>` : navigator.onLine ? `<div class="split"><span>친구들과 함께</span></div>
        <div class="two">
          <button class="btn" data-act="host-phones">방 만들기<small>각자 휴대폰으로</small></button>
          <button class="btn" data-act="to-join">방 들어가기<small>방 번호 5자리</small></button>
        </div>
        <button class="btn" data-act="host-tv">TV로 방 만들기<small>이 화면에는 게임판만 보여요</small></button>` :
          '<p class="tag">오프라인 · 컴퓨터와 놀 수 있어요. 친구와 하려면 인터넷에 연결해 주세요.</p>'}
        <div class="two">
          <button class="btn ghost" data-act="home-help">규칙 보기</button>
          <button class="btn ghost" data-act="vol">소리 설정<small>${soundOn() ? `음악 ${Math.round(volume('bgm') * 100)} · 말 ${voiceOn() ? Math.round(volume('voice') * 100) : '끔'}` : '꺼짐'}</small></button>
        </div>
        ${isDhsApp() && main ? recordsHtml() : ''}
      </div>
      ${homeHelp ? `<div class="veil" data-act="close"></div><div class="sheet">${isDhsApp() ? dhsHelp(savedGoal()) : helpHtml(savedGoal())}</div>` : homeNews ? newsSheet() : ''}
    </div>`;
  }

  /** 하던 판 이어하기 */
  function resumeHtml(): string {
    const s = readSolo();
    if (!s) return '';
    const st = s.state;
    const what = s.journey ? `${WORLDS[stageOf(s.journey.stage).world].w.road} · ${stageOf(s.journey.stage).name} ${stageOf(s.journey.stage).town}` : `${st.world ? `${WORLDS[st.world].name} · ` : ''}컴퓨터 ${s.seats.length - 1}명`;
    return `<button class="btn resume" data-act="resume">하던 판 이어하기<small>${what} · ${st.phase === 'prov' ? `출신 고르는 중` : `${st.round}바퀴째`}</small></button>`;
  }

  /** 첫 화면의 팔도 여정 문 */
  function journeyDoor(): string {
    const j = readJourney();
    const road = stagesOf(W().id);
    if (!worldOpen(j, W().id)) return `<button class="jdoor shut" data-act="journey" style="--art:url('${stageArt(road[0].id)}')"><b>${W().w.road}</b><small>${W().id === 'japan' ? '둘째 편 《삼십 년의 빚》을' : '첫째 편 《빈 장부》를'} 끝내면 길이 열려요</small></button>`;
    const now = road.find((s) => unlocked(j, s.id) && !j.marks[s.id]?.win) ?? road[road.length - 1];
    const stars = totalStars(j, W().id);
    return `<button class="jdoor" data-act="journey" style="--art:url('${stageArt(now.id)}')"><b>${W().w.road}</b><small>${stars ? `별 ${stars}/${road.length * 3} · 다음은 ${now.name} ${now.town}` : W().w.roadDoor}</small></button><button class="lg-open" data-act="ledger"><b>달인의 장부</b> ${masteryTitle(masteryCount(j))} · 도장 ${masteryCount(j)}/15</button>`;
  }

  function joinHtml(): string {
    return `<div class="lobby"><div class="lobby-card">
      <a class="hub-link" href="${HUB_URL}" aria-label="보드게임월드 게임 목록으로 나가기">‹ 게임 목록</a>
      <h1>${THEME.title}</h1>
      <p class="tag">방 번호 다섯 자리를 넣어 주세요</p>
      <label class="field"><span>방 번호</span><input id="code" inputmode="numeric" maxlength="5" value="${esc(joinCode)}" placeholder="예) 48213" autocomplete="off" /></label>
      ${nameField()}
      <button class="btn go big" data-act="join" ${navigator.onLine ? '' : 'disabled'}>${navigator.onLine ? '방 들어가기' : '인터넷에 연결해 주세요'}</button>
      <button class="btn ghost" data-act="home">돌아가기</button>
    </div></div>`;
  }

  function seatList(r: Room): string {
    const seats = r.seats();
    const rows = seats
      .map((s, i) => {
        const me = s.uid === r.myUid;
        const kick = r.isHost && r.removeSeat && !(r.mode === 'phones' && i === 0) ? `<button class="x" data-kick="${esc(s.uid)}" aria-label="빼기">✕</button>` : '';
        return `<li><span class="seat-no">${i + 1}</span><b>${esc(s.name)}</b>${s.bot ? `<small>컴퓨터 · ${LEVEL_LABEL[s.level ?? 2]}</small>` : ''}${me ? '<small>나</small>' : ''}${kick}</li>`;
      })
      .join('');
    const empty = Array.from({ length: Math.max(0, MAX_PLAYERS - seats.length) }, () => '<li class="empty-seat">빈자리</li>').join('');
    return `<ol class="seats">${rows}${empty}</ol>`;
  }

  function roomLobbyHtml(r: Room): string {
    const code = r.code;
    if (qr.code !== code) {
      qr = { code, src: '' };
      void QRCode.toDataURL(joinUrl(code), { margin: 1, width: 360 }).then((src) => {
        if (qr.code === code) {
          qr.src = src;
          render();
        }
      });
    }
    const count = r.seats().length;
    const goalRow = r.isHost
      ? `<div class="field"><span>${goalTitle()} · ${GOAL_HINT[r.goal()]}</span><div class="segs">${goalSegs(r.goal())}</div></div>`
      : `<p class="tag">${goalTitle()} ${goalLabel(r.goal())}</p>`;
    const hostBtns = r.isHost
      ? `<div class="field"><span>컴퓨터 실력</span><div class="segs">${levelSegs()}</div></div>
        <div class="two">
          <button class="btn" data-act="add-bot"${count >= MAX_PLAYERS ? ' disabled' : ''}>컴퓨터 추가</button>
          <button class="btn go" data-act="start"${count >= MIN_PLAYERS ? '' : ' disabled'}>시작</button>
        </div>`
      : '<p class="tag">방장이 시작하기를 기다리는 중…</p>';
    return `<div class="lobby"><div class="lobby-card room${r.mode === 'tv' ? ' tv' : ''}">
      <h1>${THEME.title}</h1>
      <div class="code-box">
        <div><small>방 번호</small><strong>${code}</strong><small>QR 코드를 찍거나 초대 링크를 열어요</small></div>
        ${qr.src ? `<img src="${qr.src}" alt="참가 QR" />` : '<span class="qr-wait"></span>'}
      </div>
      ${r.isHost ? '<button class="btn" data-act="copy-invite">초대 링크 복사</button>' : ''}
      ${seatList(r)}
      <p class="tag">${MIN_PLAYERS}~${MAX_PLAYERS}명 · 빈자리는 AI로 채울 수 있어요</p>
      ${goalRow}
      ${hostBtns}
      <button class="btn ghost" data-act="leave">${r.isHost ? '방 닫기' : '나가기'}</button>
    </div></div>`;
  }

  function worldOfTable(): WorldId | undefined {
    try {
      return table?.state().world;
    } catch {
      return undefined; // 아직 판을 못 받은 손님
    }
  }

  function music() {
    let name: 'title' | 'market' | 'finale' = 'title';
    if (table && !(room && room.status() === 'lobby')) {
      try {
        name = table.state().phase === 'over' ? 'finale' : 'market';
      } catch {
        name = 'title';
      }
    }
    // 확장편은 제 음악이 있으면 그 곡을, 없으면 본편 곡을 튼다 (dress가 먼저 불려 W()가 지금 편이다)
    void playBgm(name === 'finale' ? name : (W().bgm?.[name] ?? name));
  }

  function render() {
    dress(table && !(room && room.status() === 'lobby') ? worldOfTable() : pickedEdition());
    if (audioReady) music();
    if (room && room.status() === 'closed') {
      const wasHost = room.isHost;
      room.leave();
      room = null;
      table = null;
      screen = 'home';
      if (!wasHost) toast('방장이 방을 닫았어요.');
    }
    if (screen === 'busy') return paint(`<div class="lobby"><div class="lobby-card"><p class="tag">${esc(busyText)}</p></div></div>`);
    if (room && room.status() === 'lobby') return paint(roomLobbyHtml(room) + toastHtml());
    if (table) {
      let state: GameState;
      try {
        state = ui.draft?.preview ?? table.state();
      } catch {
        return paint('<div class="lobby"><div class="lobby-card"><p class="tag">판을 받는 중…</p></div></div>');
      }
      const isRoom = !!room;
      const canRestart = !isRoom || !!room?.isHost;
      const coachView = coach && !room ? coach.view(state) : null;
      paint(gameHtml(state, table.me, ui, { canRestart, code: room?.code, rematch: room?.rematch?.() ?? null, host: !!room?.isHost, backToLobby: !!room?.isHost, sound: soundOn(), voice: voiceOn(), coach: coachView, stage: stageResult && stageResult.seed === state.seed ? stageResult.r : null, nextStage: state.stage ? !!nextStage(state.stage) : false, unfold }) + volSheetHtml() + tipHtml() + toastHtml());
      // 튜토리얼 걸음이 바뀌면 가리키는 곳을 화면 안으로 (가려진 곳을 손가락질하지 않게)
      const stepKey = coachView ? `${coachView.step}:${coachView.title}` : '';
      if (stepKey && stepKey !== lastCoachKey) {
        const target = [...root.querySelectorAll<HTMLElement>('.coach-lit')].find((el) => el.offsetParent !== null);
        // 가리킬 곳이 아직 없으면(남의 차례 등) 다음 그림 때 다시 찾는다
        const wantsTarget = !!coachView && Object.values(coachView.focus).some((v) => (Array.isArray(v) ? v.length : !!v));
        if (target || !wantsTarget) lastCoachKey = stepKey;
        if (target) requestAnimationFrame(() => bringTo(target));
      }
      return;
    }
    paint((screen === 'join' ? joinHtml() : screen === 'journey' ? journeyHtml(openStage) : homeHtml()) + (openLedger ? ledgerHtml(editions()) : '') + volSheetHtml() + tipHtml() + toastHtml());
  }

  /** 배워 보기가 가리키는 곳을 보이는 자리 한가운데로. 세로 화면에서는 설명 창과 손잡이 칸을 뺀 나머지가 보이는 자리다 */
  function bringTo(target: HTMLElement) {
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const dock = root.querySelector<HTMLElement>('.dock');
    const talk = root.querySelector<HTMLElement>('.coach');
    if (!dock || !talk || target.closest('.dock') || getComputedStyle(dock).position !== 'fixed') return target.scrollIntoView({ block: 'center', inline: 'nearest', behavior });
    const box = talk.getBoundingClientRect();
    const up = talk.classList.contains('up');
    const top = up ? box.bottom : 0;
    const bottom = up ? dock.getBoundingClientRect().top : box.top;
    const r = target.getBoundingClientRect();
    window.scrollBy({ top: (r.top + r.bottom - top - bottom) / 2, behavior });
  }

  /** 가게 카드들을 보이는 자리로 데려와 번쩍인다 */
  function flashShops(shops: HTMLElement[]) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    shops[0]?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    for (const c of shops) c.animate?.([{ filter: 'brightness(1)' }, { filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 420, iterations: calm ? 1 : 3, delay: 200 });
    void sfx('pick', 0.7);
  }

  let toastText = '';
  /** 내 차례 알림 (잠깐 크게) */
  let turnPop = 0;
  function toastHtml() {
    const pop = turnPop > Date.now() && table?.state().phase === 'play' ? '<div class="turn-pop" role="status"><b>내 차례!</b></div>' : '';
    return pop + (toastText ? `<div class="toast err">${esc(toastText)}</div>` : '');
  }
  function toast(msg: string) {
    toastText = msg;
    if (table) void sfx('error', 0.8);
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastText = '';
      render();
    }, 2600);
    render();
  }

  let heard = { log: -1, turn: -1, phase: '' as GameState['phase'] | '', seed: -1 };

  /** 판이 바뀐 만큼 소리를 낸다 (내 일·TV는 크게, 남의 일은 작게) */
  /** 차례가 넘어갈 때 장터 상인 대사: 내 차례면 손님 맞이, 남이면 장터 소리 (바로 앞 것은 피한다) */
  let lastLine = '';
  function marketLine(mine: boolean): Voice {
    const pool = W().id === 'joseon' ? (mine ? MARKET_MINE : MARKET_OTHER) : mine ? MARKET_ABROAD_MINE : MARKET_ABROAD_OTHER;
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    let v = pick();
    if (v === lastLine) v = pick();
    lastLine = v;
    return v;
  }

  /** 방금 한 일에 나온 물건 이름으로 외치는 대사 (없으면 null) */
  function itemLine(state: GameState, from: number): Voice | null {
    const e = [...state.log.slice(from)].reverse().find((x) => x.kind === 'take' || x.kind === 'buy' || x.kind === 'reserve');
    if (!e) return null;
    if (e.kind === 'take') {
      const gems = e.gems.filter((g) => g < 5);
      if (!gems.length) return null;
      return `tk-${gems[Math.floor(Math.random() * gems.length)]}` as Voice;
    }
    if (e.kind === 'buy') {
      const c = card(e.card);
      return `${c.tier === 3 ? 'bb' : 'bs'}-${c.color}` as Voice;
    }
    // 찜(대행수는 계약이라 말이 달라 건너뛴다)
    if (e.kind === 'reserve' && e.card && !isDhs(state)) return `rv-${card(e.card).color}` as Voice;
    return null;
  }

  /** 차례가 넘어갈 때 외칠 말: 방금 나온 물건 이야기를 먼저(4번 중 3번), 아니면 장터 소리 */
  function turnLine(state: GameState, from: number, mine: boolean): Voice | null {
    const item = itemLine(state, from);
    if (item && canSay(item) && item !== lastLine && Math.random() < 0.75) {
      lastLine = item;
      return item;
    }
    // 확장편은 쓸 수 있는 외침이 몇 없어서, 같은 말이 자꾸 들리지 않게 두 번에 한 번만
    if (W().id !== 'joseon' && Math.random() < 0.5) return null;
    return marketLine(mine);
  }

  /** 판을 여는 첫 장면: 봇짐 하나 메고 한양으로 (내 자리가 있을 때만) */
  function startScene(state: GameState, me: number | null): boolean {
    const p = me !== null ? state.players[me] : null;
    if (!p || p.prov === undefined || coach || state.stage) return false;
    const pv = provinceOf(p.prov);
    storyScene({ img: rankArt(0), herald: W().w.startHerald, name: W().ranks[0], seal: '負', title: `${pv.name} ${pv.town}에서 올라온 봇짐장수`, line: `${W().startLore[p.prov]} ${W().startVow}`, story: `${W().ranks[0]} → ${W().ranks[1]} → ${W().ranks[2]} → ${W().hero}`, voice: `dh-from-${p.prov}` });
    return true;
  }

  function playSounds(state: GameState) {
    dress(state.world);
    const me = table?.me ?? null;
    const tv = me === null;
    if (heard.seed !== state.seed || state.log.length < heard.log) {
      heard = { log: state.log.length, turn: state.turn, phase: state.phase, seed: state.seed };
      if (state.log.length <= 1) {
        void sfx('shuffle', 0.9);
        // 고장 판은 이야기가 대신 말한다
        if (!(state.log[0]?.kind === 'start' && startScene(state, me)) && !state.stage) void voice(isDhs(state) ? 'dh-start' : 'start', 0.4);
        if (me !== null && state.turn === me) {
          turnPop = Date.now() + 1500;
          setTimeout(() => render(), 1550);
        }
      }
      return;
    }
    let spoke = false;
    const heardLog = heard.log;
    for (const e of state.log.slice(heard.log)) {
      const mine = e.seat === me;
      const vol = mine || tv ? 1 : 0.55;
      if (e.kind === 'take') void sfx('take', vol);
      else if (e.kind === 'buy') {
        void sfx('buy', vol);
        void sfx('pay', vol * 0.8, 0.12);
        if (mine && card(e.card).tier === 3) {
          void voice('big_shop', 0.5);
          spoke = true;
        }
      } else if (e.kind === 'reserve') void sfx('reserve', vol);
      else if (e.kind === 'discard') void sfx('discard', vol * 0.8);
      else if (e.kind === 'order') {
        void sfx('pay', vol);
        void sfx('take', vol * 0.7, 0.15);
      } else if (e.kind === 'spread') void sfx('shuffle', 0.6);
      else if (e.kind === 'ban') void sfx('last', vol * 0.6);
      else if (e.kind === 'stage') void sfx('take', 1);
      else if (e.kind === 'share') {
        void sfx('take', vol);
        void sfx('reserve', vol * 0.6, 0.15);
      } else if (e.kind === 'mastered') {
        const m = MASTER.find((x) => x.id === e.way);
        void sfx('reserve', 1);
        if (m) toast(`${m.seal} ${m.name}의 길을 다시 밟았어요 · ${state.mastered?.length ?? 0}/${state.path?.need ?? 0}`);
      }
      else if (e.kind === 'sell') {
        void sfx('pay', vol);
        void sfx('take', vol * 0.7, 0.15);
      } else if (e.kind === 'tax') {
        void sfx('discard', vol);
        if (mine || tv) {
          void voice('dh-tax', 0.2);
          spoke = true;
        }
      } else if (e.kind === 'event') {
        void sfx('shuffle', 0.6);
        void voice(`jd-${RUMOR_VOICE[rumor(e.card).kind]}`, 0.6);
        spoke = true;
      } else if (e.kind === 'line') {
        const row = state.courts?.find((c) => c.id === e.court);
        const who = state.players[e.seat]?.name ?? '';
        // '빠름'이면 남의 줄대기는 장면 대신 짧은 띠로 (TV에서는 컴퓨터가 댄 것만). 방 손님은 방장이 고른 빠르기를 따른다
        const fast = room && !room.isHost ? !!state.fast : speed() === 'fast';
        const brief = fast && !mine && (!tv || state.players[e.seat]?.bot);
        const full = !!row && row.slots.length >= 3 && !mine;
        if (brief) {
          showBeat({ img: courtFull(e.court), name: `${who} · 줄대기`, line: `${courtTitle(e.court)}에게 줄을 댔어요. 명성 +${e.fame}`, brief: true });
          void sfx('noble', 0.35);
          if (full) void voice('dh-full', 0.4);
        } else {
          courtScene(e.court, who, mine, e.fame);
          if (full) void voice('dh-full', 4);
        }
        spoke = !brief || full;
      }
      else if (e.kind === 'noble') {
        // 귀인 등장 장면 (효과음·대사 포함)
        nobleScene({ noble: e.noble, owner: state.players[e.seat]?.name ?? '', mine });
        spoke = true;
      } else if (e.kind === 'closing') {
        void sfx('last', 1, 0.3);
        if (isDhs(state) && !isEndless(state)) {
          void voice('dh-king', 0.9);
          spoke = true;
        }
      } else if (e.kind === 'start') {
        if (startScene(state, me)) spoke = true;
      } else if (e.kind === 'rank') {
        if (mine && !coach) {
          const lore = W().rankLore[e.rank];
          storyScene({ img: rankArt(e.rank), herald: '신분이 올랐소', name: W().ranks[e.rank], seal: lore.seal, title: lore.title, line: lore.line, story: lore.opens, voice: `dh-rank-${e.rank}` });
          spoke = true;
        } else void sfx('reserve', 0.5);
      } else if (e.kind === 'last') {
        void sfx('last', 1, 0.3);
        if (!isEndless(state)) void voice(isDhs(state) ? 'dh-pick' : state.goal === 16 ? 'last_16' : state.goal === 21 ? 'last_21' : 'last', 0.9);
        spoke = true;
      }
    }
    if (state.phase === 'over' && heard.phase !== 'over') {
      if (!tv) globalThis.dispatchEvent?.(new Event('bichum:finish'));
      // 혼자 하기 판이 끝난 결과 화면 뒤에서만 전면 광고를 살핀다
      if (!room && !tv && me !== null && !coach) void afterSoloResult({ solo: true });
      void sfx('win', 1, 0.6);
      const d = isDhs(state);
      if (d && me !== null && !state.players[me].bot) {
        const p = state.players[me];
        if (state.stage) endStage(state);
        // 고장의 길로 겨룬 판은 여정 장부에만 남긴다 (내 기록은 명성으로 겨룬 판)
        if (!state.path || state.path.id === 'crown') addRecord({ seed: state.seed, won: state.winners.includes(me), prov: p.prov, round: state.round, rank: rankOf(state, p) }, state.world);
      }
      const won = state.winners.includes(me ?? -1);
      // 고장 판의 끝은 맞수가 말한다. 마지막 고장에서 그 자리에 올랐을 때만 축하 말을 더한다
      if (!state.stage || (won && state.path?.id === 'crown')) void voice(tv ? (d ? 'dh-tv-end' : 'tv_end') : won ? (d ? 'dh-win' : 'win') : 'lose', 1.4);
    } else if (me !== null && state.turn === me && state.phase === 'discard' && heard.phase !== 'discard') {
      void voice(isDhs(state) ? 'dh-tax' : 'heavy', 0.3);
    } else if (me !== null && state.turn === me && state.phase === 'play' && heard.turn !== me) {
      void sfx('turn', 0.8, 0.35);
      // 화면 가운데 '내 차례!' + 폰은 짧게 떨림
      turnPop = Date.now() + 1500;
      setTimeout(() => render(), 1550);
      try {
        navigator.vibrate?.([60, 40, 60]);
      } catch {
        /* 진동 없는 기기 */
      }
      const call = spoke ? null : turnLine(state, heardLog, true);
      if (call) void voice(call, 0.5, 0);
    } else if (state.phase === 'play' && heard.turn !== state.turn && heard.log < state.log.length && !spoke) {
      // 남의 차례로 넘어갈 때 장터 소리
      const call = turnLine(state, heardLog, false);
      if (call) void voice(call, 0.4, 0);
    }
    heard = { log: state.log.length, turn: state.turn, phase: state.phase, seed: state.seed };
  }

  // ---------- 팔도 여정 ----------
  /** 끝난 여정 판: 별을 적고 맞수의 마지막 말과 다음 길 장면 */
  function endStage(state: GameState) {
    const r = recordStage(state);
    if (!r) return;
    const s = stageOf(state.stage!);
    stageResult = { seed: state.seed, r };
    const bg = stageArt(s.id);
    storyScene({ img: rivalArt(s.id), bg, herald: r.now.win ? '승부가 났소' : '다음을 기약하오', name: s.rivals[0].name, seal: s.seal, title: s.rival.title, line: r.now.win ? s.rival.lose : s.rival.win, story: r.now.win ? `${s.name} ${s.town}의 도장을 얻었다` : `${s.path.name} · 다시 도전할 수 있어요`, voice: `${r.now.win ? 'l' : 'w'}-${s.id}` });
    if (r.firstClear) {
      closeScene(s.id);
      const nx = nextStage(s.id);
      if (nx) storyScene({ img: rankArt(0), bg, herald: '길을 나서며', name: '여정', seal: '路', title: `다음은 ${nx.season}의 ${nx.name} ${nx.town}`, line: s.leave, story: '노잣돈이 하나 늘었어요', voice: `g-${s.id}` });
    }
    if (r.finished) endFilm(s.world, s.id);
  }

  /** again: 바로 다시 겨룰 때는 도착 장면을 건너뛴다 */
  function startStage(id: StageId, again = false) {
    const j = readJourney();
    if (!unlocked(j, id)) return;
    const s = stageOf(id);
    const seats = [{ id: 'me', name: myName(), bot: false }, ...s.rivals.map((r, i) => ({ id: `rival${i}`, name: r.name, bot: true, level: easedLevel(j, id, r.level) }))];
    openStage = null;
    dress(s.world);
    // 편을 처음 시작할 때 여는 이야기
    const first = !again && !j.tries[id] && stagesOf(s.world)[0].id === id;
    beginSolo(new SoloTable(seats, undefined, undefined, s.goal, true, { journey: { stage: id, color: s.color, rival: 1, gift: startGift(j, id), need: easedNeed(j, id) } }));
    if (again) rematchScene(id);
    else openScenes(id, first);
  }

  function onState(state: GameState) {
    if (table instanceof SoloTable && !coach) {
      if (state.phase === 'over') clearSolo();
      else saveSolo(table.snapshot());
    }
    // 시간이 끝나거나 방장이 판을 갱신하면 이전 차례의 미확정 선택은 폐기한다.
    const preview = ui.draft?.preview;
    if (preview && (state.phase !== 'play' || state.seed !== preview.seed || state.turn !== preview.turn ||
      state.round !== preview.round || state.log.length !== preview.log.length)) ui = emptyUi();
    playSounds(state);
    coach?.seen(state);
    const say = nextBeat(state);
    if (say) showBeat(say);
    document.body.classList.toggle('climax', climax(state));
    const now = state.market.flat().filter((id): id is string => !!id);
    ui.flash = prevMarket.length ? now.filter((id) => !prevMarket.includes(id)) : [];
    prevMarket = now;
    if (table && state.turn !== table.me) ui.picks = [];
    if (!ui.draft && state.phase !== 'discard') {
      ui.discard = [];
      ui.discardAway = false;
    }
    render();
  }

  function myName(): string {
    const input = root.querySelector<HTMLInputElement>('#name');
    const name = ((input?.value ?? draftName).trim() || '나').slice(0, NAME_MAX);
    draftName = name;
    save(NAME_KEY, name);
    return name;
  }

  function attach(r: Room) {
    room = r;
    table = r;
    ui = emptyUi();
    prevMarket = [];
    heard.seed = -1;
    r.subscribe(onState);
    r.watch(render);
    if (r instanceof GuestRoom) r.noticeHandler = (e) => explain(whyFromError(e));
    screen = 'home';
    render();
  }

  async function withNet<T>(text: string, work: () => Promise<T>): Promise<T | null> {
    if (!navigator.onLine) {
      toast('친구와 함께하려면 인터넷에 연결해 주세요.');
      return null;
    }
    resumeAllowed = false;
    screen = 'busy';
    busyText = text;
    render();
    try {
      return await work();
    } catch (err) {
      screen = joinCode ? 'join' : 'home';
      toast(err instanceof Error ? err.message : '연결이 안 돼요. 다시 해 주세요.');
      return null;
    }
  }

  async function host(mode: RoomMode) {
    const name = myName();
    const r = await withNet('방을 여는 중…', async () => HostRoom.create(await getNet(), mode, name, savedGoal()));
    if (r) attach(r);
  }

  async function join() {
    const code = (root.querySelector<HTMLInputElement>('#code')?.value ?? '').replace(/\D/g, '');
    joinCode = code;
    if (!isGemsCode(code)) return toast('방 번호는 숫자 다섯 자리예요.');
    const name = myName();
    const r = await withNet('방에 들어가는 중…', async () => GuestRoom.join(await getNet(), code, name));
    if (r) {
      const url = new URL(location.href);
      url.searchParams.delete('join');
      history.replaceState(null, '', url);
      joinCode = '';
      attach(r);
    }
  }

  function startSolo(tutorial = false) {
    resumeAllowed = false;
    const name = myName();
    const bots = tutorial ? 1 : Math.min(3, Math.max(1, Number(load(BOTS_KEY, '2'))));
    const level: BotLevel = tutorial ? 1 : savedLevel();
    const seats = [{ id: 'me', name, bot: false }, ...BOT_NAMES.slice(0, bots).map((n, i) => ({ id: `bot${i}`, name: n, bot: true, level }))];
    coach = tutorial ? (isDhsApp() ? new DhsCoach() : new Coach()) : null;
    beginSolo(tutorial ? new SoloTable(seats, TUTORIAL_BOT_DELAY, tutorialSeed(), undefined, false) : new SoloTable(seats, undefined, undefined, savedGoal(), true, { world: W().id }));
  }

  /** 하던 판을 그대로 이어서 */
  function resumeSolo(s: SoloSave) {
    resumeAllowed = false;
    coach = null;
    beginSolo(new SoloTable(s.seats, undefined, undefined, s.goal, true, { journey: s.journey, resume: s.state, world: s.state.world }));
  }

  function beginSolo(solo: SoloTable) {
    table = solo;
    ui = emptyUi();
    unfold = { courts: false, tops: false };
    prevMarket = solo.state().market.flat().filter((id): id is string => !!id);
    solo.subscribe(onState);
    heard.seed = -1;
    if (!coach) saveSolo(solo.snapshot());
    playSounds(solo.state());
    render();
  }

  /** 왜 안 되는지 팝업으로 */
  function explain(why: Why) {
    ui.why = why;
    void sfx('error', 0.6);
    render();
  }

  /** 막혔으면 까닭을 보여 주고 true */
  function blocked(why: Why | null): boolean {
    if (!why) return false;
    explain(why);
    return true;
  }

  function endTutorial() {
    coach = null;
    save(tutorialKey(), '1');
  }

  function send(action: Move) {
    if (!table) return;
    const base = table.state();
    const me = table.me;
    if (ui.draft && action.type !== 'discard') return;
    if (!ui.draft && me !== null && base.phase === 'play') {
      const next = act(base, me, action);
      if (next.ok && next.state.phase === 'discard') {
        // 확정 전에는 물산 변화만 보인다. 찜으로 새로 나올 카드나 더미 속 카드는 숨긴다.
        const players = base.players.map((p, i) => i === me ? { ...p, tokens: next.state.players[i].tokens } : p);
        ui = emptyUi();
        ui.draft = { move: action, preview: { ...base, phase: 'discard', players, bank: next.state.bank } };
        void voice(isDhs(base) ? 'dh-tax' : 'heavy', 0.3);
        return render();
      }
    }
    const res = table.send(ui.draft && action.type === 'discard'
      ? { type: 'with-discard', move: ui.draft.move, gems: action.gems }
      : action);
    if (!res.ok) return explain(whyFromError(res.error ?? '할 수 없어요.'));
    ui.draft = undefined;
    ui.picks = [];
    ui.sheet = null;
    ui.discard = [];
    ui.discardAway = false;
    render();
  }

  function leaveAll() {
    const fromStage = table instanceof SoloTable && !!table.journey;
    table?.leave();
    table = null;
    room = null;
    clearScenes();
    hideBeat();
    document.body.classList.remove('climax');
    if (coach) endTutorial();
    ui = emptyUi();
    screen = fromStage ? 'journey' : 'home';
    render();
  }

  root.addEventListener('click', async (ev) => {
    // 대행수: 설명 글을 누르면 풍선. 풍선이 떠 있으면 아무 데나 눌러 닫는다
    const tipEl = (ev.target as HTMLElement).closest<HTMLElement>('[data-tip]');
    if (tipEl) {
      ev.preventDefault();
      ev.stopPropagation();
      openTip(tipEl);
      return render();
    }
    if (closeTip()) return render(); // 풍선을 닫는 손짓은 다른 동작으로 넘기지 않는다
    const el = (ev.target as HTMLElement).closest<HTMLElement>(
      '[data-act],[data-gem],[data-card],[data-court],[data-sell],[data-deck],[data-player],[data-bots],[data-level],[data-speed],[data-goal],[data-discard],[data-noble],[data-kick],[data-order],[data-stage],[data-edition]',
    );
    if (!el) return;
    const d = el.dataset;
    if (d.act === 'copy-invite' && room?.isHost) {
      const link = joinUrl(room.code);
      const manualCopy = () => window.prompt('링크를 길게 눌러 복사해 주세요.', link);
      if (!navigator.clipboard?.writeText) return manualCopy();
      void navigator.clipboard.writeText(link).then(() => toast('초대 링크를 복사했어요.'), manualCopy);
      return;
    }
    if (d.act === 'vol' || d.act === 'vol-close') {
      volOpen = d.act === 'vol';
      return render();
    }
    if (d.act === 'fold') {
      unfold = { ...unfold, [d.id as keyof Unfold]: el.getAttribute('aria-expanded') !== 'true' };
      void sfx('pick', 0.6);
      return render();
    }
    if (d.act === 'show-tops') {
      // 접혀 있으면 펼치고, 맨 윗줄 가게를 보이는 자리로 데려와 한 번 번쩍인다
      unfold = { ...unfold, tops: true };
      render();
      flashShops([...root.querySelectorAll<HTMLElement>('.market .card.t3')]);
      return;
    }
    if (d.act === 'show-shops') {
      // 들일 수 있는 가게가 화면 밖이면 데려오고, 어느 것인지 한 번 번쩍인다
      flashShops([...root.querySelectorAll<HTMLElement>('.market .card.can')]);
      return;
    }
    if (d.act === 'voice') {
      setVoiceOn(!voiceOn());
      if (soundOn()) void sfx('pick');
      return render();
    }
    if (d.act === 'sound') {
      setSoundOn(!soundOn());
      if (soundOn()) void sfx('pick');
      return render();
    }
    if (d.edition) {
      pickEdition(d.edition as WorldId);
      void sfx('pick', 0.8);
      return render();
    }
    if (d.bots) {
      save(BOTS_KEY, d.bots);
      return render();
    }
    if (d.level) {
      save(LEVEL_KEY, d.level);
      return render();
    }
    if (d.speed) {
      setSpeed(d.speed as Speed);
      void sfx('pick', 0.8);
      return render();
    }
    if (d.goal) {
      save(GOAL_KEY, d.goal);
      if (room?.isHost && room.status() === 'lobby') room.setGoal?.(Number(d.goal));
      return render();
    }
    if (d.kick && room?.removeSeat) return room.removeSeat(d.kick);

    // ---- 판 밖 ----
    if (!table || (room && room.status() === 'lobby')) {
      if (d.stage) {
        if (!unlocked(readJourney(), d.stage as StageId)) return toast(stagesOf(stageOf(d.stage as StageId).world)[0].id === d.stage ? `${W().id === 'japan' ? '둘째' : '첫째'} 편을 먼저 끝내면 길이 열려요.` : '앞 고장을 먼저 이기면 길이 열려요.');
        openStage = d.stage as StageId;
        void sfx('pick', 0.8);
        return render();
      }
      switch (d.act) {
        case 'options':
          showOptions = !showOptions;
          return render();
        case 'solo':
          if (!(await beforeSoloStart({ solo: true }))) return;
          return startSolo();
        case 'tutorial':
          return startSolo(true);
        case 'resume': {
          const s = readSolo();
          if (s) resumeSolo(s);
          else render();
          return;
        }
        case 'journey':
          myName();
          screen = 'journey';
          openStage = null;
          scrollTo(0, 0);
          return render();
        case 'ledger':
          openLedger = true;
          return render();
        case 'lg-play':
          return replay(d.world as WorldId, d.part ?? '');
        case 'ledger-close':
          openLedger = false;
          return render();
        case 'journey-back':
          screen = 'home';
          openStage = null;
          return render();
        case 'stage-close':
          openStage = null;
          return render();
        case 'stage-go':
          if (!(await beforeSoloStart({ solo: true }))) return;
          coach = null;
          resumeAllowed = false;
          return startStage(d.id as StageId);
        case 'host-phones':
          return void host('phones');
        case 'host-tv':
          return void host('tv');
        case 'to-join':
          resumeAllowed = false;
          screen = 'join';
          return render();
        case 'join':
          return void join();
        case 'home':
          screen = 'home';
          joinCode = '';
          return render();
        case 'news':
          homeNews = true;
          return render();
        case 'news-close':
          homeNews = false;
          markNewsSeen();
          return render();
        case 'news-journey':
          if (NEWS[0].go) pickEdition(NEWS[0].go.world);
          homeNews = false;
          markNewsSeen();
          screen = 'journey';
          openStage = null;
          scrollTo(0, 0);
          return render();
        case 'home-help':
          homeHelp = true;
          return render();
        case 'close':
          homeHelp = false;
          return render();
        case 'add-bot':
          return room?.addBot?.(savedLevel());
        case 'start': {
          const res = room?.start?.();
          if (res && !res.ok) toast(res.error ?? '시작할 수 없어요.');
          return;
        }
        case 'leave':
          if (room?.isHost && !confirm('방을 닫을까요? 참가자 모두 나가게 돼요.')) return;
          return leaveAll();
      }
      return;
    }

    // ---- 판 안 ----
    const state = ui.draft?.preview ?? table.state();
    const me = table.me;
    if (d.act === 'why-close') {
      ui.why = null;
      return render();
    }
    if (d.act === 'tut-next' || d.act === 'tut-quit') {
      if (!coach) return;
      if (d.act === 'tut-quit') endTutorial();
      else {
        coach.next();
        if (coach.done) endTutorial();
        else coach.seen(state);
      }
      return render();
    }
    if (d.gem !== undefined) {
      if (me === null) return;
      if (blocked(whyNotPick(state, me, Number(d.gem), ui.picks))) return;
      void sfx('pick', 0.9);
      const g = Number(d.gem) as Color;
      const picks = ui.picks;
      const same = picks.filter((x) => x === g).length;
      if (same) {
        if (picks.length === 1 && same === 1) ui.picks = state.bank[g] >= 2 && !(state.stage === 'simyang' && snowRound(state.round)) ? [g, g] : [];
        else if (picks.length === 2 && same === 2 && cartLoad(state, g)) ui.picks = [g, g, g]; // 심양 수레
        else if (picks.length === 3 && same === 3) ui.picks = [];
        else ui.picks = picks.filter((x, i) => !(x === g && i === picks.lastIndexOf(g)));
      } else if (picks.length >= 2 && picks[0] === picks[1]) {
        ui.picks = [g];
      } else if (picks.length < 3) {
        ui.picks = [...picks, g];
      }
      return render();
    }
    if (d.discard !== undefined) {
      void sfx('pick', 0.8);
      const g = Number(d.discard) as Gem;
      const p = state.players[table.me ?? 0];
      const marked = ui.discard.filter((x) => x === g).length;
      const need = overflow(state, table.me ?? 0);
      if (ui.discard.length >= need) return explain({ title: `${need}개를 다 골랐어요`, lines: [`${isDhs(state) ? '세금 바치기' : '내려놓기'}를 누르거나, ${ui.draft ? '선택 지우기' : '다시'}를 눌러 바꿔 고르세요.`] });
      if (isDhs(state) && g === 5) return explain({ title: `${eunNeun(W().coin)} 세금으로 안 걷어요`, lines: ['물산으로만 바쳐요.'] });
      if (marked < p.tokens[g]) ui.discard = [...ui.discard, g];
      return render();
    }
    if (d.noble) return send({ type: 'noble', noble: d.noble });
    if (d.court) {
      ui.sheet = { kind: 'court', id: d.court };
      if (state.courts?.find((c) => c.id === d.court)?.slots.length === 3) void voice('dh-full', 0.1);
      return render();
    }
    if (d.order) {
      ui.sheet = { kind: 'order', id: d.order };
      return render();
    }
    if (d.sell !== undefined) {
      if (me === null) return;
      const g = Number(d.sell) as Color;
      const p = state.players[me];
      if (ui.sheet?.kind === 'share') {
        // 나눔: 서로 다른 물산 셋. 다시 누르면 빼기
        if (ui.sell.includes(g)) ui.sell = ui.sell.filter((x) => x !== g);
        else if (ui.sell.length < SHARE_GOODS) ui.sell = [...ui.sell, g];
        void sfx('pick', 0.8);
        return render();
      }
      if (ui.sell.length >= 2) return explain({ title: '2개까지 골라요', lines: ['다시를 눌러 바꿔 고르세요.'] });
      if (ui.sell.filter((x) => x === g).length < p.tokens[g]) ui.sell = [...ui.sell, g];
      void sfx('pick', 0.8);
      return render();
    }
    if (d.card) {
      ui.sheet = { kind: 'card', id: d.card };
      return render();
    }
    if (d.deck) {
      ui.sheet = { kind: 'deck', tier: Number(d.deck) as Tier };
      return render();
    }
    if (d.player) {
      ui.sheet = { kind: 'player', seat: Number(d.player) };
      return render();
    }
    if (me !== null && ['take', 'buy', 'reserve', 'reserve-deck', 'discard'].includes(d.act ?? '')) {
      const why =
        d.act === 'take'
          ? whyNotTake(state, me, ui.picks)
          : d.act === 'buy'
            ? whyNotBuy(state, me, d.id ?? '')
            : d.act === 'reserve'
              ? whyNotReserve(state, me)
              : d.act === 'reserve-deck'
                ? whyNotReserve(state, me, Number(d.tier) as Tier)
                : state.phase === 'discard'
                  ? whyNotDiscard(state, me, ui.discard.length)
                  : whyNotNow(state, me);
      if (blocked(why)) return;
    }
    if (me !== null && ['sell-open', 'share-open', 'share', 'sell', 'line', 'order', 'buy-partner'].includes(d.act ?? '')) {
      if (blocked(whyNotNow(state, me))) return;
    }
    switch (d.act) {
      case 'sell-open':
        ui.sell = [];
        ui.sheet = { kind: 'sell' };
        return render();
      case 'share-open':
        ui.sell = [];
        ui.sheet = { kind: 'share' };
        return render();
      case 'share': {
        const gems = ui.sell;
        ui.sell = [];
        return send({ type: 'share', gems });
      }
      case 'sell-reset':
        ui.sell = [];
        return render();
      case 'sell': {
        const gems = ui.sell;
        ui.sell = [];
        return send({ type: 'sell', gems });
      }
      case 'line':
        if (d.id) send({ type: 'line', court: d.id });
        return;
      case 'order':
        if (d.id) send({ type: 'order', id: d.id });
        return;
      case 'rumor':
        if (d.id) send({ type: 'rumor', card: d.id });
        return;
      case 'ban':
        return send({ type: 'ban', color: d.color === 'none' ? null : (Number(d.color) as Color) });
      case 'next-stage': {
        // 여기서는 단계 선택 화면만 연다. 실제 시작(stage-go)에서 하루 무료 판수를 확인한다.
        const nx = state.stage ? nextStage(state.stage) : null;
        leaveAll();
        if (nx) openStage = nx.id;
        return render();
      }
      case 'buy-partner':
        if (d.id) send({ type: 'buy', card: d.id, partner: true });
        return;
      case 'take':
        return send({ type: 'take', gems: ui.picks });
      case 'clear-picks':
        ui.picks = [];
        return render();
      case 'buy':
        if (d.id) send({ type: 'buy', card: d.id });
        return;
      case 'prov':
        return send({ type: 'prov', color: Number(d.color) as Color });
      case 'drop':
        if (d.id) send({ type: 'drop', card: d.id });
        return;
      case 'reserve':
        if (d.id) send({ type: 'reserve', card: d.id });
        return;
      case 'reserve-deck':
        return send({ type: 'reserve', tier: Number(d.tier) as Tier });
      case 'discard':
        return send({ type: 'discard', gems: ui.discard });
      case 'discard-away':
        // 시장을 보려고 창만 내린다. 단계는 그대로라 버리기를 건너뛸 수 없다.
        ui.discardAway = true;
        ui.sheet = null;
        return render();
      case 'discard-back':
        ui.discardAway = false;
        ui.sheet = null;
        return render();
      case 'discard-reset':
        ui = emptyUi();
        return render();
      case 'discard-clear':
        ui.discard = [];
        return render();
      case 'help':
        ui.sheet = { kind: 'help' };
        return render();
      case 'goal':
        ui.sheet = { kind: 'goal' };
        return render();
      case 'close':
        ui.sheet = null;
        return render();
      case 'reward-tip':
        void showRewarded().then((result) => {
          if (!result.rewarded) return;
          ui.sheet = { kind: 'help' };
          render();
        });
        return;
      case 'restart':
        if (!room && !coach && !(await beforeSoloStart({ solo: true }))) return;
        ui = emptyUi();
        if (coach) endTutorial();
        if (state.stage) {
          // 여정은 노잣돈과 맞수 실력이 달라졌을 수 있어 새로 연다
          const id = state.stage;
          table.leave();
          table = null;
          return startStage(id, true);
        }
        return table.restart?.();
      case 'again':
        ui = emptyUi();
        room?.again?.();
        return render();
      case 'to-lobby':
        if (room instanceof HostRoom) {
          ui = emptyUi();
          room.backToLobby();
        }
        return;
      case 'leave': {
        const msg = room?.isHost ? '방을 닫을까요? 참가자 모두 나가게 돼요.' : '이 판을 그만두고 나갈까요?';
        if (state.phase !== 'over' && !confirm(msg)) return;
        return leaveAll();
      }
    }
  });

  // 잠금화면·앱 전환으로 화면이 가려지면 소리를 멈추고, 돌아오면 이어서 튼다
  watchPageVisibility();
  const unlock = () => {
    unlockAudio();
    preloadSounds();
    audioReady = true;
    music();
  };
  // 소리 크기 막대: 끄는 동안 바로 반영하고, 손을 떼면 효과음/말소리로 들려준다
  root.addEventListener('input', (ev) => {
    const el = ev.target as HTMLInputElement;
    if (el.id === 'name') draftName = el.value;
    if (el.id === 'code') joinCode = el.value;
    const kind = el.dataset?.vol as VolKind | undefined;
    if (!kind) return;
    setVolume(kind, Number(el.value) / 100);
    const out = root.querySelector<HTMLOutputElement>(`[data-vol-out="${kind}"]`);
    if (out) out.textContent = el.value;
  });
  root.addEventListener('change', (ev) => {
    const kind = (ev.target as HTMLElement).dataset?.vol as VolKind | undefined;
    if (!kind || !soundOn()) return;
    if (kind === 'voice') void voice(isDhsApp() ? 'dh-line' : 'my_turn', 0.05);
    else if (kind === 'sfx') void sfx('pick');
  });
  addEventListener('scroll', () => closeTip() && render(), { passive: true, capture: true });
  addEventListener('resize', () => closeTip() && render());
  root.addEventListener('pointerdown', unlock, { once: true });
  root.addEventListener('keydown', unlock, { once: true });

  root.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && (ev.target as HTMLElement).id === 'code') void join();
  });

  // 방장 기기 새로고침 → 판 되살리기, 참가자 → 자리로 돌아가기
  async function resume() {
    if (!navigator.onLine || joinCode) return; // 초대 링크를 열면 예전 방으로 자동 이동하지 않는다.
    const hostCode = savedHostCode();
    let guestCode = '';
    try {
      guestCode = localStorage.getItem(guestKey) ?? '';
    } catch {
      /* 무시 */
    }
    if (!hostCode && !guestCode) return;
    try {
      const net = await getNet();
      if (!resumeAllowed || !navigator.onLine) return;
      if (hostCode) {
        const r = await HostRoom.resume(net, hostCode);
        if (!resumeAllowed || !navigator.onLine) {
          r?.detach();
          return;
        }
        if (r) return attach(r);
        saveHost(null);
      }
      if (guestCode) {
        const r = await GuestRoom.join(net, guestCode, load(NAME_KEY, '손님')).catch(() => null);
        if (!resumeAllowed || !navigator.onLine) {
          r?.detach();
          return;
        }
        if (r) return attach(r);
        try {
          localStorage.removeItem(guestKey);
        } catch {
          /* 무시 */
        }
      }
    } catch {
      /* 연결이 안 되면 첫 화면 */
    }
  }

  render();
  void resume();

  // 미리 보기: ?scene=0~9 로 귀인 등장 장면만 띄워 본다
  const sceneN = Number(params.get('scene'));
  if (params.has('scene') && sceneN >= 0 && sceneN <= 9) {
    nobleScene({ noble: sceneN < 5 ? `n-pair-${sceneN}` : `n-trio-${sceneN - 5}`, owner: '토리', mine: true });
  }
  // 미리 보기: ?court=jwa 로 측근 줄대기 장면만 띄워 본다 (대행수)
  const courtId = params.get('court');
  if (courtId) courtScene(courtId, '토리', true, 3);
}

initBreakAds();
