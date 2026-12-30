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
  /** 한 줄 요약: 이 직업이 무엇을 하는지. */
  blurb: string;
  /** 직업 카드에 보이는 기술 설명. 짧고 쉬운 말로, 한 줄에 하나. */
  skills: readonly string[];
}

export const ROLES: readonly RoleDef[] = [
  {
    id: 'mafia',
    name: '마피아',
    team: 'mafia',
    wakesAtNight: true,
    blurb: '시민인 척 숨어서, 시민을 한 명씩 없애요.',
    skills: [
      '🌙 밤: 마피아끼리 한 명을 골라 데려가요.',
      '🕵️ 뒷조사(한 판에 한 번): 낮에 한 사람의 진짜 직업을 몰래 봐요. 떠난 사람도 돼요.',
      '🔦 정전(마피아 2명 이상): 어둠 속에서 모두 같은 사람을 누르면 총이 나가요. 불 켜진 뒤에 누르면 총이 보여 들켜요!',
      '🏆 마피아 수가 시민 수만큼 되면 이겨요.',
    ],
  },
  {
    id: 'police',
    name: '경찰',
    team: 'town',
    wakesAtNight: true,
    blurb: '밤마다 한 명이 마피아인지 알아내요.',
    skills: [
      '🌙 밤: 한 명을 고르면 마피아인지 아닌지 바로 알려 줘요.',
      '🎩 대부는 조사해도 시민으로 나와요.',
      '💡 너무 일찍 밝히면 마피아가 노려요.',
    ],
  },
  {
    id: 'doctor',
    name: '의사',
    team: 'town',
    wakesAtNight: true,
    blurb: '밤마다 한 명을 마피아에게서 지켜요.',
    skills: [
      '🌙 밤: 지킬 사람을 골라요. 나 자신도 돼요.',
      '🚫 같은 사람을 이틀 연속 지킬 수는 없어요.',
    ],
  },
  {
    id: 'lawyer',
    name: '변호사',
    team: 'town',
    wakesAtNight: false,
    blurb: '한 번, 쫓겨나는 사람을 살려요.',
    skills: [
      '⚖️ 변호(한 판에 한 번): 투표로 쫓겨나는 사람을 살려요. 나 자신도 돼요.',
      '🌙 밤: 수상한 사람을 고르기만 해요.',
    ],
  },
  {
    id: 'detective',
    name: '탐정',
    team: 'town',
    wakesAtNight: true,
    blurb: '두 사람이 같은 편인지 알아내요.',
    skills: [
      '🌙 밤: 두 사람을 차례로 골라 같은 편인지 알아내요.',
      '📓 결과는 이 카드의 탐정 수첩에 쌓여요.',
      '💡 “다른 편”이면 둘 중 한 명은 마피아! 대부도 못 속여요.',
    ],
  },
  {
    id: 'avenger',
    name: '복수의 화신',
    team: 'town',
    wakesAtNight: false,
    blurb: '쓰러지는 순간, 한 명을 데려가요.',
    skills: [
      '🔥 쓰러지면 3초! 함께 데려갈 한 명을 눌러요.',
      '💀 투표로 쫓겨나도, 밤에 당해도, 정전 총에 맞아도 돼요.',
      '🌙 밤: 수상한 사람을 고르기만 해요.',
    ],
  },
  {
    id: 'citizen',
    name: '시민',
    team: 'town',
    wakesAtNight: false,
    blurb: '이야기와 투표로 마피아를 찾아요.',
    skills: [
      '🗳 낮: 이야기하고, 수상한 사람에게 투표해요.',
      '🌙 밤: 수상한 사람을 골라요. 많이 맞히면 추리왕!',
      '🔦 정전: 숨는 동작을 고르면 총을 피할 수도 있어요.',
    ],
  },
] as const;

const BY_ID = new Map(ROLES.map((role) => [role.id, role]));

export function roleDef(id: RoleId): RoleDef {
  return BY_ID.get(id) ?? ROLES[ROLES.length - 1];
}

/** 이번 판에 쓰이는 기술만 적는다. 꺼 둔 덤(뒷조사·정전)이 카드에 남아 있으면 없는 단추를 찾게 된다. */
export function skillsOf(role: Pick<RoleDef, 'skills'>, house: { dig: boolean; events: boolean }): string[] {
  return role.skills
    .filter((line) => (house.dig || !line.startsWith('🕵️ 뒷조사')) && (house.events || !line.startsWith('🔦 정전')))
    .map((line) => (house.events ? line : line.replace('투표로 쫓겨나도, 밤에 당해도, 정전 총에 맞아도 돼요.', '투표로 쫓겨나도, 밤에 당해도 돼요.')));
}

export function roleName(id: RoleId): string {
  return roleDef(id).name;
}

/**
 * 인원에 맞는 직업 수. 시민 승률이 절반에 가장 가까운 마피아 수를 권한다(잰 값은 balance.ts).
 *   재판이 있는 판: 7명까지 1명, 12명까지 2명, 그 위로 3명. 절반을 넘겨야 떠나서 추방이 드물다.
 *   저택의 밤: 지령을 어긴 마피아가 룰렛으로 줄어, 7명은 2명이 더 팽팽하다.
 *   재판이 없는 판(혼자 하기·예전 방)과 사건 현장을 켠 판: 네 명에 한 명. 6·10·14명처럼 딱 반 명이 남으면 내린다.
 * 마피아는 항상 나머지보다 적게 잡는다.
 */
export type HouseRule = 'classic' | 'manor' | 'plain';
export function recommendRoles(playerCount: number, house: HouseRule = 'classic'): { mafia: number; police: number; doctor: number; citizen: number } {
  const n = Math.max(0, Math.floor(playerCount));
  if (n <= 0) return { mafia: 0, police: 0, doctor: 0, citizen: 0 };
  const maxMafia = Math.max(1, Math.floor((n - 1) / 2));
  const mafia = Math.min(maxMafia, Math.max(1, house === 'plain' ? Math.ceil(n / 4 - 0.5) : house === 'manor' && n === 7 ? 2 : Math.floor((n + 2) / 5)));
  let police = n >= 5 ? Math.max(1, Math.round(n / 12)) : 0;
  let doctor = n >= 5 ? Math.max(1, Math.round(n / 12)) : 0;
  while (mafia + police + doctor > n) {
    if (doctor > 0) doctor -= 1;
    else if (police > 0) police -= 1;
    else break;
  }
  return { mafia, police, doctor, citizen: n - mafia - police - doctor };
}
