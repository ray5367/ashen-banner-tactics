// Shared layout and the furniture every screen wears: the top bar with
// score, round and the fallen remembered; the turn-order strip with
// portraits; and the scale-bar footer that prints the game's scope on
// every single screen.

import { PALETTE, panel, text, bar } from '../render/ashPalette.js';
import { SCALE_BAR, ONE_RULE } from '../content/scopeBar.js';
import { paintPortrait } from '../render/paintSoldierSprites.js';
import { memoryLine, bannerMemory } from '../memory/bannerRemembers.js';
import { isMuted } from '../audio/emberSynth.js';

export const W = 1024;
export const H = 640;
export const BOARD_X = 10;
export const BOARD_Y = 82;
export const TILE = 54;
export const PANEL_X = 666;
export const PANEL_W = 348;

export function tileCenterPx(x, y) {
  return { px: BOARD_X + x * TILE + TILE / 2, py: BOARD_Y + y * TILE + TILE / 2 };
}
export function pxToTile(px, py) {
  const x = Math.floor((px - BOARD_X) / TILE);
  const y = Math.floor((py - BOARD_Y) / TILE);
  if (x < 0 || y < 0 || x >= 12 || y >= 9) return null;
  return { x, y };
}

export function drawTopBar(ctx, app) {
  ctx.fillStyle = PALETTE.charcoal2;
  ctx.fillRect(0, 0, W, 40);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 40, W, 2);
  text(ctx, 'ASHEN BANNER', 14, 20, 19, PALETTE.bone, { serif: true, bold: true });
  text(ctx, ONE_RULE, 196, 20, 12.5, PALETTE.emberBright, { bold: true });
  const mem = bannerMemory();
  const right = app.battle
    ? `ROUND ${app.battle.round}   SCORE ${app.liveScore ?? 0}   ${memoryLine()}`
    : `${memoryLine()}   BEST ${mem.bestScore}`;
  text(ctx, right, W - 92, 20, 12, PALETTE.boneDim, { align: 'right', bold: true });
  text(ctx, isMuted() ? 'M SOUND OFF' : 'M SOUND ON', W - 12, 20, 11, PALETTE.goldDim, { align: 'right' });
}

export function drawScaleFooter(ctx) {
  ctx.fillStyle = PALETTE.charcoal2;
  ctx.fillRect(0, H - 30, W, 30);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, H - 32, W, 2);
  text(ctx, SCALE_BAR, W / 2, H - 15, 13.5, PALETTE.gold, { align: 'center', bold: true });
}

// The initiative strip: every living soldier in activation order, portrait
// chips in banner colours, the current actor ringed in gold.
export function drawTurnOrder(ctx, state) {
  panel(ctx, BOARD_X, 46, 648, 30);
  text(ctx, 'TURN ORDER', BOARD_X + 8, 61, 10.5, PALETTE.gold, { bold: true });
  const units = state.order.map((id) => state.units.find((u) => u.id === id)).filter((u) => u && u.alive);
  const chipW = Math.min(46, 560 / Math.max(1, units.length));
  units.forEach((u, i) => {
    const cx = BOARD_X + 86 + i * chipW + chipW / 2;
    const isCurrent = state.order[state.turnIdx] === u.id;
    ctx.fillStyle = u.side === 'player' ? 'rgba(226,88,34,0.30)' : 'rgba(120,128,145,0.30)';
    ctx.fillRect(cx - chipW / 2 + 1, 48, chipW - 2, 26);
    if (isCurrent) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx - chipW / 2 + 1, 48, chipW - 2, 26);
    }
    paintPortrait(ctx, u, cx, 58, 26);
    bar(ctx, cx - chipW / 2 + 3, 70, chipW - 6, 3, u.hp / u.maxHp,
      u.side === 'player' ? PALETTE.heal : PALETTE.blood);
  });
  const cur = units.find((u) => state.order[state.turnIdx] === u.id);
  if (cur) {
    text(ctx, cur.side === 'player' ? `YOUR MOVE — ${cur.name}` : `ENEMY — ${cur.name}`,
      PANEL_X + PANEL_W, 61, 13, cur.side === 'player' ? PALETTE.emberBright : PALETTE.boneDim,
      { align: 'right', bold: true });
  }
}

export function button(ctx, app, x, y, w, h, label, action, opts = {}) {
  const hover = app.mouse && app.mouse.x >= x && app.mouse.x <= x + w && app.mouse.y >= y && app.mouse.y <= y + h;
  ctx.fillStyle = opts.disabled ? '#33291d' : hover ? '#4a3520' : '#3a2c1c';
  ctx.strokeStyle = opts.accent ? PALETTE.ember : PALETTE.panelEdge;
  ctx.lineWidth = opts.accent ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2, opts.size || 13,
    opts.disabled ? '#7a6c55' : PALETTE.bone, { align: 'center', bold: true });
  if (!opts.disabled) app.buttons.push({ x, y, w, h, action });
  return hover;
}
