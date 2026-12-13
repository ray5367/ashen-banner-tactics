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

export function drawCodex(ctx, app) {
  ctx.fillStyle = PALETTE.charcoal;
  ctx.fillRect(0, 0, W, 640);
  drawTopBar(ctx, app);
  text(ctx, 'CODEX OF BANNERS', W / 2, 62, 26, PALETTE.bone, { align: 'center', serif: true, bold: true });

  // Left: 36 units as 12 classes x 3 banners.
  panel(ctx, 10, 82, 452, 452, '36 UNITS — 12 CLASSES × 3 BANNERS (HP·MOVE·RANGE·DMG)');
  BANNERS.forEach((banner, bi) => {
    text(ctx, banner.short, 150 + bi * 104, 116, 12, banner.trim, { align: 'center', bold: true });
  });
  CLASSES.forEach((cls, ci) => {
    const y = 140 + ci * 32;
    text(ctx, cls.name.toUpperCase().replace('CROSSBOWMAN', 'CROSSBOW'), 22, y, 11.5, PALETTE.bone, { bold: true });
    BANNERS.forEach((banner, bi) => {
      const unit = UNITS.find((u) => u.classId === cls.id && u.bannerId === banner.id);
      const x = 150 + bi * 104;
      paintPortrait(ctx, { ...unit, side: 'player' }, x - 34, y + 2, 30);
      text(ctx, `${unit.hp}·${unit.move}·${unit.range}·${unit.damage}`, x + 8, y, 12.5,
        bi === 0 ? PALETTE.gold : PALETTE.boneDim, { bold: bi === 0 });
    });
  });
  text(ctx, 'EMBER is yours. ASHEN and GILDED hold the hills against you.',
    236, 524, 11.5, PALETTE.boneDim, { align: 'center' });

  // Middle: 48 abilities.
  panel(ctx, 470, 82, 268, 452, '48 ABILITIES — 4 PER CLASS');
  ALL_ABILITIES.forEach((ab, i) => {
    const col = Math.floor(i / 24), row = i % 24;
    const x = 482 + col * 132, y = 120 + row * 17.2;
    text(ctx, ab.name.length > 17 ? ab.name.slice(0, 16) + '…' : ab.name, x, y, 10.5, PALETTE.bone);
    text(ctx, `${ab.kind.slice(0, 4)} ${ab.power}`, x + 118, y, 10, PALETTE.goldDim, { align: 'right', bold: true });
  });

  // Right: 12 commanders + terrain legend.
  panel(ctx, 746, 82, 268, 300, '12 COMMANDERS — 2 PHASES EACH');
  COMMANDERS.forEach((c, i) => {
    const y = 120 + i * 21.5;
    paintPortrait(ctx, { bannerId: c.bannerId, classId: c.classId, weapon: 'sword', side: 'enemy', isCommander: true },
      772, y + 2, 26);
    text(ctx, c.name, 792, y - 4, 11.5, PALETTE.bone, { bold: true });
    text(ctx, `${c.title} · HP ${c.hp}`, 792, y + 8, 10, PALETTE.boneDim);
  });
  panel(ctx, 746, 390, 268, 144, '8 TERRAINS — HEIGHT IS DAMAGE');
  TERRAIN_LIST.forEach((t, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 758 + col * 132, y = 424 + row * 26;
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
