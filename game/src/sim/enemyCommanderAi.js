// The enemy mind. It knows the one rule as well as you do: it climbs
// before it fires, prefers kills, flanks when it can, mends its wounded,
// and never stands in a river if a hill is one step away. Every tile it
// could end on is scored, and the best plan wins.

import { moveRange, canHitFrom, manhattan } from './moveAndRange.js';
import { previewAttack } from './combatMath.js';
import { tileAt } from './growBattlefield.js';
import { TERRAIN } from '../content/terrain8.js';
import { abilitiesForClass } from '../content/abilities48.js';

function tileScore(board, unit, x, y, foes) {
  const tile = tileAt(board, x, y);
  let score = tile.height * 10;                       // climb, then fire
  score += TERRAIN[tile.terrain].cover * 6;           // cover is a friend
  if (tile.terrain === 'water') score -= 18;          // never bathe under fire
  const nearest = Math.min(...foes.map((f) => manhattan(x, y, f.x, f.y)));
  score -= Math.max(0, nearest - unit.range) * 6;     // close the distance, always
  return score;
}

export function chooseAiAction(state, unit) {
  const { board, units } = state;
  const foes = units.filter((u) => u.alive && u.side !== unit.side);
  const friends = units.filter((u) => u.alive && u.side === unit.side);
  if (!foes.length) return { moveTo: null, action: { type: 'wait' } };

  // A mender mends first: most-wounded friend in reach of a heal ability.
  const abilities = abilitiesForClass(unit.classId);
  const healIdx = abilities.findIndex((a, i) => a.kind === 'heal' && unit.cooldowns[i] === 0);
  if (healIdx >= 0) {
    const wounded = friends.filter((f) => f.hp < f.maxHp * 0.55)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (wounded && manhattan(unit.x, unit.y, wounded.x, wounded.y) <= abilities[healIdx].range + unit.move) {
      const spots = [...moveRange(board, units, unit, unit.move).values()]
        .filter((s) => manhattan(s.x, s.y, wounded.x, wounded.y) <= abilities[healIdx].range)
        .sort((a, b) => tileScore(board, unit, b.x, b.y, foes) - tileScore(board, unit, a.x, a.y, foes));
      if (spots.length) return { moveTo: spots[0], action: { type: 'ability', idx: healIdx, targetId: wounded.id } };
    }
  }

  // Score every reachable tile by the best shot it offers.
  let best = null;
  for (const spot of moveRange(board, units, unit, unit.move).values()) {
    const ghost = { ...unit, x: spot.x, y: spot.y };
    let planScore = tileScore(board, unit, spot.x, spot.y, foes);
    let action = { type: 'wait' };
    for (const foe of foes) {
      if (!canHitFrom(board, ghost, spot.x, spot.y, foe)) continue;
      const p = previewAttack(board, units, ghost, foe);
      let s = p.damage * (p.hitChance / 100) * 4;
      if (p.kills) s += 90;
      if (p.heightMul > 1) s += 22;
      if (p.flank) s += 16;
      if (s > planScore - tileScore(board, unit, spot.x, spot.y, foes) + 0 || action.type === 'wait') {
        if (action.type === 'wait' || s > (best?.shotScore ?? -1)) {
          action = { type: 'attack', targetId: foe.id };
          planScore = tileScore(board, unit, spot.x, spot.y, foes) + s;
          if (!best || planScore > best.planScore) best = { moveTo: spot, action, planScore, shotScore: s };
        }
      }
    }
    if (action.type === 'wait' && (!best || planScore > best.planScore)) {
      best = { moveTo: spot, action, planScore, shotScore: -1 };
    }
  }

  // Sometimes the ability is simply better than the plain shot.
  const strikeIdx = abilities.findIndex((a, i) =>
    (a.kind === 'strike' || a.kind === 'snipe' || a.kind === 'volley') && unit.cooldowns[i] === 0);
  if (best && best.action.type === 'attack' && strikeIdx >= 0 && state.rng.chance(0.45)) {
    const foe = foes.find((f) => f.id === best.action.targetId);
    if (foe && manhattan(best.moveTo.x, best.moveTo.y, foe.x, foe.y) <= abilities[strikeIdx].range + 2) {
      best.action = { type: 'ability', idx: strikeIdx, targetId: foe.id, x: foe.x, y: foe.y };
    }
  }
  return best || { moveTo: null, action: { type: 'wait' } };
}
