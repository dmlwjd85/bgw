/**
 * 직업은 이 파일에만 정의한다.
 * 새 직업을 더할 때는 여기에 항목을 넣고, 밤 행동이 있으면 engine의 밤 단계에 연결한다.
 */
export type RoleId = 'mafia' | 'police' | 'doctor' | 'citizen';

export type TeamId = 'mafia' | 'town';

export interface RoleDef {
  id: RoleId;
  name: string;
  team: TeamId;
  /** 밤 자막 단계에서 눈을 뜨는 직업인가 */
  wakesAtNight: boolean;
  blurb: string;
}

export const ROLES: readonly RoleDef[] = [
  {
    id: 'mafia',
    name: '마피아',
    team: 'mafia',
    wakesAtNight: true,
    blurb: '밤마다 한 명을 지목합니다. 같은 편은 서로의 지목을 보고 맞춥니다.',
  },
  {
    id: 'police',
    name: '경찰',
    team: 'town',
    wakesAtNight: true,
    blurb: '밤마다 한 명을 조사해, 마피아인지 아닌지만 압니다.',
  },
  {
    id: 'doctor',
    name: '의사',
    team: 'town',
    wakesAtNight: true,
    blurb: '밤마다 한 명을 지킵니다. 자신도 지킬 수 있지만, 바로 다음 밤에는 같은 사람을 지키지 못합니다.',
  },
  {
    id: 'citizen',
    name: '주민',
    team: 'town',
    wakesAtNight: false,
    blurb: '특별한 밤 능력은 없습니다. 낮의 이야기와 투표로 마을을 지킵니다.',
  },
] as const;

const BY_ID = new Map(ROLES.map((role) => [role.id, role]));

export function roleDef(id: RoleId): RoleDef {
  return BY_ID.get(id) ?? ROLES[3];
}

export function roleName(id: RoleId): string {
  return roleDef(id).name;
}

/**
 * 12명 기준 마피아 3, 경찰 1, 의사 1, 주민 7의 비율.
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
