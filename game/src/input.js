// input.js — keyboard and pointer, both gentle. Dragging the ring turns it
// at the speed of the player's hand; arrow keys turn it at a slow fixed
// pace. No flicks, no double-click tricks: the ring caps its own speed.
import { angleDiff } from './puzzle.js';

export class LullockInput {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks; // { onFirstGesture, onRestart, onToggleMute }
    this.dragging = false;
    this.lastPointerAngle = 0;
    this.lastMoveAt = 0;
    this.keyDirection = 0;
    this.keysHeld = new Set();
    this.attach();
  }

  // Pointer angle around the puzzle centre, in canvas coordinates.
  pointerAngle(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 960 - 480;
    const y = ((event.clientY - rect.top) / rect.height) * 600 - 305;
    return Math.atan2(y, x);
  }

  attach() {
    this.canvas.addEventListener('pointerdown', (event) => {
      this.callbacks.onFirstGesture();
      this.dragging = true;
      this.lastPointerAngle = this.pointerAngle(event);
      this.lastMoveAt = performance.now();
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (!this.dragging) return;
      const now = performance.now();
      const a = this.pointerAngle(event);
      const dt = Math.max(0.016, (now - this.lastMoveAt) / 1000);
      const delta = angleDiff(a, this.lastPointerAngle);
      this.callbacks.onDrag(delta, dt);
      this.lastPointerAngle = a;
      this.lastMoveAt = now;
    });
    const endDrag = () => {
      if (!this.dragging) return;
      this.dragging = false;
      this.callbacks.onDragEnd();
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.callbacks.onFirstGesture();
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        this.keysHeld.add(event.key);
        this.recomputeKeyDirection();
        event.preventDefault();
      } else if (event.key === 'm' || event.key === 'M') {
        this.callbacks.onToggleMute();
      } else if (event.key === 'r' || event.key === 'R') {
        this.callbacks.onRestart();
      }
    });
    window.addEventListener('keyup', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        this.keysHeld.delete(event.key);
        this.recomputeKeyDirection();
      }
    });
  }

  recomputeKeyDirection() {
    let dir = 0;
    if (this.keysHeld.has('ArrowLeft')) dir -= 1;
    if (this.keysHeld.has('ArrowRight')) dir += 1;
    this.keyDirection = dir;
    this.callbacks.onKeyDirection(dir);
  }
}
