import { ART, art } from '../assets';
import { ABSTAIN_TARGET, effectiveIcon, ICON_COUNT } from '../game/engine';
import { ghostKeep, ghostTurned, outNeed, type Trial } from '../game/trial';

import type { PrivateState, PublicState } from '../game/types';
import type { SayOption } from '../game/chat';
import { seatIcon } from './icons';
import { esc } from './text';
import './trial.css';

const HALL = art('trial-hall.webp');

export interface TrialMine {
  self: PrivateState;
  /** 내가 지금까지 정한 것(보내는 중인 것 포함). */
  vote: number | null;
  options: SayOption[];
  waitMs: number;
}

/** 불빛 아래 선 사람의 지금 말. 말하는 동안에는 입이 움직이고, 말이 끝나면 굳은 얼굴이 된다. */
function speaker(pub: PublicState, trial: Trial, now: number): { line: string; talking: boolean } {
  const last = [...(pub.botTalk ?? [])].reverse().find((row) => row.seat === trial.seat && row.key === `reveal:${pub.day}`);
  if (!last) return { line: '', talking: false };
  return { line: last.text, talking: trial.step === 'plea' && now - last.at < Math.min(4200, 1400 + last.text.length * 55) };
}

/** 화면을 다시 그려야 하는 때를 알아채는 데 쓴다. */
export const pleaTalking = (pub: PublicState, now: number): boolean => !!pub.trial && speaker(pub, pub.trial, now).talking;

function face(pub: PublicState, trial: Trial, talking: boolean): string {
  const seat = pub.seats[trial.seat];
  const id = Math.min(ICON_COUNT, Math.max(1, effectiveIcon(seat, trial.seat))) - 1;
  const calm = ART.icons[id] ?? ART.icons[0];
  const still = talking ? calm : ART.iconsWorry[id] ?? calm;
  return `<figure class="tr-face"><span class="face ${talking ? 'is-talking' : 'is-worried'}"><img src="${still}" alt="">${talking ? `<img class="face-talk" src="${ART.iconsTalk[id] ?? calm}" alt="">` : ''}</span><figcaption>${esc(seat?.name ?? '')}</figcaption></figure>`;
}

/** 산 사람의 표를 다 열고, 이제 유령의 표가 나올 차례가 된 순간. */
export const ghostTurn = (before: Trial | null | undefined, now: Trial | null | undefined): boolean => {
  const waiting = (t: Trial | null | undefined) => !!t && t.step === 'count' && (t.ghosts ?? 0) > 0 && t.out + t.stay === t.jury - (t.ghosts ?? 0);
  return waiting(now) && !waiting(before);
};

function pile(kind: 'stay' | 'out', n: number, need: number, pale: number): string {
  const name = kind === 'out' ? '내보낸다' : '살려 둔다';
  return `<section class="tr-pile is-${kind} ${n >= need ? 'is-done' : n === need - 1 ? 'is-edge' : ''}" aria-label="${name} ${n}표">
    <b>${name}</b><span>${Array.from({ length: n }, (_, i) => `<img class="${i >= n - pale ? 'is-pale' : ''}" src="${ART.ballot}" alt="" style="--n:${i}">`).join('')}</span><em>${n}<i>/${need}</i></em></section>`;
}

/** 무대: 불빛, 얼굴, 말풍선, 개표. 폰과 TV가 같은 그림을 쓴다. */
function stage(pub: PublicState, trial: Trial, now: number): string {
  const { line, talking } = speaker(pub, trial, now);
  const need = outNeed(trial.jury);
  const safe = trial.jury - need + 1;
  const counting = trial.step === 'count' || trial.step === 'verdict';
  const title = { plea: '최후의 변론', judge: '살릴까요, 내보낼까요?', count: (trial.ghosts ?? 0) > 0 && trial.out + trial.stay >= trial.jury - (trial.ghosts ?? 0) ? '유령의 표가 나타납니다' : '마음을 엽니다', verdict: trial.result === 'out' ? '내보내기로 했어요' : '살려 두기로 했어요' }[trial.step];
  const clock = trial.endsAt != null ? `<em class="tr-clock"><i data-clock-trial>${Math.max(0, Math.ceil((trial.endsAt - now) / 1000))}</i>초</em>` : '';
  const jury = pub.seats
    .map((seat, i) => (seat.joined && seat.alive && i !== trial.seat ? `<img src="${seatIcon(seat, i)}" alt="">` : ''))
    .join('') + pub.seats.map((seat, i) => (seat.joined && !seat.alive ? `<img class="is-gone" src="${seatIcon(seat, i)}" alt="">` : '')).join('');
  return `<div class="tr-stage">
    <p class="tr-title"><b>${title}</b>${clock}</p>
    ${face(pub, trial, talking)}
    ${counting ? `<div class="tr-count">${pile('stay', trial.stay, safe, trial.gStay ?? 0)}${pile('out', trial.out, need, trial.gOut ?? 0)}</div>` : line ? `<q class="tr-say">${esc(line)}</q>` : `<q class="tr-say is-empty">…</q>`}
    ${trial.step === 'verdict' ? `<p class="tr-stamp">${trial.result === 'out' ? '추방' : '생존'}</p>` : ''}
    <div class="tr-jury" aria-hidden="true">${jury}</div>
  </div>`;
}

/** 폰 아래쪽: 지금 내가 할 일 하나. */
function foot(pub: PublicState, trial: Trial, mine: TrialMine): string {
  const name = esc(pub.seats[trial.seat]?.name ?? '');
  const me = mine.self.seat === trial.seat;
  const ghost = !mine.self.alive || mine.self.spectate;
  const say = (big: string, small: string) => `<p class="tr-do"><b>${big}</b><small>${small}</small></p>`;
  if (trial.step === 'plea') {
    if (me && !ghost) {
      const wait = mine.waitMs > 0 ? 'disabled' : '';
      return `${say('모두가 나를 보고 있어요', '왜 내가 아닌지 말하세요. 직접 말해도, 골라서 말해도 돼요.')}
        <div class="tr-lines">${mine.options.map((opt, i) => `<button type="button" data-act="say" data-say="${i}" ${wait}><em>${esc(opt.label)}</em><span>${esc(opt.text)}</span></button>`).join('')}</div>
        <div class="tr-row"><button type="button" data-act="claim-open" ${wait}>직업 밝히기</button><button type="button" data-act="plea-done">할 말 다 했어요</button></div>`;
    }
    return ghost ? say('유령도 숨을 죽여요', mine.self.ghost?.vote === 'ready' ? '잘 들어 두세요. 곧 마지막 한 표를 쓸 수 있어요' : '말하거나 손짓하지 않기') : say('쉿, 이제 한 사람만 말해요', `${name} 님의 말과 표정을 잘 봐요. 거짓말일까요?`);
  }
  if (trial.step === 'judge') {
    const last = mine.self.ghost;
    if (ghost && last?.vote === 'ready') {
      const { cast } = last;
      const stay = cast === ABSTAIN_TARGET, out = cast === trial.seat;
      return `<p class="tr-gift"><b>유령의 마지막 한 표</b><small>이 판에 딱 한 번! 지금 쓸까요, 아껴 둘까요?</small></p>
        <div class="tr-judge is-pale">
        <button type="button" class="is-stay ${stay ? 'is-on' : ''}" data-act="judge" data-v="${ABSTAIN_TARGET}" aria-pressed="${stay}"><b>살려 둔다</b><small>${stay ? '✓ 여기에 쓸게요' : '한 표 쓰기'}</small></button>
        <button type="button" class="is-out ${out ? 'is-on' : ''}" data-act="judge" data-v="${trial.seat}" aria-pressed="${out}"><b>내보낸다</b><small>${out ? '✓ 여기에 쓸게요' : '한 표 쓰기'}</small></button>
      </div>
      <button type="button" class="tr-keep ${cast == null ? 'is-on' : ''}" data-act="judge" data-v="${ghostKeep(mine.self.seat, trial.seat)}" aria-pressed="${cast == null}">${cast == null ? '아껴 두는 중' : '도로 아껴 두기'}</button>`;
    }
    if (ghost) return say('산 사람들이 정하고 있어요', `${last?.vote === 'used' ? '내 마지막 한 표는 이미 썼어요 · ' : ''}${pub.voteCast ?? 0}/${trial.jury}명이 정했어요`);
    if (me) return say('숨을 참고 기다려요', `${pub.voteCast ?? 0}/${trial.jury}명이 정했어요`);
    const stay = mine.vote === ABSTAIN_TARGET, out = mine.vote === trial.seat;
    return `<div class="tr-judge">
        <button type="button" class="is-stay ${stay ? 'is-on' : ''}" data-act="judge" data-v="${ABSTAIN_TARGET}" aria-pressed="${stay}"><b>살려 둔다</b><small>${stay ? '✓ 정했어요' : '믿어 볼래요'}</small></button>
        <button type="button" class="is-out ${out ? 'is-on' : ''}" data-act="judge" data-v="${trial.seat}" aria-pressed="${out}"><b>내보낸다</b><small>${out ? '✓ 정했어요' : '마피아 같아요'}</small></button>
      </div>
      <p class="tr-note">누가 어느 쪽인지는 끝까지 비밀이에요 · ${pub.voteCast ?? 0}/${trial.jury}명 정함</p>`;
  }
  if (trial.step === 'count') return say(me && !ghost ? '내 운명이 열리고 있어요' : '한 표씩 열려요', trial.ghosts ? `산 사람 ${trial.jury - trial.ghosts}표 + 유령 ${trial.ghosts}표 · ${outNeed(trial.jury)}표가 모이면 떠나요` : `내보내려면 ${outNeed(trial.jury)}표가 필요해요`);
  if (pub.defense) return say('잠깐, 변호사가 일어섰어요', '마지막으로 살릴지 고민하고 있어요');
  const turned = ghostTurned(trial) ? '유령의 표가 결과를 뒤집었어요!' : '';
  return trial.result === 'out' ? say(`${name} 님은…`, turned || '곧 정체가 드러나요') : say(me && !ghost ? '살아남았어요!' : `${name} 님은 살아남았어요`, turned || '정체는 아직 아무도 몰라요');
}

export function trialHtml(pub: PublicState, now: number, mine: TrialMine | null): string {
  const trial = pub.trial;
  if (!trial || (pub.phase !== 'reveal' && pub.phase !== 'vote')) return '';
  const me = mine?.self.seat === trial.seat;
  return `<div id="trial" class="tr-veil is-${trial.step} ${trial.result ? `is-${trial.result}` : ''} ${me ? 'is-me' : ''} ${mine ? '' : 'is-tv'}" style="--hall:url('${HALL}')" role="dialog" aria-label="최후의 변론">
    ${stage(pub, trial, now)}
    ${mine ? `<div class="tr-foot">${foot(pub, trial, mine)}</div>` : ''}
  </div>`;
}

/** 재판에서 심장이 뛰는 빠르기. 판결 순간에는 멎는다. */
export function trialBpm(trial: Trial, now: number): number {
  if (trial.step === 'verdict') return 0;
  if (trial.step === 'count') return 124;
  const left = Math.max(0, (trial.endsAt ?? now) - now) / Math.max(1, trial.ms);
  return trial.step === 'plea' ? 64 + Math.round((1 - left) * 5) * 4 : 92 + Math.round((1 - left) * 4) * 4;
}
