import type { PublicState } from '../game/types';
import { clockOf } from '../game/engine';

const DAYS = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째'];

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);
}

export function dayLabel(day: number): string {
  if (day <= 0) return '대기';
  return DAYS[day - 1] ?? `${day}번째`;
}

export function phaseLabel(pub: PublicState): string {
  if (pub.phase === 'lobby') return '대기실';
  if (pub.phase === 'night') return `${dayLabel(pub.day)} 밤`;
  if (pub.phase === 'morning') return `${dayLabel(pub.day)} 아침`;
  if (pub.phase === 'day') return `${dayLabel(pub.day)} 낮`;
  if (pub.phase === 'vote' || pub.phase === 'reveal') return `${dayLabel(pub.day)} 투표`;
  if (pub.phase === 'roulette') return '룰렛';
  if (pub.phase === 'ended') return pub.winner === 'mafia' ? '마피아 승리' : '시민 승리';
  return '';
}

export function clockText(pub: PublicState, now: number): { text: string; ratio: number; low: boolean } | null {
  return clockOf(pub, now);
}
