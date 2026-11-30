export interface FirebaseSettings {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
}

export async function loadFirebaseSettings(): Promise<FirebaseSettings | null> {
  // 마피아와 같이 ?local=1 이면 이 컴퓨터 시험 모드로 연다.
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('local') === '1') return null;
  const loaders = import.meta.glob('../firebase-config.ts');
  const load = loaders['../firebase-config.ts'];
  if (!load) return null;
  const mod = (await load()) as {
    useFirebase?: boolean;
    firebaseConfig?: Partial<FirebaseSettings>;
  };
  if (!mod.useFirebase || !mod.firebaseConfig?.apiKey || !mod.firebaseConfig.databaseURL || !mod.firebaseConfig.projectId) {
    return null;
  }
  return {
    apiKey: mod.firebaseConfig.apiKey,
    authDomain: mod.firebaseConfig.authDomain ?? '',
    databaseURL: mod.firebaseConfig.databaseURL,
    projectId: mod.firebaseConfig.projectId,
  };
}
