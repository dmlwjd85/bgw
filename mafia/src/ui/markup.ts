import { ART } from '../assets';
import { citizenCount, clockOf, tensionOf } from '../game/engine';
import { roleName } from '../game/roles';
import type { PublicState, SeatPublic } from '../game/types';
import { seatIcon } from './icons';
import { esc, phaseLabel } from './text';

export function mansionSvg(): string {
  const art = ART.mansion
    ? `<img class="mansion-art" src="${esc(ART.mansion)}" alt="">`
    : `<svg class="mansion-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1600" height="900" fill="#141218"/>
        <path d="M0 620 L180 470 L360 620 L540 430 L760 620 L980 390 L1240 620 L1420 500 L1600 620 V900 H0 Z" fill="#221e28"/>
        <path d="M220 470 L460 250 L700 470" fill="#2a2432"/>
        <path d="M860 390 L1120 180 L1400 390" fill="#2a2432"/>
        <rect x="430" y="500" width="70" height="120" fill="#070608"/>
        <rect x="1180" y="470" width="90" height="150" fill="#070608"/>
        <path d="M40 700 C80 640 90 760 130 700 C170 640 160 780 220 700" fill="none" stroke="#1c1a20" stroke-width="18"/>
        <path d="M1480 680 C1520 620 1510 760 1560 690" fill="none" stroke="#1c1a20" stroke-width="16"/>
        <g class="window" transform="translate(980 250)">
          <rect width="46" height="70" rx="8" fill="#5a3030"/>
          <rect x="8" y="10" width="12" height="22" fill="#c47a70"/>
        </g>
        <g class="window dim" transform="translate(560 310)">
          <rect width="36" height="54" rx="6" fill="#2a1c1c"/>
        </g>
      </svg>`;
  const candles = ART.candle
    ? `<img class="candle-art" src="${esc(ART.candle)}" alt="">`
    : `<div class="candles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>`;
  return `${art}${candles}`;
}

function chipState(seat: SeatPublic, inGame: boolean): string {
  if (!seat.joined) return '빈 자리';
  if (!inGame) return '입장';
  return seat.alive ? '남음' : '떠남';
}

export function rosterHtml(pub: PublicState, me = -1): string {
  const inGame = pub.phase !== 'lobby';
  const seats = pub.seats
    .map((seat, index) => ({ seat, index }))
    .filter((item) => (inGame ? item.seat.joined : true));
  const html = seats
    .map(({ seat, index }) => {
      const gone = inGame && !seat.alive;
      return `<li class="chip ${seat.joined ? 'is-in' : ''} ${gone ? 'is-gone' : ''} ${me === index ? 'is-me' : ''}">
        <img src="${seatIcon(seat, index)}" alt="">
        <b>${index + 1}</b>
        <span>${esc(seat.name)}</span>
        <em>${chipState(seat, inGame)}</em>
      </li>`;
    })
    .join('');
  return `<ol class="roster" data-count="${seats.length}">${html}</ol>`;
}

export function clockHtml(pub: PublicState, now: number): string {
  const clock = clockOf(pub, now);
  if (!clock) return '';
  return `<div class="timer ${clock.low ? 'is-low' : ''}"><b data-clock>${clock.text}</b><span>초</span><i data-clock-bar style="width:${clock.ratio * 100}%"></i></div>`;
}

export function voteHtml(pub: PublicState): string {
  if (!pub.voteCounts || pub.voteCounts.length === 0) {
    if (pub.phase === 'reveal') return '<p class="quiet">아직 드러난 표가 없습니다.</p>';
    return '';
  }
  const rows = pub.voteCounts
    .map((row) => {
      const name = pub.seats[row.seat]?.name ?? '';
      return `<li><span>${esc(name)}</span><strong>${row.count}</strong></li>`;
    })
    .join('');
  const progress =
    pub.phase === 'reveal' && pub.revealTotal > 0 ? `<p class="quiet">${pub.revealShown} / ${pub.revealTotal}</p>` : '';
  return `<div class="votes"><h3>드러난 표</h3>${progress}<ul>${rows}</ul></div>`;
}

export function survivorHtml(pub: PublicState): string {
  const rows = pub.seats
    .map((seat, index) => ({ seat, index }))
    .filter((item) => item.seat.joined)
    .map(({ seat, index }) => {
      const gone = pub.phase !== 'lobby' && !seat.alive;
      return `<li class="${gone ? 'is-gone' : ''}"><img src="${seatIcon(seat, index)}" alt=""><span>${esc(seat.name)}</span><em>${pub.phase === 'lobby' ? '입장' : gone ? '떠남' : '남음'}</em></li>`;
    })
    .join('');
  return `<div class="survivors"><h3>이 밤의 사람들 <b>${pub.alive}</b></h3><ul>${rows}</ul></div>`;
}

export function narrationHtml(pub: PublicState, now: number): string {
  const ended = pub.phase === 'ended';
  const roles = ended
    ? `<ul class="reveal-roles">${(pub.revealedRoles ?? [])
        .map((row) => `<li><span>${esc(pub.seats[row.seat]?.name ?? '')}</span><em>${esc(roleName(row.role))}</em></li>`)
        .join('')}</ul>`
    : '';
  const directives = ended
    ? `<ol class="reveal-orders">${(pub.revealedDirectives ?? [])
        .map((row) => `<li class="${row.unjudged ? 'is-open' : row.success ? 'is-ok' : 'is-bad'}">${esc(row.text)} <em>${row.unjudged ? '판정 전' : row.success ? '성공' : '실패'}</em></li>`)
        .join('')}</ol>`
    : '';
  return `<div class="narration">
    <p class="phase">${esc(phaseLabel(pub))}</p>
    <h2 class="caption">${esc(pub.caption)}</h2>
    ${pub.subcaption ? `<p class="sub">${esc(pub.subcaption)}</p>` : ''}
    ${pub.outcome && pub.phase !== 'lobby' ? `<p class="outcome">${esc(pub.outcome)}</p>` : ''}
    ${clockHtml(pub, now)}
    ${pub.phase === 'roulette' ? cylinderHtml(pub.roulette?.step ?? 'spin') : ''}
    ${roles}
    ${directives}
  </div>`;
}

function cylinderHtml(step: string): string {
  const cells = Array.from({ length: 6 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  return `<div class="cylinder ${step === 'spin' ? 'is-spin' : ''}" aria-hidden="true">${cells}</div>`;
}

export function boardPocket(pub: PublicState, now: number, note = ''): string {
  return `<section class="pocket">
    <p class="phase">${esc(phaseLabel(pub))}</p>
    <h2>${esc(pub.caption)}</h2>
    ${pub.subcaption ? `<p class="sub">${esc(pub.subcaption)}</p>` : ''}
    ${pub.outcome ? `<p class="outcome">${esc(pub.outcome)}</p>` : ''}
    ${clockHtml(pub, now)}
    ${note}
    ${survivorHtml(pub)}
    ${voteHtml(pub)}
    ${pub.phase === 'ended' ? `<p class="outcome">${esc(pub.winReason)}</p>` : ''}
  </section>`;
}

export function settingsHtml(pub: PublicState): string {
  const n = pub.joined;
  const citizens = citizenCount(n, pub.config);
  const { config } = pub;
  return `<form class="settings" data-settings>
    <h3>오늘 밤 설정</h3>
    <label>마피아 <input id="cfg-mafia" data-cfg="mafia" type="number" min="0" max="12" value="${config.mafia}"></label>
    <label>경찰 <input id="cfg-police" data-cfg="police" type="number" min="0" max="12" value="${config.police}"></label>
    <label>의사 <input id="cfg-doctor" data-cfg="doctor" type="number" min="0" max="12" value="${config.doctor}"></label>
    <p class="citizen-count">주민 ${citizens}명 · 앉은 사람 ${n}명</p>
    <label>낮 토론(초) <input id="cfg-day" data-cfg="day" type="number" min="30" max="600" value="${config.daySeconds}"></label>
    <label>밤 단계(초) <input id="cfg-night" data-cfg="night" type="number" min="8" max="90" value="${config.nightStepSeconds}"></label>
    <label>투표(초) <input id="cfg-vote" data-cfg="vote" type="number" min="15" max="180" value="${config.voteSeconds}"></label>
    <button type="button" data-act="recommend">추천 적용</button>
    ${pub.warning ? `<p class="warning">${esc(pub.warning)}</p>` : '<p class="quiet">12명이면 마피아 3, 경찰 1, 의사 1, 주민 7입니다.</p>'}
  </form>`;
}

export function stageFrame(inner: string, pub: PublicState, now: number, dark: boolean): string {
  const gloom = tensionOf(pub, now);
  return `<div class="stage ${dark ? 'is-dark' : ''} ${pub.roulette?.step === 'shot' ? 'is-shot' : ''}" style="--gloom:${gloom.toFixed(3)}">
    <canvas class="rain" data-rain aria-hidden="true"></canvas>
    <div class="flash" data-flash></div>
    <div class="mansion">${mansionSvg()}</div>
    <div class="scene-grid">${inner}</div>
    ${rosterHtml(pub)}
  </div>`;
}
