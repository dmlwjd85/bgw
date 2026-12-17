/**
 * 사건 파일 01 · 자정의 다이아몬드의 화면.
 * 폰에서는 수첩 한 권(지금·수첩·증거·인물·작전)으로, TV에서는 저택과 공개된 기록으로 보여 준다.
 * 그림은 저장소에 있는 도트 그림만 쓴다. 그림이 없는 방과 물건은 글과 기호로만 보여 준다.
 */
import type { Diamond, FileHand, HandItem, Line, Shown } from '../game/diamond';
import { guestOf, TRAIT_NOT, TRAIT_SEEN, traitsOfGuest } from '../game/diamond/cast';
import * as K from '../game/diamond/codec';
import { MOTIVES, OPENING, RELATION_KINDS, ROLE_NAMES, SABOTAGE, STAGES, TURN_TITLES } from '../game/diamond/content';
import { josa, w } from '../game/diamond/ko';
import { neighbors, ROOM_ICONS, ROOMS, SLOTS } from '../game/diamond/mansion';
import { type Cell, type Entry, live, RED } from '../game/diamond/notebook';
import { active, CERT, HOLD, publicTable } from '../game/diamond/play';
import type { PrivateState, PublicState } from '../game/types';
import { iconImage } from './icons';
import { esc } from './text';
import './diamond.css';

const TAB_NOW = 0, TAB_BOOK = 1, TAB_ITEMS = 2, TAB_PEOPLE = 3, TAB_TEAM = 4;
const T_WHERE = 1, T_WHO = 2, T_KNOW = 3, T_PRESS = 4, T_ABILITY = 5, T_MATCH = 6, T_FRAME = 7, T_LOCK = 8, T_LIE = 9, T_ASKWITH = 10,
  T_GUIDE = 11;
/** 저택 평면도. 기획안의 3-2-3 배치다. */
const FLOOR = [[0, 1, 2], [3, 4], [5, 6, 7]] as const;
/** 방 그림. clue-rooms.webp의 칸 번호. 없으면 -1, 연회장(-2)은 따로 있는 큰 그림을 쓴다. */
const ROOM_ART = [0, 5, 4, -2, 3, -1, 2, -1] as const;
const DOTS = ['⚪', '🟡', '🟢', '🔴'] as const;
const STATE_WORDS = ['아직 몰라요', '본인의 말뿐이에요', '증거로 확인됐어요', '말이 어긋나요'] as const;
const TRAIT_IDS = Object.keys(TRAIT_SEEN);

export interface FileUi {
  id: number;
  tab: number;
  /** 오프닝 장면. 3이면 끝났다. */
  intro: number;
  /** 마지막으로 본 턴과 단계. 바뀌면 '지금'으로 돌아온다. */
  mark: number;
  who: number;
  tool: number;
  item: number;
  cell: number;
  rel: number;
  trait: number;
  mine: boolean;
  log: boolean;
  frame: number;
  manual: boolean;
  msg: string;
  stamp: number;
  previous: number;
  /** '이걸로 질문'에서 공개가 끝나기를 기다리는 질문. */
  queue: { item: number; to: number } | null;
}

export function fileUi(): FileUi {
  return {
    id: -1, tab: TAB_NOW, intro: 3, mark: -9, who: -1, tool: 0, item: -1, cell: -1, rel: -1, trait: -1, mine: true, log: false,
    frame: 0, manual: false, msg: '', stamp: 0, previous: -1, queue: null,
  };
}

// ───────────────────────── 작은 도우미 ─────────────────────────

const btn = (act: string, v: number | string, body: string, cls = '', more = '') =>
  `<button type="button" class="${cls}" data-act="df-${act}" data-v="${v}" ${more}>${body}</button>`;
const run = (code: number, body: string, cls = '', more = '') => btn('do', code, body, cls, more);
const off = (body: string, cls = '') => `<button type="button" class="${cls}" disabled>${body}</button>`;
const hint = (text: string) => `<p class="df-hint">${text}</p>`;
const eyebrow = (text: string) => `<small class="df-eyebrow">${text}</small>`;

interface Who {
  seat: number;
  icon: number;
  title: string;
  emoji: string;
  /** "웨이터 에밀"처럼 직업과 이름을 붙인 부름말. */
  name: string;
  img: string;
  free: boolean;
}

function castOf(p: PublicState): Who[] {
  return p.file!.crew.map((g) => {
    const guest = guestOf(g.icon);
    return {
      seat: g.seat, icon: g.icon, title: guest.title, emoji: guest.emoji, name: guest.title + ' ' + (p.seats[g.seat]?.name || guest.name),
      img: iconImage(g.icon), free: active(p, g.seat),
    };
  });
}
const whoOf = (cast: Who[], seat: number) => cast.find((x) => x.seat === seat);
const nameIn = (cast: Who[]) => (seat: number) => whoOf(cast, seat)?.name ?? '누군가';
const face = (who: Who | undefined, cls = '') => (who ? `<img class="df-face ${cls}" src="${who.img}" alt="">` : '');

function still(i: number, cls = '') {
  return `<div class="df-still ${cls}" style="background-position:${i % 2 ? 99.5 : 0.5}% ${0.7 + Math.floor(i / 2) * 49.3}%" aria-hidden="true"></div>`;
}
function roomArt(room: number, cls = '') {
  const art = ROOM_ART[room];
  if (art === -1) return '';
  if (art === -2) return `<div class="df-art is-hall ${cls}" aria-hidden="true"></div>`;
  return `<div class="df-art ${cls}" style="background-position:${(art % 3) * 50}% ${Math.floor(art / 3) ? 82.1 : 17.9}%" aria-hidden="true"></div>`;
}

function personButton(act: string, v: number, who: Who, note = '', cls = '') {
  return btn(act, v, `${face(who)}<span>${esc(who.name)}${note ? `<small>${note}</small>` : ''}</span>`, 'df-person ' + cls);
}

function stampOf(p: PublicState) {
  return K.stamp(p.day, p.file!.stage);
}

/** 수첩 한 줄이 어디서 나왔는지. */
function sourceOf(e: Entry, c: Diamond, hand: FileHand | undefined, name: (seat: number) => string) {
  if (e.item === CERT) return '다시 확인한 기록';
  if (e.item != null) {
    const item = c.found.find((f) => f.id === e.item) ?? hand?.bag.find((it) => it.id === e.item);
    return item ? item.name : '증거';
  }
  return e.by != null ? `${name(e.by)} 님의 말` : '기록';
}

// ───────────────────────── 대기실 ─────────────────────────

export function filePicker(p: PublicState) {
  const on = p.config.caseFile === true;
  const n = p.joined;
  const size = n < 4 ? '4명부터 시작할 수 있어요.'
    : n <= 5 ? `지금 ${n}명 · 시민에게 어려운 판이에요. 6명 이상을 권해요.`
      : n >= 11 ? `지금 ${n}명 · 대도, 망잡이, 운반책 세 명이 숨어요.` : `지금 ${n}명 · 대도와 망잡이 두 명이 숨어요.`;
  return `<section class="df-picker"><b>게임 선택</b><div class="cfg-row">${[false, true]
    .map((x) => `<button type="button" data-act="cfg-file" data-v="${Number(x)}" aria-pressed="${on === x}" class="${on === x ? 'is-on' : ''}">${x ? '사건 파일' : '클래식'}</button>`)
    .join('')}</div>${
    on
      ? `${still(0)}<strong>01 · 자정의 다이아몬드</strong>
        <p>1927년 겨울, 로젠베르크 저택에서 다이아몬드 「월광의 눈물」이 사라졌어요. 저택을 조사하고 서로 물어서, 4턴 안에 숨은 일당을 모두 붙잡아요.</p>
        <small>${size}</small><small>4~15명 · 판마다 범인과 수법, 증거가 바뀌어요 · AI 참가 가능</small>`
      : '<small>사건 파일을 선택하면 다 함께 한 사건을 추리해요.</small>'
  }</section>`;
}

// ───────────────────────── 눌렀을 때 ─────────────────────────

/** 새 소식이 올 때마다 부른다. 단계가 바뀌면 '지금'으로 돌아오고, 기다리던 질문이 있으면 그 동작 번호를 돌려준다. */
export function fileSync(ui: FileUi, p: PublicState, hand?: FileHand): number {
  const c = p.file;
  if (!c) return -1;
  if (ui.id !== c.id) Object.assign(ui, fileUi(), { id: c.id, intro: p.day === 1 && c.stage === 0 && p.phase !== 'ended' ? 0 : 3 });
  const mark = p.phase === 'ended' ? -1 : p.day * 10 + c.stage;
  if (mark !== ui.mark) {
    ui.mark = mark;
    ui.tab = TAB_NOW;
    ui.tool = 0;
    ui.cell = -1;
    if (mark < 0) {
      ui.frame = 0;
      ui.manual = false;
    }
  }
  if (ui.queue) {
    const asking = c.stage === 1 || c.stage === 3;
    const index = c.found.findIndex((f) => f.id === ui.queue!.item);
    if (!asking) ui.queue = null;
    else if (index >= 0) {
      const to = ui.queue.to;
      ui.queue = null;
      if (hand && hand.asks > 0) return K.op(K.ASK_KNOW, to * 100 + index);
    }
  }
  return -1;
}

/** 단추를 눌렀을 때. 방장에게 보낼 동작 번호를 돌려주고, 화면만 바뀌는 단추면 -1을 돌려준다. */
export function fileClick(ui: FileUi, p: PublicState, act: string, v: number): number {
  const c = p.file;
  if (!c || !Number.isFinite(v)) return -1;
  ui.msg = '';
  switch (act) {
    case 'do': {
      if (ui.previous === v && Date.now() - ui.stamp < 350) return -1;
      ui.previous = v;
      ui.stamp = Date.now();
      const fam = K.familyOf(v);
      if (fam >= K.ASK_WHERE && fam !== K.MARK && fam !== K.NOMINATE && fam !== K.VOTE) ui.tool = 0;
      return v;
    }
    case 'tab':
      ui.tab = v;
      ui.tool = 0;
      return -1;
    case 'who':
      ui.who = ui.who === v ? -1 : v;
      if (ui.tool !== T_ABILITY) ui.tool = 0;
      return -1;
    case 'ask':
      ui.tab = TAB_NOW;
      ui.who = v;
      ui.tool = 0;
      return -1;
    case 'tool':
      ui.tool = ui.tool === v ? 0 : v;
      return -1;
    case 'item':
      ui.item = ui.item === v ? -1 : v;
      ui.tool = 0;
      return -1;
    case 'cell':
      ui.cell = ui.cell === v ? -1 : v;
      return -1;
    case 'rel':
      ui.rel = ui.rel === v ? -1 : v;
      return -1;
    case 'trait':
      ui.trait = ui.trait === v ? -1 : v;
      return -1;
    case 'mine':
      ui.mine = v === 1;
      return -1;
    case 'log':
      ui.log = !ui.log;
      return -1;
    case 'frame':
      ui.frame = v;
      ui.manual = true;
      return -1;
    case 'intro':
      ui.intro = v;
      return -1;
    case 'askwith': {
      const item = ui.item;
      const index = c.found.findIndex((f) => f.id === item);
      ui.tool = 0;
      ui.tab = TAB_NOW;
      ui.who = v;
      if (index >= 0) return K.op(K.ASK_KNOW, v * 100 + index);
      ui.queue = { item, to: v };
      return K.op(K.SHOW, item);
    }
    default:
      return -1;
  }
}

/** 결말 장면의 수. 폰과 TV가 같은 순서로 넘긴다. */
export function fileFrames(p: PublicState): number {
  return (p.file?.ending?.scenes.length ?? 0) + 2;
}

// ───────────────────────── 오프닝 ─────────────────────────

function intro(p: PublicState, hand: FileHand, ui: FileUi) {
  const c = p.file!;
  const card = hand.card;
  const thief = card.role >= 0;
  if (ui.intro <= 0)
    return `<div class="df-intro">${still(0)}${eyebrow(`사건 파일 01 · ${c.n}인`)}<h1>자정의 다이아몬드</h1>
      <p>${OPENING[0]}</p><p>${OPENING[1]}</p><p>${OPENING[2]}</p>${btn('intro', 1, '다음 ▶', 'df-primary')}</div>`;
  if (ui.intro === 1)
    return `<div class="df-intro">${still(1)}<h2>뎅— 뎅— 뎅—</h2><p>${OPENING[3].replace('뎅— 뎅— 뎅— ', '')}</p>
      <p class="df-alert"><b>${OPENING[4]}</b></p>
      <p>4턴 안에 숨은 일당 <b>${c.count}명</b>을 모두 붙잡으면 시민 팀이 이겨요. 한 명이라도 끝까지 남으면 대도 팀이 이겨요.</p>
      ${btn('intro', 2, '내 인물 카드 받기 ▶', 'df-primary')}</div>`;
  return `<div class="df-intro">${eyebrow('오늘 밤의 나')}
    <div class="df-bio ${thief ? 'df-danger' : ''}"><img class="df-face is-big" src="${iconImage(card.icon)}" alt="">
      <div><h2>${card.emoji} ${esc(card.name)}</h2><p><b>${card.roleName}</b>${card.ability !== 'citizen' ? ` · ${card.abilityIcon} ${card.abilityName}` : ''}</p></div></div>
    <p>${thief
      ? `나는 <b>${card.roleName}</b>${josa(card.roleName, '이에요/예요')}. 일행과 말을 맞추고 끝까지 붙잡히지 않으면 이겨요. 일행과 계획은 <b>작전</b>에서 볼 수 있어요.`
      : '나는 <b>시민</b>이에요. 저택을 조사하고 물어봐서 일당을 찾아요. 그런데 나에게도 숨기고 싶은 작은 비밀이 하나 있어요.'}</p>
    <article class="df-memory"><h3>🤫 ${thief ? '내 속마음' : '내 비밀'}</h3><p>${esc(card.secret)}</p></article>
    ${hint('인물 카드는 <b>인물</b>에서 언제든 다시 볼 수 있어요.')}
    ${btn('intro', 3, '저택 조사 시작 ▶', 'df-primary')}</div>`;
}

// ───────────────────────── 지금 ─────────────────────────

const SPOKEN = new Set(['ask', 'answer', 'confess', 'saw', 'match', 'plea']);

function bubble(line: Line, cast: Who[]) {
  const actor = line.actor != null ? whoOf(cast, line.actor) : undefined;
  const to = line.to != null ? whoOf(cast, line.to) : undefined;
  if (!actor) return `<li class="df-line is-${line.kind}"><span>${esc(line.text)}</span></li>`;
  // 직접 한 말에만 이름표를 붙인다. 나머지 줄은 문장이 이미 이름으로 시작한다.
  if (!SPOKEN.has(line.kind)) return `<li class="df-line is-act is-${line.kind}">${face(actor, 'is-tiny')}<span>${esc(line.text)}</span></li>`;
  const head = line.kind === 'ask' && to ? `${esc(actor.name)} → ${esc(to.name)}` : esc(actor.name);
  return `<li class="df-line is-talk is-${line.kind}">${face(actor)}<span><b>${head}</b>${esc(line.text)}</span></li>`;
}

function feed(c: Diamond, cast: Who[], day: number, count: number, kinds?: string[], titled = false) {
  // 턴 제목을 위에 따로 적은 곳에서는 같은 제목 줄을 한 번 더 적지 않는다.
  const rows = c.lines.filter((l) => l.day === day && (!kinds || kinds.includes(l.kind)) && !(titled && l.kind === 'turn' && l.text.startsWith(`${day}턴 ·`))).slice(-count);
  return rows.length ? `<ol class="df-feed">${rows.map((l) => bubble(l, cast)).join('')}</ol>` : '';
}

function pendingCard(hand: FileHand, cast: Who[]) {
  const ask = hand.pending;
  if (!ask) return '';
  const from = whoOf(cast, ask.from);
  return `<article class="df-alert df-pending"><h3>❓ 질문을 받았어요</h3>
    <div class="df-talk">${face(from)}<div><b>${esc(from?.name ?? '')}</b><p>${esc(ask.q)}</p></div></div>
    <div class="df-stack">${ask.choices.map((text, i) => run(K.op(K.ANSWER, i), esc(text), i === 0 ? 'df-primary' : '')).join('')}</div>
    ${hint('대답하지 않고 시간이 지나면 첫 번째 대답이 그대로 적혀요.')}</article>`;
}

function mapHtml(p: PublicState, cast: Who[], here: number, go: boolean) {
  const c = p.file!;
  const tile = (room: number) => {
    const inside = cast.filter((x) => x.free && (c.where['s' + x.seat] ?? 3) === room);
    const found = c.found.filter((f) => f.room === room).length;
    const body = `<b>${ROOM_ICONS[room]} ${ROOMS[room]}</b>${c.locked === room ? '<em>🔒 잠김</em>' : ''}
      <span class="df-heads">${inside.slice(0, 6).map((x) => face(x, 'is-tiny')).join('')}${inside.length > 6 ? `<i>+${inside.length - 6}</i>` : ''}</span>
      ${found ? `<small>증거 ${found}</small>` : ''}`;
    const cls = `df-room r${room} ${here === room ? 'is-here' : ''} ${ROOM_ART[room] === -1 ? 'is-plain' : ''}`;
    return go ? run(K.op(K.GO, room), body, cls, `aria-pressed="${here === room}"`) : `<div class="${cls}">${body}</div>`;
  };
  return `<div class="df-map">${FLOOR.map((row) => `<div class="df-floor n${row.length}">${row.map(tile).join('')}</div>`).join('')}</div>`;
}

function searchPanel(p: PublicState, hand: FileHand, cast: Who[]) {
  const c = p.file!;
  const room = hand.room;
  const fresh = hand.bag.filter((it) => !it.handled).length;
  const spots = hand.spots.map((spot, i) => {
    const state = ['아직 안 봤어요', '', '❗ 뭔가 있어요', '✔ 찾았어요'][spot.state];
    const action = spot.state === 0
      ? run(K.op(K.LOOK, i), '살펴보기')
      : spot.state === 2
        ? hand.locked ? off('🔒 잠긴 방') : hand.digs > 0 ? run(K.op(K.DIG, i), '🔎 정밀 조사', 'df-primary') : off('정밀 조사 끝')
        : '';
    return `<li class="df-spot s${spot.state}"><div><b>${esc(spot.name)}</b>${state ? `<em>${state}</em>` : ''}${spot.text ? `<p>${esc(spot.text)}</p>` : ''}</div>${action}</li>`;
  }).join('');
  return `${mapHtml(p, cast, room, true)}
    <article class="df-here">${roomArt(room)}
      <h2>${ROOM_ICONS[room]} ${ROOMS[room]}</h2>
      ${hint(`지도에서 방을 눌러 <b>둘러보고</b>, 물건을 <b>살펴봐요</b>. 둘 다 마음껏 할 수 있어요. <b>정밀 조사</b>는 이번 턴에 <b>${hand.digs}번</b> 남았어요.`)}
      ${hand.locked ? '<p class="df-alert">🔒 누군가 이 방을 잠갔어요. 이번 조사에서는 여기서 정밀 조사를 할 수 없어요.</p>' : ''}
      <ul class="df-spots">${spots}</ul>
      <small>이어진 방: ${neighbors(room).map((r) => ROOMS[r]).join(', ')}</small>
    </article>
    ${fresh ? btn('tab', TAB_ITEMS, `🎒 새로 찾은 물건 ${fresh}개 살펴보기`, 'df-primary') : ''}
    ${feed(c, cast, p.day, 4, ['find', 'show', 'lock', 'dark', 'void', 'ability', 'lead', 'check'])}`;
}

function abilityCard(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi) {
  const card = hand.card;
  if (card.ability === 'citizen' || card.ability === 'detective' || !hand.abilityReady) return '';
  const c = p.file!;
  const others = cast.filter((x) => x.seat !== hand.seat);
  let body = '';
  if (ui.tool === T_ABILITY) {
    if (card.ability === 'doctor')
      body = `<div class="df-grid">${cast.filter((x) => x.free).map((x) => personButton('do', K.op(K.ABILITY, x.seat), x, x.seat === hand.seat ? '나' : '')).join('')}</div>`;
    else if (card.ability === 'reporter')
      body = `<div class="df-grid">${others.map((x) => personButton('do', K.op(K.ABILITY, x.seat), x)).join('')}</div>`;
    else if (card.ability === 'clock')
      body = `<div class="df-slots">${SLOTS.map((t, slot) => run(K.op(K.ABILITY, slot), t)).join('')}</div>`;
    else if (card.ability === 'lawyer') {
      const target = whoOf(cast, ui.who);
      body = target && target.seat !== hand.seat
        ? `<p><b>${esc(target.name)}</b> 님의 어느 시각을 다시 확인할까요?</p><div class="df-slots">${SLOTS.map((t, slot) =>
          run(K.op(K.ABILITY, target.seat * 5 + slot), `${t}<small>${ROOMS[c.claims['s' + target.seat]?.[slot] ?? 0]}</small>`)).join('')}</div>
          ${btn('who', target.seat, '다른 사람 고르기', 'df-mini')}`
        : `<p>먼저 사람을 골라요.</p><div class="df-grid">${others.map((x) => personButton('who', x.seat, x)).join('')}</div>`;
    } else if (card.ability === 'forensic') {
      const items = [...hand.bag.filter((it) => !it.shown).map((it) => ({ id: it.id, name: it.name, icon: it.icon })), ...c.found.filter((f) => f.by >= 0)];
      body = items.length
        ? `<div class="df-stack">${items.map((it) => run(K.op(K.ABILITY, it.id), `${it.icon} ${esc(it.name)}`)).join('')}</div>`
        : '<p>감식할 증거가 아직 없어요.</p>';
    }
  }
  const direct = card.ability === 'police';
  return `<article class="df-proof"><h3>${card.abilityIcon} ${card.abilityName}의 능력 · ${card.abilityUse}</h3><p>${card.abilityHow} 턴마다 한 번 쓸 수 있어요.</p>
    ${direct ? run(K.op(K.ABILITY, 0), `${card.abilityIcon} ${card.abilityUse}`, 'df-primary') : btn('tool', T_ABILITY, ui.tool === T_ABILITY ? '닫기' : `${card.abilityIcon} ${card.abilityUse}`, ui.tool === T_ABILITY ? 'df-chosen' : 'df-primary')}
    ${body}</article>`;
}

/** 물어보기. 한 사람을 골라 질문 단추를 누른다. */
function askPanel(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi, only = -1) {
  const c = p.file!;
  const targets = cast.filter((x) => x.free && x.seat !== hand.seat && (only < 0 || x.seat === only));
  if (!targets.length) return '';
  const target = only >= 0 ? targets[0] : targets.find((x) => x.seat === ui.who);
  const picker = only >= 0 ? '' : `<div class="df-grid">${targets.map((x) => personButton('who', x.seat, x, '', x.seat === ui.who ? 'df-chosen' : '')).join('')}</div>`;
  if (!target) return `<article><h3>🗣 물어보기</h3>${hint(`누구에게 물어볼까요? 이번에 ${hand.asks}번 물어볼 수 있어요.`)}${picker}</article>`;
  const cells = publicTable(c, nameIn(cast))[target.seat] ?? [];
  const reds = cells.flatMap((cell, slot) => (cell.state === RED ? [slot] : []));
  const say = c.claims['s' + target.seat] ?? [];
  const slotRow = (fam: number) => `<div class="df-slots">${SLOTS.map((t, slot) =>
    run(K.op(fam, target.seat * 5 + slot), `${t}<small>${ROOMS[say[slot] ?? 0]}</small>`)).join('')}</div>`;
  const can = hand.asks > 0;
  const marked = c.marks['s' + hand.seat] === target.seat;
  let tool = '';
  if (can && ui.tool === T_WHERE) tool = `<p>어느 시각을 물어볼까요?</p>${slotRow(K.ASK_WHERE)}`;
  else if (can && ui.tool === T_WHO) tool = `<p>어느 시각에 누구와 있었는지 물어볼까요?</p>${slotRow(K.ASK_WHO)}`;
  else if (can && ui.tool === T_KNOW)
    tool = c.found.length
      ? `<p>어떤 증거를 보여 줄까요?</p><div class="df-stack">${c.found.map((f, i) => run(K.op(K.ASK_KNOW, target.seat * 100 + i), `${f.icon} ${esc(f.name)}`)).join('')}</div>`
      : '<p>아직 공개된 증거가 없어요. 증거에서 먼저 공개해요.</p>';
  else if (can && ui.tool === T_PRESS)
    tool = reds.length
      ? `<p>어긋난 칸을 골라 따져 물어요.</p><div class="df-slots">${reds.map((slot) => run(K.op(K.ASK_PRESS, target.seat * 5 + slot), `🔴 ${SLOTS[slot]}`)).join('')}</div>`
      : '<p>이 사람의 수첩에는 아직 빨간 칸이 없어요.</p>';
  const pick = (t: number, label: string) => btn('tool', t, label, ui.tool === t ? 'df-chosen' : '');
  return `<article><h3>🗣 물어보기</h3>${picker}
    <div class="df-talk df-asking">${face(target)}<div><b>${esc(target.name)}</b><small>${can ? `이번에 ${hand.asks}번 물어볼 수 있어요.` : '이번에는 더 물어볼 수 없어요.'}</small></div></div>
    ${can ? `<div class="df-pair">${pick(T_WHERE, '어디 있었어?')}${pick(T_WHO, '누가 봤어?')}${pick(T_KNOW, '이거 알아?')}${pick(T_PRESS, reds.length ? '말이 다른데? 🔴' : '말이 다른데?')}</div>` : ''}
    ${tool}
    ${run(K.op(K.MARK, marked ? HOLD : target.seat), marked ? '🔍 의심 풀기' : '🔍 의심하기', marked ? 'df-chosen' : '')}</article>`;
}

function speakCard(hand: FileHand) {
  const saw = hand.sawLeft && !!hand.card.sight;
  if (!saw && !hand.confessLeft) return '';
  return `<article class="df-memory"><h3>💬 내가 말하기</h3>
    ${saw ? `<p>👁 ${esc(hand.card.sight)}</p>${run(K.op(K.SAW, 0), '👁 내가 봤어', 'df-primary')}` : ''}
    ${hand.confessLeft ? `<p>🤫 ${esc(hand.card.secret)}</p>${run(K.op(K.PLEA, K.CONFESS), '🤫 내 비밀 털어놓기')}${hint('털어놓으면 숨기느라 다르게 말한 곳이 바로잡혀요. 일당으로 몰릴 때 도움이 돼요.')}` : ''}</article>`;
}

function unshown(hand: FileHand) {
  const n = hand.bag.filter((it) => !it.shown).length;
  return n ? btn('tab', TAB_ITEMS, `🎒 아직 보여 주지 않은 물건 ${n}개`) : '';
}

function suspectCard(p: PublicState, cast: Who[]) {
  const c = p.file!;
  const who = whoOf(cast, c.suspect);
  if (!who) return '';
  const cells = publicTable(c, nameIn(cast))[who.seat] ?? [];
  return `<div class="df-bio df-danger">${face(who, 'is-big')}<div><small>지목된 사람</small><h2>${esc(who.name)}</h2>
    <p class="df-dots">${cells.map((cell, slot) => `<span>${SLOTS[slot]}<b>${DOTS[cell.state]}</b></span>`).join('')}</p></div></div>`;
}

function nowTab(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi) {
  const c = p.file!;
  const me = hand.seat;
  const free = active(p, me);
  const n = c.stage;
  if (!free) {
    const mine = c.arrests.find((a) => a.seat === me);
    return `<article class="df-alert"><h2>체포됐어요</h2><p>${mine ? `${mine.day}턴에 체포됐어요. ` : ''}이제 지목과 투표는 할 수 없지만 끝까지 지켜볼 수 있어요. 진실은 마지막에 공개돼요.</p></article>
      ${n >= 3 && n <= 5 ? suspectCard(p, cast) : ''}${n === 0 ? mapHtml(p, cast, -1, false) : ''}${feed(c, cast, p.day, 14)}`;
  }
  if (n === 0) return searchPanel(p, hand, cast) + abilityCard(p, hand, cast, ui);
  if (n === 1)
    return `${feed(c, cast, p.day, 7, ['ask', 'answer', 'saw', 'show', 'confess', 'match', 'void', 'ability', 'lead', 'check'])}
      ${speakCard(hand)}${askPanel(p, hand, cast, ui)}${abilityCard(p, hand, cast, ui)}${unshown(hand)}
      ${hint('수첩에서 사람들의 말을 견주어 보고, 어긋난 곳을 찾아 물어봐요.')}`;
  if (n === 2) {
    const marks = (seat: number) => cast.filter((x) => x.free && c.marks['s' + x.seat] === seat).length;
    const code = (target: number) => K.op(K.NOMINATE, target + 20 * stampOf(p));
    return `<article><h2>누구를 심문할까요?</h2>
      ${hint('가장 많이 지목된 한 사람을 심문해요. 심문은 물어보는 시간이에요. 체포는 그다음 투표에서 정해요.')}
      <div class="df-grid">${cast.filter((x) => x.free && x.seat !== me).map((x) =>
        personButton('do', code(x.seat), x, marks(x.seat) ? `🔍 의심 ${marks(x.seat)}명` : '', hand.nom === x.seat ? 'df-chosen' : '')).join('')}</div>
      ${run(code(HOLD), '🤔 아직 모르겠어요 (보류)', hand.nom === HOLD ? 'df-chosen' : '')}
      <small>${c.cast}/${cast.filter((x) => x.free).length}명이 골랐어요. ${hand.nom < 0 ? '아무것도 고르지 않으면 표가 사라져요.' : '시간 안에는 바꿀 수 있어요.'}</small></article>
      ${btn('tab', TAB_BOOK, '📒 수첩 다시 보기')}`;
  }
  if (n === 3) {
    const mine = c.suspect === me;
    return `${suspectCard(p, cast)}
      ${mine ? '<article class="df-alert"><h3>내가 지목됐어요</h3><p>질문에 대답하고, 결백을 도울 말을 해요.</p></article>' : ''}
      ${feed(c, cast, p.day, 6, ['nominate', 'ask', 'answer', 'saw', 'show', 'confess', 'ability', 'void', 'record'])}
      ${speakCard(hand)}${mine ? '' : askPanel(p, hand, cast, ui, c.suspect)}${abilityCard(p, hand, cast, ui)}${unshown(hand)}`;
  }
  if (n === 4) {
    const mine = c.suspect === me;
    return `${suspectCard(p, cast)}
      ${mine && hand.plea.length
        ? `<article class="df-alert"><h3>최후의 변론</h3><p>마지막으로 한마디를 골라요.</p><div class="df-stack">${hand.plea.map((text, i) => run(K.op(K.PLEA, i), esc(text))).join('')}</div></article>`
        : `<article><h3>최후의 변론</h3><p>${mine ? '말을 마쳤어요. 투표를 기다려요.' : '지목된 사람의 마지막 말을 들어요.'}</p></article>`}
      ${feed(c, cast, p.day, 5, ['plea', 'confess', 'saw', 'answer', 'void', 'ability'])}${mine ? '' : speakCard(hand)}${abilityCard(p, hand, cast, ui)}`;
  }
  if (n === 5) {
    const mine = c.suspect === me;
    const code = (v: number) => K.op(K.VOTE, v + 2 * stampOf(p));
    const voters = cast.filter((x) => x.free && x.seat !== c.suspect).length;
    return `${suspectCard(p, cast)}
      ${mine
        ? '<article><h3>체포 투표</h3><p>다른 사람들이 투표하고 있어요. 지목된 사람은 투표하지 않아요.</p></article>'
        : `<article><h2>체포할까요?</h2>
          <div class="df-pair">${run(code(1), '⛓ 체포하기', hand.vote === 1 ? 'df-chosen' : 'df-danger')}${run(code(0), '🕊 풀어주기', hand.vote === 0 ? 'df-chosen' : 'df-primary')}</div>
          <small>${c.cast}/${voters}명이 투표했어요.</small>
          ${hint('찬성이 남은 사람의 절반을 넘으면 체포해요. 딱 절반이면 수첩에 <b>증거와 어긋난 빨간 칸</b>이 있을 때만 체포해요.')}</article>`}
      ${feed(c, cast, p.day, 4, ['plea', 'confess', 'answer'])}${btn('tab', TAB_BOOK, '📒 수첩 다시 보기')}`;
  }
  const last = c.arrests[c.arrests.length - 1];
  const caught = last && last.day === p.day ? whoOf(cast, last.seat) : undefined;
  return `${caught ? `<div class="df-bio ${last.role >= 0 ? 'df-proof' : 'df-danger'}">${face(caught, 'is-big')}<div><h2>${esc(caught.name)}</h2><p>${last.role >= 0 ? `<b>${ROLE_NAMES[last.role]}</b>${josa(ROLE_NAMES[last.role], '이었/였')}어요!` : '무고한 <b>시민</b>이었어요.'}</p></div></div>` : ''}
    ${feed(c, cast, p.day, 5, ['result', 'arrest', 'lead', 'record'])}
    ${hint(p.day >= 4 ? '마지막 턴이 끝났어요. 곧 진실이 공개돼요.' : '곧 다음으로 넘어가요.')}`;
}

// ───────────────────────── 수첩 ─────────────────────────

function clueRows(c: Diamond, hand: FileHand, cast: Who[], ui: FileUi) {
  const name = nameIn(cast);
  const rows = live(ui.mine ? [...c.entries, ...hand.know] : c.entries);
  const seen = new Set<string>();
  const out: string[] = ['<li><b>대도</b> 00:00에 연회장에 있었어요.<small>모두가 아는 사실</small></li>'];
  rows.forEach((e) => {
    const f = e.f;
    let text = '';
    let extra = '';
    if (f.k === 'trait') {
      const id = TRAIT_IDS.indexOf(f.trait) * 2 + (f.has ? 1 : 0);
      text = `<b>${ROLE_NAMES[f.role]}</b> ${f.has ? TRAIT_SEEN[f.trait] : TRAIT_NOT[f.trait]} 사람이에요.`;
      extra = btn('trait', id, ui.trait === id ? '닫기' : '비교하기', 'df-mini ' + (ui.trait === id ? 'df-chosen' : ''));
      if (ui.trait === id)
        extra += `<div class="df-compare">${cast.map((x) => {
          const ok = traitsOfGuest(x.icon).includes(f.trait) === f.has;
          return `<span class="${ok ? 'is-yes' : 'is-no'} ${x.free ? '' : 'is-out'}">${face(x, 'is-tiny')}${esc(x.title)} ${ok ? '⭕' : '✖'}</span>`;
        }).join('')}</div>`;
    } else if (f.k === 'cell') text = `<b>${ROLE_NAMES[f.role]}</b> ${SLOTS[f.slot]}에 ${ROOMS[f.room]}에 있었어요.`;
    else if (f.k === 'motive') text = `<b>${esc(name(f.who))}</b> 님에게는 사정이 있어요. ${MOTIVES[f.motive]?.name ?? ''}`;
    else return;
    const id = text + (e.item ?? 'p' + e.by);
    if (seen.has(id)) return;
    seen.add(id);
    out.push(`<li>${text}<small>${esc(sourceOf(e, c, hand, name))}${e.item == null ? ' · 말뿐이에요' : ''}</small>${extra}</li>`);
  });
  return out.join('');
}

function bookTab(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi) {
  const c = p.file!;
  const name = nameIn(cast);
  const cells = publicTable(c, name, ui.mine ? hand.know : []);
  const row = (x: Who) => `<tr class="${x.free ? '' : 'is-out'}"><th>${btn('ask', x.seat, `${face(x, 'is-tiny')}<span>${esc(x.title)}</span>`, 'df-rowhead')}</th>${(cells[x.seat] ?? []).map((cell, slot) =>
    `<td>${btn('cell', x.seat * 10 + slot, `<i>${DOTS[cell.state]}</i><span>${cell.said >= 0 ? ROOMS[cell.said] : '?'}</span>`, `df-cell c${cell.state} ${ui.cell === x.seat * 10 + slot ? 'df-chosen' : ''}`)}</td>`).join('')}</tr>`;
  let detail = '';
  const picked = ui.cell >= 0 ? whoOf(cast, Math.floor(ui.cell / 10)) : undefined;
  if (picked) {
    const slot = ui.cell % 10;
    const cell: Cell | undefined = cells[picked.seat]?.[slot];
    if (cell) {
      const act = c.acts['s' + picked.seat]?.[slot] ?? '';
      const asking = (c.stage === 1 || (c.stage === 3 && c.suspect === picked.seat)) && hand.asks > 0 && picked.free && picked.seat !== hand.seat && active(p, hand.seat);
      detail = `<article class="df-celldetail"><div class="df-talk">${face(picked)}<div><b>${esc(picked.name)} · ${SLOTS[slot]}</b><small>${DOTS[cell.state]} ${STATE_WORDS[cell.state]}</small></div></div>
        <p>🗣 본인의 말: ${cell.said >= 0 ? `<b>${ROOMS[cell.said]}</b>${act ? ` · ${esc(act)}` : ''}` : '아직 없어요'}</p>
        ${cell.proven >= 0 ? `<p>📎 증거: <b>${ROOMS[cell.proven]}</b>에 있었어요.</p>` : ''}
        ${cell.why.length ? `<ul class="df-list">${cell.why.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>` : ''}
        ${asking ? `<div class="df-pair">${run(K.op(K.ASK_WHERE, picked.seat * 5 + slot), '어디 있었어?')}${run(K.op(K.ASK_WHO, picked.seat * 5 + slot), '누가 봤어?')}${cell.state === RED ? run(K.op(K.ASK_PRESS, picked.seat * 5 + slot), '말이 다른데?', 'df-danger') : ''}</div>` : ''}</article>`;
    }
  }
  const reds = cast.flatMap((x) => (cells[x.seat] ?? []).flatMap((cell, slot) => (cell.state === RED ? [{ x, slot, cell }] : [])));
  const days = [...new Set(c.lines.map((l) => l.day))].sort((a, b) => b - a);
  const logDays = ui.log ? days : days.slice(0, 1);
  return `<div class="df-tags">${btn('mine', 1, '내가 아는 것까지', ui.mine ? 'df-chosen' : '')}${btn('mine', 0, '모두가 아는 것만', ui.mine ? '' : 'df-chosen')}</div>
    <div class="df-tablewrap"><table class="df-table"><thead><tr><th></th>${SLOTS.map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${cast.map(row).join('')}</tbody></table></div>
    <p class="df-legend">🟢 증거로 확인 · 🟡 본인의 말 · 🔴 어긋남 · ⚪ 모름</p>
    ${detail || hint('칸을 누르면 그 말과 증거를 볼 수 있어요. 수첩은 어긋난 곳만 알려 주고, 범인이 누구인지는 말해 주지 않아요.')}
    <article><h3>🔴 어긋난 곳 ${reds.length}개</h3>${reds.length
      ? `<ul class="df-list">${reds.map(({ x, slot, cell }) => `<li>${btn('cell', x.seat * 10 + slot, `${esc(x.name)} · ${SLOTS[slot]}`, 'df-mini')}<small>${esc(cell.why.join(' '))}${cell.hard ? ' (증거와 어긋남)' : ''}</small></li>`).join('')}</ul>`
      : '<p>아직 어긋난 말이 없어요. 증거를 공개하고 물어보면 드러나요.</p>'}</article>
    <article><h3>🧩 범인 단서</h3><ul class="df-list">${clueRows(c, hand, cast, ui)}</ul></article>
    ${hand.notes.length ? `<article><h3>✏ 나만 아는 메모</h3><ul class="df-list">${hand.notes.slice(-6).map((line) => `<li>${esc(line)}</li>`).join('')}</ul></article>` : ''}
    <article><h3>📜 사건 기록</h3>${logDays.map((day) => `<h4>${day}턴 · ${TURN_TITLES[Math.min(3, day - 1)]}</h4>${feed(c, cast, day, 60, undefined, true)}`).join('')}
      ${days.length > 1 ? btn('log', 0, ui.log ? '이번 턴만 보기' : '지난 턴도 보기', 'df-mini') : ''}</article>`;
}

// ───────────────────────── 증거 ─────────────────────────

function flags(f: { fake?: boolean; real?: boolean }) {
  return f.fake ? '<em class="df-fake">꾸며 낸 가짜</em>' : f.real ? '<em class="df-real">진짜로 확인</em>' : '';
}

function bagItem(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi, it: HandItem) {
  const c = p.file!;
  const open = ui.item === it.id;
  const head = btn('item', it.id, `<i>${it.icon}</i><span>${esc(it.name)}<small>${ROOMS[it.room]}에서 찾음${it.handled ? ' · 수첩에 보관 중' : ' · 아직 안 살펴봄'}</small></span>${it.fake ? '<em class="df-fake">가짜</em>' : ''}`,
    `df-item ${open ? 'df-chosen' : ''} ${it.handled ? '' : 'is-new'}`);
  if (!open) return head;
  const free = active(p, hand.seat);
  const asking = (c.stage === 1 || c.stage === 3) && hand.asks > 0;
  const targets = cast.filter((x) => x.free && x.seat !== hand.seat && (c.stage !== 3 || x.seat === c.suspect));
  let actions = '';
  if (!it.handled && it.handle) actions = run(K.op(K.HANDLE, it.id), `🔍 ${esc(it.handle)}`, 'df-primary');
  else if (free) {
    actions = `<div class="df-stack">${c.stage <= 4 ? run(K.op(K.SHOW, it.id), '📢 모두에게 공개', 'df-primary') : ''}
      ${btn('item', it.id, '📒 수첩에 보관')}
      ${asking && targets.length ? btn('tool', T_ASKWITH, '❓ 이걸로 질문', ui.tool === T_ASKWITH ? 'df-chosen' : '') : ''}</div>
      ${ui.tool === T_ASKWITH && asking ? `<p>누구에게 보여 주며 물어볼까요? 보여 주면 모두가 보게 돼요.</p><div class="df-grid">${targets.map((x) => personButton('askwith', x.seat, x)).join('')}</div>` : ''}
      ${c.stage === 0 ? hint('<b>이걸로 질문</b>은 토론과 심문 때 쓸 수 있어요.') : ''}`;
  }
  const recheck = free && c.stage <= 1 && it.handled && !it.fake && hand.digs > 0
    ? run(K.op(K.RECHECK, it.id), `🧐 꾸민 흔적이 있는지 다시 살펴보기 (정밀 조사 ${hand.digs}번 남음)`, 'df-mini') : '';
  return `${head}<article class="df-itemcard"><p>${esc(it.look)}</p>
    ${it.handled && it.deep ? `<p class="df-deep">${esc(it.deep)}</p>` : ''}
    ${it.fake ? '<p class="df-alert">누군가 꾸며 낸 가짜예요. 공개하면 모두가 알게 돼요.</p>' : ''}
    ${actions}${recheck}</article>`;
}

function shownItem(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi, f: Shown) {
  const c = p.file!;
  const id = 1000 + f.id;
  const open = ui.item === id;
  const by = f.by >= 0 ? `${whoOf(cast, f.by)?.name ?? ''} 님이 공개` : '체포된 사람의 주머니에서 나옴';
  const head = btn('item', id, `<i>${f.icon}</i><span>${esc(f.name)}<small>${f.day}턴 · ${esc(by)}</small></span>${flags(f)}`, `df-item ${open ? 'df-chosen' : ''}`);
  if (!open) return head;
  const free = active(p, hand.seat);
  const recheck = free && c.stage <= 1 && !f.fake && !f.real && hand.digs > 0 && f.by >= 0
    ? run(K.op(K.RECHECK, f.id), `🧐 꾸민 흔적이 있는지 다시 살펴보기 (정밀 조사 ${hand.digs}번 남음)`, 'df-mini') : '';
  return `${head}<article class="df-itemcard"><small>${ROOMS[f.room]}에서 나온 증거</small><p>${esc(f.look)}</p><p class="df-deep">${esc(f.deep)}</p>
    ${f.fake ? '<p class="df-alert">누군가 꾸며 낸 가짜로 밝혀졌어요. 수첩에서는 이 증거를 빼고 계산해요.</p>' : ''}${recheck}</article>`;
}

function itemsTab(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi) {
  const c = p.file!;
  const mine = hand.bag.filter((it) => !it.shown);
  return `<h3>🎒 내가 찾은 물건 ${mine.length}개</h3>
    ${mine.length ? `<div class="df-stack">${mine.map((it) => bagItem(p, hand, cast, ui, it)).join('')}</div>` : hint('현장 조사 때 <b>정밀 조사</b>로 물건을 찾으면 여기에 모여요.')}
    ${mine.length ? hint('찾은 물건은 나만 볼 수 있어요. <b>모두에게 공개</b>해야 모두의 수첩에 적혀요.') : ''}
    <h3>📢 공개된 증거 ${c.found.length}개</h3>
    ${c.found.length ? `<div class="df-stack">${[...c.found].reverse().map((f) => shownItem(p, hand, cast, ui, f)).join('')}</div>` : hint('아직 아무도 증거를 공개하지 않았어요.')}`;
}

// ───────────────────────── 인물 ─────────────────────────

function relMap(c: Diamond, cast: Who[], ui: FileUi) {
  if (!c.rels.length) return hint('아직 드러난 관계가 없어요. 편지나 사진 같은 증거를 공개하면 선이 생겨요.');
  const n = cast.length;
  const at = (i: number): [number, number] => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)];
  };
  const index = (seat: number) => Math.max(0, cast.findIndex((x) => x.seat === seat));
  const lines = c.rels.map((r, i) => {
    const [x1, y1] = at(index(r.a)), [x2, y2] = at(index(r.b));
    return `<line class="k${r.kind} ${ui.rel === i ? 'is-on' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }).join('');
  const nodes = cast.map((x, i) => {
    const [px, py] = at(i);
    return `<span class="df-node ${x.free ? '' : 'is-out'}" style="left:${px.toFixed(1)}%;top:${py.toFixed(1)}%">${face(x, 'is-tiny')}<small>${esc(x.title)}</small></span>`;
  }).join('');
  const picked = c.rels[ui.rel];
  return `<div class="df-relmap"><svg viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>${nodes}</div>
    <div class="df-stack">${c.rels.map((r, i) => btn('rel', i, `<i class="df-key k${r.kind}"></i><span>${esc(whoOf(cast, r.a)?.title ?? '')} ↔ ${esc(whoOf(cast, r.b)?.title ?? '')}<small>${RELATION_KINDS[r.kind] ?? ''}</small></span>`, `df-item ${ui.rel === i ? 'df-chosen' : ''}`)).join('')}</div>
    ${picked ? `<article class="df-itemcard df-relcard"><b>${RELATION_KINDS[picked.kind] ?? ''}</b><p>${esc(picked.text)}</p></article>` : hint('선을 고르면 무슨 사이인지 볼 수 있어요. 관계는 판마다 달라져요.')}`;
}

function peopleTab(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi) {
  const c = p.file!;
  const card = hand.card;
  const thief = card.role >= 0;
  const timeline = card.timeline.map((t, slot) => `<li class="${t.hide ? 'is-hide' : ''}"><b>${SLOTS[slot]}</b><div><p>${ROOM_ICONS[t.room]} ${ROOMS[t.room]} · ${esc(t.act)}</p>${t.hide
    ? `<small>🗣 남들에게는: ${ROOMS[t.say]} · ${esc(t.sayAct)}</small>` : ''}</div></li>`).join('');
  const roster = cast.map((x) => {
    const arrest = c.arrests.find((a) => a.seat === x.seat);
    const marks = cast.filter((y) => y.free && c.marks['s' + y.seat] === x.seat).length;
    const traits = traitsOfGuest(x.icon).map((t) => TRAIT_SEEN[t]).join(', ');
    const marked = c.marks['s' + hand.seat] === x.seat;
    const status = arrest ? `${arrest.day}턴에 체포 · ${arrest.role >= 0 ? w(ROLE_NAMES[arrest.role], '이었/였') : '시민이었'}어요` : marks ? `🔍 ${marks}명이 의심해요` : '';
    return `<li class="${x.free ? '' : 'is-out'}">${face(x)}<div><b>${x.emoji} ${esc(x.name)}${x.seat === hand.seat ? ' (나)' : ''}</b><small>${traits ? `${traits} 사람` : '눈에 띄는 차림은 없어요'}</small>${status ? `<small>${status}</small>` : ''}</div>
      ${x.seat !== hand.seat && x.free && active(p, hand.seat) ? run(K.op(K.MARK, marked ? HOLD : x.seat), marked ? '의심 풀기' : '의심하기', 'df-mini ' + (marked ? 'df-chosen' : '')) : ''}</li>`;
  }).join('');
  return `<div class="df-bio ${thief ? 'df-danger' : ''}"><img class="df-face is-big" src="${iconImage(card.icon)}" alt="">
      <div><h2>${card.emoji} ${esc(card.name)}</h2><p><b>${card.roleName}</b>${card.ability !== 'citizen' ? ` · ${card.abilityIcon} ${card.abilityName}` : ''}</p><small>${card.abilityHow}</small></div></div>
    <article><h3>🕰 오늘 밤 내가 한 일</h3><ol class="df-timeline">${timeline}</ol>
      ${card.timeline.some((t) => t.hide) ? hint('🗣 표시는 내가 다르게 말해 둔 시각이에요. 진짜 일은 나만 알아요.') : ''}</article>
    <article class="df-memory"><h3>🤫 ${thief ? '내 속마음' : '내 비밀'}</h3><p>${esc(card.secret)}</p>
      ${card.sight ? `<h3>👁 내가 본 것</h3><p>${esc(card.sight)}</p>` : ''}
      ${card.proof ? `<h3>🔍 결백을 도울 물건</h3><p>${esc(card.proof)}</p>` : ''}
      <h3>⭐ 개인 목표</h3><p>${esc(card.goal)}</p>${thief ? '' : '<small>개인 목표는 덤이에요. 시민 팀의 승리가 언제나 먼저예요.</small>'}</article>
    <article><h3>🎩 연회 손님 ${cast.length}명</h3><ul class="df-roster">${roster}</ul></article>
    <article><h3>🕸 관계도</h3>${relMap(c, cast, ui)}</article>`;
}

// ───────────────────────── 작전 ─────────────────────────

function teamTab(p: PublicState, hand: FileHand, cast: Who[], ui: FileUi) {
  const c = p.file!;
  const team = hand.team!;
  const free = active(p, hand.seat);
  const mates = team.mates.flatMap((m) => { const who = whoOf(cast, m.seat); return who ? [{ who, role: m.role }] : []; });
  const innocents = cast.filter((x) => x.free && x.seat !== hand.seat && !team.mates.some((m) => m.seat === x.seat));
  const say = c.claims['s' + hand.seat] ?? [];
  const n = c.stage;
  const matchOpen = free && n <= 1 && team.matchLeft;
  const lieOpen = free && (n === 1 || n === 3 || n === 4) && team.lieLeft;
  const sab = team.sabotage.map((sb) => {
    const info = SABOTAGE[sb.kind];
    let action = '';
    let picker = '';
    if (!free) action = '';
    else if (!sb.ok) action = `<small>${esc(sb.why)}</small>`;
    else if (sb.kind === 1) {
      action = btn('tool', T_LOCK, ui.tool === T_LOCK ? '닫기' : '방 고르기', ui.tool === T_LOCK ? 'df-chosen' : 'df-primary');
      if (ui.tool === T_LOCK) picker = `<div class="df-grid">${ROOMS.map((room, i) => run(K.op(K.SABOTAGE_OP, 100 + i), `${ROOM_ICONS[i]} ${room}`)).join('')}</div>`;
    } else if (sb.kind === 2) {
      action = btn('tool', T_FRAME, ui.tool === T_FRAME ? '닫기' : '사람 고르기', ui.tool === T_FRAME ? 'df-chosen' : 'df-primary');
      if (ui.tool === T_FRAME) picker = `<div class="df-grid">${innocents.map((x) => personButton('do', K.op(K.SABOTAGE_OP, 200 + x.seat), x)).join('')}</div>`;
    } else action = run(K.op(K.SABOTAGE_OP, sb.kind * 100), '쓰기', 'df-primary');
    return `<li><div><b>${info.icon} ${info.name}</b><p>${info.how}</p></div>${action}${picker}</li>`;
  }).join('');
  return `<article class="df-danger"><h3>🤫 우리 일당</h3>
      <ul class="df-roster">${mates.map((m) => `<li class="${m.who.free ? '' : 'is-out'}">${face(m.who)}<div><b>${esc(m.who.name)}</b><small>${ROLE_NAMES[m.role]}${m.who.free ? '' : ' · 체포됨'}</small></div></li>`).join('')}</ul>
      <p>나는 <b>${hand.card.roleName}</b>${josa(hand.card.roleName, '이에요/예요')}. 사정: ${esc(team.motive)}</p></article>
    <article><h3>📋 오늘 밤 우리가 한 일</h3><ol class="df-plan">${team.plan.map((line) => `<li>${esc(line)}</li>`).join('')}</ol>
      ${team.forged ? `<p>📎 미리 꾸며 둔 기록: <b>${esc(team.forged)}</b>. 누가 찾아 공개하면 우리 말이 초록색이 돼요.</p>` : ''}</article>
    <article><h3>🤝 알리바이 맞추기</h3><p>내가 말한 곳에 일행도 같이 있었다고 말을 맞춰요. 턴마다 한 번, 조사와 토론 때 할 수 있어요.</p>
      ${matchOpen ? btn('tool', T_MATCH, ui.tool === T_MATCH ? '닫기' : '시각 고르기', ui.tool === T_MATCH ? 'df-chosen' : 'df-primary') : `<small>${!free ? '체포돼서 쓸 수 없어요.' : n > 1 ? '조사와 토론 때만 맞출 수 있어요.' : '이번 턴에는 이미 맞췄거나 남은 일행이 없어요.'}</small>`}
      ${matchOpen && ui.tool === T_MATCH ? `<div class="df-slots">${SLOTS.map((t, slot) => {
        const label = `${t}<small>${ROOMS[say[slot] ?? 0]}</small>`;
        return team.matchSlots[slot] ? run(K.op(K.MATCH, slot), label) : off(label);
      }).join('')}</div>${hint('서로 말이 같아지지만, 증거가 나오면 둘 다 빨간 칸이 될 수 있어요.')}${team.matchSlots.every(Boolean) ? '' : hint('흐린 시각은 일행이 앞뒤로 말한 방과 걸어서 이어지지 않아 맞출 수 없어요.')}` : ''}</article>
    <article><h3>👁 가짜 목격담</h3><p>23:59에 무고한 사람을 연회장 가까이에서 봤다고 말해요. 한 판에 한 번이에요. 의사가 지키는 사람에게 하면 들통나요.</p>
      ${lieOpen ? btn('tool', T_LIE, ui.tool === T_LIE ? '닫기' : '사람 고르기', ui.tool === T_LIE ? 'df-chosen' : 'df-primary') : `<small>${!free ? '체포돼서 쓸 수 없어요.' : team.lieLeft ? '토론과 심문 때 말할 수 있어요.' : '이미 썼어요.'}</small>`}
      ${lieOpen && ui.tool === T_LIE ? `<div class="df-grid">${innocents.map((x) => personButton('do', K.op(K.SAW, 1 + x.seat), x)).join('')}</div>` : ''}</article>
    <article><h3>🕯 방해 공작</h3><p>현장 조사 때 턴마다 하나만 쓸 수 있어요. 무엇을 쓰든 현장에 흔적이 남으니 조심해요.</p>
      <p>⭐ 비밀 미션: ${esc(team.mission)} ${team.missionDone ? '<b>(달성!)</b>' : ''}</p>
      <ul class="df-sab">${sab}</ul></article>`;
}

// ───────────────────────── 결말 ─────────────────────────

function sceneHtml(p: PublicState, cast: Who[], frame: number) {
  const e = p.file!.ending!;
  const name = nameIn(cast);
  if (frame <= 0) {
    const town = e.winner === 'town';
    return `<div class="df-movie">${still(town ? 4 : 5)}${eyebrow('사건 파일 01 · 진실 공개')}<h1>${esc(p.caption)}</h1><p>${esc(p.winReason)}</p>
      <p>수법은 <b>${esc(e.method)}</b>. 그날 밤 무슨 일이 있었는지 처음부터 다시 볼게요.</p></div>`;
  }
  const scene = e.scenes[frame - 1];
  if (scene) {
    return `<div class="df-movie">${scene.title === '자정의 절도' ? still(1) : roomArt(scene.room)}
      ${eyebrow(`${scene.time} · ${ROOM_ICONS[scene.room]} ${ROOMS[scene.room]}`)}<h2>${frame}. ${esc(scene.title)}</h2>
      <div class="df-heads is-wide">${scene.who.map((seat) => { const x = whoOf(cast, seat); return x ? `<span>${face(x)}<small>${esc(x.name)}</small></span>` : ''; }).join('')}</div>
      <p>${esc(scene.text)}</p>
      ${scene.found.length ? `<ul class="df-list is-found">${scene.found.map((f) => `<li>✔ ${f.icon} ${esc(f.name)}<small>${f.by >= 0 ? `${esc(name(f.by))} 님이 찾아 공개했어요.` : '체포된 사람에게서 나왔어요.'}</small></li>`).join('')}</ul>` : ''}
      ${scene.missed.length ? `<ul class="df-list is-missed">${scene.missed.map((m) => `<li>✖ ${m.icon} ${esc(m.name)}<small>${ROOMS[m.room]}에 있었어요. ${m.held >= 0 ? `${esc(name(m.held))} 님이 찾고도 공개하지 않았어요.` : '아무도 찾지 못했어요.'}</small></li>`).join('')}</ul>` : ''}
      ${!scene.found.length && !scene.missed.length ? hint('이 장면에는 남은 증거가 없었어요.') : ''}</div>`;
  }
  const thieves = e.thieves.map((t) => {
    const x = whoOf(cast, t.seat);
    return `<li>${face(x)}<div><b>${ROLE_NAMES[t.role]} · ${esc(x?.name ?? '')}</b><small>${esc(t.motive)}</small><small>${t.day ? `${t.day}턴에 체포됐어요.` : '끝까지 붙잡히지 않았어요.'}</small></div></li>`;
  }).join('');
  return `<div class="df-movie">${eyebrow('사건의 전말')}<h2>${e.winner === 'town' ? '시민 팀 승리' : '대도 팀 승리'}</h2>
    <ul class="df-roster">${thieves}</ul>
    <p class="df-result">${e.missed ? `끝까지 발견되지 않은 증거가 <b>${e.missed}개</b> 있었어요. (전체 ${e.total}개)` : `증거 ${e.total}개를 모두 찾아냈어요!`}</p>
    ${e.awards.length ? `<h3>🏅 오늘의 상</h3><ul class="df-roster">${e.awards.map((a) => { const x = whoOf(cast, a.seat); return `<li>${face(x)}<div><b>${a.icon} ${a.title} · ${esc(x?.name ?? '')}</b><small>${esc(a.why)}</small></div></li>`; }).join('')}</ul>` : ''}
    ${e.secrets.length ? `<h3>🤫 시민들의 작은 비밀</h3><ul class="df-list">${e.secrets.map((s) => `<li><b>${esc(name(s.seat))}</b> ${esc(s.line)}<small>${s.out ? '게임 도중에 드러났어요.' : '끝까지 들키지 않았어요.'}</small></li>`).join('')}</ul>` : ''}
    ${e.goals.length ? `<h3>⭐ 개인 목표</h3><ul class="df-list">${e.goals.map((g) => `<li>${g.done ? '⭕' : '✖'} <b>${esc(name(g.seat))}</b> ${esc(g.text)}</li>`).join('')}</ul>` : ''}</div>`;
}

function finale(p: PublicState, hand: FileHand | undefined, cast: Who[], ui: FileUi) {
  const e = p.file!.ending;
  if (!e) return `<div class="df-movie"><h1>${esc(p.caption)}</h1><p>${esc(p.winReason)}</p></div>`;
  const total = fileFrames(p);
  const frame = Math.max(0, Math.min(total - 1, ui.frame));
  const mine = hand ? (hand.card.role >= 0 ? e.winner === 'mafia' : e.winner === 'town') : null;
  return `${mine == null ? '' : `<p class="df-result ${mine ? '' : 'is-lost'}">${mine ? '🎉 우리 팀이 이겼어요!' : '아쉽지만 이번에는 졌어요.'} 나는 <b>${hand!.card.roleName}</b>${josa(hand!.card.roleName, '이었/였')}어요.</p>`}
    ${sceneHtml(p, cast, frame)}
    <div class="df-steps">${Array.from({ length: total }, (_, i) => btn('frame', i, i === 0 ? '결과' : i === total - 1 ? '전말' : String(i), i === frame ? 'df-chosen' : '')).join('')}</div>
    <div class="df-pair">${frame > 0 ? btn('frame', frame - 1, '◀ 이전') : off('◀ 이전')}${frame < total - 1 ? btn('frame', frame + 1, '다음 ▶', 'df-primary') : off('끝')}</div>`;
}

// ───────────────────────── 폰 ─────────────────────────

function guide(p: PublicState) {
  const c = p.file!;
  return `<article class="df-guide"><h3>📖 이렇게 해요</h3><ol class="df-plan">
    <li><b>현장 조사</b> 방을 둘러보고 물건을 살펴봐요. 뭔가 있으면 정밀 조사로 꺼내요.</li>
    <li><b>토론</b> 증거를 보여 주고, 수첩을 견주어 보고, 물어봐요.</li>
    <li><b>지목</b> 가장 수상한 한 사람을 골라요. 가장 많이 지목된 사람을 심문해요. 모르겠으면 보류해요.</li>
    <li><b>심문 · 변론</b> 지목된 사람에게 묻고 마지막 말을 들어요.</li>
    <li><b>체포 투표</b> 찬성이 절반을 넘으면 체포해요. 딱 절반이면 증거와 어긋난 빨간 칸이 있어야 해요.</li></ol>
    <p>4턴 안에 일당 ${c.count}명을 모두 붙잡으면 시민 팀이, 한 명이라도 남으면 대도 팀이 이겨요.${c.count >= 3 ? ' 범인을 붙잡은 턴에는 한 번 더 지목할 수 있어요.' : ''}</p>
    <p>범인을 붙잡으면 주머니에서 남은 일당의 단서가 나와요. 시민도 저마다 작은 비밀을 숨기고 있으니, 말이 어긋난다고 모두 범인은 아니에요.</p></article>`;
}

export function diamondHtml(p: PublicState, self: PrivateState, ui: FileUi, now: number, host: boolean) {
  const c = p.file!;
  const hand = self.file;
  const cast = castOf(p);
  const ended = p.phase === 'ended';
  const solo = !!p.config.soloLevel;
  const leave = host ? '' : '<button type="button" class="df-leave" data-act="leave-game">나가기</button>';
  if (!hand)
    return `<div class="df df-shell"><section class="df-book"><header><strong>💎 자정의 다이아몬드</strong></header>
      <div class="df-scroll">${ended ? finale(p, undefined, cast, ui) : `<article><h2>지켜보는 중이에요</h2><p>이번 사건에는 자리가 없어요. 다음 판부터 함께할 수 있어요.</p></article>${feed(c, cast, p.day, 12)}`}</div>
      <footer>${leave}</footer></section></div>`;
  if (ended)
    return `<div class="df df-shell"><section class="df-book"><header><strong>💎 자정의 다이아몬드</strong><span>진실 공개</span></header>
      <div class="df-scroll" data-tab="end">${finale(p, hand, cast, ui)}</div>
      <footer>${solo ? '<button type="button" class="df-primary df-next" data-act="df-again">🔁 새 사건으로 한 판 더</button>' : '<small class="df-wait">방장이 다시 시작하면 새 사건이 열려요.</small>'}${leave}</footer></section></div>`;
  if (ui.intro < 3 && ui.id === c.id)
    return `<div class="df df-shell"><section class="df-book"><header><strong>💎 자정의 다이아몬드</strong><em class="df-clock"><span data-clock></span>초</em></header>
      <div class="df-scroll" data-tab="intro">${intro(p, hand, ui)}</div><footer>${leave}</footer></section></div>`;
  const free = active(p, hand.seat);
  const n = c.stage;
  const tabs: [number, string][] = [[TAB_NOW, n === 0 ? '🏠 저택' : '💬 지금'], [TAB_BOOK, '📒 수첩'], [TAB_ITEMS, '🎒 증거'], [TAB_PEOPLE, '🎩 인물']];
  if (hand.team) tabs.push([TAB_TEAM, '🤫 작전']);
  const tab = tabs.some(([t]) => t === ui.tab) ? ui.tab : TAB_NOW;
  const fresh = hand.bag.filter((it) => !it.handled).length;
  const nav = tabs.map(([t, label]) => btn('tab', t, label + (t === TAB_ITEMS && fresh ? `<em>${fresh}</em>` : ''), t === tab ? 'df-chosen' : '', `aria-pressed="${t === tab}"`)).join('');
  const body = tab === TAB_BOOK ? bookTab(p, hand, cast, ui) : tab === TAB_ITEMS ? itemsTab(p, hand, cast, ui) : tab === TAB_PEOPLE ? peopleTab(p, hand, cast, ui)
    : tab === TAB_TEAM && hand.team ? teamTab(p, hand, cast, ui) : nowTab(p, hand, cast, ui);
  const steps = STAGES.slice(0, 6).map((name, i) => `<span class="${i === n ? 'is-on' : i < n ? 'is-done' : ''}">${name}</span>`).join('');
  const ready = p.nextReady?.[hand.seat] === true;
  const alive = cast.filter((x) => x.free).length;
  const agreed = cast.filter((x) => x.free && p.nextReady?.[x.seat]).length;
  const canNext = free && (n === 0 || n === 1 || n === 3 || n === 4);
  const next = canNext
    ? `<button type="button" class="df-next ${ready ? 'df-chosen' : 'df-primary'}" data-act="agree-next" aria-pressed="${ready}">${solo ? (ready ? '넘어가는 중…' : '다 했어요 ▶') : `${ready ? '✔ ' : ''}다음으로 ${agreed}/${alive}`}</button>`
    : `<small class="df-wait">${!free ? '지켜보는 중이에요.' : n === 2 || n === 5 ? '모두 고르면 바로 넘어가요.' : '결과를 확인해요.'}</small>`;
  const dark = c.dark > now;
  return `<div class="df df-shell ${dark ? 'df-dark' : ''}"><section class="df-book">
    <header><strong>💎 ${p.day}턴 · ${TURN_TITLES[Math.min(3, p.day - 1)]}</strong><span class="df-me">${face(whoOf(cast, hand.seat), 'is-tiny')}${esc(hand.card.title)} · ${hand.card.roleName}</span><em class="df-clock"><span data-clock></span>초</em></header>
    <div class="df-stage">${steps}</div>
    <nav>${nav}</nav>
    <div class="df-scroll" data-tab="${tab}">
      ${dark ? '<p class="df-alert">🕯 갑자기 불이 꺼졌어요! 어둠 속에서 누군가 무언가를 옮겼어요.</p>' : ''}
      ${ui.msg ? `<p class="df-alert df-msg" role="status">${esc(ui.msg)}</p>` : ''}
      ${free ? pendingCard(hand, cast) : ''}
      ${ui.tool === T_GUIDE ? guide(p) : ''}
      ${body}
    </div>
    <footer>${btn('tool', T_GUIDE, '❔', 'df-help ' + (ui.tool === T_GUIDE ? 'df-chosen' : ''), 'aria-label="놀이 방법"')}${next}${leave}</footer>
  </section></div>`;
}

// ───────────────────────── TV ─────────────────────────

export function fileWall(p: PublicState, now = Date.now()) {
  const c = p.file!;
  const cast = castOf(p);
  const name = nameIn(cast);
  if (p.phase === 'ended') {
    const total = fileFrames(p);
    const frame = Math.max(0, Math.min(total - 1, Math.floor((now - (p.phaseAt ?? now)) / FRAME_MS)));
    return `<div class="df tv-file is-end">${c.ending ? sceneHtml(p, cast, frame) : `<h1>${esc(p.caption)}</h1><p>${esc(p.winReason)}</p>`}
      <p class="df-legend">${frame + 1} / ${total}</p></div>`;
  }
  const n = c.stage;
  const cells = publicTable(c, name);
  const since = now - (p.phaseAt ?? now);
  const opening = p.day === 1 && n === 0 && since < 26000;
  const table = `<div class="df-tablewrap"><table class="df-table is-tv"><thead><tr><th></th>${SLOTS.map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${cast.map((x) =>
    `<tr class="${x.free ? '' : 'is-out'}"><th><span class="df-rowhead">${face(x, 'is-tiny')}<span>${esc(x.name)}</span></span></th>${(cells[x.seat] ?? []).map((cell) =>
      `<td><span class="df-cell c${cell.state}"><i>${DOTS[cell.state]}</i><span>${cell.said >= 0 ? ROOMS[cell.said] : '?'}</span></span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const evidence = c.found.length
    ? `<ul class="df-evidence">${c.found.slice(-8).map((f) => `<li class="${f.fake ? 'is-fake' : ''}"><i>${f.icon}</i>${esc(f.name)}${f.fake ? ' (가짜)' : ''}</li>`).join('')}</ul>`
    : '';
  const arrests = c.arrests.length
    ? `<p class="df-legend">⛓ ${c.arrests.map((a) => `${esc(name(a.seat))} (${a.role >= 0 ? ROLE_NAMES[a.role] : '시민'})`).join(' · ')}</p>`
    : '';
  const suspect = n >= 3 && n <= 5 ? suspectCard(p, cast) : '';
  return `<div class="df tv-file ${c.dark > now ? 'df-dark' : ''}">
    <header><strong>💎 자정의 다이아몬드</strong><span>${p.day}턴 · ${TURN_TITLES[Math.min(3, p.day - 1)]} · <b>${STAGES[n]}</b></span><em class="df-clock"><span data-clock></span>초</em></header>
    ${opening ? `<div class="df-intro">${still(since < 13000 ? 0 : 1)}${OPENING.map((line) => `<p>${line}</p>`).join('')}</div>` : ''}
    ${n === 0 ? mapHtml(p, cast, -1, false) : suspect}
    ${feed(c, cast, p.day, n === 0 ? 3 : 5)}
    ${evidence}${table}
    <p class="df-legend">🟢 증거로 확인 · 🟡 본인의 말 · 🔴 어긋남 · ⚪ 모름 · 일당 ${c.count}명 가운데 ${c.arrests.filter((a) => a.role >= 0).length}명 체포</p>${arrests}
  </div>`;
}

/** 지목과 투표는 표를 넣는 소리를 낸다. */
export function fileBallot(code: number): boolean {
  const fam = K.familyOf(code);
  return fam === K.NOMINATE || fam === K.VOTE;
}

/** 결말 한 장면을 보여 주는 시간. */
export const FRAME_MS = 9000;
