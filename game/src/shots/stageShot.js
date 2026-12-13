// Deterministic screenshot staging. ?shot=1..4 arranges four scenes that
// prove the game at a glance: (1) title vista with the one rule and its
// formula, (2) a dense mid-battle with both ranges lit and the damage
// preview open, (3) the codex enumerating all content, (4) the victory
// ledger with grade, medals and the remembered fallen. Same seed, same
// scene, every time — screenshots are staged, never lucked into.

import { createBattle, pushLog } from '../sim/battleState.js';
import { MAPS } from '../content/maps24.js';
import { COMMANDERS } from '../content/commanders12.js';
import { BATTLES } from '../content/campaign15.js';
import { bannerMemory } from '../memory/bannerRemembers.js';
import { medalsEarned } from '../content/medals60.js';

function stagedBattle() {
  const battle = BATTLES[9]; // Tollmaster's Due — commander on the field
  const state = createBattle({
    mode: 'campaign',
    title: battle.name,
    brief: battle.brief,
    mapDef: MAPS[battle.map],
    foeBanner: battle.foe,
    soldiers: battle.soldiers,
    commanderDef: COMMANDERS[battle.commander],
    seed: 20261213,
  });
  // March both armies to the middle heights, mid-battle.
  const players = state.units.filter((u) => u.side === 'player');
  const enemies = state.units.filter((u) => u.side === 'enemy');
  const pSpots = [[4, 4], [6, 3], [5, 6], [4, 7], [3, 5], [9, 4]];
  const eSpots = [[8, 4], [7, 2], [8, 6], [9, 3], [7, 7], [9, 5], [8, 1], [10, 4]];
  players.forEach((u, i) => { u.x = pSpots[i][0]; u.y = pSpots[i][1]; });
  enemies.forEach((u, i) => { if (eSpots[i]) { u.x = eSpots[i][0]; u.y = eSpots[i][1]; } });
  // Wounds, shields, fire: a battle already argued over.
  players[0].hp -= 9; players[2].hp -= 14; players[2].shield = 8;
  enemies[0].hp -= 12; enemies[1].hp -= 6; enemies[1].burn = 3; enemies[1].burnTurns = 1;
  const commander = enemies.find((u) => u.isCommander);
  if (commander) { commander.hp = Math.floor(commander.maxHp * 0.62); }
  state.round = 4;
  state.stats.kills = 2; state.stats.heightKills = 1; state.stats.flankKills = 1;
  state.stats.abilitiesUsed = 3; state.stats.healed = 14; state.stats.tilesMoved = 46;
  state.stats.cliffShots = 2; state.stats.shielded = 18;
  pushLog(state, 'Ember Archer → Gilt Knight: DMG 30 = BASE 10 × HEIGHT ×2 × FLANK ×1.5 (100%).');
  pushLog(state, 'TOLLMASTER GREED: “The bridge is mine. The hill is rented.”');
  pushLog(state, 'Coal Knight holds the ruin. The slope is ours.');
  // The archer stands on an ash cliff; the hovered foe stands on the plain
  // below with the scout at his back — the preview shows the full formula:
  // DMG 30 = BASE 10 × HEIGHT ×2 × FLANK ×1.5.
  const cliffTile = state.board.tiles[3 * 12 + 6];
  cliffTile.terrain = 'cliff'; cliffTile.height = 2;
  const plainTile = state.board.tiles[4 * 12 + 8];
  plainTile.terrain = 'plain'; plainTile.height = 0;
  // It is the archer's activation, bow drawn, enemy hovered for preview.
  const archer = players.find((u) => u.classId === 'archer');
  state.order = [archer.id, ...state.order.filter((id) => id !== archer.id)];
  state.turnIdx = 0;
  archer.movedThisTurn = false;
  archer.actedThisTurn = false;
  state.selectedId = archer.id;
  return { state, archer, enemies };
}

export function stageShot(app, n) {
  app.shotMode = true;
  if (n === 1) {
    app.screen = 'title';
  } else if (n === 2) {
    const { state, enemies } = stagedBattle();
    app.battle = state;
    app.battleConfig = { mode: 'campaign', campaignIndex: 9 };
    app.screen = 'battle';
    const target = enemies[0];
    app.hoverTile = { x: target.x, y: target.y };
    app.inspectUnit = null;
  } else if (n === 3) {
    app.screen = 'codex';
    app.codexReturn = 'title';
  } else if (n === 4) {
    const { state } = stagedBattle();
    state.result = 'victory';
    state.round = 7;
    Object.assign(state.stats, {
      kills: 8, heightKills: 4, flankKills: 2, commanderKills: 1,
      survivors: 5, abilitiesUsed: 7, healed: 38, tilesMoved: 112,
      cliffShots: 5, shielded: 36, burnDamage: 14, pushKills: 1,
      noLossRounds: 4, fastWin: 7,
    });
    state.lastFallen = {
      name: 'Ash Scout', className: 'Scout', side: 'player',
      killerName: 'TOLLMASTER GREED', round: 5, margin: 6,
    };
    const mem = bannerMemory();
    if (!mem.fallen.length) {
      mem.fallen.push(
        { name: 'Ash Scout', className: 'Scout', killerName: 'TOLLMASTER GREED', round: 5, battle: "Tollmaster's Due" },
        { name: 'Cinder Spear', className: 'Spearman', killerName: 'Grave Warlock', round: 3, battle: 'The Hollow' },
        { name: 'Dawn Cleric', className: 'Cleric', killerName: 'Ash Crossbow', round: 6, battle: 'Emberwood Fire' },
      );
      mem.bestScore = Math.max(mem.bestScore, 2840);
    }
    for (const m of medalsEarned(state.stats)) {
      mem.bestMedals[m.deed.name] = Math.max(mem.bestMedals[m.deed.name] ?? -1, m.grade);
    }
    app.battle = state;
    app.battleConfig = { mode: 'campaign', campaignIndex: 9 };
    app.nextBattleLabel = 'ENTER — NEXT: THROAT OF THE HOST';
    app.screen = 'results';
  }
}
