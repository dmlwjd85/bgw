import { advice, type Tip } from './coach';
import { moveLabel, result } from './table';
import { Reader } from './reader';
import { type Game } from './game';
import {
  voiceNote,
  readPref,
  preference,
  readOut,
  silence,
  toggleVoice,
  voiceOn,
  speedControl,
} from './voice';
import type { Color } from './engine';
import { commentary, activeLabel, type Cue } from './chess-guide';
import { GuidePlayer } from './guide-player';

export class Tutor {
  private reader = new Reader();
  private stamp = 0;
  private tip?: Tip;
  private name = '';
  private reviewing = false;
  private skip = false;
  private frames: Cue[] = [];
  private player = new GuidePlayer();
  private notify = () => {};
  on = readPref('bgw-chess-tutor-1');
  get cue() {
    return this.player.cue;
  }
  get holding() {
    return !!this.cue || (this.reviewing && !this.skip);
  }
  reset() {
    this.stamp++;
    this.tip = undefined;
    this.name = '';
    this.reviewing = false;
    this.frames = [];
    this.dismiss();
    this.reader.stop();
  }
  dismiss() {
    this.skip = true;
    this.player.cancel();
    silence();
  }
  toggle() {
    this.reset();
    this.on = !this.on;
    preference('bgw-chess-tutor-1', this.on);
  }
  replay() {
    if (this.frames.length) this.player.play(this.frames, this.notify, true);
  }
  changeSpeed() {
    this.player.repeatStep();
  }
  toggleSound() {
    const on = toggleVoice();
    if (!on) {
      if (this.cue) this.player.mute();
      return;
    }
    if (this.cue) this.player.repeatStep();
    else if (this.frames.length) this.player.play(this.frames, this.notify);
    else readOut('말을 옮기면 화살표를 보면서 함께 살펴봐요.');
  }
  html() {
    if (!this.on) return '<button class="btn tutor-enable" data-act="tutor">훈수 듣기</button>';
    const cue = this.cue;
    return `<section class="tutor" aria-live="polite">
    <div><strong>훈수 듣기</strong><button data-act="tutor">끄기</button></div>
    ${cue ? `<div class="explaining mark-${cue.kind}"><strong>${activeLabel(cue)}</strong><span>${this.player.step}</span></div>` : ''}
    <small>${this.name || '내 수를 두면 시작해요'}</small>
    ${this.tip ? `<b class="${this.tip.tone}">${this.tip.title}</b><p>${cue ? (cue.caption ?? cue.say) : this.tip.text}</p>` : this.reviewing ? '<p>방금 둔 수를 살펴보고 있어요…</p>' : '<p>말을 두면 화살표로 함께 살펴봐요.</p>'}
    ${this.holding ? '<button class="finish-guide" data-act="tutor-skip">해설 넘기기</button>' : ''}
    <div class="listen"><button data-act="tutor-voice">음성 ${voiceOn() ? '켜짐' : '꺼짐'}</button>
    ${this.tip ? '<button data-act="tutor-read">다시 듣기</button>' : ''}</div>
    ${speedControl()}${voiceNote()}</section>`;
  }
  review(g: Game, player: Color, notify: () => void, auto = true) {
    if (!this.on) return;
    const i = g.moves.length - (g.turn === player ? 2 : 1);
    const m = g.moves[i],
      p = g.positions[i],
      n = g.positions[i + 1];
    if (!m || !p || !n || p.turn !== player) return;
    this.dismiss();
    this.skip = !auto;
    this.frames = [];
    this.notify = notify;
    const stamp = ++this.stamp;
    this.reviewing = true;
    this.name = moveLabel(p, m);
    this.tip = undefined;
    const final = result(n, g.positions.slice(0, i + 2), g.moves.slice(0, i + 1));
    void Promise.all([this.reader.read(p), final ? null : this.reader.read(n)]).then(([before, after]) => {
      if (stamp !== this.stamp || g.moves[i] !== m) return;
      this.tip = advice(p, m, before, after);
      if (final && !final.includes('승리')) this.tip = { title: '무승부', text: final };
      this.frames = commentary(p, m, n, this.tip);
      if (this.tip.alternative)
        this.tip.text += ' 그때는 ' + moveLabel(p, this.tip.alternative) + '도 좋았어요.';
      this.reviewing = false;
      if (this.skip || document.hidden) notify();
      else this.player.play(this.frames, notify);
    });
  }
}
