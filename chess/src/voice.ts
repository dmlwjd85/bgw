const key = 'bgw-board-voice-1';
export function readPref(name: string, def = false) {
  try {
    const value = localStorage.getItem(name);
    return value == null ? def : value === '1';
  } catch {
    return def;
  }
}
export function preference(name: string, value: boolean) {
  try {
    localStorage.setItem(name, value ? '1' : '0');
  } catch {
    /* Private browsing. */
  }
}
const speedKey = 'bgw-coach-speed-1';
const speeds = [
  { label: '천천히', rate: 0.68 },
  { label: '보통', rate: 0.88 },
  { label: '빠르게', rate: 1.2 },
];
let speed = 1;
function validSpeed(n: number) {
  return Number.isInteger(n) && !!speeds[n];
}
try {
  const saved = Number(localStorage.getItem(speedKey) ?? 1);
  if (validSpeed(saved)) speed = saved;
} catch {
  /* Storage is optional. */
}
export function setSpeechSpeed(n: number) {
  if (!validSpeed(n)) return;
  speed = n;
  try {
    localStorage.setItem(speedKey, String(n));
  } catch {
    /* Session only. */
  }
}
export const speechRate = () => speeds[speed].rate;
export function speedControl() {
  return `<label class="speech-speed">해설 속도<select aria-label="해설 속도" data-speech-speed>${speeds.map((s, i) => `<option value="${i}" ${i === speed ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>`;
}
let enabled = readPref(key);
export function voiceOn() {
  return enabled;
}
let serial = 0;
let problem = '';
let loading = false;
export const voiceBusy = () =>
  loading || !!window.speechSynthesis?.speaking || !!window.speechSynthesis?.pending;
export function voiceNote() {
  return '<small role="status" data-voice-note>' + problem + '</small>';
}

export function silence() {
  serial++;
  loading = false;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
export function spoken(text: string) {
  const file: Record<string, string> = {
    a: '에이',
    b: '비',
    c: '씨',
    d: '디',
    e: '이',
    f: '에프',
    g: '지',
    h: '에이치',
    i: '아이',
  };
  return text
    .replace(/([a-i])(10|[1-9])/gi, (_, letter, n) => file[letter.toLowerCase()] + ' ' + n + '번')
    .replace(/ +→ +/g, '에서 ')
    .replace(/·/g, ', ');
}
export function readOut(
  text: string,
  force = false,
  finished?: (played: boolean) => void,
  started?: () => void,
) {
  if (!enabled && !force) return;
  silence();
  const stamp = serial;
  let settled = false;
  const finish = (played: boolean) => {
    if (settled || stamp !== serial) return;
    settled = true;
    finished?.(played);
  };
  const error = () => {
    if (stamp !== serial) return;
    loading = false;
    problem = '기기 설정에서 한국어 음성을 설치해 주세요. 글로 계속 볼 수 있어요.';
    const slot = document.querySelector<HTMLElement>('[data-voice-note]');
    if (slot) slot.textContent = problem;
    finish(false);
  };
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    error();
    return;
  }
  const synth = window.speechSynthesis;
  const say = () => {
    if (stamp !== serial) return;
    loading = false;
    const ko = synth.getVoices().find((v) => v.localService && /^ko\b/i.test(v.lang.replace('_', '-')));
    if (!ko) {
      error();
      return;
    }
    problem = '';
    const slot = document.querySelector('[data-voice-note]');
    if (slot) slot.textContent = '';
    const utterance = new SpeechSynthesisUtterance(spoken(text));
    utterance.voice = ko;
    utterance.lang = 'ko-KR';
    utterance.rate = speechRate();
    utterance.onstart = () => {
      if (stamp === serial && !settled) started?.();
    };
    utterance.onend = () => finish(true);
    utterance.onerror = (e) => {
      if (!['canceled', 'interrupted'].includes(e.error)) error();
    };
    try {
      synth.speak(utterance);
    } catch {
      error();
    }
  };
  if (synth.getVoices().some((v) => v.localService && v.lang.startsWith('ko'))) say();
  else {
    loading = true;
    setTimeout(say, 950);
  }
}
export function toggleVoice() {
  problem = '';
  enabled = !enabled;
  preference(key, enabled);
  silence();
  return enabled;
}
if (typeof window !== 'undefined') {
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  window.addEventListener('pagehide', silence);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence();
  });
}
