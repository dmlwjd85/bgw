// 보드게임월드의 모든 화면에 '전체 화면' 단추를 둔다. 화면을 여는 첫 파일에서 setupFullscreen()을 한 번 부른다.
//
// 1) 위쪽 줄이 있는 화면은 그 줄에 fullButton()을 넣는다. data-fullscreen 이 붙은 단추는 어디에 있든 여기서 누름을 받는다.
// 2) 그런 단추가 없거나 팝업·컷신에 가려진 화면에는 떠 있는 단추가 나온다. 다른 단추나 글자를 가리지 않는 빈자리를 찾아 앉는다.
// 3) 화면을 옮기면 브라우저가 전체 화면을 푼다. 켜 둔 채로 옮겼으면 새 화면의 첫 터치 때 다시 켠다. 직접 끄면 잇지 않는다.
// 4) 전체 화면을 못 켜는 기기(아이폰 등)에서는 단추를 누르면 주소창 없이 보는 방법을 알려 준다.
import { APP_BUILD } from './app-shell.js';

const ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="fs-in" d="M2 7V2h5M18 7V2h-5M2 13v5h5M18 13v5h-5"/><path class="fs-out" d="M8 2v6H2M12 2v6h6M8 18v-6H2M12 18v-6h6"/></svg>';
const LABEL = '전체 화면 켜고 끄기';
const TIP = '이 기기는 단추로 전체 화면을 켤 수 없어요. 보드게임 월드를 홈 화면에 추가해서 열면 주소창 없이 볼 수 있어요.';
const KEPT = 'bgw-full';
const STYLE = `[data-fullscreen] .fs-out,[data-full] [data-fullscreen] .fs-in{display:none}[data-full] [data-fullscreen] .fs-out{display:inline}
[data-fullscreen] svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:square;pointer-events:none}
.fs-float{all:initial;position:fixed;z-index:2147483000;box-sizing:border-box;width:40px;height:40px;display:grid;place-items:center;border-radius:10px;background:rgb(10 10 14/.62);color:#fff;box-shadow:inset 0 0 0 1px rgb(255 255 255/.34);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.fs-float[hidden]{display:none}.fs-float:focus-visible{outline:2px solid #ffd98a;outline-offset:2px}.fs-float[data-tight]{opacity:.55}
.fs-tip{all:initial;position:fixed;z-index:2147483001;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);box-sizing:border-box;width:min(92vw,420px);padding:14px 16px;border-radius:12px;background:#16161c;color:#fff;font:16px/1.5 system-ui,sans-serif;word-break:keep-all;box-shadow:0 0 0 1px rgb(255 255 255/.28),0 10px 30px rgb(0 0 0/.5)}`;

/** 위쪽 줄에 넣을 단추. text를 주면 그림 옆에 글자도 쓴다 */
export const fullButton = (className = '', text = '') => `<button type="button" class="${className}" data-fullscreen aria-label="${LABEL}" title="전체 화면">${ICON}${text}</button>`;
export const fullIcon = ICON;
export const fullLabel = LABEL;

export function fullSupported(doc = document) {
  return !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
}
const current = () => document.fullscreenElement || document.webkitFullscreenElement;
const standalone = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;

/** 떠 있는 단추가 앉아 볼 자리들. 위쪽 줄을 오른쪽부터 훑고, 다음은 아래쪽 줄, 양옆 가장자리 */
export function places({ x, y, w, h }, size = 40, gap = 8, step = 12) {
  const right = x + w - size - gap, left = x + gap, top = y + gap, bottom = y + h - size - gap, out = [];
  for (const row of [top, bottom]) for (let at = right; at >= left; at -= step) out.push([at, row]);
  for (const col of [right, left]) for (let at = top + step; at < bottom; at += step) out.push([col, at]);
  return out;
}

const CONTROL = 'button,a[href],input,select,textarea,label,summary,[role=button],[data-act],[data-sq]';
const PICTURE = 'img,svg,canvas,video';

export function setupFullscreen({ lock = '' } = {}) {
  // 스토어 앱에는 주소창이 없다. 이미 홈 화면 앱으로 열었는데 기기가 전체 화면을 못 하면 더 할 일이 없다.
  if (APP_BUILD || (!fullSupported() && standalone())) {
    document.head.insertAdjacentHTML('beforeend', '<style>[data-fullscreen]{display:none!important}</style>');
    return;
  }
  const root = document.documentElement;
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);
  const holder = document.createElement('div');
  holder.innerHTML = fullButton('fs-float');
  const float = holder.firstChild;
  float.hidden = true;

  // ---- 켜고 끄기
  let tip = 0;
  function explain() {
    document.querySelector('.fs-tip')?.remove();
    clearTimeout(tip);
    const note = document.createElement('div');
    note.className = 'fs-tip';
    note.setAttribute('role', 'status');
    note.textContent = TIP;
    host().append(note);
    tip = setTimeout(() => note.remove(), 6000);
  }
  async function toggle() {
    if (current()) return void (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
    if (!fullSupported()) return explain();
    try {
      await enter();
    } catch {
      explain();
    }
  }
  async function enter() {
    await (root.requestFullscreen ?? root.webkitRequestFullscreen).call(root);
    if (lock) await screen.orientation?.lock?.(lock)?.catch?.(() => {});
  }
  document.addEventListener(
    'click',
    (event) => {
      if (!event.target.closest?.('[data-fullscreen]')) return;
      event.preventDefault();
      event.stopPropagation();
      void toggle();
    },
    true
  );
  for (const name of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(name, () => {
      root.toggleAttribute('data-full', !!current());
      clearTimeout(forget);
      if (current()) keep(true);
      // 화면을 옮기거나 다른 앱을 보느라 풀린 것이면 이 시간이 지나도록 이 화면이 앞에 남아 있지 않다
      else forget = setTimeout(() => !leaving && !document.hidden && keep(false), 400);
      soon();
    });

  // ---- 화면을 옮겨도 이어 가기
  let forget = 0, leaving = false;
  addEventListener('pagehide', () => (leaving = true));
  addEventListener('pageshow', () => (leaving = false));
  /** 이 탭에서 전체 화면을 켜 두었는지 적어 둔다. 탭을 닫으면 저절로 지워진다 */
  function keep(on) {
    try {
      if (on) sessionStorage.setItem(KEPT, '1');
      else sessionStorage.removeItem(KEPT);
    } catch {
      /* 저장이 막힌 브라우저에서는 이어 가지 않을 뿐이다 */
    }
  }
  function kept() {
    try {
      return sessionStorage.getItem(KEPT) === '1';
    } catch {
      return false;
    }
  }
  // 브라우저는 손가락을 뗀 순간에만 전체 화면을 허락한다. 다른 화면으로 가는 링크와 전체 화면 단추는 건드리지 않는다.
  document.addEventListener(
    'pointerup',
    (event) => {
      if (current() || !kept() || !fullSupported() || event.target.closest?.('a[href],[data-fullscreen]')) return;
      enter().catch(() => {});
    },
    true
  );

  // ---- 떠 있는 단추의 자리
  /** 모달 대화 상자가 열리면 그 바깥은 눌리지 않으므로 상자 안으로 옮겨 간다 */
  function host() {
    const open = document.querySelectorAll('dialog:modal');
    return open[open.length - 1] ?? document.body;
  }
  /** 그 점의 맨 위에 있는 것(떠 있는 단추는 빼고) */
  function under(x, y) {
    const top = document.elementFromPoint(x, y);
    return top && float.contains(top) ? document.elementsFromPoint(x, y).find((el) => !float.contains(el)) : top;
  }
  const area = (el) => {
    const r = el.getBoundingClientRect();
    return r.width * r.height;
  };
  /** 0 비었음, 1 글자나 그림이 있음, 3 누를 것이 있음 */
  function weigh(x, y, screenArea) {
    const el = under(x, y);
    if (!el) return 0;
    const control = el.closest(CONTROL);
    if (control && area(control) < screenArea * 0.35) return 3;
    if (el.matches(PICTURE) && area(el) < screenArea * 0.25) return 1;
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.data.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) if (x > r.left - 3 && x < r.right + 3 && y > r.top - 2 && y < r.bottom + 2) return 1;
    }
    return 0;
  }
  function cost([left, top]) {
    let sum = 0;
    for (const dx of [-3, 20, 43]) for (const dy of [-3, 13, 27, 43]) sum += weigh(Math.max(0, Math.min(innerWidth - 1, left + dx)), Math.max(0, Math.min(innerHeight - 1, top + dy)), innerWidth * innerHeight);
    return sum;
  }
  /**
   * 화면에 넣어 둔 단추를 지금 쓸 수 있는지. 스크롤로 밀려나면 못 쓰는 것으로 보고 떠 있는 단추를 낸다.
   * 긴 목록 화면(data-fullscreen="list")에서만 밀려나도 둔다. 목록을 넘길 때마다 단추가 이리저리 비키면 어지럽다.
   */
  function reachable(el) {
    if (el === float || (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))) return false;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return el.dataset.fullscreen === 'list' && !!el.closest('main')?.contains(under(innerWidth / 2, innerHeight / 2));
    return el.contains(under(x, y));
  }
  function put([left, top]) {
    float.style.left = left + 'px';
    float.style.top = top + 'px';
    const r = float.getBoundingClientRect(); // 상자가 움직임 효과를 쓰면 기준이 달라져서 그만큼 고친다
    if (Math.abs(r.left - left) > 1 || Math.abs(r.top - top) > 1) {
      float.style.left = 2 * left - r.left + 'px';
      float.style.top = 2 * top - r.top + 'px';
    }
  }
  let seat = null, waited = 0, calm = 0, before = '';
  function settle() {
    if (document.hidden) return;
    if ([...document.querySelectorAll('[data-fullscreen]')].some(reachable)) {
      float.hidden = true;
      seat = null;
      return;
    }
    const home = host();
    if (float.parentNode !== home) {
      home.append(float);
      seat = null;
    }
    float.hidden = false;
    const box = home === document.body ? { x: 0, y: 0, w: innerWidth, h: innerHeight } : home.getBoundingClientRect();
    const all = places({ x: box.x, y: box.y, w: box.w ?? box.width, h: box.h ?? box.height });
    let best = null, least = Infinity;
    for (const spot of all) {
      const c = cost(spot);
      if (c < least) [best, least] = [spot, c];
      if (!c) break;
    }
    if (!best) return void (float.hidden = true);
    // 더 좋은 자리가 잠깐 비었다고 바로 옮기지 않는다. 지금 자리가 막혔을 때만 바로 비킨다.
    const same = seat && seat[0] === best[0] && seat[1] === best[1];
    if (seat && !same && seat[0] <= innerWidth - 40 && seat[1] <= innerHeight - 40 && cost(seat) <= least && ++waited < 4) best = seat;
    else waited = 0;
    seat = best;
    float.toggleAttribute('data-tight', least > 0);
    put(best);
  }
  // 놀이 중에는 화면이 쉴 새 없이 조금씩 바뀐다. 단추가 그대로인 동안에는 드물게 살펴 약한 기기의 힘을 아낀다.
  let timer = 0;
  function soon() {
    timer ||= setTimeout(
      () => {
        timer = 0;
        settle();
        const now = float.hidden + '/' + seat;
        calm = now === before ? calm + 1 : 0;
        before = now;
      },
      calm > 4 ? 600 : 200
    );
  }
  new MutationObserver((list) => {
    if (!float.hidden && !float.isConnected) return settle(); // 화면을 새로 그리며 함께 지워졌다
    if (list.some((m) => !float.contains(m.target))) soon();
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'open'] });
  for (const name of ['resize', 'orientationchange']) addEventListener(name, soon);
  for (const name of ['scroll', 'transitionend', 'animationend', 'close', 'toggle']) document.addEventListener(name, soon, { capture: true, passive: true });
  setInterval(soon, 1500);
  root.toggleAttribute('data-full', !!current());
  soon();
}
