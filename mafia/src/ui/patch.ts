import morphdom from 'morphdom';

/**
 * 화면을 통째로 갈아 끼우지 않고 바뀐 곳만 고친다.
 * 그대로인 요소는 그대로 두므로 스크롤 위치·등장 연출·입력 중인 글자가 유지된다(팝업 깜빡임 방지).
 * 코드가 직접 움직이는 요소(번개 섬광, 비·모자이크 캔버스, 입장 QR)는 건드리지 않는다.
 */
export function patchHtml(target: HTMLElement, html: string) {
  morphdom(target, `<div>${html}</div>`, {
    childrenOnly: true,
    onBeforeElUpdated(from, to) {
      // 접었다 펴는 칸은 누른 사람의 뜻을 따른다. 화면을 고칠 때마다 저절로 닫히지 않게.
      if (from instanceof HTMLDetailsElement && to.hasAttribute('data-keep-open')) to.toggleAttribute('open', from.open);
      if (from.isEqualNode(to)) return false;
      // 섬광 칸은 섬광 칸끼리만 그대로 둔다. 배경 칸과 짝지어지면(다시 하기로 대기실에 돌아올 때) 배경 그림이 통째로 사라졌다.
      if ((from.hasAttribute('data-flash') && to.hasAttribute('data-flash')) || from.hasAttribute('data-rain')) return false;
      if (from.hasAttribute('data-qr') && from.getAttribute('src')) return false;
      if (from === document.activeElement && (from.tagName === 'INPUT' || from.tagName === 'TEXTAREA')) return false;
      return true;
    },
    onBeforeNodeDiscarded(node) {
      return !(node instanceof HTMLCanvasElement && node.classList.contains('mosaic'));
    },
  });
}
