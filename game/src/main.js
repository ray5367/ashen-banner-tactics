// ASHEN BANNER — boot and conductor. Owns the screen state machine
// (title / campaign / battle / codex / results), mouse and keyboard
// input, enemy pacing, and the handoff of battle events to floaters
// and synth sound. All rules live in sim/; all painting in render/ + ui/.

import { drawTitle } from './ui/titleScreen.js';
import { drawBattle } from './ui/battleScreen.js';
import { drawCodex } from './ui/codexScreen.js';
import { drawResults } from './ui/resultsLedger.js';
import { drawCampaign } from './ui/campaignMap.js';
import { pxToTile, tileCenterPx } from './ui/layoutAndHud.js';
import {
  createBattle, currentUnit, legalMoves, doMove, doAttack, doAbility,
  endActivation, runAiActivation, scoreBreakdown,
} from './sim/battleState.js';
import { canHitFrom, manhattan } from './sim/moveAndRange.js';
import { MAPS } from './content/maps24.js';
import { COMMANDERS } from './content/commanders12.js';
import { BATTLES } from './content/campaign15.js';
import { abilitiesForClass } from './content/abilities48.js';
import { makeFloaters, floatersFromEvents, drawFloaters } from './feel/damageFloaters.js';
import { wakeAudio, toggleMute, sfx, sfxForEvents, startAmbient } from './audio/emberSynth.js';
import { rememberBattle, rememberMedals, unlockCampaignBattle } from './memory/bannerRemembers.js';
import { medalsEarned } from './content/medals60.js';
import { stageShot } from './shots/stageShot.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const app = {
  screen: 'title',
  battle: null,
  battleConfig: null,
  campaignIndex: 0,
  buttons: [],
  mouse: { x: -1, y: -1 },
  hoverTile: null,
  cursorTile: { x: 5, y: 4 },
  inspectUnit: null,
  armedAbility: null,
  floaters: makeFloaters(),
  threatCache: null,
  shotMode: false,
  codexReturn: 'title',
  nextBattleLabel: null,
  liveScore: 0,
  seedCounter: 0,
  nextAiAt: 0,
  resultAt: 0,
  remembered: false,
};

function drainEvents() {
  if (!app.battle || !app.battle.events.length) return;
  const events = app.battle.events.splice(0);
  floatersFromEvents(app.floaters, events, tileCenterPx);
  sfxForEvents(events);
  app.threatCache = null;
}

function freshSeed() {
  app.seedCounter++;
  return (Date.now() % 100000) * 31 + app.seedCounter * 7919;
}

function beginBattle(config, battleOpts) {
  app.battle = createBattle(battleOpts);
  app.battleConfig = config;
  app.screen = 'battle';
  app.armedAbility = null;
  app.inspectUnit = null;
  app.threatCache = null;
  app.remembered = false;
  app.resultAt = 0;
  app.nextAiAt = performance.now() + 700;
  drainEvents();
}

app.showTitle = () => { app.screen = 'title'; };
app.showCodex = (from) => { app.codexReturn = from || app.screen; app.screen = 'codex'; };
app.closeCodex = () => { app.screen = app.codexReturn === 'codex' ? 'title' : app.codexReturn; };

app.startMode = (mode) => {
  wakeAudio(); startAmbient();
  if (mode === 'campaign') { app.screen = 'campaign'; return; }
  const seed = freshSeed();
  const mapDef = MAPS[seed % MAPS.length];
  const foeBanner = seed % 2 ? 'gilded' : 'ashen';
  const commanderDef = mode === 'duel' || mode === 'siege'
    ? COMMANDERS[seed % COMMANDERS.length] : null;
  beginBattle({ mode }, {
    mode, mapDef, foeBanner, seed,
    soldiers: mode === 'siege' ? 8 : mode === 'ambush' ? 7 : 6,
    commanderDef,
    title: mode.toUpperCase().replace('ENDLESS', 'ENDLESS ASH'),
    brief: mapDef.line,
  });
};

app.startCampaignBattle = (idx) => {
  wakeAudio(); startAmbient();
  const battle = BATTLES[idx];
  app.campaignIndex = idx;
  beginBattle({ mode: 'campaign', campaignIndex: idx }, {
    mode: 'campaign', title: battle.name, brief: battle.brief,
    mapDef: MAPS[battle.map], foeBanner: battle.foe,
    soldiers: battle.soldiers,
    commanderDef: battle.commander >= 0 ? COMMANDERS[battle.commander] : null,
    seed: 5000 + idx * 131,
  });
};

app.restartBattle = () => {
  const cfg = app.battleConfig;
  if (!cfg) { app.showTitle(); return; }
  if (cfg.mode === 'campaign') app.startCampaignBattle(cfg.campaignIndex ?? app.campaignIndex);
  else app.startMode(cfg.mode);
};

app.afterResults = () => {
  const cfg = app.battleConfig;
  if (cfg && cfg.mode === 'campaign' && app.battle.result === 'victory' &&
      cfg.campaignIndex < BATTLES.length - 1) {
    app.startCampaignBattle(cfg.campaignIndex + 1);
  } else if (cfg && cfg.mode === 'campaign') {
    app.screen = 'campaign';
  } else {
    app.showTitle();
  }
};

app.armAbility = (idx) => {
  const cur = currentUnit(app.battle);
  if (!cur || cur.side !== 'player') return;
  const ability = abilitiesForClass(cur.classId)[idx];
  if (ability.kind === 'rally') {
    doAbility(app.battle, cur, idx, null, null);
    app.armedAbility = null;
    drainEvents();
    maybeAutoEnd();
    return;
  }
  app.armedAbility = app.armedAbility === idx ? null : idx;
  sfx.select();
};

app.endPlayerTurn = () => {
  const cur = currentUnit(app.battle);
  if (!cur || cur.side !== 'player' || app.battle.result) return;
  app.armedAbility = null;
  endActivation(app.battle);
  drainEvents();
  app.nextAiAt = performance.now() + 450;
  sfx.turn();
};

function maybeAutoEnd() {
  const cur = currentUnit(app.battle);
  if (cur && cur.side === 'player' && cur.movedThisTurn && cur.actedThisTurn && !app.battle.result) {
    setTimeout(() => {
      const still = currentUnit(app.battle);
      if (still && still.id === cur.id) app.endPlayerTurn();
    }, 420);
  }
}

function boardClick(tile) {
  const state = app.battle;
  if (!state || state.result) return;
  const cur = currentUnit(state);
  const clickedUnit = state.units.find((u) => u.alive && u.x === tile.x && u.y === tile.y);
  if (!cur || cur.side !== 'player') {
    app.inspectUnit = clickedUnit || null;
    return;
  }
  // Armed ability: resolve its target.
  if (app.armedAbility !== null) {
    const idx = app.armedAbility;
    const ability = abilitiesForClass(cur.classId)[idx];
    const inRange = manhattan(cur.x, cur.y, tile.x, tile.y) <= Math.max(ability.range, 1) ||
      (ability.kind === 'volley' && manhattan(cur.x, cur.y, tile.x, tile.y) <= ability.range + 1);
    if (inRange) {
      const target = clickedUnit || null;
      const okKind = ability.kind === 'volley' ? true
        : (ability.kind === 'heal' || ability.kind === 'ward')
          ? target && target.side === 'player'
          : target && target.side === 'enemy';
      if (okKind && doAbility(state, cur, idx, target, tile)) {
        app.armedAbility = null;
        drainEvents();
        maybeAutoEnd();
        return;
      }
    }
    app.armedAbility = null;
    return;
  }
  // Strike an enemy in reach.
  if (clickedUnit && clickedUnit.side === 'enemy' && !cur.actedThisTurn &&
      canHitFrom(state.board, cur, cur.x, cur.y, clickedUnit)) {
    doAttack(state, cur, clickedUnit);
    drainEvents();
    maybeAutoEnd();
    return;
  }
  // Walk to a blue tile.
  if (!cur.movedThisTurn && legalMoves(state, cur).has(`${tile.x},${tile.y}`) &&
      !(tile.x === cur.x && tile.y === cur.y)) {
    doMove(state, cur, tile.x, tile.y);
    drainEvents();
    maybeAutoEnd();
    return;
  }
  app.inspectUnit = clickedUnit && clickedUnit.id !== cur.id ? clickedUnit : null;
}

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (canvas.width / rect.width),
    y: (evt.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (evt) => {
  app.mouse = canvasPos(evt);
  app.hoverTile = app.screen === 'battle' ? pxToTile(app.mouse.x, app.mouse.y) : null;
  if (app.hoverTile) app.cursorTile = app.hoverTile;
});
canvas.addEventListener('click', (evt) => {
  wakeAudio(); startAmbient();
  const pos = canvasPos(evt);
  app.mouse = pos;
  for (let i = app.buttons.length - 1; i >= 0; i--) {
    const b = app.buttons[i];
    if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (app.screen === 'battle') {
    const tile = pxToTile(pos.x, pos.y);
    if (tile) boardClick(tile);
  }
});

window.addEventListener('keydown', (evt) => {
  wakeAudio(); startAmbient();
  const key = evt.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (app.screen === 'title') {
    const modes = ['campaign', 'skirmish', 'siege', 'ambush', 'duel', 'endless'];
    if (key >= '1' && key <= '6') app.startMode(modes[Number(key) - 1]);
    else if (key === 'c') app.showCodex('title');
    return;
  }
  if (app.screen === 'campaign') {
    if (key === 'escape') app.showTitle();
    return;
  }
  if (app.screen === 'codex') {
    if (key === 'escape' || key === 'c') app.closeCodex();
    return;
  }
  if (app.screen === 'results') {
    if (key === 'r') app.restartBattle();
    else if (key === 'enter' || key === ' ') app.afterResults();
    else if (key === 'escape') app.showTitle();
    return;
  }
  if (app.screen === 'battle') {
    if (key === 'c') { app.showCodex('battle'); return; }
    if (key === 'r') { app.restartBattle(); return; }
    if (key === 'escape') { app.armedAbility = null; app.inspectUnit = null; return; }
    if (key === ' ' || key === 'enter') {
      if (key === 'enter' && app.cursorTile) boardClick(app.cursorTile);
      else app.endPlayerTurn();
      evt.preventDefault();
      return;
    }
    if (key >= '1' && key <= '4') { app.armAbility(Number(key) - 1); return; }
    const dirs = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
    if (dirs[key]) {
      app.cursorTile = {
        x: Math.max(0, Math.min(11, app.cursorTile.x + dirs[key][0])),
        y: Math.max(0, Math.min(8, app.cursorTile.y + dirs[key][1])),
      };
      app.hoverTile = app.cursorTile;
      evt.preventDefault();
    }
  }
});

function finishToResults() {
  const state = app.battle;
  if (!app.remembered) {
    app.remembered = true;
    rememberBattle(state, state.title);
    rememberMedals(medalsEarned(state.stats));
    if (app.battleConfig?.mode === 'campaign' && state.result === 'victory') {
      unlockCampaignBattle(Math.min(BATTLES.length - 1, app.battleConfig.campaignIndex + 1));
      app.nextBattleLabel = app.battleConfig.campaignIndex < BATTLES.length - 1
        ? `ENTER — NEXT: ${BATTLES[app.battleConfig.campaignIndex + 1].name.toUpperCase()}`
        : 'ENTER — CAMPAIGN MAP';
    } else if (app.battleConfig?.mode === 'campaign') {
      app.nextBattleLabel = 'ENTER — CAMPAIGN MAP';
    } else {
      app.nextBattleLabel = 'ENTER — BACK TO TITLE';
    }
  }
  app.screen = 'results';
}

function frame(timeMs) {
  app.buttons = [];
  if (app.screen === 'battle' && app.battle) {
    app.liveScore = scoreBreakdown(app.battle).total;
    const cur = currentUnit(app.battle);
    if (!app.shotMode && cur && cur.side === 'enemy' && !app.battle.result &&
        timeMs >= app.nextAiAt) {
      runAiActivation(app.battle);
      drainEvents();
      app.nextAiAt = timeMs + 780;
    }
    if (app.battle.result && !app.shotMode) {
      if (!app.resultAt) app.resultAt = timeMs + 1100;
      else if (timeMs >= app.resultAt) finishToResults();
    }
  }
  if (app.screen === 'title') drawTitle(ctx, app, timeMs);
  else if (app.screen === 'campaign') drawCampaign(ctx, app);
  else if (app.screen === 'battle') drawBattle(ctx, app);
  else if (app.screen === 'codex') drawCodex(ctx, app);
  else if (app.screen === 'results') drawResults(ctx, app);
  if (app.screen === 'battle') drawFloaters(ctx, app.floaters, timeMs);
  requestAnimationFrame(frame);
}

// Screenshot staging + scripted self-test hooks (also handy for humans).
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot'));
if (shot >= 1 && shot <= 4) stageShot(app, shot);
window.__ashen = app;

if (params.get('selftest')) {
  const log = [];
  try {
    app.startMode('skirmish');
    log.push(`battle:${app.screen}:${app.battle.units.length}units`);
    let guard = 0;
    while (!app.battle.result && guard++ < 300) {
      const cur = currentUnit(app.battle);
      if (!cur) break;
      if (cur.side === 'enemy') { runAiActivation(app.battle); continue; }
      const moves = [...legalMoves(app.battle, cur).values()];
      const dest = moves[moves.length - 1];
      if (dest) boardClick({ x: dest.x, y: dest.y });
      const foe = app.battle.units.find((u) => u.alive && u.side === 'enemy' &&
        canHitFrom(app.battle.board, cur, cur.x, cur.y, u));
      if (foe && !cur.actedThisTurn) boardClick({ x: foe.x, y: foe.y });
      if (currentUnit(app.battle)?.id === cur.id) app.endPlayerTurn();
    }
    log.push(`fought:${app.battle.result || 'unfinished'}:round${app.battle.round}:kills${app.battle.stats.kills}`);
    finishToResults();
    log.push(`results:${app.screen}`);
    app.showCodex('results');
    log.push(`codex:${app.screen}`);
    app.closeCodex();
    app.restartBattle();
    log.push(`restart:${app.screen}:round${app.battle.round}`);
  } catch (err) {
    log.push(`ERROR:${err.message}`);
  }
  const node = document.createElement('div');
  node.id = 'selftest-result';
  node.textContent = log.join(' | ');
  document.body.appendChild(node);
  document.title = log.join(' | ');
}

requestAnimationFrame(frame);
