// main.js — Lullock's boot and one slow loop. Phases: title → puzzle →
// breath → goodnight. The loop runs at the browser's pace, eases the dim
// and the ring every frame, and never hurries anything.
import { LullabyAudio } from './audio.js';
import { BreathingCue } from './breath.js';
import { NightDimmer } from './dimming.js';
import { LullockInput } from './input.js';
import { RingPuzzle } from './puzzle.js';
import { LullockRenderer } from './render.js';
import { applyShotToGame } from './shots.js';
import { TUNING } from './tuning.js';

class LullockGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new LullockRenderer(canvas);
    this.audio = new LullabyAudio();
    this.puzzle = new RingPuzzle();
    this.dimmer = new NightDimmer();
    this.breath = new BreathingCue();
    this.phase = 'title'; // title | puzzle | breath | goodnight
    this.startedAt = performance.now();
    this.lastFrameAt = this.startedAt;
    this.settledSeen = 0;
    this.muted = false;
    this.input = new LullockInput(canvas, {
      onFirstGesture: () => this.begin(),
      onDrag: (delta, dt) => {
        if (this.phase === 'puzzle') this.puzzle.dragBy(delta, dt);
      },
      onDragEnd: () => this.puzzle.stopTurning(),
      onKeyDirection: (dir) => {
        if (this.phase === 'puzzle') this.puzzle.setKeyDirection(dir);
      },
      onToggleMute: () => {
        this.muted = this.audio.toggleMute();
      },
      onRestart: () => {
        if (this.phase === 'goodnight') this.restart();
      },
    });
    // Deterministic scenes for screenshots: ?shot=start | dim | breath.
    // A shot scene is frozen: the state is set once and never advances, so
    // the photograph always shows the moment it names.
    const shot = new URLSearchParams(window.location.search).get('shot');
    this.shotFrozen = Boolean(shot);
    if (shot) {
      this.phase = 'puzzle';
      applyShotToGame(this, shot);
      this.settledSeen = this.puzzle.settledCount;
    }
  }

  begin() {
    this.audio.ensureStarted();
    if (this.phase === 'title') this.phase = 'puzzle';
  }

  restart() {
    this.puzzle = new RingPuzzle();
    this.dimmer = new NightDimmer();
    this.breath = new BreathingCue();
    this.phase = 'puzzle';
    this.settledSeen = 0;
  }

  update(dt) {
    this.dimmer.update(dt);
    if (this.phase === 'puzzle') {
      this.puzzle.update(dt);
      if (this.puzzle.settledCount > this.settledSeen) {
        this.settledSeen = this.puzzle.settledCount;
        this.dimmer.stepDown(this.puzzle.settledCount, 5);
        this.audio.setQuiet(this.dimmer.target);
        this.audio.chime();
      }
      if (this.puzzle.finished) {
        this.phase = 'breath';
        this.audio.setQuiet(1);
      }
    } else if (this.phase === 'breath') {
      this.breath.update(dt);
      if (this.breath.done) this.phase = 'goodnight';
    }
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.lastFrameAt) / 1000);
    this.lastFrameAt = now;
    if (!this.shotFrozen) this.update(dt);
    this.renderer.draw(
      { dimmer: this.dimmer, puzzle: this.puzzle, breath: this.breath, phase: this.phase },
      (now - this.startedAt) / 1000,
    );
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    requestAnimationFrame((t) => this.frame(t));
  }
}

// Expose the live game for play-testing and debugging from the console.
window.lullock = new LullockGame(document.getElementById('game'));
window.lullock.start();
