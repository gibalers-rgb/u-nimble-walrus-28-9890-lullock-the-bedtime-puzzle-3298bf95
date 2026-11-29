// puzzle.js — the one slow rotating puzzle: a ring of five dream stars
// around a crescent moon. The player turns the ring, gently, until the
// glowing guiding star rests in the cradle socket at the top of the ring,
// holds it there a breath, and it settles home. One star at a time, no
// hurry, no wrong move: the ring only ever turns, it never fails.
import { DREAM_STARS, TUNING } from './tuning.js';

const TWO_PI = Math.PI * 2;
const SOCKET_ANGLE = -Math.PI / 2; // the cradle sits at the top of the ring

export function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TWO_PI;
  while (d < -Math.PI) d += TWO_PI;
  return d;
}

export class RingPuzzle {
  constructor() {
    this.angle = 0; // current rotation of the ring, radians
    this.velocity = 0; // radians per second, eased toward the target
    this.targetVelocity = 0;
    this.settled = DREAM_STARS.map(() => false);
    this.settledCount = 0;
    this.holdSeconds = 0; // how long the guiding star has rested in the socket
    this.justSettled = null; // name of the star that settled most recently
    this.settleFlash = 0; // 0..1 glow that fades after a settle
  }

  get guidingIndex() {
    return this.settled.findIndex((s) => !s);
  }

  get guidingStar() {
    const i = this.guidingIndex;
    return i < 0 ? null : DREAM_STARS[i];
  }

  get finished() {
    return this.settledCount >= DREAM_STARS.length;
  }

  // Angle (radians) of star i on the ring right now.
  starAngle(i) {
    return this.angle + (DREAM_STARS[i].angleDeg * Math.PI) / 180;
  }

  // Position of star i on the ring, in canvas coordinates.
  starPosition(i, cx, cy, radius) {
    const a = this.starAngle(i);
    return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius };
  }

  // Degrees between the guiding star and the cradle socket.
  guidingOffsetDeg() {
    const star = this.guidingStar;
    if (!star) return 0;
    const i = this.guidingIndex;
    return Math.abs(angleDiff(this.starAngle(i), SOCKET_ANGLE)) * (180 / Math.PI);
  }

  // Dragging: the player pulls the ring by a small angle each pointer move;
  // the ring follows at that same gentle pace, capped so it can never spin.
  dragBy(deltaAngle, dt) {
    const want = deltaAngle / Math.max(dt, 0.001);
    const cap = (TUNING.maxSpeed * Math.PI) / 180;
    this.targetVelocity = Math.max(-cap, Math.min(cap, want));
  }

  // Keys: hold an arrow to turn the ring at a slow, fixed pace.
  setKeyDirection(dir) {
    this.targetVelocity = (dir * TUNING.keySpeed * Math.PI) / 180;
  }

  stopTurning() {
    this.targetVelocity = 0;
  }

  update(dt) {
    // Ease the velocity toward its target: starts and stops are soft.
    const ease = Math.min(1, dt * 5);
    this.velocity += (this.targetVelocity - this.velocity) * ease;
    this.angle += this.velocity * dt;
    if (this.settleFlash > 0) this.settleFlash = Math.max(0, this.settleFlash - dt * 0.5);

    if (this.finished) return;
    // The cradle is magnetic: when the guiding star drifts close, the ring
    // eases it into exact alignment by itself and holds it there. The
    // player only has to bring it near — the game does the fiddly part,
    // because bedtime is not the time for precision.
    const nearOffset = this.guidingOffsetDeg();
    if (nearOffset <= 14) {
      const i = this.guidingIndex;
      const diff = angleDiff(SOCKET_ANGLE, this.starAngle(i));
      this.angle += diff * Math.min(1, dt * 1.6);
      this.velocity *= Math.max(0, 1 - dt * 6);
      this.targetVelocity = 0;
    }
    // Settling: the guiding star must rest inside the socket, nearly still,
    // for a short hold. Holding still is the whole skill — and it is easy.
    const slowEnough = Math.abs(this.velocity) < (6 * Math.PI) / 180;
    if (this.guidingOffsetDeg() <= TUNING.settleToleranceDeg && slowEnough) {
      this.holdSeconds += dt;
      if (this.holdSeconds >= TUNING.settleHoldSeconds) this.settleGuidingStar();
    } else {
      this.holdSeconds = Math.max(0, this.holdSeconds - dt * 2);
    }
  }

  settleGuidingStar() {
    const i = this.guidingIndex;
    if (i < 0) return;
    this.settled[i] = true;
    this.settledCount += 1;
    this.justSettled = DREAM_STARS[i].name;
    this.settleFlash = 1;
    this.holdSeconds = 0;
  }

  // For screenshot scenes: place the puzzle in a chosen state at once.
  applyShot(shot) {
    if (shot === 'dim') {
      // Four stars home, the fifth almost at the cradle: deep night.
      for (let i = 0; i < 4; i += 1) this.settled[i] = true;
      this.settledCount = 4;
      this.angle = SOCKET_ANGLE - (DREAM_STARS[4].angleDeg * Math.PI) / 180 + (3 * Math.PI) / 180;
    }
  }
}
