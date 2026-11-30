import { DETECTIVE_KING } from '../game/guess';
import { roleDef } from '../game/roles';
import { canMarkSuspect } from '../game/suspect';
import type { Dossier, MafiaBoard, PlayerAction, PrivateState, PublicState } from '../game/types';
import { ROOM_ENDED } from '../sync/end-game';
import { forgetSeat, loadSavedSeat, rememberSeat, tabIdentity } from '../sync/identity';
import type { PlayerHandle } from '../sync/types';
import { ABSTAIN_TARGET, NIGHT_CONFIRM_TARGET, effectiveActKind, nightConfirmLabel, nightTitleOf, voteConfirmLabel } from './act';
import { ICON_NAMES, iconImage, seatIcon } from './icons';
import { ManualSession, closeManual, manualButtonHtml, manualDialogHtml, openManual, syncManualDialog } from './manual';
import {
  emptyNameUi,
  onNameCommitStart,
  onNameNotice,
  onNamePublic,
  onNameTyped,
  shownSeatName,
} from './name-commit';
import { boardPocket, guessBoardHtml, suspectMarksHtml } from './markup';
import { cycleRain, mountRain, rainLabel } from './rain';
import { backdropHtml, runMosaic, sceneKey } from './scene';
import { esc } from './text';

export const LEAVE_CONFIRM = '이 자리를 비우고 나가시겠어요? 다른 친구가 앉을 수 있습니다.';

export function mountPlayer(el: HTMLElement, player: PlayerHandle, initialCode: string | null, returning: boolean): () => void {
  const ident = tabIdentity();
  const saved = loadSavedSeat();
  let code = (initialCode ?? saved?.code ?? '').replace(/\D/g, '').slice(0, 4);
  let pub: PublicState | null = null;
  let self: PrivateState | null = null;
  let dossier: Dossier | null = null;
  let board: MafiaBoard | null = null;
  let notice = '';
  let busy = false;
  let face: 'self' | 'board' = 'self';
  let cardOpen = false;
  let covered = false;
  let nameUi = emptyNameUi();
  let holdTimer = 0;
  let lastScene = '';
  const manual = new ManualSession();

  const onClick = (event: Event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-view], [data-act], [data-seat-pick], [data-icon], [data-target], [data-suspect]');
    if (!target) return;
    if (target.dataset.view === 'self' || target.dataset.view === 'board') {
      face = target.dataset.view;
      draw();
      return;
    }
    if (target.dataset.act === 'cover') {
      covered = true;
      cardOpen = false;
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
    if (target.dataset.act === 'ready-on') {
      player.setReady(true);
      return;
    }
    if (target.dataset.act === 'ready-off') {
      player.setReady(false);
      return;
    }
    if (target.dataset.act === 'leave') {
      requestLeave();
      return;
    }
    if (busy || face === 'board' || covered) return;
    if (target.dataset.suspect != null && self) {
      event.stopPropagation();
      player.setSuspect(Number(target.dataset.suspect));
      return;
    }
    if (target.dataset.act === 'night-confirm' && self) {
      busy = true;
      player.submit({ type: 'night', seat: self.seat, target: NIGHT_CONFIRM_TARGET });
      draw();
      return;
    }
    if (target.dataset.icon != null) {
      player.chooseIcon(Number(target.dataset.icon));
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
      busy = true;
      player.submit(action);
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
  const offPublic = player.onPublic((state) => {
    if (!state) {
      forgetSeat();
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
    pub = state;
    busy = false;
    const publicName = self ? state.seats[self.seat]?.name ?? '' : '';
    nameUi = onNamePublic(nameUi, publicName);
    if (nameUi.notice) notice = nameUi.notice;
    draw();
  });
  const offSecret = player.onSecret((view) => {
    const wasJoined = self?.joined === true;
    self = view.self;
    dossier = view.dossier;
    board = view.mafiaBoard;
    busy = false;
    if (wasJoined && self && !self.joined) {
      forgetSeat();
      nameUi = emptyNameUi();
      notice = notice && notice !== '자리를 비우는 중…' ? notice : '';
    }
    remember();
    draw();
  });
  const offNotice = player.onNotice((message) => {
    const publicName = self && pub ? pub.seats[self.seat]?.name ?? '' : '';
    nameUi = onNameNotice(nameUi, message, publicName);
    notice = nameUi.notice || message;
    busy = false;
    draw();
  });
  const onEsc = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !manual.open) return;
    manual.escape();
    closeManual(el);
  };
  window.addEventListener('keydown', onEsc);
  const clock = window.setInterval(() => paintClock(), 200);
  draw();
  if (code.length === 4) void connect(returning);

  return () => {
    window.clearInterval(clock);
    window.clearTimeout(holdTimer);
    el.removeEventListener('click', onClick);
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('keydown', onKey);
    el.removeEventListener('pointercancel', onCancel);
    el.removeEventListener('input', onInput);
    window.removeEventListener('keydown', onEsc);
    offPublic();
    offSecret();
    offNotice();
    player.destroy();
  };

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
    if (autoSeat) await sit(saved?.token === ident.token ? saved.seat : 0, saved?.name ?? '');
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
    if (!self?.joined || !code || !pub) return;
    rememberSeat({
      token: ident.token,
      key: ident.key,
      code,
      seat: self.seat,
      name: pub.seats[self.seat]?.name ?? `${self.seat + 1}번`,
    });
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

  function requestLeave() {
    if (!self?.joined || pub?.phase !== 'lobby') return;
    if (typeof window.confirm === 'function' && !window.confirm(LEAVE_CONFIRM)) return;
    notice = '자리를 비우는 중…';
    player.leave();
    draw();
  }

  function draw() {
    const nameFocus = document.activeElement?.id === 'seat-name' ? (document.activeElement as HTMLInputElement) : null;
    const nameCaret = nameFocus?.selectionStart ?? null;
    const ghost = self?.spectate === true;
    const key = sceneKey(pub);
    el.className = `screen screen-player scene-${key}${ghost ? ' is-ghost' : ''}`;
    el.innerHTML = `${backdropHtml(key)}<canvas class="rain" data-rain aria-hidden="true"></canvas><div class="flash" data-flash></div><div class="scan"></div><div class="vignette"></div><div class="player-sheet">${body()}</div>${manualDialogHtml()}`;
    if (lastScene && lastScene !== key) runMosaic(el);
    lastScene = key;
    mountRain(el.querySelector('canvas[data-rain]'), key);
    stamp();
    const nameInput = document.getElementById('seat-name') as HTMLInputElement | null;
    if (nameInput && nameUi.draft != null) nameInput.value = nameUi.draft;
    if (nameInput && nameCaret != null) {
      nameInput.focus();
      nameInput.setSelectionRange(nameCaret, nameCaret);
    }
    syncManualDialog(el, manual);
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
  }

  function body(): string {
    if (!pub) return codeForm();
    const acting = effectiveActKind(pub, self) !== 'none';
    const main = face === 'board' ? boardPocket(pub, Date.now(), acting ? '<p class="pip">개인 화면에서 고르세요.</p>' : '') : !self?.joined ? seatPicker() : covered ? cover() : personal();
    return `${viewSwitch()}${main}`;
  }

  function viewSwitch(): string {
    const pip = effectiveActKind(pub, self) !== 'none' && face === 'board' ? '<b class="turn-pip">확인</b>' : '';
    return `<nav class="view-switch" aria-label="화면 전환">
      <button type="button" data-view="self" class="${face === 'self' ? 'is-on' : ''}" aria-pressed="${face === 'self'}">개인 화면${pip}</button>
      <button type="button" data-view="board" class="${face === 'board' ? 'is-on' : ''}" aria-pressed="${face === 'board'}">보드 화면</button>
      <button type="button" data-act="rain">${rainLabel()}</button>
      ${manualButtonHtml()}
    </nav>`;
  }

  function codeForm(): string {
    return `<header class="player-top"><p>학생 입장</p><h1>방 코드</h1></header>
      <input id="room-code-input" inputmode="numeric" maxlength="4" value="${esc(code)}" aria-label="방 코드" placeholder="숫자 4자리">
      <button class="primary big" data-act="enter-code">들어가기</button>
      ${manualButtonHtml()}
      ${note()}`;
  }

  function seatPicker(): string {
    if (!pub) return '';
    const seats = (Array.isArray(pub.seats) ? pub.seats : Object.assign([], pub.seats ?? []))
      .map((seat, index) => `<button class="seat-pick" data-seat-pick="${index}" ${seat?.joined ? 'disabled' : ''}>
          <img src="${seatIcon(seat, index)}" alt="">
          <span>${index + 1}번</span>
          <small>${seat.joined ? esc(seat.name) : '빈 자리'}</small>
        </button>`)
      .join('');
    return `<header class="player-top"><p>방 ${esc(pub.roomCode)}</p><h1>자리 고르기</h1></header>
      <div class="seat-grid">${seats}</div>
      ${note()}`;
  }

  function cover(): string {
    return `<section class="cover-screen"><p>화면을 가렸습니다.</p><button class="primary big" data-act="uncover">다시 보기</button></section>`;
  }

  function personal(): string {
    if (!pub || !self) return '';
    if (self.spectate) return spectator();
    const mine = pub.seats[self.seat];
    const lobby = pub.phase === 'lobby';
    const displayName = shownSeatName(nameUi, mine?.name ?? '');
    return `<header class="player-top">
        <img class="chip" src="${seatIcon(mine, self.seat)}" alt="">
        <div><p>${esc(displayName)}</p><h1>${esc(statusLine())}</h1></div>
      </header>
      ${lobby ? seatNameField(mine?.name ?? '') : ''}
      ${lobby ? readyToggle(mine?.ready === true) : ''}
      ${lobby ? iconPicker() : ''}
      ${lobby ? leaveButton() : ''}
      ${lobby ? '' : rolePlate()}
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
    const role = self.role ? roleDef(self.role) : null;
    const directive = board?.directiveText ?? self.directive?.text ?? '';
    const fellows = (board?.members ?? self.fellows ?? [])
      .map((fellow) => `<li><img src="${iconImage(fellow.icon)}" alt=""><span>${esc(fellow.name)}</span><em>${fellow.pick == null ? '생각 중' : esc(pub?.seats[fellow.pick]?.name ?? '')}</em></li>`)
      .join('');
    return `<section class="role-plate is-open" data-hold>
      <p class="role-name">${role ? esc(role.name) : '아직 밤이 아닙니다'}</p>
      <p>${role ? esc(role.blurb) : ''}</p>
      ${directive ? `<p class="directive" data-directive>${esc(directive)}</p>` : ''}
      ${self.investigation && pub?.phase !== 'night' ? `<p class="finding">${esc(self.investigation.name)} 님은 ${self.investigation.mafia ? '마피아입니다' : '마피아가 아닙니다'}.</p>` : ''}
      ${fellows ? `<h3>같은 편</h3><ul class="fellows">${fellows}</ul>` : ''}
      <button type="button" data-act="close-card">카드 닫기</button>
    </section>`;
  }

  function phaseCard(card: { title: string; kicker: string; detail: string }, kind: 'morning' | 'night'): string {
    return `<section class="morning-card" data-${kind}-card>
      <h2 class="ask">${esc(card.title)}</h2>
      <p class="morning-kicker">${esc(card.kicker)}</p>
      <p class="morning-detail">${esc(card.detail)}</p>
    </section>`;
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
    return guessBoardHtml(pub, self?.seat ?? -1);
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
    const fellows = (board?.members ?? self.fellows ?? []).filter((fellow) => fellow.seat !== self!.seat);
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
        const selected = kind === 'vote' ? mine.vote === index : mine.pick === index;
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
    const roles = (dossier?.roles ?? [])
      .map((row) => `<li class="${row.alive ? '' : 'is-gone'}"><img src="${iconImage(row.icon)}" alt=""><span>${esc(row.name)}</span><em>${esc(roleDef(row.role).name)}</em></li>`)
      .join('');
    const nights = (dossier?.nights ?? [])
      .map((row) => `<li>${row.day}번째 밤 · ${esc(row.roleName)} ${esc(row.actorName)} → ${esc(row.targetName)} ${esc(row.action)}${row.note ? ` · ${esc(row.note)}` : ''}</li>`)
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
    </section>`;
  }

  function seatNameField(mine: string): string {
    const shown = shownSeatName(nameUi, mine);
    return `<div class="seat-name">
      <label for="seat-name">이름</label>
      <span class="name-row">
        <input id="seat-name" data-seat-name maxlength="8" value="${esc(shown)}" aria-label="이름" autocomplete="off">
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
    return `<button type="button" data-act="leave">나가기</button>`;
  }

  function iconPicker(): string {
    if (!pub || !self || pub.phase !== 'lobby') return '';
    const mine = pub.seats[self.seat]?.icon ?? self.seat + 1;
    const buttons = ICON_NAMES.map((name, index) => {
      const id = index + 1;
      const taken = (Array.isArray(pub!.seats) ? pub!.seats : []).some((seat, seatIndex) => seatIndex !== self!.seat && seat?.icon === id);
      return `<button type="button" class="icon-choice${id === mine ? ' is-mine' : ''}" data-icon="${id}" ${taken ? 'disabled' : ''} aria-label="${name}">
        <img src="${iconImage(id)}" alt=""><small>${name}</small>
      </button>`;
    }).join('');
    return `<section class="icon-picker"><h2>아이콘</h2><div class="icon-grid">${buttons}</div></section>`;
  }

  function statusLine(): string {
    if (!pub || !self) return '';
    if (cardOpen && self.role) return roleDef(self.role).name;
    if (pub.phase === 'lobby') return pub.seats[self.seat]?.ready ? '준비완료' : '선생님을 기다립니다';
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
    if (pub.phase === 'roulette') return '교실 화면을 보세요';
    return '교실 화면을 보세요';
  }

  function note(): string {
    return notice ? `<p class="warning">${esc(notice)}</p>` : '';
  }

  function paintClock() {
    if (!pub) return;
    const node = el.querySelector<HTMLElement>('[data-clock]');
    const bar = el.querySelector<HTMLElement>('[data-clock-bar]');
    if (!node || pub.phaseEndsAt == null || pub.phaseDurationMs <= 0) return;
    const left = Math.max(0, pub.phaseEndsAt - Date.now());
    node.textContent = String(Math.ceil(left / 1000));
    if (bar) bar.style.width = `${Math.min(100, (left / pub.phaseDurationMs) * 100)}%`;
  }
}
