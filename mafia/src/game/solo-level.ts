// Only the on-device game uses these presets. The three network room settings stay compatible.
// file: 사건 파일(자정의 다이아몬드)에서 함께하는 AI 수. mafia: 마피아 수. safe: 이 날까지의 밤에는 마피아가 사람을 노리지 않는다(시작하자마자 구경꾼이 되지 않게).
// belief: 수첩으로 밝힌 모순을 시민 AI가 얼마나 믿어 주는지. 추리한 만큼 판이 움직이게 한다.
// calm: AI가 사람을 의심하는 세기(1이면 AI끼리와 같다). hit: 수첩의 거짓말한 사람이 마피아일 확률.
// wit: 시민 AI가 대화 속 단서를 무겁게 보는 정도.
// letters: 아침 쪽지에서 만나 볼 사람 수(0이면 쪽지가 없다).
// noise: 정전 때 발소리가 나는 자리 수(네 곳 중).
// 값은 scripts/check-solo.ts로 재서 정했다.
export const levels = {
  easy: {name:'쉬움', age:'7~8세', tip:'둘 중 한 명을 찾아요. 다 읽을 때까지 기다려요.', bots:4, file:4, mafia:1, safe:1, belief:1, noise:1, letters:2, calm:0.4, hit:0.55, wit:1.4, suspects:2, pace:0.5, day:180, vote:75, night:60, base:'easy'},
  normal: {name:'보통', age:'13세쯤', tip:'세 사람의 말과 기록을 직접 비교해요.', bots:6, file:5, mafia:2, safe:1, belief:2, noise:1, letters:3, calm:0.7, hit:0.6, wit:1.4, suspects:3, pace:0.8, day:100, vote:40, night:35, base:'normal'},
  hard: {name:'어려움', age:'청소년', tip:'네 사람의 말을 엮어 이름이 지워진 장부를 복원해요.', bots:6, file:6, mafia:2, safe:1, belief:1.6, noise:1, letters:4, calm:1, hit:0.64, wit:1, suspects:4, pace:1, day:90, vote:30, night:25, base:'hard'},
  humanoid: {name:'휴머노이드', age:'고급 추리', tip:'수첩으로 누명을 풀어요. 장부 제출은 두 번뿐이에요.', bots:7, file:7, mafia:2, safe:0, belief:1, noise:2, letters:0, calm:1, hit:0, wit:1, suspects:6, pace:1, day:85, vote:25, night:25, base:'hard'},
} as const;
export type SoloLevel=keyof typeof levels;
export const levelKeys=Object.keys(levels) as SoloLevel[];
export function isLevel(v:unknown):v is SoloLevel {
  return typeof v==='string' && Object.hasOwn(levels,v);
}
export function preset(key:SoloLevel) {
  const p=levels[key];
  return {daySeconds:p.day,nightStepSeconds:p.night,voteSeconds:p.vote,difficulty:p.base,talkSpeed:p.pace};
}
