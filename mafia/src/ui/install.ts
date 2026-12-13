/**
 * 앱으로 설치하기(홈 화면에 추가).
 * - 안드로이드 크롬·엣지·삼성 인터넷 일부: 브라우저가 주는 설치 창(beforeinstallprompt)을 바로 띄운다.
 * - 아이폰·아이패드: 웹에서 설치 창을 띄울 수 없어서, 공유 버튼 → '홈 화면에 추가' 순서를 그림처럼 알려 준다.
 * - 카카오톡 같은 앱 안 브라우저: 설치가 안 되므로 바깥 브라우저로 여는 방법부터 알려 준다.
 * 이미 설치한 앱으로 열려 있으면 버튼을 숨긴다.
 */

import { APP_BUILD } from '../../../shared/app-shell.js';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPromptEvent | null = null;
let installed = false;

function ua(): string {
  return navigator.userAgent || '';
}

export function isStandalone(): boolean {
  // 스토어에서 받은 앱은 이미 설치된 것이다.
  if (APP_BUILD) return true;
  const nav = navigator as Navigator & { standalone?: boolean };
  return installed || nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true;
}

function isIos(): boolean {
  return /iPad|iPhone|iPod/.test(ua()) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isAndroid(): boolean {
  return /Android/i.test(ua());
}

function inAppBrowser(): string | null {
  const s = ua();
  if (/KAKAOTALK/i.test(s)) return '카카오톡';
  if (/NAVER\(inapp|NAVER/i.test(s)) return '네이버 앱';
  if (/Instagram/i.test(s)) return '인스타그램';
  if (/FBAN|FBAV/i.test(s)) return '페이스북';
  if (/Line\//i.test(s)) return '라인';
  if (/; wv\)/.test(s)) return '앱 안 브라우저';
  return null;
}

/** 버튼 한 개. 이미 설치된 앱 화면에서는 아무것도 그리지 않는다. */
export function installButtonHtml(extra = ''): string {
  if (isStandalone()) return '';
  return `<button type="button" class="install-app ${extra}" data-act="install-app">📲 앱으로 설치</button>`;
}

function steps(): { title: string; items: string[]; note?: string } {
  const inApp = inAppBrowser();
  if (isIos()) {
    if (inApp) {
      return {
        title: `${inApp}에서는 설치가 안 돼요`,
        items: [
          '화면 오른쪽 아래(또는 위) <b>⋯ / 공유</b> 버튼을 눌러요.',
          '<b>Safari로 열기</b>(또는 다른 브라우저로 열기)를 골라요.',
          'Safari에서 이 화면이 열리면 <b>📲 앱으로 설치</b>를 다시 눌러요.',
        ],
      };
    }
    const chrome = /CriOS|FxiOS|EdgiOS/.test(ua());
    return {
      title: '아이폰·아이패드에 설치하기',
      items: [
        chrome ? '주소창 오른쪽의 <b>공유 버튼</b> <span class="ios-share">⬆︎</span>을 눌러요.' : '화면 아래(아이패드는 위)의 <b>공유 버튼</b> <span class="ios-share">⬆︎</span>을 눌러요.',
        '목록을 아래로 내려 <b>홈 화면에 추가</b> <span class="ios-add">＋</span>를 눌러요.',
        '오른쪽 위 <b>추가</b>를 누르면 홈 화면에 <b>마피아 하우스</b> 아이콘이 생겨요.',
      ],
      note: '아이콘으로 열면 주소창 없이 앱처럼 전체 화면으로 열려요.',
    };
  }
  if (isAndroid()) {
    if (inApp) {
      return {
        title: `${inApp}에서는 설치가 안 돼요`,
        items: [
          '오른쪽 위(또는 아래) <b>⋮</b> 메뉴를 눌러요.',
          '<b>다른 브라우저로 열기</b>를 골라 <b>Chrome</b>으로 열어요.',
          'Chrome에서 <b>📲 앱으로 설치</b>를 다시 눌러요.',
        ],
      };
    }
    if (/SamsungBrowser/i.test(ua())) {
      return {
        title: '삼성 인터넷에서 설치하기',
        items: ['아래쪽 <b>≡</b> 메뉴를 눌러요.', '<b>현재 페이지 추가</b> → <b>홈 화면</b>을 골라요.', '홈 화면의 <b>마피아 하우스</b> 아이콘으로 열어요.'],
      };
    }
    return {
      title: '안드로이드에 설치하기',
      items: [
        '오른쪽 위 <b>⋮</b> 메뉴를 눌러요.',
        '<b>앱 설치</b>(또는 <b>홈 화면에 추가</b>)를 눌러요.',
        '<b>설치</b>를 누르면 홈 화면에 <b>마피아 하우스</b> 아이콘이 생겨요.',
      ],
      note: '메뉴에 안 보이면 이미 설치되어 있을 수 있어요. 홈 화면을 확인해 보세요.',
    };
  }
  return {
    title: '컴퓨터에 설치하기',
    items: [
      'Chrome·Edge 주소창 오른쪽의 <b>설치 아이콘</b>(모니터에 ↓)을 눌러요.',
      '안 보이면 오른쪽 위 <b>⋮</b> 메뉴 → <b>앱 설치</b> / <b>이 사이트를 앱으로 설치</b>를 골라요.',
    ],
  };
}

function showGuide() {
  closeGuide();
  const guide = steps();
  const box = document.createElement('div');
  box.className = 'install-veil';
  box.dataset.installGuide = '';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="install-card">
      <p class="install-title">${guide.title}</p>
      <ol>${guide.items.map((item) => `<li>${item}</li>`).join('')}</ol>
      ${guide.note ? `<p class="install-note">${guide.note}</p>` : ''}
      <button type="button" class="primary" data-act="install-close">알겠어요</button>
    </div>`;
  document.body.appendChild(box);
}

function closeGuide() {
  document.querySelector('[data-install-guide]')?.remove();
}

function hideButtons() {
  document.querySelectorAll<HTMLElement>('[data-act="install-app"]').forEach((el) => el.remove());
}

async function install() {
  if (deferred) {
    const event = deferred;
    deferred = null;
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === 'accepted') {
        installed = true;
        hideButtons();
      }
      return;
    } catch {
      /* 설치 창을 못 띄우면 안내로 넘어간다 */
    }
  }
  showGuide();
}

/** 한 번만 부른다: 설치 창 이벤트를 잡아 두고, 어디에 있든 설치 버튼 누름을 처리한다. */
export function setupInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    hideButtons();
    closeGuide();
  });
  document.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-act]');
    if (!target) {
      if ((event.target as HTMLElement | null)?.matches?.('[data-install-guide]')) closeGuide();
      return;
    }
    if (target.dataset.act === 'install-app') {
      event.preventDefault();
      void install();
    }
    if (target.dataset.act === 'install-close') closeGuide();
  });
  // 오프라인에서도 첫 화면이 뜨고, 안드로이드 크롬이 설치 조건을 확인할 수 있게 서비스 워커를 둔다.
  if ('serviceWorker' in navigator && import.meta.env.PROD && !APP_BUILD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => {
        /* 서비스 워커를 못 써도 게임은 그대로 된다 */
      });
    });
  }
}
