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

const BASE = 0xac00;
const isHangul = (code: number) => code >= BASE && code <= 0xd7a3;
const syllable = (cho: number, jung: number, jong: number) => String.fromCharCode(BASE + (cho * 21 + jung) * 28 + jong);
/** 밝은 모음(ㅏ, ㅑ, ㅗ)이면 '아', 아니면 '어'로 이어진다. */
const bright = (jung: number) => jung === 0 || jung === 2 || jung === 8;

/**
 * "젖은 장갑을 말림"처럼 수첩에 적는 말투를 "젖은 장갑을 말렸어요."처럼 입으로 하는 말로 바꾼다.
 * '-ㅁ/-음'으로 끝나지 않으면 그대로 돌려준다.
 */
export function spoken(act: string): string {
  const text = act.trim().replace(/\.$/, '');
  const last = text.charCodeAt(text.length - 1);
  if (!isHangul(last)) return text + '.';
  const head = text.slice(0, -1);
  const at = last - BASE;
  const cho = Math.floor(at / 588), jung = Math.floor((at % 588) / 28), jong = at % 28;
  const prev = head.charCodeAt(head.length - 1);
  const prevJung = isHangul(prev) ? Math.floor(((prev - BASE) % 588) / 28) : -1;
  const prevJong = isHangul(prev) ? (prev - BASE) % 28 : -1;
  // 먹음, 닦음, 모음: 앞 글자의 모음에 맞춘다.
  if (text.endsWith('음') && prevJung >= 0) return head + (bright(prevJung) ? '았어요.' : '었어요.');
  // 만듦, 빪: ㄹ 받침으로 돌려놓는다.
  if (jong === 10) return head + syllable(cho, jung, 8) + (bright(jung) ? '았어요.' : '었어요.');
  if (jong !== 16) return text + '.';
  const past = (j: number) => head + syllable(cho, j, 20) + '어요.';
  if (cho === 18 && jung === 0) return head + '했어요.';
  switch (jung) {
    case 0: case 1: case 4: case 5: case 6: case 9: case 14: return past(jung);
    case 8: return past(9);
    case 13: return past(14);
    case 20: return past(6);
    case 18: {
      // 고르다 → 골랐어요. 앞 글자에 받침이 없을 때만 그렇다. 따르다, 치르다는 따랐어요, 치렀어요.
      if (cho === 5 && prevJong === 0 && !/[따치]름$/.test(text)) {
        const p = prev - BASE;
        return head.slice(0, -1) + String.fromCharCode(BASE + p + 8) + syllable(5, bright(prevJung) ? 0 : 4, 20) + '어요.';
      }
      return past(prevJung >= 0 && bright(prevJung) ? 0 : 4);
    }
    default: return head + syllable(cho, jung, 0) + '었어요.';
  }
}
