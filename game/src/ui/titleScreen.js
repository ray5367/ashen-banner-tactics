// The title: painted vista, the game's name with its scope in the line,
// the ONE RULE card with its worked formula, six modes to march into,
// and the controls. A clean vista shot that still proves the depth.

import { PALETTE, panel, text } from '../render/ashPalette.js';
import { paintTitleVista } from '../render/paintTitleVista.js';
import { TITLE_LINE, ONE_RULE, SCORE_FORMULA } from '../content/scopeBar.js';
import { MODES } from '../content/modes6.js';
import { W, H, drawScaleFooter, button } from './layoutAndHud.js';
import { memoryLine, bannerMemory } from '../memory/bannerRemembers.js';

export function drawTitle(ctx, app, timeMs) {
  paintTitleVista(ctx, W, H, app.shotMode ? 4000 : timeMs);

  text(ctx, 'ASHEN BANNER', W / 2, 74, 64, PALETTE.bone, { align: 'center', serif: true, bold: true, shadow: true });
  text(ctx, TITLE_LINE.split('— ')[1], W / 2, 116, 17, PALETTE.gold, { align: 'center', bold: true, shadow: true });

  // The ONE RULE card.
  panel(ctx, W / 2 - 330, 136, 660, 74);
  text(ctx, 'THE ONE RULE', W / 2, 154, 12, PALETTE.gold, { align: 'center', bold: true });
  text(ctx, ONE_RULE, W / 2, 178, 19, PALETTE.emberBright, { align: 'center', bold: true });
  text(ctx, SCORE_FORMULA + '   ·   COVER ×0.5   ·   UPHILL −15% TO HIT', W / 2, 198, 13, PALETTE.bone, { align: 'center', bold: true });

  // Six modes, two rows of three.
  MODES.forEach((mode, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 92 + col * 288, y = 392 + row * 76;
    panel(ctx, x, y, 272, 64);
    text(ctx, `${mode.key}  ${mode.name}`, x + 14, y + 20, 16, PALETTE.bone, { bold: true });
    text(ctx, mode.line, x + 14, y + 44, 12, PALETTE.boneDim);
    app.buttons.push({ x, y, w: 272, h: 64, action: () => app.startMode(mode.id) });
  });

  button(ctx, app, W / 2 - 150, 548, 300, 34, 'C — CODEX OF BANNERS', () => app.showCodex('title'), { accent: true });
  const mem = bannerMemory();
  text(ctx, `${memoryLine()} · ${mem.victories} VICTORIES · BEST SCORE ${mem.bestScore}`,
    W / 2, 596, 12.5, PALETTE.boneDim, { align: 'center', bold: true, shadow: true });
  text(ctx, 'MOUSE click to move & strike · 1-6 modes · SPACE end turn · C codex · M mute · R instant restart',
    W / 2, 234, 12.5, PALETTE.bone, { align: 'center', shadow: true });
  drawScaleFooter(ctx);
}
