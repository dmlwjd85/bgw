import './pond.css';
import bedURL from './bed.webp';
import miniURL from './mini.webp';
import nightURL from './night.webp';
import lagoonURL from './lagoon.webp';
import fishURL from './koi.webp';
import popularURL from './popular.webp';
import rareURL from './rare.webp';
import { Pond } from './simulation';
import { caretaker } from './caretaker';
import { Surface } from './water';
import { renderer } from './renderer';
import { waterSound, dropSound, playMusic, stopMusic } from './sound';
import glassSong from './bgm-1.mp3';
import sunSong from './bgm-2.mp3';
import nightSong from './bgm-3.mp3';

const $ = (id) => document.getElementById(id);
let canvas = $('water'),
  draw,
  bed,
  sound = true;
let cells = 340;
let surface = new Surface(innerWidth, innerHeight);
const pond = new Pond(innerWidth, innerHeight, (x, y, power, drag) => {
  surface.drop(x, y, power);
  if (sound) dropSound(power, drag);
});
try {
  sound = localStorage.getItem('bgw-pond-audio') !== 'off';
} catch {}
let alarm;
function tell(text) {
  $('message').textContent = text;
  clearTimeout(alarm);
  alarm = setTimeout(() => ($('message').textContent = ''), 2100);
}
const keeper = caretaker(pond, unlock, tell);
function audioLabel() {
  $('audio').setAttribute('aria-pressed', String(sound));
  $('audio').textContent = sound ? '물소리 켬' : '물소리 끔';
}
function muteError() {
  sound = false;
  audioLabel();
  tell('이 기기에서 소리를 켤 수 없어요');
}
// 배경음악: 곡 3개 중에서 고르고 켜고 끌 수 있다. 첫 터치 뒤에 재생을 시작한다.
const songs = [
  ['glass', '유리 아래 물결', glassSong],
  ['sun', '햇살 수초', sunSong],
  ['night', '밤 수족관', nightSong],
];
let music = true,
  song = 'glass',
  playing = null,
  loading = null;
try {
  music = localStorage.getItem('bgw-pond-music') !== 'off';
  const saved = localStorage.getItem('bgw-pond-song');
  if (songs.some(([id]) => id === saved)) song = saved;
} catch {}
function startMusic() {
  if (!music || playing === song || loading === song) return;
  const id = song;
  loading = id;
  playMusic(songs.find(([key]) => key === id)[2])
    .then((ok) => {
      if (ok) playing = id;
    })
    .catch(() => tell('배경음악을 불러오지 못했어요'))
    .finally(() => {
      if (loading === id) loading = null;
    });
}
function unlock() {
  if (!sound && !music) return;
  try {
    Promise.resolve(waterSound(true, true)).then(startMusic).catch(muteError);
  } catch {
    muteError();
  }
}
function musicLabel() {
  $('music').setAttribute('aria-pressed', String(music));
  $('music').textContent = music ? '켬' : '끔';
  for (const [id, btn] of songButtons) btn.setAttribute('aria-pressed', String(music && id === song));
}
function saveMusic() {
  try {
    localStorage.setItem('bgw-pond-music', music ? 'on' : 'off');
    localStorage.setItem('bgw-pond-song', song);
  } catch {}
}
const songButtons = new Map();
for (const [id, name] of songs) {
  const btn = document.createElement('button');
  btn.textContent = name;
  songButtons.set(id, btn);
  $('songs').append(btn);
  btn.onclick = () => {
    song = id;
    music = true;
    musicLabel();
    saveMusic();
    unlock();
  };
}
$('music').onclick = () => {
  music = !music;
  if (!music) {
    stopMusic();
    playing = loading = null;
    if (!sound) waterSound(false);
  } else unlock();
  musicLabel();
  saveMusic();
};
musicLabel();
// 물빛정원을 나가면 배경음악도 멈춘다. 다시 돌아오면 첫 터치 뒤 이어서 재생한다.
addEventListener('pagehide', () => {
  stopMusic();
  playing = loading = null;
});
audioLabel();
$('audio').onclick = () => {
  sound = !sound;
  audioLabel();
  if (sound) {
    unlock();
    dropSound(0.9);
  } else if (!music) waterSound(false);
  try {
    localStorage.setItem('bgw-pond-audio', sound ? 'on' : 'off');
  } catch {}
};
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    keeper.tools(false);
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
      keeper.tools(false);
      return;
    }
    const { clientX: x, clientY: y, pointerId: id } = e;
    unlock();
    canvas.setPointerCapture(id);
    held.set(id, { x, y, t: e.timeStamp });
    keeper.interact(x, y, false);
  };
  canvas.onpointermove = (e) => {
    const prev = held.get(e.pointerId);
    if (!prev) return;
    const { clientX: x, clientY: y, timeStamp: t } = e;
    if (t - prev.t < (keeper.feeding ? 320 : 23) || Math.hypot(x - prev.x, y - prev.y) < (keeper.feeding ? 42 : 7)) return;
    keeper.interact(x, y, true);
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
  keeper.mark();
  keeper.resize();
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
  draw(pond, surface, keeper.floor(bed));
}
document.addEventListener('visibilitychange', () => {
  previous = 0;
  if (sound || music) waterSound(!document.hidden)?.catch(() => {});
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
  const [sheets] = await Promise.all([
    Promise.all([fishURL, miniURL, popularURL, rareURL].map(load)),
    initial.decode(),
  ]);
  bed ??= initial;
  keeper.setArt(sheets);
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
    draw = software(canvas, bed, sheets);
    resize();
    requestAnimationFrame(frame);
    return;
  }
  draw = renderer(gl, bed, sheets);
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    draw = null;
  };
  canvas.onwebglcontextrestored = () => {
    draw = renderer(gl, bed, sheets);
  };
  resize();
  requestAnimationFrame(frame);
}
init().catch((err) => {
  console.error(err);
  tell('어항을 불러오지 못했어요. 새로고침해 주세요.');
});
