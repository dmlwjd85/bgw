/**
 * 혼자 하기 균형 재기: 난이도마다 네 가지 사람(대충·눈치·수첩·추리)이 같은 판을 했을 때를 비교한다.
 * 사람은 화면에 보이는 것(말·표·물음표·수첩·내 조사)만 쓴다. 숨은 직업은 보지 않는다.
 *
 *   npx vite-node scripts/check-solo.ts [판 수=200] [난이도=easy,normal,hard,humanoid] [사람=random,crowd,book,sleuth]
 */
import { cleared, currentAlibi } from '../src/game/alibi';
import { addBot, runBots } from '../src/game/bots';
import { makePlan, missionDone, randomFor, shuffled, stories } from '../src/game/casebook';
import { privateFindings } from '../src/game/case-memory';
import { voteEvidence } from '../src/game/case-reasoning';
import { applyHumanSay, sayOptions } from '../src/game/chat';
import { conflictOf } from '../src/game/claims';
import { applyPlayerAction, applyRecommendation, createRoom, joinSeat, setSeatReady, tick, buildPrivate } from '../src/game/engine';
import { currentHearing, possibleOwners, proofSets } from '../src/game/hearing';
import { canStudy, investigate, startCase } from '../src/game/investigate';
import { NIGHT_CONFIRM_TARGET } from '../src/game/night';
import { levelKeys, levels, type SoloLevel } from '../src/game/solo-level';
import type { GameState } from '../src/game/types';

const games = Number(process.argv[2] ?? 200);
const wanted = (process.argv[3] ?? levelKeys.join(',')).split(',') as SoloLevel[];
const players = (process.argv[4] ?? 'random,crowd,book,sleuth').split(',') as Player[];
type Player = 'random' | 'crowd' | 'book' | 'sleuth';
const epoch = 1_770_000_000_000;
// 값을 바꿔 가며 재 볼 때: TUNE='normal.bots=6,normal.safe=1' npx vite-node scripts/check-solo.ts
for (const row of (process.env.TUNE ?? '').split(',').filter(Boolean)) {
  const [, level, key, value] = /(\w+)\.(\w+)=([\w.]+)/.exec(row)!;
  (levels as unknown as Record<string, Record<string, number | string>>)[level][key] = Number.isNaN(Number(value)) ? value : Number(value);
}

/** 수첩 사건을 정답으로 푼다(수첩만 열심히 하는 사람). */
function solve(s: GameState, t: number) {
  const m = s.secret.mystery!;
  if (m.solved) return s;
  if (m.ledger) {
    for (const seat of m.suspects) s = investigate(s, { kind: 'where', seat }, t);
    s = investigate(s, { kind: 'restore', order: m.ledger.order, liar: m.changed }, t);
  } else {
    s = investigate(s, { kind: 'where', seat: m.changed }, t);
    s = investigate(s, { kind: 'record', seat: m.witness[m.changed] }, t);
    s = investigate(s, { kind: 'compare', left: 0, right: 1 }, t);
  }
  return s;
}
/** 아침 쪽지를 푼다: 방이 다른 사람은 '달라요', 맞는 사람은 '같아요'. */
function read(s: GameState, t: number) {
  const a = currentAlibi(s);
  if (!a || a.result) return s;
  for (const seat of a.seats) {
    s = investigate(s, { kind: 'alibi', seat, same: seat === a.clear }, t);
    if (seat === a.clear) break;
  }
  return s;
}
/** 휴머노이드: 누명을 영수증으로 벗는다. */
function defend(s: GameState, t: number) {
  const h = currentHearing(s);
  if (!h || h.result) return s;
  for (const seat of h.witnesses) if (!s.secret.mystery!.notes.some((n) => n.kind === 'where' && n.seat === seat)) s = investigate(s, { kind: 'where', seat }, t);
  const group = proofSets(h)[0];
  for (const index of group) s = investigate(s, { kind: 'exhibit', index }, t);
  s = investigate(s, { kind: 'identify', seat: possibleOwners(h, group)[0] }, t);
  return investigate(s, { kind: 'defend' }, t);
}

for (const level of wanted) for (const who of players) {
  const st = { town: 0, townWin: 0, maf: 0, mafWin: 0, alive: 0, firstOut: 0, days: 0, sec: 0, goal: 0, voteHit: 0, votes: 0, exMaf: 0, exTown: 0, outDay: 0, outs: 0, liarMaf: 0, stall: 0, quick: 0, early: 0, night: 0, dark: 0, vote: 0, other: 0, darkKill: 0, nightKill: 0, order: 0, betrayed: 0, helped: 0, found: 0, told: 0, foundWin: 0 };
  for (let k = 0; k < games; k++) {
    const seed = (Math.imul(k + 1, 2654435761) ^ 0x3e802) >>> 0;
    const rng = randomFor(seed ^ 72), mine = randomFor(seed ^ 0x672);
    Math.random = rng;
    let s = setSeatReady(joinSeat(createRoom('7359'), 0, 'me', '하늘').state, 0, true).state;
    for (let j = 0; j < levels[level].bots; j++) s = addBot(s).state;
    s = startCase(applyRecommendation(s).state, { ...makePlan('story', k % stories.length, '20261216', seed), level }, epoch, 'sim').state;
    const m0 = s.secret.mystery!;
    const town = s.secret.roles[0] !== 'mafia';
    st.liarMaf += Number(s.secret.roles[m0.changed] === 'mafia');
    let prev = '', at = epoch, lastSay = 0, out = 0, t = epoch, ballots: number[] = [], foundMaf = false, toldMaf = false, sawVote2 = false, aliveVote2 = false;
    for (t = epoch + 1000; t <= epoch + 3_600_000 && s.public.phase !== 'ended'; t += 1000) {
      const p = s.public;
      const key = p.phase + p.day + !!p.runoff;
      if (key !== prev) { prev = key; at = t; }
      if (p.phase === 'vote') ballots = s.secret.votes.map((v) => v?.target ?? -9);
      foundMaf ||= s.secret.roles[0] === 'police' && privateFindings(s, 0).found.length > 0;
      toldMaf ||= (p.botTalk ?? []).some((l) => l.seat === 0 && l.tag === 'police-mafia');
      const el = t - at;
      // 둘째 투표까지 살아서 가 봤는지: 혼자 하는 사람이 한 판에서 최소한 두 번은 추리를 써 봐야 한다.
      if (p.phase === 'vote' && p.day >= 2) { sawVote2 = true; aliveVote2 ||= p.seats[0].alive; }
      if (!out && !p.seats[0].alive) out = p.day;
      if (p.seats[0].alive) {
        const others = p.seats.flatMap((r, i) => (i && r.joined && r.alive && (!p.runoff || p.runoff.cands.includes(i)) ? [i] : []));
        const marks = (i: number) => p.suspectCounts?.[i] ?? 0;
        /** 화면에 보이는 근거만으로 매긴 의심. */
        const clue = (i: number) => {
          const m = s.secret.mystery!;
          let w = marks(i);
          if (cleared(m).includes(i)) return -100;
          if (who === 'book') return w * 0.2 + (m.solved && m.changed === i ? 5 : 0);
          const f = privateFindings(s, 0);
          if (f.found.includes(i)) w += 100;
          if (f.clear.has(i)) w -= 100;
          w += voteEvidence(m, i, (j) => p.seats[j].name).reduce((a, r) => Math.max(a, r.weight), 0);
          const c = conflictOf(p, i);
          if (c) w += c.code === 'absent' ? 12 : c.code === 'flip' ? 6 : 3;
          if (m.solved && m.changed === i) w += level === 'humanoid' ? 1.5 : 5;
          // 경찰이라고 밝힌 사람의 고발은 믿을 만하다(거짓일 수도 있다)
          w += (p.botTalk ?? []).filter((l) => l.tag === 'police-mafia' && l.to === i).length ? 6 : 0;
          w += (m.history ?? []).filter((l) => l.tag === 'police-clear' && l.to === i).length ? -3 : 0;
          return w;
        };
        if (p.phase === 'day' && !p.blackout) {
          if ((who === 'book' || who === 'sleuth') && canStudy(s) && el > 3000) {
            s = defend(read(solve(s, t), t), t);
            if (who === 'sleuth' && p.day > 1 && el === 4000) for (const i of others) s = investigate(s, { kind: 'vote', seat: i }, t);
          }
          if (who !== 'random' && el > 12000 && t - lastSay > 15000) {
            const priv = buildPrivate(s, 0);
            const found = privateFindings(s, 0).found.find((i) => !(p.botTalk ?? []).some((l) => l.seat === 0 && l.to === i && l.tag === 'police-mafia' && l.key === `day:${p.day}`));
            const inv = found != null ? { target: found, mafia: true } : priv.investigation ? { target: priv.investigation.seat, mafia: priv.investigation.mafia } : null;
            const opts = sayOptions(p, 0, { mark: s.secret.suspects[0], inv, hint: priv.sayHint ?? null });
            // 추리하는 사람은 흐름에 맞는 말을 고르고, 나머지는 맨 앞 것을 누른다
            const pick = opts.find((o) => o.kind === 'police-mafia') ?? (who === 'sleuth' ? opts.find((o) => ['object', 'catch', 'police-mafia'].includes(o.kind)) ?? opts.find((o) => ['defend', 'accuse', 'agree', 'ask-vote'].includes(o.kind)) ?? opts[0] : opts[0]);
            if (pick) s = applyHumanSay(s, 0, pick, t).state;
            lastSay = t;
          }
          // 쉬움은 사람이 다 읽을 때까지 기다린다. 다른 난이도도 할 말이 끝나면 넘긴다.
          if (el > 45000 && !p.nextReady?.[0]) s = setSeatReady(s, 0, true).state;
        } else if (p.phase === 'day' && p.blackout?.state === 'dark' && buildPrivate(s, 0).blackout?.mode === 'hide' && buildPrivate(s, 0).blackout!.hide == null) {
          // 정전: 추리하는 사람은 열에 아홉은 소리를 피하고, 나머지는 아무 데나 숨거나 놓친다
          const noise = buildPrivate(s, 0).blackout!.noise ?? [];
          const safe = [0, 1, 2, 3].filter((i) => !noise.includes(i));
          if (who === 'sleuth' ? mine() < 0.9 : mine() < 0.7) s = applyPlayerAction(s, { type: 'night', seat: 0, target: who === 'sleuth' ? safe[0] : Math.floor(mine() * 4) }, t).state;
        } else if (p.phase === 'vote' && !s.secret.votes[0] && el > 4000) {
          const order = shuffled(others, mine);
          const target = who === 'random' ? order[0] : who === 'crowd' ? order.sort((a, b) => marks(b) - marks(a))[0] : order.sort((a, b) => clue(b) - clue(a))[0];
          if (target != null) {
            s = applyPlayerAction(s, { type: 'vote', seat: 0, target }, t).state;
            st.votes++;
            st.voteHit += Number(s.secret.roles[target] === 'mafia');
          }
        } else if (p.phase === 'night' && s.secret.acks[0] == null && !p.nightHush && el > 3000) {
          const order = shuffled(p.seats.flatMap((r, i) => (r.joined && r.alive ? [i] : [])), mine);
          if (who === 'sleuth') order.sort((a, b) => clue(b) - clue(a));
          for (const target of order) {
            const move = applyPlayerAction(s, { type: 'night', seat: 0, target }, t);
            if (!move.error) { s = applyPlayerAction(move.state, { type: 'night', seat: 0, target: NIGHT_CONFIRM_TARGET }, t).state; break; }
          }
        }
      }
      s = runBots(tick(s, t, rng), t, rng);
    }
    if (s.public.phase !== 'ended') { st.stall++; continue; }
    const win = s.public.winner === 'town';
    const thanks = cleared(s.secret.mystery!);
    st.helped += Number(town && thanks.length > 0);
    if (foundMaf) { st.found++; st.told += Number(toldMaf); st.foundWin += Number(win); }
    if (town) { st.town++; st.townWin += Number(win); } else { st.maf++; st.mafWin += Number(!win); st.order += Number(win && s.public.winReason.includes('지령')); }
    st.alive += Number(s.public.seats[0].alive);
    if (!s.public.seats[0].alive) { st.outs++; st.outDay += out || s.public.day; st.firstOut += Number((out || s.public.day) <= 1); }
    for (const e of s.public.replay ?? []) {
      if (e.kind === 'blackout') { st.darkKill++; if (e.seat === 0) st.dark++; }
      if (e.kind === 'death') { st.nightKill++; if (e.seat === 0) st.night++; }
      if (e.kind === 'exile' && e.seat === 0) { st.vote++; if (town && thanks.some((i) => ballots[i] === 0)) st.betrayed++; }
    }
    st.quick += Number(!sawVote2); st.early += Number(!aliveVote2);
    st.days += s.public.day; st.sec += (t - epoch) / 1000; st.goal += Number(missionDone(s));
    for (const e of s.public.replay ?? []) if (e.kind === 'exile') s.secret.roles[e.seat] === 'mafia' ? st.exMaf++ : st.exTown++;
  }
  const pc = (a: number, b: number) => `${Math.round((100 * a) / Math.max(1, b))}%`;
  console.log(level.padEnd(9), who.padEnd(7), `시민일 때 승 ${pc(st.townWin, st.town)}`, `마피아일 때 승 ${pc(st.mafWin, st.maf)}(지령 탓 패 ${pc(st.order, st.maf)})`, `끝까지 생존 ${pc(st.alive, games)}`, `투표 한 번에 끝 ${pc(st.quick, games)}`, `둘째 투표를 못 함 ${pc(st.early, games)}`, `내가 떠난 까닭 밤${pc(st.night, games)}·정전${pc(st.dark, games)}·투표${pc(st.vote, games)}`, `한 판 희생 밤${(st.nightKill / games).toFixed(1)}·정전${(st.darkKill / games).toFixed(1)}`, `내 표 적중 ${pc(st.voteHit, st.votes)}`, `추방 마${(st.exMaf / games).toFixed(2)}/시${(st.exTown / games).toFixed(2)}`, `목표 ${pc(st.goal, games)}`, `${(st.days / games).toFixed(1)}일 ${(st.sec / games / 60).toFixed(1)}분`, `도와준 사람이 나를 내보냄 ${st.betrayed}/${st.helped}판`, `경찰로 찾음 ${st.found} 알림 ${pc(st.told, st.found)} 승 ${pc(st.foundWin, st.found)}`, `거짓말=마피아 ${pc(st.liarMaf, games)}`, `멈춤 ${st.stall}`);
}
