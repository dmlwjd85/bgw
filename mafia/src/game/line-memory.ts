/**
 * 전에 들은 말 기억. 혼자 하기를 여러 판 할 때 AI가 같은 대사를 되풀이하지 않도록,
 * 이름과 말버릇을 뗀 대사 뼈대를 짧은 값으로 남겨 두고 오래된 것부터 다시 꺼내 쓴다.
 */
import { TIC_HEADS, TIC_TAILS } from './bot-lines';

export const HEARD_KEEP = 1200;

/** 이름은 ○로 바꾸고 말머리·말꼬리를 떼어, 사람만 바뀐 같은 대사를 같은 말로 친다. */
export function lineShape(text: string, names: readonly string[]): string {
  let t = text;
  for (const name of [...names].sort((a, b) => b.length - a.length)) if (name) t = t.split(name).join('○');
  for (const head of TIC_HEADS) if (t.startsWith(`${head} `)) { t = t.slice(head.length + 1); break; }
  for (const tail of TIC_TAILS) if (t.endsWith(` ${tail}`)) { t = t.slice(0, -tail.length - 1); break; }
  return t;
}

export function lineMark(text: string, names: readonly string[]): string {
  const t = lineShape(text, names);
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** 들은 말을 맨 뒤로 보낸다. 앞쪽일수록 오래전에 들은 말. */
export function hear(heard: readonly string[], mark: string): string[] {
  return [...heard.filter((m) => m !== mark), mark].slice(-HEARD_KEEP);
}

/** 처음 듣는 말만, 없으면 가장 오래전에 들은 셋 중 하나까지만 남긴다. */
export function leastHeard(lines: string[], heard: readonly string[] | undefined, names: readonly string[]): string[] {
  if (!heard?.length || lines.length < 2) return lines;
  const at = new Map(heard.map((mark, i) => [mark, i]));
  const rows = lines.map((text) => ({ text, at: at.get(lineMark(text, names)) ?? -1 }));
  const unheard = rows.filter((row) => row.at < 0);
  return (unheard.length ? unheard : rows.sort((a, b) => a.at - b.at).slice(0, 3)).map((row) => row.text);
}
