import type { PrivateState, PublicState } from '../game/types';
import { FALSE_WORDS, TRUE_WORDS, canTell, overlap, placeOf, places, saidBy, saidIn, subject, type Sight } from '../game/sight';
import { art } from '../assets';
import { seatIcon } from './icons';
import { esc } from './text';
import './sight.css';

/** 사건 현장 창을 열 수 있는 때. 밤·투표·정전·복수 중에는 덮어 둔다. */
export const sightOpen = (p: PublicState): boolean => !!p.sight && ['day', 'ended'].includes(p.phase) && !p.blackout && !p.revenge;

const name = (p: PublicState, i: number) => esc(p.seats[i]?.name ?? '');
const picture = (place: number) => art(`sights/${places[place]?.id ?? 'study'}.webp`);
const portrait = (p: PublicState, i: number) => `<img alt="" src="${seatIcon(p.seats[i], i)}">`;

/** 얼굴 하나. 떠난 사람은 흐리게, 마피아가 아니라고 밝혀졌으면 그렇게 적는다. */
function face(p: PublicState, i: number, note = '', hot = false): string {
  const gone = !p.seats[i]?.alive && p.phase !== 'ended';
  const label = note || (gone ? (p.seats[i]?.deadRole === 'mafia' ? '마피아였음' : '떠남') : '');
  return `<span class="si-face ${hot ? 'is-hot' : ''} ${gone ? 'is-gone' : ''}">${portrait(p, i)}<b>${name(p, i)}</b>${label ? `<small>${label}</small>` : ''}</span>`;
}
const faces = (p: PublicState, list: number[], hot: number[] = []) => `<div class="si-faces">${list.map((i) => face(p, i, '', hot.includes(i))).join('')}</div>`;

/** 한 장면에 모인 말. 겹치는 얼굴을 먼저 크게, 누가 누구를 댔는지는 아래 작게. */
function board(p: PublicState, c: Sight, scene: number, mine: boolean): string {
  const spot = placeOf(c, scene);
  const { lines, shared, tally } = overlap(c, scene);
  const left = Math.max(0, c.scenes[scene].n - lines.length);
  const end = p.phase === 'ended' ? c.reveal : undefined;
  let body: string;
  if (end) {
    const who = end.who[scene];
    const liars = lines.filter((l) => end.liars?.includes(l.seat)).map((l) => p.seats[l.seat]?.name ?? '');
    body = `<div class="si-key">${face(p, who, '그림자의 주인', true)}<p>${esc(spot.end)}은 <b>${name(p, who)}</b> 님이었어요.${liars.length ? ` ${esc(subject(liars))} 둘러댔어요.` : lines.length ? ' 모두 본 대로 말했어요.' : ''}</p></div>`;
  } else if (!lines.length) body = `<p class="si-quiet">아직 아무도 말하지 않았어요.</p>`;
  else if (lines.length === 1) body = `<p>한 명이 더 말하면 겹치는 얼굴을 찾을 수 있어요.</p>`;
  else if (shared.length) body = `<p><b>${lines.length}명 말이 겹쳐요</b></p>${faces(p, shared, shared)}`;
  else {
    const top = tally.filter((t) => t.by > 1);
    body = `<p><b>말이 서로 안 맞아요.</b> 누군가 둘러댄 걸까요?</p>${top.length ? `<div class="si-faces">${top.slice(0, 3).map((t) => face(p, t.seat, `${t.by}명이 말함`)).join('')}</div>` : ''}`;
  }
  const rows = lines.map((l) => `<li>${portrait(p, l.seat)}<span><b>${name(p, l.seat)}</b> ${l.faces.map((i) => `<i class="${shared.includes(i) ? 'is-hot' : ''}">${name(p, i)}</i>`).join(' ')}</span></li>`).join('');
  return `<article class="si-board ${mine ? 'is-mine' : ''}" data-scene="${scene}">
    <header><img alt="" src="${picture(c.scenes[scene].place)}"><span><b>${spot.name}</b><small>${end ? '사건의 진실' : left ? `아직 말 안 한 사람 ${left}명` : '본 사람이 모두 말했어요'}</small></span></header>
    ${body}${rows ? `<ul>${rows}</ul>` : ''}</article>`;
}

function mySight(p: PublicState, me: PrivateState, c: Sight): string {
  const card = me.sight;
  if (!card || card.token !== c.token) return '';
  const spot = placeOf(c, card.scene);
  const others = c.scenes[card.scene].n - 1;
  const told = saidBy(c, me.seat);
  const cover = `<figure class="si-cover"><img alt="${spot.name}에 서 있는 수상한 그림자" src="${picture(c.scenes[card.scene].place)}"><figcaption>어젯밤, ${spot.name}</figcaption></figure>`;
  if (told) return `${cover}<p class="si-told">✓ 원탁에 말했어요.${others > saidIn(c, card.scene).length - 1 ? ' 같은 장면을 본 사람을 더 찾아봐요.' : ''}</p>`;
  const crowd = others > 0 ? `나 말고 <b>${others}명</b>이 같은 장면을 봤어요.` : '나만 이 장면을 봤어요.';
  const speak = canTell(p, me.seat);
  const act = (choice: number, label: string, main = false) =>
    speak ? `<button type="button" class="${main ? 'si-main' : ''}" data-act="si-tell" data-choice="${choice}">${label}</button>` : '';
  if (card.who === me.seat) {
    // 마피아가 자기 그림자를 본 경우: 둘러댈 말 하나만 준다.
    return `${cover}<p>들킬 뻔했어요. <b>이 그림자는 바로 나예요!</b> ${crowd}</p>
      <p class="si-tip">이렇게 둘러댈까요?</p>${faces(p, card.fake ?? [])}${act(FALSE_WORDS, '이 셋 중 한 명 같았다고 말하기', true)}`;
  }
  if (card.who != null) {
    return `${cover}<p>누가 <b>${spot.act}</b>. 나는 알아요, <b>${name(p, card.who)}</b> 님이에요. 같은 편이죠. ${crowd}</p>
      <div class="si-pick"><section>${faces(p, card.fake ?? [])}${act(FALSE_WORDS, '둘러대기', true)}</section>
      <section>${faces(p, card.faces ?? [], [card.who])}${act(TRUE_WORDS, '본 대로 말하기')}</section></div>`;
  }
  return `${cover}<p>누가 <b>${spot.act}</b>. 어두웠지만 <b>이 셋 중 한 명</b> 같았어요.</p>
    ${faces(p, card.faces ?? [])}
    ${act(TRUE_WORDS, '본 대로 말하기', true)}
    <p class="si-tip">${crowd} 서로 맞춰 보면 <b>겹치는 얼굴</b>이 남아요.</p>`;
}

/** 한 장짜리 창: 위에는 내가 본 장면, 아래에는 지금까지 모인 말. */
export function sightSheet(p: PublicState, me: PrivateState, msg: string): string {
  const c = p.sight;
  if (!c || !sightOpen(p)) return '';
  const end = p.phase === 'ended';
  const mine = me.sight?.token === c.token ? me.sight.scene : -1;
  // 내가 본 곳을 맨 위에, 그다음은 말이 나온 곳. 아무도 말하지 않은 남의 장면은 한 줄로만 알린다.
  const order = c.scenes.map((_, i) => i).sort((a, b) => Number(b === mine) - Number(a === mine));
  const shown = order.filter((i) => end || saidIn(c, i).length);
  const quiet = order.length - shown.length;
  return `<div class="si-veil"><section class="si-sheet" role="dialog" aria-modal="true" aria-label="사건 현장">
    <header><h2>${end ? '사건의 진실' : '사건 현장'}</h2>${end ? '' : '<small><i data-clock></i>초</small>'}<button type="button" data-act="si-close">${end ? '결과로' : '원탁으로'}</button></header>
    <div class="si-body">${msg ? `<p class="si-msg" role="status">${esc(msg)}</p>` : ''}
      ${end ? '' : `<div class="si-mine">${mySight(p, me, c)}</div>`}
      ${shown.length ? `<div class="si-boards"><h3>${end ? '누가 거기 있었을까' : '지금까지 모인 말'}</h3>${shown.map((i) => board(p, c, i, i === mine)).join('')}</div>` : ''}
      ${quiet && !end ? `<p class="si-quiet">아직 아무도 말하지 않은 곳이 ${quiet}곳 있어요.</p>` : ''}
    </div></section></div>`;
}

/** 내 도구 줄에 놓는 단추 글자. */
export function sightLabel(p: PublicState, me: PrivateState): string {
  if (p.phase === 'ended') return '사건의 진실';
  return p.sight && me.sight && !saidBy(p.sight, me.seat) && canTell(p, me.seat) ? '내가 본 장면' : '사건 현장';
}

/** TV·방장 화면: 장면마다 한 칸. 겹친 얼굴만 크게 보여 준다. */
export function sightWall(p: PublicState): string {
  const c = p.sight;
  if (!c || !['day', 'ended'].includes(p.phase)) return '';
  const end = p.phase === 'ended' ? c.reveal : undefined;
  return `<div class="si-wall">${c.scenes.map((row, i) => {
    const { lines, shared } = overlap(c, i);
    const show = end ? [end.who[i]] : shared;
    return `<section><img alt="" src="${picture(row.place)}"><div><b>${placeOf(c, i).name}</b><small>${end ? '그림자의 주인' : lines.length ? `${lines.length}/${row.n}명이 말함${lines.length > 1 && !shared.length ? ' · 말이 안 맞아요' : ''}` : `${row.n}명이 봤어요`}</small></div>${show.length ? faces(p, show, show) : ''}</section>`;
  }).join('')}</div>`;
}
