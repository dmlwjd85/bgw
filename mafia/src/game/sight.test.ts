import { describe, expect, it } from 'vitest';
import { addBot, runBots } from './bots';
import { randomFor } from './casebook';
import { applySlipPick, buildPrivate, createRoom, joinSeat, leaveGame, publicSnapshot, returnToLobby, setConfig, setSeatReady, startGame } from './engine';
import { FALSE_WORDS, TRUE_WORDS, overlap, places, restoreSight, sceneCount, sightKey, sightSuspicion, sightTurn, subject, withObject } from './sight';
import { toRtdb } from '../sync/rtdb-sim';
import { privateFromRtdb, publicFromRtdb, restoreHostState } from '../sync/restore';
import { sightLabel, sightSheet, sightWall } from '../ui/sight-view';
import { settingsHtml } from '../ui/markup';
import type { GameState } from './types';

const now = 1797312000000;
function lobby(n = 8, on = true): GameState {
  let s = createRoom('9876');
  if (on) s = setConfig(s, { sight: true }).state;
  for (let i = 0; i < n; i++) s = setSeatReady(joinSeat(s, i, 'user' + i, '손' + i).state, i, true).state;
  return s;
}
const deal = (n = 8, seed = 388) => startGame(lobby(n), randomFor(seed), now).state;
const seatsOf = (s: GameState) => Object.keys(s.secret.sight!.cards).map((k) => Number(k.slice(1)));
const card = (s: GameState, i: number) => s.secret.sight!.cards['s' + i];
const isMafia = (s: GameState, i: number) => s.secret.roles[i] === 'mafia';
const send = (s: GameState, i: number, choice = TRUE_WORDS) => applySlipPick(s, i, { kind: 'reveal', choice, id: sightKey(s.public.sight!, s.public.day), at: now });

describe('사건 현장', () => {
  it('기본은 꺼져 있고, 방장이 켤 때만 나온다', () => {
    const off = startGame(lobby(8, false), randomFor(7), now).state;
    expect(off.public.sight).toBeUndefined();
    expect(buildPrivate(off, 0).sight).toBeUndefined();
    expect(off.public.caption).not.toContain('그림자');
    const room = createRoom('1234');
    expect(settingsHtml(room.public)).toMatch(/data-act="cfg-sight" aria-pressed="false"/);
    const on = setConfig(room, { sight: true }).state;
    expect(settingsHtml(on.public)).toMatch(/data-act="cfg-sight" aria-pressed="true"/);
    expect(setConfig(on, { sight: false }).state.public.config.sight).toBe(false);
  });

  it('추리 쪽지와는 한 판에 하나만 켠다', () => {
    const slips = setConfig(createRoom('1234'), { slips: true }).state;
    const sight = setConfig(slips, { sight: true }).state;
    expect(sight.public.config).toMatchObject({ sight: true, slips: false });
    expect(setConfig(sight, { slips: true }).state.public.config).toMatchObject({ sight: false, slips: true });
  });

  it('4~15명 모두 한 장면씩 보고, 어느 장면에나 참말을 하는 시민이 있다', () => {
    const seen = new Set<number>();
    for (let n = 4; n <= 15; n++) for (let seed = 1; seed <= 20; seed++) {
      const s = deal(n, seed * 7919), c = s.public.sight!, { who, cards } = s.secret.sight!;
      expect(Object.keys(cards)).toHaveLength(n);
      expect(c.scenes).toHaveLength(sceneCount(n));
      expect(new Set(c.scenes.map((x) => x.place)).size).toBe(c.scenes.length);
      c.scenes.forEach((row, g) => {
        seen.add(row.place);
        const group = seatsOf(s).filter((i) => cards['s' + i].scene === g);
        expect(group).toHaveLength(row.n);
        expect(group.some((i) => !isMafia(s, i))).toBe(true);
        expect(isMafia(s, who[g])).toBe(true);
      });
      for (const i of seatsOf(s)) {
        const { faces, fake, scene } = cards['s' + i];
        if (who[scene] === i) expect(faces).toBeUndefined();
        else {
          expect(new Set(faces).size).toBe(3);
          expect(faces).toContain(who[scene]);
          expect(faces).not.toContain(i);
        }
        if (isMafia(s, i)) {
          expect(new Set(fake).size).toBe(3);
          expect(fake!.some((f) => isMafia(s, f))).toBe(false);
        } else expect(fake).toBeUndefined();
      }
    }
    expect(seen.size).toBe(places.length);
  });

  it('같은 장면을 본 시민이 모두 본 대로 말해도 겹치는 얼굴은 둘 이상 남는다', () => {
    for (let n = 6; n <= 15; n++) for (let seed = 1; seed <= 20; seed++) {
      let s = deal(n, seed * 104729);
      for (const i of seatsOf(s)) if (!isMafia(s, i)) s = send(s, i).state;
      s.public.sight!.scenes.forEach((_, g) => {
        const { lines, shared } = overlap(s.public.sight!, g);
        if (lines.length < 2) return;
        expect(shared).toContain(s.secret.sight!.who[g]);
        // 닮은 시민이 바로 그 장면의 목격자라면 자기 이름은 빼고 말하므로 그만큼 줄 수 있다.
        const twinTold = lines.some((l) => lines.every((o) => o === l || o.faces.includes(l.seat)));
        if (!twinTold) expect(shared.length).toBeGreaterThanOrEqual(2);
      });
    }
  });

  it('마피아가 한 명이면 모든 증언을 모아도 한 명으로 정해지지 않는다', () => {
    for (let seed = 1; seed <= 40; seed++) {
      let s = deal(5, seed * 31337);
      const mafia = seatsOf(s).filter((i) => isMafia(s, i));
      expect(mafia).toHaveLength(1);
      const others = seatsOf(s).filter((i) => !isMafia(s, i));
      for (const i of others) s = send(s, i).state;
      const always = others.filter((i) => s.public.sight!.log!.every((l) => l.seat === i || l.faces.includes(i)));
      expect(always.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('말은 한 번만, 낮에 살아 있을 때만 한다. 얼굴은 방장이 비밀 카드에서 꺼낸다', () => {
    const s = deal();
    const a = seatsOf(s).find((i) => !isMafia(s, i))!;
    expect(send(s, a, FALSE_WORDS).error).toBeTruthy();
    expect(send(s, a, 7).error).toBeTruthy();
    const told = send(s, a).state;
    expect(told.public.sight!.log).toEqual([{ seat: a, scene: card(s, a).scene, day: 1, faces: card(s, a).faces }]);
    expect(told.public.botTalk!.at(-1)).toMatchObject({ seat: a, tag: 'sight' });
    expect(told.public.botTalk!.at(-1)!.text).toContain('이 셋 중 한 명');
    expect(send(told, a).error).toContain('이미');
    expect(applySlipPick(s, a, { kind: 'reveal', choice: 0, id: 1 + sightKey(s.public.sight!, 1), at: now }).error).toBeTruthy();
    const night = { ...s, public: { ...s.public, phase: 'night' as const } };
    expect(send(night, a).error).toBeTruthy();
    const dead = { ...s, public: { ...s.public, seats: s.public.seats.map((x, i) => (i === a ? { ...x, alive: false } : x)) } };
    expect(send(dead, a).error).toBeTruthy();
  });

  it('누가 무엇을 봤는지, 누가 둘러댔는지는 끝나기 전까지 공개되지 않는다', () => {
    let s = deal(9, 41);
    const m = seatsOf(s).find((i) => isMafia(s, i))!;
    s = send(s, m, FALSE_WORDS).state;
    expect(s.secret.sight!.liars).toEqual([m]);
    const open = JSON.stringify(publicSnapshot(s).sight);
    expect(open).not.toContain('who');
    expect(open).not.toContain('liars');
    const t = seatsOf(s).find((i) => !isMafia(s, i))!;
    expect(buildPrivate(s, t).sight).not.toHaveProperty('who');
    expect(buildPrivate(s, t).sight).not.toHaveProperty('fake');
    expect(buildPrivate(s, m).sight).toMatchObject({ who: s.secret.sight!.who[card(s, m).scene] });
    // 마피아가 모두 나가면 끝나고, 그때 진실이 열린다.
    let end = s;
    for (const i of seatsOf(s).filter((x) => isMafia(s, x))) end = leaveGame(end, i, now, () => 0.5);
    expect(end.public.phase).toBe('ended');
    expect(end.public.sight!.reveal).toEqual({ who: s.secret.sight!.who, liars: [m] });
    const sheet = sightSheet(end.public, buildPrivate(end, t), '');
    expect(sheet).toContain('그림자의 주인');
    expect(sheet).toContain('둘러댔어요');
    expect(sightWall(end.public)).toContain('그림자의 주인');
  });

  it('둘째로 말한 사람은 겹치는 얼굴을 짚고, 안 겹치면 다르다고 말한다', () => {
    const s = deal(9, 77);
    const g = s.public.sight!.scenes.findIndex((_, k) => seatsOf(s).filter((i) => card(s, i).scene === k && !isMafia(s, i)).length > 1);
    const [a, b] = seatsOf(s).filter((i) => card(s, i).scene === g && !isMafia(s, i));
    const one = send(s, a).state, two = send(one, b).state;
    expect(two.public.botTalk!.at(-1)!.text).toMatch(/저도 .+에서 봤어요!.+겹치네요\.$/);
    expect(overlap(two.public.sight!, g).shared).toContain(s.secret.sight!.who[g]);
    const far = structuredClone(one);
    far.public.sight!.log![0].faces = seatsOf(s).filter((i) => !card(s, b).faces!.includes(i)).slice(0, 3);
    const odd = send(far, b).state;
    expect(odd.public.botTalk!.at(-1)!.text).toContain('좀 달라요');
    expect(sightSheet(odd.public, buildPrivate(odd, b), '')).toContain('말이 서로 안 맞아요');
    // 모두와 겹치지는 않아도 누구 말에 가까운지 짚는다.
    const three = structuredClone(odd);
    three.public.sight!.log = [...far.public.sight!.log!, { ...one.public.sight!.log![0], seat: 99 }];
    three.public.seats[99] = { ...three.public.seats[0], name: '손님' };
    expect(send(three, b).state.public.botTalk!.at(-1)!.text).toContain('손님 님 말에 더 가까워요');
    // 내가 본 것과 하나도 안 맞는 사람은 더 의심한다.
    expect(sightSuspicion(far, b, a)).toBeGreaterThan(sightSuspicion(one, b, a));
  });

  it('폰 화면은 한 장이다: 시민은 단추 하나, 마피아는 둘러대기와 본 대로 둘', () => {
    let s = deal(8, 12);
    const t = seatsOf(s).find((i) => !isMafia(s, i))!;
    const page = sightSheet(s.public, buildPrivate(s, t), '');
    expect(page.match(/data-act="si-tell"/g)).toHaveLength(1);
    expect(page).toContain('이 셋 중 한 명');
    expect(page).not.toContain('role="tab');
    expect(sightLabel(s.public, buildPrivate(s, t))).toBe('내가 본 장면');
    const m = seatsOf(s).find((i) => isMafia(s, i) && card(s, i).faces)!;
    expect(sightSheet(s.public, buildPrivate(s, m), '').match(/data-act="si-tell"/g)).toHaveLength(2);
    s = send(s, t).state;
    expect(sightSheet(s.public, buildPrivate(s, t), '')).toContain('원탁에 말했어요');
    expect(sightLabel(s.public, buildPrivate(s, t))).toBe('사건 현장');
  });

  it('AI도 같은 단추로 말하고, 같은 장면을 본 사람이 나오면 이어 말한다', () => {
    let s = setConfig(createRoom('5555'), { sight: true }).state;
    const rng = randomFor(5);
    for (let i = 0; i < 9; i++) s = addBot(s, rng).state;
    s = startGame(s, rng, now).state;
    let t = now;
    for (let i = 0; i < 200 && s.public.phase === 'day'; i++) s = runBots(s, (t += 500), rng);
    expect(s.public.sight!.log!.length).toBeGreaterThanOrEqual(5);
    for (const l of s.public.sight!.log!) if (!isMafia(s, l.seat)) expect(l.faces).toEqual(card(s, l.seat).faces);
    const again = sightTurn(s, s.public.sight!.log![0].seat, t, rng);
    expect(again).toBe(s);
  });

  it('저장했다 불러와도 그대로고, 옛 현장 증언 방은 조용히 끈다', () => {
    let s = deal(10, 3);
    const a = seatsOf(s).find((i) => !isMafia(s, i))!;
    s = send(s, a).state;
    const pub = toRtdb(publicSnapshot(s)), secret = toRtdb({ ...s.secret, seatTokens: s.seatTokens });
    const back = restoreHostState(pub, secret).state;
    expect(back.public.sight).toEqual(s.public.sight);
    expect(back.secret.sight).toEqual(s.secret.sight);
    expect(publicFromRtdb(pub)!.sight).toEqual(s.public.sight);
    expect(privateFromRtdb(toRtdb(buildPrivate(s, a)))!.sight).toEqual(buildPrivate(s, a).sight);
    const old = structuredClone(createRoom('1111'));
    Object.assign(old.public, { incident: { story: 1, guests: [] } });
    Object.assign(old.public.config, { witness: true });
    Object.assign(old.secret, { backstage: { sender: 0 }, lastIncident: 3 });
    restoreSight(old.public, old.secret);
    expect(JSON.stringify(old)).not.toMatch(/incident|witness|backstage|lastIncident/);
  });

  it('다시 하면 지난 판 이야기는 지우고, 켜 둔 설정과 안 나온 장소를 이어 간다', () => {
    const s = deal(6, 9);
    const room = returnToLobby(s);
    expect(room.public.sight).toBeUndefined();
    expect(room.public.config.sight).toBe(true);
    expect(room.secret.lastSight).toEqual(s.public.sight!.scenes.map((x) => x.place));
    let again = room;
    for (let i = 0; i < 6; i++) again = setSeatReady(again, i, true).state;
    const next = startGame(again, randomFor(10), now).state;
    expect(next.public.sight!.scenes.some((x) => room.secret.lastSight!.includes(x.place))).toBe(false);
  });

  it('조사가 이름에 맞게 붙는다', () => {
    expect(subject(['하늘', '바다'])).toBe('하늘이랑 바다가');
    expect(subject(['바다', '하늘'])).toBe('바다랑 하늘이');
    expect(withObject('서재')).toBe('서재를');
    expect(withObject('온실')).toBe('온실을');
  });
});
