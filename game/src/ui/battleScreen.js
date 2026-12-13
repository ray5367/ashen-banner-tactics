// The battle screen: the grid with painted terrain and big soldiers,
// move-range in blue and attack-range in ember red (never hiding the
// board), the selected soldier's card with four abilities, a damage
// preview that shows its arithmetic before you commit, the nearest-
// threat warning, and the battle log.

import { PALETTE, panel, text, bar, wrapText } from '../render/ashPalette.js';
import { paintTile } from '../render/paintTerrainTiles.js';
import { paintSoldier, paintPortrait } from '../render/paintSoldierSprites.js';
import { BOARD_X, BOARD_Y, TILE, PANEL_X, PANEL_W, tileCenterPx, drawTopBar, drawTurnOrder, drawScaleFooter, button } from './layoutAndHud.js';
import { currentUnit, legalMoves } from '../sim/battleState.js';
import { attackTiles, canHitFrom } from '../sim/moveAndRange.js';
import { previewAttack } from '../sim/combatMath.js';
import { tileAt } from '../sim/growBattlefield.js';
import { TERRAIN } from '../content/terrain8.js';
import { abilitiesForClass } from '../content/abilities48.js';
import { bannerById } from '../content/bannersAndClasses.js';
import { nearestThreats, threatLine } from '../feel/nearestThreat.js';
import { SCORE_FORMULA } from '../content/scopeBar.js';

export function drawBattle(ctx, app) {
  const state = app.battle;
  ctx.fillStyle = PALETTE.charcoal;
  ctx.fillRect(0, 0, 1024, 640);
  drawTopBar(ctx, app);
  drawTurnOrder(ctx, state);
  drawBoard(ctx, app, state);
  drawSidePanel(ctx, app, state);
  // Bottom strip: map name, terrain under cursor, controls.
  panel(ctx, BOARD_X, 574, 648, 30);
  const hover = app.hoverTile ? tileAt(state.board, app.hoverTile.x, app.hoverTile.y) : null;
  const terrainText = hover
    ? `${TERRAIN[hover.terrain].name} · HEIGHT ${hover.height}${TERRAIN[hover.terrain].cover ? ' · COVER' : ''} — ${TERRAIN[hover.terrain].line}`
    : `${state.mapDef.name} — ${state.mapDef.line}`;
  text(ctx, terrainText, BOARD_X + 10, 589, 12, PALETTE.boneDim);
  panel(ctx, PANEL_X, 574, PANEL_W, 30);
  text(ctx, 'CLICK move/strike · 1-4 abilities · SPACE end · C codex · R restart',
    PANEL_X + PANEL_W / 2, 589, 11.5, PALETTE.boneDim, { align: 'center' });
  drawScaleFooter(ctx);
}

function drawBoard(ctx, app, state) {
  const cur = currentUnit(state);
  const playerTurn = cur && cur.side === 'player' && !state.result;
  // Terrain.
  for (const tile of state.board.tiles) {
    paintTile(ctx, tile, BOARD_X + tile.x * TILE, BOARD_Y + tile.y * TILE, TILE);
  }
  // Siege banner-point.
  if (state.bannerPoint) {
    const { px, py } = tileCenterPx(state.bannerPoint.x, state.bannerPoint.y);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, TILE * 0.42, 0, Math.PI * 2); ctx.stroke();
    text(ctx, '⚑', px, py - TILE * 0.3, 20, PALETTE.gold, { align: 'center', bold: true, shadow: true });
  }
  // Range overlays for the acting soldier.
  if (playerTurn) {
    if (!cur.movedThisTurn) {
      for (const spot of legalMoves(state, cur).values()) {
        if (spot.x === cur.x && spot.y === cur.y) continue;
        ctx.fillStyle = PALETTE.moveBlue;
        ctx.fillRect(BOARD_X + spot.x * TILE + 2, BOARD_Y + spot.y * TILE + 2, TILE - 4, TILE - 4);
        ctx.strokeStyle = 'rgba(160,210,235,0.8)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(BOARD_X + spot.x * TILE + 2, BOARD_Y + spot.y * TILE + 2, TILE - 4, TILE - 4);
      }
    }
    if (!cur.actedThisTurn) {
      for (const t of attackTiles(state.board, cur, cur.x, cur.y)) {
        const foe = state.units.find((u) => u.alive && u.side === 'enemy' && u.x === t.x && u.y === t.y);
        ctx.fillStyle = foe ? 'rgba(255,60,40,0.45)' : 'rgba(226,60,40,0.16)';
        ctx.fillRect(BOARD_X + t.x * TILE + 5, BOARD_Y + t.y * TILE + 5, TILE - 10, TILE - 10);
        if (foe) {
          ctx.strokeStyle = '#ff5040';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(BOARD_X + t.x * TILE + 3, BOARD_Y + t.y * TILE + 3, TILE - 6, TILE - 6);
        }
      }
    }
  }
  // Hover + keyboard cursor.
  const cursor = app.hoverTile || app.cursorTile;
  if (cursor) {
    ctx.strokeStyle = PALETTE.bone;
    ctx.lineWidth = 2;
    ctx.strokeRect(BOARD_X + cursor.x * TILE + 1, BOARD_Y + cursor.y * TILE + 1, TILE - 2, TILE - 2);
  }
  // Soldiers, back row first.
  const sorted = [...state.units].filter((u) => u.alive).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const { px, py } = tileCenterPx(u.x, u.y);
    const isCur = cur && u.id === cur.id;
    if (isCur) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(px, py + TILE * 0.36, TILE * 0.4, TILE * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    const acted = state.order.indexOf(u.id) < state.turnIdx;
    paintSoldier(ctx, u, px, py + 2, TILE * 0.92, { dim: acted && !isCur });
    // HP bar + shield pips + burn flame.
    const bw = TILE * 0.78;
    bar(ctx, px - bw / 2, py + TILE * 0.4, bw, 5, u.hp / u.maxHp,
      u.side === 'player' ? PALETTE.heal : PALETTE.blood);
    if (u.shield > 0) {
      // Shield points on a dark pill, big enough to read at a glance.
      const label = `⛨${u.shield}`;
      ctx.font = 'bold 12px Verdana, Geneva, sans-serif';
      const pillW = ctx.measureText(label).width + 9;
      const pillX = px + bw / 2 + 3, pillY = py + TILE * 0.42 - 8;
      ctx.fillStyle = 'rgba(13,11,8,0.85)';
      ctx.strokeStyle = PALETTE.shieldBlue;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.rect(pillX, pillY, pillW, 16); ctx.fill(); ctx.stroke();
      text(ctx, label, pillX + pillW / 2, pillY + 8, 12, PALETTE.shieldBlue, { align: 'center', bold: true });
    }
    if (u.burnTurns > 0) text(ctx, '🔥', px - bw / 2 - 4, py - TILE * 0.34, 12, PALETTE.emberBright, { align: 'right' });
    if (u.isCommander) text(ctx, '♛', px, py - TILE * 0.52, 15, PALETTE.gold, { align: 'center', bold: true, shadow: true });
  }
  // Board frame.
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(BOARD_X - 1, BOARD_Y - 1, 12 * TILE + 2, 9 * TILE + 2);
}

function drawSidePanel(ctx, app, state) {
  const cur = currentUnit(state);
  const focus = app.inspectUnit || cur;
  panel(ctx, PANEL_X, BOARD_Y, PANEL_W, 486);

  // --- Soldier card ---
  let y = BOARD_Y + 8;
  if (focus) {
    const banner = bannerById(focus.bannerId);
    paintPortrait(ctx, focus, PANEL_X + 42, y + 36, 64);
    text(ctx, focus.name, PANEL_X + 88, y + 16, focus.name.length > 18 ? 15 : 18, PALETTE.bone, { bold: true, serif: true });
    text(ctx, `${focus.className} · ${banner.name}${focus.isCommander ? ' · COMMANDER' + (focus.phase2 ? ' PHASE II' : '') : ''}`,
      PANEL_X + 88, y + 36, 11.5, banner.trim, { bold: true });
    bar(ctx, PANEL_X + 88, y + 48, 150, 11, focus.hp / focus.maxHp, focus.side === 'player' ? PALETTE.heal : PALETTE.blood);
    text(ctx, `HP ${Math.max(0, focus.hp)}/${focus.maxHp}${focus.shield ? `  ⛨${focus.shield}` : ''}`,
      PANEL_X + 244, y + 54, 12, PALETTE.bone, { bold: true });
    const tile = tileAt(state.board, focus.x, focus.y);
    text(ctx, `MOVE ${focus.move} · RANGE ${focus.range} · DMG ${focus.damage + (focus.buffDamage || 0)} · SPD ${focus.speed} · ON ${TERRAIN[tile.terrain].name.toUpperCase()} (H${tile.height})`,
      PANEL_X + 14, y + 80, 12, PALETTE.boneDim, { bold: true });
    y += 92;
    // Abilities of the acting player soldier (or the inspected one's).
    const abilities = abilitiesForClass(focus.classId);
    const canAct = cur && cur.id === focus.id && cur.side === 'player' && !cur.actedThisTurn && !state.result;
    abilities.forEach((ab, i) => {
      const bx = PANEL_X + 12 + (i % 2) * 166;
      const by = y + Math.floor(i / 2) * 52;
      const cd = focus.cooldowns[i];
      const armed = app.armedAbility === i;
      ctx.fillStyle = armed ? '#5a3418' : '#33291d';
      ctx.strokeStyle = armed ? PALETTE.emberBright : PALETTE.panelEdge;
      ctx.lineWidth = armed ? 2.5 : 1.2;
      ctx.beginPath(); ctx.rect(bx, by, 158, 46); ctx.fill(); ctx.stroke();
      text(ctx, `${i + 1} ${ab.name}`, bx + 8, by + 13, 11.5, cd > 0 ? '#8a7a5f' : PALETTE.bone, { bold: true });
      text(ctx, cd > 0 ? `COOLDOWN ${cd}` : `${ab.kind.toUpperCase()} ${ab.power} · RNG ${ab.range} · CD ${ab.cooldown}`,
        bx + 8, by + 31, 10.5, cd > 0 ? '#8a7a5f' : PALETTE.goldDim, { bold: true });
      if (canAct && cd === 0) app.buttons.push({ x: bx, y: by, w: 158, h: 46, action: () => app.armAbility(i) });
    });
    y += 106;
  }

  // --- Damage preview / nearest threat ---
  panel(ctx, PANEL_X + 10, y, PANEL_W - 20, 88, 'DAMAGE PREVIEW — BEFORE YOU COMMIT');
  const preview = computeHoverPreview(app, state, cur);
  if (preview) {
    text(ctx, preview.formula, PANEL_X + 20, y + 42, 13.5, PALETTE.gold, { bold: true });
    const why = preview.reasons.slice(1).join(' · ');
    text(ctx, `${preview.hitChance}% TO HIT${why ? ' — ' + why : ''}${preview.kills ? ' — KILLS' : ` — leaves ${preview.target.hp - preview.damage} HP`}`,
      PANEL_X + 20, y + 62, 12, preview.kills ? PALETTE.emberBright : PALETTE.bone, { bold: true });
    text(ctx, preview.note, PANEL_X + 20, y + 80, 11.5, PALETTE.boneDim);
  } else {
    text(ctx, SCORE_FORMULA, PANEL_X + 20, y + 42, 14, PALETTE.gold, { bold: true });
    wrapText(ctx, 'Hover an enemy in red range to see the exact arithmetic. ' +
      'Blue tiles are where you can walk; climb before you fire.',
      PANEL_X + 20, y + 62, PANEL_W - 40, 16, 11.5, PALETTE.boneDim);
  }
  y += 94;

  panel(ctx, PANEL_X + 10, y, PANEL_W - 20, 70, '⚠ NEAREST THREAT — NEXT TURN');
  const threats = app.threatCache && app.threatCache.round === state.round && app.threatCache.turn === state.turnIdx
    ? app.threatCache.list : null;
  const list = threats || nearestThreats(state);
  if (!threats) app.threatCache = { round: state.round, turn: state.turnIdx, list };
  wrapText(ctx, threatLine(list[0]), PANEL_X + 20, y + 34, PANEL_W - 40, 15, 12,
    list[0] && list[0].kills ? '#ff7a5c' : PALETTE.bone, { bold: !!(list[0] && list[0].kills) });
  // --- Log + end turn ---
  // Entries wrap to the panel width (never ellipsized mid-formula);
  // whole entries are kept, newest first, up to the 3 lines that fit.
  const logY = BOARD_Y + 486 - 110;
  panel(ctx, PANEL_X + 10, logY, PANEL_W - 20, 64, 'BATTLE LOG');
  const logLines = [];
  for (let i = state.log.length - 1; i >= 0 && logLines.length < 3; i--) {
    const wrapped = wrapLogEntry(ctx, state.log[i], PANEL_W - 40, 11);
    if (logLines.length + wrapped.length > 3) break;
    logLines.unshift(...wrapped.map((line) => ({ line, newest: i === state.log.length - 1 })));
  }
  logLines.forEach((entry, i) => {
    text(ctx, entry.line, PANEL_X + 20, logY + 33 + i * 13, 11,
      entry.newest ? PALETTE.bone : PALETTE.boneDim);
  });
  const playerTurn = cur && cur.side === 'player' && !state.result;
  button(ctx, app, PANEL_X + 10, BOARD_Y + 486 - 40, 200, 34,
    playerTurn ? 'SPACE — END TURN' : 'ENEMY MOVING…',
    () => app.endPlayerTurn(), { accent: playerTurn, disabled: !playerTurn });
  button(ctx, app, PANEL_X + 218, BOARD_Y + 486 - 40, PANEL_W - 228, 34,
    'WAIT', () => app.endPlayerTurn(), { disabled: !playerTurn });
}

function computeHoverPreview(app, state, cur) {
  if (!cur || cur.side !== 'player' || cur.actedThisTurn || state.result) return null;
  const hover = app.hoverTile;
  if (!hover) return null;
  const target = state.units.find((u) => u.alive && u.side === 'enemy' && u.x === hover.x && u.y === hover.y);
  if (!target) return null;
  if (canHitFrom(state.board, cur, cur.x, cur.y, target)) {
    const p = previewAttack(state.board, state.units, cur, target);
    return { ...p, target, note: `Click to strike ${target.name} from here.` };
  }
  if (!cur.movedThisTurn) {
    // Best reachable tile that can strike: preview the move-then-fire plan.
    let best = null;
    for (const spot of legalMoves(state, cur).values()) {
      const ghost = { ...cur, x: spot.x, y: spot.y };
      if (!canHitFrom(state.board, ghost, spot.x, spot.y, target)) continue;
      const p = previewAttack(state.board, state.units, ghost, target);
      if (!best || p.damage > best.damage) best = { ...p, spot };
    }
    if (best) {
      return { ...best, target, note: `Move to the blue tile first, then strike ${target.name}.` };
    }
  }
  return null;
}

// Word-wrap one log entry to the panel width, at most 2 lines; a
// second line that still overflows is ellipsized at a word boundary.
function wrapLogEntry(ctx, entry, maxWidth, size) {
  ctx.font = `${size}px Verdana, Geneva, sans-serif`;
  if (ctx.measureText(entry).width <= maxWidth) return [entry];
  const words = entry.split(' ');
  const lines = [];
  let line = '';
  let truncated = false;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      if (lines.length === 1) { truncated = true; break; }
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  if (truncated || ctx.measureText(lines[1]).width > maxWidth) {
    let s = lines[1];
    while (s.length > 1 && ctx.measureText(s + '…').width > maxWidth) {
      s = s.slice(0, s.lastIndexOf(' ') > 0 ? s.lastIndexOf(' ') : -1);
    }
    lines[1] = s + '…';
  }
  return lines;
}
