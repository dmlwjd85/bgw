import './style.css';
import '../detective/perfect.css';
import { badgeState, recordPicture } from '../detective/perfect.js';
import medal from '../detective/perfect.webp';
import { pageHref } from '../../../shared/app-shell.js';
import { fullButton, setupFullscreen } from '../../../shared/fullscreen.js';
import { createScene } from './scene.js';
import { createSound } from './sound.js';
import { afterSoloResult, beforeSoloStart, initBreakAds } from '../../../shared/ads/breaks.js';
import { rooms, themes } from './rooms/index.js';
import { LOOP, STAGES, ANSWER_TIME, LIVES, NIGHTS, DEEP_OPENS, darkness, topScore, progress, newGame, tick, buzz, point, next, oddity, tonight, hiding, lastOfNight, timeLeft, sceneTime, points, pages, seen, caught, isLocked, winners } from './rules.js';

const base = import.meta.env.BASE_URL + 'mansion/';
const tickets = window.bichumThemes;

initBreakAds();
const themeKey = () => themeOf(room).id + (players === 1 ? '' : '-party');
const fee = () => tickets?.paid ? (tickets.left(themeKey()) ? ' · 추가 차감 없음' : ' · 1코인') : '';
let entering = false;
async function enterTheme(go) {
  if (!tickets) return go();
  if (entering || scene?.room !== room) return;
  entering = true;
  try {
    if (await tickets.begin(themeKey(), themeOf(room).name)) go();
  } catch (e) {
    announce('테마를 확인해 주세요', e.message);
  } finally { entering = false; }
}
const colors = ['#e5484d', '#4f9cf0', '#f2b134', '#46b47a', '#b07be8', '#ef7fb0'];
const names = ['빨강', '파랑', '노랑', '초록', '보라', '분홍'];
const nights = ['첫째 밤', '둘째 밤', '셋째 밤', '넷째 밤', '마지막 밤'];
const app = document.getElementById('app');
app.innerHTML = `<div class="stage"><div class="side left"></div>
<div class="frame"><canvas aria-label="움직이는 그림"></canvas><i class="ring" hidden></i><i class="miss" hidden></i></div>
<div class="side right"></div><div class="hud"></div><div class="dusk" aria-live="polite"></div><div class="panel"></div></div>`;
const $ = (s) => app.querySelector(s);
const [stage, frame, canvas, ring, missMark, hud, dusk, panel] = ['.stage', '.frame', 'canvas', '.ring', '.miss', '.hud', '.dusk', '.panel'].map($);

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem('mansion-' + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('mansion-' + key, JSON.stringify(value));
    } catch {}
  },
};

let badges = store.get('perfect-v1', {});
let celebrating = false;
function recordRoom(lives, cleared) {
  const theme = themeOf(room);
  const target = { key: theme.id, size: theme.rooms.length, index: theme.rooms.indexOf(room) };
  const next = recordPicture(badges, target, lives, cleared);
  if (next === badges) return;
  celebrating = next[target.key] === true;
  badges = next;
  store.set('perfect-v1', badges);
}
function badgeLine(theme) {
  if (!tickets || players !== 1) return '';
  const { earned, count, size } = badgeState(badges, theme.id, theme.rooms.length);
  const fresh = celebrating && screen === 'end';
  const left = tickets.left(theme.id);
  const detail = earned ? theme.name + '에서 촛불 3개를 모두 지켰어요!'
    : left && left < LIVES ? '다음에 촛불 3개로 다시 도전해요.'
      : '촛불을 지키며 열 곳의 다섯 밤을 모두 해결해요.';
  return `<div class="medal-line${earned ? ' collected' : ''}${fresh ? ' celebrate' : ''}" role="status">
    <img src="${medal}" alt="" class="detective-medal">
    <div><b>완벽한 탐정${fresh ? ' 배지 획득!' : earned ? ' 배지 획득' : ' 도전'}</b><small>${detail}</small></div>
    ${fresh ? '' : `<strong>${count}/${size}</strong>`}</div>`;
}

let screen = 'title'; // title → calm(평소 모습) → play → end. album(수첩) → peek(다시 보기)
let game = null;
let room = rooms.find((r) => r.id === store.get('room', '')) ?? rooms[0];
const themeOf = (r) => themes.find((t) => t.rooms.includes(r));
let players = store.get('players', 1);
let sound = store.get('sound', true);
let clock = 0; // 제목·평소 모습에서 흐르는 시간
let shown = 0; // 정답 화면에서 흐른 시간
let depth = 0.45; // 지금 화면이 어두운 정도
let view = [640, 360, 1];
let scene = null;
let fresh = []; // 이번 판에 새로 풀린 이야기
let news = []; // 이번 판에 처음 찾은 이상한 점
let peeked = null; // 수첩에서 다시 보는 이상한 점

const audio = createSound(base + 'sfx/');
audio.toggle(sound);
const fx = (name, volume = 0.7) => audio.play(name, volume);
addEventListener('pointerdown', audio.unlock, true);
addEventListener('keydown', audio.unlock, true);
document.addEventListener('visibilitychange', () => audio.hide(document.hidden));

/** 방마다 지금까지 풀린 이야기 */
const readPages = (r) => store.get('pages-' + r.id, r.story.map(() => false));
const solved = () => themeOf(room).rooms.every((r) => readPages(r).every(Boolean));
/** 장소마다 지금까지 찾은 이상한 점 */
const readFound = (r) => store.get('found-' + r.id, []).filter((id) => r.oddities.some((o) => o.id === id));
const canDeep = (r) => readFound(r).length >= DEEP_OPENS;
const isDeep = (r) => canDeep(r) && store.get('deep-' + r.id, false);
const ranks = [[50, '의 주인'], [35, ' 전문가'], [20, '밤눈 탐정'], [10, '눈 밝은 탐정'], [0, '초보 탐정']];
const rank = (n) => ranks.find(([least]) => n >= least).map((v, i) => (i && n >= 35 ? themeOf(room).place + v : v))[1];
const ahead = (r) => {
  const n = readFound(r).length,
    all = r.oddities.length;
  if (n >= all) return '이곳의 이상한 일을 모두 찾았어요.';
  if (n < DEEP_OPENS) return `${DEEP_OPENS - n}가지를 더 찾으면 깊은 밤이 열려요.`;
  const next = ranks.map(([least]) => least).filter((v) => v > n).at(-1);
  return `${next - n}가지를 더 찾으면 ‘${rank(next)}’가 돼요.`;
};
const meter = (r) => `<span class="meter" style="--n:${readFound(r).length / r.oddities.length}"></span>`;

// ---- 크기: 세로로 든 휴대폰에서도 그림이 크게 보이도록 놀이 중에는 화면을 눕힌다
function layout() {
  const W = innerWidth,
    H = innerHeight;
  const playing = screen === 'calm' || screen === 'play' || screen === 'peek';
  const turn = playing && H > W;
  const [w, h] = turn ? [H, W] : [W, H];
  stage.className = `stage ${screen}${turn ? ' turn' : ''}${players > 1 && screen !== 'peek' ? ' many' : ''}`;
  stage.style.width = w + 'px';
  stage.style.height = h + 'px';
  const side = playing && screen !== 'peek' && players > 1 ? Math.max(84, Math.min(170, w * 0.115)) : 0;
  stage.style.setProperty('--side', side + 'px');
  const fw = playing ? Math.min(w - side * 2, (h * 16) / 9) : Math.max(w, (h * 16) / 9);
  frame.style.width = fw + 'px';
  frame.style.height = (fw * 9) / 16 + 'px';
}
addEventListener('resize', layout);

// ---- 전체 화면. 누름은 shared/fullscreen.js가 받고, 여기서는 단추의 글자만 바꾼다
setupFullscreen();
const onFull = () => {
  layout();
  paint();
};
for (const name of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(name, onFull);

// ---- 화면
let page = 0; // 수첩에서 보던 자리
function go(to) {
  if (screen === 'album') page = to === 'peek' ? panel.scrollTop : 0;
  screen = to;
  pasting++;
  delete stage.dataset.pasting;
  layout();
  paint();
  panel.scrollTop = to === 'album' ? page : 0;
}
const diary = (r, news = []) => {
  const open = readPages(r);
  return `<section class="diary"><h3>${r.diary}</h3><ol>${r.story
    .map((line, i) => (open[i] ? `<li${news.includes(i) ? ' class="new"' : ''}>${line}</li>` : `<li class="smudge" aria-label="번져서 읽을 수 없는 줄"><i style="width:${62 + ((i * 17) % 30)}%"></i></li>`))
    .join('')}</ol>${open.every(Boolean) ? '' : '<p>하룻밤의 이상한 일을 모두 찾으면 한 줄을 읽을 수 있어요.</p>'}</section>`;
};
function paint() {
  panel.classList.remove('high');
  const full = document.fullscreenElement || document.webkitFullscreenElement;
  const soundButton = `<button class="quiet" data-do="sound">소리 ${sound ? '켬' : '끔'}</button>${fullButton(
    'quiet icon', `<span>${full ? '전체 화면 끄기' : '전체 화면'}</span>`
  )}`;
  const g = game,
    theme = themeOf(room);
  if (screen === 'title') {
    hud.innerHTML = `<a class="quiet" href="${pageHref('../lens/')}">한눈탐정</a>${soundButton}`;
    panel.innerHTML = `<div class="fit"><h1>수상한 그림 찾기</h1><p class="lead">${solved() ? theme.secret[0] : '살아 움직이는 그림에서 이상한 일을 찾아요'}</p>
      ${themeTabs()}
      ${badgeLine(theme)}
      <div class="rooms" role="group" aria-label="${theme.name}의 어디로 갈까요?">${theme.rooms
        .map((r, i) => `<button data-room="${r.id}" aria-pressed="${r === room}"><b>${tickets && players === 1 && badgeState(badges, theme.id, theme.rooms.length).done.has(i) ? '✓ ' : ''}${r.name}</b><small>찾은 것 ${readFound(r).length}/${r.oddities.length}</small>${meter(r)}</button>`)
        .join('')}</div>
      <div class="count" role="group" aria-label="몇 명이서 할까요?">${[1, 2, 3, 4, 5, 6]
        .map((n) => `<button data-players="${n}" aria-pressed="${n === players}">${n === 1 ? '혼자' : n + '명'}</button>`)
        .join('')}</div>
      ${canDeep(room) ? `<div class="depth" role="group" aria-label="어느 밤에 갈까요?">${[['보통 밤', false], ['깊은 밤', true]].map(([n, v]) => `<button data-deep="${v}" aria-pressed="${isDeep(room) === v}">${n}</button>`).join('')}</div>` : ''}
      ${tickets ? `<p class="ticket-info">${players === 1 ? '촛불 ' + (tickets.left(themeKey()) || LIVES) + '개 · 다 쓸 때까지 같은 테마에서 계속 도전' : '여러 명은 한 판에 다섯 밤을 함께 해요.'}</p>` : ''}
      <button class="main" data-do="calm">${room.go ?? `${room.name}에 들어가기`}${fee()}</button>
      <button class="plain" data-do="album">탐정 수첩 보기</button>
      <p class="how">${
        players === 1
          ? `이상한 곳을 바로 누르세요. 틀리면 촛불이 하나 꺼져요. 촛불은 ${LIVES}개예요.`
          : `화면 하나를 둘러싸고 해요. 먼저 '찾았다!'를 누르고 ${ANSWER_TIME}초 안에 그곳을 짚으세요. 틀리면 한 바퀴를 쉬어요.`
      } 빨리 찾을수록 점수가 커요. 아주 천천히 변하니 다른 곳을 보다가 다시 돌아와 보세요.</p></div>`;
  }
  if (screen === 'album') {
    const got = new Set(readFound(room));
    hud.innerHTML = `<button class="quiet" data-do="title">처음으로</button>${soundButton}`;
    panel.innerHTML = `<div class="album"><h2>탐정 수첩</h2>
      ${themeTabs()}
      <div class="rooms" role="group" aria-label="어느 장소를 볼까요?">${theme.rooms.map((r) => `<button data-page="${r.id}" aria-pressed="${r === room}"><b>${r.name}</b><small>찾은 것 ${readFound(r).length}/${r.oddities.length}</small>${meter(r)}</button>`).join('')}</div>
      <p class="rank"><b>${rank(got.size)}</b> ${ahead(room)}</p>
      <ul class="cards">${[1, 2, 3]
        .flatMap((level) => room.oddities.filter((o) => o.level === level))
        .map((o) => (got.has(o.id) ? `<li><button data-peek="${o.id}"><canvas width="184" height="138" data-thumb="${o.id}"></canvas><b>${o.name}</b>${stars(o)}</button></li>` : `<li class="unknown"><span>?</span><b>아직 못 찾았어요</b>${stars(o)}</li>`))
        .join('')}</ul></div>`;
    void thumbs();
  }
  if (screen === 'peek') {
    const o = peeked;
    hud.innerHTML = `<button class="quiet" data-do="album">수첩으로</button><span class="gap"></span>${soundButton}`;
    panel.classList.toggle('high', place(o).high);
    panel.innerHTML = `<div class="card"><div><small>이상한 ${o.kind}</small><h2>${o.name}</h2><p>${o.text}</p></div><div class="after">${stars(o)}<button class="main" data-do="album">다 봤어요</button></div></div>`;
  }
  if (screen === 'calm') {
    hud.innerHTML = `<button class="quiet" data-do="quit">나가기</button><span class="track"><i></i></span>${soundButton}`;
    panel.innerHTML = '<button class="main" data-do="begin">다 봤어요</button>';
  }
  if (screen === 'play') {
    const marks = tonight(g);
    hud.innerHTML = `<button class="quiet" data-do="quit">나가기</button><span class="round">${nights[g.night]}</span>${
      marks.length > 1 ? `<span class="marks" aria-label="이상한 곳 ${marks.length}군데 가운데 ${marks.filter((v) => v !== null).length}군데 확인">${marks.map((v) => `<i class="${v === null ? '' : v < 0 ? 'lost' : 'got'}"></i>`).join('')}</span>` : ''
    }<span class="time" role="img" aria-label="남은 시간">${Array.from({ length: STAGES }, (_, i) => `<i data-point="${i + 1}"><b></b></i>`).join('')}</span><span class="worth"></span>${
      g.solo ? `<span class="lives" aria-label="남은 촛불 ${g.lives}개">${Array.from({ length: LIVES }, (_, i) => `<i class="${i < g.lives ? '' : 'out'}"></i>`).join('')}</span>` : ''
    }${soundButton}`;
    if (g.phase === 'reveal') {
      const o = oddity(g, g.target);
      const over = g.solo && g.lives <= 0;
      const rest = !over && !lastOfNight(g);
      const label = over || (!rest && g.night + 1 >= NIGHTS) ? '결과 보기' : rest ? (g.by < 0 ? '나머지 보기' : '하나 더 찾기') : '다음 밤으로';
      const line = pages(g)[g.night] ? room.story[g.night] : '';
      panel.classList.toggle('high', place(o).high);
      const who = g.by < 0 ? '아무도 못 찾았어요' : g.solo ? `${Math.max(1, Math.round(g.clock - g.since))}초 만에 찾았어요 +${g.gain}점` : `${names[g.by]} +${g.gain}점`;
      const first = g.by >= 0 && !readFound(room).includes(o.id);
      panel.innerHTML = `<div class="card" ${g.by >= 0 && !g.solo ? `style="--c:${colors[g.by]}"` : ''}><div><small>이상한 ${o.kind}${first ? '<i class="new">처음 찾았어요</i>' : ''}</small><h2>${o.name}</h2><p>${o.text}</p>${line ? `<q>${line}</q>` : ''}</div><div class="after"><b>${who}</b><button class="main" data-do="next">${label}</button></div></div>`;
    } else if (g.phase === 'answer') {
      panel.innerHTML = `<div class="note ask" style="--c:${colors[g.by]}"><b>${names[g.by]}, 이상한 곳을 짚으세요</b><span class="left"></span></div>`;
    } else panel.innerHTML = '';
    paintSides();
  } else app.querySelectorAll('.side').forEach((s) => (s.innerHTML = ''));
  if (screen === 'end') {
    hud.innerHTML = `<button class="quiet" data-do="quit">처음으로</button>${soundButton}`;
    const total = g.scores[0];
    const win = winners(g);
    const other = [...theme.rooms, ...(theme.rooms.length > 1 ? [] : rooms)].filter((r) => r !== room).sort((a, b) => readFound(a).length - readFound(b).length)[0];
    const mine = caught(g).map((id) => room.oddities.find((o) => o.id === id));
    const all = pages(g).every(Boolean);
    panel.innerHTML = `<div class="fit final"><h2>${
      g.solo
        ? all ? '다섯 밤의 이상한 일을 모두 찾았어요' : g.lives <= 0 ? '촛불이 모두 꺼졌어요' : `이상한 일 ${g.found}가지를 찾았어요`
        : win.length === 0 ? `${theme.place}이 이겼어요` : win.length === 1 ? `${names[win[0]]} 승리` : `${win.map((i) => names[i]).join(', ')} 공동 승리`
    }</h2>${badgeLine(theme)}${
      g.solo
        ? `<p class="total">${total}<small>점 / ${topScore(g)}점</small></p><p>가장 높은 점수 ${store.get(best(g), 0)}점</p>`
        : `<ol class="scores">${g.scores
            .map((v, i) => ({ v, i }))
            .sort((a, b) => b.v - a.v)
            .map(({ v, i }) => `<li style="--c:${colors[i]}"><span>${names[i]}</span><b>${v}점</b></li>`)
            .join('')}</ol>`
    }<section class="haul"><h3>${news.length ? `처음 찾은 것 ${news.length}가지` : '이번에 찾은 것'}</h3>${
      mine.length ? `<ul class="cards">${mine.map((o) => `<li><button data-peek="${o.id}"><canvas width="184" height="138" data-thumb="${o.id}"></canvas>${news.includes(o.id) ? '<i class="new">새로</i>' : ''}<b>${o.name}</b></button></li>`).join('')}</ul>` : '<p>하나도 못 찾았어요. 다른 곳을 보다가 다시 돌아와 보세요.</p>'
    }<p class="rank"><b>${readFound(room).length}/${room.oddities.length}</b> ${ahead(room)}</p></section>${diary(room, fresh)}${solved() ? `<p class="secret">${theme.secret[1]}</p>` : ''}
    <div class="ways"><button class="main" data-do="again">다시 하기${fee()}</button><button class="plain" data-do="album">탐정 수첩</button><button class="plain" data-room="${other.id}">${other.name} 가기</button></div></div>`;
    void thumbs();
  }
}
/** 테마 고르기. 누르면 그 테마에서 마지막으로 보던 장소로 간다 */
const themeTabs = () =>
  `<div class="themes" role="group" aria-label="어느 테마에서 찾을까요?">${themes
    .map((t) => {
      const all = t.rooms.reduce((n, r) => n + r.oddities.length, 0),
        got = t.rooms.reduce((n, r) => n + readFound(r).length, 0);
      return `<button data-theme="${t.id}" aria-pressed="${t === themeOf(room)}"><b>${tickets && badges[t.id] === true ? `<img class="room-medal" src="${medal}" alt="완벽한 탐정 배지 획득">` : ''}${t.name}</b><small>찾은 것 ${got}/${all}</small></button>`;
    })
    .join('')}</div>`;
const stars = (o) => `<span class="stars" aria-label="어려움 ${o.level}">${'★'.repeat(o.level)}</span>`;
const best = (g) => `best-${room.id}${g.deep ? '-deep' : ''}`;
/** 수첩에 붙일 작은 그림. 무대에 한 장씩 그려서 오려 붙인다 */
let pasting = 0;
async function thumbs() {
  const turn = ++pasting,
    where = room;
  const slots = [...panel.querySelectorAll('[data-thumb]')].map((c) => ({ c, o: where.oddities.find((o) => o.id === c.dataset.thumb) }));
  if (!slots.length) return;
  stage.dataset.pasting = 'true';
  try {
    if (scene.room !== where) await enter(where.id);
    await scene.ready(where, slots.map(({ o }) => o.id));
  } catch {
    return;
  }
  for (const { c, o } of slots) {
    await new Promise(requestAnimationFrame);
    if (turn !== pasting || scene.room !== where) return;
    const z = Math.max(o.rx > 400 ? 2.6 : 1, Math.min(5, 720 / (o.ry * 2.5), 960 / (o.rx * 2.5))), // 끝에서 끝까지 달리는 것은 가운데를 지날 때를 가까이 찍는다
      x = Math.max(480 / z, Math.min(1280 - 480 / z, o.x)),
      y = Math.max(360 / z, Math.min(720 - 360 / z, o.y));
    scene.draw(o.at ? (o.at[0] + o.at[1]) / 2 : 2.3, [{ id: o.id, k: 1 }], 0.15, [x, y, z]);
    const h = canvas.height,
      w = (h * 4) / 3;
    c.getContext('2d').drawImage(canvas, (canvas.width - w) / 2, 0, w, h, 0, 0, c.width, c.height);
  }
  scene.draw(2.3, [], 0.45);
  delete stage.dataset.pasting;
}
function paintSides() {
  const g = game;
  if (g.solo) return;
  const cell = (i) => {
    const locked = isLocked(g, i);
    return `<button class="buzz" data-buzz="${i}" style="--c:${colors[i]}" ${g.phase !== 'watch' || locked ? 'disabled' : ''} data-on="${g.by === i}">
      <span>${locked ? '쉬는 중' : '찾았다!'}</span><b>${g.scores[i]}</b></button>`;
  };
  const all = [...Array(g.players).keys()];
  $('.side.left').innerHTML = all.filter((i) => i % 2 === 0).map(cell).join('');
  $('.side.right').innerHTML = all.filter((i) => i % 2 === 1).map(cell).join('');
}
/** 그림 위에 잠깐 떠오르는 글 */
function announce(title, more = '') {
  dusk.innerHTML = `<b>${title}</b>${more && `<span>${more}</span>`}`;
  hush();
  dusk.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], more ? 2800 : 1900);
}
const hush = () => dusk.getAnimations().forEach((a) => a.cancel());
/** 정답을 크게 보여 줄 자리. 설명 칸을 아래에 둘지 위에 둘지 덜 가리는 쪽으로 고른다. */
function place(o) {
  const H = stage.offsetHeight,
    h = frame.offsetHeight,
    unit = h / 720,
    top = (H - h) / 2;
  const roof = Math.max(0, (52 - top) / unit); // 위쪽 단추 줄
  const low = Math.min(720, (H - 164 - top) / unit), // 아래 칸의 윗선
    high = Math.max(0, (204 - top) / unit); // 위 칸의 아랫선
  const z = Math.max(1, Math.min(2.4, (low - roof) / 2.1 / o.ry, 520 / o.rx));
  const look = (from, to) => {
    const y = Math.max(360 / z, Math.min(720 - 360 / z, o.y - ((from + to) / 2 - 360) / z));
    const at = (o.y - y) * z + 360;
    return { goal: [Math.max(640 / z, Math.min(1280 - 640 / z, o.x)), y, z], hidden: Math.max(0, from - (at - o.ry * z)) + Math.max(0, at + o.ry * z - to) };
  };
  const a = look(roof, low),
    b = look(high, 720);
  return b.hidden < a.hidden - 8 ? { ...b, high: true } : { ...a, high: false };
}
function set(to) {
  const from = game;
  game = to;
  if (to === from) return;
  if (tickets && from && to.solo && to.lives < from.lives) {
    recordRoom(to.lives, false);
    tickets.lose(themeKey(), to.lives);
  }
  const wrong = to.miss && to.miss !== from?.miss;
  if (wrong) {
    missMark.hidden = false;
    missMark.style.left = (to.miss.x / 1280) * 100 + '%';
    missMark.style.top = (to.miss.y / 720) * 100 + '%';
    missMark.getAnimations().forEach((a) => a.cancel());
    missMark.animate([{ opacity: 1, scale: 1.4 }, { opacity: 1, scale: 1, offset: 0.2 }, { opacity: 0, scale: 1 }], 900).onfinish = () => (missMark.hidden = true);
    fx('door', 0.6);
  }
  const turned = !from || to.phase !== from.phase || to.target !== from.target;
  if (from && turned) {
    if (to.phase === 'answer') fx('slam', 0.5);
    if (to.phase === 'reveal') {
      shown = 0;
      hush();
      if (to.by >= 0) fx('solved');
    }
    if (from.phase === 'answer' && to.phase === 'watch' && !wrong) fx('door', 0.6);
  }
  if (!from || to.night !== from.night) announce(nights[to.night], tonight(to).length > 1 ? '오늘 밤은 두 곳이 이상해요' : '');
  if (turned || to.night !== from.night || to.lives !== from.lives) paint();
}
function begin() {
  celebrating = false;
  const g = newGame(room, players, crypto.getRandomValues(new Uint32Array(1))[0], { recent: store.get('recent-' + room.id, []), found: readFound(room), deep: isDeep(room) });
  if (tickets && g.solo) g.lives = tickets.left(themeKey()) || LIVES;
  news = [];
  void scene.ready(room, g.nights.flat().map((i) => room.oddities[i].id)).catch(() => {}); // 첫 변화가 시작되기 전에 받아 둔다
  game = null;
  screen = 'play';
  layout();
  set(g);
}
/** 찾은 것을 바로 수첩에 적는다. 판을 끝내지 않고 나가도 남는다 */
function keep(g) {
  const old = readFound(room),
    add = caught(g).filter((id) => !old.includes(id));
  if (!add.length) return;
  news.push(...add);
  store.set('found-' + room.id, [...old, ...add]);
}
function finish(g) {
  game = g;
  if (tickets && !g.solo) tickets.lose(themeKey(), 0);
  if (!tickets || !g.solo || g.lives === 0) globalThis.dispatchEvent?.(new Event('bichum:finish'));
  // 혼자 하기 판이 끝난 결과 화면 뒤에서만 전면 광고를 살핀다
  if (g.solo && !tickets) void afterSoloResult({ solo: true });
  view = [640, 360, 1];
  store.set('recent-' + room.id, seen(g));
  if (g.solo) store.set(best(g), Math.max(store.get(best(g), 0), g.scores[0]));
  const old = readPages(room),
    now = pages(g);
  if (tickets && g.solo) recordRoom(g.lives, now.every(Boolean));
  fresh = now.flatMap((v, i) => (v && !old[i] ? [i] : []));
  store.set('pages-' + room.id, old.map((v, i) => v || now[i]));
  go('end');
}
/** 방을 바꾼다. 그림이 다 올 때까지는 지금 방이 그대로 보인다. */
async function enter(id) {
  room = rooms.find((r) => r.id === id);
  store.set('room', id);
  store.set('room-' + themeOf(room).id, id);
  audio.enter(room);
  const want = room;
  stage.dataset.busy = 'true';
  try {
    await scene.load(want);
  } catch (e) {
    fail(e);
  }
  if (room !== want) return;
  delete stage.dataset.busy;
}
const actions = {
  sound() {
    sound = !sound;
    store.set('sound', sound);
    audio.toggle(sound);
    paint();
  },
  async calm() {
    if (scene?.room !== room) return;
    // 혼자 하기 새 판을 열기 전에 하루 무료 판수를 확인한다
    if (players === 1 && !tickets && !(await beforeSoloStart({ solo: true }))) return;
    return enterTheme(() => {
      clock = 0;
      fx('start', 0.5);
      go('calm');
      announce(`평소의 ${room.name}`, '무엇이 어떻게 움직이는지 봐 두세요');
    });
  },
  begin,
  quit() {
    if (game) keep(game);
    game = null;
    peeked = null;
    view = [640, 360, 1];
    ring.hidden = true;
    hush();
    go('title');
  },
  again: async () => {
    if (players === 1 && !tickets && !(await beforeSoloStart({ solo: true }))) return;
    return enterTheme(begin);
  },
  title: () => actions.quit(),
  album() {
    peeked = null;
    ring.hidden = true;
    view = [640, 360, 1];
    game = null;
    go('album');
  },
  next() {
    // 정답을 다 본 다음에 수첩에 적는다. 그래야 '처음 찾았어요'가 보인다
    keep(game);
    const g = next(game);
    ring.hidden = true;
    if (g.phase === 'end') finish(g);
    else set(g);
  },
};
app.addEventListener('click', (e) => {
  if (entering) return;
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.players) {
    players = +b.dataset.players;
    store.set('players', players);
    layout();
    paint();
  } else if (b.dataset.theme) {
    const t = themes.find((v) => v.id === b.dataset.theme);
    if (t === themeOf(room)) return;
    const to = t.rooms.find((r) => r.id === store.get('room-' + t.id, '')) ?? t.rooms[0];
    pasting++;
    if (screen === 'album') room = to;
    else void enter(to.id);
    paint();
  } else if (b.dataset.room) {
    if (b.dataset.room !== room.id) void enter(b.dataset.room);
    if (screen === 'end') actions.quit();
    else paint();
  } else if (b.dataset.deep) {
    store.set('deep-' + room.id, b.dataset.deep === 'true');
    paint();
  } else if (b.dataset.page) {
    room = rooms.find((r) => r.id === b.dataset.page);
    pasting++;
    paint();
  } else if (b.dataset.peek) {
    game = null;
    peeked = room.oddities.find((o) => o.id === b.dataset.peek);
    shown = 0;
    view = [640, 360, 1];
    fx('door', 0.4);
    go('peek');
  } else if (b.dataset.do) actions[b.dataset.do]();
});
// '찾았다!'는 손을 대는 순간 멈춰야 공평하다.
app.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-buzz]');
  if (b && game) set(buzz(game, +b.dataset.buzz));
});
addEventListener('keydown', (e) => {
  if (screen === 'play' && !e.repeat && /^[1-6]$/.test(e.key)) set(buzz(game, +e.key - 1));
});
canvas.addEventListener('pointerdown', (e) => {
  if (screen !== 'play') return;
  // offsetX·Y는 화면을 눕혀도 그림 기준으로 나온다.
  set(point(game, (e.offsetX / canvas.clientWidth) * 1280, (e.offsetY / canvas.clientHeight) * 720));
});

// ---- 다시 보여 주기
const mark = (o, k) => ({ id: o.id, k });
/** 일어나는 때가 있으면 그때만 되풀이하고, 천천히 변하는 것은 빨리감기로 보여 준다. */
function replay(o, dt) {
  shown += dt;
  const [from, to] = o.at || [0, LOOP];
  const a = o.at ? from - 0.8 : 0,
    span = o.at ? to - from + 1.6 : LOOP;
  const s = shown % 6.6,
    x = Math.max(0, Math.min(1, (s - 0.6) / 2.8, (6.6 - s) / 0.7));
  return { time: (a + (shown % span) + LOOP) % LOOP, list: [mark(o, o.always ? 1 : x * x * (3 - 2 * x))], goal: place(o).goal };
}
function glide(goal, dt) {
  const speed = 1 - Math.exp(-dt * 6);
  view = view.map((v, i) => v + (goal[i] - v) * speed);
}
/** 이상한 곳을 둘러싼 고리 */
function circle(o) {
  const [cx, cy, z] = view;
  ring.hidden = false;
  Object.assign(ring.style, {
    left: (((o.x - cx) * z) / 1280 + 0.5) * 100 + '%',
    top: (((o.y - cy) * z) / 720 + 0.5) * 100 + '%',
    width: ((o.rx * 2 * z) / 1280) * 100 + '%',
    height: ((o.ry * 2 * z) / 720) * 100 + '%',
  });
}

// ---- 매 장면
let before = 0;
let lockKey = '';
function step(now) {
  requestAnimationFrame(step);
  const dt = Math.min(0.1, (now - before) / 1000);
  before = now;
  if (document.hidden || !scene) return;
  const dim = screen === 'play' ? darkness(game) : screen === 'calm' ? 0 : 0.45;
  if (screen === 'album' || screen === 'end') return audio.follow(0, [], 0.25); // 수첩의 작은 그림을 그리는 동안에는 무대를 쓰지 않는다
  depth += (dim - depth) * (1 - Math.exp(-dt * 1.8));
  if (screen === 'peek') {
    const s = replay(peeked, dt);
    glide(s.goal, dt);
    scene.draw(s.time, s.list, depth, view);
    audio.follow(s.time, s.list, 1);
    return circle(peeked);
  }
  if (screen !== 'play') {
    clock += dt;
    if (screen === 'calm') {
      const bar = $('.track i');
      if (bar) bar.style.transform = `scaleX(${Math.min(1, clock / LOOP)})`;
      if (clock >= LOOP) return begin();
    }
    const time = clock % LOOP;
    audio.follow(time, [], screen === 'calm' ? 1 : 0.5);
    return scene.draw(time, [], depth);
  }
  set(tick(game, dt));
  const g = game,
    reveal = g.phase === 'reveal';
  let list = hiding(g).map((i) => mark(oddity(g, i), progress(oddity(g, i), g.clock)));
  let time = sceneTime(g);
  let goal = [640, 360, 1];
  if (reveal) ({ time, list, goal } = replay(oddity(g, g.target), dt));
  if (reveal) glide(goal, dt);
  else view = goal;
  scene.draw(time, list, depth, view);
  audio.follow(time, list, g.phase === 'answer' ? 0.12 : 1);
  ring.hidden = !reveal;
  if (reveal) circle(oddity(g, g.target));
  const rest = timeLeft(g); // 오른쪽부터 줄어들고, 맨 왼쪽 붉은 토막이 마지막이다
  hud.querySelectorAll('.time b').forEach((b, i) => (b.style.transform = `scaleX(${Math.max(0, Math.min(1, rest - i))})`));
  const worth = $('.worth');
  if (worth) {
    worth.textContent = reveal ? '' : points(g) + '점';
    worth.dataset.point = points(g);
  }
  const left = $('.ask .left');
  if (left) left.textContent = Math.ceil(g.left);
  const key = g.locked.map((_, i) => +isLocked(g, i)).join('') + g.phase;
  if (key !== lockKey) {
    lockKey = key;
    paintSides();
  }
}
function fail(e) {
  screen = 'title';
  panel.innerHTML = `<div class="fit final"><h2>문이 열리지 않아요</h2><p>${e.message}</p></div>`;
}

go('title');
try {
  scene = createScene(canvas, base, { calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
  void enter(room.id).then(() => requestAnimationFrame(step));
} catch (e) {
  fail(e);
}
