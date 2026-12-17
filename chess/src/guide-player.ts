import { spokenSteps, type Cue } from './chess-guide';
import { readOut, silence, speechRate, voiceOn } from './voice';

// Each square has its own speech start. Never estimate the timing of a
// word inside a spoken sentence. Timers cover muted/unavailable speech.
export class GuidePlayer {
  private frames: Cue[] = [];
  private index = -1;
  private serial = 0;
  private timer = 0;
  private force = false;
  private refresh = () => {};
  get cue() {
    return this.frames[this.index];
  }
  get step() {
    return this.cue ? `${this.index + 1}/${this.frames.length}` : '';
  }
  cancel() {
    this.serial++;
    window.clearTimeout(this.timer);
    if (this.cue) silence();
    this.index = -1;
  }
  play(frames: Cue[], refresh: () => void, force = false) {
    this.cancel();
    this.frames = spokenSteps(frames);
    this.refresh = refresh;
    this.force = force;
    this.show(0);
  }
  mute() {
    this.force = false;
    this.repeatStep();
  }
  repeatStep() {
    if (this.cue) this.show(this.index);
  }
  private show(index: number) {
    this.cancel();
    const id = this.serial;
    this.index = index;
    const cue = this.cue;
    if (!cue) {
      this.refresh();
      return;
    }
    let drawn = false;
    const paint = () => {
      if (id !== this.serial || drawn) return;
      drawn = true;
      this.refresh();
    };
    const next = () => {
      if (id !== this.serial) return;
      if (document.hidden) {
        this.cancel();
        this.refresh();
        return;
      }
      this.show(index + 1);
    };
    const defer = (ms: number) => {
      if (id !== this.serial) return;
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(next, ms);
    };
    const dwell = Math.round(
      ((cue.active !== undefined ? 780 : cue.caption ? 580 : 1250) * 0.88) / speechRate(),
    );
    if (!this.force && !voiceOn()) {
      paint();
      defer(dwell);
      return;
    }
    // A stalled platform must not hold up the game indefinitely.
    // Native engines may omit start or end events. Keep a square lit while
    // the device is actually speaking, even with a slow voice or on a slow GPU.
    const now = Date.now();
    const watchdog = () => {
      if (id !== this.serial) return;
      paint();
      if ((window.speechSynthesis?.speaking || window.speechSynthesis?.pending) && Date.now() - now < 45000)
        this.timer = window.setTimeout(watchdog, 500);
      else defer(dwell);
    };
    this.timer = window.setTimeout(watchdog, 1800);
    readOut(
      cue.say,
      this.force,
      (played) => {
        const missingStart = !drawn;
        paint();
        defer(played && !missingStart ? 105 : dwell);
      },
      paint,
    );
  }
}
