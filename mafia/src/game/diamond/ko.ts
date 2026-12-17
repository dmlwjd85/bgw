/** 받침에 따라 조사를 고른다. 따옴표·괄호·숫자로 끝나도 앞 글자를 본다. */
const digits = '영일이삼사오육칠팔구';

function lastSyllable(word: string): number {
  for (let i = word.length - 1; i >= 0; i--) {
    const ch = word[i];
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) return code;
    if (ch >= '0' && ch <= '9') return digits.charCodeAt(Number(ch));
    if (/[a-zA-Z]/.test(ch)) return 0;
  }
  return 0;
}

/** 받침 번호. 받침이 없으면 0, ㄹ이면 8. */
function coda(word: string): number {
  const code = lastSyllable(word);
  return code ? (code - 0xac00) % 28 : 0;
}

export type Josa = '이/가' | '을/를' | '은/는' | '와/과' | '으로/로' | '이에요/예요' | '이었/였' | '이라/라' | '아/야';

export function josa(word: string, kind: Josa): string {
  const c = coda(word);
  switch (kind) {
    case '이/가': return c ? '이' : '가';
    case '을/를': return c ? '을' : '를';
    case '은/는': return c ? '은' : '는';
    case '와/과': return c ? '과' : '와';
    case '으로/로': return c && c !== 8 ? '으로' : '로';
    case '이에요/예요': return c ? '이에요' : '예요';
    case '이었/였': return c ? '이었' : '였';
    case '이라/라': return c ? '이라' : '라';
    case '아/야': return c ? '아' : '야';
  }
}

/** 낱말에 조사를 붙여 돌려준다. */
export function w(word: string, kind: Josa): string {
  return word + josa(word, kind);
}

/** "{who:이/가}"처럼 적은 자리에 낱말과 조사를 채운다. */
export function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)(?::([^}]+))?\}/g, (_, key: string, kind?: string) => {
    const word = vars[key] ?? '';
    return kind ? w(word, kind as Josa) : word;
  });
}

/** 이름 여러 개를 쉼표로 잇는다. */
export function listing(names: readonly string[]): string {
  return names.join(', ');
}
