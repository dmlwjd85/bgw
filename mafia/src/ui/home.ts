export const homeButton = `<button type="button" class="mafia-home" data-mafia-home aria-label="마피아 하우스 홈으로">
  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M8 1h2v2h2v2h2v2h2v2h2v2h-3v6h-5v-5H8v5H3v-6H0V9h2V7h2V5h2V3h2z"/></svg>홈</button>`;

export function homePath(href: string) {
  const url = new URL(href);
  url.searchParams.delete('room');
  url.searchParams.delete('role');
  return url.pathname + url.search;
}

export function setupHome(root: HTMLElement, go: () => void) {
  // 화면 교체나 게임판 갱신에 영향받지 않는다. 네이티브 설명서 안에는 같은 단추를 따로 둔다.
  root.insertAdjacentHTML('beforebegin', homeButton);
  const home = () => {
    document.querySelectorAll('[data-roles-guide], [data-install-guide], .home-confirm').forEach(el => el.remove());
    history.replaceState(null, '', homePath(location.href));
    go();
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  };
  document.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('[data-mafia-home]')) return;
    event.preventDefault();
    event.stopPropagation();
    if (root.dispatchEvent(new CustomEvent('mafia-home', { cancelable: true }))) home();
  }, true);
  return home;
}

/** 실제로 방에 있는 기기만 확인한다. 게임판의 팝업 위에서도 취소가 가능하다. */
export function guardHome(root: HTMLElement, reason: () => string | null, leave: () => void) {
  const ask = (event: Event) => {
    const message = reason();
    if (!message) return;
    event.preventDefault();
    if (document.querySelector('.home-confirm')) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'home-confirm';
    dialog.setAttribute('aria-labelledby', 'home-question');
    dialog.innerHTML = `<h2 id="home-question">마피아 하우스 홈</h2><p></p>
      <form method="dialog" class="leave-row">
        <button value="cancel" autofocus>취소</button>
        <button class="primary" value="home">홈으로</button>
      </form>`;
    dialog.querySelector('p')!.textContent = message;
    dialog.onclose = () => {
      dialog.remove();
      if (dialog.returnValue === 'home') leave();
    };
    document.body.appendChild(dialog);
    dialog.showModal();
  };
  root.addEventListener('mafia-home', ask);
  return () => root.removeEventListener('mafia-home', ask);
}
