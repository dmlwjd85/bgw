import type { BotLine, PublicState } from '../game/types';
import { esc } from './text';

/** Chat and the portraits share one public log, including the local player's choices. */
export function currentSpeech(pub: PublicState, now: number) {
  const line = pub.botTalk?.at(-1);
  if (!line || !Number.isFinite(line.at) || !Number.isInteger(line.seat) || line.key !== `${pub.phase}:${pub.day}` || !pub.seats[line.seat]?.joined) return;
  const until = line.at + Math.min(9000, 5000 + line.text.length * 60);
  if (now >= until) return;
  return { line, until };
}

export function speechHtml(line: BotLine, placement: string, day: boolean) {
  const mood = line.tag === 'fluster' ? 'is-fluster' : line.obj ? 'is-obj' : '';
  const size = line.text.length > 60 ? 'is-long' : line.text.length > 36 ? 'is-mid' : '';
  const style = day ? 'discussion' : placement;
  return `<i class="talk-bubble ${style} ${size} ${mood}" id="speech-${line.seat}-${line.at}" aria-hidden="true"><q><em>${esc(line.text)}</em></q></i>`;
}

type Box = { left: number; top: number; right: number; bottom: number };
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));
const hits = (a: Box, b: Box) => a.left < b.right+4 && a.right > b.left-4 && a.top < b.bottom+4 && a.bottom > b.top-4;

/** Try each side of this portrait, sliding along the edge to clear nearby faces and the clock. */
export function nextToSeat(table: Box, seat: Box, obstacles: Box[], width: number, height: number) {
  const x = (seat.left + seat.right)/2, y = (seat.top + seat.bottom)/2;
  const left = clamp(x - width/2, table.left, table.right - width);
  const top = clamp(y - height/2, table.top, table.bottom - height);
  const slots = [];
  for (const dx of [0, -1, 1]) {
    const u = clamp(left + dx*(width/2-12), table.left, table.right-width);
    const v = clamp(top + dx*(height/2-12), table.top, table.bottom-height);
    slots.push(
      {left:u, top:seat.bottom+9, tail:'top'},
      {left:u, top:seat.top-height-9, tail:'bottom'},
      {left:seat.right+9, top:v, tail:'left'},
      {left:seat.left-width-9, top:v, tail:'right'},
    );
  }
  return slots.find(p => {
    const box = {...p, right:p.left+width, bottom:p.top+height};
    return p.left >= table.left && p.top >= table.top && box.right <= table.right && box.bottom <= table.bottom &&
      !obstacles.some(other => hits(box,other));
  });
}

/** On a full table, try each gap between the portraits. The narrow timer can
 * sit between two cards above a much wider message. Prefer whole lines. */
export function tableSpace(table: Box, cards: Box[], timer: Box | undefined, lineHeight: number, padding: number) {
  const cx = (table.left+table.right)/2, cy = (table.top+table.bottom)/2;
  const gap = 6;
  function band(width: number) {
    let top=table.top, bottom=table.bottom;
    for (const c of cards) {
      if (c.left >= cx+width/2+gap || c.right <= cx-width/2-gap) continue;
      if (c.top > cy) bottom = Math.min(bottom,c.top-gap);
      else top = Math.max(top,c.bottom+gap);
    }
    return {top,bottom};
  }
  const clock = timer ? timer.bottom-timer.top+6 : 0;
  const earliest = timer ? band(timer.right-timer.left).top+clock : table.top;
  let best = {width:0,top:0,bottom:0,capacity:0};
  for (const c of cards) {
    const width = Math.floor(2*(Math.max(c.left-cx,cx-c.right)-gap));
    if (width < 48) continue;
    const bounds = band(width);
    const top = Math.max(bounds.top,earliest);
    const rows = Math.floor((bounds.bottom-top-padding)/lineHeight);
    const capacity = (width-16)*rows;
    if (capacity > best.capacity) best = {width,top,bottom:bounds.bottom,capacity};
  }
  return {...best,clock};
}

/** Measure only on a new line or a table resize, never on clock ticks. */
export function watchSpeech(root: HTMLElement) {
  let table: HTMLElement | null = null;
  let current: HTMLElement | null = null;
  let css = '', clockOffset = '', tail = '', docked = false;
  const apply = (bubble: HTMLElement) => {
    bubble.style.cssText = css;
    bubble.dataset.tail = tail;
    bubble.toggleAttribute('data-docked', docked);
    table!.style.setProperty('--speech-clock', clockOffset);
  };
  function fit() {
    if (!table || !current) return;
    const bubble = current;
    bubble.removeAttribute('style');
    bubble.removeAttribute('data-docked');
    const rect = table.getBoundingClientRect();
    const card = bubble.closest<HTMLElement>('.seat-card')!;
    const seat = card.getBoundingClientRect();
    const x = (seat.left+seat.right)/2, y = (seat.top+seat.bottom)/2;
    const cards = Array.from(table.querySelectorAll('.seat-card'), el=>el.getBoundingClientRect());
    const captions = Array.from(table.querySelectorAll('.table-top > :is(b,em,strong,small)'), el=>el.getBoundingClientRect());
    const obstacles = [...cards,...captions];
    const beside = () => nextToSeat(rect,seat,obstacles,bubble.offsetWidth,bubble.offsetHeight);
    let pos = beside();
    // A narrow reply often fits beside a corner seat without moving the clock.
    if (!pos && bubble.offsetWidth>180) {
      bubble.style.maxWidth = Math.max(145,Math.round(bubble.offsetWidth*.7))+'px';
      pos = beside();
    }
    let left: number, top: number;
    docked = false;
    clockOffset = '';
    if (pos) {
      ({left,top,tail} = pos);
    } else {
      // On a full table make room within the felt. Keep the real clock above the line.
      const timer = table.querySelector('.table-top > em')?.getBoundingClientRect();
      const message = bubble.querySelector('q')!;
      const lineHeight = parseFloat(getComputedStyle(message).lineHeight);
      const padding = bubble.offsetHeight-message.offsetHeight;
      const space = tableSpace(rect,cards,timer,lineHeight,padding);
      const cx = (rect.left+rect.right)/2, cy = (rect.top+rect.bottom)/2;
      const w = space.width || rect.width*.44;
      const h = space.bottom-space.top;
      bubble.style.maxWidth = Math.min(w,rect.width*.68,420)+'px';
      // Advance one row at a time, so the end of a long quote keeps its context.
      if (bubble.offsetHeight > h) {
        const lines = Math.max(1,Math.floor((h-padding)/lineHeight));
        const count = Math.round(message.offsetHeight/lineHeight);
        const steps = count-lines;
        if (steps>0) {
          const page = lineHeight*lines;
          bubble.style.setProperty('--paging','speech-pages');
          bubble.style.setProperty('--page',page+'px');
          bubble.style.setProperty('--shift',-steps*lineHeight+'px');
          bubble.style.setProperty('--steps',String(steps));
          bubble.style.setProperty('--duration',Math.min(steps*950,3600)+'ms');
        }
      }
      const bh = bubble.offsetHeight, bw = bubble.offsetWidth;
      left = clamp(x-bw/2,cx-w/2,cx+w/2-bw);
      top = space.width ? clamp(y-bh/2,space.top,space.bottom-bh) : cy+space.clock/2-bh/2;
      const distanceX = Math.abs(x-clamp(x,left,left+bw));
      const distanceY = Math.abs(y-clamp(y,top,top+bh));
      tail = distanceX>distanceY ? (x<cx?'left':'right') : (y<cy?'top':'bottom');
      docked = captions.some(c=>hits({left,top,right:left+bw,bottom:top+bh},c));
      clockOffset = Math.round(Math.min(-space.clock/2,top-cy-space.clock))+'px';
    }
    const horizontal = tail==='top' || tail==='bottom';
    const offset = horizontal ? clamp(x-left,10,bubble.offsetWidth-10) : clamp(y-top,10,bubble.offsetHeight-10);
    bubble.style.left = Math.round(left-seat.left-card.clientLeft)+'px';
    bubble.style.top = Math.round(top-seat.top-card.clientTop)+'px';
    bubble.style.setProperty('--tip',Math.round(offset)+'px');
    css = bubble.style.cssText;
    apply(bubble);
  }
  // A slow first font load can change the line breaks without resizing the table.
  document.fonts?.addEventListener('loadingdone',fit);
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  if (!observer) window.addEventListener('resize',fit);
  return {
    update() {
      const bubble = root.querySelector<HTMLElement>('.talk-bubble.discussion');
      const parent = bubble?.closest<HTMLElement>('.round-table') ?? null;
      if (parent !== table) {
        observer?.disconnect();
        table = parent;
        if (table) observer?.observe(table);
      }
      if (bubble && bubble===current) apply(bubble);
      else { current=bubble; fit(); }
    },
    dispose() {
      document.fonts?.removeEventListener('loadingdone',fit);
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize',fit);
    },
  };
}
