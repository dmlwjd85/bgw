// 스토어 앱(구글플레이·앱스토어용 Capacitor 껍데기) 안에서 돌 때만 달라지는 것들을 한곳에 모은다.
// 웹(GitHub Pages)에서는 아무것도 바뀌지 않는다. 빌드할 때 VITE_BGW_APP=1 을 주면 앱용이 된다.
//
// 앱 안에서는 화면 파일이 기기에 들어 있고 주소가 https://localhost/ 로 보인다. 그래서
// 1) 폴더 주소(./mafia/)는 열리지 않으므로 index.html 을 붙여야 하고,
// 2) 초대 링크·QR에 지금 주소를 쓰면 다른 기기에서 열 수 없으므로 공개 사이트 주소를 써야 한다.

/** 앱용 빌드인지. 테스트 러너에는 import.meta.env 가 없어 거짓이다. */
export const APP_BUILD = import.meta.env?.VITE_BGW_APP === '1';

/** 다른 기기가 열 수 있는 공개 사이트 주소(끝에 / 포함). */
export const PUBLIC_SITE = import.meta.env?.VITE_BGW_SITE || 'https://dmlwjd85.github.io/bgw/';

/** 앱에서는 폴더로 끝나는 주소에 index.html 을 붙인다. './mafia/?room=1#play' → './mafia/index.html?room=1#play' */
export function pageHref(href, app = APP_BUILD) {
  const text = String(href);
  if (!app) return text;
  return text.replace(/^([^?#]*\/)(?=$|[?#])/, '$1index.html');
}

/**
 * 초대 링크·QR의 바탕 주소. dirPath 는 '/bgw/mafia/' 처럼 /로 시작하고 /로 끝나는 폴더 경로.
 * 웹: 지금 사이트 주소 그대로. 앱: 공개 사이트의 같은 게임 폴더.
 */
export function shareRoot(dirPath, origin, app = APP_BUILD, site = PUBLIC_SITE) {
  const dir = String(dirPath).replace(/[^/]*$/, '');
  if (!app) return new URL(dir, origin).toString();
  return site.replace(/\/*$/, '/') + dir.replace(/^\/+/, '');
}
