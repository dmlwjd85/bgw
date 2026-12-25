import { scenePlaying } from './cutscene';

/** 판 중간 자막: 맞수가 한마디 건넨다. 손을 막지 않고 잠깐 떠 있다가 사라진다 */
let el: HTMLElement | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

export function hideBeat() {
  if (timer) clearTimeout(timer);
  timer = null;
  el?.remove();
  el = null;
}

export function showBeat(b: { img: string; name: string; line: string }) {
  // 장면이 나오는 중이면 끝난 뒤에
  if (scenePlaying()) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => showBeat(b), 700);
    return;
  }
  hideBeat();
  const box = document.createElement('div');
  box.className = 'saying';
  box.setAttribute('role', 'status');
  box.innerHTML = `<img src="${b.img}" alt="" /><p><b>${esc(b.name)}</b>${esc(b.line)}</p>`;
  box.addEventListener('click', hideBeat);
  document.body.appendChild(box);
  el = box;
  timer = setTimeout(() => {
    box.classList.add('out');
    timer = setTimeout(hideBeat, 400);
  }, 3200 + b.line.length * 60);
}
