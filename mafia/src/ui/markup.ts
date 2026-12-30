import { filePicker } from './diamond-view';
import { sightWall } from './sight-view';
import { levelPicker } from './level-picker';
import { canAgreeNext, citizenCount, clockOf, NAME_MAX, nextAgreeTally, SEAT_COUNT, tensionOf } from '../game/engine';
import { DETECTIVE_KING } from '../game/guess';
import { balanceOf, balanceStep } from '../game/balance';
import { digOn, eventsOn, houseMode, ordersOn } from '../game/trial';
import { roleName } from '../game/roles';
import { canMarkSuspect, suspectMarkLabel } from '../game/suspect';
import type { PublicState, RoomConfig, SeatPublic } from '../game/types';
import { faceHtml, seatIcon } from './icons';
import { backdropHtml, sceneKey } from './scene';
import { ART, art } from '../assets';
import { esc, nightNumber, phaseLabel } from './text';
import { hostSlipHtml } from './notebook';
import { withGun } from './gun-icon';

export function suspectMarksHtml(pub: PublicState, seat: number): string {
  // 정전 뒤 허둥대다 들킨 마피아: 초상화에 총.
  const gun = pub.guns?.includes(seat) && pub.seats[seat]?.alive ? `<i class="gun-mark" title="정전 뒤에 움직이다 들켰어요" aria-label="총이 보여요"><img src="${ART.gunMark}" alt=""></i>` : '';
  if (!canMarkSuspect(pub.phase)) return gun;
  const count = pub.suspectCounts?.[seat] ?? 0;
  const label = suspectMarkLabel(count);
  return `${gun}<span class="suspect-marks" data-suspect-count="${count}">${label ? esc(label) : '&nbsp;'}</span>`;
}

function chipState(seat: SeatPublic, inGame: boolean): string {
  if (!seat.joined) return '빈 자리';
  if (!inGame) return seat.ready ? '준비완료' : '대기';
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
        ${suspectMarksHtml(pub, index)}
        ${gone || !seat.joined ? `<img src="${seatIcon(seat, index)}" alt="">` : faceHtml(pub, seat, index)}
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

export function agreeCastHtml(pub: PublicState): string {
  if (!canAgreeNext(pub.phase)) return '';
  const tally = nextAgreeTally(pub);
  return `<p class="vote-cast" data-agree-cast>다음 단계 동의 ${tally.agree}/${tally.alive} · ${tally.need}명이면 넘어갑니다</p>`;
}

export function voteCastHtml(pub: PublicState): string {
  if (pub.phase !== 'vote') return '';
  return `<p class="vote-cast">${pub.voteCast ?? 0}/${pub.alive} 투표 완료</p>`;
}

export function nightCastHtml(pub: PublicState): string {
  if (pub.phase !== 'night') return '';
  return `<p class="vote-cast" data-night-cast>${pub.nightCast ?? 0}/${pub.alive} 완료</p>`;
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

export function survivorHtml(pub: PublicState, withRelease = false, solo = false): string {
  const seated = pub.seats.filter((seat) => seat.joined);
  const readyN = seated.filter((seat) => seat.ready).length;
  const rows = pub.seats
    .map((seat, index) => ({ seat, index }))
    .filter((item) => item.seat.joined)
    .map(({ seat, index }) => {
      const gone = pub.phase !== 'lobby' && !seat.alive;
      const release = withRelease && pub.phase === 'lobby';
      const lobbyReady = pub.phase === 'lobby' ? `<em class="${seat.ready ? 'is-ready' : ''}">${seat.ready ? '준비완료' : '대기'}</em>` : '';
      const status = solo ? '' : release ? lobbyReady : `<em>${pub.phase === 'lobby' ? (seat.ready ? '준비완료' : '대기') : gone ? (seat.deadRole ? `떠남 · ${esc(roleName(seat.deadRole))}` : '떠남') : '남음'}</em>`;
      const name = release
        ? `<span class="name-row"><input id="name-${index}" data-name-seat="${index}" maxlength="${NAME_MAX}" value="${esc(seat.name)}" aria-label="${index + 1}번 이름" autocomplete="off"><button type="button" class="tiny" data-name-commit="${index}">${solo?'이름 저장':'정하기'}</button></span>`
        : `<span>${esc(seat.name)}</span>`;
      const button = release && !solo
        ? `<button type="button" class="tiny" data-release="${index}" aria-label="${esc(seat.name)} 빼기">빼기</button>`
        : '';
      return `<li class="${gone ? 'is-gone' : ''}"><img src="${seatIcon(seat, index)}" alt="">${name}${suspectMarksHtml(pub, index)}${button}${status}</li>`;
    })
    .join('');
  const heading = solo ? '함께할 사람 이름 바꾸기' :
    pub.phase === 'lobby'
      ? `이 밤의 사람들 <b>${pub.alive}</b><small class="ready-count">${readyN}/${seated.length} 준비</small>`
      : `이 밤의 사람들 <b>${pub.alive}</b>`;
  return `<div class="survivors"><h3>${heading}</h3><ul>${rows}</ul></div>`;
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
    ${pub.outcome && pub.phase !== 'lobby' && pub.outcome !== pub.subcaption ? `<p class="outcome">${esc(pub.outcome)}</p>` : ''}
    ${clockHtml(pub, now)}
    ${nightCastHtml(pub)}
    ${voteCastHtml(pub)}
    ${agreeCastHtml(pub)}
    ${pub.phase === 'roulette' ? rouletteSceneHtml(pub) : ''}
    ${sightWall(pub)}
    ${hostSlipHtml(pub)}
    ${(pub.slipScores ?? []).map((row) => `<p class="quiet">${esc(pub.seats[row.seat]?.name ?? '')} 쪽지 점수 ${row.score}</p>`).join('')}
    ${guessBoardHtml(pub)}
    ${replayHtml(pub)}
    ${roles}
    ${directives}
  </div>`;
}

export function guessBoardHtml(pub: PublicState, highlightSeat = -1): string {
  if (pub.phase !== 'ended' || !pub.guessScores) return '';
  const kings = new Set(pub.detectiveKings ?? []);
  const kingNames = [...kings]
    .map((seat) => pub.seats[seat]?.name ?? '')
    .filter(Boolean)
    .map((name) => esc(name));
  const banner =
    kingNames.length > 0
      ? `<p class="king-banner" data-detective-king><small>MVP</small> ${esc(DETECTIVE_KING)} · ${kingNames.join(', ')}</p>`
      : `<p class="quiet">이번 판에는 ${esc(DETECTIVE_KING)}이 없습니다. 밤에 마피아를 맞힌 시민이 없어요.</p>`;
  const rows = pub.guessScores
    .map((row) => {
      const name = pub.seats[row.seat]?.name ?? `${row.seat + 1}번`;
      const marks = row.rounds
        .map((round) => `<span class="guess-mark ${round.correct ? 'is-ok' : 'is-bad'}">${nightNumber(round.day)}밤 ${round.correct ? '✓' : '✗'}</span>`)
        .join('');
      const king = kings.has(row.seat) ? `<em class="king-tag">${esc(DETECTIVE_KING)}</em>` : '';
      return `<li class="${highlightSeat === row.seat ? 'is-me' : ''} ${kings.has(row.seat) ? 'is-king' : ''}" data-guess-seat="${row.seat}">
        <span>${esc(name)}${king}</span>
        <span class="guess-rounds">${marks || '기록 없음'}</span>
        <strong data-guess-total="${row.total}">${row.total}</strong>
      </li>`;
    })
    .join('');
  return `<div class="guess-board" data-guess-board>
    <h3>시민 추리</h3>
    ${banner}
    <ul>${rows || '<li>시민 기록이 없습니다.</li>'}</ul>
  </div>`;
}

export function boardPocket(pub: PublicState, now: number, note = ''): string {
  return `<section class="pocket">
    <p class="phase">${esc(phaseLabel(pub))}</p>
    <h2>${esc(pub.caption)}</h2>
    ${pub.subcaption ? `<p class="sub">${esc(pub.subcaption)}</p>` : ''}
    ${pub.outcome ? `<p class="outcome">${esc(pub.outcome)}</p>` : ''}
    ${clockHtml(pub, now)}
    ${nightCastHtml(pub)}
    ${voteCastHtml(pub)}
    ${note}
    ${survivorHtml(pub)}
    ${voteHtml(pub)}
    ${pub.phase === 'ended' ? `<p class="outcome">${esc(pub.winReason)}</p>` : ''}
    ${guessBoardHtml(pub)}
    ${replayHtml(pub)}
  </section>`;
}

/** 숫자 칸 하나: 폰에서 자판을 띄우지 않고 고치도록 −·+ 단추를 붙였다. 가운데 숫자를 눌러 직접 적어도 된다. */
function stepper(key: string, label: string, value: number, min: number, max: number, step = 1): string {
  return `<span class="stepper">
    <button type="button" data-act="cfg-step" data-k="${key}" data-d="${-step}" aria-label="${label} 줄이기" ${value <= min ? 'disabled' : ''}>−</button>
    <input id="cfg-${key}" data-cfg="${key}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${value}" aria-label="${label}">
    <button type="button" data-act="cfg-step" data-k="${key}" data-d="${step}" aria-label="${label} 늘리기" ${value >= max ? 'disabled' : ''}>+</button>
  </span>`;
}

/** 이 구성이 어느 쪽에 유리한지 한 줄로. 재 보지 않은 구성은 아무 말도 하지 않는다. */
function balanceHtml(n: number, config: RoomConfig): string {
  const side = balanceOf(n, config);
  if (!side) return '';
  const step = balanceStep(n, config);
  const line = side === 'even' ? '어느 쪽이 이겨도 이상하지 않은 구성이에요.'
    : side === 'town' ? `시민 쪽이 조금 유리한 구성이에요.${step > 0 ? ' 마피아를 한 명 늘리면 더 팽팽해져요.' : ''}`
    : `마피아 쪽이 조금 유리해요.${step < 0 ? ' 마피아를 한 명 줄이면 더 팽팽해져요.' : (config.avenger ?? 0) > 0 ? '' : ' 복수의 화신을 넣으면 더 팽팽해져요.'}`;
  return `<p class="cast-balance is-${side}">${line}</p>`;
}

/** 같이 하기 설정: 자주 고치는 직업은 그림과 함께 위에, 나머지는 '더 고치기'에 접어 둔다. */
function togetherSettings(pub: PublicState): string {
  const { config } = pub;
  const n = pub.joined;
  const citizens = citizenCount(n, config);
  const count = (key: 'mafia' | 'police' | 'doctor', name: string) =>
    `<div class="cast-row is-${key}"><img src="${ART.roles[key]}" alt=""><b>${name}</b>${stepper(key, name, config[key], 0, SEAT_COUNT)}</div>`;
  const special = (key: 'avenger' | 'detective' | 'lawyer' | 'lovers', name: string, line: string, on: boolean) =>
    `<button type="button" class="cast-row is-switch ${on ? 'is-on' : ''}" data-act="cfg-${key}" aria-pressed="${on}"><img src="${ART.roles[key === 'lovers' ? 'lover' : key]}" alt=""><span><b>${name}</b><small>${line}</small></span><em>${on ? '있음' : '없음'}</em></button>`;
  const toggle = (act: string, name: string, line: string, on: boolean) =>
    `<button type="button" class="cast-row is-switch is-plain ${on ? 'is-on' : ''}" data-act="${act}" aria-pressed="${on}"><span><b>${name}</b><small>${line}</small></span><em>${on ? '켜짐' : '꺼짐'}</em></button>`;
  const house = houseMode(config);
  const mode = (id: 'classic' | 'manor', name: string, line: string, pic: string) =>
    `<button type="button" class="house-mode ${house === id ? 'is-on' : ''}" data-act="cfg-mode" data-v="${id}" aria-pressed="${house === id}"><img src="${pic}" alt=""><span><b>${name}</b><small>${line}</small></span></button>`;
  return `<form class="settings is-cast" data-settings>
    <h3>규칙 고르기</h3>
    <div class="house-modes">
      ${mode('classic', '정통 마피아', '이야기하고, 지목하고, 최후의 변론을 듣고, 살릴지 내보낼지 정해요', art('trial-hall.webp'))}
      ${mode('manor', '저택의 밤', '정통에 두목의 지령, 러시안 룰렛, 정전, 뒷조사까지 더해요', art('roulette-room.webp'))}
    </div>
    ${house === 'custom' ? '<p class="cast-balance">직접 고른 규칙이에요. 아래 ‘더 고치기’에서 바꿀 수 있어요.</p>' : ''}
    <div class="cast-head"><h3>직업 정하기</h3><button type="button" data-act="recommend" ${config.rolesCustom ? '' : 'disabled'}>${config.rolesCustom ? '추천으로 되돌리기' : '추천 구성이에요'}</button></div>
    ${count('mafia', '마피아')}${count('police', '경찰')}${count('doctor', '의사')}
    <div class="cast-row is-citizen"><img src="${ART.roles.citizen}" alt=""><b>시민</b><span class="cast-count citizen-count">${Math.max(0, citizens)}명</span></div>
    ${balanceHtml(n, config) || (pub.warning ? `<p class="warning">${esc(pub.warning)}</p>` : '')}
    <h3>특별한 직업</h3>
    <div class="cast-grid">
      ${special('avenger', '복수의 화신', '떠날 때 한 명을 데려가요', (config.avenger ?? 0) > 0)}
      ${special('detective', '탐정', '둘이 같은 편인지 알아내요', (config.detective ?? 0) > 0)}
      ${special('lawyer', '변호사', '쫓겨날 사람을 한 번 살려요', (config.lawyer ?? 0) > 0)}
      ${special('lovers', '연인', '한 명이 떠나면 함께 떠나요', config.lovers === true)}
    </div>
    <h3>이야기 더하기</h3>
    <button type="button" class="cast-row is-switch is-scene ${config.sight ? 'is-on' : ''}" data-act="cfg-sight" aria-pressed="${config.sight === true}"><img src="${art('sights/study.webp')}" alt=""><span><b>사건 현장</b><small>같은 장면을 본 사람끼리 말을 맞춰 겹치는 얼굴을 찾아요</small></span><em>${config.sight ? '켜짐' : '꺼짐'}</em></button>
    <details class="cast-more" data-keep-open><summary>더 고치기 · 시간, 세부 규칙</summary>
      <div class="cast-row is-plain"><b>낮 토론</b>${stepper('day', '낮 토론 시간(초)', config.daySeconds, 30, 600, 30)}</div>
      <div class="cast-row is-plain"><b>밤</b>${stepper('night', '밤 시간(초)', config.nightStepSeconds, 8, 180, 5)}</div>
      <div class="cast-row is-plain"><b>투표</b>${stepper('vote', '투표 시간(초)', config.voteSeconds, 15, 180, 5)}</div>
      ${toggle('cfg-trial', '최후의 변론', '지목된 사람이 말하고, 모두가 살릴지 내보낼지 정해요', config.trial === true)}
      ${toggle('cfg-orders', '두목의 지령과 룰렛', '마피아가 지령을 두 번 어기면 러시안 룰렛이 돌아요', ordersOn(config))}
      ${toggle('cfg-events', '저택 사건', '낮에 정전·폭풍·만찬이 일어나요', eventsOn(config))}
      ${toggle('cfg-dig', '마피아 뒷조사', '마피아가 한 판에 한 번 진짜 직업을 캐내요', digOn(config))}
      ${toggle('cfg-slips', '추리 쪽지', '각자 받은 단서 쪽지로 추리해요', config.slips === true)}
      <div class="cfg-row" role="group" aria-label="마피아 AI 난이도"><span>마피아 AI</span>
        ${(['easy', 'normal', 'hard'] as const).map((d) => `<button type="button" data-act="cfg-diff" data-v="${d}" aria-pressed="${(config.difficulty ?? 'normal') === d}" class="${(config.difficulty ?? 'normal') === d ? 'is-on' : ''}">${d === 'easy' ? '쉬움' : d === 'hard' ? '어려움' : '보통'}</button>`).join('')}
      </div>
    </details>
  </form>`;
}

export function settingsHtml(pub: PublicState,solo=false): string {
  const n = pub.joined;
  if(!solo)return pub.config.caseFile?filePicker(pub):filePicker(pub)+togetherSettings(pub);
  const citizens = citizenCount(n, pub.config);
  const { config } = pub;
  return `<form class="settings" data-settings>
    <h3>난이도</h3>${levelPicker(config.soloLevel??'normal',true)}<h3>직업 수와 시간</h3>
    <label>마피아 <input id="cfg-mafia" data-cfg="mafia" type="number" min="0" max="${SEAT_COUNT}" value="${config.mafia}"></label>
    <label>경찰 <input id="cfg-police" data-cfg="police" type="number" min="0" max="${SEAT_COUNT}" value="${config.police}"></label>
    <label>의사 <input id="cfg-doctor" data-cfg="doctor" type="number" min="0" max="${SEAT_COUNT}" value="${config.doctor}"></label>
    <p class="citizen-count">시민 ${citizens}명 · 앉은 사람 ${n}명</p>
    <label>낮 토론(초) <input id="cfg-day" data-cfg="day" type="number" min="30" max="600" value="${config.daySeconds}"></label>
    <label>밤(초) <input id="cfg-night" data-cfg="night" type="number" min="8" max="180" value="${config.nightStepSeconds}"></label>
    <label>투표(초) <input id="cfg-vote" data-cfg="vote" type="number" min="15" max="180" value="${config.voteSeconds}"></label>
    <div class="cfg-row" role="group" aria-label="특별 직업">
      <button type="button" data-act="cfg-lawyer" aria-pressed="${(config.lawyer ?? 0) > 0}" class="${(config.lawyer ?? 0) > 0 ? 'is-on' : ''}">변호사 ${(config.lawyer ?? 0) > 0 ? '있음' : '없음'}</button>
      <button type="button" data-act="cfg-detective" aria-pressed="${(config.detective ?? 0) > 0}" class="${(config.detective ?? 0) > 0 ? 'is-on' : ''}">탐정 ${(config.detective ?? 0) > 0 ? '있음' : '없음'}</button>
      <button type="button" data-act="cfg-avenger" aria-pressed="${(config.avenger ?? 0) > 0}" class="${(config.avenger ?? 0) > 0 ? 'is-on' : ''}">복수의 화신 ${(config.avenger ?? 0) > 0 ? '있음' : '없음'}</button>
      <button type="button" data-act="cfg-lovers" aria-pressed="${config.lovers === true}" class="${config.lovers ? 'is-on' : ''}">연인 ${config.lovers ? '있음' : '없음'}</button>
    </div>
    <p class="quiet">대부는 마피아가 3명 이상이면 저절로 한 명 생깁니다(경찰 조사에 시민으로 나옴).</p>
    <div class="cfg-row" role="group" aria-label="추리 쪽지">
      <button type="button" data-act="cfg-slips" aria-pressed="${config.slips === true}" class="${config.slips ? 'is-on' : ''}">추리 쪽지 모드 ${config.slips ? '켜짐' : '꺼짐'}</button>
    </div>
    <button type="button" data-act="recommend">인원에 맞게 직업 수 정하기</button>
    ${pub.warning ? `<p class="warning">${esc(pub.warning)}</p>` : ''}
  </form>`;
}

export function stageFrame(inner: string, pub: PublicState, now: number, dark: boolean): string {
  const gloom = tensionOf(pub, now);
  const key = sceneKey(pub);
  const daylight = pub.phase === 'day' || pub.phase === 'vote';
  const last = pub.lastStand && daylight;
  return `<div class="stage scene-${key} ${dark ? 'is-dark' : ''} ${pub.roulette?.step === 'shot' ? 'is-shot' : ''} ${last ? 'is-laststand' : ''}" data-scene="${key}" data-event="${daylight ? pub.event?.kind ?? '' : ''}" data-blackout="${pub.phase === 'day' ? pub.blackout?.state ?? '' : ''}" style="--gloom:${gloom.toFixed(3)}">
    ${backdropHtml(key)}
    <canvas class="rain" data-rain aria-hidden="true"></canvas>
    <div class="flash" data-flash></div>
    <div class="scan"></div>
    <div class="vignette"></div>
    <div class="scene-grid">${inner}</div>
    ${daylight ? eventBadgeHtml(pub) : ''}
    ${revengeStageHtml(pub, now)}
    ${pub.phase === 'day' && pub.blackout ? '<div class="blackout-veil" aria-hidden="true"></div>' : ''}
    ${botChatHtml(pub)}
    ${rosterHtml(pub)}
  </div>`;
}

const REPLAY_ICON: Record<string, string> = { death: '🔫', saved: '💉', exile: '⚖️', defense: '🛡️', grief: '💔', lie: '🎭', obj: '❗', fluster: '😰', breakdown: '🫥', avenger: '🔥', revenge: '🗡️', runoff: '🔁', spared: '🕯️', ghost: '👻' };

export const EVENT_ICON: Record<string, string> = { calm: '🕯️', blackout: '🔌', storm: '⛈️', feast: '🍷' };

/** 오늘의 저택 이벤트와 마지막 밤 카운트다운 표시. */
export function eventBadgeHtml(pub: PublicState): string {
  const rows: string[] = [];
  if (pub.event && pub.event.kind !== 'calm') rows.push(`<p class="event-badge is-${pub.event.kind}"><i aria-hidden="true">${EVENT_ICON[pub.event.kind]}</i><b>${esc(pub.event.name)}</b><span>${esc(pub.event.text)}</span></p>`);
  if (pub.lastStand) rows.push('<p class="event-badge is-laststand"><i aria-hidden="true">💓</i><b>마지막 밤 카운트다운</b><span>시민이 한 명만 더 줄면 마피아가 이길 수 있습니다. 투표 시간 절반!</span></p>');
  return rows.length ? `<div class="event-badges" data-event-badges>${rows.join('')}</div>` : '';
}

/** 복수의 화신이 고르는 3초(교실 화면). */
export function revengeStageHtml(pub: PublicState, now: number): string {
  const r = pub.revenge;
  if (!r || r.endsAt <= 0) return '';
  const left = Math.max(0, Math.ceil((r.endsAt - now) / 1000));
  return `<div class="revenge-stage" data-revenge role="alert">
    <p class="rv-title">🔥 복수의 화신</p>
    <p class="rv-name">${esc(pub.seats[r.seat]?.name ?? '')} 님이 쓰러지며 길동무를 고릅니다…</p>
    <p class="rv-clock"><b data-clock-revenge>${left}</b></p>
  </div>`;
}

/** 결과 화면 되감기: 날짜별 결정적 장면. 진짜 직업과 거짓말의 진실을 함께 보여 준다. */
export function replayHtml(pub: PublicState): string {
  const rows = pub.replay ?? [];
  if (pub.phase !== 'ended' || !rows.length) return '';
  const days = [...new Set(rows.map((row) => row.day))].sort((a, b) => a - b);
  return `<section class="replay" data-replay aria-label="되감기">
    <h3>⏪ 되감기 · 이 판의 결정적 순간</h3>
    ${days
      .map(
        (day) => `<div class="replay-day"><b>${day}일째</b><ol>${rows
          .filter((row) => row.day === day)
          .map(
            (row) => `<li class="rp-${esc(row.kind)}"><i aria-hidden="true">${withGun(REPLAY_ICON[row.kind] ?? '·')}</i><span>${esc(row.text)}${row.role ? ` <em class="rp-role">${esc(row.role)}</em>` : ''}${row.note ? `<small>${row.kind === 'lie' ? '진실: ' : ''}${esc(row.note)}</small>` : ''}</span></li>`,
          )
          .join('')}</ol></div>`,
      )
      .join('')}
  </section>`;
}

/** 이번 날의 AI 대화. 아침·낮·투표·결과에서 최근 줄만 보인다. */
export function botChatLines(pub: PublicState, max = 5): { seat: number; name: string; text: string }[] {
  const talking = pub.phase !== 'lobby';
  if (!talking) return [];
  const lines = (pub.botTalk ?? []).filter((line) =>
    pub.phase === 'ended' ? line.key.startsWith('ended:') : !line.key.startsWith('ended:') && line.key.endsWith(`:${pub.day}`),
  );
  return lines.slice(-max).map((line) => ({ seat: line.seat, name: pub.seats[line.seat]?.name ?? `${line.seat + 1}번`, text: line.text }));
}

export function botChatHtml(pub: PublicState, max = 5): string {
  const lines = botChatLines(pub, max);
  if (!lines.length) return '';
  return `<section class="bot-chat" data-bot-chat aria-label="AI 대화">
    ${lines.map((line) => `<p><img src="${seatIcon(pub.seats[line.seat], line.seat)}" alt=""><b>${esc(line.name)}</b><span>${esc(line.text)}</span></p>`).join('')}
  </section>`;
}

/**
 * 러시안 룰렛 장면. 살아 있는 마피아 수만큼 얼굴을 가린 초상화가 탁자에 앉고, 가운데에서 총이 돈다.
 * 총이 멈추면(shot) 한 초상화를 겨누고, 그 사람의 진짜 얼굴과 이름이 드러난다.
 */
export function rouletteSceneHtml(pub: PublicState): string {
  const roulette = pub.roulette;
  if (!roulette) return '';
  const n = Math.max(1, Math.min(8, roulette.count ?? 1));
  const fired = roulette.step !== 'spin';
  const hit = fired && roulette.victim != null ? roulette.victim % n : -1;
  const angleOf = (i: number) => -90 + (360 * i) / n;
  const shades = Array.from({ length: n }, (_, i) => {
    const rad = (angleOf(i) * Math.PI) / 180;
    const x = 50 + 39 * Math.cos(rad);
    const y = 50 + 36 * Math.sin(rad);
    const seat = i === hit && roulette.victim != null ? pub.seats[roulette.victim] : undefined;
    const face = seat ? seatIcon(seat, roulette.victim!) : ART.roles.mafia;
    return `<i class="shade ${i === hit ? 'is-hit' : ''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%"><span><img src="${face}" alt=""></span>${seat ? `<b>${esc(seat.name)}</b>` : ''}</i>`;
  }).join('');
  const aim = hit >= 0 ? angleOf(hit) + 90 : 0;
  return `<div class="roulette-scene is-${roulette.step}" data-roulette-scene data-count="${n}">
    <img class="rt-table" src="${ART.tableTop}" alt="">
    ${shades}
    <img class="rt-gun" src="${ART.revolver}" alt="" style="--aim:${aim.toFixed(0)}deg">
    <i class="rt-flash"></i>
  </div>`;
}
