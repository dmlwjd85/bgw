import art from './ornaments.webp';
import { clamp, maximum, newPiece, ornaments, placement, restoreLayout } from './layout.js';
import { scrub } from './scrub.js';

const $ = id => document.getElementById(id);
const sheet = new Image();
sheet.src = art;

function sprite(kind, side) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const cell = sheet.naturalWidth / 3;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sheet, kind % 3 * cell, Math.floor(kind / 3) * cell, cell, cell, 0, 0, side, side);
  return canvas;
}

// Compose a screen-aligned bed once on save, resize or scenery change. Both
// renderers then apply the same water refraction and fish shadows as before.
function compose(theme, items, w, h) {
  const bed = document.createElement('canvas');
  const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2600000 / (w * h)));
  bed.width = Math.max(1, Math.round(w * ratio));
  bed.height = Math.max(1, Math.round(h * ratio));
  const ctx = bed.getContext('2d', { alpha: false });
  ctx.scale(bed.width / w, bed.height / h);
  ctx.save();
  if (w < h) ctx.transform(0, -1, -1, 0, w, h);
  ctx.drawImage(theme, 0, 0, Math.max(w, h), Math.min(w, h));
  ctx.restore();
  const cell = sheet.naturalWidth / 3;
  ctx.shadowColor = '#001e22b3';
  ctx.globalAlpha = 0.87;
  for (const item of items) {
    const { x, y, side } = placement(item, w, h);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(item.turn * Math.PI / 6);
    ctx.shadowOffsetX = side * ratio * 0.02;
    ctx.shadowOffsetY = side * ratio * 0.05;
    ctx.shadowBlur = side * ratio * 0.065;
    ctx.drawImage(sheet, item.kind % 3 * cell, Math.floor(item.kind / 3) * cell, cell, cell,
      -side / 2, -side / 2, side, side);
    ctx.restore();
  }
  return bed;
}

export function workshop(pond, read, store, finish, tell) {
  const stage = $('placements'), tray = $('ornaments'), surface = $('scrub');
  let saved, key, draft, drag, selected, stain, cache;

  // The gesture layers use pointer capture exclusively. Stop a fast swipe
  // from starting a native fling that consumes the next menu or save tap.
  for (const layer of [surface, stage]) {
    layer.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
  }

  function count() {
    $('decor-count').textContent = saved.length ? '장식 ' + saved.length + '개 놓았어요' : '장식 ' + ornaments.length + '종 고르기';
  }

  function switchTank(free) {
    key = 'bgw-pond-decor-1-' + (free ? 'free' : 'grow');
    saved = restoreLayout(read(key));
    cache = null;
    count();
  }

  function floor(theme) {
    if (!stain || draft || !saved.length) return theme;
    if (cache?.theme !== theme) cache = { theme, bed: compose(theme, saved, pond.w, pond.h) };
    return cache.bed;
  }

  function position(i) {
    const item = draft[i];
    const { x, y, side } = placement(item, pond.w, pond.h);
    const node = stage.children[i];
    node.style.width = side + 'px';
    node.style.transform = 'translate(' + (x - side / 2) + 'px,' + (y - side / 2) + 'px)';
    node.firstChild.style.transform = 'rotate(' + item.turn * 30 + 'deg)';
  }

  function select(i) {
    selected = i;
    const item = draft[i];
    tray.hidden = !!item;
    $('adjust').hidden = !item;
    $('more').disabled = draft.length >= maximum;
    $('smaller').disabled = item?.size === 3;
    $('bigger').disabled = item?.size === 8;
    $('decor-title').textContent = (item ? ornaments[item.kind] : '물속 꾸미기') + ' · ' + draft.length + '/' + maximum;
    $('decor-help').textContent = item ? '끌어서 옮겨요' : '아래에서 장식을 골라요';
    for (let j = 0; j < draft.length; j++) stage.children[j].setAttribute('aria-pressed', String(i === j));
  }

  function move(i, x, y) {
    const item = draft[i];
    const pos = placement({ ...item, x: x / pond.w, y: y / pond.h }, pond.w, pond.h);
    item.x = pos.x / pond.w;
    item.y = pos.y / pond.h;
    position(i);
  }

  function place(item, i) {
    const node = document.createElement('button');
    node.setAttribute('aria-label', ornaments[item.kind] + ' ' + (i + 1));
    node.append(sprite(item.kind, sheet.naturalWidth / 3));
    node.onclick = e => { if (!e.detail) select(i); };
    node.onkeydown = e => {
      const delta = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (!delta) return;
      e.preventDefault();
      select(i);
      const { x, y } = placement(item, pond.w, pond.h);
      move(i, x + delta[0] * 12, y + delta[1] * 12);
    };
    stage.append(node);
    position(i);
  }

  stage.onpointerdown = e => {
    if (drag || e.button !== 0) return;
    const index = Array.prototype.indexOf.call(stage.children, e.target.closest('button'));
    if (index >= 0) select(index);
    else if (selected >= 0) move(selected, e.clientX, e.clientY);
    else {
      if (draft.length) select(draft.length - 1);
      return;
    }
    const { x, y } = placement(draft[selected], pond.w, pond.h);
    drag = { id: e.pointerId, dx: x - e.clientX, dy: y - e.clientY };
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = e => {
    if (drag?.id === e.pointerId) move(selected, e.clientX + drag.dx, e.clientY + drag.dy);
  };
  stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) drag = null;
  };

  function adjust(size, turn) {
    const item = draft[selected];
    item.size = clamp(item.size + size, 3, 8);
    item.turn = (item.turn + turn) % 12;
    position(selected);
    select(selected);
  }
  $('smaller').onclick = () => adjust(-1, 0);
  $('bigger').onclick = () => adjust(1, 0);
  $('rotate').onclick = () => adjust(0, 1);
  $('remove').onclick = () => {
    drag = null;
    draft.splice(selected, 1);
    stage.replaceChildren();
    draft.forEach(place);
    select(Math.min(selected, draft.length - 1));
  };
  $('more').onclick = () => {
    drag = null;
    select(-1);
  };
  $('discard').onclick = finish;
  $('keep').onclick = () => {
    if (!store(key, draft)) return;
    saved = draft;
    cache = null;
    count();
    const pos = selected >= 0 ? placement(saved[selected], pond.w, pond.h) : { x: pond.w / 2, y: pond.h / 2 };
    finish();
    pond.disturb(pos.x, pos.y, 0.6);
    tell('어항 꾸미기를 저장했어요');
  };

  sheet.decode().then(() => {
    stain = sprite(ornaments.length, 256);
    for (const kind of [0, 1, 4]) $('samples').append(sprite(kind, 112));
    ornaments.forEach((name, kind) => {
      const button = document.createElement('button');
      button.append(sprite(kind, 152), name);
      button.onclick = () => {
        if (draft.length >= maximum) return;
        const item = newPiece(kind, draft, pond.w, pond.h);
        draft.push(item);
        place(item, draft.length - 1);
        select(draft.length - 1);
        stage.lastChild.focus({ preventScroll: true });
        const { x, y } = placement(item, pond.w, pond.h);
        pond.disturb(x, y, 0.42);
      };
      tray.append(button);
    });
    $('clean').disabled = $('decorate').disabled = false;
  }).catch(() => {
    $('decor-count').textContent = '그림을 불러오지 못했어요. 새로고침해 주세요.';
  });

  return {
    switchTank, floor,
    resize() {
      cache = drag = null;
      draft?.forEach((_, i) => position(i));
    },
    open() {
      draft = saved.map(item => ({ ...item }));
      $('studio').hidden = false;
      draft.forEach(place);
      select(draft.length - 1);
      (tray.hidden ? stage.lastChild : tray.firstChild).focus({ preventScroll: true });
    },
    clean(prompt, complete) {
      scrub(surface, stain, pond, prompt, complete);
    },
    close() {
      draft = drag = null;
      $('studio').hidden = surface.hidden = true;
      stage.replaceChildren();
      surface.replaceChildren();
      surface.onpointerdown = surface.onpointermove = surface.onpointerup =
        surface.onpointercancel = surface.onlostpointercapture = null;
    },
  };
}
