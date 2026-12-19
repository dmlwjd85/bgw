import type { GameState } from '../types';
import { type Case, guestAt, type Item, label, roleOf } from './case';
import { GOALS, HIDES, METHODS, MOTIVES, NOISES, ROLE_NAMES, SIGNALS } from './content';
import { spoken, w } from './ko';
import { HALL, ROOMS, SLOTS } from './mansion';
import { active, allItems, type Arrest, key, placeOf } from './play';

export interface EndingItem {
  name: string;
  icon: string;
  by: number;
}
export interface MissedItem {
  name: string;
  icon: string;
  room: number;
  spot: number;
  /** 누군가 찾고도 공개하지 않았다면 그 사람. 아니면 -1. */
  held: number;
}
export interface Scene {
  time: string;
  room: number;
  title: string;
  text: string;
  who: number[];
  found: EndingItem[];
  missed: MissedItem[];
}
export interface Ending {
  winner: 'town' | 'mafia';
  method: string;
  thieves: { seat: number; role: number; motive: string; heart: string; day: number }[];
  scenes: Scene[];
  secrets: { seat: number; line: string; out: boolean }[];
  /** 끝까지 아무도 공개하지 않은 증거 수와 전체 증거 수. */
  missed: number;
  total: number;
  awards: { icon: string; title: string; seat: number; why: string }[];
  /** 시민마다의 개인 목표. 팀의 승패와는 따로 센다. */
  goals: { seat: number; text: string; done: boolean }[];
  arrests: Arrest[];
}

/** 진실 공개. 범행을 시간 순서대로 다시 보여 주고, 장면마다 찾은 증거와 놓친 증거를 잇는다. */
export function buildEnding(s: GameState, cs: Case): Ending {
  const p = s.public, c = p.file!, b = s.secret.file!;
  const [boss, lookout, courier] = cs.thieves;
  const method = METHODS[cs.method];
  const receiver = cs.thieves[cs.receiver];
  const items = allItems(cs, b).filter((it) => it.kind !== 'belonging');
  const holder = (it: Item) => {
    for (const g of c.crew) if ((b.bag[key(g.seat)] ?? []).includes(it.id)) return g.seat;
    return -1;
  };
  const sort = (list: Item[]) => {
    const found: EndingItem[] = [], missed: MissedItem[] = [];
    for (const it of list) {
      const shown = c.found.find((f) => f.id === it.id);
      if (shown) found.push({ name: it.name, icon: it.icon, by: shown.by });
      else {
        const [room, spot] = placeOf(b, it);
        missed.push({ name: it.name, icon: it.icon, room, spot, held: holder(it) });
      }
    }
    return { found, missed };
  };
  const ofScene = (scene: number) => sort(items.filter((it) => it.scene === scene && !it.fake));
  const meeting = sort(items.filter((it) => it.kind === 'relation' && it.facts.some((f) => f.k === 'link' && f.rel === 0)));
  const names = (seats: number[]) => seats.map((x) => label(cs, x)).join(', ');
  const scenes: Scene[] = [
    { time: SLOTS[0], room: cs.meet, title: '몰래 만남', who: [...cs.thieves],
      text: `${names(cs.thieves)} 님이 ${ROOMS[cs.meet]}에서 몰래 만나 계획을 맞췄어요.`, ...meeting },
    { time: SLOTS[1], room: cs.cells[0][1], title: '준비', who: [boss],
      text: `대도 ${label(cs, boss)} 님이 ${ROOMS[cs.cells[0][1]]}에서 준비했어요. ${spoken(method.act)}`, ...ofScene(0) },
    { time: SLOTS[1], room: cs.cells[1][1], title: '소동', who: [lookout],
      text: `같은 시각, 망잡이 ${label(cs, lookout)} 님이 ${ROOMS[cs.cells[1][1]]}에서 소동을 일으켰어요. ${spoken(NOISES[cs.noise].act)}`, ...ofScene(1) },
    { time: SLOTS[2], room: cs.cells[2][1], title: '신호', who: [lookout],
      text: `연회장이 비자 ${label(cs, lookout)} 님이 ${ROOMS[cs.cells[2][1]]}에서 '${SIGNALS[cs.signal].name}' 신호를 보냈어요.`, ...ofScene(2) },
    { time: SLOTS[3], room: HALL, title: '자정의 절도', who: [boss],
      text: `괘종시계가 울리는 동안 ${label(cs, boss)} 님이 전시함을 열었어요. ${method.replay}`, ...ofScene(3) },
    { time: SLOTS[4], room: cs.cells[4][1], title: '전달', who: [boss, receiver],
      text: `${label(cs, boss)} 님이 ${ROOMS[cs.cells[4][1]]}에서 ${ROLE_NAMES[cs.receiver]} ${label(cs, receiver)} 님에게 비단 주머니를 넘겼어요.`, ...ofScene(4) },
    { time: '그 뒤', room: HIDES[cs.hide][0], title: '숨긴 곳', who: [receiver],
      text: `「월광의 눈물」은 ${ROOMS[HIDES[cs.hide][0]]}의 ${HIDES[cs.hide][2]}에 숨겨져 있었어요.`, ...ofScene(5) },
  ];
  const genuine = items.filter((it) => !it.fake);
  const missed = genuine.filter((it) => !c.found.some((f) => f.id === it.id)).length;
  const town = !cs.thieves.some((t) => active(p, t));
  const stat = (seat: number, i: number) => b.stats[key(seat)]?.[i] ?? 0;
  const best = (seats: number[], score: (seat: number) => number) => {
    let top = -1, value = 0;
    for (const seat of seats) {
      const v = score(seat);
      if (v > value) {
        top = seat;
        value = v;
      }
    }
    return top;
  };
  const crew = c.crew.map((g) => g.seat);
  const innocents = crew.filter((x) => roleOf(cs, x) < 0);
  const awards: Ending['awards'] = [];
  const sleuth = best(innocents, (x) => stat(x, 1) * 2 + stat(x, 5) * 2 - stat(x, 2));
  if (sleuth >= 0) awards.push({ icon: '🏆', title: '명탐정', seat: sleuth, why: `도둑을 ${stat(sleuth, 1)}번 지목하고 ${stat(sleuth, 5)}번 체포에 찬성했어요.` });
  const free = cs.thieves.filter((t) => active(p, t));
  const actor = free.length
    ? best(free, (x) => 10 - stat(x, 6))
    : best(innocents, (x) => (c.confessed.includes(x) || c.found.some((f) => f.kind === 'secret' && f.owner === x) ? 0 : 1 + stat(x, 3)));
  if (actor >= 0)
    awards.push({ icon: '🎭', title: '최고의 연기자', seat: actor,
      why: free.length ? `${stat(actor, 6)}번밖에 지목되지 않고 끝까지 빠져나갔어요.` : '자기 비밀을 끝까지 들키지 않았어요.' });
  // 도둑이 무고한 사람을 풀어 준 것은 변호가 아니니, 시민 가운데에서 뽑는다.
  const defender = best(innocents, (x) => stat(x, 4));
  if (defender >= 0) awards.push({ icon: '🛡', title: '최고의 변호인', seat: defender, why: `무고한 사람의 석방에 ${stat(defender, 4)}번 표를 던졌어요.` });
  const collector = best(crew, (x) => stat(x, 0));
  if (collector >= 0) awards.push({ icon: '🔎', title: '증거 수집가', seat: collector, why: `증거 ${stat(collector, 0)}개를 모두에게 공개했어요.` });
  const partner = !town ? free.find((t) => roleOf(cs, t) > 0) ?? -1 : -1;
  if (partner >= 0) awards.push({ icon: '🤝', title: '완벽한 공범', seat: partner, why: `${w(ROLE_NAMES[roleOf(cs, partner)], '으로/로')} 끝까지 들키지 않고 대도를 도왔어요.` });
  void courier;
  return {
    winner: town ? 'town' : 'mafia',
    method: method.name,
    thieves: cs.thieves.map((seat, role) => ({
      seat, role, motive: MOTIVES[cs.motives[role]].name, heart: MOTIVES[cs.motives[role]].heart,
      day: c.arrests.find((a) => a.seat === seat)?.day ?? 0,
    })),
    scenes,
    secrets: innocents.map((seat) => ({
      seat, line: guestAt(cs, seat).secret.line,
      out: c.confessed.includes(seat) || c.found.some((f) => f.kind === 'secret' && f.owner === seat),
    })),
    missed,
    total: genuine.length,
    awards,
    goals: innocents.map((seat) => {
      const goal = cs.goal[seat] ?? 0;
      const kept = !(c.confessed.includes(seat) || c.found.some((f) => f.kind === 'secret' && f.owner === seat));
      const done = goal === 0 ? kept : goal === 1 ? stat(seat, 0) >= 3 : goal === 2 ? stat(seat, 9) === 0 : stat(seat, 3) >= 4;
      return { seat, text: GOALS[goal], done };
    }),
    arrests: [...c.arrests],
  };
}
