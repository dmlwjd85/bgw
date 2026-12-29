import './hockey.css';
import { Rink, W, H, mid, step } from './rink.js';
import { setupFullscreen } from '../../../shared/fullscreen.js';
import { canOfferReward, rewardButtonLabel, showRewarded } from '../../../shared/ads/rewarded.js';
import { afterSoloResult, beforeSoloStart, initBreakAds } from '../../../shared/ads/breaks.js';

initBreakAds();

const $ = (id) => document.getElementById(id);
const table = $('rink');
const bats = Array.from(document.querySelectorAll('.bat'));
const sides = Array.from(document.querySelectorAll('.side'));
const wake = Array.from({ length: 8 }, () => {
  const e = document.createElement('div');
  e.className = 'piece wake';
  table.prepend(e);
  return e;
});
const fingers = new Map(),
  samples = [null, null],
  keys = new Set();
let context,
  sample,
  wakeLock,
  enabled = true,
  solo = false,
  paused = false,
  clock = 0;
let pendingTarget = 7;
const match = new Rink(effect);
const assets = import.meta.glob('./*.webp', { eager: true, import: 'default' });
const difficulty = Array.from($('levels').children);
const themes = Array.from($('themes').children);
function save(name, value) {
  try {
    localStorage.setItem('hockey-' + name, value);
  } catch {}
}
function read(name) {
  try {
    return localStorage.getItem('hockey-' + name);
  } catch {
    return null;
  }
}
function choose(level) {
  match.level = level;
  match.nextRead = 0;
  difficulty.forEach((b, i) => b.setAttribute('aria-pressed', String(i === level)));
  $('advice').textContent = [
    '컴퓨터가 천천히 움직여요.',
    '빈틈을 노려 빠르게 반격해요.',
    '벽에 튕긴 공도 잘 막아요.',
  ][level];
  save('level', level);
}
function skin(button) {
  const id = button.dataset.id;
  table.dataset.theme = id;
  table.style.setProperty(
    '--surface',
    'url(' + assets[id === 'classic' ? './table.webp' : './' + id + '.webp'] + ')'
  );
  table.style.setProperty('--pieces', button.style.getPropertyValue('--preview'));
  for (const b of themes) b.setAttribute('aria-pressed', String(b === button));
  save('skin', id);
}
for (const b of themes) {
  const id = b.dataset.id;
  b.style.setProperty(
    '--preview',
    'url(' + assets[id === 'classic' ? './kit.webp' : './' + id + '-kit.webp'] + ')'
  );
  b.onclick = () => skin(b);
}
difficulty.forEach(
  (b, i) =>
    (b.onclick = () => {
      choose(i);
      hud();
    })
);
choose(['0', '1', '2'].includes(read('level')) ? Number(read('level')) : 1);
skin(themes.find((b) => b.dataset.id === read('skin')) || themes[0]);
async function light() {
  try {
    if (!wakeLock && !document.hidden && navigator.wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = undefined));
    }
  } catch {}
}
function unlock() {
  if (!enabled || !window.AudioContext) return;
  if (!context) {
    context = new AudioContext({ latencyHint: 'interactive' });
    sample = context.createBuffer(1, Math.floor(context.sampleRate * 0.07), context.sampleRate);
    const d = sample.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (context.state === 'suspended') void context.resume();
}
function sound(hz, gain, len, delay = 0, noise = false) {
  if (!enabled || !context) return;
  const start = context.currentTime + delay;
  const osc = noise ? context.createBufferSource() : context.createOscillator();
  const envelope = context.createGain();
  if (noise) osc.buffer = sample;
  else {
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(hz * (len < 0.1 ? 0.46 : 0.996), start + len);
  }
  envelope.gain.setValueAtTime(gain, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + len);
  osc.connect(envelope).connect(context.destination);
  osc.start(start);
  osc.stop(start + len);
}
function effect(kind, i, force) {
  if (kind === 'hit') {
    sound(i === -1 ? 1160 : 550, 0.13 + 0.2 * force, 0.082);
    sound(0, 0.1 + force * 0.16, 0.038, 0, true);
    if (i >= 0) {
      sound(183, 0.18, 0.092, 0.005);
      bats[i].animate([{ filter: 'brightness(1.9)' }, { filter: 'none' }], { duration: 130 });
    }
    $('puck').animate([{ filter: 'brightness(1.9)' }, { filter: 'none' }], { duration: 105 });
    return;
  }
  if (kind === 'tick') {
    // A goal resets the rink. Keep both held mallets under their fingers.
    for (const [side, s] of samples.entries()) if (s) match.drag(side, s.x, s.y, step);
    sound(625, 0.12, 0.16);
  }
  if (kind === 'serve') sound(1040, 0.14, 0.28);
  if (kind === 'goal' || kind === 'won') {
    (kind === 'won' ? [392, 494, 587, 784, 988, 1175] : [523, 659, 784]).forEach((hz, n) =>
      sound(hz, 0.16, 0.46, n * 0.075)
    );
    sides[i]
      .querySelector('.board')
      .animate([{ scale: 1 }, { scale: 1.62, offset: 0.18 }, { scale: 1 }], { duration: 700 });
    table.animate([{ filter: 'brightness(1.54)' }, { filter: 'none' }], { duration: 360 });
  }
  hud();
  if (kind === 'won') {
    draw();
    globalThis.dispatchEvent?.(new CustomEvent('bichum:finish', { detail: match.score.join('–') }));
    // 혼자 하기 판이 끝난 결과 화면 뒤에서만 전면 광고를 살핀다
    if (solo) void afterSoloResult({ solo: true });
  }
}
function hud() {
  const s = match.state;
  table.dataset.phase = s;
  table.dataset.solo = String(solo);
  table.dataset.score = match.score.join('-');
  $('switchMode').hidden = s !== 'ready';
  $('switchMode').textContent = solo ? '둘이 하기' : '혼자 하기';
  $('again').hidden = s !== 'won';
  const catchup = $('catchup');
  if (catchup) {
    const lost = s === 'won' && solo && match.score[0] < match.score[1];
    catchup.hidden = !(lost && canOfferReward());
    catchup.textContent = rewardButtonLabel('광고 보고 한 골 따라잡기', '한 골 따라잡기');
  }
  for (const [i, e] of sides.entries()) {
    const card = e.querySelector('section');
    const lead = match.score[i] > match.score[1 - i];
    const mine = i ? '빨간' : '파란';
    e.querySelector('b').textContent = match.score[i];
    e.querySelector('i').textContent = match.score[1 - i];
    card.hidden = s === 'live';
    const h = card.querySelector('h1'),
      p = card.querySelector('p');
    if (s === 'ready') {
      h.innerHTML = '에어<em>하키</em>';
      p.textContent = match.ready[i]
        ? solo && !i
          ? '컴퓨터와 대결 · ' + difficulty[match.level].textContent
          : '준비 끝! 친구를 기다려요'
        : mine + ' 손잡이를 눌러요';
    } else if (s === 'count') {
      h.textContent = Math.ceil(match.timer / 0.8);
      p.textContent = match.target + '점을 먼저 따면 이겨요';
    } else if (s === 'goal') {
      h.textContent = match.serve === (i ? 1 : -1) ? '골!' : '상대 골!';
      p.textContent = match.score[i] + '  :  ' + match.score[1 - i];
    } else if (s === 'won') {
      h.textContent = lead ? '이겼어요!' : '아쉬워요!';
      p.textContent = match.score[i] + '  :  ' + match.score[1 - i];
    }
  }
}
function layout() {
  const r = table.getBoundingClientRect();
  return { r, wide: innerWidth > innerHeight };
}
let box;
function point(e) {
  const { r, wide } = box;
  const x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height;
  return wide ? [(1 - y) * W, x * H] : [x * W, y * H];
}
function arm(i) {
  if (!match.ready[i]) {
    match.arm(i);
    hud();
    sound(i ? 488 : 614, 0.13, 0.17);
  }
}
function position(el, x, y, angle = 0) {
  el.style.transform =
    'translate3d(' +
    (x * box.width) / W +
    'px,' +
    (y * box.width) / W +
    'px,0) translate(-50%,-50%) rotate(' +
    angle +
    'rad)';
}
function placeBat(i, b) {
  position(bats[i], b.x, b.y, !solo && i === 0 ? Math.PI : 0);
}
function draw() {
  const p = match.puck;
  const speed = Math.hypot(p.vx, p.vy);
  for (let i = 0; i < wake.length; i++) {
    const e = wake[i],
      alpha = (1 - i / 8) * Math.min(0.27, speed / 8400);
    e.hidden = match.state !== 'live' || speed < 700;
    if (!e.hidden) {
      e.style.opacity = alpha;
      position(e, p.x - p.vx * (i + 1) * 0.006, p.y - p.vy * (i + 1) * 0.006, p.angle);
    }
  }
  $('puck').hidden = match.state === 'won';
  position($('puck'), p.x, p.y, p.angle);
  for (const [i, b] of match.bats.entries()) placeBat(i, b);
}
function resize() {
  box = layout();
  box.width = box.wide ? box.r.height : box.r.width;
  draw();
}
function release(id) {
  const i = fingers.get(id);
  if (i === undefined) return;
  fingers.delete(id);
  samples[i] = null;
  bats[i].classList.remove('held');
}
function stopInput() {
  for (const id of fingers.keys()) release(id);
  keys.clear();
}
function pause(open) {
  paused = open;
  stopInput();
  $('sheet').hidden = !open;
  table.inert = open;
  $('resume').textContent =
    match.state === 'ready'
      ? solo
        ? '혼자 계속하기'
        : '둘이 계속하기'
      : match.state === 'won'
        ? '결과 보기'
        : '계속하기';
  if (open) {
    $('sheet').scrollTop = 0;
    pendingTarget = match.target;
    targets();
    $('resume').focus({ preventScroll: true });
  } else {
    unlock();
    void light();
  }
}
async function restart(ai) {
  if (ai && !(await beforeSoloStart({ solo: true }))) return;
  solo = ai;
  match.target = pendingTarget;
  match.restart();
  pause(false);
  if (solo) match.arm(0);
  hud();
  draw();
}
function targets() {
  for (const b of $('points').children)
    b.setAttribute('aria-pressed', String(Number(b.textContent) === pendingTarget));
}
$('switchMode').onclick = () => restart(!solo);
$('menu').onclick = () => pause(true);
$('resume').onclick = () => pause(false);
$('again').onclick = () => restart(solo);
if ($('catchup')) {
  $('catchup').onclick = async () => {
    const result = await showRewarded();
    if (!result.rewarded || !match.catchUp()) return;
    if (solo) match.arm(0);
    hud();
    draw();
  };
}
$('pair').onclick = () => restart(false);
$('single').onclick = () => restart(true);
$('points').onclick = (e) => {
  if (e.target.tagName === 'BUTTON') {
    pendingTarget = Number(e.target.textContent);
    targets();
  }
};
$('sound').onclick = () => {
  enabled = !enabled;
  unlock();
  $('sound').textContent = enabled ? '소리 켬' : '소리 끔';
  $('sound').setAttribute('aria-pressed', String(enabled));
  sound(660, 0.14, 0.2);
};
setupFullscreen();
table.addEventListener('pointerdown', (e) => {
  if (paused || e.button !== 0 || e.target.closest('button,a') || match.state === 'won') return;
  const [x, y] = point(e),
    i = y >= mid ? 1 : 0;
  if ((solo && !i) || Array.from(fingers.values()).includes(i)) return;
  if (match.state === 'ready' && Math.hypot(x - match.bats[i].x, y - match.bats[i].y) > 147) return;
  e.preventDefault();
  table.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, i);
  bats[i].classList.add('held');
  unlock();
  samples[i] = { x, y, time: e.timeStamp };
  match.drag(i, x, y, 1 / 60);
  placeBat(i, match.bats[i]);
  if (match.state === 'live') position($('puck'), match.puck.x, match.puck.y, match.puck.angle);
  arm(i);
  if (match.state === 'count') void light();
});
function track(e) {
  const i = fingers.get(e.pointerId);
  if (i === undefined) return;
  const last = samples[i];
  const p = match.puck,
    px = p.x,
    py = p.y;
  const coalesced = e.getCoalescedEvents?.();
  // A pointermove may repeat samples already delivered by pointerrawupdate.
  // Keep intermediate positions for a flick that reverses before the next frame.
  const events = coalesced?.length ? coalesced : [e];
  let moved = false;
  for (const sample of events) {
    const now = sample.timeStamp;
    if (now < last.time) continue;
    const [x, y] = point(sample);
    if (x === last.x && y === last.y) continue;
    match.drag(i, x, y, Math.min(0.032, Math.max(0.001, (now - last.time) / 1000)));
    last.x = x;
    last.y = y;
    last.time = now;
    moved = true;
  }
  if (moved) {
    const b = match.bats[i];
    placeBat(i, b);
    if (p.x !== px || p.y !== py) position($('puck'), p.x, p.y, p.angle);
  }
}
if ('onpointerrawupdate' in window) table.addEventListener('pointerrawupdate', track, { passive: true });
table.addEventListener('pointermove', track, { passive: true });
table.addEventListener('pointerup', track, { passive: true });
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
  table.addEventListener(name, (e) => release(e.pointerId));
table.oncontextmenu = (e) => e.preventDefault();
const codes = [
  ['KeyA', 'KeyD', 'KeyW', 'KeyS'],
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'],
];
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    pause(!paused);
    return;
  }
  const i = codes.findIndex((arr) => arr.includes(e.code));
  if (i < 0 || paused || (solo && !i)) return;
  e.preventDefault();
  unlock();
  arm(i);
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
function control() {
  for (const [i, [l, r, u, d]] of codes.entries()) {
    let dx = Number(keys.has(r)) - Number(keys.has(l)),
      dy = Number(keys.has(d)) - Number(keys.has(u));
    if (!dx && !dy) continue;
    if (box.wide) [dx, dy] = [-dy, dx];
    const b = match.bats[i],
      v = (step * 1220) / Math.hypot(dx, dy);
    match.aim(i, b.x + dx * v, b.y + dy * v);
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ['count', 'live', 'goal'].includes(match.state)) pause(true);
});
window.addEventListener('blur', stopInput);
window.addEventListener('resize', () => {
  stopInput();
  resize();
});
let previous = 0,
  acc = 0;
function frame(now) {
  const dt = (now - previous) * 0.001;
  previous = now;
  if (!paused && !document.hidden) {
    acc += Math.min(0.06, dt);
    while (acc >= step) {
      acc -= step;
      clock += step;
      if (keys.size) control();
      if (solo) match.robot(clock);
      match.tick();
    }
    if (
      match.state === 'live' ||
      match.state === 'count' ||
      match.state === 'goal' ||
      fingers.size ||
      keys.size
    )
      draw();
  }
  requestAnimationFrame(frame);
}
resize();
hud();
requestAnimationFrame(frame);
