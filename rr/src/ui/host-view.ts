import QRCode from 'qrcode';
import { ASSET } from '../assets';
import { COSTS } from '../game/engine';
import type { GameState, PublicState } from '../game/types';
import type { HostHandle } from '../sync/types';
import { effectiveIcon } from '../game/engine';
import { ICON_NAMES, iconName, seatIconImage } from './icons';
import { aimedSeat, LAYOUT, seatCenter } from './layout';
import { chamberWord, clockOf, esc, roomUrl, TALK_RULE } from './text';

export function mountHost(el: HTMLElement, host: HostHandle): () => void {
  let replay = false;
  let notice = '';
  let qrCode = '';
  let qrImage = '';
  const onClick = (event: Event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!target) return;
    const act = target.dataset.act;
    if (act === 'create-room') void host.createRoom();
    if (act === 'start') host.start();
    if (act === 'pause') host.pause();
    if (act === 'resume') host.resume();
    if (act === 'extend') host.extend();
    if (act === 'force-pass') host.forcePass();
    if (act === 'rematch') {
      replay = false;
      host.rematch();
    }
    if (act === 'replay') replay = !replay;
    if (act === 'release') host.release(Number(target.dataset.seat));
    if (act === 'close-notice') notice = '';
    draw();
  };
  const onChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.dataset.iconSeat != null) {
      host.setIcon(Number(target.dataset.iconSeat), Number(target.value));
      return;
    }
    if (target.dataset.nameSeat == null) return;
    host.rename(Number(target.dataset.nameSeat), target.value);
  };
  el.addEventListener('click', onClick);
  el.addEventListener('change', onChange);
  const offState = host.onState(() => draw());
  const offNotice = host.onNotice((message) => {
    notice = message;
    draw();
  });
  const clock = setInterval(() => paintClock(el, host.getState()), 200);
  draw();
  return () => {
    clearInterval(clock);
    el.removeEventListener('click', onClick);
    el.removeEventListener('change', onChange);
    offState();
    offNotice();
    host.destroy();
  };

  function draw() {
    const active = document.activeElement as HTMLInputElement | null;
    const focusId = active?.id ?? '';
    const caret = active?.selectionStart ?? null;
    const state = host.getState();
    el.className = 'screen screen-host';
    el.innerHTML = state ? boardHtml(state) : createHtml();
    stamp(el, state);
    if (focusId) {
      const next = document.getElementById(focusId) as HTMLInputElement | null;
      next?.focus();
      if (caret != null && next) next.setSelectionRange(caret, caret);
    }
    const code = state?.public.roomCode;
    if (code && code !== qrCode) {
      qrCode = code;
      void QRCode.toDataURL(roomUrl(code), {
        margin: 1,
        width: 320,
        color: { dark: '#1a1208', light: '#f6edd4' },
      }).then((url: string) => {
        if (qrCode !== code) return;
        qrImage = url;
        const img = el.querySelector<HTMLImageElement>('[data-qr]');
        if (img) img.src = url;
      });
    }
  }

  function createHtml(): string {
    return `<section class="title-screen">
      <img class="title-bg" src="${ASSET.titleBg}" alt="">
      <div class="title-copy">
        <p class="eyebrow">삼봉초 6학년</p>
        <h1>우리 반 러시안 룰렛</h1>
        <p>교실 화면에서 방을 만들면 모둠이 방 코드로 들어옵니다.</p>
        <button class="primary big" data-act="create-room">방 만들기</button>
        <p class="mode">${host.mode === 'firebase' ? 'Firebase 연결됨' : '이 컴퓨터 시험 모드'}</p>
      </div>
    </section>`;
  }

  function boardHtml(state: GameState): string {
    const pub = state.public;
    const angle = aimedSeat(pub.muzzle, pub.firing?.step ?? 0, pub.firing?.order ?? null) * 60;
    const joined = pub.seats.filter((s) => s.joined).length;
    const vars = `--cx:${LAYOUT.centerX}%;--cy:${LAYOUT.centerY}%;--gun:${LAYOUT.revolver}%;--seat:${LAYOUT.seat}%`;
    const left = pub.phase === 'lobby' ? lobbyLeft(pub, qrImage, joined) : playLeft(state);
    const right = pub.phase === 'lobby' ? lobbyRight(pub) : playRight(state);
    return `<div class="stage">
      <aside class="side side-left">
        ${notice ? `<p class="toast">${esc(notice)} <button data-act="close-notice">확인</button></p>` : ''}
        ${replay ? replayHtml(state) : left}
      </aside>
      <div class="board-slot">
        <div class="board" style="${vars}">
          <img class="board-bg" src="${ASSET.boardBg}" alt="">
          ${seatsHtml(pub)}
          ${
            pub.phase === 'lobby'
              ? ''
              : `<img class="revolver" src="${ASSET.revolver}" alt="총구" style="transform: translate(-50%, -50%) rotate(${angle}deg)">`
          }
        </div>
      </div>
      <aside class="side side-right">${right}</aside>
    </div>`;
  }
}

function stamp(el: HTMLElement, state: GameState | null) {
  const pub = state?.public;
  el.dataset.phase = pub?.phase ?? 'none';
  el.dataset.turnIndex = String(pub?.turnIndex ?? '');
  el.dataset.currentTurn = String(pub?.currentTurn ?? '');
  el.dataset.pendingSwap = pub?.pendingSwapSeat == null ? '' : String(pub.pendingSwapSeat);
  el.dataset.roomCode = pub?.roomCode ?? '';
  el.dataset.muzzle = String(pub?.muzzle ?? '');
  el.dataset.joined = String(pub?.seats.filter((s) => s.joined).length ?? 0);
}

function seatsHtml(pub: PublicState): string {
  const aim = aimedSeat(pub.muzzle, pub.firing?.step ?? 0, pub.firing?.order ?? null);
  return pub.seats
    .map((seat, index) => {
      const pos = seatCenter(index);
      const out = pub.firing?.eliminated.includes(index) ?? false;
      const safe = pub.firing?.survivors.includes(index) ?? false;
      const current = pub.currentTurn === index && (pub.phase === 'playing' || pub.phase === 'paused');
      const classes = [
        'seat',
        seat.joined ? 'is-joined' : '',
        aim === index && pub.phase !== 'lobby' ? 'is-aimed' : '',
        current ? 'is-current' : '',
        out ? 'is-out' : '',
        safe ? 'is-safe' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const mark = out
        ? `<img class="seat-mark" src="${ASSET.markOut}" alt="아웃">`
        : safe
          ? `<img class="seat-mark" src="${ASSET.markSurvive}" alt="생존">`
          : '';
      const ang = ((-90 + index * 60) * Math.PI) / 180;
      const ox = (Math.cos(ang) * 58).toFixed(2);
      const oy = (Math.sin(ang) * 58).toFixed(2);
      return `<div class="${classes}" style="left:${pos.x}%;top:${pos.y}%">
        <img class="badge" src="${seatIconImage(seat, index)}" alt="${index + 1}번 ${esc(iconName(effectiveIcon(seat, index)))} ${esc(seat.name)}">
        ${mark}
        <span class="seat-no" style="left:calc(50% + ${ox}%);top:calc(50% + ${oy}%)">${index + 1}</span>
      </div>`;
    })
    .join('');
}

function lobbyLeft(pub: PublicState, qrImage: string, joined: number): string {
  return `<div class="lobby-code">
      <img data-qr src="${qrImage}" alt="입장용 QR 코드">
      <p>방 코드</p>
      <strong data-room-code>${esc(pub.roomCode)}</strong>
      <span class="join-url">${esc(roomUrl(pub.roomCode))}</span>
    </div>
    <p class="joined" data-joined-count>${joined}/6 자리가 찼습니다</p>
    <button class="primary big" data-act="start" ${joined === 6 ? '' : 'disabled'}>시작</button>
    <p class="talk">${TALK_RULE}</p>`;
}

function lobbyRight(pub: PublicState): string {
  const rows = pub.seats
    .map(
      (seat, index) => `<label class="seat-edit">
        <img src="${seatIconImage(seat, index)}" alt="">
        <input id="name-${index}" data-name-seat="${index}" maxlength="12" value="${esc(seat.name)}" aria-label="${index + 1}번 모둠 이름">
        ${iconSelect(pub, index)}
        <span class="seat-meta">
          <em>${seat.joined ? '입장' : '대기'}</em>
          ${seat.joined ? `<button type="button" data-act="release" data-seat="${index}">비우기</button>` : ''}
        </span>
      </label>`,
    )
    .join('');
  return `<h2>모둠 입장</h2><div class="name-grid">${rows}</div>`;
}

function iconSelect(pub: PublicState, index: number): string {
  const mine = effectiveIcon(pub.seats[index], index);
  const options = ICON_NAMES.map((name, option) => {
    const id = option + 1;
    const taken = pub.seats.some((seat, seatIndex) => seatIndex !== index && effectiveIcon(seat, seatIndex) === id);
    return `<option value="${id}" ${id === mine ? 'selected' : ''} ${taken ? 'disabled' : ''}>${name}</option>`;
  }).join('');
  return `<select data-icon-seat="${index}" aria-label="${index + 1}번 아이콘">${options}</select>`;
}

function seatInfo(pub: PublicState, index: number): string {
  if (pub.phase === 'lobby') return pub.seats[index].joined ? '입장' : '대기';
  if (pub.firing?.eliminated.includes(index)) return '아웃';
  if (pub.firing?.survivors.includes(index)) return '생존';
  return chamberWord(pub.publicChambers[index]);
}

function playLeft(state: GameState): string {
  const pub = state.public;
  const clock = clockOf(pub, Date.now());
  const turnName = pub.seats[pub.currentTurn]?.name ?? '';
  const phaseLabel =
    pub.phase === 'paused' ? '일시정지' : pub.phase === 'firing' ? '격발' : pub.phase === 'ended' ? '결과' : `${pub.round}라운드`;
  const banner =
    pub.phase === 'firing'
      ? '총구가 가리킨 자리부터 시계 방향으로 밝힙니다.'
      : pub.phase === 'ended'
        ? endedLine(pub)
        : pub.pendingSwapSeat != null
          ? `${pub.seats[pub.pendingSwapSeat].name} 비공개 행동 중`
          : `${turnName} 차례`;
  const log = pub.eventLog
    .slice()
    .reverse()
    .slice(0, 4)
    .map((event) => `<li>${esc(event.text)}</li>`)
    .join('');
  return `<p class="phase">${phaseLabel}</p>
    <h2>${esc(banner)}</h2>
    ${
      clock
        ? `<div class="clock ${clock.low ? 'low' : ''}"><b data-clock>${clock.text}</b><span>초</span><i data-clock-bar style="width:${clock.ratio * 100}%"></i></div>`
        : '<div class="clock quiet" data-clock></div>'
    }
    <p class="last" data-last-event>${esc(pub.lastEvent?.text ?? '행동을 기다립니다')}</p>
    <div class="log"><ol>${log}</ol></div>
    <p class="talk">옆자리만 작게 말하기</p>`;
}

function playRight(state: GameState): string {
  const pub = state.public;
  const rows = pub.seats
    .map((seat, index) => {
      const current = pub.currentTurn === index && (pub.phase === 'playing' || pub.phase === 'paused');
      const stars =
        pub.stars[index] > 0
          ? `<small class="stars"><img src="${ASSET.markSurvive}" alt=""> ${pub.stars[index]}</small>`
          : '';
      return `<div class="seat-status${current ? ' is-now' : ''}">
        <img src="${seatIconImage(seat, index)}" alt="">
        <span><b>${index + 1}</b> ${esc(seat.name)}</span>
        <em>${seatInfo(pub, index)}</em>
        ${stars}
      </div>`;
    })
    .join('');
  return `<h2>자리 상태</h2>
    <div class="status-list">${rows}</div>
    <div class="side-controls">${controls(pub)}</div>`;
}

function controls(pub: PublicState): string {
  if (pub.phase === 'ended') {
    return `<button data-act="replay">다시보기</button><button class="primary" data-act="rematch">다음 판 준비</button>`;
  }
  if (pub.phase === 'firing') return `<p class="talk">결과를 교실 화면에서 확인합니다.</p>`;
  return `<button data-act="${pub.phase === 'paused' ? 'resume' : 'pause'}">${pub.phase === 'paused' ? '계속' : '일시정지'}</button>
    <button data-act="extend">30초 연장</button>
    <button data-act="force-pass">강제 패스</button>`;
}

function endedLine(pub: PublicState): string {
  const names = (seats: number[]) => seats.map((seat) => pub.seats[seat].name).join(', ');
  const out = names(pub.firing?.eliminated ?? []);
  const safe = names(pub.firing?.survivors ?? []);
  return `아웃 ${out}. 생존 ${safe}. 생존은 별 1개.`;
}

function replayHtml(state: GameState): string {
  const lines = state.secret.log.map((entry) => `<li>${esc(state.public.seats[entry.seat]?.name ?? '')} · ${esc(entry.note)}</li>`).join('');
  const truth = state.secret.chambers
    .map((bullet, index) => `${index + 1}번 ${bullet ? '탄환' : '빈칸'}`)
    .join(' · ');
  return `<div class="replay">
    <h2>호스트 다시보기</h2>
    <p class="warn">이 화면은 학생에게 보이지 않게 하세요. 조작 내역은 여기서만 보입니다.</p>
    <p>약실: ${esc(truth)}. 마지막 적립 ${state.secret.tamperPool}/${COSTS.tamperGoal}.</p>
    <ol>${lines}</ol>
    <button data-act="replay">닫기</button>
  </div>`;
}

function paintClock(el: HTMLElement, state: GameState | null) {
  if (!state) return;
  const clock = clockOf(state.public, Date.now());
  const node = el.querySelector<HTMLElement>('[data-clock]');
  const bar = el.querySelector<HTMLElement>('[data-clock-bar]');
  if (!node || !clock) return;
  node.textContent = clock.text;
  node.parentElement?.classList.toggle('low', clock.low);
  if (bar) bar.style.width = `${clock.ratio * 100}%`;
}
