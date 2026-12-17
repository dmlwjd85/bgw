import { advice, type Tip } from './coach';
import { moveLabel, result } from './table';
import { Reader } from './reader';
import { type Game } from './game';
import { voiceNote, readPref, preference, readOut, silence, toggleVoice, voiceOn } from './voice';
import type { Color } from './engine';
export class Tutor {
  private reader = new Reader();
  private stamp = 0;
  private tip?: Tip;
  private name = '';
  private reviewing = false;
  on = readPref('bgw-chess-tutor-1');
  reset() {
    this.stamp++;
    this.tip = undefined;
    this.name = '';
    this.reviewing = false;
    this.reader.stop();
    silence();
  }
  toggle() {
    this.reset();
    this.on = !this.on;
    preference('bgw-chess-tutor-1', this.on);
  }
  get sentence() {
    return this.tip
      ? this.name + '. ' + this.tip.title + '. ' + this.tip.text
      : '말을 옮긴 뒤 잘한 점과 아쉬운 점을 알려 줄게요.';
  }
  toggleSound() {
    if (toggleVoice()) readOut(this.sentence);
  }
  html() {
    if (!this.on) return '<button class="btn tutor-enable" data-act="tutor">훈수 듣기</button>';
    return `<section class="tutor" aria-live="polite">
    <div><strong>훈수 듣기</strong><button data-act="tutor">끄기</button></div>
    <small>${this.name || '내 수를 두면 시작해요'}</small>
    ${this.tip ? `<b class="${this.tip.tone}">${this.tip.title}</b><p>${this.tip.text}</p>` : this.reviewing ? '<p>방금 둔 수를 살펴보고 있어요…</p>' : '<p>잘한 점과 놓친 기회를 알려 줄게요.</p>'}
    <button data-act="tutor-voice">음성 ${voiceOn() ? '켜짐' : '꺼짐'}</button>
    ${this.tip ? '<button data-act="tutor-read">다시 듣기</button>' : ''}
    ${voiceNote()}</section>`;
  }
  review(g: Game, player: Color, notify: () => void) {
    if (!this.on) return;
    const i = g.moves.length - (g.turn === player ? 2 : 1);
    const m = g.moves[i],
      p = g.positions[i],
      n = g.positions[i + 1];
    if (!m || !p || !n || p.turn !== player) return;
    const stamp = ++this.stamp;
    silence();
    this.reviewing = true;
    this.name = moveLabel(p, m);
    this.tip = undefined;
    const final = result(n, g.positions.slice(0, i + 2), g.moves.slice(0, i + 1));
    void Promise.all([this.reader.read(p), final ? null : this.reader.read(n)]).then(([before, after]) => {
      if (stamp !== this.stamp || g.moves[i] !== m) return;
      this.tip = advice(p, m, before, after);
      if (final && !final.includes('승리')) this.tip = { title: '무승부', text: final };
      if (this.tip.alternative) this.tip.text += ' 그때는 ' + moveLabel(p, this.tip.alternative) + '도 좋았어요.';
      this.reviewing = false;
      notify();
      readOut(this.sentence);
    });
  }
}
