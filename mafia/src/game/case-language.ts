import type { RoleId } from './roles';
import type { Mystery } from './casebook';
import type { Clue } from './case-ledger';

export const juniorRoles: Record<RoleId,{blurb:string;skills:string[]}> = {
  citizen:{blurb:'친구들과 마피아를 찾아요.',skills:['낮에는 친구들 말을 들어요.','밤에는 누가 마피아인지 맞혀 봐요.']},
  police:{blurb:'밤에 한 명을 살펴봐요.',skills:['궁금한 친구를 고르고 확인을 눌러요.','마피아인지 알게 돼요.']},
  doctor:{blurb:'밤에 한 명을 지켜요.',skills:['나를 지켜도 돼요.','어젯밤에 지킨 친구는 오늘 쉬어요.']},
  mafia:{blurb:'내가 마피아인 걸 숨겨요.',skills:['밤에 한 명을 골라 마을 밖으로 보내요.','우리 편이 다른 편만큼 많아지면 이겨요.']},
  detective:{blurb:'두 사람의 편을 알아봐요.',skills:['밤에 두 명을 골라요.','두 사람이 같은 편인지 알 수 있어요.']},
  avenger:{blurb:'떠날 때 한 명을 골라요.',skills:['마피아라고 생각하는 친구를 눌러요.']},
  lawyer:{blurb:'떠나는 친구를 도와요.',skills:['한 번만 붙잡을 수 있어요.','누구를 도울지 잘 생각해요.']},
};

export const juniorStories=[
  '빈 의자에 초대장이 하나 더 있어요. 누구 걸까요?',
  '종이 울린 뒤 집사가 안 보여요. 식탁에 쪽지가 있어요.',
  '어제는 경찰 배지가 하나였어요. 오늘은 두 개예요.',
  '그림 속 얼굴이 웃고 있어요. 어제는 안 웃었는데요!',
  '약속을 적은 종이가 둘로 찢어졌어요. 날짜도 달라요.',
  '검은 편지 안에 지도가 있어요. 빨간 실이 길을 알려 줘요.',
  '젖은 발자국이 벽 앞에서 뚝 끊겼어요. 숨은 문이 있을까요?',
  '저녁을 먹으러 왔더니 모두의 이름표가 한 칸씩 밀렸어요.',
  '노래를 듣다가 문 여는 소리가 났어요. 누가 온 걸까요?',
  '마지막 종이가 없어졌어요. 유리 위에 이름만 남았네요.',
];

export const juniorQuestions=[
  '어느 문으로 왔어요?', '어느 방에 있었어요?', '무슨 색 리본이에요?', '어떤 그림이에요?',
  '어떤 가면이에요?', '어떤 무늬예요?', '무슨 색 우산이에요?', '어디에 앉고 싶었어요?',
  '무슨 노래를 골랐어요?', '어떤 열쇠를 받았어요?',
];
const juniorStatements=[
  ['{v} 쪽으로 왔어요.', '저는 {v} 쪽으로 들어왔어요.'],
  ['저는 {v}에 있었어요.', '{v} 안에 있었어요.'],
  ['{v} 리본을 달았어요.', '내 리본은 {v}이에요.'],
  ['그림 이름은 「{v}」예요.', '「{v}」 그림을 골랐어요.'],
  ['{v} 가면을 썼어요.', '제 가면은 {v} 모양이에요.'],
  ['{v} 무늬가 있어요.', '편지에 {v} 그림이 있어요.'],
  ['{v} 우산을 가져왔어요.', '제 건 {v} 우산이에요.'],
  ['{v} 자리를 골랐어요.', '{v} 쪽에 앉고 싶었어요.'],
  ['「{v}」 노래를 골랐어요.', '제가 고른 노래는 「{v}」예요.'],
  ['{v} 하나를 받았어요.', '제 주머니에 {v} 하나가 있어요.'],
];
export function juniorStatement(m:Mystery,i:number,v:string) {
  const text=juniorStatements[m.trail][(m.plan.seed+i)%2];
  return text.replace('{v}이에요',(v.charCodeAt(v.length-1)-44032)%28?v+'이에요':v+'예요').replace('{v}',v);
}

// Clarifications explain the exact relation without introducing additional constraints.
export function clarify(c:Clue,n:(i:number)=>string) {
  const b=n(c.b), d=c.c==null?'':n(c.c);
  switch(c.kind) {
    case 'before':return b+'보다 번호가 작다는 뜻이에요. 바로 앞이라고는 안 했어요.';
    case 'after':return b+'보다 제 번호가 커요. 중간에 누가 있었는지는 말하지 않았어요.';
    case 'adjacent':return b+'과 제 번호 차이가 1이에요. 어느 쪽이 앞인지는 따로 생각하세요.';
    case 'apart':return b+'과 제 사이에 적어도 한 줄은 더 있다는 뜻이에요.';
    case 'gap':return b+'과 제 번호 차이는 2예요. 사이에 한 사람만 들어가죠.';
    case 'sameParity':return b+'과 제 번호 차이가 짝수예요. 둘 중 하나가 2번이면 나머지도 짝수여야 해요.';
    case 'between':return b+'과 '+d+' 중 누가 먼저든 상관없어요. 저는 두 사람 사이에 적었다는 뜻이에요.';
    case 'nearer':return '제 번호에서 양쪽 번호까지의 차이를 보세요. '+b+' 쪽이 '+d+' 쪽보다 작아요. 같으면 제 말과 어긋나죠.';
    case 'earlier':return '제가 먼저예요. '+b+'과 '+d+' 중 누가 두 번째인지는 제 말만으로는 알 수 없죠.';
    case 'later':return '두 분이 다 쓰고 나서 제가 적었어요. '+b+'과 '+d+'의 순서까지는 몰라요.';
    case 'row':return '위에서부터 세어 '+(c.b+1)+'번째 줄이에요.';
  }
}

const voices=[
 ['저는 숫자만큼은 기억해요.', '제 말을 조금만 더 들어 주세요.', '헷갈릴까 봐 속으로 세었어요.'],
 ['조건을 정확히 나누죠.', '맞는지 직접 대입해 보세요.', '제가 말한 범위만 따져 보세요.'],
 ['아, 제가 설명을 빠뜨렸나 봐요!', '잠깐, 이 부분을 다들 다르게 듣더라고요.', '종이에 써 보면 금방 보여요!'],
 ['번호만 보세요.', '정확히는 이래요.', '한 가지만요.'],
 ['말을 보태지 마세요!', '자, 제대로 들어요!', '한 번만 더 설명하죠.'],
 ['둘이 같이 세어 볼까요?', '제가 다시 설명해 볼게요.', '한 줄씩 짚어 보면 쉬워요.'],
];
export function explainOrder(m:Mystery,i:number,n:(i:number)=>string) {
  const clue=m.ledger?.clues.find(c=>c.a===i);
  if(!clue) return '';
  return voices[m.voices[i]][(m.plan.seed+i+m.notes.length)%3]+' '+clarify(clue,n);
}

// The order matches the six witness personalities. Each defence addresses
// the precise challenge at the time it was made, even after a later ballot.
const defences = {
  impossible: [
    '0표였어요? 제가 마음속으로 고른 이름을 말했나 봐요.',
    '0표라면 제 설명이 틀렸군요. 방금 말한 이름은 철회할게요.',
    '잠깐, 제가 그쪽을 찍었다고 했죠? 아, 고르려고 했던 이름이랑 섞였어요.',
    '0표군요. 제가 잘못 말했어요.',
    '네, 제가 이름을 잘못 댔어요! 그렇다고 제 표가 어디 갔는지 아세요?',
    '제가 헷갈렸네요. 그 이름 옆에 물음표 하나 그려 주세요.',
  ],
  early: [
    '그때는 아직 마감 전이었어요. 마지막까지 마음이 흔들렸거든요.',
    '제가 말한 시각과 투표가 닫힌 시각을 비교해 보세요. 그 사이에 바꿀 수 있었죠.',
    '제가 너무 일찍 말해 버렸네요. 끝나기 전에 한 번 더 눌렀어요.',
    '마감 직전에 바꿨어요.',
    '투표판이 열려 있었잖아요! 막판에 마음이 바뀌면 안 돼요?',
    '그때 한 말 옆에 시간을 적어 봐요. 아직 고칠 수 있었죠.',
  ],
  crowded: [
    '제 말만 이상한 건 아니죠? 같은 이름을 댄 사람들 얘기도 들어 주세요.',
    '겹치는 표가 있어요. 합계만으로 누구 말이 틀렸는지 가릴 수는 없죠.',
    '어라, 저 말고도요? 먼저 말한 사람부터 차례로 다시 물어봐요.',
    '표가 모자라죠. 제 말부터 의심한 이유는요?',
    '같은 이름을 말한 사람이 여럿인데 왜 저만 몰아세워요?',
    '우리 한 명씩 적어 볼까요? 누가 언제 그 이름을 꺼냈는지요.',
  ],
  revised: [
    '표를 바꿨다고 말하면 더 의심받을까 봐 망설였어요.',
    '투표 도중과 마감 뒤의 답이 달라요. 나중에 한 말이 제 최종 답이에요.',
    '처음엔 그쪽이 맞았어요. 그런데 다들 같은 얘길 하니까 오히려 망설여지더라고요.',
    '마감 전에 다시 골랐어요. 나중 답으로 적어 두세요.',
    '두 이름을 말한 건 맞아요. 바꿀 수 있을 때 바꿨다고요!',
    '처음 찍은 이름은 지워도 돼요. 나중에 대답한 이름을 남겨 주세요.',
  ],
  intent: [
    '처음에는 그럴 생각이었어요. 표를 주려니 확신이 안 섰어요.',
    '처음 말한 건 제 예상이었죠. 투표할 때는 근거가 약해 보였어요.',
    '말로 할 땐 쉬웠는데 막상 이름을 누르려니까 자꾸 걸리더라고요.',
    '처음 생각을 바꿨어요. 너무 앞서갔더군요.',
    '한번 이름을 말하면 끝까지 밀어야 해요? 다시 생각했어요!',
    '얘기를 더 들어 보길 잘했죠. 처음 찍으려던 사람은 조금 더 지켜보려고요.',
  ],
} as const;
export type AuditReason = keyof typeof defences;
export function auditReply(reason:string|undefined,voice:number) {
  if(!reason || !Object.hasOwn(defences,reason)) return;
  return defences[reason as AuditReason][voice];
}
