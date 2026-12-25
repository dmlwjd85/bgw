/** 받침에 맞춘 조사: josa('비단', '을', '를') → '비단을' */
export function josa(word: string, withBatchim: string, without: string): string {
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return word + without;
  return word + ((last - 0xac00) % 28 ? withBatchim : without);
}
export const iGa = (w: string) => josa(w, '이', '가');
export const eulReul = (w: string) => josa(w, '을', '를');
export const eunNeun = (w: string) => josa(w, '은', '는');
/** 으로/로 (ㄹ 받침은 '로') */
export function euro(word: string): string {
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return `${word}로`;
  const b = (last - 0xac00) % 28;
  return word + (b && b !== 8 ? '으로' : '로');
}
