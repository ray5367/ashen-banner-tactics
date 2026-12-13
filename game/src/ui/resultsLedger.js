// The results ledger: victory or defeat, points broken down by source,
// a grade, medals earned of 60, the why-you-died panel naming the killer,
// the round and the margin, and the fallen the banner remembers.
// R = INSTANT RESTART, printed where a grieving player can find it.

import { PALETTE, panel, text, wrapText } from '../render/ashPalette.js';
import { paintTitleVista } from '../render/paintTitleVista.js';
import { scoreBreakdown, gradeForScore } from '../sim/battleState.js';
import { medalsEarned, GRADES, MEDAL_COUNT } from '../content/medals60.js';
import { W, drawScaleFooter, button } from './layoutAndHud.js';
import { memoryLine, bannerMemory, totalMedalGrades } from '../memory/bannerRemembers.js';

export function drawResults(ctx, app) {
  const state = app.battle;
  paintTitleVista(ctx, W, 640, 9000);
  ctx.fillStyle = 'rgba(13,11,8,0.72)';
  ctx.fillRect(0, 0, W, 640);

  const victory = state.result === 'victory';
  text(ctx, victory ? 'VICTORY — THE BANNER STANDS' : 'DEFEAT — THE BANNER FALLS',
    W / 2, 52, 36, victory ? PALETTE.gold : '#ff7a5c',
    { align: 'center', serif: true, bold: true, shadow: true });
  text(ctx, `${state.title} · ${state.mapDef.name} · ${state.round} rounds · ` +
    `${state.stats.kills} felled · ${state.stats.survivors} standing`,
    W / 2, 84, 14, PALETTE.bone, { align: 'center', bold: true });

  const { parts, total } = scoreBreakdown(state);
  const grade = gradeForScore(total, victory);

  // Ledger of points by source.
  panel(ctx, 60, 108, 420, 330, 'THE LEDGER — POINTS BY SOURCE');
  parts.forEach((p, i) => {
    const y = 142 + i * 30;
    text(ctx, p.label, 82, y, 14, PALETTE.bone);
    text(ctx, p.detail, 330, y, 12, PALETTE.boneDim, { align: 'right' });
    text(ctx, String(p.points), 458, y, 15, p.points ? PALETTE.gold : '#7a6c55', { align: 'right', bold: true });
  });
  const totalY = 142 + parts.length * 30 + 6;
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(82, totalY - 14, 376, 2);
  text(ctx, 'TOTAL', 82, totalY + 8, 17, PALETTE.bone, { bold: true });
  text(ctx, total.toLocaleString('en-US'), 458, totalY + 8, 22, PALETTE.gold, { align: 'right', bold: true });
  text(ctx, `BEST ${Math.max(bannerMemory().bestScore, total).toLocaleString('en-US')}`,
    82, totalY + 34, 12, PALETTE.boneDim, { bold: true });

  // Grade + medals.
  panel(ctx, 500, 108, 210, 330, 'GRADE');
  text(ctx, grade, 605, 196, 110, grade === 'S' ? PALETTE.gold : PALETTE.bone,
    { align: 'center', serif: true, bold: true, shadow: true });
  const earned = medalsEarned(state.stats);
  const medalPoints = earned.reduce((a, m) => a + m.grade + 1, 0);
  text(ctx, `MEDALS ${medalPoints}/${MEDAL_COUNT}`, 605, 262, 16, PALETTE.gold, { align: 'center', bold: true });
  text(ctx, `banner keeps ${totalMedalGrades()}/${MEDAL_COUNT} grades`, 605, 284, 11.5, PALETTE.boneDim, { align: 'center' });
  earned.slice(0, 5).forEach((m, i) => {
    text(ctx, `${GRADES[m.grade]} — ${m.deed.name}`, 605, 312 + i * 22, 12.5,
      m.grade >= 2 ? PALETTE.gold : PALETTE.bone, { align: 'center', bold: m.grade >= 2 });
  });
  if (!earned.length) text(ctx, 'No medals. The ash keeps them.', 605, 320, 12, PALETTE.boneDim, { align: 'center' });

  // Why you died + the remembered fallen.
  panel(ctx, 730, 108, 234, 330, victory ? 'THE COST' : 'WHY YOU DIED');
  const lf = state.lastFallen;
  let y = 146;
  if (lf) {
    y = wrapText(ctx, `${lf.name.toUpperCase()} (${lf.className})`, 750, y, 196, 20, 15, '#ff7a5c', { bold: true });
    y = wrapText(ctx, `felled by ${lf.killerName} in round ${lf.round}` +
      (lf.margin ? `, by a margin of ${lf.margin} overkill` : '') + '.',
      750, y + 2, 196, 18, 13, PALETTE.bone);
    y = wrapText(ctx, 'The hill was theirs. Next time, climb first.',
      750, y + 4, 196, 18, 12.5, PALETTE.boneDim);
  } else {
    y = wrapText(ctx, 'Nobody fell. The banner came down the hill whole.',
      750, y, 196, 18, 13, PALETTE.heal);
  }
  y += 14;
  text(ctx, memoryLine(), 750, y, 13, PALETTE.gold, { bold: true });
  y += 24;
  const recent = bannerMemory().fallen.slice(-4).reverse();
  if (recent.length) {
    recent.forEach((f) => {
      text(ctx, `† ${f.name} — R${f.round}`, 750, y, 11.5, PALETTE.boneDim);
      y += 18;
    });
  } else {
    text(ctx, 'No names yet. Keep it so.', 750, y, 11.5, PALETTE.boneDim);
  }

  button(ctx, app, 180, 470, 300, 44, 'R — INSTANT RESTART', () => app.restartBattle(), { accent: true, size: 16 });
  button(ctx, app, 544, 470, 300, 44,
    app.nextBattleLabel || 'ENTER — BACK TO TITLE',
    () => app.afterResults(), { size: 13.5 });
  text(ctx, victory ? 'The high ground was yours. It usually is, once you climb.'
    : 'Every defeat is a map of the hill you did not take.',
    W / 2, 548, 14, PALETTE.bone, { align: 'center', shadow: true });
  drawScaleFooter(ctx);
}
