/** 짧은 안내 대사. 재생은 파일 끝(ended)까지 기다리고, seconds로 끊지 않는다. */
export interface ShortLine {
  text: string;
  seconds: number;
  /** 끝 메아리까지 파일에 들어 있다. 재생을 일찍 멈추면 메아리가 잘린다. */
  ghost: boolean;
}

export const SHORT_LINES: Record<string, ShortLine> = {
  game_start: { text: "카드를 몰래 확인하세요.", seconds: 2.71, ghost: false },
  night_start: { text: "밤이 되었습니다… 모두 눈을 감으세요.", seconds: 8.47, ghost: true },
  morning_killed: { text: "한 사람이 사라졌습니다.", seconds: 2.76, ghost: false },
  morning_saved: { text: "총성이 났지만 무사합니다.", seconds: 3.94, ghost: false },
  morning_quiet: { text: "조용한 밤이었습니다.", seconds: 2.93, ghost: false },
  grief_follow: { text: "연인도 뒤따라 떠났습니다.", seconds: 3.22, ghost: false },
  vote_start: { text: "투표를 시작합니다.", seconds: 2.52, ghost: false },
  vote_last_stand: { text: "마지막 투표입니다.", seconds: 2.35, ghost: false },
  vote_runoff: { text: "결선 투표입니다.", seconds: 2.33, ghost: false },
  vote_time_10: { text: "십 초 남았습니다.", seconds: 2.35, ghost: false },
  defense_start: { text: "최후의 변론입니다.", seconds: 2.45, ghost: false },
  exile_mafia: { text: "그는 마피아였습니다.", seconds: 2.57, ghost: false },
  exile_town: { text: "마피아가 아니었습니다.", seconds: 2.78, ghost: false },
  exile_none_split: { text: "표가 갈려 아무도 안 떠납니다.", seconds: 3.72, ghost: false },
  exile_none_short: { text: "표가 모자라 아무도 안 떠납니다.", seconds: 3.82, ghost: false },
  exile_none_runoff: { text: "결선도 갈려 아무도 안 떠납니다.", seconds: 3.91, ghost: false },
  lawyer_saved: { text: "변호사가 그를 살렸습니다.", seconds: 2.88, ghost: false },
  revenge_start: { text: "복수의 화신! 삼 초 안에 고르세요.", seconds: 4.06, ghost: false },
  revenge_success: { text: "복수 성공. 마피아였습니다.", seconds: 5.45, ghost: false },
  revenge_miss: { text: "복수 실패. 마피아가 아닙니다.", seconds: 3.98, ghost: false },
  revenge_none: { text: "아무도 데려가지 못했습니다.", seconds: 2.81, ghost: false },
  blackout_start: { text: "정전입니다. 하나를 고르세요.", seconds: 3.7, ghost: false },
  blackout_lights_safe: { text: "불이 켜졌습니다. 모두 무사합니다.", seconds: 4.34, ghost: false },
  blackout_lights_dodge: { text: "총알을 간신히 피했습니다.", seconds: 2.93, ghost: false },
  blackout_lights_down: { text: "한 사람이 쓰러졌습니다.", seconds: 2.71, ghost: false },
  roulette_start: { text: "러시안 룰렛이 시작됩니다.", seconds: 3.17, ghost: false },
  roulette_tension: { text: "누가 걸릴지 모릅니다.", seconds: 2.88, ghost: false },
  roulette_result: { text: "마피아 한 명이 사라졌습니다.", seconds: 3.19, ghost: false },
  end_town: { text: "시민의 승리입니다.", seconds: 2.59, ghost: false },
  end_town_void: { text: "지령 실패로 시민의 승리입니다.", seconds: 3.84, ghost: false },
  end_town_roulette: { text: "룰렛 끝에 시민이 이겼습니다.", seconds: 4.08, ghost: false },
  end_mafia: { text: "마피아의 승리입니다.", seconds: 2.5, ghost: false },
};
