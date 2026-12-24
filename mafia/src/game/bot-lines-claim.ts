/**
 * 직업 밝히기(참말이든 거짓말이든)와 거짓말 잡기 대사.
 * 사람은 공통 줄(all)에서, AI는 공통 줄 + 자기 성격 줄에서 꺼낸다.
 * 이름은 "○○ 님" 꼴로 받는다(님 → 이/은/을/과).
 */
import type { Pool } from './bot-lines';

/** 밝힐 수 있는 직업. 순서가 곧 번호(채팅에 숫자로 실어 보낸다). */
export const CLAIM_ROLES = ['police', 'doctor', 'lawyer', 'detective', 'avenger', 'citizen'] as const;
export type ClaimRole = (typeof CLAIM_ROLES)[number];

export const CLAIM_NAME: Record<ClaimRole, string> = {
  police: '경찰',
  doctor: '의사',
  lawyer: '변호사',
  detective: '탐정',
  avenger: '복수의 화신',
  citizen: '시민',
};

/** 받침이 있으면 a, 없으면 b. */
function josa(word: string, a: string, b: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return word + (code >= 0 && code <= 11171 && code % 28 !== 0 ? a : b);
}
const iye = (w: string) => (josa(w, '이에요', '예요'));
export const ira = (w: string) => josa(w, '이라고', '라고');
export const iraseo = (w: string) => josa(w, '이라서', '라서');
const iga = (w: string) => josa(w, '이', '가');
const eun = (w: string) => josa(w, '은', '는');
const imyeon = (w: string) => josa(w, '이면', '면');
const ieotdaga = (w: string) => josa(w, '이었다가', '였다가');
const irami = (w: string) => josa(w, '이라며요', '라며요');
/** 으로/로(ㄹ 받침은 로). */
function ro(w: string): string {
  const code = w.charCodeAt(w.length - 1) - 0xac00;
  const jong = code >= 0 && code <= 11171 ? code % 28 : 0;
  return w + (jong === 0 || jong === 8 ? '로' : '으로');
}

/** 직업을 밝히는 말. */
export function claimRole(role: ClaimRole): Pool {
  const r = CLAIM_NAME[role];
  const common = [
    `이제 말할게요. 저 ${iye(r)}.`,
    `숨기려고 했는데 안 되겠네요. 제 직업은 ${iye(r)}.`,
    `다들 들어 봐요. 저 진짜 ${iye(r)}.`,
    `제 카드요? ${iye(r)}. 거짓말 아니에요.`,
    `저를 의심하기 전에 알아 두세요. 저 ${iye(r)}.`,
    `더 숨길 이유가 없네요. 저는 ${iye(r)}.`,
    `${r} 카드 받은 사람, 바로 저예요.`,
    `솔직하게 밝힐게요. ${r}, 저예요.`,
  ];
  const extra: Record<ClaimRole, string[]> = {
    police: ['밤마다 한 명씩 조사하고 있었어요. 제가 경찰이에요.', '경찰인 제가 죽으면 조사 결과도 같이 사라져요. 저 남겨 둬요.'],
    doctor: ['밤마다 누군가를 지켜 왔어요. 제가 의사예요.', '의사인 저를 내보내면 밤에 아무도 못 지켜요.'],
    lawyer: ['최후의 변론은 제가 해요. 저 변호사예요.', '변호사인 제가 있어야 억울한 사람을 살릴 수 있어요.'],
    detective: ['밤마다 두 사람씩 대조해 봤어요. 저 탐정이에요.', '누가 같은 편인지 저는 알 수 있어요. 탐정이거든요.'],
    avenger: ['경고할게요. 저 복수의 화신이에요. 저를 보내면 한 명은 데려가요.', '저 찍기 전에 잘 생각해요. 복수의 화신은 혼자 안 떠나요.'],
    citizen: ['특별한 능력은 없어요. 그냥 시민이에요.', '저 평범한 시민이에요. 대신 눈은 크게 뜨고 있어요.'],
  };
  return {
    all: [...common, ...extra[role]],
    timid: [`저, 저기… 사실 ${iye(r)}…`, `무서워서 말 못 했는데… 저 ${iye(r)}.`],
    sleuth: [`정보를 하나 드리죠. 저는 ${iye(r)}. 이걸로 판을 다시 계산해 봐요.`],
    chatty: [`아 진짜 이 말까지 하게 될 줄 몰랐네! 저 ${iye(r)}! 믿어 줘요!`],
    cool: [`${iye(r)}. 그 이상은 말 안 할게요.`],
    hothead: [`됐어요, 다 밝힐게요! 저 ${iye(r)}! 됐죠?!`],
    sunny: [`괜찮아요, 밝힐게요! 저 ${iye(r)}! 같이 마피아 찾아요!`],
  };
}

/** 경찰이라고 밝히며 조사 결과까지 말하기(참말일 수도, 지어낸 것일 수도). */
export function claimPoliceResult(t: string, mafia: boolean): Pool {
  return mafia
    ? {
        all: [
          `저 경찰이에요. 어젯밤 ${t}을 조사했는데, 마피아였어요.`,
          `경찰로서 말할게요. ${t}, 마피아예요.`,
          `제가 경찰이에요. 조사 결과 ${t}이 마피아로 나왔어요.`,
          `숨길 때가 아니에요. 저 경찰이고, ${t}이 마피아예요.`,
        ],
        hothead: [`경찰이 말하는데 ${t} 마피아라고요! 오늘 내보내요!`],
        cool: [`경찰입니다. ${t}, 마피아.`],
      }
    : {
        all: [
          `저 경찰이에요. ${t}을 조사했는데 마피아가 아니었어요.`,
          `경찰로서 보증할게요. ${t}은 시민이에요.`,
          `제가 경찰인데요, ${t}은 깨끗하게 나왔어요.`,
          `${t}은 빼 줘요. 경찰인 제가 조사했어요.`,
        ],
      };
}

/** 거짓말을 잡는 이유. 순서가 곧 번호. */
export const CATCH_CODES = ['absent', 'dup', 'flip', 'real', 'late', 'generic'] as const;
export type CatchCode = (typeof CATCH_CODES)[number];

/**
 * 거짓말 잡기.
 * t: 잡히는 사람, r: 그 사람이 밝힌 직업, x: 같은 직업을 밝힌 다른 사람(dup) 또는 예전에 밝힌 직업(flip).
 */
export function catchLie(code: CatchCode, t: string, r: string, x = ''): Pool {
  switch (code) {
    case 'absent':
      return {
        all: [
          `잠깐만요. 이번 판에는 ${iga(r)} 없어요! ${t}, 방금 거짓말했죠?`,
          `${t}, ${ira(r)}요? 이 방 설정에 ${r} 자체가 없는데요?`,
          `다들 들었죠? 없는 직업을 댔어요. ${t}은 거짓말쟁이예요.`,
          `${r} 카드는 이번 판에 아예 안 나왔어요. ${t}, 왜 그런 말을 해요?`,
          `${t}이 말한 ${r}, 이번 판엔 없어요. 들통났네요.`,
          `없는 직업으로 둘러대다니… ${t}, 마피아 아니에요?`,
        ],
        sleuth: [`설정표를 보세요. ${r} 0명. 그러니 ${t}의 말은 사실일 수 없어요.`],
        hothead: [`${r} 없다고요, 이번 판에! ${t} 딱 걸렸어요!`],
      };
    case 'dup':
      return {
        all: [
          `${t}도 ${x}도 ${ira(r)} 하네요. ${eun(r)} 한 명뿐인데, 둘 중 하나는 거짓말이에요.`,
          `이상하네요. ${iga(r)} 두 명이에요? ${t}, ${x}보다 늦게 말했잖아요.`,
          `${x}이 먼저 ${ira(r)} 했어요. ${t}, 지금 따라 한 거죠?`,
          `${r} 자리는 하나예요. ${t}과 ${x} 중에 가짜가 있어요.`,
          `${t}, ${x}이 ${r}인데 당신도 ${ira(r)}요? 말이 안 돼요.`,
          `둘 다 ${ira(r)}? ${t}, 증명해 봐요.`,
        ],
        sleuth: [`${eun(r)} 한 자리. 주장한 사람은 둘. 둘 중 하나는 마피아일 확률이 높아요.`],
      };
    case 'flip':
      return {
        all: [
          `${t}, 아까는 ${ira(x)} 했잖아요. 이제 와서 ${ira(r)}요?`,
          `말이 바뀌었어요. 처음엔 ${x}, 지금은 ${r}. ${t}, 뭐가 진짜예요?`,
          `${t}, 직업이 하루 만에 바뀌나요? ${x}에서 ${ro(r)}?`,
          `기록 다 남아 있어요. ${t}은 ${ira(x)} 했었어요.`,
          `${t}의 말이 오락가락해요. ${ieotdaga(x)} ${ieotdaga(r)}.`,
          `직업을 바꿔 말하는 사람은 하나뿐이에요. 거짓말하는 사람이죠, ${t}.`,
        ],
        hothead: [`${t}! 아까는 ${irami(x)}! 거짓말 그만해요!`],
      };
    case 'real':
      return {
        all: [
          `${t}, 그건 거짓말이에요. 진짜 ${eun(r)} 저예요.`,
          `웃기지 마요. ${eun(r)} 저예요. ${t}이 가짜예요.`,
          `${t}이 ${ira(r)}요? 제가 ${iye(r)}. 가짜가 나왔네요.`,
          `이제 확실해졌어요. 진짜 ${r}인 제가 보기엔, ${t}이 마피아예요.`,
          `${r} 카드는 제 손에 있어요. ${t}, 왜 그 직업을 사칭해요?`,
          `둘 다 ${r}일 순 없어요. 저는 진짜고, ${t}은 아니에요.`,
        ],
        cool: [`${eun(r)} 저예요. ${t}은 가짜.`],
      };
    case 'late':
      return {
        all: [
          `${t}, 몰리고 나서야 ${ira(r)} 하네요. 좀 늦지 않았어요?`,
          `물음표가 쌓이니까 갑자기 ${iye(r)}? 너무 편리한데요.`,
          `${eun(r)} 보통 이렇게 쫓기고 나서야 밝히진 않아요, ${t}.`,
          `${t}, 진짜 ${imyeon(r)} 왜 아까는 가만있었어요?`,
          `위기 때 꺼내는 직업 카드, 믿기 어려워요. ${t}.`,
          `${t}이 ${ira(r)} 한 타이밍이 수상해요.`,
        ],
      };
    default:
      return {
        all: [
          `${t}, ${josa(r, '이라는', '라는')} 말 못 믿겠어요.`,
          `${t}, 진짜 ${imyeon(r)} 증거를 대 봐요.`,
          `${josa(r, '이라는', '라는')} 말, 마피아도 할 수 있어요. ${t}.`,
          `${t}의 ${r} 주장, 저는 반대예요.`,
          `${t}이 ${r}? 제 감은 아니라고 해요.`,
          `${ira(r)} 하면 다 믿어 줄 줄 알았어요? ${t}.`,
        ],
      };
  }
}

/** 거짓말쟁이로 몰렸을 때의 대답. honest: 정말 그 직업일 때. t: 나를 몬 사람. */
export function caughtReply(t: string, r: string, honest: boolean): Pool {
  return honest
    ? {
        all: [
          `${t}, 저 진짜 ${iye(r)}. 저를 내보내면 후회할 거예요.`,
          `의심은 자유지만, ${eun(r)} 정말 저예요. 오늘 밤이 지나면 알게 될 거예요.`,
          `${t}이야말로 왜 저를 흔들어요? 진짜 ${r}을 치우려는 거 아니에요?`,
          `저는 말 바꾼 적 없어요. 처음부터 ${iye(r)}.`,
          `${t}, 제가 거짓말쟁이면 내일 아침에 증명해 보일게요.`,
          `${r} 카드, 보여 줄 수만 있으면 보여 주고 싶어요. 진짜예요.`,
        ],
        cool: [`${iye(r)}. 믿든 말든.`],
        hothead: [`진짜라니까요! ${t}, 당신이 더 수상해요!`],
      }
    : {
        all: [
          `아, 아니… 제 말은 그게 아니라…`,
          `${t}, 말꼬리 잡지 마요. 중요한 건 그게 아니잖아요.`,
          `제가 착각했을 수도 있죠. 그렇다고 마피아는 아니에요.`,
          `그, 그건… 일단 다른 사람 얘기부터 해요.`,
          `${t}, 왜 저만 붙잡고 늘어져요? 수상하네요.`,
          `잠깐만요, 제가 뭘 잘못 말했는지 모르겠는데요…`,
        ],
        timid: [`히익… 아, 아니에요… 그냥 무서워서 그랬어요…`],
        hothead: [`뭐요?! 말 한마디 실수한 걸로 몰아가요?!`],
      };
}
