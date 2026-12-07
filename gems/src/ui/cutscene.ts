import { NOBLE_LORE, NOBLE_NAMES, nobleFull, nobleIndex } from '../art';
import { sfx, sting, stopSting, stopVoice, voice } from '../audio';

/**
 * 귀인 등장 장면. 판 화면(morphdom) 바깥 body에 따로 띄우고, 눌러서 넘길 수 있다.
 * 둘이 겹치면 줄을 세워 하나씩.
 */
interface Scene {
  noble: string;
  owner: string;
  mine: boolean;
}

const queue: Scene[] = [];
let playing = false;

const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

export function nobleScene(scene: Scene) {
  if (nobleIndex(scene.noble) < 0) return;
  queue.push(scene);
  if (!playing) next();
}

/** 판을 나가면 남은 장면을 치운다 */
export function clearScenes() {
  queue.length = 0;
  document.querySelectorAll('.ns').forEach((el) => el.remove());
  stopSting(0.3);
  playing = false;
}

function next() {
  const scene = queue.shift();
  if (!scene) {
    playing = false;
    return;
  }
  playing = true;
  show(scene);
}

function dust(): string {
  return Array.from({ length: 16 }, (_, i) => {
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

function show(scene: Scene) {
  const n = nobleIndex(scene.noble);
  const lore = NOBLE_LORE[n];
  const text = lineBreaks(lore.line);
  const name = NOBLE_NAMES[n];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = `ns${scene.mine ? ' mine' : ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `${name} 등장`);
  el.innerHTML = `
    <div class="ns-glow"></div>
    <div class="ns-rays"></div>
    <img class="ns-fig" src="${nobleFull(scene.noble)}" alt="" />
    <div class="ns-dust" aria-hidden="true">${dust()}</div>
    <div class="ns-bar top"></div><div class="ns-bar bottom"></div>
    <div class="ns-text">
      <p class="ns-herald">귀인 납시오</p>
      <div class="ns-namerow"><h2 class="ns-name">${esc(name)}</h2><span class="ns-seal" aria-hidden="true">${lore.seal}</span></div>
      <p class="ns-title">${esc(lore.title)}</p>
      <div class="ns-visit" aria-label="${esc(name)}이(가) ${scene.mine ? '나' : esc(scene.owner)}를 방문">
        <span class="ns-visit-label">방문</span>
        <span class="ns-from">${esc(name)}</span><span class="ns-arrow" aria-hidden="true">▶</span>
        <span class="ns-to">${scene.mine ? '나의 상단' : `${esc(scene.owner)}의 상단`}</span>
      </div>
      <p class="ns-owner">${scene.mine ? '내가 영입한 귀인이에요' : `${esc(scene.owner)}에게 찾아왔어요`} <b>명성 +3</b></p>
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
  const lineAt = reduce ? 0 : 1300;
  setTimeout(async () => {
    if (done) return;
    const secs = await voice(`noble-${n}`, 0);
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
