import type { PartyMode, RoomConfig } from '../game/types';

export const gameNames = {
  classic: '원조 마피아',
  heist: '대도 마피아',
  solo: '사라진 다이아',
};

export function roomTitle(config: RoomConfig) {
  if (config.caseFile) return config.soloLevel ? gameNames.solo : gameNames.heist;
  if (config.classic) return gameNames.classic;
  return config.witness ? '마피아 · 현장 증언' : config.slips ? '마피아 · 추리 쪽지' : '마피아 하우스';
}

export function hostMode(hash: string): PartyMode | null {
  if (hash === '#heist') return 'heist';
  if (hash === '#host') return 'classic';
  return null;
}

export function modeCards() {
  return `<div class="game-choices" role="group" aria-label="게임 고르기">
    <button data-online data-act="go-host" class="pick-classic">
      <b>${gameNames.classic}</b><small>방 만들기 · 직업과 이벤트</small>
    </button>
    <button data-online data-act="go-heist" class="pick-heist">
      <b>${gameNames.heist}</b><small>방 만들기 · 도난 사건 현장</small>
    </button>
    <button data-act="go-solo" class="pick-solo">
      <b>${gameNames.solo}</b><small>혼자 하기 · AI와 추리</small>
    </button>
  </div>`;
}
