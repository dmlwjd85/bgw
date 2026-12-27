import type { WorldId } from './game/worlds/types';
import { noteJourney, readJourney } from './journeyStore';

/**
 * 확장편(DLC) 공개 스위치.
 * 규칙과 본편 기록은 그대로 두고, 확장편은 이 목록에 넣는 순간 첫 화면에 '편 고르기'로 나타난다.
 * 새 편을 만드는 동안에는 여기서 빼 두고, 주소 끝에 ?dlc=china (또는 japan) 를 붙인 기기에서만 미리 본다.
 * 2026-12-26: 중국편과 일본편 공개. 12-27: 목소리.
 */
export const RELEASED: WorldId[] = ['china', 'japan'];

const PREVIEW = 'dhs-dlc-preview';
const PICK = 'dhs-edition';

function read(key: string): string {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 사생활 보호 모드 */
  }
}

/** 이 기기에서 고를 수 있는 편 (본편은 늘 첫째) */
export function editions(): WorldId[] {
  const asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('dlc');
  if (asked !== null) write(PREVIEW, asked === 'china' || asked === 'japan' ? asked : '');
  const seen = read(PREVIEW);
  // 일본편을 미리 보면 앞 편도 함께 (이야기가 이어진다)
  const peek: WorldId[] = seen === 'japan' ? ['china', 'japan'] : seen === 'china' ? ['china'] : [];
  return ['joseon', ...(['china', 'japan'] as WorldId[]).filter((w) => RELEASED.includes(w) || peek.includes(w))];
}

/** 첫 화면에서 고른 편 */
export function pickedEdition(): WorldId {
  const id = (read(PICK) || readJourney().edition) as WorldId;
  return editions().includes(id) ? id : 'joseon';
}

export function pickEdition(id: WorldId) {
  write(PICK, id);
  noteJourney({ edition: id });
}
