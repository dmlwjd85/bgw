// 배경음악 곡 목록과 저장값(켬/끔, 고른 곡). 기기 안(localStorage)에만 저장한다.
export const songs = [
  ['1', '은빛 숲 아래'],
  ['2', '별빛 정원 산책'],
  ['3', '아침 햇살 첨탑'],
];
export const MUSIC_KEY = 'lens-bgm';
export const SONG_KEY = 'lens-bgm-song';
export function loadPrefs(storage) {
  let music = true,
    song = songs[0][0];
  try {
    music = storage.getItem(MUSIC_KEY) !== 'off';
    const saved = storage.getItem(SONG_KEY);
    if (songs.some(([id]) => id === saved)) song = saved;
  } catch {}
  return { music, song };
}
export function savePrefs(storage, { music, song }) {
  try {
    storage.setItem(MUSIC_KEY, music ? 'on' : 'off');
    storage.setItem(SONG_KEY, song);
  } catch {}
}
