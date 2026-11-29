function bytesToB64(bytes: Uint8Array): string {
  let text = '';
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text);
}

function b64ToBytes(value: string): ArrayBuffer {
  const text = atob(value);
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

async function importKey(keyB64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', b64ToBytes(keyB64), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function newKeyB64(): Promise<string> {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 128 }, true, ['encrypt', 'decrypt']);
  const raw = await crypto.subtle.exportKey('raw', key);
  return bytesToB64(new Uint8Array(raw));
}

export async function encryptJson(keyB64: string, value: unknown): Promise<string> {
  const key = await importKey(keyB64);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(value));
  const buf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  return `${bytesToB64(iv)}.${bytesToB64(new Uint8Array(buf))}`;
}

export async function decryptJson<T>(keyB64: string, payload: string): Promise<T> {
  const [ivB, dataB] = payload.split('.');
  if (!ivB || !dataB) throw new Error('암호문이 올바르지 않습니다.');
  const key = await importKey(keyB64);
  const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(ivB) }, key, b64ToBytes(dataB));
  return JSON.parse(new TextDecoder().decode(buf)) as T;
}
