# Lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/gibalers-rgb/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/gibalers-rgb/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

**Lullock** — the bedtime puzzle that dims you to sleep. One slow rotating
puzzle for an adult who plays to switch off: turn a quiet ring around a
sleepy crescent moon, guide five dream stars — Wisp, Hush, Drift, Lumen,
Drowse — home to the cradle at the top, one at a time, and watch the night
deepen. There is no score, no timer, no fail state and no fast action.
Everything is original — our own moon, stars, names and sounds. No network
requests, no build step: plain static files that play offline in a desktop
browser.

## A session

1. **Begin** — click, or press any key. A soft pad hum starts, barely there.
2. **Turn** — drag the ring, or hold ← / →, at a gentle pace. Guide the
   glowing golden star to the cradle at the top and hold it there a breath.
   It settles home with a faint chime, and the moon fills a little.
3. **Dim** — each settled star dims the scene one smooth step and quiets
   the hum a little more. The light only ever falls, never jumps.
4. **Breathe** — when all five stars are home the moon is full, and one
   circle breathes with you: in for four slow seconds, out for six, three
   breaths in all.
5. **Goodnight** — a single soft word, then rest. Press **R** to begin
   another quiet night.

## Controls

- **Drag the ring** (mouse / touch) — turn the ring at the speed of your hand
- **← / →** — turn the ring slowly
- **M** — mute the hum
- **R** — begin again (on the goodnight screen)

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `game/` with any static server
and open `index.html`.

## Layout

| File | What it holds |
| --- | --- |
| `main.ts` | The entrypoint: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `serve.ts` | Tiny static server for local play (`node serve.ts`, port 8080) |
| `game/index.html` | The page that loads the game |
| `game/style.css` | The page frame: dark, quiet, still |
| `game/src/main.js` | Boot, the one slow loop, the title → puzzle → breath → goodnight phases |
| `game/src/puzzle.js` | The ring: five dream stars, gentle rotation, settling at the cradle |
| `game/src/dimming.js` | The night that deepens, one smooth step per settled star |
| `game/src/breath.js` | The closing breathing cue: 4s in, 6s out, three breaths |
| `game/src/render.js` | Everything seen: dusk sky, crescent moon, ring, breath circle |
| `game/src/audio.js` | Synthesised WebAudio hum and chime (no audio files) |
| `game/src/input.js` | Keyboard and pointer, both gentle |
| `game/src/tuning.js` | Pace, palette, the five stars and the night's lines |
| `game/src/shots.js` | Deterministic screenshot scenes (`?shot=start \| dim \| breath`) |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
