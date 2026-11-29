// render.js — everything the player sees, drawn on one canvas: a dusk sky
// with slow-twinkling stars, a crescent moon that fills as stars settle,
// the ring of dream stars, the cradle socket, and the breathing circle.
// One rule throughout: soft shapes, low contrast, nothing flashes.
import { NightDimmer } from './dimming.js';
import { PALETTE, TUNING } from './tuning.js';

function rgb(c) {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function drawFiveStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export class LullockRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    // A fixed field of faint background stars, placed once, twinkling slowly.
    this.skyStars = [];
    let seed = 1234567;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let i = 0; i < 70; i += 1) {
      this.skyStars.push({
        x: rnd() * TUNING.width,
        y: rnd() * TUNING.height,
        r: 0.6 + rnd() * 1.1,
        phase: rnd() * Math.PI * 2,
        speed: 0.2 + rnd() * 0.4,
      });
    }
  }

  draw(state, timeSeconds) {
    const { ctx } = this;
    const { dimmer, puzzle, breath, phase } = state;
    const dim = dimmer.level;
    const cx = TUNING.centerX;
    const cy = TUNING.centerY;

    // Sky: dusk indigo easing into deep night as the dim level rises.
    const top = NightDimmer.blend(PALETTE.skyTop, PALETTE.nightTop, dim);
    const bottom = NightDimmer.blend(PALETTE.skyBottom, PALETTE.nightBottom, dim);
    const sky = ctx.createLinearGradient(0, 0, 0, TUNING.height);
    sky.addColorStop(0, rgb(top));
    sky.addColorStop(1, rgb(bottom));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, TUNING.width, TUNING.height);

    // Background stars, twinkling slowly, dimmer as the night deepens.
    for (const s of this.skyStars) {
      const tw = 0.35 + 0.3 * Math.sin(timeSeconds * s.speed + s.phase);
      ctx.globalAlpha = Math.max(0.08, tw * (1 - dim * 0.5));
      ctx.fillStyle = '#d9d4f0';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    this.drawTitle(ctx, dim);
    if (phase === 'title') {
      this.drawTitleScreen(ctx, timeSeconds);
      return;
    }
    if (phase === 'breath' || phase === 'goodnight') {
      this.drawMoon(ctx, cx, cy, 1, dim, timeSeconds);
      this.drawBreath(ctx, breath, cx, cy, timeSeconds, phase === 'goodnight');
      this.drawFooter(ctx, 'the stars are home. rest now.', dim);
      if (phase === 'goodnight') this.drawGoodnight(ctx);
      return;
    }

    // Puzzle phase.
    const fullness = puzzle.settledCount / 5;
    this.drawMoon(ctx, cx, cy, fullness, dim, timeSeconds);
    this.drawRing(ctx, puzzle, cx, cy, dim, timeSeconds);
    this.drawProgress(ctx, puzzle, dim);
    this.drawFooter(ctx, this.puzzleLine(puzzle), dim);
  }

  drawTitle(ctx, dim) {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.globalAlpha = 0.95 - dim * 0.25;
    ctx.font = '300 30px Georgia, serif';
    ctx.fillText('Lullock', TUNING.centerX, 52);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('the bedtime puzzle that dims you to sleep', TUNING.centerX, 76);
    ctx.globalAlpha = 1;
  }

  drawTitleScreen(ctx, t) {
    const cx = TUNING.centerX;
    const cy = TUNING.centerY;
    // A sleepy crescent moon on the title screen.
    this.drawMoon(ctx, cx, cy - 20, 0.25, 0, t);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Turn the ring. Guide each star home to its cradle.', cx, cy + 130);
    ctx.fillStyle = PALETTE.hint;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Drag the ring, or use ← → — slowly. There is no hurry here.', cx, cy + 158);
    ctx.fillText('As the stars settle, the light will soften. Then we breathe.', cx, cy + 180);
    const pulse = 0.55 + 0.25 * Math.sin(t * 1.2);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.starGold;
    ctx.font = '16px Georgia, serif';
    ctx.fillText('click, or press any key, to begin', cx, cy + 222);
    ctx.globalAlpha = 1;
  }

  // The moon fills from crescent to full as stars settle home.
  drawMoon(ctx, cx, cy, fullness, dim, t) {
    const r = TUNING.moonRadius;
    ctx.save();
    ctx.shadowColor = PALETTE.moonGlow;
    ctx.shadowBlur = 34;
    ctx.fillStyle = PALETTE.moon;
    ctx.globalAlpha = 0.92 - dim * 0.12;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The shadow that makes the crescent: a circle clipped to the moon disc,
    // so it can never spill out as a stray dark blob in the sky. The offset
    // grows as stars settle, so the moon fills from a thin crescent to full.
    const shadowOffset = r * (0.15 + 1.9 * fullness);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.92 - dim * 0.12;
    ctx.fillStyle = '#2a2d55';
    ctx.beginPath();
    ctx.arc(cx + shadowOffset, cy - shadowOffset * 0.28, r * 0.98, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // A faint rim, so the moon's full disc stays visible even while most of
    // it rests in shadow.
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = PALETTE.moon;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Two sleepy closed eyes on the moon, and a small soft mouth.
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#4a4230';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const dx of [-30, 30]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 8, 11, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy + 22, 9, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.restore();
  }

  drawRing(ctx, puzzle, cx, cy, dim, t) {
    const R = TUNING.ringRadius;
    // The ring itself, a thin quiet circle.
    ctx.strokeStyle = PALETTE.ringLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // The cradle socket at the top: a dashed gold circle waiting for a star.
    const sx = cx;
    const sy = cy - R;
    ctx.save();
    ctx.setLineDash([6, 7]);
    ctx.strokeStyle = PALETTE.socketLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, TUNING.socketRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.starGold;
    ctx.font = '12px Georgia, serif';
    ctx.globalAlpha = 0.8;
    ctx.fillText('the cradle', sx, sy + TUNING.socketRadius + 17);
    ctx.globalAlpha = 1;

    // Settled stars rest inside the cradle, gathered softly together.
    puzzle.settled.forEach((isSettled, i) => {
      if (!isSettled) return;
      const a = -Math.PI / 2 + (i - 2) * 0.16;
      const x = cx + Math.cos(a) * (R - 2);
      const y = cy + Math.sin(a) * (R - 2);
      ctx.save();
      ctx.globalAlpha = 0.55;
      drawFiveStar(ctx, x, y, 9, PALETTE.starGold);
      ctx.restore();
    });

    // Stars still on the ring. The guiding star glows gold and breathes
    // gently; the others are quiet lavender.
    const guiding = puzzle.guidingIndex;
    for (let i = 0; i < 5; i += 1) {
      if (puzzle.settled[i]) continue;
      const p = puzzle.starPosition(i, cx, cy, R);
      const isGuiding = i === guiding;
      ctx.save();
      if (isGuiding) {
        const glow = 10 + 6 * Math.sin(t * 1.4);
        ctx.shadowColor = PALETTE.starGold;
        ctx.shadowBlur = glow;
        drawFiveStar(ctx, p.x, p.y, TUNING.starRadius, PALETTE.starGold);
        // A soft halo while the star rests near the cradle.
        const hold = Math.min(1, puzzle.holdSeconds / 0.9);
        if (hold > 0) {
          ctx.globalAlpha = hold * 0.7;
          ctx.strokeStyle = PALETTE.starGold;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, TUNING.starRadius + 10 + hold * 6, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        ctx.globalAlpha = 0.75 - dim * 0.2;
        drawFiveStar(ctx, p.x, p.y, 12, PALETTE.starSoft);
      }
      ctx.restore();
      // The guiding star's name, so the player knows who they are guiding.
      // It hides once the star is home at the cradle, where it would crowd
      // the cradle's own label; the footer already names it there.
      if (isGuiding && puzzle.guidingOffsetDeg() > 30) {
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.starGold;
        ctx.font = 'italic 14px Georgia, serif';
        ctx.fillText(puzzle.guidingStar.name, p.x, p.y + 34);
      }
    }

    // A faint hint arrow near the cradle when the guiding star is far away.
    if (guiding >= 0 && puzzle.guidingOffsetDeg() > 40) {
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.hint;
      ctx.font = '14px Georgia, serif';
      ctx.globalAlpha = 0.75;
      ctx.fillText('turn the ring until the golden star reaches the cradle', cx, cy + R + 34);
      ctx.globalAlpha = 1;
    }
  }

  drawProgress(ctx, puzzle, dim) {
    // Five small dots, top right: the night's progress, with no numbers.
    const x0 = TUNING.width - 130;
    const y = 46;
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '13px Georgia, serif';
    ctx.globalAlpha = 0.9 - dim * 0.2;
    ctx.fillText('stars home', x0 - 74, y + 4);
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(x0 + i * 20, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = puzzle.settled[i] ? PALETTE.starGold : 'rgba(201, 194, 232, 0.3)';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawBreath(ctx, breath, cx, cy, t, fading) {
    // The breathing circle: swells on the in-breath, settles on the out.
    const full = breath.fullness();
    const r = 46 + full * 92;
    ctx.save();
    ctx.globalAlpha = fading ? 0.5 : 0.9;
    ctx.fillStyle = PALETTE.breathFill;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.breathCircle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = '22px Georgia, serif';
    ctx.fillText(breath.line, cx, cy + 190);
    ctx.fillStyle = PALETTE.hint;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('in through the nose… out, slow, through the mouth', cx, cy + 216);
  }

  drawGoodnight(ctx) {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = '300 40px Georgia, serif';
    ctx.fillText('goodnight.', TUNING.centerX, 96);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('the moon is full, the stars are home. rest well.', TUNING.centerX, 124);
    ctx.fillStyle = PALETTE.hint;
    ctx.font = '14px Georgia, serif';
    ctx.fillText('press R to begin another quiet night', TUNING.centerX, TUNING.height - 24);
  }

  puzzleLine(puzzle) {
    if (puzzle.justSettled && puzzle.settleFlash > 0.55) {
      return `${puzzle.justSettled} is home. ${['the room grows a little quieter…', 'the light softens…', 'the day lets go…', 'the stars tuck themselves in…', 'the moon is full now. breathe…'][puzzle.settledCount - 1] || ''}`;
    }
    if (puzzle.guidingStar) return `guide ${puzzle.guidingStar.name} to the cradle — hold it there, gently`;
    return 'the stars are home. breathe…';
  }

  drawFooter(ctx, line, dim) {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.hint;
    ctx.globalAlpha = 0.95 - dim * 0.25;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(line, TUNING.centerX, TUNING.height - 24);
    ctx.globalAlpha = 1;
  }
}
