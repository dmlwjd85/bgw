/**
 * 사건 파일 01 · 자정의 다이아몬드.
 * 사건 생성은 diamond/case.ts, 규칙은 diamond/play.ts, 결말은 diamond/ending.ts, AI 친구는 diamond/bots.ts에 있다.
 */
export type { PreviousDeal } from './diamond/case';
export type { Ending } from './diamond/ending';
export type { Arrest, Ask, Backroom, Diamond, FileHand, HandItem, HandSpot, Line, Shown } from './diamond/play';
export { dealDiamond, fileAction, fileAdvance, fileLeave, handFor, normalizeFile, restoreHand } from './diamond/play';
export { fromSlip, toSlip } from './diamond/codec';
