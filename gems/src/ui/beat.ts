import { speak, stopVoice, type Voice } from '../audio';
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

/** brief: 남의 소식을 알리는 짧은 띠 (장면 대신) */
export function showBeat(b: { img: string; name: string; line: string; voice?: Voice; brief?: boolean }) {
  // 장면이 나오는 중이면 끝난 뒤에
  if (scenePlaying()) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => showBeat(b), 700);
    return;
  }
  hideBeat();
  const box = document.createElement('div');
  box.className = `saying${b.brief ? ' brief' : ''}`;
  box.setAttribute('role', 'status');
  box.innerHTML = `<img src="${b.img}" alt="" /><p><b>${esc(b.name)}</b>${esc(b.line)}</p>`;
  box.addEventListener('click', () => {
    hideBeat();
    stopVoice();
  });
  document.body.appendChild(box);
  el = box;
  const leaveIn = (ms: number) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      box.classList.add('out');
      timer = setTimeout(hideBeat, 400);
    }, ms);
  };
  const read = b.brief ? 2200 : 3200 + b.line.length * 60;
  leaveIn(read);
  // 말이 끝날 때까지 자막을 남겨 둔다
  if (b.voice) {
    void speak(b.voice, 0.2, 1, 2500).then(({ secs, wait }) => {
      if (secs && el === box) leaveIn(Math.max(read, (wait + secs) * 1000 + 700));
    });
  }
}
