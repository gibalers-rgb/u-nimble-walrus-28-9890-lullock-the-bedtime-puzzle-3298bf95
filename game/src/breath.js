// breath.js — the closing breathing cue. After the last star settles, the
// puzzle rests and one circle breathes with the player: in for four slow
// seconds, out for six, three breaths in all. Then the session closes with
// a single soft word. Nothing to win, nothing to press, just breathe.
import { TUNING } from './tuning.js';

export class BreathingCue {
  constructor() {
    this.phase = 'in'; // 'in' | 'out' | 'done'
    this.phaseSeconds = 0;
    this.breathNumber = 1;
    this.done = false;
  }

  get cycleSeconds() {
    return TUNING.breathInSeconds + TUNING.breathOutSeconds;
  }

  // 0..1: how full the breath circle is right now. Eases in and out so the
  // circle never jumps, it only swells and settles.
  fullness() {
    if (this.phase === 'in') {
      const t = Math.min(1, this.phaseSeconds / TUNING.breathInSeconds);
      return 0.35 + 0.65 * (t * t * (3 - 2 * t));
    }
    if (this.phase === 'out') {
      const t = Math.min(1, this.phaseSeconds / TUNING.breathOutSeconds);
      return 1 - 0.65 * (t * t * (3 - 2 * t));
    }
    return 0.35;
  }

  get line() {
    if (this.done) return 'goodnight.';
    return this.phase === 'in'
      ? `breathe in…  (${this.breathNumber} of ${TUNING.breathCount})`
      : `…and out…  (${this.breathNumber} of ${TUNING.breathCount})`;
  }

  update(dt) {
    if (this.done) return;
    this.phaseSeconds += dt;
    const limit = this.phase === 'in' ? TUNING.breathInSeconds : TUNING.breathOutSeconds;
    if (this.phaseSeconds < limit) return;
    this.phaseSeconds = 0;
    if (this.phase === 'in') {
      this.phase = 'out';
    } else {
      this.phase = 'in';
      this.breathNumber += 1;
      if (this.breathNumber > TUNING.breathCount) this.done = true;
    }
  }
}
