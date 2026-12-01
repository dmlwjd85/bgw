/**
 * 배포된 새 버전이 있는지 1분마다 확인한다.
 * 교실 폰은 페이지를 오래 열어 두므로, 새로 고치기 전까지 옛 화면이 남는다.
 * 새 버전이 있으면 화면 위에 '눌러서 새로 고침' 띠를 띄운다(자리는 새로 고쳐도 그대로 돌아온다).
 */
const BUILT = (import.meta.env.VITE_APP_VERSION as string | undefined) ?? '';

export function watchNewVersion(onNew: () => void): () => void {
  if (!BUILT || typeof fetch !== 'function') return () => {};
  let stopped = false;
  const base = (import.meta.env.BASE_URL as string | undefined) ?? '/';
  const root = base.replace(/mafia\/?$/, '');
  const check = async () => {
    try {
      const res = await fetch(`${root}version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { version?: string };
      if (!stopped && data.version && data.version !== BUILT) onNew();
    } catch {
      /* 연결이 끊겨도 게임은 계속한다 */
    }
  };
  const timer = window.setInterval(check, 60_000);
  window.setTimeout(check, 4000);
  return () => {
    stopped = true;
    window.clearInterval(timer);
  };
}

export function newVersionBarHtml(): string {
  return '<button type="button" class="new-version" data-act="reload-new">새 버전이 나왔어요 · 눌러서 새로 고침</button>';
}

export function reloadFresh() {
  const url = new URL(window.location.href);
  url.searchParams.set('v', Date.now().toString(36));
  window.location.replace(url.toString());
}
