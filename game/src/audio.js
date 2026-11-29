// audio.js — Lullock's sound, all generated locally with WebAudio.
// A soft two-note pad hums underneath the session and slowly quiets as the
// night deepens; each settled star answers with one faint chime. No audio
// files, no network, and nothing starts until the player first touches the
// game (browser autoplay rules), so the room stays silent until invited in.
import { TUNING } from './tuning.js';

export class LullabyAudio {
  constructor() {
    this.context = null;
    this.padGain = null;
    this.muted = false;
    this.started = false;
  }

  // Call from a user gesture (click or key). Safe to call twice.
  ensureStarted() {
    if (this.started) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.context = new Ctx();
      const pad = this.context.createGain();
      pad.gain.value = 0;
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      pad.connect(filter);
      filter.connect(this.context.destination);
      this.padGain = pad;
      // Two detuned sines a fifth apart, beating very slowly: a warm hum.
      for (const [freq, detune] of [[174.61, -4], [261.63, 3]]) {
        const osc = this.context.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.detune.value = detune;
        osc.connect(pad);
        osc.start();
      }
      // A slow swell that breathes with the pad, never louder than a whisper.
      const lfo = this.context.createOscillator();
      lfo.frequency.value = 0.05;
      const lfoGain = this.context.createGain();
      lfoGain.gain.value = 0.008;
      lfo.connect(lfoGain);
      lfoGain.connect(pad.gain);
      lfo.start();
      this.started = true;
      this.setQuiet(0);
    } catch {
      this.context = null;
    }
  }

  // quiet: 0 (bright start) to 1 (deep night). The pad fades smoothly, in
  // small steps, so there is never a sudden drop in volume.
  setQuiet(quiet) {
    if (!this.context || !this.padGain) return;
    const target = this.muted ? 0 : 0.045 * (1 - quiet * 0.78);
    this.padGain.gain.setTargetAtTime(target, this.context.currentTime, 1.2);
  }

  // One faint chime when a star settles: a high sine that fades over 2s.
  chime() {
    if (!this.context || this.muted) return;
    try {
      const now = this.context.currentTime;
      const osc = this.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 523.25;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(gain);
      gain.connect(this.context.destination);
      osc.start(now);
      osc.stop(now + 2.4);
    } catch {
      // Silence is fine; the game never depends on sound.
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.padGain && this.context) {
      this.padGain.gain.setTargetAtTime(this.muted ? 0 : 0.045, this.context.currentTime, 0.4);
    }
    return this.muted;
  }
}
