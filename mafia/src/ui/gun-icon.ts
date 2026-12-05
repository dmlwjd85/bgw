import { ART } from '../assets';

/** 글 속 🔫 자리에 들어가는 어두운 도트 리볼버 그림(글자 높이에 맞춘다). */
export const GUN_INLINE = `<img class="gun-inline" src="${ART.gunMark}" alt="총" aria-hidden="true">`;

/** 이미 이스케이프된 HTML 속의 🔫 이모지를 도트 리볼버 그림으로 바꾼다. */
export function withGun(html: string): string {
  return html.split('🔫').join(GUN_INLINE);
}
