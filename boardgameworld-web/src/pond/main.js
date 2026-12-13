import './pond.css';
import bedURL from './bed.webp';
import miniURL from './mini.webp';
import nightURL from './night.webp';
import lagoonURL from './lagoon.webp';
import fishURL from './koi.webp';
import { Pond, capacity, kinds } from './simulation';
import { Surface } from './water';
import { renderer } from './renderer';
import { waterSound, dropSound } from './sound';

const $ = (id) => document.getElementById(id);
let canvas = $('water'),
  draw,
  bed,
  sound = true,
  feeding = false;
const storage = 'bgw-pond-1';
let cells = 340;
let surface = new Surface(innerWidth, innerHeight);
const pond = new Pond(innerWidth, innerHeight, (x, y, power, drag) => {
  surface.drop(x, y, power);
  if (sound) dropSound(power, drag);
});
let types = kinds.map((_, i) => i);
try {
  sound = localStorage.getItem('bgw-pond-audio') !== 'off';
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
  el.className = k.extra ? 'species small' : 'species';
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
function audioLabel() {
  $('audio').setAttribute('aria-pressed', String(sound));
  $('audio').textContent = sound ? '물소리 켬' : '물소리 끔';
}
function muteError() {
  sound = false;
  audioLabel();
  tell('이 기기에서 소리를 켤 수 없어요');
}
function unlock() {
  if (!sound) return;
  try {
    waterSound(true, true)?.catch(muteError);
  } catch {
    muteError();
  }
}
audioLabel();
$('audio').onclick = () => {
  sound = !sound;
  audioLabel();
  if (sound) {
    unlock();
    dropSound(0.9);
  } else waterSound(false);
  try {
    localStorage.setItem('bgw-pond-audio', sound ? 'on' : 'off');
  } catch {}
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
    unlock();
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
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => held.delete(e.pointerId);
  canvas.onpointerup = (e) => {
    if (held.delete(e.pointerId)) unlock();
  };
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
  surface = new Surface(innerWidth, innerHeight, cells);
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
  draw(pond, surface, bed);
}
document.addEventListener('visibilitychange', () => {
  previous = 0;
  if (sound) waterSound(!document.hidden)?.catch(() => {});
});
function load(url) {
  const im = new Image();
  im.src = url;
  return im.decode().then(() => im);
}
const themes = [
  ['pond', '연꽃 연못', bedURL],
  ['lagoon', '산호 해변', lagoonURL],
  ['night', '달빛 수련', nightURL],
];
let chosen = 'pond';
try {
  chosen = localStorage.getItem('bgw-pond-theme') || chosen;
} catch {}
if (!themes.some(([id]) => id === chosen)) chosen = 'pond';
const buttons = new Map();
for (const [id, name, url] of themes) {
  const btn = document.createElement('button');
  const photo = new Image();
  photo.src = url;
  photo.alt = '';
  btn.append(photo, name);
  btn.setAttribute('aria-pressed', String(id === chosen));
  buttons.set(id, btn);
  $('themes').append(btn);
  btn.onclick = async () => {
    chosen = id;
    try {
      await photo.decode();
      if (chosen !== id) return;
      bed = photo;
      for (const [key, item] of buttons) item.setAttribute('aria-pressed', String(key === id));
      try {
        localStorage.setItem('bgw-pond-theme', id);
      } catch {}
    } catch {
      tell('풍경을 불러오지 못했어요');
    }
  };
}
async function init() {
  const initial = buttons.get(chosen).firstChild;
  canvas.style.backgroundImage = 'url(' + initial.src + ')';
  const [atlas, mini] = await Promise.all([load(fishURL), load(miniURL), initial.decode()]);
  bed ??= initial;
  for (const [i, el] of [...$('catalog').children].entries()) {
    const k = kinds[i],
      h = k.bottom - k.top,
      w = k.span ?? 1024;
    const scale = Math.min(490 / w, 144 / h);
    el.querySelector('canvas')
      .getContext('2d')
      .drawImage(
        k.extra ? mini : atlas,
        k.left ?? 0,
        k.top,
        w,
        h,
        256 - (w * scale) / 2,
        73 - (h * scale) / 2,
        w * scale,
        h * scale
      );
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
    budget = 1080000;
    cells = 248;
    draw = software(canvas, bed, atlas, mini);
    resize();
    requestAnimationFrame(frame);
    return;
  }
  draw = renderer(gl, bed, atlas, mini);
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    draw = null;
  };
  canvas.onwebglcontextrestored = () => {
    draw = renderer(gl, bed, atlas, mini);
  };
  resize();
  requestAnimationFrame(frame);
}
init().catch((err) => {
  console.error(err);
  tell('어항을 불러오지 못했어요. 새로고침해 주세요.');
});
