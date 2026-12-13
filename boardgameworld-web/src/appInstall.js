// 앱으로 설치하기(홈 화면에 추가).
// - 안드로이드 크롬·엣지·컴퓨터 크롬: 브라우저가 주는 설치 창(beforeinstallprompt)을 바로 띄운다.
// - 아이폰·아이패드: 웹에서 설치 창을 띄울 수 없어서 공유 → '홈 화면에 추가' 순서를 알려 준다.
// - 카카오톡 같은 앱 안 브라우저: 설치가 안 되므로 바깥 브라우저로 여는 방법부터 알려 준다.
// 설치 창 이벤트는 화면이 그려지기 전에 올 수 있어서, 이 파일을 불러오는 순간부터 잡아 둔다.

import { APP_BUILD } from '../../shared/app-shell.js';

let deferred = null;
let installed = false;
const listeners = new Set();

function emit() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    emit();
  });
}

export function onInstallChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const ua = () => (typeof navigator !== 'undefined' ? navigator.userAgent || '' : '');

export function isStandalone() {
  // 스토어에서 받은 앱은 이미 설치된 것이라 '앱으로 설치' 단추가 필요 없다.
  if (APP_BUILD) return true;
  if (typeof window === 'undefined') return false;
  return installed || navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true;
}

export function isIos(agent = ua(), platform = typeof navigator !== 'undefined' ? navigator.platform : '', touch = typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0) {
  return /iPad|iPhone|iPod/.test(agent) || (platform === 'MacIntel' && touch > 1);
}

export function inAppBrowser(agent = ua()) {
  if (/KAKAOTALK/i.test(agent)) return '카카오톡';
  if (/NAVER\(inapp|NAVER/i.test(agent)) return '네이버 앱';
  if (/Instagram/i.test(agent)) return '인스타그램';
  if (/FBAN|FBAV/i.test(agent)) return '페이스북';
  if (/Line\//i.test(agent)) return '라인';
  if (/; wv\)/.test(agent)) return '앱 안 브라우저';
  return null;
}

/** 기기·브라우저별 설치 안내. */
export function installSteps(agent = ua(), ios = isIos(agent)) {
  const inApp = inAppBrowser(agent);
  if (ios) {
    if (inApp) {
      return {
        title: `${inApp}에서는 설치가 안 돼요`,
        items: ['화면의 ⋯ 또는 공유 버튼을 눌러요.', 'Safari로 열기(다른 브라우저로 열기)를 골라요.', 'Safari에서 📲 앱으로 설치를 다시 눌러요.'],
      };
    }
    const other = /CriOS|FxiOS|EdgiOS/.test(agent);
    return {
      title: '아이폰·아이패드에 설치하기',
      items: [
        other ? '주소창 오른쪽의 공유 버튼(⬆︎)을 눌러요.' : '화면 아래(아이패드는 위)의 공유 버튼(⬆︎)을 눌러요.',
        '목록을 내려 홈 화면에 추가(＋)를 눌러요.',
        '오른쪽 위 추가를 누르면 홈 화면에 보드게임 월드 아이콘이 생겨요.',
      ],
      note: '아이콘으로 열면 주소창 없이 앱처럼 전체 화면으로 열려요.',
    };
  }
  if (/Android/i.test(agent)) {
    if (inApp) {
      return {
        title: `${inApp}에서는 설치가 안 돼요`,
        items: ['오른쪽 위(또는 아래) ⋮ 메뉴를 눌러요.', '다른 브라우저로 열기를 골라 Chrome으로 열어요.', 'Chrome에서 📲 앱으로 설치를 다시 눌러요.'],
      };
    }
    if (/SamsungBrowser/i.test(agent)) {
      return {
        title: '삼성 인터넷에서 설치하기',
        items: ['아래쪽 ≡ 메뉴를 눌러요.', '현재 페이지 추가 → 홈 화면을 골라요.', '홈 화면의 보드게임 월드 아이콘으로 열어요.'],
      };
    }
    return {
      title: '안드로이드에 설치하기',
      items: ['오른쪽 위 ⋮ 메뉴를 눌러요.', '앱 설치(또는 홈 화면에 추가)를 눌러요.', '설치를 누르면 홈 화면에 보드게임 월드 아이콘이 생겨요.'],
      note: '메뉴에 안 보이면 이미 설치되어 있을 수 있어요. 홈 화면을 확인해 보세요.',
    };
  }
  return {
    title: '컴퓨터에 설치하기',
    items: ['Chrome·Edge 주소창 오른쪽의 설치 아이콘(모니터에 ↓)을 눌러요.', '안 보이면 오른쪽 위 ⋮ 메뉴 → 앱 설치(이 사이트를 앱으로 설치)를 골라요.'],
  };
}

/** 설치 창을 띄울 수 있으면 띄우고 true, 못 띄우면 false(안내를 보여 줄 차례). */
export async function promptInstall() {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  try {
    await event.prompt();
    const choice = await event.userChoice;
    if (choice?.outcome === 'accepted') {
      installed = true;
      emit();
    }
    return true;
  } catch {
    return false;
  }
}
