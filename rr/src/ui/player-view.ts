import { audioBarHtml, mansion, onAudioControl } from '../audio/mansion';
import { ASSET } from '../assets';
import { adjacentPairs, COSTS } from '../game/engine';
import type { PlayerAction, PrivateState, PublicState } from '../game/types';
import { loadSavedSeat, rememberSeat, tabIdentity } from '../sync/identity';
import type { PlayerHandle } from '../sync/types';
import { effectiveIcon, validateSeatName } from '../game/engine';
import { ICON_NAMES, iconImage, seatIconImage } from './icons';
import { aimedSeat, LAYOUT, seatAim, seatCenter, seatLabelOffset, candleGlowHtml } from './layout';
import { mountRain } from './rain';
import { chamberWord, clockOf, esc, TALK_RULE } from './text';

type Stage = 'actions' | 'public' | 'private' | 'tamper' | 'swap';

export function mountPlayer(el: HTMLElement, player: PlayerHandle, initialCode: string | null, returning: boolean): () => void {
  const ident = tabIdentity();
  const saved = loadSavedSeat();
  let code = (initialCode ?? saved?.code ?? '').replace(/\D/g, '').slice(0, 4);
  let pub: PublicState | null = null;
  let priv: PrivateState | null = null;
  let notice = '';
  let stage: Stage = 'actions';
  let seenTurn = -1;
  let memoDraft: string | null = null;
  let memoTimer = 0;
  let nameDraft: string | null = null;
  let nameTimer = 0;
  let busy = false;
  let face: 'self' | 'board' = 'self';
  let buzzed = '';
  let stopRain = () => {};
  let lastPhase = '';
  let lastStep = -1;
  let lastMuzzle = -1;

  const onClick = (event: Event) => {
    mansion.unlock();
    if (onAudioControl(event)) {
      draw();
      return;
    }
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-view], [data-act], [data-seat-pick], [data-icon]');
    if (!target) return;
    if (target.dataset.view === 'self' || target.dataset.view === 'board') {
      face = target.dataset.view;
      draw();
      return;
    }
    if (busy || face === 'board') return;
    if (target.dataset.icon != null) {
      player.chooseIcon(Number(target.dataset.icon));
      return;
    }
    const act = target.dataset.act;
    if (act === 'enter-code') {
      const input = el.querySelector<HTMLInputElement>('#room-code-input');
      code = (input?.value ?? '').replace(/\D/g, '').slice(0, 4);
      void connect(false);
      return;
    }
    if (target.dataset.seatPick != null) {
      void sit(Number(target.dataset.seatPick));
      return;
    }
    if (act === 'back') {
      stage = 'actions';
      draw();
      return;
    }
    if (act === 'public_investigate' || act === 'private_investigate' || act === 'tamper') {
      stage = act === 'public_investigate' ? 'public' : act === 'private_investigate' ? 'private' : 'tamper';
      draw();
      return;
    }
    if (act === 'rotate_1' || act === 'rotate_2' || act === 'pass') {
      send({ type: act, seat: priv?.seat ?? 0, turnIndex: pub?.turnIndex ?? 0 });
      return;
    }
    if (act === 'pair') {
      const [a, b] = (target.dataset.pair ?? '').split(',').map(Number) as [number, number];
      if (stage === 'swap' || priv?.pendingSwap) {
        send({ type: 'tamper_swap', seat: priv?.seat ?? 0, turnIndex: pub?.turnIndex ?? 0, chambers: [a, b] });
      } else if (stage === 'private') {
        send({ type: 'private_investigate', seat: priv?.seat ?? 0, turnIndex: pub?.turnIndex ?? 0, chambers: [a, b] });
      } else {
        send({ type: 'public_investigate', seat: priv?.seat ?? 0, turnIndex: pub?.turnIndex ?? 0, chambers: [a, b] });
      }
      return;
    }
    if (act === 'amount') {
      send({
        type: 'tamper',
        seat: priv?.seat ?? 0,
        turnIndex: pub?.turnIndex ?? 0,
        amount: Number(target.dataset.amount),
      });
    }
  };
  const onInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.dataset.seatName != null) {
      nameDraft = target.value;
      window.clearTimeout(nameTimer);
      nameTimer = window.setTimeout(() => commitName(), 400);
      return;
    }
    if (!target.dataset.memo) return;
    memoDraft = target.value;
    window.clearTimeout(memoTimer);
    memoTimer = window.setTimeout(() => player.setMemo(target.value), 400);
  };
  const onNameChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.dataset.seatName == null) return;
    nameDraft = target.value;
    window.clearTimeout(nameTimer);
    commitName();
  };

  const onVolume = (event: Event) => {
    onAudioControl(event);
  };
  el.addEventListener('click', onClick);
  el.addEventListener('input', onInput);
  el.addEventListener('change', onNameChange);
  el.addEventListener('input', onVolume);
  const offPublic = player.onPublic((state) => {
    pub = state;
    busy = false;
    if (document.activeElement?.id !== 'seat-name') nameDraft = null;
    if (pub.turnIndex !== seenTurn) {
      seenTurn = pub.turnIndex;
      if (!priv?.pendingSwap) stage = 'actions';
    }
    alertMyTurn();
    draw();
  });
  const offPrivate = player.onPrivate((state) => {
    priv = state;
    busy = false;
    if (state.pendingSwap) stage = 'swap';
    remember();
    alertMyTurn();
    draw();
  });
  const offNotice = player.onNotice((message) => {
    notice = message;
    busy = false;
    nameDraft = null;
    draw();
  });
  const clock = setInterval(() => paintClock(), 200);
  draw();
  // Firebase 기기는 열쇠 없이 토큰만 있어 returning이 거짓으로 온다.
  // 이 방에 앉았던 기록이 있으면 새로고침·화면 잠금 뒤에도 그 자리로 되돌린다.
  const sameRoomSeat = !!saved && saved.token === ident.token && saved.code === code;
  if (code.length === 4) void connect(returning || sameRoomSeat);

  return () => {
    clearInterval(clock);
    window.clearTimeout(memoTimer);
    window.clearTimeout(nameTimer);
    stopRain();
    mansion.silence();
    el.removeEventListener('click', onClick);
    el.removeEventListener('input', onInput);
    el.removeEventListener('change', onNameChange);
    el.removeEventListener('input', onVolume);
    offPublic();
    offPrivate();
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
    if (!priv || !code) return;
    rememberSeat({
      token: ident.token,
      key: ident.key,
      code,
      seat: priv.seat,
      name: pub?.seats[priv.seat]?.name ?? `${priv.seat + 1}모둠`,
    });
  }

  function send(action: PlayerAction) {
    busy = true;
    stage = 'actions';
    player.submit(action);
    draw();
  }

  function draw() {
    const memoFocus = document.activeElement?.id === 'memo' ? (document.activeElement as HTMLTextAreaElement) : null;
    const nameFocus = document.activeElement?.id === 'seat-name' ? (document.activeElement as HTMLInputElement) : null;
    const caret: [number, number] | null = memoFocus ? [memoFocus.selectionStart, memoFocus.selectionEnd] : null;
    const nameCaret = nameFocus?.selectionStart ?? null;
    const phase = pub?.phase ?? '';
    const step = pub?.firing?.step ?? -1;
    const muzzle = pub?.muzzle ?? -1;
    const justFired = phase === 'firing' && step > lastStep && step > 0;
    const firedSeat = justFired && pub?.firing ? pub.firing.order[step - 1] : -1;
    const bullet = firedSeat >= 0 && pub?.publicChambers[firedSeat] === 'bullet';
    if (phase === 'firing' && lastPhase !== 'firing') {
      mansion.silence();
      mansion.hammer();
    } else if (phase === 'playing' && muzzle !== lastMuzzle && lastMuzzle >= 0) {
      mansion.cylinder();
    }
    if (justFired) {
      if (bullet) mansion.gunshot();
      else mansion.dryFire();
    }
    if (phase !== 'playing') mansion.setHeart(0);
    if (phase === 'ended' && lastPhase && lastPhase !== 'ended') globalThis.dispatchEvent?.(new Event('bichum:finish'));
    lastPhase = phase;
    lastStep = phase === 'firing' || phase === 'ended' ? step : -1;
    lastMuzzle = muzzle;
    const lobby = !pub || pub.phase === 'lobby';
    const bg = lobby ? ASSET.lobby : pub?.phase === 'ended' ? ASSET.morning : ASSET.playerBg;
    stopRain();
    el.className = `screen screen-player${bullet ? ' is-shot' : ''}${pub?.phase === 'ended' ? ' is-ended' : ''}`;
    el.innerHTML = `<div class="player-bg ${lobby ? 'is-lobby' : pub?.phase === 'ended' ? 'is-dawn' : 'is-phone'}" style="background-image:url('${bg}')"></div>
      ${lobby ? '<canvas class="rain" aria-hidden="true"></canvas>' : ''}
      <div class="scanlines"></div>
      <div class="player-sheet">${body()}${audioBarHtml()}</div>`;
    if (lobby) stopRain = mountRain(el.querySelector('canvas.rain'));
    stamp();
    const area = document.getElementById('memo') as HTMLTextAreaElement | null;
    if (area && memoDraft != null) area.value = memoDraft;
    if (area && caret) {
      area.focus();
      area.setSelectionRange(caret[0], caret[1]);
    }
    const nameInput = document.getElementById('seat-name') as HTMLInputElement | null;
    if (nameInput && nameDraft != null) nameInput.value = nameDraft;
    if (nameInput && nameCaret != null) {
      nameInput.focus();
      nameInput.setSelectionRange(nameCaret, nameCaret);
    }
  }

  function commitName() {
    if (!priv || nameDraft == null) return;
    const checked = validateSeatName(nameDraft, priv.seat);
    if ('error' in checked) {
      notice = checked.error;
      nameDraft = null;
      draw();
      return;
    }
    player.chooseName(checked.name);
  }

  function stamp() {
    el.dataset.phase = pub?.phase ?? 'none';
    el.dataset.seat = priv ? String(priv.seat) : '';
    el.dataset.credits = priv ? String(priv.credits) : '';
    el.dataset.canAct = priv?.canAct ? 'true' : 'false';
    el.dataset.pendingSwap = priv?.pendingSwap ? 'true' : 'false';
    el.dataset.view = pub ? face : '';
  }

  function isMyTurn(): boolean {
    if (!pub || !priv) return false;
    if (pub.phase !== 'playing' && pub.phase !== 'paused') return false;
    return pub.currentTurn === priv.seat || pub.pendingSwapSeat === priv.seat;
  }

  function alertMyTurn() {
    if (!isMyTurn()) {
      buzzed = '';
      return;
    }
    const key = `${pub?.turnIndex ?? ''}:${pub?.pendingSwapSeat ?? ''}`;
    if (buzzed === key) return;
    buzzed = key;
    face = 'self';
    try {
      navigator.vibrate?.(200);
    } catch {
      /* 진동을 지원하지 않는 기기 */
    }
  }

  function body(): string {
    const main = !pub ? codeForm() : face === 'board' ? pocketBoard() : !priv ? seatPicker() : playing();
    return `${pub ? viewSwitch() : ''}${main}`;
  }

  function viewSwitch(): string {
    const mine = isMyTurn();
    const pip = mine ? '<b class="turn-pip">내 차례</b>' : '';
    return `<nav class="view-switch" aria-label="화면 전환">
      <button type="button" data-view="self" class="${face === 'self' ? 'is-on' : ''} ${mine && face === 'board' ? 'is-alert' : ''}" aria-pressed="${face === 'self'}">개인 화면${face === 'board' ? pip : ''}</button>
      <button type="button" data-view="board" class="${face === 'board' ? 'is-on' : ''}" aria-pressed="${face === 'board'}">보드 화면</button>
    </nav>`;
  }

  function pocketBoard(): string {
    const state = pub;
    if (!state) return '';
    const clock = clockOf(state, Date.now());
    const turnName = state.seats[state.currentTurn]?.name ?? '';
    const phaseLabel =
      state.phase === 'lobby'
        ? '대기실'
        : state.phase === 'paused'
          ? '일시정지'
          : state.phase === 'firing'
            ? '격발'
            : state.phase === 'ended'
              ? '결과'
              : `${state.round}라운드`;
    const banner =
      state.phase === 'lobby'
        ? '자리가 모이는 중입니다.'
        : state.phase === 'firing'
          ? '총구가 가리킨 자리부터 시계 방향으로 밝힙니다.'
          : state.phase === 'ended'
            ? endedLine(state)
            : state.pendingSwapSeat != null
              ? `${state.seats[state.pendingSwapSeat].name} 비공개 행동 중`
              : `${turnName} 차례`;
    const angle = seatAim(aimedSeat(state.muzzle, state.firing?.step ?? 0, state.firing?.order ?? null));
    const vars = `--cx:${LAYOUT.centerX}%;--cy:${LAYOUT.centerY}%;--gun:${LAYOUT.revolver}%;--seat:${LAYOUT.seat}%`;
    const aim = aimedSeat(state.muzzle, state.firing?.step ?? 0, state.firing?.order ?? null);
    const seats = state.seats
      .map((seat, index) => {
        const pos = seatCenter(index);
        const out = state.firing?.eliminated.includes(index) ?? false;
        const safe = state.firing?.survivors.includes(index) ?? false;
        const current = state.currentTurn === index && (state.phase === 'playing' || state.phase === 'paused');
        const classes = [
          'seat',
          seat.joined ? 'is-joined' : '',
          aim === index && state.phase !== 'lobby' ? 'is-aimed' : '',
          current ? 'is-current' : '',
          out ? 'is-out' : '',
          safe ? 'is-safe' : '',
          priv && priv.seat === index ? 'is-me' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const mark = safe ? `<img class="seat-mark" src="${ASSET.markSurvive}" alt="생존">` : '';
        const label = seatLabelOffset(index);
        const ox = label.x.toFixed(2);
        const oy = label.y.toFixed(2);
        return `<div class="${classes}" style="left:${pos.x}%;top:${pos.y}%">
          <img class="badge" src="${seatIconImage(seat, index)}" alt="${esc(seat.name)}">
          ${mark}
          <span class="seat-no" style="left:calc(50% + ${ox}%);top:calc(50% + ${oy}%)">${index + 1}</span>
        </div>`;
      })
      .join('');
    const rows = state.seats
      .map((seat, index) => {
        const current = state.currentTurn === index && (state.phase === 'playing' || state.phase === 'paused');
        const info =
          state.phase === 'lobby'
            ? seat.joined
              ? '입장'
              : '대기'
            : state.firing?.eliminated.includes(index)
              ? '아웃'
              : state.firing?.survivors.includes(index)
                ? '생존'
                : chamberWord(state.publicChambers[index]);
        return `<li class="${current ? 'is-now' : ''}"><img src="${seatIconImage(seat, index)}" alt=""><span>${esc(seat.name)}</span><em>${info}</em></li>`;
      })
      .join('');
    const mine = isMyTurn() ? '<p class="pocket-alert">우리 차례입니다. 개인 화면에서 고르세요.</p>' : '';
    const longBanner = state.phase === 'firing' || state.phase === 'ended';
    return `<section class="pocket-board">
      <header class="pocket-turn">
        <p class="phase">${phaseLabel}</p>
        ${longBanner ? `<p class="banner">${esc(banner)}</p>` : `<h2 class="turn-name">${esc(banner)}</h2>`}
        ${
          clock
            ? `<div class="clock ${clock.low ? 'low' : ''}"><b data-clock>${clock.text}</b><span>초</span><i data-clock-bar style="width:${clock.ratio * 100}%"></i></div>`
            : ''
        }
        ${mine}
        <p class="last">${esc(state.lastEvent?.text ?? '')}</p>
      </header>
      <div class="pocket-stage">
        <div class="board" style="${vars}">
          <img class="board-bg" src="${ASSET.boardBg}" alt="">
          ${candleGlowHtml()}
          ${seats}
          ${
            state.phase === 'lobby'
              ? ''
              : `<img class="revolver" src="${ASSET.revolver}" alt="" style="transform: translate(-50%, -50%) rotate(${angle}deg)">`
          }
        </div>
      </div>
      <ul class="pocket-names">${rows}</ul>
    </section>`;
  }

  function endedLine(pub: PublicState): string {
    const names = (seats: number[]) => seats.map((seat) => pub.seats[seat].name).join(', ');
    const out = names(pub.firing?.eliminated ?? []);
    const safe = names(pub.firing?.survivors ?? []);
    return `아웃 ${out}. 생존 ${safe}.`;
  }

  function codeForm(): string {
    return `<header class="player-top"><p>모둠 입장</p><h1>방 코드</h1></header>
      <input id="room-code-input" inputmode="numeric" maxlength="4" value="${esc(code)}" aria-label="방 코드" placeholder="숫자 4자리">
      <button class="primary big" data-act="enter-code">들어가기</button>
      ${note()}`;
  }

  function seatPicker(): string {
    if (!pub) return '';
    const seats = pub.seats
      .map((seat, index) => {
        return `<button class="seat-pick" data-seat-pick="${index}" ${seat.joined ? 'disabled' : ''}>
          <img src="${seatIconImage(seat, index)}" alt="">
          <span>${index + 1}번</span>
          <small>${seat.joined ? esc(seat.name) : '빈 자리'}</small>
        </button>`;
      })
      .join('');
    return `<header class="player-top"><p>방 ${esc(pub.roomCode)}</p><h1>자리 고르기</h1></header>
      <div class="seat-grid">${seats}</div>
      <p class="talk">모둠당 기기 한 대. 두 명이 같이 보고, 누르는 사람을 차례마다 바꾸세요.</p>
      ${note()}`;
  }

  function playing(): string {
    if (!pub || !priv) return '';
    const mine = pub.seats[priv.seat]?.name ?? `${priv.seat + 1}모둠`;
    const clock = clockOf(pub, Date.now());
    const showClock = priv.canAct || priv.pendingSwap || pub.phase === 'paused';
    return `<header class="player-top">
        <img class="chip" src="${ASSET.creditChip}" alt="">
        <div><p>${esc(mine)}</p><h1 data-credits-view>${priv.credits}<small> 크레딧</small></h1></div>
      </header>
      <div class="player-body">
        <div class="player-main">
          <p class="status">${esc(statusLine())}</p>
          ${pub.phase === 'lobby' ? seatNameField(mine) : ''}
          ${pub.phase === 'lobby' ? iconPicker() : ''}
          ${pub.phase === 'lobby' ? note() : ''}
          ${showClock && clock ? `<p class="player-clock ${clock.low ? 'low' : ''}"><b data-clock>${clock.text}</b>초</p>` : '<p class="player-clock" data-clock></p>'}
          ${pub.phase === 'lobby' ? '' : chamberStrip()}
          ${resultCard()}
          ${choices()}
        </div>
        <div class="player-extra">
          ${pub.phase === 'lobby' ? '' : `<section class="notes"><h2>우리 모둠이 본 칸</h2>${seenList()}</section>`}
          <label class="memo">우리 모둠 메모
            <textarea id="memo" data-memo maxlength="500">${esc(memoDraft ?? priv.memo)}</textarea>
          </label>
          <p class="talk">${TALK_RULE}</p>
        </div>
      </div>
      ${pub.phase === 'lobby' ? '' : note()}`;
  }

  function seatNameField(mine: string): string {
    return `<label class="seat-name">모둠 이름
      <input id="seat-name" data-seat-name maxlength="8" value="${esc(mine)}" aria-label="모둠 이름" autocomplete="off">
    </label>`;
  }

  function iconPicker(): string {
    if (!pub || !priv || pub.phase !== 'lobby') return '';
    const mine = effectiveIcon(pub.seats[priv.seat], priv.seat);
    const buttons = ICON_NAMES.map((name, index) => {
      const id = index + 1;
      const taken = pub!.seats.some((seat, seatIndex) => seatIndex !== priv!.seat && effectiveIcon(seat, seatIndex) === id);
      const mineClass = id === mine ? ' is-mine' : '';
      return `<button type="button" class="icon-choice${mineClass}${taken ? ' is-taken' : ''}" data-icon="${id}" ${taken ? 'disabled' : ''} aria-label="${name}">
        <img src="${iconImage(id)}" alt="">
        <small>${name}</small>
      </button>`;
    }).join('');
    return `<section class="icon-picker"><h2>자리 아이콘</h2><div class="icon-grid">${buttons}</div></section>`;
  }

  function statusLine(): string {
    if (!pub || !priv) return '';
    if (pub.phase === 'lobby') return '선생님이 시작하기를 기다립니다.';
    if (pub.phase === 'paused') return '일시정지입니다.';
    if (pub.phase === 'firing') return '격발 중입니다. 교실 화면을 보세요.';
    if (pub.phase === 'ended') {
      const out = pub.firing?.eliminated.includes(priv.seat);
      return out ? '이번 판 아웃입니다. 다음 판에 다시 들어옵니다.' : '생존했습니다. 별 1개를 받습니다.';
    }
    if (priv.pendingSwap) return '바꿀 칸 두 개를 고르세요.';
    if (priv.canAct) return '우리 모둠 차례입니다.';
    return `지금은 ${pub.seats[pub.currentTurn]?.name ?? ''} 차례입니다.`;
  }

  function resultCard(): string {
    if (pub?.phase === 'ended' && pub.firing && priv) {
      // 판이 끝나면 마지막 행동 문장 대신 우리 자리 결과를 보여 준다.
      const out = pub.firing.eliminated.includes(priv.seat);
      const art = out
        ? `<img class="result-mark" src="${ASSET.markOut}" alt="아웃">`
        : `<img class="result-mark" src="${ASSET.markSurvive}" alt="생존">`;
      const text = out ? '아웃! 우리 자리 약실에 탄환이 있었습니다.' : '생존! 우리 자리 약실은 빈칸이었습니다.';
      return `<article class="result" data-last-result>${art}<p>${text}</p></article>`;
    }
    if (!priv?.lastResult) return '';
    const result = priv.lastResult;
    const art =
      pub?.phase === 'ended'
        ? pub.firing?.eliminated.includes(priv.seat)
          ? `<img class="result-mark" src="${ASSET.markOut}" alt="아웃">`
          : `<img class="result-mark" src="${ASSET.markSurvive}" alt="생존">`
        : result.revealed
          ? `<img class="result-cylinder" src="${ASSET.cylinder}" alt="">`
          : '';
    return `<article class="result" data-last-result>${art}<p>${esc(result.message)}</p></article>`;
  }

  /** 우리가 본 가장 최근 결과. 다른 모둠의 조작으로 바뀌었을 수 있다. */
  function ourView(chamber: number): 'bullet' | 'empty' | null {
    const list = priv?.seen ?? [];
    for (let i = list.length - 1; i >= 0; i--) {
      const at = list[i].chambers.indexOf(chamber);
      if (at >= 0) return list[i].revealed[at];
    }
    return null;
  }

  function chamberState(chamber: number): { word: string; cls: string } {
    const shown = pub?.publicChambers[chamber] ?? 'unknown';
    if (shown !== 'unknown') return { word: chamberWord(shown), cls: shown === 'bullet' ? 'is-bullet' : 'is-empty' };
    const seen = ourView(chamber);
    if (seen) return { word: chamberWord(seen), cls: seen === 'bullet' ? 'is-bullet is-ours' : 'is-empty is-ours' };
    return { word: '?', cls: '' };
  }

  /** 보드 화면으로 가지 않아도 총구·차례·약실을 한 줄로 본다. */
  function chamberStrip(): string {
    if (!pub || !priv) return '';
    const aim = aimedSeat(pub.muzzle, pub.firing?.step ?? 0, pub.firing?.order ?? null);
    const cells = pub.seats
      .map((seat, index) => {
        const state = chamberState(index);
        const cls = [state.cls, index === pub!.currentTurn && pub!.phase === 'playing' ? 'is-turn' : '', index === priv!.seat ? 'is-me' : ''].join(' ');
        return `<li class="${cls}">
          ${index === aim ? '<b class="muzzle" aria-label="총구">총구</b>' : '<b class="muzzle is-off"></b>'}
          <img src="${seatIconImage(seat, index)}" alt="">
          <span>${index + 1}번</span>
          <em>${esc(state.word)}</em>
          ${state.cls.includes('is-ours') ? '<small>우리만 앎</small>' : ''}
        </li>`;
      })
      .join('');
    return `<section class="chamber-strip" aria-label="약실 지도"><ol>${cells}</ol></section>`;
  }

  function choices(): string {
    if (!pub || !priv || pub.phase !== 'playing' || busy) return '';
    const mySwap = pub.pendingSwapSeat === priv.seat;
    const myAct = pub.currentTurn === priv.seat && pub.pendingSwapSeat == null;
    if (mySwap) return `<h2 class="ask">조작 성공! 바꿀 두 칸을 고르세요</h2>${pairButtons()}<p class="hint">붙어 있는 두 칸만 바꿀 수 있습니다.</p>`;
    if (!myAct) return '';
    if (stage === 'public' || stage === 'private') {
      const head = stage === 'public' ? '공개 조사: 열어 볼 두 칸을 고르세요' : '비공개 조사: 우리만 볼 두 칸을 고르세요';
      return `<h2 class="ask">${head}</h2>${pairButtons()}<button data-act="back">뒤로</button>`;
    }
    if (stage === 'tamper') {
      const amounts = [1, 2, 3]
        .map(
          (amount) =>
            `<button class="big" data-act="amount" data-amount="${amount}" ${priv!.credits < amount ? 'disabled' : ''}>${amount}개</button>`,
        )
        .join('');
      return `<h2 class="ask">조작: 몇 개를 몰래 낼까요</h2><p class="hint">모둠들이 낸 수의 합이 딱 6이 되면, 6을 만든 모둠이 두 칸을 바꿉니다.</p><div class="amounts">${amounts}</div><button data-act="back">뒤로</button>`;
    }
    return actionButtons();
  }

  function actionButtons(): string {
    const credits = priv?.credits ?? 0;
    const items: Array<{ act: string; label: string; what: string; cost: string; icon: string; disabled: boolean }> = [
      { act: 'public_investigate', label: '공개 조사', what: '붙은 두 칸을 열어 모두에게 보여요', cost: String(COSTS.public_investigate), icon: ASSET.actions.public_investigate, disabled: credits < 1 },
      { act: 'private_investigate', label: '비공개 조사', what: '붙은 두 칸을 우리 모둠만 봐요', cost: String(COSTS.private_investigate), icon: ASSET.actions.private_investigate, disabled: credits < 2 },
      { act: 'rotate_1', label: '1칸 회전', what: '총구를 시계 방향 1칸 돌려요', cost: String(COSTS.rotate_1), icon: ASSET.actions.rotate_1, disabled: credits < 3 },
      { act: 'rotate_2', label: '2칸 회전', what: '총구를 시계 방향 2칸 돌려요', cost: String(COSTS.rotate_2), icon: ASSET.actions.rotate_2, disabled: credits < 4 },
      { act: 'tamper', label: '조작', what: '몰래 적립, 합이 6이면 두 칸을 바꿔요', cost: '1~3', icon: ASSET.actions.tamper, disabled: credits < 1 },
      { act: 'pass', label: '패스', what: '크레딧을 아끼고 넘겨요', cost: '0', icon: ASSET.actions.pass, disabled: false },
    ];
    return `<h2 class="ask">우리 차례: 하나를 고르세요</h2><div class="actions">${items
      .map(
        (item) => `<button data-act="${item.act}" ${item.disabled ? 'disabled' : ''}>
          <img src="${item.icon}" alt="">
          <span>${item.label}<small>${item.what}</small></span>
          <em>${item.cost}</em>
        </button>`,
      )
      .join('')}</div>`;
  }

  function pairButtons(): string {
    return `<div class="pairs">${adjacentPairs()
      .map(
        ([a, b]) =>
          `<button class="big pair" data-act="pair" data-pair="${a},${b}"><b>${a + 1}번 · ${b + 1}번</b><small>지금 아는 것: ${esc(chamberState(a).word)} · ${esc(chamberState(b).word)}</small></button>`,
      )
      .join('')}</div>`;
  }

  function seenList(): string {
    if (!priv?.seen.length) return '<p class="muted">아직 없습니다.</p>';
    return `<ul class="seen">${priv.seen
      .slice()
      .reverse()
      .map((item) => {
        const kind = item.kind === 'public_investigate' ? '공개 조사' : item.kind === 'private_investigate' ? '비공개 조사' : '조작';
        const text = `${item.chambers[0] + 1}번 ${item.revealed[0] === 'bullet' ? '탄환' : '빈칸'}, ${item.chambers[1] + 1}번 ${item.revealed[1] === 'bullet' ? '탄환' : '빈칸'}`;
        const extra = item.kind === 'tamper_swap' ? (item.changed ? ' · 바뀜' : ' · 그대로') : '';
        return `<li><b>${kind}</b> ${text}${extra}</li>`;
      })
      .join('')}</ul>`;
  }

  function note(): string {
    return notice ? `<p class="toast">${esc(notice)}</p>` : '';
  }

  function paintClock() {
    if (!pub) return;
    const clock = clockOf(pub, Date.now());
    el.classList.toggle('is-low', Boolean(clock?.low));
    if (pub.phase === 'playing' && clock) mansion.setHeart(58 + (1 - clock.ratio) * 108);
    const node = el.querySelector<HTMLElement>('[data-clock]');
    const bar = el.querySelector<HTMLElement>('[data-clock-bar]');
    if (!node || !clock) return;
    node.textContent = clock.text;
    node.parentElement?.classList.toggle('low', clock.low);
    if (bar) bar.style.width = `${clock.ratio * 100}%`;
  }
}
