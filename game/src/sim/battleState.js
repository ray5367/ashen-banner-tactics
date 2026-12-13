// One battle, whole: armies on a grown map, initiative order, move-then-
// act activations, abilities with cooldowns, commander phases, the score
// ledger, and the names of the fallen. The UI reads this state and sends
// intentions; every rule lives here or in combatMath/moveAndRange.

import { growBattlefield, tileAt, BOARD_W, BOARD_H } from './growBattlefield.js';
import { moveRange, manhattan, occupiedSet } from './moveAndRange.js';
import { previewAttack, missReason } from './combatMath.js';
import { makeRng } from './seededRng.js';
import { chooseAiAction } from './enemyCommanderAi.js';
import { unitById } from '../content/units36.js';
import { abilitiesForClass } from '../content/abilities48.js';
import { TERRAIN } from '../content/terrain8.js';

export const PLAYER_SQUAD = ['spearman', 'archer', 'knight', 'pyromancer', 'cleric', 'scout'];
const ENEMY_POOL = ['spearman', 'archer', 'knight', 'scout', 'crossbow', 'berserker', 'warlock', 'banneret', 'paladin', 'engineer'];

let nextUnitId = 1;
function spawnUnit(defId, side, x, y, commanderDef = null) {
  const def = unitById(defId);
  const u = {
    id: nextUnitId++, defId, side, x, y,
    name: commanderDef ? commanderDef.name : def.name,
    classId: def.classId, className: def.className, bannerId: def.bannerId,
    weapon: def.weapon,
    maxHp: commanderDef ? commanderDef.hp : def.hp,
    hp: commanderDef ? commanderDef.hp : def.hp,
    move: def.move, range: def.range,
    damage: commanderDef ? commanderDef.damage : def.damage,
    speed: def.speed + (commanderDef ? 1 : 0),
    shield: 0, buffDamage: 0, buffTurns: 0, burn: 0, burnTurns: 0,
    slowMove: 0, cooldowns: [0, 0, 0, 0], alive: true,
    isCommander: !!commanderDef, commanderDef, phase2: false,
    movedThisTurn: false, actedThisTurn: false,
  };
  return u;
}

function deploymentSpots(board, side, count, rng, ambush = false) {
  const spots = [];
  if (ambush && side === 'enemy') {
    const ring = [];
    for (let y = 1; y < BOARD_H - 1; y++) for (let x = 3; x < BOARD_W - 3; x++) ring.push({ x, y });
    return rng.shuffle(ring).slice(0, count);
  }
  const cols = side === 'player' ? [0, 1] : [BOARD_W - 1, BOARD_W - 2];
  for (const x of cols) for (let y = 0; y < BOARD_H; y++) spots.push({ x, y });
  const sorted = spots.sort((a, b) => Math.abs(a.y - 4) - Math.abs(b.y - 4) + rng.range(-0.6, 0.6));
  return sorted.slice(0, count);
}

export function createBattle(opts) {
  const rng = makeRng(opts.seed || 12345);
  const board = growBattlefield(opts.mapDef, opts.seed || 0);
  const units = [];
  const squad = opts.mode === 'duel' ? ['knight'] : PLAYER_SQUAD;
  const pSpots = deploymentSpots(board, 'player', squad.length, rng);
  squad.forEach((classId, i) => units.push(spawnUnit(`ember-${classId}`, 'player', pSpots[i].x, pSpots[i].y)));

  const foeBanner = opts.foeBanner || 'ashen';
  const soldierCount = opts.mode === 'duel' ? 0 : (opts.soldiers ?? 6);
  const eSpots = deploymentSpots(board, 'enemy', soldierCount + (opts.commanderDef ? 1 : 0), rng, opts.mode === 'ambush');
  for (let i = 0; i < soldierCount; i++) {
    const classId = ENEMY_POOL[(i * 3 + rng.int(0, 2)) % ENEMY_POOL.length];
    units.push(spawnUnit(`${foeBanner}-${classId}`, 'enemy', eSpots[i].x, eSpots[i].y));
  }
  if (opts.commanderDef) {
    const spot = eSpots[soldierCount] || { x: BOARD_W - 1, y: 4 };
    units.push(spawnUnit(`${opts.commanderDef.bannerId}-${opts.commanderDef.classId}`, 'enemy', spot.x, spot.y, opts.commanderDef));
  }

  // Siege: the banner-point is the proudest tile near the middle.
  let bannerPoint = null;
  if (opts.mode === 'siege') {
    bannerPoint = board.tiles
      .filter((t) => t.x >= 4 && t.x <= 7)
      .sort((a, b) => b.height - a.height || Math.abs(a.y - 4) - Math.abs(b.y - 4))[0];
    bannerPoint = { x: bannerPoint.x, y: bannerPoint.y };
  }

  const state = {
    mode: opts.mode || 'skirmish',
    title: opts.title || opts.mapDef.name,
    brief: opts.brief || opts.mapDef.line,
    mapDef: opts.mapDef, board, units, rng,
    round: 1, turnIdx: 0, order: [],
    selectedId: null, hoverTile: null,
    log: [], events: [], fallen: [], lastFallen: null,
    result: null, wave: 1, holdRounds: 0, bannerPoint,
    foeBanner, commanderDef: opts.commanderDef || null,
    stats: {
      kills: 0, heightKills: 0, flankKills: 0, commanderKills: 0, cliffShots: 0,
      healed: 0, tilesMoved: 0, abilitiesUsed: 0, shielded: 0, burnDamage: 0,
      pushKills: 0, noLossRounds: 0, survivors: 0, fastWin: 0, score: 0,
    },
    lossesThisRound: 0,
  };
  rebuildOrder(state);
  pushLog(state, `${state.title} — ${state.brief}`);
  if (opts.commanderDef) pushLog(state, `${opts.commanderDef.name}, ${opts.commanderDef.title}: “${opts.commanderDef.line}”`);
  beginActivation(state);
  return state;
}

export function rebuildOrder(state) {
  state.order = state.units.filter((u) => u.alive)
    .sort((a, b) => b.speed - a.speed || a.id - b.id).map((u) => u.id);
  state.turnIdx = 0;
}

export function unitByIdIn(state, id) { return state.units.find((u) => u.id === id); }
export function currentUnit(state) {
  while (state.turnIdx < state.order.length) {
    const u = unitByIdIn(state, state.order[state.turnIdx]);
    if (u && u.alive) return u;
    state.turnIdx++;
  }
  return null;
}

export function pushLog(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

function emit(state, ev) { state.events.push(ev); }

// Start-of-activation upkeep: burn ticks, cooldowns fall, buffs fade.
export function beginActivation(state) {
  const u = currentUnit(state);
  if (!u || state.result) return;
  u.movedThisTurn = false;
  u.actedThisTurn = false;
  u.cooldowns = u.cooldowns.map((c) => Math.max(0, c - 1));
  if (u.buffTurns > 0 && --u.buffTurns === 0) u.buffDamage = 0;
  if (u.burnTurns > 0) {
    u.burnTurns--;
    const dmg = Math.min(u.burn, u.hp);
    u.hp -= dmg;
    if (u.side === 'enemy') state.stats.burnDamage += dmg;
    emit(state, { type: 'burn', x: u.x, y: u.y, amount: dmg, unitId: u.id });
    pushLog(state, `${u.name} burns for ${dmg}.`);
    if (u.hp <= 0) killUnit(state, u, null, 'the fire');
  }
  if (u.isCommander && u.phase2 && u.commanderDef.name === 'SAINT VAEL') {
    u.hp = Math.min(u.maxHp, u.hp + 6);
  }
  state.selectedId = u.side === 'player' ? u.id : null;
}

export function legalMoves(state, unit) {
  if (!unit || unit.movedThisTurn) return new Map();
  const points = Math.max(1, unit.move - unit.slowMove);
  return moveRange(state.board, state.units, unit, points);
}

export function doMove(state, unit, x, y) {
  const moves = legalMoves(state, unit);
  const dest = moves.get(`${x},${y}`);
  if (!dest) return false;
  const steps = dest.path.length - 1;
  unit.x = x; unit.y = y;
  unit.movedThisTurn = true;
  if (unit.side === 'player') state.stats.tilesMoved += steps;
  emit(state, { type: 'move', unitId: unit.id, path: dest.path });
  return true;
}

function killUnit(state, unit, killer, cause) {
  unit.alive = false;
  unit.hp = 0;
  const record = {
    name: unit.name, className: unit.className, side: unit.side,
    killerName: killer ? killer.name : cause, round: state.round,
    margin: killer ? Math.max(0, killer._lastOverkill || 0) : 0,
  };
  state.fallen.push(record);
  if (unit.side === 'player') {
    state.lastFallen = record;
    state.lossesThisRound++;
  }
  emit(state, { type: 'death', x: unit.x, y: unit.y, unitId: unit.id, name: unit.name });
  pushLog(state, `${unit.name} falls — ${killer ? `felled by ${killer.name}` : cause}, round ${state.round}.`);
  checkEnd(state);
}

export function doAttack(state, attacker, target, opts = {}) {
  const p = previewAttack(state.board, state.units, attacker, target, opts);
  attacker.actedThisTurn = true;
  const fromHeight = tileAt(state.board, attacker.x, attacker.y).height;
  if (attacker.side === 'player' && fromHeight >= 2) state.stats.cliffShots++;
  const roll = state.rng.range(0, 100);
  if (roll > p.hitChance) {
    const terrainName = TERRAIN[tileAt(state.board, target.x, target.y).terrain].name;
    emit(state, { type: 'miss', x: target.x, y: target.y, unitId: target.id, text: missReason(p, terrainName) });
    pushLog(state, `${attacker.name} → ${target.name}: ${missReason(p, terrainName)} (${p.hitChance}% to hit).`);
    return { hit: false, preview: p };
  }
  if (p.shieldSoak) target.shield -= p.shieldSoak;
  target.hp -= p.damage;
  attacker._lastOverkill = Math.max(0, p.damage - (target.hp + p.damage));
  emit(state, {
    type: 'hit', x: target.x, y: target.y, unitId: target.id, amount: p.damage,
    height: p.heightMul > 1, flank: p.flank, formula: p.formula,
  });
  pushLog(state, `${attacker.name} → ${target.name}: ${p.compact} (${p.hitChance}%).`);
  maybeCommanderPhase(state, target);
  if (target.hp <= 0) {
    if (attacker.side === 'player') {
      state.stats.kills++;
      if (p.heightMul > 1) state.stats.heightKills++;
      if (p.flank) state.stats.flankKills++;
      if (target.isCommander) state.stats.commanderKills++;
    }
    killUnit(state, target, attacker);
  }
  return { hit: true, preview: p };
}

function maybeCommanderPhase(state, unit) {
  if (unit.isCommander && !unit.phase2 && unit.alive && unit.hp > 0 && unit.hp <= unit.maxHp / 2) {
    unit.phase2 = true;
    unit.damage += 2;
    emit(state, { type: 'phase2', x: unit.x, y: unit.y, unitId: unit.id, name: unit.name });
    pushLog(state, `${unit.commanderDef.phaseLine} (${unit.commanderDef.phase2})`);
  }
}

export function doAbility(state, unit, idx, targetUnit, targetTile) {
  const ability = abilitiesForClass(unit.classId)[idx];
  if (!ability || unit.cooldowns[idx] > 0 || unit.actedThisTurn) return false;
  unit.cooldowns[idx] = ability.cooldown + 1;
  unit.actedThisTurn = true;
  if (unit.side === 'player') state.stats.abilitiesUsed++;
  pushLog(state, `${unit.name} uses ${ability.name}.`);
  emit(state, { type: 'ability', x: unit.x, y: unit.y, unitId: unit.id, name: ability.name });

  const foes = state.units.filter((u) => u.alive && u.side !== unit.side);
  const friends = state.units.filter((u) => u.alive && u.side === unit.side);
  switch (ability.kind) {
    case 'strike':
    case 'snipe': {
      if (!targetUnit) return false;
      doAttack(state, unit, targetUnit, {
        bonusDamage: ability.power,
        ignoreCover: ability.kind === 'snipe',
        ignoreShield: ability.name === 'Piercing Bolt',
      });
      if (ability.name === 'Hamstring' && targetUnit.alive) targetUnit.slowMove = 2;
      break;
    }
    case 'volley': {
      const cx = targetTile ? targetTile.x : targetUnit?.x;
      const cy = targetTile ? targetTile.y : targetUnit?.y;
      if (cx === undefined) return false;
      for (const foe of foes) {
        if (manhattan(foe.x, foe.y, cx, cy) <= 1) {
          foe.hp -= ability.power;
          emit(state, { type: 'hit', x: foe.x, y: foe.y, unitId: foe.id, amount: ability.power, formula: `${ability.name} ${ability.power}` });
          maybeCommanderPhase(state, foe);
          if (foe.hp <= 0) {
            if (unit.side === 'player') { state.stats.kills++; if (foe.isCommander) state.stats.commanderKills++; }
            killUnit(state, foe, unit);
          }
        }
      }
      break;
    }
    case 'heal': {
      const t = targetUnit || unit;
      const amount = Math.min(ability.power, t.maxHp - t.hp);
      t.hp += amount;
      if (unit.side === 'player') state.stats.healed += amount;
      emit(state, { type: 'heal', x: t.x, y: t.y, unitId: t.id, amount });
      pushLog(state, `${t.name} mended for ${amount}.`);
      break;
    }
    case 'ward': {
      const t = targetUnit || unit;
      t.shield += ability.power;
      if (unit.side === 'player') state.stats.shielded += ability.power;
      emit(state, { type: 'shield', x: t.x, y: t.y, unitId: t.id, amount: ability.power });
      break;
    }
    case 'push': {
      if (!targetUnit) return false;
      const dx = Math.sign(targetUnit.x - unit.x) || 1;
      const dy = Math.sign(targetUnit.y - unit.y);
      let moved = 0;
      for (let i = 0; i < ability.power; i++) {
        const nx = targetUnit.x + dx, ny = targetUnit.y + (i % 2 ? dy : 0);
        const tile = tileAt(state.board, nx, ny);
        if (!tile || occupiedSet(state.units, targetUnit.id).has(`${nx},${ny}`)) break;
        targetUnit.x = nx; targetUnit.y = ny; moved++;
      }
      emit(state, { type: 'push', x: targetUnit.x, y: targetUnit.y, unitId: targetUnit.id, amount: moved });
      pushLog(state, `${targetUnit.name} shoved ${moved} tile${moved === 1 ? '' : 's'} downhill.`);
      const landing = tileAt(state.board, targetUnit.x, targetUnit.y);
      if (landing.terrain === 'water' && moved > 0) {
        targetUnit.hp -= 4;
        pushLog(state, `${targetUnit.name} lands in the black river: −4.`);
        if (targetUnit.hp <= 0) {
          if (unit.side === 'player') state.stats.pushKills++;
          killUnit(state, targetUnit, unit);
        }
      }
      break;
    }
    case 'burn': {
      if (!targetUnit) return false;
      targetUnit.burn = ability.power;
      targetUnit.burnTurns = 2;
      emit(state, { type: 'burn', x: targetUnit.x, y: targetUnit.y, unitId: targetUnit.id, amount: ability.power });
      pushLog(state, `${targetUnit.name} is set burning (${ability.power}/turn).`);
      break;
    }
    case 'rally': {
      const targets = ability.range === 0 ? [unit]
        : friends.filter((f) => manhattan(f.x, f.y, unit.x, unit.y) <= ability.range);
      for (const t of targets) { t.buffDamage = ability.power; t.buffTurns = 2; }
      emit(state, { type: 'rally', x: unit.x, y: unit.y, unitId: unit.id, amount: ability.power });
      pushLog(state, `${targets.length} soldier${targets.length === 1 ? '' : 's'} rallied (+${ability.power} damage).`);
      break;
    }
  }
  checkEnd(state);
  return true;
}

export function endActivation(state) {
  if (state.result) return;
  const u = currentUnit(state);
  if (u) u.slowMove = 0;
  state.turnIdx++;
  if (!currentUnit(state)) endRound(state);
  else beginActivation(state);
}

function endRound(state) {
  if (state.lossesThisRound === 0) state.stats.noLossRounds++;
  state.lossesThisRound = 0;
  if (state.mode === 'siege' && state.bannerPoint && !state.result) {
    const enemyOnPoint = state.units.some((u) => u.alive && u.side === 'enemy' &&
      u.x === state.bannerPoint.x && u.y === state.bannerPoint.y);
    state.holdRounds = enemyOnPoint ? 0 : state.holdRounds + 1;
    pushLog(state, enemyOnPoint
      ? 'The enemy stands on the banner-point. The hold breaks!'
      : `Banner-point held: ${state.holdRounds}/8 rounds.`);
    if (state.holdRounds >= 8) return finishBattle(state, 'victory');
  }
  state.round++;
  rebuildOrder(state);
  pushLog(state, `— Round ${state.round} —`);
  beginActivation(state);
}

export function checkEnd(state) {
  if (state.result) return;
  const playersAlive = state.units.some((u) => u.alive && u.side === 'player');
  const enemiesAlive = state.units.some((u) => u.alive && u.side === 'enemy');
  if (!playersAlive) return finishBattle(state, 'defeat');
  if (!enemiesAlive) {
    if (state.mode === 'endless') return spawnWave(state);
    return finishBattle(state, 'victory');
  }
}

function spawnWave(state) {
  state.wave++;
  const count = Math.min(9, 4 + state.wave);
  const spots = deploymentSpots(state.board, 'enemy', count, state.rng);
  for (let i = 0; i < count; i++) {
    const classId = ENEMY_POOL[(i * 3 + state.wave) % ENEMY_POOL.length];
    state.units.push(spawnUnit(`${state.foeBanner}-${classId}`, 'enemy', spots[i].x, spots[i].y));
  }
  pushLog(state, `Wave ${state.wave} pours over the ridge (${count} more).`);
  emit(state, { type: 'wave', amount: state.wave });
}

function finishBattle(state, result) {
  state.result = result;
  state.stats.survivors = state.units.filter((u) => u.alive && u.side === 'player').length;
  if (result === 'victory') state.stats.fastWin = state.round;
  state.stats.score = scoreBreakdown(state).total;
  pushLog(state, result === 'victory' ? 'VICTORY — the banner stands on the high ground.'
    : 'DEFEAT — the banner falls into the ash.');
  emit(state, { type: 'end', result });
}

// The ledger: every point named by its source.
export function scoreBreakdown(state) {
  const s = state.stats;
  const parts = [
    { label: 'Enemies felled', detail: `${s.kills} × 150`, points: s.kills * 150 },
    { label: 'Height kills (the one rule)', detail: `${s.heightKills} × 100`, points: s.heightKills * 100 },
    { label: 'Flank kills', detail: `${s.flankKills} × 75`, points: s.flankKills * 75 },
    { label: 'Commander brought down', detail: `${s.commanderKills} × 600`, points: s.commanderKills * 600 },
    { label: 'Soldiers standing', detail: `${s.survivors} × 120`, points: s.survivors * 120 },
    { label: 'Abilities woven', detail: `${s.abilitiesUsed} × 25`, points: s.abilitiesUsed * 25 },
    { label: 'Health mended', detail: `${s.healed} × 2`, points: s.healed * 2 },
  ];
  if (state.result === 'victory') {
    const swift = Math.max(0, (14 - state.round)) * 60;
    parts.push({ label: 'Swift banner', detail: `round ${state.round}`, points: swift });
  }
  if (state.mode === 'endless') {
    parts.push({ label: 'Waves weathered', detail: `${state.wave - 1} × 400`, points: (state.wave - 1) * 400 });
  }
  return { parts, total: parts.reduce((a, p) => a + p.points, 0) };
}

export function gradeForScore(total, victory) {
  if (!victory) return total >= 1600 ? 'C' : total >= 900 ? 'D' : 'D';
  if (total >= 3200) return 'S';
  if (total >= 2400) return 'A';
  if (total >= 1600) return 'B';
  if (total >= 900) return 'C';
  return 'D';
}

// One full enemy activation, resolved through the same rules as the player.
export function runAiActivation(state) {
  const unit = currentUnit(state);
  if (!unit || unit.side !== 'enemy' || state.result) return false;
  const plan = chooseAiAction(state, unit);
  if (plan.moveTo && (plan.moveTo.x !== unit.x || plan.moveTo.y !== unit.y)) {
    doMove(state, unit, plan.moveTo.x, plan.moveTo.y);
  } else {
    unit.movedThisTurn = true;
  }
  const a = plan.action;
  if (a.type === 'attack') {
    const target = unitByIdIn(state, a.targetId);
    if (target && target.alive) doAttack(state, unit, target);
  } else if (a.type === 'ability') {
    const target = a.targetId ? unitByIdIn(state, a.targetId) : null;
    doAbility(state, unit, a.idx, target, a.x !== undefined ? { x: a.x, y: a.y } : null);
  } else {
    pushLog(state, `${unit.name} holds the high ground and waits.`);
  }
  unit.actedThisTurn = true;
  endActivation(state);
  return true;
}
