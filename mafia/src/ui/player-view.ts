import { diamondHtml, fileUi } from './diamond-view';
import { filePick } from '../game/diamond';
import { sightLabel, sightOpen, sightSheet } from './sight-view';
import { ghostTurn, pleaTalking, trialBpm, trialHtml } from './trial-view';
import { DAWN_LAND_MS, digOn, eventsOn, JUDGED_AT_MS, trialOn } from '../game/trial';
import { overlap, placeOf, saidBy, sightKey, withObject } from '../game/sight';
import { currentSpeech, speechHtml, watchSpeech } from './table-speech';
import { juniorRoles } from '../game/case-language';
import { soloLobby } from './case-desk';
import { guardHome } from './home';
import { makeOmenFlicker } from './omen-flicker';
import { GUIDE_HAND, guideDone, guideFaces, guideOn } from './first-guide';
import { roleArt, ART } from '../assets';
import { patchHtml } from './patch';
import { MansionAudio, type FolioSound } from '../audio/mansion';
import { DETECTIVE_KING } from '../game/guess';
import { roleDef, skillsOf } from '../game/roles';
import { canMarkSuspect } from '../game/suspect';
import type { Dossier, MafiaBoard, PlayerAction, PrivateState, PublicState } from '../game/types';
import { ROOM_ENDED } from '../sync/end-game';
import { forgetSeat, loadSavedSeat, rememberSeat, tabIdentity } from '../sync/identity';
import type { PlayerHandle } from '../sync/types';
import { ABSTAIN_TARGET, NIGHT_CONFIRM_TARGET, effectiveActKind, nightConfirmLabel, nightTitleOf, voteConfirmLabel } from './act';
import { ICON_NAMES, iconImage, seatIcon, faceHtml } from './icons';
import { ManualSession, closeManual, manualButtonHtml, manualDialogHtml, openManual, syncManualDialog } from './manual';
import {
  emptyNameUi,
  isNameSuccessNotice,
  NAME_SAVING,
  onNameCommitStart,
  onNameNotice,
  onNamePublic,
  onNameTyped,
  shownSeatName,
} from './name-commit';
import { EVENT_ICON, boardPocket, guessBoardHtml, replayHtml, rouletteSceneHtml, suspectMarksHtml } from './markup';
import { roleName } from '../game/roles';
import { cycleRain, mountRain, rainLabel } from './rain';
import { cycleGfx, gfxLabel } from '../gfx';
import { backdropHtml, runMosaic, sceneKey } from './scene';
import { dayLabel, esc, nightNumber, phaseLabel } from './text';
import { effectiveIcon, canAgreeNext, clockOf, defaultSeatName, HIDE_OPTIONS, SOLO_HIDES, RETIRED_ICONS, TALK_SPEEDS, talkSpeedOf, nextAgreeTally, MIN_PLAYERS, SAVED_MORNING_TEXT,
  nightHadShot, majorityNeed, NAME_MAX } from '../game/engine';

const HIDE_ICON = ['🧍', '🍽️', '🙇', '🪑'];
import { BOSS_WARNING } from '../game/directives';
import { nightPromptOf } from '../game/night';
import { newVersionBarHtml, reloadFresh, watchNewVersion } from './version-check';
import { PLEA_COOLDOWN_MS, pleading, SAY_COOLDOWN_MS, sayOptions, type SayOption, type SayPick } from '../game/chat';
import { CATCH_CODES, CLAIM_NAME, CLAIM_ROLES, ira } from '../game/bot-lines-claim';
import { catchFor, latestClaim, rolesInGame } from '../game/claims';
import { toLocal, cueElapsed, hostNow, seekAnimations } from '../clock';
import { dawnSound, judgedSound, CUT_MS, CUT_RELOAD_AT_MS, DayAmbience, ambienceHtml, chandelierHtml, cutsceneHtml, nightReelHtml, type CutExtra, type CutFace, type CutKind } from './cinema';
import { withGun } from './gun-icon';
import { notebookHtml, puzzleSlip } from './notebook';
import { lineSec, VOICE_LEAD_MS, clockLine, isFocusLine, planVoice, voiceSnap, type VoiceSnap } from '../voice/cues';
import { VoicePlayer } from '../voice/player';
import { loadFirebaseSettings } from '../sync/config';
import { rememberMafiaTicket } from './resume-card';

/** 이 단계가 되면 폰을 깨운다. */
const ALERT_PHASES = ['night', 'day', 'vote', 'ended'];

export const GAME_LEAVE_CONFIRM = '게임에서 나갈까요? 나는 이 방에서 완전히 빠지고 처음 화면으로 돌아갑니다. 게임은 남은 사람끼리 계속됩니다.';
export const LEAVE_CONFIRM = '이 방에서 나갈까요? 내 자리는 비워지고, 나는 처음 화면으로 돌아갑니다.';
/** 방장 기기가 응답하지 않아도 이 시간이 지나면 그냥 나간다. */
export const LEAVE_WAIT_MS = 1500;

export function mountPlayer(el: HTMLElement, player: PlayerHandle, initialCode: string | null, returning: boolean, home?: () => void, startSolo?: () => void, soloBrief?: () => { line: string; goal: string; done: boolean; fresh: boolean; clear: number[]; found: number[]; report: number | null } | null, startDiamond?: () => void): () => void {
  const ident = startSolo ? { token: '', key: '' } : tabIdentity();
  // 방장 참가 모드의 내 화면이면 나가기 대신 방장 메뉴의 '방 나가기'를 쓴다.
  const inHostSlot = el.hasAttribute('data-player-slot');
  const saved = startSolo ? null : loadSavedSeat();
  let code = (initialCode ?? saved?.code ?? '').replace(/\D/g, '').slice(0, 4);
  /** 이어하기 표에 적을 서버 주소(첫 화면에서 방이 아직 있는지 확인할 때 쓴다). 로컬 모드면 없다. */
  let resumeDbUrl: string | null = null;
  if (!startSolo) void loadFirebaseSettings()
    .then((settings) => {
      resumeDbUrl = settings?.databaseURL ?? null;
      remember();
    })
    .catch(() => undefined);
  /** 인터넷 연결 상태. 끊기면 화면 위에 안내 띠를 띄우고, 다시 이어지면 내 자리를 확인한다. */
  let online = true;
  const speech = watchSpeech(el);
  let speechUntil = 0;
  let pub: PublicState | null = null;
  let self: PrivateState | null = null;
  let dossier: Dossier | null = null;
  let board: MafiaBoard | null = null;
  let notice = '';
  let busy = false;
  let face: 'self' | 'board' = 'self';
  let shotPlayedFor = '';
  let cardOpen = false;
  /** 마피아 뒷조사 고르기 창이 열려 있는지. */
  let digOpen = false;
  /** 자리를 저절로 잡으려고 마지막으로 시도한 시각. */
  let autoSitAt = 0;
  let covered = false;
  let nameUi = emptyNameUi();
  let holdTimer = 0;
  let lastScene = '';
  let roleSeenKey = '';
  const savedLines=new Set<number>();
  /**
   * 누른 즉시 화면에 보여 주는 내 선택. 방장 기기가 받아 돌려주면(self에 같은 값) 지운다.
   * 예전에는 답이 올 때까지 화면이 멈춰 있어 반응이 느리게 느껴졌다.
   */
  let optimistic: { key: string; field: 'vote' | 'pick' | 'suspect'; target: number | null; at: number } | null = null;
  function phaseKey(): string {
    return pub ? `${pub.phase}:${pub.day}` : '';
  }
  function guess(field: 'vote' | 'pick' | 'suspect', actual: number | null | undefined): number | null {
    if (optimistic && optimistic.field === field && optimistic.key === phaseKey() && Date.now() - optimistic.at < 6000) return optimistic.target;
    return actual ?? null;
  }
  const myVote = () => guess('vote', self?.vote);
  const myPick = () => guess('pick', self?.pick);
  const mySuspect = () => guess('suspect', self?.suspect);
  /** 아직 방장 기기가 받지 않은 선택인지(카드에 '보내는 중' 표시). */
  function inFlight(field: 'vote' | 'pick' | 'suspect'): boolean {
    if (!optimistic || optimistic.field !== field || optimistic.key !== phaseKey()) return false;
    const actual = field === 'vote' ? self?.vote : field === 'pick' ? self?.pick : self?.suspect;
    return (actual ?? null) !== optimistic.target && Date.now() - optimistic.at < 6000;
  }
  function sendConfirm() {
    if (!self) return;
    confirmSentAt = Date.now();
    player.submit({ type: 'night', seat: self.seat, target: NIGHT_CONFIRM_TARGET });
  }
  /**
   * 밤 고르기·확인이 방장 기기에 닿지 않은 채 2초가 지나면 다시 보낸다(최대 2번).
   * 예전에는 보낸 것이 묻히면 6초 뒤 화면의 선택이 예전 것으로 되돌아갔다.
   */
  const RESEND_MS = 2000;
  const resendTimer = setInterval(() => {
    if (!pub || !self || pub.phase !== 'night' || self.ack != null || !self.alive) return;
    const now = Date.now();
    if (optimistic && optimistic.field === 'pick' && optimistic.key === phaseKey() && optimistic.target != null && (self.pick ?? null) !== optimistic.target) {
      if (resent < 2 && now - optimistic.at >= RESEND_MS * (resent + 1)) {
        resent += 1;
        player.submit({ type: 'night', seat: self.seat, target: optimistic.target });
      }
      return;
    }
    if (confirmAfterPick != null && (self.pick ?? null) !== confirmAfterPick) {
      // 고르기가 끝내 닿지 않았다: 확인을 접고 단추를 풀어 다시 고르게 한다(예전 선택을 확정하지 않는다).
      confirmAfterPick = null;
      busy = false;
      draw();
      return;
    }
    if (confirmSentAt && now - confirmSentAt >= RESEND_MS) {
      if (resent < 2) {
        resent += 1;
        sendConfirm();
      } else {
        // 두 번 다시 보내도 답이 없으면 단추를 풀어 직접 다시 누를 수 있게 한다.
        confirmSentAt = 0;
        busy = false;
        draw();
      }
    }
  }, 500);

  /** 기록창: 진행 해설·지난밤 일·내 조사 결과·AI 대화를 시간 순서로 모은다. */
  type FeedRow = { at: number; kind: 'sys' | 'me' | 'mark'; text: string };
  const feed: FeedRow[] = [];
  let lastFeedKey = '';
  let lastInvestigation = '';
  let lastPair = '';
  /** 고르자마자 확인을 누른 경우: 방장 기기가 내 고르기를 받은 뒤에 확인을 보낸다(순서가 뒤바뀌거나 묻히지 않게). */
  let confirmAfterPick: number | null = null;
  /** 방장 기기에 닿지 않은 밤 고르기·확인을 다시 보낸 횟수. */
  let resent = 0;
  let confirmSentAt = 0;
  function pushFeed(kind: FeedRow['kind'], text: string) {
    if (!text) return;
    const last = feed[feed.length - 1];
    if (last && last.text === text) return;
    feed.push({ at: Date.now(), kind, text });
    if (feed.length > 80) feed.splice(0, feed.length - 80);
  }
  /** 단계가 바뀌거나 결과 문장이 바뀌면 해설 줄을 남긴다. */
  /** 혼자 하기: 아침 쪽지로 결백이 밝혀진 자리. */
  let provenClear = new Set<number>();
  /** 경찰인 내가 밤에 찾아낸 마피아. 내 화면에만 표시한다. */
  let provenMafia = new Set<number>();
  // 첫 판 손가락 안내가 짚는 자리와 시작 시각.
  let guideKey = '';
  let guideSince = 0;
  let guideShown: number | null = null;
  let goSince = 0;
  let goShown = false;
  let praised = '';
  let lastLeftAt = 0;
  let lastOutcome = '';
  function noteProgress(state: PublicState) {
    const key = `${state.phase}:${state.day}`;
    if (key !== lastFeedKey) {
      lastFeedKey = key;
      // 할 일은 늘 위에 떠 있으므로, 대화창에는 때를 가르는 한 줄만 남긴다.
      if (state.phase !== 'lobby' && state.phase !== 'reveal' && !state.trial) pushFeed('mark', phaseLabel(state));
      if (state.phase === 'day' && state.morningText) pushFeed('sys', `🌙 밤사이: ${state.morningText}`);
      if (state.phase === 'day' && state.event && state.event.kind !== 'calm') pushFeed('sys', `${EVENT_ICON[state.event.kind]} 저택 이벤트 · ${state.event.name}: ${state.event.text}`);
      if (state.phase === 'day' && state.lastStand) pushFeed('sys', '💓 마지막 밤 카운트다운! 시민이 한 명만 더 줄면 마피아가 이길 수 있어요. 투표 시간은 절반입니다.');
      if (state.phase === 'vote' && state.trial) void 0;
      else if (state.phase === 'vote' && state.runoff) pushFeed('sys', `🔁 결선 투표! ${state.runoff.cands.map((i) => state.seats[i]?.name ?? '').join(', ')} 님 가운데 한 명을 고르세요.`);
      else if (state.phase === 'roulette') pushFeed('sys', '📢 마피아가 지령을 두 번 어겼어요. 러시안 룰렛!');
      if (state.phase === 'ended' && state.winReason) pushFeed('sys', state.winReason);
    }
    if (state.trial?.step === 'plea' && pub?.trial?.seat !== state.trial.seat) pushFeed('sys', `⚖️ ${state.seats[state.trial.seat]?.name ?? ''} 님이 ${state.trial.votes}표로 불빛 아래 섰습니다.`);
    // 결과 문장은 상태에 계속 남아 있으므로, 새로 바뀐 순간에만 한 번 적는다.
    if (state.outcome !== lastOutcome) {
      lastOutcome = state.outcome;
      if (state.outcome !== state.morningText) pushFeed('sys', state.outcome);
    }
    if (state.leftNote && state.leftNote.at !== lastLeftAt) {
      lastLeftAt = state.leftNote.at;
      pushFeed('sys', `🚪 ${state.leftNote.name} 님이 방을 나갔습니다.`);
    }
    if (state.phase === 'roulette' && state.roulette?.step === 'shot' && state.subcaption) pushFeed('sys', state.subcaption);
  }
  function feedRows(): Array<{ at: number; html: string }> {
    const rows = feed.map((row) => ({
      at: row.at,
      html: `<li class="log-${row.kind}">${esc(row.text)}</li>`,
    }));
    for (const button of el.querySelectorAll<HTMLElement>('.pin-talk[data-saved]')) savedLines.add(Number(button.dataset.at));
    for (const line of pub?.botTalk ?? []) {
      const seat = pub!.seats[line.seat];
      const pin = startSolo && line.seat && pub?.phase==='day' && !self?.spectate
        ? `<button class="pin-talk" data-file="pin-${line.seat}" data-at="${line.at}" aria-label="수첩에 저장" ${savedLines.has(line.at)?'disabled':''}>${savedLines.has(line.at)?'✓':'＋'}</button>` : '';
      rows.push({
        at: line.at,
        html: `<li class="log-talk ${line.obj ? 'is-obj' : ''} ${line.tag === 'fluster' ? 'is-fluster' : ''}">${pin}<img src="${seatIcon(seat, line.seat)}" alt=""><b>${esc(seat?.name ?? '')}</b> ${line.obj ? `<em class="obj-tag">${esc(line.obj)}</em> ` : ''}${esc(line.text)}</li>`,
      });
    }
    return rows.sort((a, b) => a.at - b.at).slice(-60);
  }
  // 전체화면 전환·회전 시 맨 아래를 따라가되, 지난 대화로 올려 둔 동안에는 움직이지 않는다.
  let followChat = true;
  const feedResize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(([entry]) => {
    if (followChat && entry) entry.target.scrollTop = entry.target.scrollHeight;
  });
  const df=fileUi();
  let sightUp = false;
  let sightMsg = '';
  let sightSentAt = 0;
  function showSight(open: boolean) {
    sightUp = open;
    sightMsg = '';
    draw();
    const sheet = el.querySelector<HTMLElement>('.si-body');
    if (sheet) sheet.scrollTop = 0;
  }
  function caseButton() {
    if (pub?.sight && self && !covered && sightOpen(pub)) {
      return `<button type="button" class="tiny si-open" data-act="si-open">${sightLabel(pub, self)}</button>`;
    }
    if (!startSolo || !pub || pub.phase==='ended' || covered || pub.blackout || pub.revenge) return '';
    const label=self?.spectate?'마지막 추리':pub.phase==='day'?(pub.hearing==='open'?'수첩 · 반박':soloBrief?.()?.fresh?'새 쪽지!':'사건 수첩'):'';
    return label ? '<button type="button" data-file="desk" class="tiny case-open">'+label+'</button>' : '';
  }
  /** 대사창 아래 AI 대사 속도(방장이 참가하는 폰에서만. 교실 화면 방장은 TV 쪽에서 바꾼다). */
  function logSpeedHtml(): string {
    if (!inHostSlot || !pub || pub.phase === 'lobby' || (startSolo && pub.phase==='ended') || pub.config.soloLevel==='easy') return '';
    const now = talkSpeedOf(pub.config);
    // 자주 쓰지 않는 기능이라 기록 머리줄의 작은 단추 하나로: 누를 때마다 다음 속도로 넘어간다.
    const list = [...TALK_SPEEDS] as number[];
    const next = list[(Math.max(0, list.indexOf(now)) + 1) % list.length];
    return `<button type="button" class="tiny log-speed-btn" data-act="log-speed" data-speed="${next}" aria-label="AI 대사 속도 ${now}배, 누르면 ${next}배" title="AI 대사 속도">대화 속도 ${now}배</button>`;
  }
  /** 화면 전체를 덮는 연출(밤의 경고·유령 선고)과 작은 경고창. 시간이 지나거나 누르면 사라진다. */
  let omen: { kind: 'night' | 'ghost' | 'danger'; until: number } | null = null;
  let omenTimer = 0;
  let wasDanger = false;
  // 좁은 화면에서는 답을 고르는 동안에만 선택지 세 줄을 펼친다.
  const compactTalk = window.matchMedia('(max-height: 660px), (orientation: portrait) and (max-height: 1150px)');
  let repliesOpen: boolean | null = null;
  let reading = false;
  const showReplies = () => repliesOpen ?? !compactTalk.matches;
  const resizeTalk = () => {
    if (pub?.phase === 'day') draw();
  };

  /**
   * 낮 토론 채팅: 대사 세 가지 가운데 하나를 골라 말한다. 한 번 말하면 5초 쉰다.
   * 선택지는 내가 말했거나, 누가 내게 말을 걸었거나, 대화가 몇 줄 흘렀을 때만 바뀐다(누르려는 순간 바뀌지 않게).
   */
  let saidAt = 0;
  let sayOpts: SayOption[] = [];
  let sayKey = '';
  function sayWait(): number {
    // 이 기기에서 누른 시각으로만 잰다(방장 기기와 시계가 달라도 5초가 5초이게). 방장 쪽에서도 한 번 더 막는다.
    return Math.max((pub && self && pleading(pub, self.seat) ? PLEA_COOLDOWN_MS : SAY_COOLDOWN_MS) - (Date.now() - saidAt), 0);
  }
  /** 최후의 변론 화면. 불빛 아래 선 사람에게는 할 말을, 나머지에게는 고를 두 가지를 준다. */
  let trialKey = '';
  const trialPulse = () => (pub?.trial ? `${pleaTalking(pub, hostNow())}:${sayWait() > 0}` : '');
  function trialLayer(): string {
    trialKey = trialPulse();
    if (!pub?.trial || !self?.joined || cut || needsRoleCheck()) return '';
    if (pleading(pub, self.seat)) {
      const said = (pub.botTalk ?? []).filter((line) => line.seat === self!.seat && line.key === `reveal:${pub!.day}`).length;
      const key = `plea:${pub.roomCode}:${pub.day}:${said}`;
      if (key !== sayKey || !sayOpts.length) {
        sayKey = key;
        sayOpts = sayOptions(pub, self.seat, { mark: self.suspect });
      }
    }
    return trialHtml(pub, hostNow(), { self, vote: myVote(), options: sayOpts, waitMs: sayWait() });
  }
  function sayBar(): string {
    if (!pub || !self || pub.phase !== 'day' || !self.alive || self.spectate) return '';
    const me = self.seat;
    const today = (pub.botTalk ?? []).filter((line) => line.key === `day:${pub!.day}`);
    const mine = today.filter((line) => line.seat === me).length;
    const hitAt = [...today].reverse().find((line) => line.to === me && line.seat !== me)?.at ?? 0;
    const hintKey = self.sayHint ? `${self.sayHint.code}:${self.sayHint.to}:${self.sayHint.x}` : '';
    const key = `${pub.roomCode}:${pub.day}:${mine}:${hitAt}:${Math.floor(today.length / 4)}:${mySuspect() ?? ''}:${hintKey}:${soloBrief?.()?.clear.length ?? 0}:${soloBrief?.()?.report ?? ''}`;
    if (key !== sayKey || !sayOpts.length) {
      sayKey = key;
      const report = soloBrief?.()?.report ?? null;
      const inv = report != null ? { target: report, mafia: true } : self.role === 'police' && self.investigation ? { target: self.investigation.seat, mafia: self.investigation.mafia } : null;
      sayOpts = sayOptions(pub, me, { mark: mySuspect(), inv, hint: self.sayHint ?? null, clear: soloBrief?.()?.clear });
      // 내가 찾아낸 마피아는 맨 위에서 빛난다. 다른 말에 섞여 놓치지 않게.
      if (startSolo) sayOpts.sort((a, b) => Number(b.kind === 'police-mafia') - Number(a.kind === 'police-mafia'));
    }
    if (!sayOpts.length) return '';
    const wait = sayWait();
    const easy = pub.config.soloLevel === 'easy';
    const open = showReplies();
    const report = startSolo && sayOpts.some(opt => opt.kind === 'police-mafia');
    const hearing = startSolo && pub.hearing === 'open' && !pub.blackout && !pub.revenge;
    return `<section class="say-bar ${wait > 0 ? 'is-wait' : ''}" data-say-bar aria-label="말하기">
      ${easy?'':trustHtml()}
      <h3>
        <button type="button" class="reply-toggle" data-act="toggle-replies" aria-expanded="${open}" aria-controls="say-options">${open ? '말하기 ▾' : report ? '조사 결과 ▴' : '말하기 ▴'}</button>
        ${hearing ? '<button type="button" class="trial-link" data-file="hearing">내 반박</button>' : ''}
        <button ${easy?'hidden':''} type="button" class="claim-toggle ${claimOpen ? 'is-on' : ''}" data-act="claim-open" aria-expanded="${!!claimOpen}">직업 밝히기·거짓말 잡기</button>
        <small data-say-wait>${wait > 0 ? `${Math.ceil(wait / 1000)}초 뒤에` : ''}</small>
      </h3>
      <div id="say-options" ${open ? '' : 'hidden'}>
        ${sayOpts.map((opt, i) => `<button type="button" class="say-opt ${startSolo && opt.kind === 'police-mafia' ? 'is-key' : ''}" data-act="say" data-say="${i}" ${wait > 0 ? 'disabled' : ''}><em>${esc(opt.label)}</em><span>${esc(opt.text)}</span></button>`).join('')}
      </div>
    </section>`;
  }

  /** 직업 밝히기(참말이든 거짓말이든)와 거짓말 잡기. 고르면 바로 말한다. 아래에서 올라오는 창으로 띄운다. */
  let claimOpen: false | 'menu' | 'police' = false;
  let notebookOpen = false;
  /** 같이 하기: 소리·도움말·나가기를 모은 메뉴 창. */
  let menuOpen = false;
  /** 유령의 눈: 떠난 사람이 탁자에서 모두의 직업을 본다. 옆 사람에게 보이지 않게 누를 때만 켠다. */
  let ghostEye = false;
  /** 눈을 뜨면 마지막 한 표가 사라진다. 누르기 전에 한 번 묻는다. */
  let eyeAsk = false;
  /** 모두의 직업을 봐도 되는지. 재판이 있는 판에서는 표를 버리고 눈을 뜬 유령만 본다. */
  const eyeOpen = () => !self?.ghost || self.ghost.eye;
  function eyeAskHtml(): string {
    if (!eyeAsk || !self?.ghost || self.ghost.eye || cut) return '';
    const vote = self.ghost.vote === 'ready';
    return `<div id="pop-eye" class="notice-veil tone-vote" role="alertdialog" aria-modal="true">
      <div class="notice-card"><p class="nt-title">유령의 눈을 뜰까요?</p>
        <p class="nt-big">모두의 진짜 직업이 보여요.</p>
        <p class="nt-line">${vote ? '대신 <b>마지막 한 표</b>가 사라지고,' : '대신'} 밤마다 의심 가는 사람을 짚는 일도 끝나요.</p>
        <div class="defense-buttons"><button type="button" class="primary" data-act="eye-no">${vote ? '표를 지킬래요' : '계속 맞혀 볼래요'}</button><button type="button" data-act="eye-yes">눈을 뜰래요</button></div>
      </div></div>`;
  }
  let puzzleId: number | null = null;
  /** 퍼즐 창이 떠 있는 동안 온 안내(틀린 답 등). 창 뒤가 아니라 퍼즐 창 안에 보여 준다. */
  let puzzleMsg = '';
  function claimSheet(): string {
    if (!claimOpen || !pub || !self || (pub.phase !== 'day' && !pleading(pub, self.seat)) || !self.alive || self.spectate) return '';
    return `<div class="claim-veil" data-act="claim-close"><div class="claim-sheet" role="dialog" aria-label="직업 밝히기 · 거짓말 잡기">
      <button type="button" class="pop-x" data-act="claim-close" aria-label="닫기">✕</button>
      ${claimPanel(sayWait() > 0)}
    </div></div>`;
  }
  function claimPanel(waiting: boolean): string {
    if (!pub || !self) return '';
    const dis = waiting ? 'disabled' : '';
    const others = pub.seats.map((seat, i) => ({ seat, i })).filter(({ seat, i }) => seat.joined && seat.alive && i !== self!.seat);
    if (claimOpen === 'police') {
      const rows = others
        .map(({ seat, i }) => `<li><span>${esc(seat.name)}</span><button type="button" data-act="claim-police" data-v="${i}" data-m="1" ${dis}>마피아였다</button><button type="button" data-act="claim-police" data-v="${i}" data-m="0" ${dis}>시민이었다</button></li>`)
        .join('');
      return `<div class="claim-panel">
        <p class="cp-title">경찰이라고 밝히기</p>
        <button type="button" class="cp-role" data-act="claim-role" data-v="0" ${dis}>${startSolo ? '🔍' : `<img src="${ART.roles.police}" alt="">`} 경찰이라고만 말하기</button>
        <p class="cp-sub">조사 결과도 말하기 (지어내도 돼요)</p>
        <ul class="cp-results">${rows}</ul>
        <button type="button" class="cp-back" data-act="claim-open" data-v="menu">← 뒤로</button>
      </div>`;
    }
    const icon: Record<string, string> = { police: '🔍', doctor: '💉', lawyer: '⚖️', detective: '🕵️', avenger: '🔥', citizen: '🙂' };
    const roles = rolesInGame(pub)
      .map((role) => `<button type="button" class="cp-role" data-act="claim-role" data-v="${CLAIM_ROLES.indexOf(role)}" ${dis}>${startSolo ? icon[role] : `<img src="${ART.roles[role]}" alt="">`} ${CLAIM_NAME[role]}${role === 'police' ? ' …' : ''}</button>`)
      .join('');
    const liars = others
      .map(({ seat, i }) => ({ seat, i, said: latestClaim(pub!, i) }))
      .filter((row) => row.said)
      .map(({ seat, i, said }) => `<button type="button" class="cp-catch" data-act="claim-catch" data-v="${i}" ${dis}>${esc(seat.name)} <small>${ira(CLAIM_NAME[said!.role])} 함</small></button>`)
      .join('');
    const mine = latestClaim(pub, self.seat);
    return `<div class="claim-panel">
      <p class="cp-title">내 직업 밝히기 <small>거짓말도 돼요${mine ? ` · 지금까지: ${CLAIM_NAME[mine.role]}` : ''}</small></p>
      <div class="cp-roles">${roles}</div>
      <p class="cp-title">거짓말 잡기 <small>직업을 밝힌 사람</small></p>
      ${liars ? `<div class="cp-catches">${liars}</div>` : '<p class="cp-empty">아직 직업을 밝힌 사람이 없어요.</p>'}
    </div>`;
  }
  /** 신뢰도 게이지: 대화 흐름에 맞는 말을 고를수록 오르고, 오를수록 AI가 내 말을 믿는다. */
  let trustSeen: { v: number; delta: number; at: number } | null = null;
  function trustHtml(): string {
    if (!pub || !self) return '';
    const v = Math.round(pub.trust?.[self.seat] ?? 50);
    if (!trustSeen) trustSeen = { v, delta: 0, at: 0 };
    else if (trustSeen.v !== v) trustSeen = { v, delta: v - trustSeen.v, at: Date.now() };
    const fresh = trustSeen.delta !== 0 && Date.now() - trustSeen.at < 2600;
    const tier = v >= 80 ? '명탐정' : v >= 62 ? '믿음직함' : v >= 40 ? '보통' : v >= 22 ? '의심받음' : '늑대소년';
    return `<div class="trust" aria-label="신뢰도 ${v}">
      <span>신뢰도</span><i class="trust-bar" role="meter" aria-label="신뢰도" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><b style="--trust:${v}%"></b></i><em>${v} · ${tier}</em>
      ${fresh ? `<strong class="trust-delta ${trustSeen.delta > 0 ? 'is-up' : 'is-down'}">${trustSeen.delta > 0 ? '+' : ''}${trustSeen.delta}</strong>` : '<strong class="trust-delta"></strong>'}
    </div>`;
  }

  /** 5초가 지나면 버튼을 다시 연다(시계와 함께 0.2초마다 본다). */
  function paintSay() {
    const bar = el.querySelector<HTMLElement>('[data-say-bar]');
    if (!bar) return;
    const wait = sayWait();
    if (bar.classList.contains('is-wait') !== wait > 0) {
      draw();
      return;
    }
    const note = bar.querySelector<HTMLElement>('[data-say-wait]');
    if (note && wait > 0) note.textContent = `${Math.ceil(wait / 1000)}초 뒤에`;
  }

  /** 변호사: 추방될 사람을 최후의 변론으로 살릴지 묻는 창. */
  function defenseHtml(): string {
    const ask = self?.lawyer?.ask;
    if (!pub || !self || !ask || pub.phase !== 'reveal' || !pub.defense) return '';
    return `<div id="pop-defense-${pub.day}" class="notice-veil tone-vote" role="alertdialog" aria-modal="true" data-defense>
      <div class="notice-card"><p class="nt-title">⚖️ 변호사의 선택</p>
        ${
          ask.target === self.seat
            ? `<p class="nt-big">당신이 추방되려 합니다!</p>
        <p class="nt-line">변호사인 당신은 한 판에 한 번, 스스로를 변호해 살아남을 수 있어요. 이번에 쓰면 다음엔 아무도 못 살려요.</p>`
            : `<p class="nt-big">${esc(ask.name)} 님이 추방되려 합니다.</p>
        <p class="nt-line">변호사인 당신은 한 판에 한 번, 이 사람을 살릴 수 있어요. 마피아일 것 같으면 그냥 두세요.</p>`
        }
        ${pub.config.soloLevel==='easy'?'<p class="nt-line">천천히 골라요.</p>':`<p class="nt-line">남은 시간 <b data-clock-defense>${Math.max(0, Math.ceil((pub.defense.endsAt - hostNow()) / 1000))}</b>초</p>`}
        <div class="defense-buttons">
          <button type="button" class="primary" data-act="defense-save">${ask.target === self.seat ? '나를 변호하기' : '변호해서 살리기'}</button>
          <button type="button" data-act="defense-pass">그냥 두기</button>
        </div></div></div>`;
  }

  /** 복수의 화신: 쓰러진 본인은 3초 안에 데려갈 사람을 고르고, 나머지는 숨죽여 지켜본다. */
  let revengeSent = '';
  function revengeHtml(): string {
    const r = pub?.revenge;
    if (!pub || !self || !r || r.endsAt <= 0) return '';
    const key = `${pub.day}:${r.seat}`;
    const left = Math.max(0, Math.ceil((r.endsAt - hostNow()) / 1000));
    const name = esc(pub.seats[r.seat]?.name ?? '');
    if (self.revengeAsk && revengeSent !== key) {
      const cards = pub.seats
        .map((seat, i) => (seat.joined && seat.alive && i !== self!.seat ? `<button type="button" class="nv-seat" data-act="revenge" data-v="${i}"><img src="${seatIcon(seat, i)}" alt=""><span>${esc(seat.name)}</span></button>` : ''))
        .join('');
      return `<div id="pop-revenge-${key}" class="notice-veil revenge-veil is-mine" role="alertdialog" aria-modal="true">
        <div class="notice-card"><p class="nt-title">🔥 복수할 시간!</p>
          ${pub.config.soloLevel==='easy'?'<p class="nt-big">천천히 한 명을 골라요.</p>':`<p class="nt-big"><b data-clock-revenge>${left}</b>초</p>
          <p class="nt-line">함께 떠날 한 명을 누르세요.</p>`}
          <div class="nv-grid revenge-grid">${cards}</div>
        </div></div>`;
    }
    return `<div id="pop-revenge-${key}" class="notice-veil revenge-veil" role="alert" aria-live="assertive">
      <div class="notice-card"><p class="nt-title">🔥 복수의 화신</p>
        <p class="nt-big">${name} 님이 길동무를 고릅니다…</p>
        <p class="nt-line"><b data-clock-revenge>${left}</b>초</p>
      </div></div>`;
  }

  /**
   * 정전 창. 마피아(2명 이상)는 겨눌 사람, 나머지는 몸짓 넷 중 하나. 제목·테두리·칸 모양은 같아서
   * 어둠 속에서 옆 사람 화면을 봐도 구분하기 어렵다. 불이 들어오면 2초 동안 깜빡이다 사라진다.
   */
  function blackoutHtml(): string {
    const b = pub?.blackout;
    if (!pub || !b || pub.phase !== 'day') return '';
    const veil = `<div class="blackout-veil" aria-hidden="true"></div>`;
    const mine = self?.blackout;
    if (!self || !mine || !pub.seats[self.seat]?.alive) return veil;
    const light = b.state === 'light';
    const tiles =
      mine.mode === 'aim'
        ? pub.seats
            .map((seat, i) => {
              if (!seat.joined || !seat.alive || i === self!.seat || myFellows().some((f) => f.seat === i)) return '';
              return `<button type="button" class="bo-tile ${mine.pick === i ? 'is-on' : ''}" data-act="blackout" data-v="${i}"><img src="${seatIcon(seat, i)}" alt=""><span>${esc(seat.name)}</span></button>`;
            })
            .join('')
        : (mine.noise ? SOLO_HIDES : HIDE_OPTIONS).map((label, i) => `<button type="button" class="bo-tile ${mine.hide === i ? 'is-on' : ''}" data-act="blackout" data-v="${i}">${mine.noise ? `<img src="${ART.hides[i]}" alt="">` : `<b aria-hidden="true">${HIDE_ICON[i]}</b>`}<span>${label}</span></button>`).join('');
    // 마피아와 시민이 같은 창으로 보이게: 큰 경고 문구는 모두 같고, 마피아 요령은 작은 글씨로만.
    const steps = mine.noise?.map((i) => SOLO_HIDES[i]!.split(' ')[0]).join('·');
    const alarm = light ? '불이 다시 들어왔어요.' : steps ? `${steps} 쪽에서 구두 소리가 들려요!` : '마피아가 암살을 시도합니다. 빨리 몸을 피하세요!';
    const hint =
      mine.mode === 'aim'
        ? light
          ? '지금 누르면 총이 보여 들켜요.'
          : '같은 편 모두 같은 사람을 고르면 총이 나가요.'
        : light
          ? ''
          : !steps ? '숨을 곳을 고르세요.' : mine.hide == null ? '소리가 안 나는 곳에 숨어요.' : `${SOLO_HIDES[mine.hide]}에 숨었어요. 숨을 참아요….`;
    return `${veil}<div class="blackout-card ${light ? 'is-light' : ''}" role="alertdialog" aria-label="정전">
      <p class="bo-title">💡 정전!</p>
      <p class="bo-alarm">${alarm}</p>
      <div class="bo-grid ${steps ? 'is-place' : ''}">${tiles}</div>
      ${hint ? `<p class="bo-line">${hint}</p>` : ''}
    </div>`;
  }

  let lastObjAt = 0;
  let objStamp: { text: string; name: string; until: number } | null = null;
  function stampHtml(): string {
    if (!objStamp || objStamp.until < Date.now()) return '';
    return `<div class="obj-stamp" aria-live="assertive"><b>${esc(objStamp.text)}</b><small>${esc(objStamp.name)}</small></div>`;
  }

  /** 투표 결과 팝업 안: 나를 찍은 사람(나만 본다). key = 'vote:날짜'. */
  function myVotersHtml(key: string): string {
    const day = Number(key.split(':')[1]);
    const mine = self?.votedBy;
    if (!mine || mine.day !== day) return '';
    return mine.names.length
      ? `<p class="nt-mine">🔒 나를 찍은 사람: <b>${mine.names.map(esc).join(', ')}</b></p>`
      : '<p class="nt-mine">🔒 나를 찍은 사람은 없어요.</p>';
  }

  /** 정전 예고 깜빡임. */
  const omenFlicker = makeOmenFlicker(el);
  /** 죽음 컷신(밤 총성·투표로 떠남). 몇 초 뒤 저절로 닫히고, 누르면 바로 닫힌다. */
  let cut: { kind: CutKind; pick: number; line: string; until: number; startAt: number; gone: CutFace[]; extra: CutExtra } | null = null;
  let cutTimer = 0;
  /**
   * 컷신은 단계가 바뀐 때(방장 시계)부터 정해진 시간만큼 튼다. 이 기기가 늦게 받았으면 그만큼 지난 장면에서 합류하고,
   * 거의 끝났으면 틀지 않는다. 그래서 느린 기기 때문에 다른 사람이 기다리거나 장면이 어긋나지 않는다.
   * @returns 이미 지난 시간(ms). 소리를 맞추는 데 쓴다. 틀지 않았으면 -1
   */
  function showCut(kind: CutKind, pick: number, line: string, ms = CUT_MS[kind], startedAt?: number, gone: CutFace[] = [], extra: CutExtra = {}): number {
    const elapsed = cueElapsed(startedAt, hostNow(), ms + 4000);
    if (elapsed > ms - 500) return -1;
    const left = ms - elapsed;
    audio.cancelCut();
    cut = { kind, pick, line, until: Date.now() + left, startAt: hostNow() - elapsed, gone, extra };
    window.clearTimeout(cutTimer);
    cutTimer = window.setTimeout(endCut, left + 30);
    return elapsed;
  }
  /** 장면이 끝났거나 건너뛰었다. 떠난 사람에게는 이때 유령 선고가 뜬다(장면보다 먼저 뜨면 누군지 새어 나간다). */
  let ghostNext = false;
  let dayNext = false;
  function endCut() {
    cut = null;
    window.clearTimeout(cutTimer);
    if (ghostNext) {
      ghostNext = false;
      showOmen('ghost', 9000);
    } else if (dayNext && pub?.phase === 'day') {
      showBanner('💬 낮 · 토론 시간', self?.alive ? '이야기하고 의심 가는 사람에게 ?를 붙이세요' : '유령은 조용히 지켜봐요', 'day');
    }
    dayNext = false;
    draw();
  }
  /** 방금 떠난 사람들의 초상화. 컷신에서 '누가' 떠나는지 얼굴로 보여 준다. */
  function goneFaces(before: PublicState, after: PublicState): CutFace[] {
    return after.seats.flatMap((seat, i) => (seat?.joined && before.seats[i]?.alive && !seat.alive ? [{ src: seatIcon(seat, i), name: seat.name }] : []));
  }
  /** 아침 장면의 얼굴들: 밤이 시작될 때 살아 있던 모두. 불빛이 이 가운데 한 사람 앞에서 멈춘다. */
  function crowdOf(before: PublicState, after: PublicState) {
    return after.seats.flatMap((seat, i) => (seat?.joined && before.seats[i]?.alive ? [{ src: seatIcon(seat, i), name: seat.name, gone: !seat.alive }] : []));
  }
  function cutHtml(): string {
    if (!cut || cut.until <= Date.now()) return '';
    return cutsceneHtml(cut.kind, cut.pick, cut.line, cut.gone, cut.extra);
  }
  /**
   * 지나치면 안 되는 안내는 팝업으로 띄운다. '확인'을 눌러야 닫힌다.
   * 밤사이 일(dawn)·투표 결과(vote)·두목의 지령(boss)·위험 경고(danger).
   * 내용은 그릴 때마다 지금 상태로 만들고, 투표 결과만 그 순간 값을 담아 둔다.
   */
  type Notice = { key: string; kind: 'dawn' | 'vote' | 'boss' | 'danger'; outcome?: string; counts?: Array<{ seat: number; count: number }>; gone?: CutFace[]; need?: number };
  let notices: Notice[] = [];
  const shownNotices = new Set<string>();
  function pushNotice(item: Notice) {
    if (shownNotices.has(item.key)) return;
    shownNotices.add(item.key);
    notices.push(item);
    if (notices.length > 4) notices = notices.slice(-4);
  }
  /** 직업 카드를 뒤집었는지(게임마다 처음엔 뒷면). */
  let roleFlipped = '';
  /** 나가기 확인 팝업: null이면 닫힘, 'ask'이면 묻는 중, 'going'이면 나가는 중. */
  let leaveStep: null | 'ask' | 'going' = null;
  const offHome = inHostSlot ? null : guardHome(el, () => {
    if (!self?.joined) return null;
    return pub?.phase === 'lobby' ? LEAVE_CONFIRM : GAME_LEAVE_CONFIRM;
  }, exitRoom);
  /** X로 접어 둔 밤 화면·개표 팝업(그날 번호). */
  let nightHidden = -1;
  /** 서버에 더 새 버전이 올라왔는지. */
  let newVersion = false;
  let flipAt = 0;
  /** 지난번에 그린 팝업 층(같으면 DOM을 다시 만들지 않는다). */
  let lastLayer = '';
  const letterBorn = new Map<string, number>();
  /** 단계가 바뀔 때 탁자 위에 잠깐 크게 띄우는 안내. */
  let banner: { title: string; line: string; tone: string; until: number } | null = null;
  let bannerTimer = 0;
  function showBanner(title: string, line: string, tone: string) {
    banner = { title, line, tone, until: Date.now() + 2800 };
    window.clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(() => {
      banner = null;
      draw();
    }, 2850);
  }
  function phaseBannerHtml(): string {
    if (!banner || banner.until <= Date.now()) return '';
    return `<div class="phase-banner tone-${banner.tone}" role="status"><b>${esc(banner.title)}</b><span>${esc(banner.line)}</span></div>`;
  }
  function showOmen(kind: 'night' | 'ghost' | 'danger', ms: number) {
    // 유령 선고는 다른 연출에 덮이지 않는다.
    if (omen?.kind === 'ghost' && kind !== 'ghost' && omen.until > Date.now()) return;
    omen = { kind, until: Date.now() + ms };
    window.clearTimeout(omenTimer);
    omenTimer = window.setTimeout(() => {
      omen = null;
      draw();
    }, ms + 30);
  }
  function omenHtml(): string {
    if (!omen || omen.until <= Date.now()) return '';
    if (omen.kind === 'night') {
      return `<div id="pop-omen-night" class="omen omen-night" style="--omen-art:url('${ART.omenNight}')" data-omen="night" data-act="omen-close" role="alert">
        <p class="omen-big">마피아가 희생자를<br>물색하고 있습니다…</p>
        <p class="omen-sub">쉿. 소리 내지 말고, 각자 화면만 보세요.</p>
      </div>`;
    }
    if (omen.kind === 'ghost') {
      return `<div id="pop-omen-ghost" class="omen omen-ghost" style="--omen-art:url('${ART.omenGhost}')" data-omen="ghost" data-act="omen-close" role="alert">
        <button type="button" class="pop-x" data-act="omen-close" aria-label="닫기">✕</button>
        <p class="omen-big">쉿…</p>
        <p class="omen-mid">당신은 이제 아무 말도 하지 못하는<br><b>유령</b>입니다….</p>
        <p class="omen-sub">말하거나 손짓하면 안 됩니다. 조용히 지켜보세요.</p>
        ${self?.ghost?.vote === 'ready' ? '<p class="omen-gift"><b>하지만 마지막 한 표가 남아 있어요.</b>재판에서 딱 한 번, 살릴지 내보낼지 던질 수 있어요.</p>' : ''}
      </div>`;
    }
    return `<div class="omen-pop" data-omen="danger" data-act="omen-close" role="alert">
      <b>위험합니다!</b>
      <span>내 아이콘에 의심 마크가 ${pub?.suspectCounts?.[self?.seat ?? -1] ?? 3}개입니다. 의심을 털어 내세요.</span>
    </div>`;
  }
  const seenRole = () => {
    try {
      return sessionStorage.getItem('mafia-role-seen') ?? '';
    } catch {
      return roleSeenKey;
    }
  };
  const markRoleSeen = (key: string) => {
    roleSeenKey = key;
    try {
      sessionStorage.setItem('mafia-role-seen', key);
    } catch {
      /* 사생활 보호 모드 */
    }
  };
  const manual = new ManualSession();
  const PHONE_MUTE = 'mafia-phone-muted';
  const PHONE_VOICE_KEY = 'mafia-phone-voice';
  const audio = new MansionAudio();
  // 낮 토론 중 바람·창문·접시 소리와 흔들림. 흔들림 표시는 <html>에 붙인다(다시 그려도 안 지워지게).
  const ambience = new DayAmbience(audio, () => document.documentElement, () => phoneMuted);
  let phoneMuted = localStorage.getItem(PHONE_MUTE) === '1';
  let phoneVoice = localStorage.getItem(PHONE_VOICE_KEY) !== '0';
  audio.setVolume(0.85);
  audio.setMuted(phoneMuted);
  const voice = new VoicePlayer((on) => audio.setDuck(on), audio);
  voice.setEnabled(phoneVoice);
  let voicePrev: VoiceSnap | null = null;
  let voiceClock: number | null = null;

  const folioSound=(event:Event)=>{
    if(phoneMuted) return;
    audio.wake();
    audio.cue((event as CustomEvent<FolioSound>).detail);
  };
  const preloadBook=()=>{if(!phoneMuted) audio.wake();};
  if(startSolo) {
    document.addEventListener('mafia-folio',folioSound);
    el.addEventListener('pointerdown',preloadBook,{once:true});
  }
  const onClick = (event: Event) => {
    audio.wake();
    voice.unlock();
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-view], [data-act], [data-seat-pick], [data-icon], [data-target], [data-suspect], [data-seat-card]');
    if (!target) return;
    if(target.dataset.act==='df-start'){audio.cue('start');startDiamond?.();return;}
    if(pub?.file&&self&&target.dataset.act?.startsWith('df-')){
      const act=target.dataset.act.slice(3),v=Number(target.dataset.v);
      df.msg='';
      if(act==='do'){
        if(df.previous===v&&Date.now()-df.stamp<300)return;
        df.previous=v;df.stamp=Date.now();
        const pick=filePick(pub,v);
        player.revealSlip(pick.id,pick.choice);
        df.tool=-1;
        audio.cue(v>=130&&v<=151?'ballot':'write');
      }else{
        if(act==='tab'){df.tab=v;if(v===3)df.panel=0;}
        if(act==='panel')df.panel=v;
        if(act==='tool')df.tool=df.tool===v?-1:v;
        if(act==='open'||act==='close')df.open=act==='open';
        if(act==='focus')df.focus=v;
        if(act==='frame'){df.frame=v;df.manual=true;}
        audio.cue(act==='open'?'flip':'folio');
      }
      draw();
      const panel=el.querySelector<HTMLElement>('.df-scroll');
      if(panel&&act!=='tool'&&act!=='focus')panel.scrollTop=0;
      if(act==='tool')panel?.querySelector('.df-chosen + .df-grid, .df-grid:has(.df-person)')?.scrollIntoView({block:'nearest'});
      if(act==='focus')panel?.querySelector('.df-scroll>.df-person')?.previousElementSibling?.scrollIntoView({block:'start'});
      return;
    }
    if (target.dataset.act === 'si-close') return showSight(false);
    if (pub?.sight && self && sightOpen(pub)) {
      if (target.dataset.act === 'si-open') {
        audio.cue('folio');
        return showSight(true);
      }
      if (target.dataset.act === 'si-tell') {
        if (Date.now() - sightSentAt < 1200) return;
        sightSentAt = Date.now();
        sightMsg = '원탁에 전하는 중…';
        audio.cue('piece');
        draw();
        player.revealSlip(sightKey(pub.sight, pub.day), Number(target.dataset.choice));
        return;
      }
    }
    if (target.dataset.act === 'flip-role') {
      if (roleFlipped === gameKey()) return;
      audio.cue('flip');
      roleFlipped = gameKey();
      flipAt = Date.now();
      // 지금 카드를 그대로 두고 뒤집는 연출을 보여 준 뒤 앞면 화면으로 다시 그린다.
      el.querySelector('[data-role-modal]')?.classList.add('is-flipped');
      window.setTimeout(draw, 780);
      try {
        navigator.vibrate?.(30);
      } catch {
        /* 진동을 지원하지 않는 기기 */
      }
      return;
    }
    if (target.dataset.act === 'role-seen') {
      if (roleFlipped !== gameKey()) return;
      markRoleSeen(gameKey());
      if (pub?.sight && sightOpen(pub) && !target.classList.contains('pop-x')) sightUp = true;
      cardOpen = false;
      draw();
      if(startSolo) el.querySelector<HTMLButtonElement>('[data-file="desk"]')?.click();
      return;
    }
    if (target.dataset.act === 'night-hide') {
      nightHidden = pub?.day ?? -1;
      draw();
      return;
    }
    if (target.dataset.act === 'night-show') {
      nightHidden = -1;
      draw();
      return;
    }
    if (target.dataset.act === 'reload-new') {
      reloadFresh();
      return;
    }
    if (target.dataset.act === 'notice-ok') {
      notices = notices.slice(1);
      draw();
      return;
    }
    if (target.dataset.act === 'agree-next') {
      const mine = self && pub ? pub.nextReady?.[self.seat] === true : false;
      player.setReady(!mine);
      return;
    }
    if (target.dataset.act === 'menu-open') {
      menuOpen = true;
      draw();
      return;
    }
    if (target.dataset.act === 'menu-close') {
      // 창 안을 누른 것은 닫기가 아니다.
      if (target.classList.contains('claim-veil') && (event.target as HTMLElement).closest('.claim-sheet')) return;
      menuOpen = false;
      draw();
      return;
    }
    if (target.dataset.act === 'host-rematch') {
      el.dispatchEvent(new CustomEvent('mafia-host-rematch', { bubbles: true }));
      return;
    }
    if (target.dataset.act === 'host-menu' || target.dataset.act === 'host-start') {
      menuOpen = false;
      draw();
      el.dispatchEvent(new CustomEvent(target.dataset.act === 'host-menu' ? 'mafia-host-menu' : 'mafia-host-start', { bubbles: true }));
      return;
    }
    if (target.dataset.act === 'ghost-eye') {
      if (!ghostEye && !eyeOpen()) eyeAsk = true;
      else ghostEye = !ghostEye;
      draw();
      return;
    }
    if (target.dataset.act === 'eye-no' || target.dataset.act === 'eye-yes') {
      eyeAsk = false;
      if (target.dataset.act === 'eye-yes' && self?.ghost) {
        player.submit({ type: 'night', seat: self.seat, target: self.seat });
        self.ghost = { ...self.ghost, eye: true, vote: 'gone', cast: null, pick: null };
        ghostEye = true;
      }
      draw();
      return;
    }
    if (target.dataset.act === 'ghost-pick') {
      if (!self?.ghost || pub?.phase !== 'night') return;
      const pick = Number(target.dataset.v);
      player.submit({ type: 'night', seat: self.seat, target: pick });
      self.ghost = { ...self.ghost, pick };
      audio.cue('write');
      tapFeedback();
      draw();
      return;
    }
    if (target.dataset.act === 'phone-sound') {
      phoneMuted = !phoneMuted;
      audio.setMuted(phoneMuted);
      localStorage.setItem(PHONE_MUTE, phoneMuted ? '1' : '0');
      if (!phoneMuted) audio.cue('link');
      draw();
      return;
    }
    if (target.dataset.act === 'phone-voice') {
      phoneVoice = !phoneVoice;
      voice.setEnabled(phoneVoice);
      try {
        localStorage.setItem(PHONE_VOICE_KEY, phoneVoice ? '1' : '0');
      } catch {
        /* 사생활 보호 모드 */
      }
      draw();
      return;
    }
    if (target.dataset.act === 'toggle-card') {
      if (target.classList.contains('claim-veil') && (event.target as HTMLElement).closest('.claim-sheet')) return;
      cardOpen = !cardOpen;
      draw();
      return;
    }
    if (target.dataset.seatCard != null) {
      tapCard(Number(target.dataset.seatCard));
      return;
    }
    if (target.dataset.view === 'self' || target.dataset.view === 'board') {
      face = target.dataset.view;
      draw();
      return;
    }
    if ((target.dataset.act === 'leave-game' || target.dataset.act === 'leave') && !inHostSlot) {
      menuOpen = false;
      if (leaveStep !== 'going') leaveStep = 'ask';
      draw();
      return;
    }
    if (target.dataset.act === 'leave-no') {
      if (leaveStep === 'ask') leaveStep = null;
      draw();
      return;
    }
    if (target.dataset.act === 'leave-yes') {
      void exitRoom();
      return;
    }
    if (target.dataset.act === 'notebook') {
      notebookOpen = true;
      puzzleId = null;
      puzzleMsg = '';
      draw();
      return;
    }
    if (target.dataset.act === 'slip-close') {
      const hit = event.target as HTMLElement;
      if (hit.closest('.claim-sheet') && !hit.closest('[data-act="slip-close"].pop-x')) return;
      // 퍼즐 창이 실제로 떠 있을 때만 퍼즐부터 닫는다. 이미 푼 퍼즐 번호가 남아 있어도 수첩은 한 번에 닫힌다.
      if (!puzzleSlip(self, puzzleId)) notebookOpen = false;
      puzzleId = null;
      puzzleMsg = '';
      draw();
      return;
    }
    if (target.dataset.act === 'slip-puzzle') {
      puzzleId = Number(target.dataset.id);
      puzzleMsg = '';
      draw();
      return;
    }
    if (target.dataset.act === 'slip-solve' && self) {
      player.solveSlip(Number(target.dataset.id), Number(target.dataset.choice));
      return;
    }
    if (target.dataset.act === 'slip-hint' && self) {
      player.hintSlip(Number(target.dataset.id));
      return;
    }
    if (target.dataset.act === 'slip-reveal' && self) {
      player.revealSlip(Number(target.dataset.id));
      return;
    }
    if (target.dataset.act === 'slip-forge' && self) {
      player.forgeSlip(Number(target.dataset.choice));
      return;
    }
    if (target.dataset.act === 'blackout') {
      if (!self || !pub?.blackout) return;
      // 내 폰이 아직 어두울 때 누른 손인지 함께 보낸다(늦게 닿아도 총이 뜨지 않게).
      player.submit({ type: 'night', seat: self.seat, target: Number(target.dataset.v), dark: pub.blackout.state !== 'light' });
      tapFeedback();
      return;
    }
    if (target.dataset.act === 'revenge') {
      const r = pub?.revenge;
      if (!self || !r || !self.revengeAsk) return;
      player.submit({ type: 'vote', seat: self.seat, target: Number(target.dataset.v) });
      revengeSent = `${pub!.day}:${r.seat}`;
      tapFeedback();
      draw();
      return;
    }
    if (target.dataset.act === 'judge') {
      if (!self || !pub?.trial || pub.trial.step !== 'judge') return;
      const choice = Number(target.dataset.v);
      if (self.ghost) {
        // 유령의 마지막 한 표. 두 단추가 아니면 도로 거두는 것이다.
        const spend = choice === ABSTAIN_TARGET || choice === pub.trial.seat;
        if (self.ghost.vote !== 'ready') return;
        player.submit({ type: 'vote', seat: self.seat, target: choice });
        self.ghost = { ...self.ghost, cast: spend ? choice : null };
        if (!spend) audio.cue('flip');
        else audio.cue('ballot');
        tapFeedback();
        draw();
        return;
      }
      optimistic = { key: phaseKey(), field: 'vote', target: choice, at: Date.now() };
      player.submit({ type: 'vote', seat: self.seat, target: choice });
      audio.cue('ballot');
      tapFeedback();
      draw();
      return;
    }
    if (target.dataset.act === 'plea-done') {
      if (!self || !pub || !pleading(pub, self.seat)) return;
      player.submit({ type: 'vote', seat: self.seat, target: self.seat });
      tapFeedback();
      return;
    }
    if (target.dataset.act === 'defense-save' || target.dataset.act === 'defense-pass') {
      const ask = self?.lawyer?.ask;
      if (!self || !ask) return;
      // 그냥 두기는 '추방될 사람이 아닌 자리'로 보낸다(자기 변론 때 내 자리 번호와 헷갈리지 않게).
      const pass = ask.target === 0 ? 1 : 0;
      player.submit({ type: 'vote', seat: self.seat, target: target.dataset.act === 'defense-save' ? ask.target : pass });
      if (self.lawyer) self.lawyer = { ...self.lawyer, ask: null };
      tapFeedback();
      draw();
      return;
    }
    if (target.dataset.act === 'dig-open') {
      digOpen = !digOpen;
      draw();
      return;
    }
    if (target.dataset.act === 'dig-pick') {
      if (!self?.dig?.ready) return;
      player.submit({ type: 'vote', seat: self.seat, target: Number(target.dataset.v) });
      digOpen = false;
      tapFeedback();
      draw();
      return;
    }
    if (target.dataset.act === 'log-speed') {
      // 방장 화면(바깥)에 알려 방 설정을 바꾸게 한다.
      el.dispatchEvent(new CustomEvent('mafia-talk-speed', { bubbles: true, detail: Number(target.dataset.speed) }));
      tapFeedback();
      return;
    }
    if (target.dataset.act === 'claim-close') {
      if ((event.target as HTMLElement).closest('.claim-sheet') && !(event.target as HTMLElement).closest('[data-act="claim-close"].pop-x')) return;
      claimOpen = false;
      draw();
      return;
    }
    if (target.dataset.act === 'toggle-reading') {
      reading = !reading;
      draw();
      return;
    }
    if (target.dataset.act === 'toggle-replies') {
      repliesOpen = !showReplies();
      draw();
      return;
    }
    if (target.dataset.act === 'claim-open') {
      claimOpen = target.dataset.v === 'menu' ? 'menu' : claimOpen ? false : 'menu';
      draw();
      return;
    }
    if (target.dataset.act === 'claim-role' || target.dataset.act === 'claim-police' || target.dataset.act === 'claim-catch') {
      if (!self || !pub || sayWait() > 0) return;
      const v = Number(target.dataset.v);
      const variant = Math.floor(Math.random() * 8);
      let pick: SayPick;
      if (target.dataset.act === 'claim-role') {
        if (CLAIM_ROLES[v] === 'police' && claimOpen !== 'police') {
          claimOpen = 'police';
          draw();
          return;
        }
        pick = { kind: 'claim', to: -1, about: v, n: variant };
      } else if (target.dataset.act === 'claim-police') {
        pick = { kind: 'claim', to: v, about: 0, n: (target.dataset.m === '1' ? 4 : 0) | (variant & 3) };
      } else {
        const why = catchFor(pub, self.seat, v);
        if (!why) return;
        pick = { kind: 'catch', to: v, about: CATCH_CODES.indexOf(why.code), n: variant };
      }
      saidAt = Date.now();
      sayKey = '';
      claimOpen = false;
      player.say(pick);
      tapFeedback();
      draw();
      return;
    }
    if (target.dataset.act === 'say') {
      const opt = sayOpts[Number(target.dataset.say)];
      if (!opt || sayWait() > 0) return;
      saidAt = Date.now();
      sayKey = '';
      if (compactTalk.matches) repliesOpen = null;
      player.say({ kind: opt.kind, to: opt.to, about: opt.about, n: opt.n });
      target.blur();
      tapFeedback();
      draw();
      return;
    }
    if (target.dataset.act === 'cut-close') {
      audio.cancelCut();
      endCut();
      return;
    }
    if (target.dataset.act === 'omen-close') {
      omen = null;
      window.clearTimeout(omenTimer);
      draw();
      return;
    }
    if (target.dataset.act === 'cover') {
      covered = true;
      cardOpen = menuOpen = false;
      draw();
      return;
    }
    if (target.dataset.act === 'uncover') {
      covered = false;
      draw();
      return;
    }
    if (target.dataset.act === 'close-card') {
      cardOpen = false;
      draw();
      return;
    }
    if (target.dataset.act === 'rain') {
      cycleRain();
      draw();
      return;
    }
    if (target.dataset.act === 'gfx') {
      cycleGfx();
      draw();
      return;
    }
    if (target.dataset.act === 'manual') {
      event.stopPropagation();
      manual.requestOpen();
      openManual(el);
      return;
    }
    if (target.dataset.act === 'manual-close') {
      event.stopPropagation();
      manual.requestClose();
      closeManual(el);
      return;
    }
    if (target.dataset.act === 'name-commit') {
      commitName();
      return;
    }
    if (target.dataset.act === 'solo-start') {
      startSolo?.();
      return;
    }
    if (target.dataset.act === 'ready-on') {
      const typed = (nameUi.draft ?? '').trim();
      if (!startSolo && self && typed && nameUi.pending !== typed && typed !== pub?.seats[self.seat]?.name) {
        commitName();
        // 쓸 수 없는 이름이면 준비하지 않고 이유를 보여 준다.
        if (!nameUi.pending) return;
      }
      player.setReady(true);
      return;
    }
    if (target.dataset.act === 'ready-off') {
      player.setReady(false);
      return;
    }
    if (busy || face === 'board' || covered) return;
    if (target.dataset.suspect != null && self) {
      event.stopPropagation();
      player.setSuspect(Number(target.dataset.suspect));
      return;
    }
    if (target.dataset.act === 'night-confirm' && self) {
      audio.cue('pin');
      busy = true;
      resent = 0;
      // 방금 고른 사람이 아직 방장 기기에 닿지 않았으면, 닿은 뒤에 확인을 보낸다(예전 선택이 확정되는 일을 막는다).
      if (inFlight('pick') && optimistic?.target != null) confirmAfterPick = optimistic.target;
      else sendConfirm();
      draw();
      return;
    }
    if (target.dataset.icon != null) {
      player.chooseIcon(Number(target.dataset.icon));
      return;
    }
    if (target.dataset.act === 'resume-seat') {
      void connect(true);
      return;
    }
    if (target.dataset.act === 'enter-code') {
      const input = el.querySelector<HTMLInputElement>('#room-code-input');
      code = (input?.value ?? '').replace(/\D/g, '').slice(0, 4);
      void connect(false);
      return;
    }
    if (target.dataset.seatPick != null) {
      void sit(Number(target.dataset.seatPick));
      return;
    }
    if (target.dataset.target != null && self) {
      const kind = effectiveActKind(pub, self);
      const action: PlayerAction =
        kind === 'vote'
          ? { type: 'vote', seat: self.seat, target: Number(target.dataset.target) }
          : { type: 'night', seat: self.seat, target: Number(target.dataset.target) };
      if (kind === 'vote') optimistic = { key: phaseKey(), field: 'vote', target: action.target, at: Date.now() };
      else if (pub?.phase === 'night' && self.role !== 'detective' && self.ack == null) {
        optimistic = { key: phaseKey(), field: 'pick', target: action.target, at: Date.now() };
        resent = 0;
      }
      audio.cue(kind==='vote'?'ballot':'piece');
      player.submit(action);
      tapFeedback();
      draw();
    }
  };
  const onDown = (event: Event) => {
    const commit = (event.target as HTMLElement).closest<HTMLElement>('[data-act="name-commit"]');
    if (commit) {
      // 한글 IME가 버튼 탭에서 조합을 취소해도, 누르는 순간의 값을 붙잡는다.
      const input = el.querySelector<HTMLInputElement>('#seat-name');
      if (input) nameUi = onNameTyped(nameUi, input.value);
    }
    const plate = (event.target as HTMLElement).closest<HTMLElement>('[data-hold]');
    if (!plate || cardOpen || covered || face === 'board') return;
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      cardOpen = true;
      draw();
    }, 450);
  };
  const onCancel = () => window.clearTimeout(holdTimer);
  const onInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.dataset.seatName == null) return;
    nameUi = onNameTyped(nameUi, target.value);
  };

  const onKey = (event: KeyboardEvent) => {
    const nameInput = (event.target as HTMLElement).closest('[data-seat-name]');
    if (nameInput && event.key === 'Enter') {
      event.preventDefault();
      commitName();
      return;
    }
    if (cardOpen || covered || face === 'board') return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (!(event.target as HTMLElement).closest('[data-hold]')) return;
    event.preventDefault();
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      cardOpen = true;
      draw();
    }, 450);
  };
  el.addEventListener('click', onClick);
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('keydown', onKey);
  el.addEventListener('pointercancel', onCancel);
  el.addEventListener('input', onInput);
  compactTalk.addEventListener('change', resizeTalk);
  const offPublic = player.onPublic((state) => {
    if (state?.phase !== 'day' || state.day !== pub?.day || state.blackout || state.revenge) {
      reading = false;
      repliesOpen = null;
    }
    if (!state) {
      if (!startSolo) forgetSeat();
      pub = null;
      self = null;
      dossier = null;
      board = null;
      nameUi = emptyNameUi();
      code = '';
      busy = false;
      if (!notice) notice = ROOM_ENDED;
      draw();
      return;
    }
    if (pub && pub.phase === 'lobby' && state.phase !== 'lobby') notice = '';
    if (pub && pub.phase !== 'ended' && state.phase === 'ended') globalThis.dispatchEvent?.(new Event('bichum:finish'));
    if(state.file){
      const stageChanged=pub?.file?.stage!==state.file.stage||pub.phase!==state.phase;
      if(!phoneMuted&&state.file.effect?.until&&!pub?.file?.effect?.until)audio.cue('retry');
      if(stageChanged&&!phoneMuted)audio.cue(state.phase==='ended'?'solved':'link');
      pub=state;
      busy=false;
      draw();
      const panel=el.querySelector<HTMLElement>('.df-scroll');
      if(panel&&stageChanged)panel.scrollTop=0;
      return;
    }
    // 대기실로 돌아오면(다시 하기) 지난 판의 팝업 기록과 직업 카드 확인을 지운다.
    // 그래야 같은 직업을 또 맡아도 새 판의 직업 카드·투표 결과·밤사이 팝업이 다시 뜬다.
    if (state.phase === 'lobby' && pub?.phase !== 'lobby') {
      notices = [];
      feed.length = 0;
      savedLines.clear();
      sightUp = false;
      sightMsg = '';
      trustSeen = null;
      sayKey = '';
      face = 'self';
      covered = cardOpen = digOpen = notebookOpen = claimOpen = menuOpen = ghostEye = eyeAsk = false;
      audio.cancelCut();
      cut = null;
      window.clearTimeout(cutTimer);
      nightHidden = -1;
      shotPlayedFor = '';
      shownNotices.clear();
      letterBorn.clear();
      revengeSent = '';
      roleFlipped = '';
      markRoleSeen('');
      omen = null;
    }
    if (!sightOpen(state) || state.phase !== pub?.phase) {
      sightUp = false;
      sightMsg = '';
    } else if (state.sight && self && saidBy(state.sight, self.seat)) sightMsg = '';
    const turned = pub != null && pub.phase !== state.phase && ALERT_PHASES.includes(state.phase);
    if (!startSolo && pub && pub.phase !== state.phase) {
      menuOpen = cardOpen = false;
      notices = notices.filter((row) => row.kind !== 'danger');
    }
    const prev = pub;
    noteProgress(state);
    pub = state;
    syncVoice(state, prev);
    const heard = state.sight?.log?.at(-1);
    if (state.phase === 'day' && state.sight && heard && prev?.sight?.token === state.sight.token && (prev.sight.log?.length ?? 0) < (state.sight.log?.length ?? 0)) {
      const { lines, shared } = overlap(state.sight, heard.scene);
      const before = overlap(prev.sight, heard.scene).shared;
      // 겹친 얼굴이 새로 나오거나 달라졌을 때만 알린다. 같은 말을 되풀이하지 않는다.
      if (lines.length > 1 && (lines.length === 2 || shared.join() !== before.join())) {
        const spot = placeOf(state.sight, heard.scene).name;
        pushFeed('sys', shared.length ? `${withObject(spot)} 본 ${lines.length}명 말이 겹쳐요: ${shared.map((i) => state.seats[i]?.name ?? '').join(', ')}` : `${withObject(spot)} 본 사람들 말이 서로 안 맞아요.`);
        if (!phoneMuted) audio.cue(shared.length ? 'link' : 'retry');
      }
    }
    // 결정적 지적이 새로 나오면 화면 가득 "잠깐!"을 찍는다.
    const objLine = [...(state.botTalk ?? [])].reverse().find((line) => line.obj && line.at > lastObjAt);
    if (objLine && Date.now() - objLine.at < 8000 && state.phase === 'day') {
      lastObjAt = objLine.at;
      objStamp = { text: objLine.obj ?? '', name: state.seats[objLine.seat]?.name ?? '', until: Date.now() + 1500 };
      if (!phoneMuted && objLine.tag!=='interview') audio.playSfx('slam', { gain: 0.45, rate: 1.7 });
      window.setTimeout(() => draw(), 1550);
    } else if (objLine) lastObjAt = objLine.at;
    if (turned && !state.trial) window.setTimeout(alertPhase, 0);
    if (self?.joined && prev) {
      const seat = self.seat;
      const iDied = prev.seats[seat]?.alive === true && state.seats[seat]?.alive === false && state.phase !== 'lobby';
      // 밤이 끝나는 순간 누군가 사라졌으면 총소리.
      const nightOver = prev.phase === 'night' && state.phase !== 'night' && state.phase !== 'lobby';
      const gentle=!!startSolo && state.config.soloLevel==='easy';
      const saved=nightOver && (state.morningText??'').startsWith(SAVED_MORNING_TEXT);
      const nightKill = nightOver && nightHadShot(state.morningText);
      // 복수의 화신이 밤에 쓰러지면 밤이 끝나기 전에 복수 3초가 열린다. 총성은 그 순간에 울린다.
      const nightRevenge = state.phase === 'night' && (state.revenge?.endsAt ?? 0) > 0 && !((prev.revenge?.endsAt ?? 0) > 0);
      const shotKey = `${state.roomCode}:${prev.phase === 'night' ? prev.day : state.day}`;
      const rouletteShot = state.roulette?.step === 'shot' && prev.roulette?.step !== 'shot';
      // 개표: 표가 하나 열릴 때마다 접힌 종이를 펴는 소리.
      if (state.phase === 'reveal' && (state.revealShown ?? 0) > (prev.phase === 'reveal' ? prev.revealShown ?? 0 : 0) && !phoneMuted) {
        if((state.revealShown??0)%2===0) audio.cue('flip');
        else audio.playSfx('paper', { gain: 0.64, rate: 0.92 + Math.random() * 0.16 });
      }
      if (ghostTurn(prev.trial, state.trial) && !phoneMuted) audio.chill();
      if (rouletteShot && !phoneMuted) audio.gunshot();
      // 정전: 전구가 깨지며 불이 나가고, 어둠 속 총성.
      if (state.blackout && !prev.blackout && !phoneMuted) audio.playSfx('plate', { gain: 1, rate: 1.45 });
      if (state.blackout?.shotAt && state.blackout.shotAt !== prev.blackout?.shotAt && !phoneMuted) audio.gunshot();
      // 밤 내내 돌던 문·구둣발 소리는 마피아가 고르기를 마치면(또는 밤이 끝나면) 멎는다.
      if (state.phase !== 'night' || state.nightHush || state.revenge) audio.stopProwl();
      // 밤인데 발소리가 돌지 않으면(밤 시작을 놓쳤거나 화면이 잠들었다 깨어남) 다시 돌린다.
      else if (state.phase === 'night' && !phoneMuted) audio.startProwl(toLocal(state.phaseAt ?? hostNow()), state.day);
      // 마피아가 고르기를 마친 밤의 끝: 문 끼익 → 철컥 → 탕! → 쓰러진 자리(의사가 살렸으면 빈 복도).
      // 컷신은 밤이 끝난 때(방장 시계)에 맞춘다. 늦게 받았으면 지난 만큼 건너뛴 장면에서 합류한다.
      // 재판이 있는 판에서는 누가 사라졌는지 불빛이 훑다가 멈출 때까지 아무도 모른다. 의사가 살린 밤도 똑같이 시작한다.
      const crowd = nightKill && trialOn(state.config) && !((prev.revenge?.endsAt ?? 0) > 0) ? crowdOf(prev, state) : [];
      const dawn = crowd.length > 1 && (saved || crowd.some((row) => row.gone));
      const cutLate = nightKill
        ? showCut(dawn ? (saved ? 'dawn-saved' : 'dawn-kill') : saved?'night-saved':gentle?'away':'night-kill', state.day, state.morningText ?? '', undefined, state.phaseAt, goneFaces(prev, state), { crowd })
        : 0;
      if (dawn && cutLate >= 0 && !phoneMuted) dawnSound(audio, crowd, saved, state.day, cutLate);
      if ((nightKill || nightRevenge) && shotPlayedFor !== shotKey) {
        shotPlayedFor = shotKey;
        // 소리도 장면에 맞춘다: 조금 늦었으면 문소리를 줄이고, 총성이 지난 뒤면 내지 않는다
        if (!phoneMuted && cutLate >= 0 && cutLate < 1900) {
          if ((saved && !dawn) || gentle) audio.cue(saved?'safe':'depart');
          else audio.nightShot(Math.max(0, CUT_RELOAD_AT_MS - cutLate));
        }
      }
      if (prev.phase !== 'night' && state.phase === 'night') {
        // 밤에는 화면 가리기를 풀고 모두 같은 밤 화면을 본다.
        covered = false;
        cardOpen = false;
        // 문이 하나씩 끼익 열리고 구둣발 소리가 복도를 돈다.
        if (!phoneMuted) audio.startProwl(toLocal(state.phaseAt ?? hostNow()), state.day);
      }
      // 투표가 끝난 순간: 결과 팝업.
      const voteOver = (prev.phase === 'vote' || prev.phase === 'reveal') && state.phase !== 'vote' && state.phase !== 'reveal' && state.phase !== 'lobby';
      if (prev.phase!=='night' && state.phase==='night' && !iDied && state.alive===prev.alive) audio.cue('dusk');
      if (voteOver && state.outcome) {
        // 재판을 모두가 함께 지켜봤으면 같은 결과를 창으로 또 띄우지 않는다(기록에는 남는다). 변호사가 뒤집은 판결은 알려야 한다.
        const watched = prev.trial?.step === 'verdict' && (prev.trial.result === 'stay' || state.alive < prev.alive);
        if (!watched) pushNotice({ key: `vote:${prev.day}`, kind: 'vote', outcome: state.outcome, counts: [...(state.voteCounts ?? [])], gone: goneFaces(prev, state), need: prev.runoff ? 0 : majorityNeed(prev.alive) });
        // 투표로 누군가 떠났으면: 비명과 함께 끌려 나가는 장면.
        if (state.alive < prev.alive) {
          // 재판으로 떠났으면 문이 닫힌 뒤에 정체가 드러난다.
          const judged = prev.trial && !gentle ? state.seats[prev.trial.seat] : null;
          const identity = judged && !judged.alive ? { src: seatIcon(judged, prev.trial!.seat), name: judged.name, mafia: judged.deadRole === 'mafia' } : null;
          // 투표가 끝난 때(방장 시계)에 맞춘다. 비명은 장면 첫머리에만 낸다
          const late = showCut(gentle?'farewell':identity?'judged':'exile', prev.day, state.outcome, undefined, state.phaseAt, goneFaces(prev, state), { identity });
          if (identity && late >= 0 && !phoneMuted) judgedSound(audio, identity.mafia, late);
          if (!phoneMuted && late >= 0 && late < 1200) {
            if(gentle) audio.cue('depart');
            else audio.scream();
          }
        }
      }
      if (iDied && !gentle) {
        // 불빛이 내 얼굴에서 멈추는 순간 내 폰만 길게 떤다.
        window.setTimeout(() => {
          try {
            navigator.vibrate?.([400, 120, 400, 120, 700]);
          } catch {
            /* 진동을 지원하지 않는 기기 */
          }
        }, dawn ? Math.max(0, DAWN_LAND_MS - cutLate) : 0);
        if (cut) ghostNext = true;
        else showOmen('ghost', 9000);
      }
      // 재판의 마디마다: 불이 꺼지는 소리, 고를 차례, 판결.
      const step = state.trial?.step;
      if (step && step !== prev.trial?.step) {
        const mineTurn = state.trial!.seat === seat;
        if (!phoneMuted) {
          if (step === 'plea') audio.hush();
          else if (step === 'judge') audio.cue('pin');
          else if (step === 'verdict') audio.playSfx('slam', { gain: state.trial!.result === 'out' ? 0.8 : 0.3, rate: 0.75 });
        }
        try {
          if (step === 'plea') navigator.vibrate?.(mineTurn ? [300, 90, 300, 90, 600] : 90);
          else if (step === 'judge' && !mineTurn) navigator.vibrate?.([90, 60, 90]);
          else if (step === 'verdict' && mineTurn) navigator.vibrate?.(500);
        } catch {
          /* 진동을 지원하지 않는 기기 */
        }
      }
      // 밤이 끝난 순간: 밤사이 일어난 일 팝업(아침 확인 단계는 없다).
      // 불빛이 훑는 장면을 본 폰에는 같은 소식을 창으로 또 띄우지 않는다(기록에는 남는다).
      if (nightOver && state.morningText && dawn && cutLate >= 0) dayNext = true;
      else if (nightOver && state.morningText) pushNotice({ key: `dawn:${state.day}`, kind: 'dawn', gone: goneFaces(prev, state) });
      if (prev.phase !== state.phase && !nightOver && !state.trial) {
        const alive = state.seats[seat]?.alive === true;
        if (state.phase === 'day') showBanner('💬 낮 · 토론 시간', alive ? '이야기하고 의심 가는 사람에게 ?를 붙이세요' : '유령은 조용히 지켜봐요', 'day');
        if (state.phase === 'vote') showBanner('🗳 투표 시간', alive ? (trialOn(state.config) ? '재판에 세울 사람 카드를 누르세요' : '떠나보낼 사람 카드를 누르세요') : self?.ghost?.vote === 'ready' ? '유령의 한 표는 재판에서만 쓸 수 있어요' : '유령은 투표할 수 없어요', 'vote');
      }
      // 의심 마크가 3개 이상으로 올라선 순간 한 번 경고한다.
      const danger = state.seats[seat]?.alive === true && (state.phase === 'day' || state.phase === 'vote') && (state.suspectCounts?.[seat] ?? 0) >= 3;
      if (danger && !wasDanger) {
        try {
          navigator.vibrate?.([120, 60, 120]);
        } catch {
          /* 진동을 지원하지 않는 기기 */
        }
        pushNotice({ key: `danger:${state.day}:${Date.now()}`, kind: 'danger' });
      }
      wasDanger = danger;
    }
    busy = false;
    const publicName = self ? state.seats[self.seat]?.name ?? '' : '';
    nameUi = onNamePublic(nameUi, publicName);
    if (nameUi.notice && state.phase === 'lobby') notice = nameUi.notice;
    draw();
  });
  let lastVoters = '';
  const offSecret = player.onSecret((view) => {
    const wasJoined = self?.joined === true;
    self = view.self;
    // 마피아가 아니거나 대기실이면 지난 판 동료 목록을 쓰지 않는다.
    if (view.mafiaBoard && (self?.role !== 'mafia' || pub?.phase === 'lobby' || (pub && view.mafiaBoard.day > pub.day))) view = { ...view, mafiaBoard: null };
    if (optimistic && !inFlight(optimistic.field)) optimistic = null;
    const found = self?.investigation;
    const foundKey = found ? `${found.day}:${found.name}:${found.mafia}` : '';
    if (found && foundKey !== lastInvestigation) {
      lastInvestigation = foundKey;
      feed.push({ at: Date.now(), kind: 'me', text: `🔍 내 조사: ${found.name} 님은 ${found.mafia ? '마피아입니다!' : '마피아가 아닙니다.'}` });
    }
    const pair = self?.pairCheck;
    const pairKey = pair ? `${pair.day}:${pair.a}:${pair.b}` : '';
    if (pair && pairKey !== lastPair) {
      lastPair = pairKey;
      feed.push({ at: Date.now(), kind: 'me', text: `🔎 내 조사: ${pair.aName} 님과 ${pair.bName} 님은 ${pair.same ? '같은 편입니다.' : '다른 편입니다. 둘 중 한 명은 마피아!'}` });
    }
    const voters = self?.votedBy;
    const votersKey = voters ? `${voters.day}:${voters.names.join(',')}` : '';
    if (voters && votersKey !== lastVoters) {
      lastVoters = votersKey;
      feed.push({ at: Date.now(), kind: 'me', text: voters.names.length ? `🔒 나를 찍은 사람: ${voters.names.join(', ')}` : '🔒 나를 찍은 사람은 없었어요.' });
    }
    dossier = view.dossier;
    board = view.mafiaBoard;
    // 밤이 지나 새 지령이 온 낮: 마피아에게 두목의 메시지를 다시 크게 띄운다.
    if (self?.role === 'mafia' && self.alive && self.directive && pub?.phase === 'day' && pub.morningText) {
      pushNotice({ key: `boss:${pub.day}:${self.directive.text}`, kind: 'boss' });
    }
    busy = false;
    if (!self || self.ack != null || pub?.phase !== 'night') {
      confirmAfterPick = null;
      confirmSentAt = 0;
    } else if (confirmAfterPick != null && self.pick === confirmAfterPick) {
      // 내 고르기가 방장 기기에 닿았다: 이제 확인을 보낸다.
      confirmAfterPick = null;
      sendConfirm();
      busy = true;
    } else if (confirmAfterPick != null || confirmSentAt) busy = true;
    if (wasJoined && self && !self.joined) {
      if (!startSolo) forgetSeat();
      nameUi = emptyNameUi();
      notice = notice && notice !== '자리를 비우는 중…' ? notice : '';
    }
    remember();
    draw();
  });
  const offNotice = player.onNotice((message) => {
    if(pub?.file)df.msg=message;
    if (sightUp) sightMsg = message;
    const publicName = self && pub ? pub.seats[self.seat]?.name ?? '' : '';
    nameUi = onNameNotice(nameUi, message, publicName);
    // 퍼즐 창이 떠 있으면 그 창이 뒤쪽 화면을 가리므로, 안내를 퍼즐 창 안에 띄운다.
    if (notebookOpen && puzzleSlip(self, puzzleId)) puzzleMsg = message;
    else notice = nameUi.notice || message;
    if (!startSolo && notice) {
      const shown = notice;
      window.setTimeout(() => {
        if (notice !== shown) return;
        notice = '';
        draw();
      }, 5000);
    }
    busy = false;
    confirmAfterPick = null;
    confirmSentAt = 0;
    draw();
  });
  const onEsc = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && sightUp) return showSight(false);
    if (event.key === 'Escape' && reading && !manual.open && !document.documentElement.classList.contains('has-popup')) {
      reading = false;
      draw();
      return;
    }
    if (event.key !== 'Escape' || !manual.open) return;
    manual.escape();
    closeManual(el);
  };
  window.addEventListener('keydown', onEsc);
  const clock = window.setInterval(() => {
    if(pub?.file&&pub.phase==='ended'&&!df.manual&&df.id===pub.file.id){
      const next=Math.max(0,Math.min(3,Math.floor((hostNow()-pub.phaseAt!)/4000)));
      if(next!==df.frame){df.frame=next;draw();}
    }
    if (trialPulse() !== trialKey || (speechUntil && hostNow() >= speechUntil) || (startSolo && (guideSeat() !== guideShown || guideGo() !== goShown))) draw();
    else paintClock();
    paintSay();
  }, 200);
  const offVersion = startSolo ? () => {} : watchNewVersion(() => {
    if (newVersion) return;
    newVersion = true;
    draw();
  });
  const offConnection = player.onConnection?.((next) => setOnline(next)) ?? (() => {});
  const onOnline = () => setOnline(true);
  const onOffline = () => { if (player.mode === 'firebase') setOnline(false); };
  const onVisible = () => {
    if (document.visibilityState === 'visible') rejoinIfNeeded();
  };
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  document.addEventListener('visibilitychange', onVisible);
  draw();
  // Firebase 기기는 열쇠 없이 토큰만 있어 returning이 거짓으로 온다.
  // 이 방에 앉았던 기록이 있으면 새로고침·화면 잠금 뒤에도 그 자리로 되돌린다.
  const sameRoomSeat = !!saved && saved.token === ident.token && saved.code === code;
  if (code.length === 4) void connect(returning || sameRoomSeat);

  return () => {
    window.clearInterval(clock);
    speech.dispose();
    clearInterval(resendTimer);
    offVersion();
    offConnection();
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
    document.removeEventListener('visibilitychange', onVisible);
    document.documentElement.classList.remove('has-popup');
    window.clearTimeout(holdTimer);
    document.removeEventListener('mafia-folio',folioSound);
    el.removeEventListener('pointerdown',preloadBook);
    el.removeEventListener('click', onClick);
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('keydown', onKey);
    el.removeEventListener('pointercancel', onCancel);
    el.removeEventListener('input', onInput);
    window.removeEventListener('keydown', onEsc);
    compactTalk.removeEventListener('change', resizeTalk);
    feedResize?.disconnect();
    offPublic();
    offSecret();
    offNotice();
    window.clearTimeout(cutTimer);
    ambience.stop();
    voice.stop();
    audio.stop();
    offHome?.();
    player.destroy();
  };

  /** 이번 판을 가리키는 열쇠. 다시 하기를 하면 바뀐다. */
  function gameKey(): string {
    if (!pub || !self) return '';
    return `${pub.roomCode}:${self.seat}:${self.role ?? ''}:${self.directive?.text ?? ''}:${pub.day <= 1 ? 'first' : ''}`;
  }

  function needsRoleCheck(): boolean {
    if (!pub || !self || !self.joined || self.spectate || !self.role) return false;
    if ((pub.phase !== 'day' && pub.phase !== 'night') || pub.day !== 1) return false;
    return seenRole() !== gameKey();
  }

  function tapFeedback() {
    try {
      navigator.vibrate?.(18);
    } catch {
      /* 진동을 지원하지 않는 기기 */
    }
  }

  /** 위쪽 참가자 카드를 누르면 단계에 맞는 일을 한다. */
  function tapCard(seat: number) {
    if (!pub || !self || busy || covered || needsRoleCheck() || !Number.isInteger(seat)) return;
    const kind = effectiveActKind(pub, self);
    if (kind === 'vote') {
      if (pub.runoff && !pub.runoff.cands.includes(seat) && seat !== self.seat) return;
      optimistic = { key: phaseKey(), field: 'vote', target: seat, at: Date.now() };
      audio.cue('ballot');
      player.submit({ type: 'vote', seat: self.seat, target: seat });
      tapFeedback();
      draw();
      return;
    }
    if (kind === 'kill' || kind === 'protect' || kind === 'investigate' || kind === 'ack') {
      if (self.ack != null) return;
      // 탐정은 두 사람을 고르므로 미리 보여 주기를 쓰지 않는다(방장 기기의 답을 그대로 그린다).
      if (self.role !== 'detective') optimistic = { key: phaseKey(), field: 'pick', target: seat, at: Date.now() };
      resent = 0;
      confirmAfterPick = null;
      player.submit({ type: 'night', seat: self.seat, target: seat });
      tapFeedback();
      draw();
      return;
    }
    if (self.alive && canMarkSuspect(pub.phase) && seat !== self.seat && pub.seats[seat]?.alive) {
      const now = mySuspect();
      optimistic = { key: phaseKey(), field: 'suspect', target: now === seat ? null : seat, at: Date.now() };
      player.setSuspect(seat);
      tapFeedback();
      draw();
    }
  }

  /** 쉬움은 시간이 흐르지 않아 '투표하러 가기'를 눌러야 넘어간다. 첫 판에만, 물음표를 붙이고 잠시 뒤 그 단추를 짚는다. */
  function guideGo(): boolean {
    const wait = !!startSolo && !!pub && !!self && !pub.file && pub.config.soloLevel === 'easy' && pub.phase === 'day' && self.alive
      && !guideOn('mark') && guideOn('vote') && mySuspect() != null && pub.nextReady?.[self.seat] !== true && !document.querySelector('.case-desk[open]');
    if (!wait) goSince = 0;
    else if (!goSince) goSince = Date.now();
    return wait && Date.now() - goSince > 7000;
  }

  /** 첫 판 손가락이 지금 짚을 자리. 낮에는 의심할 얼굴, 투표 때는 떠나보낼 얼굴 셋을 돌아가며 짚는다. */
  function guideSeat(): number | null {
    if (!startSolo || !pub || !self || pub.file) return null;
    if (pub.phase === 'ended') {
      guideDone('book', 'mark', 'vote');
      return null;
    }
    const vote = effectiveActKind(pub, self) === 'vote';
    const step = vote ? 'vote' : pub.phase === 'day' ? 'mark' : null;
    if (!step || !guideOn(step) || !self.alive || self.spectate) return null;
    if ((vote ? myVote() : mySuspect()) != null) {
      guideDone(step);
      if (vote) praised = phaseKey();
      return null;
    }
    if (needsRoleCheck() || covered || cut || pub.blackout || pub.revenge || pub.runoff) return null;
    // 수첩을 덮고 탁자를 한 번 둘러볼 틈을 준 뒤에 짚는다.
    if (document.querySelector('.case-desk[open]')) {
      guideKey = '';
      return null;
    }
    const key = `${phaseKey()}:${step}`;
    if (guideKey !== key) {
      guideKey = key;
      guideSince = Date.now();
    }
    const passed = Date.now() - guideSince - (vote ? 2400 : 3000);
    // 낮에는 네 바퀴쯤 돌고 쉰다. 대화를 읽는 동안 눈에 걸리지 않게 하고, 다음 날 다시 짚는다.
    if (passed < 0 || (!vote && passed > 15600)) return null;
    const faces = guideFaces(pub.seats.flatMap((_, i) => (i !== self!.seat && pub!.seats[i]?.alive && cardTappable(i) ? [i] : [])));
    return faces[Math.floor(passed / 1300) % faces.length] ?? null;
  }

  /** 다음 단계가 되면 폰에서 번개가 치고 천둥이 울리고 진동한다. */
  function alertPhase() {
    if (!self?.joined || cut) return;
    if(startSolo && pub?.config.soloLevel==='easy') {
      if(pub.phase==='vote') audio.cue('flip');
      return;
    }
    try {
      navigator.vibrate?.([220, 90, 320]);
    } catch {
      /* 진동을 지원하지 않는 기기 */
    }
    if (!phoneMuted) audio.thunder();
    const flash = el.querySelector<HTMLElement>('[data-flash]');
    if (flash) {
      flash.classList.remove('is-thunder');
      void flash.offsetWidth;
      flash.classList.add('is-thunder');
      window.setTimeout(() => flash.classList.remove('is-thunder'), 950);
    }
  }

  async function connect(autoSeat: boolean) {
    notice = '';
    busy = true;
    draw();
    const error = await player.watch(code);
    busy = false;
    if (error) {
      notice = error;
      draw();
      return;
    }
    // 저장된 자리는 그때그때 다시 읽는다(첫 화면에서 '이어하기'로 왔거나, 게임 중 다시 연결된 경우).
    if (startSolo) {
      await sit(0);
      return;
    }
    const mine = loadSavedSeat() ?? saved;
    if (autoSeat) await sit(mine?.token === ident.token ? mine.seat : 0, mine?.name ?? '');
    else draw();
  }

  async function sit(seat: number, name = '') {
    busy = true;
    notice = '';
    draw();
    const error = await player.join(seat, name);
    busy = false;
    if (error) notice = error;
    draw();
  }

  function remember() {
    if (!self?.joined || startSolo || !code || !pub) return;
    const name = pub.seats[self.seat]?.name ?? `${self.seat + 1}번`;
    rememberSeat({
      token: ident.token,
      key: ident.key,
      code,
      seat: self.seat,
      name,
    });
    // 방장 참가 칸은 선생님 기기라 이어하기 표를 남기지 않는다(방장은 방 복원을 따로 쓴다).
    if (!inHostSlot) rememberMafiaTicket({ code, seat: self.seat, name }, resumeDbUrl, location.pathname, localStore());
  }

  /** 다시 연결됐거나 화면이 다시 켜졌을 때, 이 방에 앉았던 기기인데 자리가 풀려 있으면 같은 자리로 되돌린다. */
  function rejoinIfNeeded() {
    if (startSolo || busy || code.length !== 4 || self?.joined) return;
    const mine = loadSavedSeat();
    if (!mine || mine.code !== code || mine.token !== ident.token) return;
    void connect(true);
  }

  function setOnline(next: boolean) {
    if (next === online) return;
    online = next;
    if (next) rejoinIfNeeded();
    draw();
  }

  function offlineBannerHtml(): string {
    if (online) return '';
    return '<div class="net-banner" role="status" aria-live="assertive"><b>📶 인터넷이 끊겼어요</b><span>다시 연결하는 중이에요. 화면을 닫지 말고 기다려 주세요.</span></div>';
  }

  function commitName() {
    if (!self) return;
    const input = el.querySelector<HTMLInputElement>('#seat-name');
    const raw = nameUi.draft ?? input?.value ?? '';
    nameUi = onNameCommitStart(nameUi, raw, self.seat);
    notice = nameUi.notice;
    if (!nameUi.pending) {
      draw();
      return;
    }
    player.chooseName(nameUi.pending);
    draw();
  }

  /**
   * 나가기: 어디서 누르든 무조건 이 방에서 빠져나와 처음 화면으로 간다.
   * 자리에 앉아 있었다면 나가기 요청을 보내고(게임 중이면 방에서 완전히 빠지고, 대기실이면 자리가 비워진다),
   * 방장 기기가 응답하지 않아도 잠깐만 기다린 뒤 나간다. 다시 자동으로 들어오지 않게 저장한 자리도 지운다.
   */
  async function exitRoom() {
    if (leaveStep === 'going') return;
    leaveStep = 'going';
    draw();
    if (self?.joined) {
      await Promise.race([player.leave().catch(() => undefined), new Promise((resolve) => window.setTimeout(resolve, LEAVE_WAIT_MS))]);
    }
    if (!startSolo) forgetSeat();
    try {
      markRoleSeen('');
    } catch {
      /* 저장소를 못 써도 나간다 */
    }
    if (home) home();
    else location.replace(location.pathname);
  }

  /** 나가기 확인. 브라우저 기본 확인 창은 앱 안 브라우저에서 막힐 수 있어 화면 안 팝업으로 묻는다. */
  function leaveConfirmHtml(): string {
    if (!leaveStep) return '';
    const inGame = !!self?.joined && !!pub && pub.phase !== 'lobby';
    const text = inGame ? GAME_LEAVE_CONFIRM : LEAVE_CONFIRM;
    if (leaveStep === 'going') {
      return `<div id="pop-leave" class="notice-veil tone-calm" role="alertdialog" aria-modal="true" data-leave-confirm>
        <div class="notice-card"><p class="nt-title">나가는 중…</p><p class="nt-line">곧 처음 화면으로 돌아갑니다.</p></div></div>`;
    }
    return `<div id="pop-leave" class="notice-veil tone-calm" role="alertdialog" aria-modal="true" data-leave-confirm>
      <div class="notice-card"><button type="button" class="pop-x" data-act="leave-no" aria-label="닫기">✕</button>
      <p class="nt-title">방에서 나갈까요?</p>
      <p class="nt-line">${esc(text)}</p>
      <div class="leave-row"><button type="button" class="primary big" data-act="leave-yes">나가기</button>
      <button type="button" class="big" data-act="leave-no">취소</button></div></div></div>`;
  }

  function draw() {
    if(pub?.file&&self?.joined){
      const {main,top}=frames();
      el.className='screen screen-player df-player';
      patch(main,'<section data-diamond>'+diamondHtml(pub,self,df,hostNow(),inHostSlot)+'</section>'+offlineBannerHtml());
      lastLayer=leaveConfirmHtml();
      patch(top,lastLayer);
      document.documentElement.classList.toggle('has-popup',!!lastLayer);
      stamp();paintClock();
      return;
    }
    const oldFeed = el.querySelector<HTMLElement>('[data-log-feed]');
    const stick = !oldFeed || followChat;
    const oldTop = oldFeed?.scrollTop ?? 0;
    const nameFocus = document.activeElement?.id === 'seat-name' ? (document.activeElement as HTMLInputElement) : null;
    const nameCaret = nameFocus?.selectionStart ?? null;
    const nameCaretEnd = nameFocus?.selectionEnd ?? nameCaret;
    // 승부가 나면 유령도 색을 되찾는다. 결과는 다 함께 본다.
    const ghost = self?.spectate === true && pub?.phase !== 'ended';
    const key = sceneKey(pub);
    // 팝업 층. 화면 전체와 마찬가지로 통째로 갈아 끼우지 않고 바뀐 곳만 고친다.
    // (예전에는 다시 그릴 때마다 팝업을 뗐다 붙여 등장 연출이 되풀이되고 스크롤이 맨 위로 튀었다.)
    ambience.sync(pub?.phase === 'day' && self?.joined === true, pub ? `${pub.roomCode}:${pub.day}` : '', pub?.phaseEndsAt ?? null);
    const layer = `${roleModal()}${nightModal()}${noticeHtml()}${omenHtml()}${leaveConfirmHtml()}${cutHtml()}${stampHtml()}${trialLayer()}${defenseHtml()}${revengeHtml()}${eyeAskHtml()}${blackoutHtml()}${claimSheet()}${roleSheet()}${menuSheet()}${sightUp && pub && self && !covered && !needsRoleCheck() ? sightSheet(pub, self, sightMsg) : ''}${notebookOpen && pub && self ? notebookHtml(pub, self, puzzleId, puzzleMsg) : ''}`;
    // 게임 중에는 배경 그림을 탁자 칸 안에 꽉 채워 그린다(오른쪽·아래 내 화면에 가려 잘리지 않게).
    const split = !!pub && self?.joined === true && pub.phase !== 'lobby';
    el.className = `screen screen-player scene-${key}${ghost ? ' is-ghost' : ''}${split ? ' has-split' : ''}`;
    const { main, top } = frames();
    const background = startSolo && !split
      ? `<img class="house-art" fetchpriority="high" src="${ART.soloHouse}" alt="">`
      : split ? '' : backdropHtml(key);
    speechUntil = 0;
    patch(main, `${self?.joined && (!startSolo || split) ? '' : voiceToggleHtml()}${background}<canvas class="rain" data-rain aria-hidden="true"></canvas><div class="flash" data-flash></div><div class="scan"></div><div class="vignette"></div>${pub?.phase === 'day' && self?.joined && !split ? ambienceHtml() : ''}<div class="player-sheet">${body()}</div>${offlineBannerHtml()}${newVersion && pub?.phase !== 'night' ? newVersionBarHtml() : ''}${manualDialogHtml()}`);
    speech.update();
    if (layer !== lastLayer) {
      lastLayer = layer;
      patch(top, layer);
    }
    // 방금 올라온 컷신을 공용 시각 위치로 옮긴다(늦게 받은 기기는 지금 장면부터)
    if (cut) seekAnimations(top.querySelector('.cutscene'), hostNow() - cut.startAt);
    paintClock();
    // 팝업이 떠 있는 동안 뒤 화면이 같이 스크롤되지 않게 한다.
    document.documentElement.classList.toggle('has-popup', layer.trim() !== '');
    if (lastScene && lastScene !== key) runMosaic(el);
    lastScene = key;
    mountRain(el.querySelector('canvas[data-rain]'), key);
    stamp();
    const nameInput = document.getElementById('seat-name') as HTMLInputElement | null;
    if (nameInput && nameUi.draft != null) nameInput.value = nameUi.draft;
    if (nameInput && nameCaret != null) {
      nameInput.focus();
      nameInput.setSelectionRange(nameCaret, nameCaretEnd);
    }
    syncManualDialog(el, manual);
    const newFeed = el.querySelector<HTMLElement>('[data-log-feed]');
    if (newFeed !== oldFeed) {
      feedResize?.disconnect();
      followChat = stick;
      if (newFeed) {
        newFeed.addEventListener('scroll', () => {
          followChat = newFeed.scrollHeight - newFeed.scrollTop - newFeed.clientHeight < 16;
        }, { passive: true });
        feedResize?.observe(newFeed);
      }
    }
    if (newFeed) newFeed.scrollTop = stick ? newFeed.scrollHeight : oldTop;
  }

  /** 화면 본문과 팝업 층. 한 번 만들고 계속 쓴다. */
  function frames(): { main: HTMLElement; top: HTMLElement } {
    let main = el.querySelector<HTMLElement>(':scope > [data-main]');
    let top = el.querySelector<HTMLElement>(':scope > [data-layer]');
    if (!main || !top) {
      el.innerHTML = '<div class="screen-main" data-main></div><div class="screen-layer" data-layer></div>';
      main = el.querySelector<HTMLElement>(':scope > [data-main]')!;
      top = el.querySelector<HTMLElement>(':scope > [data-layer]')!;
      lastLayer = '';
    }
    return { main, top };
  }

  function patch(target: HTMLElement, html: string) {
    patchHtml(target, html);
  }

  function stamp() {
    el.dataset.phase = pub?.phase ?? '';
    el.dataset.seat = self ? String(self.seat) : '';
    el.dataset.spectate = self?.spectate ? 'true' : 'false';
    const kind = effectiveActKind(pub, self);
    el.dataset.canAct = kind !== 'none' ? 'true' : 'false';
    el.dataset.actKind = kind;
    el.dataset.view = pub ? face : '';
    el.dataset.alive = self?.alive ? 'true' : 'false';
    el.dataset.card = cardOpen ? 'open' : 'closed';
    el.dataset.ready = self && pub?.seats[self.seat]?.ready ? 'true' : 'false';
    el.dataset.laststand = pub?.lastStand && (pub.phase === 'day' || pub.phase === 'vote') ? 'true' : 'false';
    // 마지막 밤 카운트다운·복수의 3초: 폰에서도 심장이 뛴다.
    const racing = (startSolo && el.dataset.laststand === 'true') || (!!pub?.revenge && pub.revenge.endsAt > hostNow());
    if (self?.joined && racing && !phoneMuted && pub?.config.soloLevel!=='easy') audio.setHeart(pub?.revenge && pub.revenge.endsAt > 0 ? 150 : 118);
    else audio.setHeart(phoneHeart());
    el.dataset.event = pub && (pub.phase === 'day' || pub.phase === 'vote') ? pub.event?.kind ?? '' : '';
    el.dataset.runoff = pub?.runoff && pub.phase === 'vote' ? 'true' : 'false';
    el.dataset.blackout = pub?.phase === 'day' ? pub.blackout?.state ?? '' : '';
  }

  function body(): string {
    if (!pub) return codeForm();
    if (self?.joined && pub.phase !== 'lobby') return splitView();
    if (self?.joined && startSolo && pub.phase==='lobby') return soloLobby(pub.config.soloLevel??'normal',
      '<details class="case-profile" '+(el.querySelector('.case-profile[open]')?'open':'')+'><summary>내 초상화 바꾸기</summary>'+
      iconPicker()+note()+'</details>',pub.seats[self.seat].name);
    if (self?.joined && !startSolo && pub.phase === 'lobby') return togetherLobby();
    if (!startSolo) return self?.joined ? personal() : seatPicker();
    const acting = effectiveActKind(pub, self) !== 'none';
    const main = face === 'board' ? boardPocket(pub, hostNow(), acting ? '<p class="pip">개인 화면에서 고르세요.</p>' : '') : !self?.joined ? seatPicker() : covered ? cover() : personal();
    return `${viewSwitch()}${main}`;
  }

  /** 게임 중 화면: 위(가로면 왼쪽)는 참가자 카드, 아래(가로면 오른쪽)는 내 화면. 전환 없이 둘 다 보인다. */
  function splitView(): string {
    if (!pub || !self) return '';
    return togetherView();
  }

  /**
   * 같이 하기 화면. 위(가로면 왼쪽)는 원탁, 아래(오른쪽)는 위에서부터
   * ① 지금 할 일 한 줄과 단추 하나 ② 내 직업·수첩·메뉴 ③ 대화 ④ 말하기.
   * 자주 안 쓰는 단추는 메뉴 창으로 모아 탁자와 얼굴을 가리지 않는다.
   */
  function togetherView(): string {
    if (!pub || !self) return '';
    const ended = pub.phase === 'ended';
    return `<div class="split is-together ${startSolo ? 'is-solo' : ''}${reading ? ' is-reading' : ''}" data-split>
      <section class="split-board tod-${timeOfDay()}" aria-label="참가자">
        ${phaseBannerHtml()}
        ${backdropHtml(sceneKey(pub), true)}
        ${pub.phase === 'day' ? ambienceHtml(false) : ''}
        ${pub.phase === 'roulette' ? `<div class="board-roulette">${rouletteSceneHtml(pub)}<p class="board-roulette-cap"><b>${esc(pub.caption)}</b><span>${esc(pub.subcaption)}</span></p></div>` : roundTable()}
      </section>
      <section class="split-me" aria-label="내 화면">
        ${nowStrip()}
        ${meBar()}
        ${covered ? cover() : ended ? resultPane() : talkPane()}
        ${covered ? '' : sayBar()}
      </section>
    </div>`;
  }

  /** 대기실: 모인 친구들이 먼저 보이고, 준비 단추는 늘 화면 아래에 있다. */
  function togetherLobby(): string {
    if (!pub || !self) return '';
    const seats = joinedSeats();
    const mine = pub.seats[self.seat];
    const ready = seats.filter((i) => pub!.seats[i].ready).length;
    const lack = Math.max(0, MIN_PLAYERS - seats.length);
    const friends = seats
      .map((i) => {
        const seat = pub!.seats[i];
        return `<li class="${seat.ready ? 'is-ready' : ''} ${i === self!.seat ? 'is-me' : ''}"><img src="${seatIcon(seat, i)}" alt=""><b>${esc(seat.name)}</b><small>${seat.ready ? '준비 끝' : '고르는 중'}</small></li>`;
      })
      .join('');
    const allReady = !lack && ready === seats.length;
    const line = lack ? `${lack}명 더 오면 시작할 수 있어요` : allReady && inHostSlot ? '모두 모였어요. 시작할까요?' : !mine?.ready ? '이름과 초상화를 고르고 준비를 눌러요' : ready < seats.length ? `${seats.length - ready}명을 기다리고 있어요` : '모두 준비 끝! 방장이 곧 시작해요';
    return `<div class="lobby-together">
      <header class="lb-head"><p>방 번호<b>${esc(pub.roomCode)}</b></p><i></i>
        ${inHostSlot ? '<button type="button" class="tiny lb-host" data-act="host-menu">방장 메뉴</button>' : ''}
        <button type="button" class="tiny" data-act="menu-open" aria-expanded="${menuOpen}">메뉴</button>
        <button type="button" class="tiny" data-mafia-home aria-label="마피아 하우스 홈으로">홈</button></header>
      <section class="lb-friends" aria-label="모인 사람"><h2>저택에 모인 사람 ${seats.length}명</h2><ul data-count="${seats.length}">${friends}</ul>
        ${pub.config.caseFile ? '<p class="lb-file">오늘은 사건 파일 01 · 자정의 다이아몬드</p>' : ''}</section>
      <section class="lb-me"><h2>내 이름과 초상화</h2>
        <div class="lb-name"><img src="${seatIcon(mine, self.seat)}" alt="">${seatNameField(mine?.name ?? '')}</div>
        ${iconPicker()}</section>
      <footer class="lb-foot"><p role="status">${esc(notice && !isNameSuccessNotice(notice) && notice !== NAME_SAVING ? notice : line)}</p>${allReady && inHostSlot ? '<button type="button" class="primary" data-act="host-start">게임 시작</button>' : readyToggle(mine?.ready === true)}</footer>
    </div>`;
  }

  /** 지금 할 일. 큰 글 한 줄, 작은 도움말 한 줄, 그리고 그 일을 하는 단추 하나. */
  function nowStrip(): string {
    const now = nowText();
    const timer = reading && pub && clockOf(pub, hostNow());
    const remaining = timer ? `<span class="reading-time" aria-live="off"><span data-clock>${timer.text}</span>초</span> ` : '';
    return `<section class="now-strip tone-${now.tone}" data-now aria-live="polite">
      <p class="now-text"><b>${remaining}${esc(now.big)}</b>${notice && !isNameSuccessNotice(notice) ? `<small class="is-alert" role="alert">${esc(notice)}</small>` : now.small ? `<small>${esc(now.small)}</small>` : ''}</p>
      ${nowButton()}
    </section>`;
  }

  function nowText(): { big: string; small: string; tone: string } {
    if (!pub || !self) return { big: '', small: '', tone: 'calm' };
    const nameOf = (seat: number | null | undefined) => (seat == null || seat < 0 ? '' : pub!.seats[seat]?.name ?? '');
    if (pub.phase === 'ended') {
      const won = self.role ? (roleDef(self.role).team === 'mafia') === (pub.winner === 'mafia') : false;
      const king = (pub.detectiveKings ?? []).includes(self.seat);
      return { big: won ? '우리 편이 이겼어요!' : `${pub.winner === 'mafia' ? '마피아' : '시민'} 편이 이겼어요`, small: king ? `내가 ${DETECTIVE_KING}!` : pub.winReason, tone: won ? 'win' : 'lose' };
    }
    if (pub.phase === 'roulette') return { big: '러시안 룰렛', small: '마피아가 지령을 두 번 어겼어요', tone: 'vote' };
    if (pub.revenge && pub.revenge.endsAt > 0) return { big: '복수의 화신이 고르는 중', small: '숨죽이고 지켜봐요', tone: 'vote' };
    if (startSolo && (!self.alive || self.spectate)) return { big: '마지막 추리가 남았어요', small: '마피아 한 명을 맞히고 결말을 봐요', tone: 'ghost' };
    if (self.ghost && !self.ghost.eye) return self.ghost.vote === 'ready'
      ? { big: '마지막 한 표가 남아 있어요', small: '재판에서 딱 한 번 쓸 수 있어요. 말은 하지 않기!', tone: 'ghost' }
      : { big: '유령은 조용히 지켜봐요', small: self.role === 'citizen' ? '한 표는 썼어요. 밤마다 짚어서 추리왕을 노려요' : '한 표는 썼어요. 말하거나 손짓하지 않기', tone: 'ghost' };
    if (!self.alive || self.spectate) return { big: '유령은 조용히 지켜봐요', small: ghostEye ? '비밀이에요! 말하거나 손짓하지 않기' : '유령의 눈으로 모두의 직업을 볼 수 있어요', tone: 'ghost' };
    if (pub.phase === 'night') {
      return self.ack != null
        ? { big: '골랐어요. 숨죽여 기다려요', small: `${pub.nightCast ?? 0}/${pub.alive}명 완료`, tone: 'night' }
        : { big: nightTitleOf(pub, self), small: '밤 화면에서 고르고 확인을 눌러요', tone: 'night' };
    }
    if (pub.phase === 'reveal') {
      if (pub.defense) return { big: '변호사의 선택', small: `변호사가 ${nameOf(pub.defense.target)} 님을 살릴지 고민해요`, tone: 'vote' };
      return { big: '표를 여는 중이에요', small: '누가 누구를 찍었는지는 비밀이에요', tone: 'vote' };
    }
    if (pub.phase === 'vote') {
      const vote = myVote();
      if (vote === ABSTAIN_TARGET) return { big: '기권했어요', small: '마감 전까지 바꿀 수 있어요', tone: 'done' };
      if (vote != null) return { big: `내 표 → ${nameOf(vote)}`, small: praised === phaseKey() ? '잘했어요! 이제 혼자서도 할 수 있어요' : '마감 전까지 바꿀 수 있어요', tone: 'done' };
      if (pub.runoff) return { big: '결선! 후보를 눌러요', small: trialOn(pub.config) ? '가장 많이 받은 사람이 불빛 아래 서요' : '가장 많이 받은 사람이 떠나요', tone: 'vote' };
      return trialOn(pub.config)
        ? { big: '재판에 세울 사람을 눌러요', small: '가장 많이 받은 한 명이 최후의 변론을 해요', tone: 'vote' }
        : { big: '떠나보낼 사람을 눌러요', small: soloOrder() || `${majorityNeed(pub.alive)}표가 모이면 떠나요`, tone: 'vote' };
    }
    const report = startSolo ? soloBrief?.()?.report ?? null : null;
    if (report != null) return { big: `${nameOf(report)} 님은 마피아예요!`, small: '아래 ‘조사 결과’를 눌러 모두에게 알려요', tone: 'soon' };
    const mark = mySuspect();
    const ratio = clockOf(pub, hostNow())?.ratio ?? 1;
    if (ratio <= 0.25) return { big: '곧 투표예요!', small: mark != null && mark >= 0 ? `내 의심 → ${nameOf(mark)}` : '누구를 보낼지 정해요', tone: 'soon' };
    if (reading) return {
      big: '대화 기록',
      small: soloOrder() || (mark != null && mark >= 0 ? `내 의심 → ${nameOf(mark)}` : '원탁 보기에서 사람을 골라요'),
      tone: 'day',
    };
    if (mark != null && mark >= 0) return { big: `내 의심 →\u00a0${nameOf(mark)}`, small: '다시 누르면 지워져요', tone: 'done' };
    const brief = soloBrief?.();
    if (brief) return { big: '수상한 사람을 눌러요', small: soloOrder() || (brief.done ? brief.goal : brief.line), tone: 'day' };
    return { big: '수상한 사람을 눌러요', small: pub.day <= 1 ? '첫 토론! 이야기하고 ?를 붙여요' : '어젯밤 일을 이야기하고 ?를 붙여요', tone: 'day' };
  }

  /** 혼자 하는 마피아에게는 지령을 늘 보여 준다. 옆에서 볼 사람이 없고, 어기면 이겨도 지기 때문이다. */
  function soloOrder(): string {
    const text = startSolo ? orderNow()?.text ?? '' : '';
    return text ? `지령 · ${text}` : '';
  }

  /** 지금 단계에 필요한 단추 하나. */
  function nowButton(): string {
    if (!pub || !self) return '';
    if (startSolo && pub.phase === 'ended') return '<button type="button" class="now-go is-again" data-file="next"><b>새 사건</b><small>바로 시작</small></button>';
    if (pub.phase === 'ended') return inHostSlot ? '<button type="button" class="now-go is-again" data-act="host-rematch"><b>다시 하기</b><small>같은 친구들과</small></button>' : '';
    if (startSolo && (!self.alive || self.spectate)) return '<button type="button" class="now-go" data-file="desk"><b>마지막 추리</b><small>결말 보기</small></button>';
    if (!self.alive || self.spectate) {
      return `<button type="button" class="now-go" data-act="ghost-eye" aria-pressed="${ghostEye}"><b>${ghostEye ? '눈 감기' : '유령의 눈'}</b><small>${ghostEye ? '직업 숨기기' : eyeOpen() || self.ghost?.vote !== 'ready' ? '직업 보기' : '표 버리고 보기'}</small></button>`;
    }
    if (pub.phase === 'night' && nightHidden === pub.day) return '<button type="button" class="now-go" data-act="night-show"><b>밤 화면</b><small>다시 열기</small></button>';
    if (effectiveActKind(pub, self) === 'vote') {
      const on = myVote() === ABSTAIN_TARGET;
      return `<button type="button" class="now-go is-quiet ${on ? 'is-on' : ''}" data-target="${ABSTAIN_TARGET}" aria-pressed="${on}"><b>기권</b><small>모르겠어요</small></button>`;
    }
    if (canAgreeNext(pub.phase)) {
      const mine = pub.nextReady?.[self.seat] === true;
      const tally = nextAgreeTally(pub);
      // 단추 바탕이 동의한 만큼 차오른다: 몇 명이 더 누르면 넘어가는지 숫자를 몰라도 보인다.
      return `<button type="button" class="now-go is-fill ${mine ? 'is-on' : ''} ${guideGo() ? 'is-guided' : ''}" data-act="agree-next" aria-pressed="${mine}" style="--fill:${Math.min(100, Math.round((tally.agree / Math.max(1, tally.need)) * 100))}%"><b>${mine ? '✓ 기다리는 중' : '투표하러 가기'}</b><small>${startSolo && pub.config.soloLevel === 'easy' ? '다 읽고 눌러요' : `${tally.agree}/${tally.need}명 찬성`}</small>${guideGo() ? GUIDE_HAND : ''}</button>`;
    }
    return '';
  }

  /** 내 직업·수첩·메뉴·홈. 늘 같은 자리에 있다. */
  function meBar(): string {
    if (!pub || !self) return '';
    const role = self.role && !(self.spectate && pub.phase !== 'ended')
      ? `<button type="button" class="tiny bar-role" data-act="toggle-card" aria-pressed="${cardOpen}">내 직업</button>` : '';
    const slips = pub.config.slips ? '<button type="button" class="tiny" data-act="notebook">추리 수첩</button>' : '';
    const zoom = pub.phase === 'day' && !covered && !pub.blackout && !pub.revenge
      ? `<button type="button" class="tiny read-toggle" data-act="toggle-reading" aria-expanded="${reading}" aria-controls="chat-log">${reading ? '원탁 보기' : '대화 크게'}</button>` : '';
    return `<nav class="me-bar" aria-label="내 도구">${role}${caseButton()}${slips}${zoom}<i></i>
      <button type="button" class="tiny bar-icon" data-act="menu-open" aria-expanded="${menuOpen}">메뉴</button>
      <button type="button" class="tiny bar-icon" data-mafia-home aria-label="마피아 하우스 홈으로">홈</button></nav>`;
  }

  function talkPane(): string {
    const rows = feedRows();
    return `<aside class="me-log" id="chat-log" aria-label="대화와 기록"><ol class="log-feed" data-log-feed>${rows.map((row) => row.html).join('') || '<li class="log-sys">아직 기록이 없어요.</li>'}</ol></aside>`;
  }

  /** 끝난 뒤: 직업 공개 → 추리왕 → 되감기. */
  function resultPane(): string {
    return `<div class="result-pane">${startSolo ? '<button type="button" class="end-open" data-file="desk"><b>사건의 결말 보기</b><small>숨은 이야기 · 내가 잘한 점 · 업적</small></button>' : ''}${castReveal()}${endedBanner()}${endedGuesses()}
      ${inHostSlot ? '' : '<p class="quiet">방장이 다시 하기를 누르면 같은 자리에서 이어서 해요.</p>'}</div>`;
  }

  /** 누가 무엇이었는지: 이긴 편부터 직업 카드를 한꺼번에 뒤집어 보여 준다. */
  function castReveal(): string {
    if (!pub) return '';
    const rows = pub.revealedRoles ?? [];
    if (!rows.length) return '';
    let order = 0;
    const side = (team: 'mafia' | 'town') => {
      const mine = rows.filter((row) => (row.role === 'mafia') === (team === 'mafia'));
      const won = pub!.winner === team;
      return `<section class="cast-side is-${team} ${won ? 'is-won' : ''}"><h3>${team === 'mafia' ? '마피아 편' : '시민 편'}${won ? '<em>승리</em>' : ''}</h3>
        <ul>${mine.map((row) => {
          const seat = pub!.seats[row.seat];
          return `<li class="${row.seat === self?.seat ? 'is-me' : ''}" style="--i:${order++}"><span class="cast-card"><img src="${roleArt(row.role, effectiveIcon(seat ?? {}, row.seat))}" alt=""><img class="cast-face" src="${seatIcon(seat, row.seat)}" alt=""></span><b>${esc(seat?.name ?? '')}</b><small>${esc(roleName(row.role))}</small></li>`;
        }).join('')}</ul></section>`;
    };
    return `<div class="cast-reveal">${pub.winner === 'mafia' ? side('mafia') + side('town') : side('town') + side('mafia')}</div>`;
  }

  /** 내 직업 카드 창: 그림과 함께 크게. */
  function roleSheet(): string {
    if (!cardOpen || !pub || !self || !self.role || covered) return '';
    return `<div class="claim-veil" data-act="toggle-card"><div class="claim-sheet role-sheet" role="dialog" aria-label="내 직업">
      <button type="button" class="pop-x" data-act="toggle-card" aria-label="닫기">✕</button>
      ${myRoleArt()}
      ${roleMini()}
    </div></div>`;
  }

  function myRoleArt(): string {
    if (!self?.role) return '';
    return `<img class="role-art" src="${roleArt(self.godfather ? 'godfather' : self.role, effectiveIcon(pub?.seats[self.seat] ?? {}, self.seat))}" alt="">`;
  }

  /** 메뉴 창: 자주 쓰지 않는 것만 모았다. */
  function menuSheet(): string {
    if (!menuOpen || !pub || !self) return '';
    return `<div class="claim-veil" data-act="menu-close"><div class="claim-sheet menu-sheet" role="dialog" aria-label="메뉴">
      <button type="button" class="pop-x" data-act="menu-close" aria-label="닫기">✕</button>
      <p class="cp-title">메뉴</p>
      <div class="menu-grid">
        ${inHostSlot ? `<button type="button" class="primary is-wide" data-act="host-menu">${startSolo ? '게임 설정' : '방장 메뉴 열기'}</button>` : ''}
        ${pub.phase === 'lobby' || startSolo ? '' : '<button type="button" data-act="cover">화면 가리기</button>'}
        ${manualButtonHtml()}
        <button type="button" data-act="phone-sound" aria-pressed="${!phoneMuted}">소리 ${phoneMuted ? '켜기' : '끄기'}</button>
        <button type="button" data-act="phone-voice" aria-pressed="${phoneVoice}">안내 음성 ${phoneVoice ? '끄기' : '켜기'}</button>
        <button type="button" data-act="rain">${rainLabel()}</button>
        <button type="button" data-act="gfx">${gfxLabel()}</button>
        ${logSpeedHtml()}
        ${inHostSlot ? '' : '<button type="button" class="leave-game is-wide" data-act="leave-game">방에서 나가기</button>'}
      </div>
    </div></div>`;
  }

  /** 탁자 가운데에 크게 적는 '지금 할 일'. 단계와 직업에 따라 다르다. */
  function mission(): { title: string; line: string } {
    if (!pub || !self) return { title: '', line: '' };
    const ghost = self.spectate || !self.alive;
    if (pub.phase === 'night') {
      if (ghost) return { title: '밤', line: '유령은 조용히' };
      if (self.ack != null) return { title: '밤 · 확인 완료', line: '다른 사람을 기다려요' };
      const what = { mafia: '없앨 사람 고르기', police: '조사할 사람 고르기', doctor: '지킬 사람 고르기', lawyer: '의심 가는 사람 고르기', detective: '두 사람 고르기', avenger: '의심 가는 사람 고르기', citizen: '의심 가는 사람 고르기' } as const;
      return { title: '밤 · 몰래 고르기', line: self.role ? what[self.role] : '한 명 고르기' };
    }
    if (pub.phase === 'day') return { title: '낮 · 토론 시간', line: ghost ? '유령은 조용히' : '이야기하고\n? 붙이기' };
    if (pub.phase === 'vote') {
      if (ghost) return { title: pub.runoff ? '결선 투표' : '투표 시간', line: '유령은 조용히' };
      if (pub.runoff) return { title: '결선 투표', line: myVote() == null ? '후보 중에 누르기' : '투표 완료 · 바꿀 수 있어요' };
      return { title: '투표 시간', line: myVote() == null ? (trialOn(pub.config) ? '재판에 세울 사람 누르기' : '떠나보낼 사람 누르기') : '투표 완료 · 바꿀 수 있어요' };
    }
    if (pub.revenge && pub.revenge.endsAt > 0) return { title: '복수의 화신', line: self?.revengeAsk ? '데려갈 사람 누르기' : '숨죽이고 지켜봐요' };
    if (pub.phase === 'reveal' && pub.defense) return { title: '변호사의 선택', line: '변호사가 고민 중…' };
    if (pub.phase === 'reveal') return { title: '개표 중', line: '표가 하나씩 열려요' };
    if (pub.phase === 'roulette') return { title: '러시안 룰렛', line: '숨죽이고 지켜봐요' };
    if (pub.phase === 'ended') return { title: pub.winner === 'mafia' ? '마피아 승리' : '시민 승리', line: 'MVP 추리왕 발표' };
    return { title: '', line: '' };
  }

  /** 낮(아침·토론·투표)인지 밤인지. 탁자와 배경 색이 달라진다. */
  function timeOfDay(): 'night' | 'morning' | 'day' | 'vote' | 'end' {
    if (!pub) return 'day';
    if (pub.phase === 'night' || pub.phase === 'roulette') return 'night';
    if (pub.phase === 'morning') return 'morning';
    if (pub.phase === 'vote' || pub.phase === 'reveal') return 'vote';
    if (pub.phase === 'ended') return 'end';
    return 'day';
  }

  /** 원탁: 나는 맨 아래, 나머지는 시계 방향으로 둘러앉는다. 가운데에 단계와 시간. */
  function roundTable(): string {
    if (!pub || !self) return '';
    const seats = joinedSeats();
    const n = seats.length;
    const mine = Math.max(0, seats.indexOf(self.seat));
    const size = n <= 8 ? 'is-roomy' : n <= 12 ? 'is-mid' : 'is-tight';
    const discussion = pub.phase === 'day';
    const active = currentSpeech(pub,hostNow());
    speechUntil = active?.until ?? 0;
    if (startSolo) {
      const brief = soloBrief?.();
      provenClear = new Set(brief?.clear ?? (pub.phase === 'lobby' ? [] : [...provenClear]));
      provenMafia = new Set(brief?.found ?? (pub.phase === 'lobby' ? [] : [...provenMafia]));
    }
    guideShown = guideSeat();
    goShown = guideGo();
    const cards = seats
      .map((index, order) => {
        const angle = Math.PI / 2 + ((order - mine) * 2 * Math.PI) / n;
        // Draw the diagonal seats a little inwards so eight frames clear each other on short screens.
        const diagonal = startSolo && n === 8 && (order - mine) % 2 !== 0;
        const x = 50 + (diagonal ? 34 : 41) * Math.cos(angle);
        const y = 50 + (startSolo ? 39 : 40) * Math.sin(angle);
        // 말풍선은 탁자 칸 밖으로 나가지 않게: 위쪽 자리는 아래로, 가장자리 자리는 안쪽으로 연다.
        const bubble = `${y < 45 ? 'is-below' : 'is-above'} ${x < 32 ? 'is-from-left' : x > 68 ? 'is-from-right' : ''}`;
        const line = active?.line.seat===index ? speechHtml(active.line,bubble,discussion) : '';
        // 표가 탁자 가운데에서 이 자리로 날아온다: 가운데까지의 거리를 함께 넘긴다.
        return seatCard(index, `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--from-x:${(50 - x).toFixed(1)}cqw;--from-y:${(50 - y).toFixed(1)}cqh`, line);
      })
      .join('');
    const clock = clockOf(pub, hostNow());
    const cast =
      pub.phase === 'vote'
        ? `${pub.voteCast ?? 0}/${pub.alive} 투표`
        : pub.phase === 'night'
          ? `${pub.nightCast ?? 0}/${pub.alive} 완료`
          : canAgreeNext(pub.phase)
            ? pub.config.soloLevel==='easy'?'천천히 읽어요':`넘어가기 ${nextAgreeTally(pub).agree}/${nextAgreeTally(pub).need}`
            : `${pub.alive}명 남음`;
    const todo = mission();
    const lastBallot = revealHush();
    return `<div class="round-table ${size} ${lastBallot ? 'is-hush' : ''}" data-count="${n}">
    <div class="table-top has-art" style="--table-img:url(${startSolo ? ART.soloTable : ART.tableTop})">
      ${pub.phase === 'day' ? chandelierHtml('table-chandelier') : ''}
      <i class="sky" aria-hidden="true"></i>
      <b>${esc(todo.title || phaseLabel(pub))}</b>
      ${clock ? `<em class="${clock.low ? 'is-low' : ''}"><span data-clock>${clock.text}</span>초</em>` : ''}
      ${revealCenter()}
      <small>${pub.phase === 'reveal' ? '' : esc(pub.phase === 'ended' ? `${pub.day}일 만에 끝났어요` : pub.phase === 'vote' ? cast : `${phaseLabel(pub)} · ${pub.alive}명 남음`)}</small>
    </div>
    ${cards}
  </div>`;
  }

  /** 마지막 한 표만 남은 순간. 가장 많이 받은 사람만 남기고 탁자가 어두워진다. */
  function revealHush(): boolean {
    return !!pub && pub.phase === 'reveal' && (pub.defense != null || (pub.revealTotal > 1 && pub.revealShown === pub.revealTotal - 1));
  }

  function revealCenter(): string {
    if (!pub || pub.phase !== 'reveal') return '';
    const need = pub.runoff || trialOn(pub.config) ? 0 : majorityNeed(pub.alive);
    const total = pub.revealTotal || 0;
    return `<em>${pub.revealShown}<i>/${total}표</i></em><strong class="todo">${pub.defense ? '변호사가 고민 중…' : revealHush() ? '마지막 한 표…' : need ? `${need}표면 떠나요` : trialOn(pub.config) ? '1등이 불빛 아래로' : '많이 받은 사람이 떠나요'}</strong>`;
  }

  /** 개표: 이 자리에 쌓인 표. 표가 하나 늘 때마다 봉투 하나가 탁자 가운데에서 날아온다. */
  function ballotPile(index: number): string {
    if (!pub || pub.phase !== 'reveal') return '';
    const count = (pub.voteCounts ?? []).find((row) => row.seat === index)?.count ?? 0;
    if (!count) return '';
    const need = majorityNeed(pub.alive);
    const soft = !!pub.runoff || trialOn(pub.config);
    const over = !soft && count >= need;
    return `<span class="ballots ${over ? 'is-over' : ''}" aria-label="${count}표">${Array.from({ length: count }, (_, i) => `<img class="ballot" style="--n:${i}" src="${ART.ballot}" alt="">`).join('')}</span>
      <b class="tally ${over ? 'is-over' : count === need - 1 && !soft ? 'is-edge' : ''}">${count}${soft ? '' : `<small>/${need}</small>`}</b>`;
  }

  /** 지금 가장 많은 표를 받은 자리인지(동점이면 모두). */
  function leading(index: number): boolean {
    if (!pub) return false;
    if (pub.defense) return pub.defense.target === index;
    const counts = pub.voteCounts ?? [];
    const max = Math.max(0, ...counts.map((row) => row.count));
    return max > 0 && counts.some((row) => row.seat === index && row.count === max);
  }

  /** 자리 밑에 적을 직업: 끝난 뒤에는 모두, 유령의 눈을 뜬 동안에는 유령에게만. */
  function shownRole(index: number) {
    if (!pub) return null;
    if (pub.phase === 'ended') return pub.revealedRoles?.find((row) => row.seat === index)?.role ?? null;
    if (ghostEye && eyeOpen() && self && (!self.alive || self.spectate)) return dossier?.roles.find((row) => row.seat === index)?.role ?? null;
    return null;
  }

  function joinedSeats(): number[] {
    if (!pub) return [];
    const seats = Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []);
    return seats.flatMap((seat, index) => (seat?.joined ? [index] : []));
  }

  function seatCard(index: number, place = '', bubble = ''): string {
    if (!pub || !self) return '';
    const seat = pub.seats[index];
    const kind = effectiveActKind(pub, self);
    const gone = !seat.alive;
    let pick = false;
    let tag = '';
    if (kind === 'vote' && myVote() === index) {
      pick = true;
      tag = '내 표';
    } else if (pub.phase === 'night' && kind === 'protect' && self.blockedTarget === index) {
      tag = '어제 지킴';
    } else if (pub.phase === 'night' && (myPick() === index || (self.role === 'detective' && self.pick2 === index))) {
      pick = true;
      tag = self.ack != null ? '확정' : '고름';
    } else if ((pub.phase === 'day' || pub.phase === 'vote') && mySuspect() === index && kind !== 'vote') {
      pick = true;
      tag = '내 의심';
    }
    const fellow = myFellows().some((f) => f.seat === index) && index !== self.seat;
    const tappable = !gone && !needsRoleCheck() && cardTappable(index);
    const marks = suspectMarksHtml(pub, index);
    const guided = guideShown === index;
    const cand = !!pub.runoff && pub.phase === 'vote' && pub.runoff.cands.includes(index);
    const known = shownRole(index);
    return `<button type="button" class="seat-card ${guided ? 'is-guided' : ''} ${pub.phase === 'reveal' && leading(index) ? 'is-leading' : ''} ${cand ? 'is-runoff' : ''} ${pick ? 'is-pick' : ''} ${gone ? 'is-gone' : ''} ${index === self.seat ? 'is-me' : ''} ${fellow ? 'is-fellow' : ''} ${known && pub.phase === 'ended' ? ((known === 'mafia') === (pub.winner === 'mafia') ? 'is-won' : 'is-lost') : ''}" data-seat-card="${index}" style="${place}" ${tappable ? '' : 'disabled'} ${tag ? `data-tag="${tag}"` : ''} aria-pressed="${pick}">
      ${marks}
      ${bubble}
      ${ballotPile(index)}
      ${guided ? GUIDE_HAND : ''}
      ${index === self.seat ? '<i class="me-tag">나</i>' : fellow ? '<i class="me-tag is-fellow">같은 편</i>' : !gone && provenMafia.has(index) && !known ? '<i class="me-tag is-found">마피아</i>' : !gone && provenClear.has(index) ? '<i class="me-tag is-clear">결백</i>' : ''}
      ${gone ? `<img src="${seatIcon(seat, index)}" alt="">` : faceHtml(pub, seat, index, hostNow())}
      <span>${esc(seat.name)}</span>
      ${known ? `<small class="dead-role is-known role-${known}">${esc(roleDef(known).name)}</small>` : gone ? (seat.deadRole ? `<small class="dead-role role-${seat.deadRole}">${esc(roleDef(seat.deadRole).name)}</small>` : '<small>떠남</small>') : ''}
    </button>`;
  }

  /** 이번 판 같은 편. 마피아가 아니면 늘 빈 목록(지난 판 기록이 섞이지 않게). */
  function myFellows() {
    if (!self || self.role !== 'mafia' || !pub || pub.phase === 'lobby') return [];
    return board?.members ?? self.fellows ?? [];
  }

  function cardTappable(index: number): boolean {
    if (!pub || !self || !self.alive || self.spectate || busy || covered) return false;
    const kind = effectiveActKind(pub, self);
    // 결선 투표: 후보만 누를 수 있다(내 자리는 기권).
    if (kind === 'vote') return !pub.runoff || pub.runoff.cands.includes(index) || index === self.seat;
    // 의사는 어젯밤 지킨 사람을 이틀 연속 지킬 수 없다.
    if (kind === 'protect' && self.blockedTarget === index) return false;
    if (kind === 'kill' || kind === 'protect' || kind === 'investigate' || kind === 'ack') return self.ack == null;
    if (canMarkSuspect(pub.phase)) return index !== self.seat;
    return false;
  }

  /** 지금 지령(마피아 화면 전용). 동료 보드가 더 새로우면 그쪽 글을 쓴다. */
  function orderNow(): { text: string; howTo: string; hint: string; fails: number } | null {
    if (!self || self.role !== 'mafia' || !self.directive) return null;
    return {
      text: board?.directiveText || self.directive.text,
      howTo: board?.directiveHowTo || self.directive.howTo || '',
      hint: board?.directiveHint || self.directive.hint || '',
      fails: self.directive.fails ?? 0,
    };
  }

  /**
   * 마피아 두목이 보낸 메시지. 붉은 봉인 편지처럼 한 줄씩 떠오른다.
   * full이면 조건 설명과 힌트, 실패 경고까지 모두 보인다.
   */
  function bossLetter(full = true): string {
    const order = orderNow();
    if (!order) return '';
    const oneLeft = order.fails % 2 === 1;
    // 처음 본 뒤 잠깐만 한 줄씩 떠오르게 하고, 그 뒤 다시 그릴 때는 바로 보인다.
    const born = letterBorn.get(order.text) ?? Date.now();
    letterBorn.set(order.text, born);
    const typing = Date.now() - born < 2600;
    return `<div class="boss-letter ${oneLeft ? 'is-last' : ''} ${typing ? 'is-typing' : ''}" data-directive>
      <p class="bl-from">☠ 마피아 두목이 보낸 메시지</p>
      <p class="bl-warn">${esc(BOSS_WARNING)}</p>
      <p class="bl-order"><small>오늘의 지령</small>${esc(order.text)}</p>
      ${full && order.howTo ? `<p class="bl-how"><b>이렇게 하면 성공</b>${esc(order.howTo)}</p>` : ''}
      ${order.hint ? `<p class="bl-hint"><b>💡 힌트</b>${esc(order.hint)}</p>` : ''}
      ${full ? `<p class="bl-count">지령을 어기면 실패. 실패가 두 번 쌓이면 러시안 룰렛으로 <b>마피아 한 명이 처단</b>됩니다. 지금까지 실패 <b>${order.fails}</b>번${oneLeft ? ' · <em>한 번만 더 어기면 룰렛!</em>' : ''}</p>` : ''}
      ${(board?.forges ?? []).map((row) => `<p class="bl-hint"><b>위조 쪽지</b> ${esc(row.name)}: ${esc(row.text)}</p>`).join('')}
    </div>`;
  }

  /** 마피아 지령(오른쪽 내 직업 카드 안). */
  function directiveCard(_text: string): string {
    return bossLetter(true);
  }

  /** 게임 시작: 직업 카드가 뒷면으로 뜨고, 눌러서 뒤집는다. */
  function roleModal(): string {
    if (!needsRoleCheck() || !self || !self.role) return '';
    const flipped = roleFlipped === gameKey() && Date.now() - flipAt >= 760;
    const role = pub?.config.soloLevel==='easy'?{...roleDef(self.role),...juniorRoles[self.role]}:roleDef(self.role);
    const fellows = myFellows().filter((fellow) => fellow.seat !== self!.seat);
    return `<div id="pop-role" class="modal-veil role-modal is-art ${flipped ? 'is-flipped' : ''} ${self.role === 'mafia' ? 'is-mafia' : ''}" data-role-modal role="dialog" aria-modal="true">
      ${flipped ? '<button type="button" class="pop-x" data-act="role-seen" aria-label="닫기">✕</button>' : ''}
      <div class="rm-card">
      <p class="whisper">아무도 모르게 확인하세요…</p>
      <button type="button" class="flip-card" data-act="flip-role" aria-label="직업 카드 뒤집기" ${flipped ? 'disabled' : ''}>
        <span class="flip-inner">
          <span class="flip-back"><em>눌러서 뒤집기</em><small>${startSolo?'직업을 확인하면 사건 수첩이 열려요':'옆 사람에게 안 보이게<br>손으로 가려요'}</small></span>
          <span class="flip-front role-${self.role}">
            ${flipped ? myRoleArt() : ''}
            <span class="role-name">${self.godfather ? '대부' : esc(role.name)}</span>
            <span class="role-blurb">${esc(role.blurb)}</span>
            ${skillsHtml(role)}
            ${fellows.length ? `<span class="fellow-line">같은 편: ${fellows.map((f) => esc(f.name) + (f.godfather ? '(대부)' : '')).join(', ')}</span>` : ''}
            ${self.godfather ? `<span class="godfather-line">경찰이 조사해도 시민으로 나와요. 탐정은 속일 수 없어요.</span>` : ''}
            ${self.lover ? `<span class="lover-line">💕 연인: ${esc(self.lover.name)} — 한 명이 떠나면 다른 한 명도 슬픔에 떠나요.</span>` : ''}
          </span>
        </span>
      </button>
      </div>
      <div class="rm-side">
      ${flipped && self.role === 'mafia' ? bossLetter(!startSolo) : ''}
      ${flipped ? `<div class="rm-skills${self.role === 'mafia' ? ' role-mafia is-mafia' : ''}">${skillsHtml(role)}</div>` : ''}
      <button type="button" class="primary big" data-act="role-seen" ${flipped ? '' : 'disabled'}>${flipped ? startSolo ? '사건 수첩 열기' : pub?.sight && sightOpen(pub) ? '내가 본 장면 보기' : '확인했어요 · 카드 덮기' : '카드를 먼저 뒤집으세요'}</button>
      </div>
    </div>`;
  }

  /** 밤: 모두가 같은 모양의 화면에서 고른다. 고개를 들 틈이 없게 화면 전체를 덮는다. */
  function nightModal(): string {
    if (!pub || !self || !self.joined || pub.phase !== 'night' || needsRoleCheck() || nightHidden === pub.day) return '';
    const art = `style="--omen-art:url('${ART.omenNight}')"`;
    const easy=pub.config.soloLevel==='easy';
    const head = easy?`<header class="nv-head"><p>밤이 되었어요</p><p class="nv-sub">천천히 골라도 돼요.</p></header>`:`<header class="nv-head">
        <p class="nv-scary">마피아가 희생자를 물색하고 있습니다…</p>
        <p class="nv-sub">${startSolo ? self.role === 'mafia' ? '모두 잠들었어요. 어둠 속에서 한 명을 골라요.' : '발소리가 가까워져요. 숨을 죽여요….' : '고개를 들지 마세요. 누군가와 눈이 마주치면 의심 받을 수 있습니다….'}</p>
        <em class="nv-clock"><span data-clock></span>초</em>
      </header>`;
    if (self.ghost && !self.ghost.eye && self.role !== 'mafia') {
      // 유령도 밤마다 의심 가는 사람을 짚는다. 확인은 없다: 아침이 될 때까지 바꿀 수 있다.
      const mine = self.ghost.pick;
      const cards = joinedSeats().filter((i) => pub!.seats[i]?.alive).map((i) => `<button type="button" class="nv-seat ${mine === i ? 'is-pick' : ''}" data-act="ghost-pick" data-v="${i}" aria-pressed="${mine === i}">${mine === i ? '<i>짚음</i>' : ''}<img src="${seatIcon(pub!.seats[i], i)}" alt=""><span>${esc(pub!.seats[i].name)}</span></button>`);
      return `<div id="pop-night-${pub.day}" class="night-veil is-ghost is-guess" ${art} data-night-modal role="dialog" aria-modal="true"><button type="button" class="pop-x" data-act="night-hide" aria-label="닫기">✕</button>
        <div class="nv-side">${head}</div><div class="nv-main">
        <h2 class="nv-ask">유령의 촉: 마피아는 누구일까요?</h2>
        <p class="nv-memo"><b>알아 두기</b><span>${self.role === 'citizen' ? '맞히면 추리왕 점수! 떠난 뒤에도 계속 쌓여요.' : '마지막 한 표를 누구에게 쓸지 미리 정해 두세요.'}</span></p>
        <div class="nv-grid" data-count="${cards.length}">${cards.join('')}</div>
        <p class="nv-wait">${mine == null ? '한 명을 짚어 보세요' : `${esc(pub.seats[mine]?.name ?? '')} 님을 짚었어요. 아침까지 바꿀 수 있어요`}</p></div>
      </div>`;
    }
    if (!self.alive || self.spectate) {
      return `<div id="pop-night-${pub.day}" class="night-veil is-ghost" ${art} data-night-modal role="dialog" aria-modal="true"><button type="button" class="pop-x" data-act="night-hide" aria-label="닫기">✕</button>${head}
        <h2 class="nv-ask">유령은 조용히 기다리세요</h2>
        <p class="nv-tip">${startSolo ? '낮이 되면 화면이 돌아와요.' : '말하거나 손짓하면 안 됩니다. 낮이 되면 화면이 돌아와요.'}</p>
      </div>`;
    }
    const role = self.role;
    const done = self.ack != null;
    const detective = role === 'detective';
    const pick = detective ? self.pick : myPick();
    const pick2 = detective ? self.pick2 ?? null : null;
    const fellows = myFellows().filter((f) => f.seat !== self!.seat);
    const fellowSeats = new Set(fellows.map((f) => f.seat));
    const seats = joinedSeats().filter((i) => pub!.seats[i]?.alive && (i !== self!.seat || role === 'doctor'));
    const cards = seats
      .map((i) => {
        const seat = pub!.seats[i];
        const blocked = role === 'doctor' && self!.blockedTarget === i;
        const mate = role === 'mafia' && fellowSeats.has(i);
        const mateHere = fellows.filter((f) => f.pick === i).length;
        const on = pick === i || pick2 === i;
        const tag = blocked ? '어제 지킴' : mate ? '같은 편' : on ? (done ? '확정' : '고름') : mateHere ? `동료 ${mateHere}` : '';
        return `<button type="button" class="nv-seat ${on ? 'is-pick' : ''} ${mateHere ? 'is-mate-pick' : ''}" data-seat-card="${i}" ${done || blocked || mate ? 'disabled' : ''}>
          ${tag ? `<i>${esc(tag)}</i>` : ''}
          <img src="${seatIcon(seat, i)}" alt="">
          <span>${esc(seat.name)}${i === self!.seat ? ' (나)' : ''}</span>
        </button>`;
      })
      .join('');
    const tip = easy && role?role==='citizen'?'맞히면 추리왕이 돼요.':juniorRoles[role].skills[0]:
      role === 'mafia'
        ? '같은 편과 같은 사람을 고르세요. 동료가 고른 카드에 표시가 떠요.'
        : role === 'police'
          ? '고르고 확인을 누르면 마피아인지 바로 알려 줘요.'
          : role === 'doctor'
            ? '마피아가 노릴 것 같은 사람을 지키세요. 어젯밤 지킨 사람은 또 못 지켜요.'
            : role === 'detective'
              ? '두 사람을 차례로 누르고 조사를 누르면, 둘이 같은 편인지 바로 알려 줘요.'
              : '맞히면 추리왕 점수!';
    const orderText = role === 'mafia' ? orderNow()?.text ?? '' : '';
    const check = detective && done ? self.pairCheck ?? null : null;
    const verdict = check
      ? `<section class="morning-card pair-result ${check.same ? 'is-same' : 'is-diff'}" data-night-card data-pair-result>
          <h2 class="ask">🔎 조사 결과</h2>
          <p class="pair-line"><b>${esc(check.aName)}</b><i aria-hidden="true">${check.same ? '＝' : '≠'}</i><b>${esc(check.bName)}</b></p>
          <p class="pair-verdict">${check.same ? '같은 편' : '다른 편'}</p>
          <p class="morning-kicker">${check.same ? '둘 다 시민이거나, 둘 다 마피아예요.' : '둘 중 한 명은 마피아예요.'}</p>
        </section>`
      : '';
    const bottom = done
      ? `${verdict || (self.nightCard ? (startSolo ? nightResult(self.nightCard.detail, pick) : phaseCard(self.nightCard, 'night')) : '')}
         <p class="nv-wait">다른 사람을 기다리는 중… <b>${pub.nightCast ?? 0}/${pub.alive}</b><br>${startSolo?'모두 고르면 아침이 돼요.':'고개를 들지 마세요. 누군가와 눈이 마주치면 의심 받을 수 있습니다….'}</p>`
      : detective
        ? `<button type="button" class="primary big night-confirm" data-act="night-confirm" ${pick == null || pick2 == null || busy ? 'disabled' : ''}>${busy ? '보내는 중…' : pick == null ? '두 사람을 고르세요' : pick2 == null ? '한 사람 더 고르세요' : `🔎 ${esc(pub.seats[pick]?.name ?? '')} · ${esc(pub.seats[pick2]?.name ?? '')} 조사하기`}</button>`
        : `<button type="button" class="primary big night-confirm" data-act="night-confirm" ${pick == null || busy ? 'disabled' : ''}>${busy ? '보내는 중…' : pick == null ? '한 명을 고르세요' : `${esc(pub.seats[pick]?.name ?? '')} · 확인`}</button>`;
    return `<div id="pop-night-${pub.day}" class="night-veil ${pub.nightHush ? 'is-hush' : ''}" ${art} data-night-modal role="dialog" aria-modal="true">
      ${easy?'':nightReelHtml()}
      <button type="button" class="pop-x" data-act="night-hide" aria-label="닫기">✕</button>
      <div class="nv-side">${head}</div>
      <div class="nv-main">
      <h2 class="nv-ask">${easy&&role==='mafia'?'마을을 떠날 한 명을 고르세요':esc(nightPromptOf(role))+'을 고르세요'}</h2>
      <p class="nv-memo" ${orderText ? 'data-directive' : ''}><b>${orderText ? '오늘의 지령' : '알아 두기'}</b><span>${esc(orderText || tip)}</span></p>
      <div class="nv-grid" data-count="${seats.length}">${cards}</div>
      ${bottom}
      </div>
    </div>`;
  }

  function popId(key: string): string {
    return `pop-${key.replace(/[^0-9A-Za-z가-힣]+/g, '-')}`;
  }

  /** 떠난 사람의 흑백 초상화. */
  function facesRow(gone: CutFace[] | undefined): string {
    if (!gone?.length) return '';
    return `<div class="nt-faces">${gone.map((row) => `<figure><img src="${row.src}" alt=""><figcaption>${esc(row.name)}</figcaption></figure>`).join('')}</div>`;
  }

  /** 맨 앞 팝업 하나. 확인을 눌러야 다음 팝업이 보인다. */
  function noticeHtml(): string {
    const item = notices[0];
    if (!item || !pub || !self) return '';
    const more = notices.length > 1 ? `<small class="nt-more">다음 안내 ${notices.length - 1}개</small>` : '';
    const ok = (label = '확인') => `<button type="button" class="primary big" data-act="notice-ok">${label}</button>${more}`;
    if (item.kind === 'danger') {
      return `<div id="${popId(item.key)}" class="notice-veil tone-danger" role="alertdialog" aria-modal="true" data-notice="danger">
        <div class="notice-card"><button type="button" class="pop-x" data-act="notice-ok" aria-label="닫기">✕</button><p class="nt-title">위험합니다!</p>
        <p class="nt-big">내 아이콘에 의심 마크가 ${pub.suspectCounts?.[self.seat] ?? 3}개입니다.</p>
        <p class="nt-line">의심을 털어 내세요. 왜 아닌지 차분히 설명하고, 더 수상한 사람을 짚어 보세요.</p>${ok('알겠어요')}</div></div>`;
    }
    if (item.kind === 'boss') {
      if (!orderNow()) {
        notices = notices.slice(1);
        return noticeHtml();
      }
      return `<div id="${popId(item.key)}" class="notice-veil tone-boss" role="alertdialog" aria-modal="true" data-notice="boss">
        <div class="notice-card"><button type="button" class="pop-x" data-act="notice-ok" aria-label="닫기">✕</button>${bossLetter(true)}${ok('명령을 받들겠습니다')}</div></div>`;
    }
    if (item.kind === 'vote') {
      const counts = [...(item.counts ?? [])].sort((a, b) => b.count - a.count);
      const max = counts[0]?.count ?? 0;
      const rows = counts
        .map((row) => `<li class="${row.count === max && max > 0 ? 'is-top' : ''}"><span>${esc(pub!.seats[row.seat]?.name ?? '')}</span><i style="--w:${max ? Math.round((row.count / max) * 100) : 0}%"></i><b>${row.count}표</b></li>`)
        .join('');
      const top = counts.filter((row) => row.count === max && max > 0);
      const none = !item.gone?.length && !/변호/.test(item.outcome ?? '');
      const big = none ? '아무도 떠나지 않았어요' : item.outcome ?? '';
      const why = !none ? '' : trialOn(pub.config) ? (top.length > 1 ? `${top.map((row) => pub!.seats[row.seat]?.name ?? '').join('·')} 님이 ${max}표로 같았어요.` : '두 표 이상 받은 사람이 없었어요.') : !top.length ? '표를 받은 사람이 없어요.' : top.length > 1 ? `${top.map((row) => pub!.seats[row.seat]?.name ?? '').join('·')} 님이 ${max}표로 같았어요.` : `${pub.seats[top[0].seat]?.name ?? ''} 님 ${max}표. ${item.need ?? 0}표가 모여야 떠나요.`;
      return `<div id="${popId(item.key)}" class="notice-veil tone-vote is-together" role="alertdialog" aria-modal="true" data-notice="vote">
      <div class="notice-card"><p class="nt-title">투표 결과</p>
      ${facesRow(item.gone)}
      <p class="nt-big">${esc(big)}</p>
      ${why ? `<p class="nt-line">${esc(why)}</p>` : ''}
      ${rows && !none ? `<ol class="nt-votes">${rows}</ol>` : ''}
      ${myVotersHtml(item.key)}${ok()}</div></div>`;
    }
    // 밤사이 일어난 일
    const text = pub.morningText || '조용한 밤이었습니다.';
    const junior=!!startSolo&&pub.config.soloLevel==='easy';
    const tone = text.startsWith(SAVED_MORNING_TEXT) ? 'saved' : nightHadShot(text) ? 'kill' : 'calm';
    const title = junior?(tone==='saved'?'의사가 지켰어요!':'아침이 밝았어요'):tone === 'saved' ? '💉 의사가 살렸습니다!' : tone === 'kill' ? '🔫 밤사이 총성이 울렸습니다' : '🌙 조용한 밤이었습니다';
    const look = self.role === 'police' && self.investigation && self.investigation.day === pub.day ? self.investigation : null;
    const memo = look
      ? `🔍 내 조사: ${look.name} 님은 ${look.mafia ? '마피아입니다!' : '마피아가 아닙니다.'}`
      : self.morningCard?.detail || '특이 사항 없음';
    const next = pub.phase === 'ended' ? '게임이 끝났습니다. 결과를 확인하세요.' : self.alive ? '이제 낮 토론! 이야기하고 의심 가는 사람에게 ?를 붙이세요.' : '유령은 조용히 지켜봐요.';
    return `<div id="${popId(item.key)}" class="notice-veil tone-${tone}" role="alertdialog" aria-modal="true" data-notice="dawn">
      <div class="notice-card"><button type="button" class="pop-x" data-act="notice-ok" aria-label="닫기">✕</button><p class="nt-title">${withGun(title)}</p>
      ${facesRow(item.gone)}
      <p class="nt-big">${esc(junior&&tone==='saved'?'모두 무사히 아침을 맞았어요.':text)}</p>
      <p class="nt-me"><small>내 메모</small>${esc(memo)}</p>
      <p class="nt-line">${esc(next)}</p>${ok()}</div></div>`;
  }

  function roleMini(): string {
    if (!self || !self.role) return '';
    const role = pub?.config.soloLevel==='easy'?{...roleDef(self.role),...juniorRoles[self.role]}:roleDef(self.role);
    if (!cardOpen) return '';
    const directive = board?.directiveText ?? self.directive?.text ?? '';
    const fellows = myFellows().filter((fellow) => fellow.seat !== self!.seat);
    return `<section class="role-face role-${self.role}" data-role-card>
      <p class="role-name">${self.godfather ? '대부' : esc(role.name)}</p>
      <p class="role-blurb">${esc(role.blurb)}</p>
      ${skillsHtml(role)}
      ${fellows.length ? `<p class="fellow-line">같은 편: ${fellows.map((f) => esc(f.name) + (f.godfather ? '(대부)' : '')).join(', ')}</p>` : ''}
      ${extraLines()}
      ${self.lover ? `<p class="lover-line">💕 연인: ${esc(self.lover.name)} — 한 명이 떠나면 다른 한 명도 슬픔에 떠나요.</p>` : ''}
      ${self.lawyer ? `<p class="lawyer-line">⚖️ 변호: ${self.lawyer.used ? '이미 썼어요' : '한 번 남았어요'}</p>` : ''}
      ${directiveCard(directive)}
      ${self.investigation && pub?.phase !== 'night' ? `<p class="finding">${esc(self.investigation.name)} 님은 ${self.investigation.mafia ? '마피아입니다' : '마피아가 아닙니다'}.</p>` : ''}
    </section>`;
  }

  function viewSwitch(): string {
    const pip = effectiveActKind(pub, self) !== 'none' && face === 'board' ? '<b class="turn-pip">확인</b>' : '';
    return `<nav class="view-switch" aria-label="화면 전환">
      <button type="button" data-view="self" class="${face === 'self' ? 'is-on' : ''}" aria-pressed="${face === 'self'}">개인 화면${pip}</button>
      <button type="button" data-view="board" class="${face === 'board' ? 'is-on' : ''}" aria-pressed="${face === 'board'}">보드 화면</button>
      <button type="button" data-act="rain">${rainLabel()}</button>
          <button type="button" data-act="gfx">${gfxLabel()}</button>
      ${manualButtonHtml()}
    </nav>`;
  }

  function codeForm(): string {
    return `<header class="player-top"><p>방 들어가기</p><h1>방 번호</h1></header>
      <input id="room-code-input" inputmode="numeric" maxlength="4" value="${esc(code)}" aria-label="방 번호" placeholder="숫자 4자리">
      <button class="primary big" data-act="enter-code">들어가기</button>
      ${manualButtonHtml()}
      ${note()}`;
  }

  /** 자리는 들어온 순서대로 앞에서부터 저절로 잡는다. 자리를 잡으면 바로 초상화를 고른다. */
  function seatPicker(): string {
    if (!pub) return '';
    const seats = Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []);
    const free = seats.findIndex((seat) => !seat?.joined);
    // 게임 중에 끊겼던 기기: 내 자리로 돌아가는 큰 단추. 자리는 서버가 이 기기의 입장 표(토큰)로만 돌려주므로 남의 자리를 빼앗지 않는다.
    const mine = !startSolo && pub.phase !== 'lobby' ? loadSavedSeat() : null;
    if (mine && mine.code === code && mine.token === ident.token) {
      return `<header class="player-top"><p>방 ${esc(pub.roomCode)}</p><h1>내 자리로 돌아가요</h1></header>
        <section class="resume-card tone-go seat-resume" aria-live="polite">
          <p class="rc-title">${busy ? '내 자리를 찾는 중…' : '하던 게임이 있어요'}</p>
          <button type="button" class="primary rc-go" data-act="resume-seat" ${busy ? 'disabled' : ''}>▶ 이어하기</button>
          <p class="rc-detail">${mine.seat + 1}번 자리 · ${esc(mine.name)}</p>
          <p class="rc-hint">방장 기기가 켜져 있어야 돌아갈 수 있어요.</p>
        </section>
        ${notice ? `<p class="note" role="alert">${esc(notice)}</p>` : ''}
        ${leaveButton()}`;
    }
    if (free < 0) {
      return `<header class="player-top"><p>방 ${esc(pub.roomCode)}</p><h1>자리가 꽉 찼어요</h1></header>
        <p class="note">이 방은 ${seats.length}자리가 모두 찼어요. 누가 나가면 다시 들어올 수 있어요.</p>
        ${leaveButton()}`;
    }
    if (pub.phase !== 'lobby') {
      return `<header class="player-top"><p>방 ${esc(pub.roomCode)}</p><h1>게임이 진행 중이에요</h1></header>
        <p class="note">이번 판이 끝나고 대기실이 열리면 들어올 수 있어요.</p>
        ${leaveButton()}`;
    }
    if (!startSolo && !busy && Date.now() - autoSitAt > 2500) {
      autoSitAt = Date.now();
      window.setTimeout(() => void sit(free), 0);
    }
    return `<header class="player-top"><p>방 ${esc(pub.roomCode)}</p><h1>자리를 잡는 중…</h1></header>
      <p class="note">들어온 순서대로 ${free + 1}번 자리에 앉아요. 자리를 잡으면 초상화를 고를 수 있어요.</p>
      ${notice ? `<p class="note" role="alert">${esc(notice)}</p>` : ''}
      ${leaveButton()}`;
  }

  function cover(): string {
    return `<section class="cover-screen"><p>내 화면을 가렸어요. 탁자는 그대로 보여요.</p><button class="primary big" data-act="uncover">다시 보기</button></section>`;
  }

  function personal(): string {
    if (!pub || !self) return '';
    if (self.spectate && !eyeOpen() && pub.phase !== 'ended') return '<section class="spectate"><p class="warn">유령의 눈을 뜨기 전에는 아무도 정체를 알 수 없어요.</p></section>';
    if (self.spectate) return spectator();
    const mine = pub.seats[self.seat];
    const lobby = pub.phase === 'lobby';
    const displayName = shownSeatName(nameUi, mine?.name ?? '');
    const head = `<header class="player-top">
        <img class="chip" src="${seatIcon(mine, self.seat)}" alt="">
        <div><p>${esc(displayName)}</p><h1>${esc(statusLine())}</h1></div>
      </header>`;
    if (lobby) {
      // 대기실: 세로는 위아래로, 가로는 왼쪽(이름·준비)과 오른쪽(초상화 전부)으로 나눈다.
      return `<div class="lobby-cols">
        <div class="lobby-main">${head}${pub.config.caseFile?'<strong class="df-room-title">사건 파일 01 · 자정의 다이아몬드</strong>':''}${seatNameField(mine?.name ?? '')}${readyToggle(mine?.ready === true)}<div class="lobby-tail">${leaveButton()}</div></div>
        <div class="lobby-side">${iconPicker()}</div>
      </div>${note()}`;
    }
    return `${head}
      ${rolePlate()}
      ${endedBanner()}
      ${morningCard()}
      ${nightCard()}
      ${suspectPrompt()}
      ${nightPrompt()}
      ${votePrompt()}
      ${endedGuesses()}
      ${lobby ? '' : '<button type="button" data-act="cover">화면 가리기</button>'}
      ${note()}`;
  }

  function rolePlate(): string {
    if (!self) return '';
    if (!cardOpen) {
      return `<button type="button" class="role-plate" data-hold>
        <strong>직업 카드</strong>
        <span>길게 누르거나 탭하세요. 같은 시간에 직업이 보입니다. 옆 사람에게 보이지 않게 가리세요.</span>
        ${effectiveActKind(pub, self) !== 'none' && effectiveActKind(pub, self) !== 'vote' ? '<em>지금 고를 수 있습니다.</em>' : ''}
      </button>`;
    }
    const role = self.role ? pub?.config.soloLevel==='easy'?{...roleDef(self.role),...juniorRoles[self.role]}:roleDef(self.role) : null;
    const directive = board?.directiveText ?? self.directive?.text ?? '';
    const fellows = myFellows()
      .map((fellow) => `<li><img src="${iconImage(fellow.icon)}" alt=""><span>${esc(fellow.name)}${fellow.godfather ? ' 🎩' : ''}</span><em>${fellow.pick == null ? '생각 중' : esc(pub?.seats[fellow.pick]?.name ?? '')}</em></li>`)
      .join('');
    return `<section class="role-plate is-open" data-hold>
      <p class="role-name">${role ? esc(role.name) : '아직 밤이 아닙니다'}</p>
      ${role ? `<p class="role-blurb">${esc(role.blurb)}</p>${skillsHtml(role)}` : ''}
      ${directive ? `<p class="directive" data-directive>${esc(directive)}</p>` : ''}
      ${self.investigation && pub?.phase !== 'night' ? `<p class="finding">${esc(self.investigation.name)} 님은 ${self.investigation.mafia ? '마피아입니다' : '마피아가 아닙니다'}.</p>` : ''}
      ${extraLines()}
      ${fellows ? `<h3>같은 편</h3><ul class="fellows">${fellows}</ul>` : ''}
      <button type="button" data-act="close-card">카드 닫기</button>
    </section>`;
  }

  /** 직업 카드의 기술 설명: 한 줄에 하나, 쉬운 말로. 버튼 안에도 들어가므로 span으로 만든다. */
  function skillsHtml(role: { skills: readonly string[] }): string {
    const house = { dig: !pub || digOn(pub.config), events: !pub || eventsOn(pub.config) };
    return `<span class="role-skills">${skillsOf(role, house).map((line) => `<span class="rs-line">${esc(line)}</span>`).join('')}</span>`;
  }

  /** 대부·탐정에게만 보이는 줄. */
  function extraLines(): string {
    if (!self) return '';
    const rows: string[] = [];
    if (self.godfather) rows.push('<p class="godfather-line">🎩 당신은 대부입니다. 경찰이 조사해도 시민으로 나와요. 탐정은 속일 수 없어요.</p>');
    if (self.role === 'detective') rows.push(detectiveNotebook());
    if (self.dig) rows.push(digHtml());
    return rows.join('');
  }

  /** 마피아 뒷조사: 한 판에 한 번, 낮에 한 사람(떠난 사람도)의 진짜 직업을 알아낸다. 마피아끼리 결과를 함께 본다. */
  function digHtml(): string {
    const d = self?.dig;
    if (!d || !pub) return '';
    if (d.result) {
      return `<div class="dig-box is-done"><p class="dig-title">🕵️ 뒷조사 결과</p>
        <p class="dig-result"><b>${esc(d.result.name)}</b> 님은 <b>${esc(roleDef(d.result.role).name)}</b>입니다.</p>
        <p class="dig-sub">${esc(d.result.by)} 님이 ${dayLabel(d.result.day)} 낮에 알아냄 · 마피아끼리만 보여요</p></div>`;
    }
    if (!d.ready) return `<div class="dig-box"><p class="dig-title">🕵️ 뒷조사 <small>한 판에 한 번 · 낮에만</small></p><p class="dig-sub">낮이 되면 한 사람(떠난 사람도)의 진짜 직업을 몰래 알아낼 수 있어요.</p></div>`;
    if (!digOpen) {
      return `<div class="dig-box"><p class="dig-title">🕵️ 뒷조사 <small>한 판에 한 번</small></p>
        <p class="dig-sub">한 사람의 진짜 직업을 몰래 알아내요. 떠난 사람도 돼요. 결과는 마피아끼리만 봐요.</p>
        <button type="button" class="dig-open" data-act="dig-open">뒷조사할 사람 고르기</button></div>`;
    }
    const mates = new Set(myFellows().map((f) => f.seat));
    const cards = pub.seats
      .map((seat, i) => (seat.joined && i !== self!.seat && !mates.has(i) ? `<button type="button" class="dig-seat ${seat.alive ? '' : 'is-gone'}" data-act="dig-pick" data-v="${i}"><img src="${seatIcon(seat, i)}" alt=""><span>${esc(seat.name)}${seat.alive ? '' : ' (떠남)'}</span></button>` : ''))
      .join('');
    return `<div class="dig-box"><p class="dig-title">🕵️ 누구를 뒷조사할까요? <small>한 번뿐이에요</small></p>
      <div class="dig-grid">${cards}</div>
      <button type="button" class="dig-open" data-act="dig-open">취소</button></div>`;
  }

  /** 탐정 수첩: 밤마다 대조한 두 사람과 결과. 떠난 사람은 흐리게, 밝혀진 직업은 옆에 적는다. */
  function detectiveNotebook(): string {
    const list = self?.pairChecks ?? [];
    const who = (seat: number, name: string) => {
      const row = pub?.seats[seat];
      const gone = row && !row.alive;
      const known = gone && row.deadRole ? ` · ${roleDef(row.deadRole).name}` : '';
      return `<span class="nb-who ${gone ? 'is-gone' : ''}">${esc(name)}${gone ? ` <small>(떠남${esc(known)})</small>` : ''}</span>`;
    };
    const rows = list
      .map((row) => `<li class="nb-row ${row.same ? 'is-same' : 'is-diff'}">
        <span class="nb-night">${dayLabel(nightNumber(row.day))} 밤</span>
        <span class="nb-pair">${who(row.a, row.aName)}<i aria-hidden="true">${row.same ? '＝' : '≠'}</i>${who(row.b, row.bName)}</span>
        <b class="nb-verdict">${row.same ? '같은 편' : '다른 편'}</b>
      </li>`)
      .join('');
    return `<div class="detective-notebook" data-notebook>
      <p class="nb-title">🔎 탐정 수첩 <small>${list.length ? `${list.length}번 조사` : ''}</small></p>
      ${rows ? `<ol class="nb-list">${rows}</ol>` : '<p class="nb-empty">아직 조사 기록이 없어요. 밤에 두 사람을 골라 대조하세요.</p>'}
      <p class="nb-hint"><b>다른 편</b>: 둘 중 한 명은 마피아 · <b>같은 편</b>: 둘 다 시민이거나 둘 다 마피아</p>
    </div>`;
  }

  function phaseCard(card: { title: string; kicker: string; detail: string }, kind: 'morning' | 'night'): string {
    return `<section class="morning-card" data-${kind}-card>
      <h2 class="ask">${esc(card.title)}</h2>
      <p class="morning-kicker">${esc(card.kicker)}</p>
      <p class="morning-detail">${esc(card.detail)}</p>
    </section>`;
  }

  /** 혼자 하기의 밤 결과. 옆에서 볼 사람이 없으니 번호 대신 얼굴과 이름으로 또렷하게 알려 준다. */
  function nightResult(detail: string, pick: number | null): string {
    if (!pub || !self || pick == null || pick < 0 || !pub.seats[pick]) return phaseCard(self!.nightCard!, 'night');
    const who = `<b>${esc(pub.seats[pick].name)}</b> 님`;
    const mafia = self.role === 'police' && detail.endsWith('마피아');
    const [tone, title, sub] =
      self.role === 'police'
        ? mafia
          ? ['is-mafia', `${who}은 마피아예요!`, '날이 밝으면 모두에게 알려요']
          : ['is-town', `${who}은 마피아가 아니에요`, '이제 다른 사람을 살펴봐요']
        : self.role === 'doctor'
          ? ['is-town', `${who}을 지키고 있어요`, '마피아가 노려도 살아남아요']
          : self.role === 'mafia'
            ? ['is-mafia', `${who}을 노려요`, '의사가 지키면 실패해요']
            : ['is-plain', `${who}을 마피아로 점찍었어요`, '맞았는지는 결말에서 알려 줘요'];
    return `<section class="night-result ${tone}" data-night-card><img src="${seatIcon(pub.seats[pick], pick)}" alt=""><p>${title}</p><small>${sub}</small></section>`;
  }

  function morningCard(): string {
    if (!pub || !self || pub.phase !== 'morning' || !self.morningCard) return '';
    return phaseCard(self.morningCard, 'morning');
  }

  function nightCard(): string {
    if (!pub || !self || pub.phase !== 'night' || !self.nightCard) return '';
    return phaseCard(self.nightCard, 'night');
  }

  function endedBanner(): string {
    if (!pub || !self || pub.phase !== 'ended') return '';
    if (!(pub.detectiveKings ?? []).includes(self.seat)) return '';
    return `<section class="king-self" data-detective-king>${esc(DETECTIVE_KING)}</section>`;
  }

  function endedGuesses(): string {
    if (!pub || pub.phase !== 'ended') return '';
    return guessBoardHtml(pub, self?.seat ?? -1) + replayHtml(pub);
  }

  function suspectPrompt(): string {
    if (!pub || !self || !self.alive || !canMarkSuspect(pub.phase) || pub.phase === 'vote') return '';
    return `<h2 class="ask">의심 표시</h2>
      <p class="quiet">자리를 누르면 물음표가 붙습니다. 한 사람만 고를 수 있고, 다시 누르면 해제됩니다.</p>
      ${suspectButtons()}`;
  }

  function suspectButtons(): string {
    if (!pub || !self) return '';
    const mine = self.seat;
    const seats = Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []);
    const buttons = seats
      .map((seat, index) => {
        if (!seat?.joined || !seat.alive || index === mine) return '';
        const selected = self!.suspect === index;
        return `<button type="button" class="target ${selected ? 'is-on' : ''}" data-suspect="${index}">
          ${suspectMarksHtml(pub!, index)}
          <img src="${seatIcon(seat, index)}" alt="">
          <span>${esc(seat.name)}</span>
        </button>`;
      })
      .join('');
    return `<div class="targets">${buttons}</div>`;
  }

  function nightPrompt(): string {
    if (!pub || !self) return '';
    const kind = effectiveActKind(pub, self);
    if (kind !== 'kill' && kind !== 'protect' && kind !== 'investigate' && kind !== 'ack') return '';
    const title = nightTitleOf(pub, self);
    const echo = nightConfirmLabel(pub, self);
    const peers = nightPeerLine();
    const confirmed = self.ack != null;
    return `<h2 class="ask">${esc(title)}</h2>
      <p class="night-peers">${peers}</p>
      ${echo ? `<p class="vote-echo" data-night-echo>${esc(echo)}</p>` : '<p class="vote-echo is-empty">&nbsp;</p>'}
      ${targetButtons()}
      <button type="button" class="primary night-confirm" data-act="night-confirm" ${self.pick == null || confirmed ? 'disabled' : ''}>확인</button>`;
  }

  function nightPeerLine(): string {
    if (!pub || !self || self.role !== 'mafia') return '&nbsp;';
    const fellows = myFellows().filter((fellow) => fellow.seat !== self!.seat);
    if (!fellows.length) return '&nbsp;';
    return fellows
      .map((fellow) => {
        const mark = fellow.pick == null ? '생각 중' : pub!.seats[fellow.pick]?.name ?? '';
        return `${esc(fellow.name)} → ${esc(mark)}`;
      })
      .join(' · ');
  }

  function votePrompt(): string {
    if (!pub || !self || effectiveActKind(pub, self) !== 'vote') return '';
    const echo = voteConfirmLabel(pub, self);
    return `<h2 class="ask">누구를 지목할까요</h2>
      ${echo ? `<p class="vote-echo" data-vote-echo>${esc(echo)}</p>` : ''}
      ${targetButtons()}
      <button type="button" class="target abstain ${self.vote === ABSTAIN_TARGET ? 'is-on' : ''}" data-target="${ABSTAIN_TARGET}">기권</button>`;
  }

  function targetButtons(): string {
    if (!pub || !self) return '';
    const mine = self;
    const kind = effectiveActKind(pub, self);
    const seats = Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []);
    const buttons = seats
      .map((seat, index) => {
        if (!seat?.joined || !seat.alive) return '';
        if (kind === 'vote' && pub!.runoff && !pub!.runoff.cands.includes(index)) return '';
        const selected = kind === 'vote' ? mine.vote === index : mine.pick === index || (mine.role === 'detective' && mine.pick2 === index);
        const locked = kind !== 'vote' && mine.ack != null;
        const suspect = kind === 'vote' && index !== mine.seat
          ? `<span class="suspect-toggle ${mine.suspect === index ? 'is-on' : ''}" data-suspect="${index}" role="button" aria-label="의심 표시">?</span>`
          : '';
        return `<button type="button" class="target ${selected ? 'is-on' : ''}" data-target="${index}" ${locked ? 'disabled' : ''}>
          ${suspectMarksHtml(pub!, index)}
          <img src="${seatIcon(seat, index)}" alt="">
          <span>${esc(seat.name)}</span>
          ${suspect}
        </button>`;
      })
      .join('');
    return `<div class="targets">${buttons}</div>`;
  }

  function spectator(): string {
    if(startSolo && pub?.phase!=='ended') return '<p>이제 결말을 예상해 보세요. 마지막 추리에서 결과를 바로 볼 수 있어요.</p>';
    const roles = (dossier?.roles ?? [])
      .map((row) => `<li class="${row.alive ? '' : 'is-gone'}"><img src="${iconImage(row.icon)}" alt=""><span>${esc(row.name)}</span><em>${esc(roleDef(row.role).name)}</em></li>`)
      .join('');
    const nights = (dossier?.nights ?? [])
      .map((row) => `<li>${nightNumber(row.day)}번째 밤 · ${esc(row.roleName)} ${esc(row.actorName)} → ${esc(row.targetName)} ${esc(row.action)}${row.note ? ` · ${esc(row.note)}` : ''}</li>`)
      .join('');
    const orders = (dossier?.directives ?? [])
      .map((row) => `<li>${esc(row.text)} <em>${row.success ? '성공' : '실패'}</em></li>`)
      .join('');
    return `<section class="spectate">
      <p class="warn">이곳은 관전입니다. 직업과 밤의 일을 소리 내어 말하지 마세요.</p>
      <h2>모두의 직업</h2>
      <ul class="fellows">${roles || '<li>기록을 불러오는 중입니다.</li>'}</ul>
      <h2>밤의 일</h2>
      <ul class="log">${nights || '<li>아직 없습니다.</li>'}</ul>
      ${orders ? `<h2>판정된 지령</h2><ul class="log">${orders}</ul>` : ''}
      ${pub?.phase === 'ended' ? guessBoardHtml(pub, self?.seat ?? -1) : ''}
      ${pub?.phase === 'ended' ? replayHtml(pub) : ''}
      ${leaveButton()}
    </section>`;
  }

  function seatNameField(mine: string): string {
    const saved = shownSeatName(nameUi, mine);
    // 아직 정하지 않은 기본 이름(1번, 2번…)은 지우고 쓸 필요가 없게 빈칸으로 둔다.
    const shown = !startSolo && nameUi.draft == null && saved === defaultSeatName(self?.seat ?? 0) ? '' : saved;
    return `<div class="seat-name">
      <label for="seat-name">이름</label>
      <span class="name-row">
        <input id="seat-name" data-seat-name maxlength="${NAME_MAX}" value="${esc(shown)}" aria-label="이름" ${startSolo ? '' : `placeholder="이름 ${NAME_MAX}글자까지"`} autocomplete="off">
        <button type="button" class="primary" data-act="name-commit">정하기</button>
      </span>
    </div>`;
  }

  function readyToggle(ready: boolean): string {

    return ready
      ? `<button type="button" class="primary" data-act="ready-off">준비 취소</button>`
      : `<button type="button" class="primary" data-act="ready-on">준비</button>`;
  }

  function leaveButton(): string {
    // 방장이 참가하는 칸에서는 숨긴다(방장은 방장 메뉴의 '방 나가기'로 방을 닫는다).
    if (inHostSlot) return '';
    return `<button type="button" class="leave-game" data-act="leave">나가기</button>`;
  }

  function iconPicker(): string {
    if (!pub || !self || pub.phase !== 'lobby') return '';
    const mine = pub.seats[self.seat]?.icon ?? self.seat + 1;
    const buttons = ICON_NAMES.map((name, index) => {
      const id = index + 1;
      if (RETIRED_ICONS.has(id)) return '';
      const taken = (Array.isArray(pub!.seats) ? pub!.seats : []).some((seat, seatIndex) => seatIndex !== self!.seat && seat?.joined && seat?.icon === id);
      return `<button type="button" class="icon-choice${id === mine ? ' is-mine' : ''}" data-icon="${id}" ${taken ? 'disabled' : ''} aria-label="${name}">
        <img src="${iconImage(id)}" alt=""><small>${name}</small>
      </button>`;
    }).join('');
    const count = ICON_NAMES.filter((_, index) => !RETIRED_ICONS.has(index + 1)).length;
    return `<section class="icon-picker"><h2>초상화 고르기 <small>${count}장 모두 · 다른 사람이 고른 건 흐리게 보여요</small></h2><div class="icon-grid">${buttons}</div></section>`;
  }

  function statusLine(): string {
    if (!pub || !self) return '';
    if (cardOpen && self.role) return roleDef(self.role).name;
    if (startSolo && pub.phase === 'lobby') return '혼자 하기 · AI ' + (pub.joined - 1) + '명';
    if (pub.phase === 'lobby') return pub.seats[self.seat]?.ready ? '준비완료' : '방장을 기다립니다';
    if (pub.phase === 'ended') {
      if ((pub.detectiveKings ?? []).includes(self.seat)) return DETECTIVE_KING;
      return pub.winner === 'mafia' ? '마피아 승리' : '시민 승리';
    }
    const kind = effectiveActKind(pub, self);
    if (kind === 'vote') return self.vote == null ? '투표할 시간' : '투표를 바꿀 수 있습니다';
    if (kind !== 'none') return '지금 확인하세요';
    if (pub.phase === 'night') return '지금 확인하세요';
    if (pub.phase === 'day') return '낮 토론';
    if (pub.phase === 'vote') return '투표를 마쳤습니다';
    if (pub.phase === 'reveal') return '표가 드러납니다';
    if (pub.phase === 'roulette') return '잠시 지켜봐요';
    return '잠시 지켜봐요';
  }

  function note(): string {
    return notice ? `<p class="warning">${esc(notice)}</p>` : '';
  }

  function voiceToggleHtml(): string {
    // 작은 단추 하나(🔊/🔇)로 둬서 세로·가로 어느 화면에서도 내용을 가리지 않게 한다.
    const label = phoneVoice ? '안내 음성 끄기' : '안내 음성 켜기';
    const speaker = startSolo ? `<svg width="21" height="21" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <path d="M3 9h4l5-4v14l-5-4H3z"/><path d="${phoneVoice?'M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14':'M16 9l6 6m-6 0 6-6'}"/></svg>` : phoneVoice ? '🔊' : '🔇';
    return `<button type="button" class="phone-voice" data-act="phone-voice" aria-pressed="${phoneVoice}" aria-label="${label}" title="${label}">${speaker}</button>`;
  }

  /** 호스트가 올린 공개 상태만 보고, 모든 폰이 같은 mp3를 로컬에서 튼다. */
  function syncVoice(state: PublicState, prev: PublicState | null = null) {
    const lines = planVoice(voicePrev, state);
    voicePrev = voiceSnap(state);
    // 누가 사라졌는지, 정체가 무엇인지는 화면에 드러나는 순간에 읽는다. 목소리가 먼저 말해 버리면 안 된다.
    const at = !prev || !trialOn(state.config) ? 0
      : prev.phase === 'night' && state.phase !== 'night' && nightHadShot(state.morningText) ? DAWN_LAND_MS + 900
      : prev.trial?.step === 'verdict' && state.alive < prev.alive ? JUDGED_AT_MS : 0;
    const from = state.phaseAt ?? hostNow();
    const wait = at - Math.max(0, hostNow() - from);
    // 단계가 바뀌는 말은 모든 폰이 같은 순간에 시작한다(받은 때가 저마다 달라도).
    const plea = state.trial?.step === 'plea' && prev?.trial?.step !== 'plea' && state.trial.endsAt != null ? state.trial.endsAt - state.trial.ms : null;
    const cue = plea ?? (prev && prev.phase !== state.phase ? from + at : null);
    const start = cue == null || startSolo ? undefined : toLocal(cue + VOICE_LEAD_MS);
    voice.sync(state.phase, state.day, wait > 0 ? [] : lines, start);
    if (wait > 0) window.setTimeout(() => {
      if (pub?.phase === state.phase && pub.day === state.day) voice.sync(state.phase, state.day, lines, start);
    }, wait);
  }

  /** 폰의 심장 소리. 재판과 투표 막바지, 마지막 투표에만 뛴다. 방장 시계에 맞춰 모든 폰이 같은 박자로 뛴다. */
  function phoneHeart(): number {
    if (!pub || startSolo || cut || phoneMuted || !self?.joined) return 0;
    if (pub.trial) return trialBpm(pub.trial, hostNow());
    if ((pub.phase !== 'day' && pub.phase !== 'vote') || pub.blackout) return 0;
    const left = pub.phaseEndsAt != null ? (pub.phaseEndsAt - hostNow()) / 1000 : 999;
    if (pub.lastStand) return left < 20 ? 116 : 88;
    return left < 20 && left > 0 ? (left < 10 ? 104 : 80) : 0;
  }

  function paintClock() {
    omenFlicker(pub);
    audio.beatClock = hostNow;
    audio.heartGain = 0.5;
    if (!startSolo && !(pub?.revenge && pub.revenge.endsAt > 0) && !pub?.blackout) audio.setHeart(phoneHeart());
    if (!pub) return;
    const tc = el.querySelector<HTMLElement>('[data-clock-trial]');
    if (tc && pub.trial?.endsAt != null) tc.textContent = String(Math.max(0, Math.ceil((pub.trial.endsAt - hostNow()) / 1000)));
    if (!pub.file && pub.config.soloLevel!=='easy' && pub.phaseEndsAt != null && pub.phaseDurationMs > 0) {
      const left = Math.max(0, pub.phaseEndsAt - hostNow()) / 1000;
      const line = clockLine(pub.phase, left, voiceClock, pub.phaseDurationMs);
      voiceClock = left;
      // 재판에서 정하는 동안에는 재촉하지 않는다.
      if (line && isFocusLine(line) && !pub.trial) voice.say(line, startSolo ? undefined : toLocal(pub.phaseEndsAt - lineSec(line) * 1000 + VOICE_LEAD_MS));
    } else voiceClock = null;
    const rc = el.querySelector<HTMLElement>('[data-clock-revenge]');
    if (rc && pub.revenge) rc.textContent = String(Math.max(0, Math.ceil((pub.revenge.endsAt - hostNow()) / 1000)));
    const dc = el.querySelector<HTMLElement>('[data-clock-defense]');
    if (dc && pub.defense) dc.textContent = String(Math.max(0, Math.ceil((pub.defense.endsAt - hostNow()) / 1000)));
    const nodes = [...el.querySelectorAll<HTMLElement>('[data-clock]')];
    const node = nodes[0];
    const bar = el.querySelector<HTMLElement>('[data-clock-bar]');
    if (!node || pub.phaseEndsAt == null || pub.phaseDurationMs <= 0) return;
    const left = Math.max(0, pub.phaseEndsAt - hostNow());
    for (const one of nodes) one.textContent = String(Math.ceil(left / 1000));
    if (bar) bar.style.width = `${Math.min(100, (left / pub.phaseDurationMs) * 100)}%`;
  }
}

/** 사생활 보호 모드 등에서 저장소를 못 쓰면 null. */
function localStore(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
