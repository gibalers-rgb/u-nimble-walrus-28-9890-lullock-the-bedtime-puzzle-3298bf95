// tuning.js — the one place Lullock's pace, palette and sizes live.
// Everything here is slow on purpose: nothing in the game moves fast.
export const TUNING = {
  // Canvas is drawn at this size and scaled by CSS; keeps text crisp.
  width: 960,
  height: 600,
  centerX: 480,
  centerY: 305,
  moonRadius: 92,
  ringRadius: 196,
  starRadius: 15,
  socketRadius: 24,
  // Rotation: degrees per second. Held keys turn at keySpeed; dragging is
  // eased and clamped to maxSpeed so the ring can never spin.
  keySpeed: 14,
  maxSpeed: 26,
  // How close (degrees) the guiding star must sit to the cradle socket
  // before it can settle, and how long it must be held there, gently.
  settleToleranceDeg: 7,
  settleHoldSeconds: 0.9,
  // Dimming: each settled star deepens the night by one step.
  dimPerStar: 0.11,
  dimEasePerSecond: 0.25,
  // Breathing cue: slow breaths, in for 4s, out for 6s, three breaths.
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathCount: 3,
};

// A calm low-contrast dusk palette. It stays readable as the night deepens
// because the text colour is always far lighter than the dimmed sky.
export const PALETTE = {
  skyTop: [58, 62, 110],
  skyBottom: [24, 28, 58],
  nightTop: [26, 28, 58],
  nightBottom: [10, 12, 30],
  moon: '#f4e9c8',
  moonGlow: 'rgba(244, 233, 200, 0.20)',
  starGold: '#f2d98c',
  starSoft: '#c9c2e8',
  ringLine: 'rgba(201, 194, 232, 0.34)',
  socketLine: 'rgba(242, 217, 140, 0.75)',
  text: '#e8e4f5',
  textDim: '#b9b4d4',
  hint: '#a9a3c9',
  breathCircle: 'rgba(201, 194, 232, 0.55)',
  breathFill: 'rgba(201, 194, 232, 0.10)',
};

// The five dream stars, in the order they are guided home. Each name is a
// small bedtime word; the puzzle is guiding each one to the cradle in turn.
export const DREAM_STARS = [
  { name: 'Wisp', angleDeg: 0 },
  { name: 'Hush', angleDeg: 72 },
  { name: 'Drift', angleDeg: 144 },
  { name: 'Lumen', angleDeg: 216 },
  { name: 'Drowse', angleDeg: 288 },
];

// Soft one-line notes shown as the night deepens, one per settled star.
export const NIGHT_LINES = [
  'the room grows a little quieter…',
  'the light softens…',
  'the day lets go…',
  'the stars tuck themselves in…',
  'the moon is full now. breathe…',
];
