// The campaign map: 15 battles climbing three acts of ash, each node
// named with its map and its brief, locked battles greyed under the ash,
// commander battles crowned. Win to unlock the next height.

import { PALETTE, panel, text, wrapText } from '../render/ashPalette.js';
import { paintTitleVista } from '../render/paintTitleVista.js';
import { BATTLES, ACTS } from '../content/campaign15.js';
import { MAPS } from '../content/maps24.js';
import { COMMANDERS } from '../content/commanders12.js';
import { W, drawTopBar, drawScaleFooter, button } from './layoutAndHud.js';
import { bannerMemory } from '../memory/bannerRemembers.js';

export function drawCampaign(ctx, app) {
  paintTitleVista(ctx, W, 640, 6000);
  ctx.fillStyle = 'rgba(13,11,8,0.62)';
  ctx.fillRect(0, 0, W, 640);
  drawTopBar(ctx, app);
  text(ctx, 'THE CAMPAIGN — 15 BATTLES · 3 ACTS', W / 2, 66, 26, PALETTE.bone,
    { align: 'center', serif: true, bold: true, shadow: true });

  const unlocked = bannerMemory().campaignUnlocked;
  ACTS.forEach((act, ai) => {
    const x = 30 + ai * 330;
    panel(ctx, x, 92, 314, 428, act.name);
    text(ctx, act.line, x + 157, 128, 11.5, PALETTE.boneDim, { align: 'center' });
    for (let i = 0; i < 5; i++) {
      const idx = ai * 5 + i;
      const battle = BATTLES[idx];
      const y = 148 + i * 74;
      const locked = idx > unlocked;
      const done = idx < unlocked;
      ctx.fillStyle = locked ? 'rgba(40,36,32,0.85)' : done ? 'rgba(74,53,32,0.92)' : 'rgba(90,52,24,0.95)';
      ctx.strokeStyle = locked ? '#4a4238' : PALETTE.gold;
      ctx.lineWidth = idx === unlocked ? 2.5 : 1.2;
      ctx.beginPath(); ctx.rect(x + 12, y, 290, 64); ctx.fill(); ctx.stroke();
      // Node marker on a climbing path.
      ctx.fillStyle = locked ? '#5a5348' : PALETTE.ember;
      ctx.beginPath(); ctx.arc(x + 36, y + 32, 13, 0, Math.PI * 2); ctx.fill();
      text(ctx, done ? '✓' : locked ? '🔒' : String(idx + 1), x + 36, y + 32, 13, PALETTE.bone,
        { align: 'center', bold: true });
      text(ctx, battle.name.toUpperCase() + (battle.commander >= 0 ? '  ♛' : ''),
        x + 58, y + 16, 13.5, locked ? '#8a7f6d' : PALETTE.bone, { bold: true });
      const sub = battle.commander >= 0
        ? `${MAPS[battle.map].name} · ${COMMANDERS[battle.commander].name}`
        : `${MAPS[battle.map].name} · ${battle.soldiers} foes`;
      text(ctx, sub, x + 58, y + 33, 11, locked ? '#6d6355' : PALETTE.goldDim);
      text(ctx, locked ? 'Win the battle below to unlock.' : battle.brief,
        x + 58, y + 50, 10.5, locked ? '#6d6355' : PALETTE.boneDim);
      if (!locked) app.buttons.push({ x: x + 12, y, w: 290, h: 64, action: () => app.startCampaignBattle(idx) });
    }
  });

  button(ctx, app, W / 2 - 130, 540, 260, 36, 'ESC — BACK TO TITLE', () => app.showTitle(), {});
  drawScaleFooter(ctx);
}
