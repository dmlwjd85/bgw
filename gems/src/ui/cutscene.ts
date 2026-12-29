import { artUrl, NOBLE_LORE, NOBLE_NAMES, nobleFull, nobleIndex } from '../art';
import { preloadVoices, sfx, speak, sting, stopSting, stopVoice, voice, type Voice } from '../audio';
import { court } from '../game/daehaengsu';
import { W } from '../game/world';

/**
 * 귀인 등장 장면. 판 화면(morphdom) 바깥 body에 따로 띄우고, 눌러서 넘길 수 있다.
 * 둘이 겹치면 줄을 세워 하나씩.
 */
interface Scene {
  noble: string;
  owner: string;
  mine: boolean;
}

/** 화면에 그릴 것 (귀인·측근 같은 틀) */
interface Shot {
  img: string;
  name: string;
  seal: string;
  title: string;
  line: string;
  voice?: Voice;
  herald: string;
  verb: string;
  fame: number;
  owner: string;
  mine: boolean;
  /** 여정 장면(첫 장면·신분 오름): 방문 줄 대신 이 글 한 줄 */
  story?: string;
  /** 뒤에 까는 풍경 (팔도 여정) */
  bg?: string;
  /** 영화 장면의 카메라: 세로 화면에서 그림의 어디서 어디로 훑을지 (0 왼쪽 끝 ~ 1 오른쪽 끝) */
  pan?: [number, number];
  /** 영화 화면(제목·막·자막 올리기)은 틀이 달라 따로 그린다 */
  film?: FilmCard;
}

/** 영화 화면: 포스터 제목 · 막 제목 · 끝난 뒤 올라가는 자막 */
export interface FilmCard {
  kind: 'poster' | 'act' | 'credits';
  no: string;
  title: string;
  tag?: string;
  bg: string;
  /** 세로 화면에서 보일 곳 (0~1) */
  pan?: number;
  /** credits: 나온 사람들 */
  cast?: { img: string; name: string; role: string }[];
  /** credits: 내가 이긴 길 */
  roads?: { seal: string; name: string; note: string }[];
  /** credits: 맨 끝 한 줄 */
  end?: string;
}

const queue: Shot[] = [];
let playing = false;

const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

export function nobleScene(scene: Scene) {
  const n = nobleIndex(scene.noble);
  if (n < 0) return;
  const lore = NOBLE_LORE[n];
  queue.push({
    img: nobleFull(scene.noble),
    name: NOBLE_NAMES[n],
    seal: lore.seal,
    title: lore.title,
    line: lore.line,
    voice: `noble-${n}`,
    herald: '귀인 납시오',
    verb: '방문',
    fame: 3,
    owner: scene.owner,
    mine: scene.mine,
  });
  void warm(queue[queue.length - 1].img);
  if (!playing) next();
}

/** 측근에게 줄을 댔을 때 */
export function courtScene(id: string, owner: string, mine: boolean, fame: number) {
  const c = court(id);
  const lore = W().courts[id];
  if (!lore) return;
  queue.push({
    img: artUrl(`noble-full-${c.portrait}.webp`),
    name: lore.title,
    seal: lore.seal,
    title: lore.sub,
    line: lore.line,
    voice: lore.voice as Voice | undefined,
    herald: '줄을 대었소',
    verb: '줄대기',
    fame,
    owner,
    mine,
  });
  void warm(queue[queue.length - 1].img);
  if (lore.voice) preloadVoices([lore.voice as Voice]);
  if (!playing) next();
}

/** 여정 장면: 판을 여는 첫 장면, 신분이 오르는 장면 */
export function storyScene(o: { img: string; herald: string; name: string; seal: string; title: string; line: string; story: string; voice?: Voice; bg?: string; pan?: [number, number] }) {
  queue.push({ ...o, verb: '여정', fame: 0, owner: '', mine: true });
  if (o.img) void warm(o.img);
  if (o.bg) void warm(o.bg);
  if (o.voice) preloadVoices([o.voice]);
  if (!playing) next();
}

/** 영화의 제목·막·끝 자막 */
export function filmScene(film: FilmCard) {
  queue.push({ img: '', bg: film.bg, name: film.title, seal: '', title: '', line: '', herald: '', verb: '영화', fame: 0, owner: '', mine: true, film });
  void warm(film.bg);
  if (!playing) next();
}

/** 귀인·측근 장면이 나오는 중인지 (그동안 AI 차례를 멈춘다) */
export function scenePlaying(): boolean {
  return playing || queue.length > 0;
}

/** 판을 나가면 남은 장면을 치운다 */
export function clearScenes() {
  queue.length = 0;
  document.querySelectorAll('.ns').forEach((el) => el.remove());
  stopSting(0.3);
  playing = false;
}

/**
 * 장면 그림을 미리 받아서 풀어 둔다. 그림이 준비된 뒤에 장면을 열어야, 느린 기기에서
 * 소리와 글만 지나가고 그림은 끝날 때쯤에야 뜨는 일이 없다. 너무 오래 걸리면(1.8초) 그냥 연다.
 */
const warmed = new Map<string, Promise<void>>();
export function warm(src: string): Promise<void> {
  let job = warmed.get(src);
  if (!job) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    job = (typeof img.decode === 'function' ? img.decode() : Promise.resolve()).catch(() => undefined);
    warmed.set(src, job);
  }
  return job;
}

function next() {
  const scene = queue.shift();
  if (!scene) {
    playing = false;
    return;
  }
  playing = true;
  void Promise.race([warm(scene.img || scene.bg || ''), new Promise((r) => setTimeout(r, 1800))]).then(() => {
    // 기다리는 사이 판을 나갔으면(clearScenes) 열지 않는다
    if (playing) (scene.film ? showFilm(scene.film) : show(scene));
  });
}

function dust(): string {
  return Array.from({ length: 8 }, (_, i) => {
    const x = (i * 37) % 100;
    const d = ((i * 53) % 30) / 10;
    const s = 3 + ((i * 7) % 5);
    return `<i style="--x:${x}%;--d:${d}s;--s:${s}px"></i>`;
  }).join('');
}

/** 대사를 한 문장에 한 줄로. 긴 문장은 쉼표에서 한 번 더 끊는다 */
export function lineBreaks(line: string, max = 18): string {
  return line
    .split(/(?<=[.!?…])\s+/)
    .flatMap((s) => {
      if ([...s].length <= max || !s.includes(', ')) return [s];
      // 가운데에 가장 가까운 쉼표에서 끊기
      const mid = s.length / 2;
      let best = -1;
      for (let i = s.indexOf(', '); i >= 0; i = s.indexOf(', ', i + 1)) {
        if (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) best = i;
      }
      return [s.slice(0, best + 1), s.slice(best + 2)];
    })
    .join('\n');
}

function showFilm(f: FilmCard) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = `ns film fm-${f.kind}`;
  el.style.setProperty('--land', `url('${f.bg}')`);
  if (f.pan !== undefined) el.style.setProperty('--px', `${f.pan * 100}%`);
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', f.title);
  const roll = f.kind === 'credits'
    ? `<div class="fm-roll"><p class="fm-no">${esc(f.no)}</p><h2>${esc(f.title)}</h2>
        ${f.cast?.length ? `<h3>나온 사람들</h3><ul class="fm-cast">${f.cast.map((c) => `<li><img src="${c.img}" alt="" /><b>${esc(c.name)}</b><span>${esc(c.role)}</span></li>`).join('')}</ul>` : ''}
        ${f.roads?.length ? `<h3>내가 걸어온 길</h3><ul class="fm-roads">${f.roads.map((r) => `<li><i>${r.seal}</i><b>${esc(r.name)}</b><span>${esc(r.note)}</span></li>`).join('')}</ul>` : ''}
        ${f.end ? `<p class="fm-end">${esc(f.end)}</p>` : ''}</div>`
    : `<div class="fm-card"><p class="fm-no">${esc(f.no)}</p><h2>${esc(f.title)}</h2>${f.tag ? `<p class="fm-tag">${esc(f.tag)}</p>` : ''}</div>`;
  el.innerHTML = `<div class="fm-land"></div><div class="ns-dust" aria-hidden="true">${dust()}</div>${roll}<div class="ns-bar top"></div><div class="ns-bar bottom"></div><p class="ns-skip">눌러서 넘기기</p>`;
  document.body.appendChild(el);
  let done = false;
  const secs = f.kind === 'credits' ? 9 + (f.cast?.length ?? 0) * 1.6 + (f.roads?.length ?? 0) * 1.4 : f.kind === 'poster' ? 5.2 : 3.4;
  el.style.setProperty('--secs', `${secs}s`);
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    stopSting(1.2);
    el.classList.add('out');
    setTimeout(() => {
      el.remove();
      next();
    }, reduce ? 0 : 450);
  };
  const timer = setTimeout(finish, (reduce && f.kind === 'credits' ? 60 : secs) * 1000);
  el.addEventListener('click', finish);
  if (f.kind !== 'act') void sting('noble');
  void sfx('noble', f.kind === 'act' ? 0.35 : 0.6);
}

function show(scene: Shot) {
  const lore = scene;
  const text = lineBreaks(lore.line);
  const name = scene.name;
  const court = scene.verb === '줄대기';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = `ns${scene.mine ? ' mine' : ''}${scene.story ? ' story' : ''}${scene.bg ? ' land' : ''}${scene.img ? '' : ' nofig'}`;
  el.style.setProperty('--ln', String(text.split('\n').length));
  // 이름 길이: 넓은 화면에서 긴 이름이 낱말 가운데서 꺾이지 않게 글자 크기를 맞춘다
  el.style.setProperty('--nl', String(Math.max(3, [...name].reduce((n, ch) => n + (ch === ' ' ? 0.4 : 1), 0))));
  if (scene.bg) el.style.setProperty('--land', `url('${scene.bg}')`);
  if (scene.pan) {
    el.classList.add('panned');
    el.style.setProperty('--pa', String(scene.pan[0]));
    el.style.setProperty('--pb', String(scene.pan[1]));
  }
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `${name} 등장`);
  el.innerHTML = `
    <div class="ns-glow"></div>
    <div class="ns-rays"></div>
    ${scene.img ? `<img class="ns-fig" src="${scene.img}" alt="" />` : ''}
    <div class="ns-dust" aria-hidden="true">${dust()}</div>
    <div class="ns-bar top"></div><div class="ns-bar bottom"></div>
    <div class="ns-text">
      <p class="ns-herald">${scene.herald}</p>
      <div class="ns-namerow"><h2 class="ns-name">${esc(name)}</h2><span class="ns-seal" aria-hidden="true">${lore.seal}</span></div>
      <p class="ns-title">${esc(lore.title)}</p>
      ${
        scene.story
          ? `<p class="ns-owner ns-story"><b>${esc(scene.story)}</b></p>`
          : `      <div class="ns-visit" aria-label="${court ? `${scene.mine ? '내' : esc(scene.owner)}가 ${esc(name)}에게 줄을 댐` : `${esc(name)}이(가) ${scene.mine ? '나' : esc(scene.owner)}를 방문`}">
        <span class="ns-visit-label">${scene.verb}</span>
        ${
          court
            ? `<span class="ns-from">${scene.mine ? '나의 상단' : `${esc(scene.owner)}의 상단`}</span><span class="ns-arrow" aria-hidden="true">▶</span><span class="ns-to">${esc(name)}</span>`
            : `<span class="ns-from">${esc(name)}</span><span class="ns-arrow" aria-hidden="true">▶</span><span class="ns-to">${scene.mine ? '나의 상단' : `${esc(scene.owner)}의 상단`}</span>`
        }
      </div>
      <p class="ns-owner">${court ? (scene.mine ? `내가 줄을 댄 ${W().w.court}이에요` : `${esc(scene.owner)}가 줄을 댔어요`) : scene.mine ? '내가 영입한 귀인이에요' : `${esc(scene.owner)}에게 찾아왔어요`} <b>명성 +${scene.fame}</b></p>`
      }
    </div>
    <div class="ns-line"><p></p></div>
    <p class="ns-skip">눌러서 넘기기</p>`;
  document.body.appendChild(el);

  const lineEl = el.querySelector<HTMLParagraphElement>('.ns-line p')!;
  let typing: ReturnType<typeof setInterval> | null = null;
  let closeTimer: ReturnType<typeof setTimeout> | null = null;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    if (typing) clearInterval(typing);
    if (closeTimer) clearTimeout(closeTimer);
    lineEl.textContent = text;
    stopSting(1.2);
    el.classList.add('out');
    setTimeout(() => {
      el.remove();
      next();
    }, reduce ? 0 : 450);
  };
  el.addEventListener('click', () => {
    stopVoice();
    finish();
  });

  void sfx('noble', 0.6);
  void sting('noble');
  // 낙관이 찍히고 초상이 들어온 뒤 대사
  if (court) void voice('dh-line', 0.1, 2);
  const lineAt = reduce ? 0 : court ? 2300 : scene.story ? 900 : 1300;
  setTimeout(async () => {
    if (done) return;
    // 앞 대사가 끝날 때까지 기다렸다면 그만큼 늦게 글자를 친다 (소리와 글자를 맞춘다)
    const { secs, wait } = scene.voice ? await speak(scene.voice, 0, 2, 2500) : { secs: 0, wait: 0 };
    if (done) return stopVoice(); // 소리가 오는 사이 넘겼으면 뒤늦게 말하지 않는다
    if (wait > 0.05) await new Promise((r) => setTimeout(r, wait * 1000));
    if (done) return;
    const span = (secs || Math.max(2.6, lore.line.length * 0.09)) * 1000;
    if (reduce) lineEl.textContent = text;
    else {
      const chars = [...text];
      let i = 0;
      const step = Math.max(22, (span * 0.85) / chars.length);
      typing = setInterval(() => {
        i += 1;
        lineEl.textContent = chars.slice(0, i).join('');
        if (i >= chars.length && typing) clearInterval(typing);
      }, step);
    }
    closeTimer = setTimeout(finish, span + 1100);
  }, lineAt);
}
