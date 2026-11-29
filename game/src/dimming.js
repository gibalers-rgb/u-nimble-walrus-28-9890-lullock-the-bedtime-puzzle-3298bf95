// dimming.js — the night that deepens. Each settled star dims the scene
// one small step, and the dim level always eases toward its target instead
// of jumping, so the light falls the way dusk does: gradually, in one
// direction, never back up.
import { TUNING } from './tuning.js';

export class NightDimmer {
  constructor() {
    this.level = 0; // 0 = bright start, 1 = deepest night
    this.target = 0;
  }

  // One more star home: one more step down. Called on every settle.
  stepDown(settledCount, totalStars) {
    this.target = Math.min(1, (settledCount / totalStars) * 1.0);
  }

  update(dt) {
    const step = TUNING.dimEasePerSecond * dt;
    if (this.level < this.target) this.level = Math.min(this.target, this.level + step);
    else if (this.level > this.target) this.level = Math.max(this.target, this.level - step);
  }

  // How dark the dimming veil is right now (0..~0.55).
  veilAlpha() {
    return this.level * 0.55;
  }

  // Blend two palette colours by the dim level, for a smooth sky.
  static blend(a, b, t) {
    return a.map((v, i) => Math.round(v + (b[i] - v) * t));
  }
}
