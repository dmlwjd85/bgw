/** 폰에서 재생하는 안내 음성. 키 이름과 파일 이름이 같다. */
export const VOICE_FILE: Record<string, string> = {
  game_start: "game_start.mp3",
  night_start: "night_start.mp3",
  morning_killed: "morning_killed.mp3",
  morning_saved: "morning_saved.mp3",
  morning_quiet: "morning_quiet.mp3",
  grief_follow: "grief_follow.mp3",
  vote_start: "vote_start.mp3",
  vote_last_stand: "vote_last_stand.mp3",
  vote_runoff: "vote_runoff.mp3",
  vote_time_10: "vote_time_10.mp3",
  defense_start: "defense_start.mp3",
  exile_mafia: "exile_mafia.mp3",
  exile_town: "exile_town.mp3",
  exile_none_split: "exile_none_split.mp3",
  exile_none_short: "exile_none_short.mp3",
  exile_none_runoff: "exile_none_runoff.mp3",
  lawyer_saved: "lawyer_saved.mp3",
  revenge_start: "revenge_start.mp3",
  revenge_success: "revenge_success.mp3",
  revenge_miss: "revenge_miss.mp3",
  revenge_none: "revenge_none.mp3",
  blackout_start: "blackout_start.mp3",
  blackout_lights_safe: "blackout_lights_safe.mp3",
  blackout_lights_dodge: "blackout_lights_dodge.mp3",
  blackout_lights_down: "blackout_lights_down.mp3",
  roulette_start: "roulette_start.mp3",
  roulette_tension: "roulette_tension.mp3",
  roulette_result: "roulette_result.mp3",
  end_town: "end_town.mp3",
  end_town_void: "end_town_void.mp3",
  end_town_roulette: "end_town_roulette.mp3",
  end_mafia: "end_mafia.mp3",
};

export function voiceFile(id: string): string | null {
  const base = id.split('@')[0] ?? '';
  return VOICE_FILE[base] ?? null;
}
