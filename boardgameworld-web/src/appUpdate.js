// 설치판(홈 화면 앱)에는 새로고침 단추가 없어 옛 화면이 남기 쉽다.
// 배포 때 넣은 버전과 서버의 version.json을 비교해 새 버전이 있으면 '업데이트 설치'를 띄운다.
const BASE = import.meta.env.BASE_URL || '/';

export const BUILT_VERSION = import.meta.env.VITE_APP_VERSION || 'dev';
export const BUILT_AT = import.meta.env.VITE_APP_BUILT_AT || '';

/** 보드게임 월드에 딸린 게임 첫 화면. 설치 때 같이 새로 받아 둔다. */
const PAGES = ['', 'index.html', 'mafia/', 'lens/', 'gems/dhs/', 'chess/', 'aquarium/', 'hockey/'];

export async function fetchLatestVersion() {
  const res = await fetch(`${BASE}version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`version ${res.status}`);
  const data = await res.json();
  return { version: String(data.version || ''), builtAt: String(data.builtAt || '') };
}

export function isNewer(latest) {
  return !!latest && BUILT_VERSION !== 'dev' && latest !== BUILT_VERSION;
}

/** 옛 파일 대신 서버 것을 새로 받아 두고 다시 켠다. 진행 기록(브라우저 저장)은 건드리지 않는다. */
export async function installUpdate() {
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations?.()) || [];
    await Promise.all(regs.map((reg) => reg.update().catch(() => {})));
  } catch {
    /* 서비스 워커가 없으면 그냥 넘어간다 */
  }
  await Promise.all(
    PAGES.map((page) => fetch(`${BASE}${page}`, { cache: 'reload' }).catch(() => null)),
  );
  const url = new URL(window.location.href);
  url.searchParams.set('v', Date.now().toString(36));
  window.location.replace(url.toString());
}

/** 2026-11-30T13:40:00Z → 11.30 22:40 (보는 기기 시간) */
export function versionLabel(builtAt) {
  const d = builtAt ? new Date(builtAt) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}.${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
