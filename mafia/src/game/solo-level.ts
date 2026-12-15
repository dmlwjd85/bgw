// Only the on-device game uses these presets. The three network room settings stay compatible.
export const levels = {
  easy: {name:'쉬움', age:'7~8세', tip:'둘 중 한 명을 찾아요. 다 읽을 때까지 기다려요.', bots:4, suspects:2, pace:0.5, day:180, vote:75, night:60, base:'easy'},
  normal: {name:'보통', age:'13세쯤', tip:'세 사람의 말과 기록을 직접 비교해요.', bots:5, suspects:3, pace:0.8, day:100, vote:40, night:35, base:'normal'},
  hard: {name:'어려움', age:'청소년', tip:'네 사람의 말을 엮어 이름이 지워진 장부를 복원해요.', bots:6, suspects:4, pace:1, day:90, vote:30, night:25, base:'hard'},
  humanoid: {name:'휴머노이드', age:'고급 추리', tip:'여섯 명 중 한 명이 두 번 거짓말해요. 순서까지 밝혀요.', bots:7, suspects:6, pace:1, day:120, vote:35, night:30, base:'hard'},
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
