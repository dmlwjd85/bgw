import './pond.css';
import bedURL from './bed.webp';
import fishURL from './koi.webp';
import { Pond, capacity, kinds } from './simulation';
import { Surface } from './water';
import { renderer } from './renderer';
import { waterSound, dropSound } from './sound';

const $ = (id) => document.getElementById(id);
let canvas = $('water'),
  draw,
  sound = false,
  feeding = false;
const storage = 'bgw-pond-1';
let surface = new Surface(innerWidth, innerHeight);
const pond = new Pond(innerWidth, innerHeight, (x, y, power) => {
  surface.drop(x, y, power);
  if (sound) dropSound(power);
});
let types = kinds.map((_, i) => i);
try {
  const saved = JSON.parse(localStorage.getItem(storage));
  if (Array.isArray(saved) && saved.every((i) => Number.isInteger(i) && kinds[i]))
    types = saved.slice(0, capacity);
} catch {}
const used = new Set();
for (const i of types) {
  pond.add(i, !used.has(i));
  used.add(i);
}
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(pond.fish.map((f) => f.type)));
  } catch {
    tell('이 기기에서는 어항을 저장할 수 없어요');
  }
  counts();
}
let alarm;
function tell(text) {
  $('message').textContent = text;
  clearTimeout(alarm);
  alarm = setTimeout(() => ($('message').textContent = ''), 2100);
}
function counts() {
  $('total').textContent = pond.fish.length + ' / ' + capacity + '마리';
  for (const [i, el] of [...$('catalog').children].entries()) {
    const n = pond.fish.filter((f) => f.type === i).length;
    el.querySelector('output').textContent = n;
    el.querySelector('button').disabled = !n;
    el.querySelectorAll('button')[1].disabled = pond.fish.length >= capacity;
  }
}
for (const [i, k] of kinds.entries()) {
  const el = document.createElement('div');
  el.className = 'species';
  el.innerHTML =
    '<canvas width="512" height="146"></canvas><div><button aria-label="' +
    k.name +
    ' 빼기">−</button><b>' +
    k.name +
    ' <output></output></b><button aria-label="' +
    k.name +
    ' 넣기">＋</button></div>';
  $('catalog').append(el);
  const [minus, plus] = el.querySelectorAll('button');
  minus.onclick = () => {
    const at = pond.fish.map((f) => f.type).lastIndexOf(i);
    if (at < 0) return;
    const [f] = pond.fish.splice(at, 1);
    pond.disturb(f.x, f.y, 0.4);
    save();
  };
  plus.onclick = () => {
    pond.add(i);
    save();
  };
}
counts();
function tools(open) {
  $('tools').hidden = !open;
  $('menu').hidden = open;
  $('menu').setAttribute('aria-expanded', String(open));
  if (open) {
    $('close').focus({ preventScroll: true });
    $('tools').scrollTop = 0;
  } else $('menu').focus({ preventScroll: true });
}
$('menu').onclick = () => tools(true);
$('close').onclick = () => tools(false);
function feed(active) {
  tools(false);
  feeding = active;
  $('done').hidden = !active;
  $('menu').hidden = active;
  if (active) $('done').focus({ preventScroll: true });
}
$('feed').onclick = () => feed(true);
$('done').onclick = () => feed(false);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') feed(false);
});
$('audio').onclick = async () => {
  try {
    await waterSound(!sound);
    sound = !sound;
    $('audio').setAttribute('aria-pressed', String(sound));
    $('audio').textContent = sound ? '물소리 켬' : '물소리 끔';
    if (sound) dropSound(0.68);
  } catch {
    tell('이 기기에서 소리를 켤 수 없어요');
  }
};
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    tools(false);
  } catch {
    tell('이 기기에서는 전체 화면을 지원하지 않아요');
  }
};
document.addEventListener('fullscreenchange', () => {
  $('full').textContent = document.fullscreenElement ? '전체 화면 종료' : '전체 화면';
});
function pointers() {
  const held = new Map();
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!$('tools').hidden) {
      tools(false);
      return;
    }
    const { clientX: x, clientY: y, pointerId: id } = e;
    canvas.setPointerCapture(id);
    held.set(id, { x, y, t: e.timeStamp });
    if (feeding) pond.feed(x, y);
    else pond.touch(x, y);
  };
  canvas.onpointermove = (e) => {
    const prev = held.get(e.pointerId);
    if (!prev) return;
    const { clientX: x, clientY: y, timeStamp: t } = e;
    if (t - prev.t < (feeding ? 320 : 23) || Math.hypot(x - prev.x, y - prev.y) < (feeding ? 42 : 7)) return;
    if (feeding) pond.feed(x, y);
    else pond.touch(x, y, 0.46);
    held.set(e.pointerId, { x, y, t });
  };
  canvas.onpointercancel = canvas.onlostpointercapture = canvas.onpointerup = (e) => held.delete(e.pointerId);
  canvas.oncontextmenu = (e) => e.preventDefault();
}
pointers();
let budget = 2600000;
function resolution() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / (innerWidth * innerHeight)));
  canvas.width = Math.max(1, Math.round(innerWidth * dpr));
  canvas.height = Math.max(1, Math.round(innerHeight * dpr));
}
function resize() {
  pond.resize(innerWidth, innerHeight);
  surface = new Surface(innerWidth, innerHeight);
  resolution();
}
window.addEventListener('resize', resize);
let previous = 0,
  slow = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || !draw) return;
  const elapsed = previous ? now - previous : 16;
  previous = now;
  if (elapsed > 31) slow++;
  else slow = Math.max(0, slow - 1);
  if (slow >= 15 && budget > 540000 && canvas.width * canvas.height > 540000) {
    budget = Math.max(540000, canvas.width * canvas.height * 0.72);
    resolution();
    slow = 0;
  }
  let dt = Math.min(0.085, elapsed / 1000);
  surface.step(dt);
  while (dt > 0) {
    const slice = Math.min(dt, 1 / 60);
    pond.step(slice);
    dt -= slice;
  }
  draw(pond, surface);
}
document.addEventListener('visibilitychange', () => {
  previous = 0;
  if (sound) waterSound(!document.hidden);
});
function load(url) {
  const im = new Image();
  im.src = url;
  return im.decode().then(() => im);
}
async function init() {
  const [bed, atlas] = await Promise.all([load(bedURL), load(fishURL)]);
  for (const [i, el] of [...$('catalog').children].entries()) {
    const k = kinds[i],
      span = k.bottom - k.top;
    el.querySelector('canvas')
      .getContext('2d')
      .drawImage(atlas, 0, k.top, 1024, span, 0, 73 + (k.top - k.y) * 0.5, 512, span * 0.5);
  }
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    depth: false,
    alpha: false,
    preserveDrawingBuffer: false,
  });
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const cpu = info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  if (!gl || cpu) {
    const { software } = await import('./software');
    const next = canvas.cloneNode(false);
    canvas.replaceWith(next);
    canvas = next;
    pointers();
    budget = 1400000;
    draw = software(canvas, bed, atlas);
    resize();
    requestAnimationFrame(frame);
    return;
  }
  draw = renderer(gl, bed, atlas);
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    draw = null;
  };
  canvas.onwebglcontextrestored = () => {
    draw = renderer(gl, bed, atlas);
  };
  resize();
  requestAnimationFrame(frame);
}
init().catch((err) => {
  console.error(err);
  tell('어항을 불러오지 못했어요. 새로고침해 주세요.');
});
