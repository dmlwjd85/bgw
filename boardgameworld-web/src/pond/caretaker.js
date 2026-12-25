import { capacity, kinds } from './simulation.js';
import { workshop } from './workshop.js';
import { care, tasks, friends, gardenKey, growth, legacyTank, newDay, pointsFor, restoreGarden, bonusPoints, dayKey } from './garden.js';
import { canOfferReward, rewardButtonLabel, showRewarded } from '../../../shared/ads/rewarded.js';

const $ = id => document.getElementById(id);
const tankKey = 'bgw-pond-1';
const modeKey = 'bgw-pond-mode';
const actions = { feed: $('feed'), call: $('call'), bubbles: $('pop'), clean: $('clean') };
const instruction = { feed: '밥 줄 곳을 눌러요', call: '물 위를 눌러 불러요', bubbles: '물방울을 톡톡 · 0/5', clean: '물때를 문질러요' };
const tier = k => k.sheet === 3 ? '희귀' : k.sheet === 2 ? '인기' : '';
const fallback = [0, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

export function caretaker(pond, unlock, tell) {
  const garden = restoreGarden(read(gardenKey));
  const saved = legacyTank(read(tankKey));
  let freeFish = saved ?? fallback;
  let free = read(modeKey) === 'free';
  let activity = null;
  let sheets;
  let welcomeTimer;
  const cards = new Map();
  const prompt = $('done').querySelector('span');

  const studio = workshop(pond, read, store, finish, tell);
  studio.switchTank(free);

  function store(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { tell('이 기기에서는 어항을 저장할 수 없어요'); }
  }

  function fill() {
    pond.fish.length = 0;
    pond.food.length = 0;
    const used = new Set();
    for (const i of free ? freeFish : garden.fish) {
      pond.add(i, !used.has(i));
      used.add(i);
    }
  }

  function save() {
    const fish = pond.fish.map(f => f.type);
    if (free) {
      freeFish = fish;
      store(tankKey, freeFish);
    } else {
      garden.fish = fish;
      store(gardenKey, garden);
    }
    render();
  }

  function portrait(canvas, i) {
    if (!sheets) return;
    const k = kinds[i];
    const w = k.span ?? 1024, h = k.bottom - k.top;
    const scale = Math.min((canvas.width - 12) / w, (canvas.height - 4) / h);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sheets[k.sheet ?? 0], k.left ?? 0, k.top, w, h,
      (canvas.width - w * scale) / 2, (canvas.height - h * scale) / 2, w * scale, h * scale);
  }

  function welcome(i) {
    $('message').textContent = '';
    const k = kinds[i];
    const el = $('welcome');
    portrait(el.querySelector('canvas'), i);
    el.querySelector('b').textContent = k.name + ' 친구가 왔어요';
    el.querySelector('small').textContent = (tier(k) ? tier(k) + ' 친구 · ' : '') + '이제 ' + growth(garden.points).limit + '마리까지 키워요';
    el.hidden = false;
    clearTimeout(welcomeTimer);
    welcomeTimer = setTimeout(() => el.hidden = true, 3800);
  }

  function controls() {
    $('quick').hidden = free || garden.points > 0 || !!activity || !$('tools').hidden;
    $('menu').hidden = !!activity || !$('tools').hidden;
    $('menu').classList.toggle('waiting', !free && garden.done.length < tasks.length);
  }

  function render() {
    newDay(garden);
    const { unlocked, next, left, span, limit } = growth(garden.points);
    $('journal').hidden = free;
    $('free-note').hidden = !free;
    $('grow').setAttribute('aria-pressed', String(!free));
    $('free').setAttribute('aria-pressed', String(free));
    $('days').textContent = garden.days ? '함께한 날 ' + garden.days + '일' : '작은 어항에서 시작해요';
    $('collection').textContent = '만난 친구 ' + unlocked.length + ' / ' + friends.length + '종';
    $('score').textContent = garden.done.length + ' / ' + tasks.length;
    const complete = next == null;
    portrait($('preview'), complete ? friends.at(-1) : next);
    $('rarity').textContent = complete ? '물빛정원 도감 완성' : [tier(kinds[next]) ? tier(kinds[next]) + ' 어종' : '', '다음 친구'].filter(Boolean).join(' · ');
    $('visitor').textContent = complete ? '모두 만났어요!' : kinds[next].name;
    $('remaining').textContent = complete ? '지금까지 모은 물방울 ' + garden.points + '개' : '물방울 ' + left + '개 더 모으면 만나요';
    $('progress').hidden = complete;
    $('progress').style.setProperty('--filled', (complete ? 100 : 100 * (span - left) / span) + '%');
    for (const [key, button] of Object.entries(actions)) {
      const done = garden.done.includes(key);
      button.classList.toggle('finished', !free && done);
      button.querySelector('small').textContent = free ? '' : done ? '✓ 완료' : '한 방울';
    }
    $('tip').textContent = free ? '물 위를 톡 누르거나 손가락으로 쓸어 보세요.'
      : garden.done.length === tasks.length ? '오늘도 고마워요. 내일 새 물방울이 생겨요.'
      : !garden.points && saved ? '전에 꾸민 어항은 자유 어항에 그대로 있어요.'
      : '하루에 하나씩 해도 좋아요. 쉬어도 친구들은 기다려요.';
    const bonus = $('bonus');
    if (bonus) {
      const offer = !free && garden.bonusDay !== dayKey() && canOfferReward();
      bonus.hidden = !offer;
      bonus.textContent = rewardButtonLabel('광고 보고 보너스 물방울', '보너스 물방울 받기');
    }
    $('total').textContent = pond.fish.length + ' / ' + (free ? capacity : limit) + '마리';
    for (const [i, card] of cards) {
      const n = pond.fish.filter(f => f.type === i).length;
      const locked = !free && !unlocked.includes(i);
      card.classList.toggle('locked', locked);
      card.querySelector('output').textContent = n || '';
      const [minus, plus] = card.querySelectorAll('button');
      minus.disabled = !n || (!free && pond.fish.length === 1);
      plus.disabled = locked || pond.fish.length >= (free ? capacity : limit);
      card.querySelector('small').textContent = [tier(kinds[i]), locked ? '물방울 ' + (pointsFor(i) - garden.points) + '개 더' : ''].filter(Boolean).join(' · ');
    }
    controls();
  }

  for (const i of friends) {
    const k = kinds[i];
    const card = document.createElement('div');
    cards.set(i, card);
    card.className = 'species';
    card.dataset.tier = tier(k);
    card.innerHTML = '<small></small><canvas width="512" height="194"></canvas><div>' +
      '<button aria-label="' + k.name + ' 빼기">−</button><b>' + k.name +
      ' <output></output></b><button aria-label="' + k.name + ' 넣기">＋</button></div>';
    $('catalog').append(card);
    const [minus, plus] = card.querySelectorAll('button');
    minus.onclick = () => {
      const at = pond.fish.map(f => f.type).lastIndexOf(i);
      if (at < 0 || (!free && pond.fish.length === 1)) return;
      const [f] = pond.fish.splice(at, 1);
      pond.disturb(f.x, f.y, 0.4);
      save();
    };
    plus.onclick = () => {
      if (!plus.disabled && pond.add(i)) save();
    };
  }

  const filters = document.querySelectorAll('[data-filter]');
  for (const button of filters) {
    button.onclick = () => {
      for (const other of filters) other.setAttribute('aria-pressed', String(button === other));
      const value = button.dataset.filter;
      for (const card of cards.values()) card.hidden = !!value && card.dataset.tier !== value;
    };
  }

  function tools(open) {
    $('tools').hidden = !open;
    $('menu').setAttribute('aria-expanded', String(open));
    if (open) {
      $('welcome').hidden = true;
      $('message').textContent = '';
      render();
      $('close').focus({ preventScroll: true });
      $('tools').scrollTop = 0;
    } else {
      controls();
      $('menu').focus({ preventScroll: true });
    }
  }

  function switchTank(toFree) {
    if (free === toFree) return;
    free = toFree;
    studio.switchTank(free);
    store(modeKey, free ? 'free' : 'grow');
    fill();
    render();
  }

  function finish() {
    studio.close();
    activity = null;
    pond.beacon = null;
    $('beacon').hidden = $('done').hidden = $('bubbles').hidden = true;
    $('bubbles').replaceChildren();
    tools(false);
  }

  function reward(task, message) {
    if (free) return;
    const result = care(garden, task);
    if (!result) return;
    if (garden.done.length === tasks.length) globalThis.dispatchEvent?.(new Event('bichum:finish'));
    if (result.arrival != null) {
      pond.add(result.arrival);
      if ($('tools').hidden) welcome(result.arrival);
      else $('welcome').hidden = true;
    } else if ($('tools').hidden) {
      tell((garden.done.length === tasks.length ? '오늘 돌봄 완료' : message) + ' · 물방울 +1');
    }
    save();
  }

  function popBubbles() {
    let popped = 0;
    const tray = $('bubbles');
    tray.hidden = false;
    const spots = [[19, 24], [75, 17], [50, 49], [21, 74], [79, 79]];
    for (const [x, y] of spots) {
      const bubble = document.createElement('button');
      bubble.style.left = x + Math.random() * 8 - 4 + '%';
      bubble.style.top = y + Math.random() * 8 - 4 + '%';
      bubble.style.animationDelay = -Math.random() * 4 + 's';
      bubble.setAttribute('aria-label', '물방울 터뜨리기');
      bubble.onclick = () => {
        const box = bubble.getBoundingClientRect();
        bubble.remove();
        pond.disturb(box.x + box.width / 2, box.y + box.height / 2, 0.76);
        prompt.textContent = '물방울을 톡톡 · ' + (++popped) + '/5';
        if (popped === spots.length) {
          finish();
          if (free || garden.done.includes('bubbles')) tell('다섯 방울 모두 찾았어요!');
          reward('bubbles', '다 찾았어요');
        }
      };
      tray.append(bubble);
    }
  }

  function start(task) {
    if ((task === 'feed' || task === 'call') && !pond.fish.length) {
      tell('친구를 먼저 어항에 넣어 주세요');
      return;
    }
    $('message').textContent = '';
    unlock();
    activity = task;
    tools(false);
    if (task === 'decor') return studio.open();
    prompt.textContent = instruction[task];
    $('done').hidden = false;
    $('done').focus({ preventScroll: true });
    if (task === 'bubbles') popBubbles();
    if (task === 'clean') studio.clean(prompt, () => {
      finish();
      if (free || garden.done.includes('clean')) tell('어항이 반짝반짝해요!');
      reward('clean', '깨끗해졌어요');
    });
  }

  function mark() {
    if (!pond.beacon) return;
    $('beacon').hidden = false;
    $('beacon').style.left = pond.beacon.x + 'px';
    $('beacon').style.top = pond.beacon.y + 'px';
  }

  pond.onEat = () => {
    if (activity === 'feed') prompt.textContent = '냠냠, 잘 먹고 있어요';
    reward('feed', '맛있는 한 끼');
  };
  pond.onMeet = fish => {
    $('beacon').hidden = true;
    prompt.textContent = kinds[fish.type].name + '의 인사!';
    reward('call', '반가운 인사');
  };
  if ($('bonus')) {
    $('bonus').onclick = async () => {
      if (free || garden.bonusDay === dayKey()) return;
      const result = await showRewarded();
      if (!result.rewarded) {
        tell(result.reason === 'cancelled' ? '광고를 끝까지 보지 않았어요.' : '지금은 광고를 불러올 수 없어요.');
        return;
      }
      const gained = bonusPoints(garden, 3);
      if (!gained) return;
      for (const type of gained.arrivals) pond.add(type);
      save();
      render();
      tell('보너스 물방울 +3');
    };
  }
  $('grow').onclick = () => switchTank(false);
  $('free').onclick = () => switchTank(true);
  $('menu').onclick = () => tools(true);
  $('decorate').onclick = () => start('decor');
  $('quick').onclick = () => start('feed');
  $('close').onclick = $('done').onclick = finish;
  for (const [task, button] of Object.entries(actions)) button.onclick = () => start(task);
  for (const shortcut of $('tools').querySelectorAll('[data-section]')) {
    shortcut.onclick = () => {
      const heading = $(shortcut.dataset.section);
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    };
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') finish(); });
  function refresh() {
    if (!document.hidden && newDay(garden)) render();
  }
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 30000);
  fill();
  render();

  return {
    tools, mark, floor: studio.floor, resize: studio.resize,
    get feeding() { return activity === 'feed'; },
    interact(x, y, drag) {
      if (activity === 'feed') pond.feed(x, y);
      else if (activity === 'call') {
        pond.call(x, y);
        mark();
        prompt.textContent = '누가 먼저 올까요?';
      } else pond.touch(x, y, drag ? 0.46 : 1);
    },
    setArt(art) {
      sheets = art;
      for (const [i, card] of cards) portrait(card.querySelector('canvas'), i);
      render();
    },
  };
}
