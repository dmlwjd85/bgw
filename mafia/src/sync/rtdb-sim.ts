/**
 * Firebase Realtime Database와 같은 저장 규칙의 메모리 구현.
 * - undefined는 쓰지 않는다.
 * - 객체 안의 null은 삭제한다.
 * - 전부 null인 배열은 필드 자체가 없어진다.
 * - 구멍 난 배열은 {"0": ...} 같은 객체로 돌아온다.
 */
export function toRtdb(value: unknown): unknown {
  if (value === undefined || value === null) return undefined;
  if (Array.isArray(value)) {
    const obj: Record<string, unknown> = {};
    for (let i = 0; i < value.length; i++) {
      const item = toRtdb(value[i]);
      if (item !== undefined) obj[String(i)] = item;
    }
    const keys = Object.keys(obj);
    if (keys.length === 0) return undefined;
    const nums = keys.map(Number).sort((a, b) => a - b);
    const dense = nums[0] === 0 && nums.every((n, i) => n === i);
    if (dense) return nums.map((n) => obj[String(n)]);
    return obj;
  }
  if (typeof value === 'object') {
    const obj: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      const next = toRtdb(item);
      if (next !== undefined) obj[key] = next;
    }
    return obj;
  }
  return value;
}

export class MemoryRtdb {
  private root: unknown = {};

  set(path: string, value: unknown) {
    const cooked = toRtdb(JSON.parse(JSON.stringify(value)));
    this.put(path, cooked);
  }

  get(path: string): unknown {
    return this.lookup(path);
  }

  remove(path: string) {
    this.put(path, undefined);
  }

  snapshot(): unknown {
    return this.root;
  }

  private parts(path: string): string[] {
    return path.split('/').filter(Boolean);
  }

  private lookup(path: string): unknown {
    let cursor: unknown = this.root;
    for (const key of this.parts(path)) {
      if (!cursor || typeof cursor !== 'object') return null;
      cursor = (cursor as Record<string, unknown>)[key];
    }
    return cursor ?? null;
  }

  private put(path: string, value: unknown) {
    const keys = this.parts(path);
    if (keys.length === 0) {
      this.root = value ?? {};
      return;
    }
    if (!this.root || typeof this.root !== 'object') this.root = {};
    let cursor = this.root as Record<string, unknown>;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      const next = cursor[key];
      if (!next || typeof next !== 'object') cursor[key] = {};
      cursor = cursor[key] as Record<string, unknown>;
    }
    const last = keys[keys.length - 1];
    if (value === undefined) delete cursor[last];
    else cursor[last] = value;
  }
}
