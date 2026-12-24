import './style.css';
import { createScene } from './scene.js';
import { LOOP, LAST_LOOP, ANSWER_TIME, LIVES, ROUNDS, newGame, tick, buzz, point, next, current, loopOf, sceneTime, points, isLocked, winners } from './rules.js';

const base = import.meta.env.BASE_URL + 'mansion/';
const colors = ['#e5484d', '#4f9cf0', '#f2b134', '#46b47a', '#b07be8', '#ef7fb0'];
const names = ['빨강', '파랑', '노랑', '초록', '보라', '분홍'];
const app = document.getElementById('app');
app.innerHTML = `<div class="stage"><div class="side left"></div>
<div class="frame"><canvas aria-label="움직이는 저택 식당"></canvas><i class="ring" hidden></i><i class="miss" hidden></i></div>
<div class="side right"></div><div class="hud"></div><div class="panel"></div></div>`;
const $ = (s) => app.querySelector(s);
const [stage, frame, canvas, ring, missMark, hud, panel] = ['.stage', '.frame', 'canvas', '.ring', '.miss', '.hud', '.panel'].map($);

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};

let screen = 'title'; // title → calm(평소 모습) → play → end
let game = null;
let players = store.get('mansion-players', 1);
let sound = store.get('mansion-sound', true);
let clock = 0; // 제목·평소 모습에서 흐르는 시간
let shown = 0; // 정답 화면에서 흐른 시간
let view = [640, 360, 1];
let draw = null;

// ---- 소리
const clips = {};
for (const name of ['wind', 'slam', 'solved', 'start', 'door']) {
  clips[name] = new Audio(base + name + '.mp3');
  clips[name].preload = 'auto';
}
clips.wind.loop = true;
clips.wind.volume = 0.3;
function fx(name, volume = 0.7) {
  if (!sound) return;
  clips[name].currentTime = 0;
  clips[name].volume = volume;
  void clips[name].play().catch(() => {});
}
function wind() {
  if (sound && screen !== 'title' && !document.hidden) void clips.wind.play().catch(() => {});
  else clips.wind.pause();
}
document.addEventListener('visibilitychange', wind);

// ---- 크기: 세로로 든 휴대폰에서도 그림이 크게 보이도록 놀이 중에는 화면을 눕힌다
function layout() {
  const W = innerWidth,
    H = innerHeight;
  const playing = screen === 'calm' || screen === 'play';
  const turn = playing && H > W;
  const [w, h] = turn ? [H, W] : [W, H];
  stage.className = `stage ${screen}${turn ? ' turn' : ''}${players > 1 ? ' many' : ''}`;
  stage.style.width = w + 'px';
  stage.style.height = h + 'px';
  const side = playing && players > 1 ? Math.max(84, Math.min(170, w * 0.115)) : 0;
  stage.style.setProperty('--side', side + 'px');
  const fw = playing ? Math.min(w - side * 2, (h * 16) / 9) : Math.max(w, (h * 16) / 9);
  frame.style.width = fw + 'px';
  frame.style.height = (fw * 9) / 16 + 'px';
}
addEventListener('resize', layout);

// ---- 화면
function go(to) {
  screen = to;
  layout();
  paint();
  wind();
}
function paint() {
  panel.classList.remove('high');
  const soundButton = `<button class="quiet" data-do="sound">소리 ${sound ? '켬' : '끔'}</button>`;
  const g = game;
  if (screen === 'title') {
    hud.innerHTML = `<a class="quiet" href="../">게임 목록</a>${soundButton}`;
    panel.innerHTML = `<h1>수상한 저택</h1><p class="lead">움직이는 그림에서 이상한 움직임을 찾아요</p>
      <div class="count" role="group" aria-label="몇 명이서 할까요?">${[1, 2, 3, 4, 5, 6]
        .map((n) => `<button data-players="${n}" aria-pressed="${n === players}">${n === 1 ? '혼자' : n + '명'}</button>`)
        .join('')}</div>
      <button class="main" data-do="calm">저택에 들어가기</button>
      <p class="how">${
        players === 1
          ? `이상한 곳을 바로 누르세요. 틀리면 촛불이 하나 꺼져요. 촛불은 ${LIVES}개예요.`
          : `화면 하나를 둘러싸고 해요. 먼저 '찾았다!'를 누르고 ${ANSWER_TIME}초 안에 그곳을 짚으세요. 틀리면 한 바퀴를 쉬어요.`
      } 일찍 찾을수록 점수가 커요.</p>`;
  }
  if (screen === 'calm') {
    hud.innerHTML = `<button class="quiet" data-do="quit">나가기</button><span class="track"><i></i></span>${soundButton}`;
    panel.innerHTML = `<div class="note"><b>평소의 저택이에요</b><span>10초 동안 잘 봐 두세요</span><button data-do="begin">다 봤어요</button></div>`;
  }
  if (screen === 'play') {
    hud.innerHTML = `<button class="quiet" data-do="quit">나가기</button><span class="round">밤 ${g.round + 1}<small>/ ${ROUNDS}</small></span><span class="track"><i></i></span><span class="worth"></span>${
      g.solo ? `<span class="lives" aria-label="남은 촛불 ${g.lives}개">${Array.from({ length: LIVES }, (_, i) => `<i class="${i < g.lives ? '' : 'out'}"></i>`).join('')}</span>` : ''
    }${soundButton}`;
    if (g.phase === 'reveal') {
      const o = current(g);
      const last = g.round + 1 >= g.order.length || (g.solo && g.lives <= 0);
      // 아래쪽 물건이 정답이면 설명 칸이 가리지 않게 위로 올린다
      panel.classList.toggle('high', o.y > 470 && frame.offsetHeight > stage.offsetHeight - 150);
      const who = g.by < 0 ? '아무도 못 찾았어요' : g.solo ? `${loopOf(g)}바퀴 만에 찾았어요 +${g.gain}점` : `${names[g.by]} +${g.gain}점`;
      panel.innerHTML = `<div class="card" ${g.by >= 0 && !g.solo ? `style="--c:${colors[g.by]}"` : ''}><div><small>이상한 ${o.kind}</small><h2>${o.name}</h2><p>${o.text}</p></div><div class="after"><b>${who}</b><button class="main" data-do="next">${last ? '결과 보기' : '다음 밤으로'}</button></div></div>`;
    } else if (g.phase === 'answer') {
      panel.innerHTML = `<div class="note ask" style="--c:${colors[g.by]}"><b>${names[g.by]}, 이상한 곳을 짚으세요</b><span class="left"></span></div>`;
    } else panel.innerHTML = '';
    paintSides();
  } else app.querySelectorAll('.side').forEach((s) => (s.innerHTML = ''));
  if (screen === 'end') {
    hud.innerHTML = `<button class="quiet" data-do="quit">처음으로</button>${soundButton}`;
    const total = g.scores[0];
    const win = winners(g);
    panel.innerHTML = `<div class="final"><h2>${
      g.solo
        ? g.found === ROUNDS ? '저택의 비밀을 모두 밝혔어요' : g.lives <= 0 ? '촛불이 모두 꺼졌어요' : `이상한 일 ${g.found}가지를 찾았어요`
        : win.length === 0 ? '저택이 이겼어요' : win.length === 1 ? `${names[win[0]]} 승리` : `${win.map((i) => names[i]).join(', ')} 공동 승리`
    }</h2>${
      g.solo
        ? `<p class="total">${total}<small>점 / 25점</small></p><p>가장 높은 점수 ${store.get('mansion-best', 0)}점</p>`
        : `<ol>${g.scores
            .map((v, i) => ({ v, i }))
            .sort((a, b) => b.v - a.v)
            .map(({ v, i }) => `<li style="--c:${colors[i]}"><span>${names[i]}</span><b>${v}점</b></li>`)
            .join('')}</ol>`
    }<button class="main" data-do="again">다시 하기</button></div>`;
  }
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
  $('.left').innerHTML = all.filter((i) => i % 2 === 0).map(cell).join('');
  $('.right').innerHTML = all.filter((i) => i % 2 === 1).map(cell).join('');
}
function set(to) {
  const from = game;
  game = to;
  if (to === from) return;
  const wrong = to.miss && to.miss !== from?.miss;
  if (wrong) {
    missMark.hidden = false;
    missMark.style.left = (to.miss.x / 1280) * 100 + '%';
    missMark.style.top = (to.miss.y / 720) * 100 + '%';
    missMark.getAnimations().forEach((a) => a.cancel());
    missMark.animate([{ opacity: 1, scale: 1.4 }, { opacity: 1, scale: 1, offset: 0.2 }, { opacity: 0, scale: 1 }], 900).onfinish = () => (missMark.hidden = true);
    fx('door', 0.6);
  }
  if (from && to.phase !== from.phase) {
    if (to.phase === 'answer') fx('slam', 0.5);
    if (to.phase === 'reveal') {
      shown = 0;
      if (to.by >= 0) fx('solved');
    }
    if (from.phase === 'answer' && to.phase === 'watch' && !wrong) fx('door', 0.6);
  }
  if (!from || to.phase !== from.phase || to.round !== from.round || to.lives !== from.lives) paint();
}
function begin() {
  const g = newGame(players, crypto.getRandomValues(new Uint32Array(1))[0], store.get('mansion-recent', []));
  game = null;
  screen = 'play';
  layout();
  set(g);
  wind();
}
const actions = {
  sound() {
    sound = !sound;
    store.set('mansion-sound', sound);
    wind();
    paint();
  },
  calm() {
    clock = 0;
    fx('start', 0.5);
    go('calm');
  },
  begin,
  quit() {
    game = null;
    view = [640, 360, 1];
    ring.hidden = true;
    go('title');
  },
  again: begin,
  next() {
    const g = next(game);
    ring.hidden = true;
    if (g.phase === 'end') {
      game = g;
      view = [640, 360, 1];
      const ids = g.order.slice(0, g.round + 1);
      store.set('mansion-recent', ids.map((i) => current({ order: [i], round: 0 }).id));
      if (g.solo) store.set('mansion-best', Math.max(store.get('mansion-best', 0), g.scores[0]));
      go('end');
    } else set(g);
  },
};
app.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.players) {
    players = +b.dataset.players;
    store.set('mansion-players', players);
    layout();
    paint();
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

// ---- 매 장면
let before = 0;
let lockKey = '';
function step(now) {
  requestAnimationFrame(step);
  const dt = Math.min(0.1, (now - before) / 1000);
  before = now;
  if (document.hidden || !draw) return;
  if (screen !== 'play') {
    clock += dt;
    if (screen === 'calm') {
      const bar = $('.track i');
      if (bar) bar.style.transform = `scaleX(${Math.min(1, clock / LOOP)})`;
      if (clock >= LOOP) return begin();
    }
    return draw(clock % LOOP);
  }
  set(tick(game, dt));
  const g = game,
    o = current(g),
    index = g.order[g.round];
  let time = sceneTime(g);
  let goal = [640, 360, 1];
  if (g.phase === 'reveal') {
    // 이상한 순간만 되풀이해서 보여 준다.
    shown += dt;
    const [from, to] = o.at || [0, LOOP];
    const a = o.at ? from - 0.8 : 0,
      span = o.at ? to - from + 1.6 : LOOP;
    time = (a + (shown % span) + LOOP) % LOOP;
    const z = Math.min(2.4, 300 / o.ry, 520 / o.rx);
    goal = [Math.max(640 / z, Math.min(1280 - 640 / z, o.x)), Math.max(360 / z, Math.min(720 - 360 / z, o.y + 50 / z)), z];
  }
  const speed = 1 - Math.exp(-dt * 6);
  view = g.phase === 'reveal' ? view.map((v, i) => v + (goal[i] - v) * speed) : goal;
  draw(time, index, o, view);
  ring.hidden = g.phase !== 'reveal';
  if (!ring.hidden) {
    const [cx, cy, z] = view;
    Object.assign(ring.style, {
      left: (((o.x - cx) * z) / 1280 + 0.5) * 100 + '%',
      top: (((o.y - cy) * z) / 720 + 0.5) * 100 + '%',
      width: ((o.rx * 2 * z) / 1280) * 100 + '%',
      height: ((o.ry * 2 * z) / 720) * 100 + '%',
    });
  }
  const bar = $('.track i');
  if (bar) bar.style.transform = `scaleX(${(g.clock % LOOP) / LOOP})`;
  const worth = $('.worth');
  if (worth) worth.textContent = g.phase === 'reveal' ? '' : `지금 찾으면 ${points(g)}점`;
  const left = $('.left:not(.side)');
  if (left) left.textContent = Math.ceil(g.left);
  const key = g.locked.map((_, i) => +isLocked(g, i)).join('') + g.phase;
  if (key !== lockKey) {
    lockKey = key;
    paintSides();
  }
}

go('title');
createScene(canvas, base, matchMedia('(prefers-reduced-motion: reduce)').matches)
  .then((d) => {
    draw = d;
    requestAnimationFrame(step);
  })
  .catch((e) => {
    panel.innerHTML = `<div class="final"><h2>저택 문이 열리지 않아요</h2><p>${e.message}</p></div>`;
  });
