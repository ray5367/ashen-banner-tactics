// The Codex of Banners: every unit, ability and commander enumerated in
// labelled panels — 36 soldiers with portraits and stats, 48 abilities
// with their costs, 12 commanders with their phases. Depth, proven.

import { PALETTE, panel, text } from '../render/ashPalette.js';
import { paintPortrait } from '../render/paintSoldierSprites.js';
import { UNITS } from '../content/units36.js';
import { BANNERS, CLASSES } from '../content/bannersAndClasses.js';
import { ALL_ABILITIES } from '../content/abilities48.js';
import { COMMANDERS } from '../content/commanders12.js';
import { TERRAIN_LIST } from '../content/terrain8.js';
import { W, drawTopBar, drawScaleFooter, button } from './layoutAndHud.js';

// Ellipsize a label to a measured pixel budget, so a name can never run
// into the value printed beside it.
function fitLabel(ctx, str, maxWidth, size, bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px Verdana, Geneva, sans-serif`;
  if (ctx.measureText(str).width <= maxWidth) return str;
  let s = str;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxWidth) s = s.slice(0, -1);
  return s.trimEnd() + '…';
}

export function drawCodex(ctx, app) {
  ctx.fillStyle = PALETTE.charcoal;
  ctx.fillRect(0, 0, W, 640);
  drawTopBar(ctx, app);
  text(ctx, 'CODEX OF BANNERS', W / 2, 62, 26, PALETTE.bone, { align: 'center', serif: true, bold: true });

  // Left: 36 units as 12 classes x 3 banners. Each banner cell is
  // 104px: a small portrait (weapons included) then the stat line,
  // with clear air between sprite, numbers and the next cell.
  panel(ctx, 10, 82, 420, 452, '36 UNITS — 12 CLASSES × 3 BANNERS (HP·MOVE·RANGE·DMG)');
  BANNERS.forEach((banner, bi) => {
    text(ctx, banner.short, 160 + bi * 104, 116, 12, banner.trim, { align: 'center', bold: true });
  });
  CLASSES.forEach((cls, ci) => {
    const y = 140 + ci * 32;
    text(ctx, cls.name.toUpperCase().replace('CROSSBOWMAN', 'CROSSBOW'), 22, y, 11.5, PALETTE.bone, { bold: true });
    BANNERS.forEach((banner, bi) => {
      const unit = UNITS.find((u) => u.classId === cls.id && u.bannerId === banner.id);
      const cellX = 108 + bi * 104;
      paintPortrait(ctx, { ...unit, side: 'player' }, cellX + 13, y, 20);
      text(ctx, `${unit.hp}·${unit.move}·${unit.range}·${unit.damage}`, cellX + 31, y, 12.5,
        bi === 0 ? PALETTE.gold : PALETTE.boneDim, { bold: bi === 0 });
    });
  });
  text(ctx, 'EMBER is yours. ASHEN and GILDED hold the hills against you.',
    220, 524, 11.5, PALETTE.boneDim, { align: 'center' });

  // Middle: 48 abilities. Names are ellipsized to a measured budget
  // that reserves the value's width plus a gap, so name and value
  // can never touch.
  panel(ctx, 438, 82, 300, 452, '48 ABILITIES — 4 PER CLASS');
  ALL_ABILITIES.forEach((ab, i) => {
    const col = Math.floor(i / 24), row = i % 24;
    const x = 450 + col * 140, y = 120 + row * 17.2;
    const value = `${ab.kind.slice(0, 4)} ${ab.power}`;
    ctx.font = 'bold 10px Verdana, Geneva, sans-serif';
    const nameBudget = 128 - ctx.measureText(value).width - 8;
    text(ctx, fitLabel(ctx, ab.name, nameBudget, 10.5), x, y, 10.5, PALETTE.bone);
    text(ctx, value, x + 128, y, 10, PALETTE.goldDim, { align: 'right', bold: true });
  });

  // Right: 12 commanders + terrain legend.
  panel(ctx, 746, 82, 268, 308, '12 COMMANDERS — 2 PHASES EACH');
  COMMANDERS.forEach((c, i) => {
    const y = 118 + i * 23;
    paintPortrait(ctx, { bannerId: c.bannerId, classId: c.classId, weapon: 'sword', side: 'enemy', isCommander: true },
      768, y + 1, 20);
    text(ctx, c.name, 786, y - 5, 11.5, PALETTE.bone, { bold: true });
    text(ctx, `${c.title} · HP ${c.hp}`, 786, y + 7.5, 10.5, PALETTE.boneDim);
  });
  panel(ctx, 746, 398, 268, 136, '8 TERRAINS — HEIGHT IS DAMAGE');
  TERRAIN_LIST.forEach((t, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 758 + col * 132, y = 432 + row * 25;
    ctx.fillStyle = t.base;
    ctx.fillRect(x, y - 9, 18, 18);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.strokeRect(x, y - 9, 18, 18);
    text(ctx, t.name.replace('Ash ', '').replace('Ember ', '').replace('Old ', '').replace('Broken ', '').replace('Black ', '').replace('Deep ', ''),
      x + 24, y - 3, 11, PALETTE.bone, { bold: true });
    text(ctx, `H${t.height}${t.cover ? ' COVER' : ''} MV${t.moveCost}`, x + 24, y + 9, 9.5, PALETTE.goldDim);
  });

  button(ctx, app, W / 2 - 130, 548, 260, 36, 'ESC / C — BACK TO THE WAR', () => app.closeCodex(), { accent: true });
  text(ctx, 'Every class carries a tactics line in battle. Every commander changes at half health. Every hill doubles a shot.',
    W / 2, 598, 12, PALETTE.boneDim, { align: 'center' });
  drawScaleFooter(ctx);
}
