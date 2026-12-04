/**
 * 직업은 이 파일에만 정의한다.
 * 새 직업을 더할 때는 여기에 항목을 넣고, 밤 행동이 있으면 engine의 밤 단계에 연결한다.
 */
export type RoleId = 'mafia' | 'police' | 'doctor' | 'lawyer' | 'detective' | 'avenger' | 'citizen';

export type TeamId = 'mafia' | 'town';

export interface RoleDef {
  id: RoleId;
  name: string;
  team: TeamId;
  /** 밤 지목이 판정에 쓰이는가. 시민은 같은 화면을 쓰지만 결과는 무시한다. */
  wakesAtNight: boolean;
  blurb: string;
}

export const ROLES: readonly RoleDef[] = [
  {
    id: 'mafia',
    name: '마피아',
    team: 'mafia',
    wakesAtNight: true,
    blurb: '밤마다 한 명을 지목합니다. 같은 편은 서로의 지목을 폰에서 바로 보고, 다수결로 정합니다. 동점이면 무작위로 고릅니다.',
  },
  {
    id: 'police',
    name: '경찰',
    team: 'town',
    wakesAtNight: true,
    blurb: '밤마다 한 명을 조사합니다. 확인을 누르면 바로 결과가 나옵니다. 다른 직업도 같은 모양의 카드를 받습니다.',
  },
  {
    id: 'doctor',
    name: '의사',
    team: 'town',
    wakesAtNight: true,
    blurb: '밤마다 한 명을 지킵니다. 자신도 지킬 수 있지만, 바로 다음 밤에는 같은 사람을 지키지 못합니다.',
  },
  {
    id: 'lawyer',
    name: '변호사',
    team: 'town',
    wakesAtNight: false,
    blurb: '투표로 누군가 추방될 때, 한 판에 한 번 최후의 변론으로 그 사람을 살릴 수 있습니다. 밤에는 시민처럼 의심가는 사람을 고릅니다.',
  },
  {
    id: 'detective',
    name: '탐정',
    team: 'town',
    wakesAtNight: true,
    blurb: '밤마다 두 사람을 골라, 둘이 같은 편인지만 알아냅니다. 누가 마피아인지는 알려 주지 않습니다. 대부도 속일 수 없습니다.',
  },
  {
    id: 'avenger',
    name: '복수의 화신',
    team: 'town',
    wakesAtNight: false,
    blurb: '투표로 쫓겨나든 밤에 당하든, 죽는 순간 3초 안에 한 명을 골라 함께 데려갑니다. 밤에는 시민처럼 의심가는 사람을 고릅니다.',
  },
  {
    id: 'citizen',
    name: '시민',
    team: 'town',
    wakesAtNight: false,
    blurb: '밤마다 의심가는 사람을 고릅니다. 맞았는지는 게임이 끝난 뒤에만 봅니다. 시민이 이기면 가장 많이 맞힌 시민이 추리왕입니다.',
  },
] as const;

const BY_ID = new Map(ROLES.map((role) => [role.id, role]));

export function roleDef(id: RoleId): RoleDef {
  return BY_ID.get(id) ?? ROLES[ROLES.length - 1];
}

export function roleName(id: RoleId): string {
  return roleDef(id).name;
}

/**
 * 12명 기준 마피아 3, 경찰 1, 의사 1, 시민 7의 비율.
 * 13명: 3·1·1·8, 14명: 4·1·1·8, 15명: 4·1·1·9.
 * 마피아는 항상 나머지보다 적게 잡는다.
 */
export function recommendRoles(playerCount: number): { mafia: number; police: number; doctor: number; citizen: number } {
  const n = Math.max(0, Math.floor(playerCount));
  if (n <= 0) return { mafia: 0, police: 0, doctor: 0, citizen: 0 };
  const maxMafia = Math.max(1, Math.floor((n - 1) / 2));
  const mafia = Math.min(maxMafia, Math.max(1, Math.round((n * 3) / 12)));
  let police = n >= 5 ? Math.max(1, Math.round(n / 12)) : 0;
  let doctor = n >= 5 ? Math.max(1, Math.round(n / 12)) : 0;
  while (mafia + police + doctor > n) {
    if (doctor > 0) doctor -= 1;
    else if (police > 0) police -= 1;
    else break;
  }
  return { mafia, police, doctor, citizen: n - mafia - police - doctor };
}
