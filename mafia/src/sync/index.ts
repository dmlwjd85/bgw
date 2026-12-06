import { newKeyB64 } from './crypto';
import { loadFirebaseSettings } from './config';
import { storeTabKey, tabIdentity } from './identity';
import { freshImport } from '../stale';
import type { HostHandle, PlayerHandle } from './types';

export async function connectHost(): Promise<HostHandle> {
  const settings = await loadFirebaseSettings();
  if (settings) {
    const { FirebaseHost } = await freshImport(() => import('./firebase'));
    const host = new FirebaseHost(settings);
    await host.ready();
    return host;
  }
  const { LocalHost } = await freshImport(() => import('./local'));
  return new LocalHost();
}

export async function connectPlayer(): Promise<{ player: PlayerHandle; returning: boolean }> {
  const ident = tabIdentity();
  const settings = await loadFirebaseSettings();
  if (settings) {
    const { FirebasePlayer } = await freshImport(() => import('./firebase'));
    const player = new FirebasePlayer(settings, ident.token);
    await player.ready();
    return { player, returning: ident.returning };
  }
  const { LocalPlayer } = await freshImport(() => import('./local'));
  const key = ident.key || (await newKeyB64());
  if (!ident.key) storeTabKey(key);
  return { player: new LocalPlayer(ident.token, key), returning: ident.returning };
}

export type { HostHandle, PlayerHandle };
