// Floating combat text: damage numbers that carry their formula, heals
// in green, misses that say why. Feedback is a first-class citizen here —
// a shot that misses must explain itself on the board, not just in a log.

import { PALETTE, text } from '../render/ashPalette.js';

export function makeFloaters() {
  return { list: [] };
}

export function spawnFloater(floaters, x, y, str, color, big = false) {
  floaters.list.push({ x, y, str, color, big, born: performance.now(), life: big ? 1900 : 1400 });
}

export function floatersFromEvents(floaters, events, tileToPx) {
  for (const ev of events) {
    if (ev.x === undefined) continue;
    const { px, py } = tileToPx(ev.x, ev.y);
    if (ev.type === 'hit') {
      spawnFloater(floaters, px, py - 26, `−${ev.amount}`, ev.height ? PALETTE.gold : '#ff6a4d', ev.height || ev.flank);
      if (ev.height) spawnFloater(floaters, px, py - 48, 'HEIGHT ×2', PALETTE.gold);
      if (ev.flank) spawnFloater(floaters, px, py - 66, 'FLANK ×1.5', PALETTE.emberBright);
    } else if (ev.type === 'miss') {
      spawnFloater(floaters, px, py - 30, ev.text || 'MISS', PALETTE.boneDim, true);
    } else if (ev.type === 'heal') {
      spawnFloater(floaters, px, py - 26, `+${ev.amount}`, PALETTE.heal);
    } else if (ev.type === 'shield') {
      spawnFloater(floaters, px, py - 26, `SHIELD +${ev.amount}`, PALETTE.shieldBlue);
    } else if (ev.type === 'burn') {
      spawnFloater(floaters, px, py - 26, `BURN −${ev.amount}`, PALETTE.emberBright);
    } else if (ev.type === 'death') {
      spawnFloater(floaters, px, py - 34, `${ev.name} FALLS`, PALETTE.bone, true);
    } else if (ev.type === 'phase2') {
      spawnFloater(floaters, px, py - 44, 'PHASE II', PALETTE.gold, true);
    } else if (ev.type === 'ability') {
      spawnFloater(floaters, px, py - 44, ev.name.toUpperCase(), PALETTE.gold);
    }
  }
}

export function drawFloaters(ctx, floaters, now = performance.now()) {
  floaters.list = floaters.list.filter((f) => now - f.born < f.life);
  for (const f of floaters.list) {
    const t = (now - f.born) / f.life;
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    text(ctx, f.str, f.x, f.y - t * 34, f.big ? 17 : 14, f.color, { align: 'center', bold: true, shadow: true });
  }
  ctx.globalAlpha = 1;
}
