// 배경음악 곡 목록과 저장값(켬/끔, 고른 곡). 기기 안(localStorage)에만 저장한다.
// 틀린 그림 찾기(판타지 3곡)와 숨은 인물 찾기(조선 풍속화풍 국악 3곡)는 곡과 저장값을 따로 둔다.
export const songs = [
  ['1', '은빛 숲 아래'],
  ['2', '별빛 정원 산책'],
  ['3', '아침 햇살 첨탑'],
];
export const seekSongs = [
  ['1', '비단 가게 한낮'],
  ['2', '햇살 마당 잔치'],
  ['3', '돌담길 오후'],
];
export const MUSIC_KEY = 'lens-bgm';
export const SONG_KEY = 'lens-bgm-song';
export const SEEK_MUSIC_KEY = 'hidden-bgm';
export const SEEK_SONG_KEY = 'hidden-bgm-song';
const keys = (seek) => (seek ? [SEEK_MUSIC_KEY, SEEK_SONG_KEY, seekSongs] : [MUSIC_KEY, SONG_KEY, songs]);
export function loadPrefs(storage, seek = false) {
  const [mk, sk, list] = keys(seek);
  let music = true,
    song = list[0][0];
  try {
    music = storage.getItem(mk) !== 'off';
    const saved = storage.getItem(sk);
    if (list.some(([id]) => id === saved)) song = saved;
  } catch {}
  return { music, song };
}
export function savePrefs(storage, { music, song }, seek = false) {
  const [mk, sk] = keys(seek);
  try {
    storage.setItem(mk, music ? 'on' : 'off');
    storage.setItem(sk, song);
  } catch {}
}

// 숨은 인물 찾기 멘트 목소리 켬/끔. 배경음악 저장값과 따로 둔다(기본은 켜짐).
export const VOICE_KEY = 'hidden-voice';
export function loadVoice(storage) {
  try {
    return storage.getItem(VOICE_KEY) !== 'off';
  } catch {
    return true;
  }
}
export function saveVoice(storage, on) {
  try {
    storage.setItem(VOICE_KEY, on ? 'on' : 'off');
  } catch {}
}

// In a privacy-restricted iframe even reading window.localStorage can throw.
// Use only this document's memory when the browser denies persistence.
export function lensStorage(scope) {
  try {
    if (scope.localStorage) return scope.localStorage;
  } catch {}
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}
