import {
  type Color,
  type Move,
  type Position,
  makeMove,
  inCheck,
  legalMoves,
  insufficientMaterial,
  parseSq,
  sqName,
} from './engine';
import { jApply, jLegal, jName, jCheck, jSquare, jResult, values } from './janggi';
import { PIECE_NAME } from './pieces';
import { PIECE_VALUE, positionKey } from './game';
export const isJ = (p: Position) => p.board.length === 90;
export const apply = (p: Position, m: Move) => (isJ(p) ? jApply(p, m) : makeMove(p, m));
export const legal = (p: Position) => (isJ(p) ? jLegal(p) : legalMoves(p));
export const check = (p: Position) => (isJ(p) ? jCheck(p) : inCheck(p));
export const side = (p: Position, turn: Color = p.turn) =>
  isJ(p) ? (turn === 'w' ? '초' : '한') : turn === 'w' ? '흰색' : '검은색';
export const label = (p: Position, token: string) =>
  isJ(p) ? jName[token] : PIECE_NAME[token.toLowerCase() as keyof typeof PIECE_NAME];
export const worth = (p: Position, token: string) =>
  isJ(p) ? values[token.toLowerCase()] : PIECE_VALUE[token.toLowerCase() as keyof typeof PIECE_VALUE];
export const square = (p: Position, n: number) => (isJ(p) ? jSquare(n) : sqName(n));
export const index = (j: boolean, id: string) =>
  j ? (Number(id.slice(1)) - 1) * 9 + id.charCodeAt(0) - 97 : parseSq(id);
export const same = (a: Move, b: Move) => a.from === b.from && a.to === b.to && a.promo === b.promo;
export const moveLabel = (p: Position, m: Move) =>
  m.from < 0
    ? '한 수 쉬기'
    : label(p, m.piece) +
      ' ' +
      square(p, m.from) +
      ' → ' +
      square(p, m.to) +
      (m.promo ? ' · ' + label(p, m.promo) : '');
export function result(p: Position, history: Position[], moves: Move[]) {
  if (isJ(p)) return jResult(p, history, moves);
  if (!legalMoves(p).length)
    return inCheck(p)
      ? (p.turn === 'w' ? '검은색' : '흰색') + ' 승리! 킹이 공격받고 있고 빠져나갈 길도 없어요. 체크메이트예요.'
      : '체크는 아닌데 둘 수 있는 수가 없어요. 스테일메이트로 비겼어요.';
  if (insufficientMaterial(p.board)) return '남은 말로는 체크메이트를 할 수 없어서 비겼어요.';
  if (p.half >= 100) return '폰을 움직이거나 말을 잡지 않고 각자 50수씩 두어 비겼어요.';
  const key = positionKey(p);
  return history.filter((h) => positionKey(h) === key).length >= 3
    ? '같은 자리에 같은 차례가 세 번 돌아와서 비겼어요.'
    : '';
}
export interface Reading {
  best: Move;
  score: number;
  reply?: Move;
  depth: number;
}
