// The nearest-threat panel's brain: for each of your soldiers, which enemy
// can reach and strike them next activation, and how hard that blow would
// land from the best tile the enemy can reach. Warnings with names and
// numbers, so a death is never a surprise the game didn't announce.

import { moveRange, canHitFrom, manhattan } from '../sim/moveAndRange.js';
import { previewAttack } from '../sim/combatMath.js';

export function nearestThreats(state) {
  const { board, units } = state;
  const players = units.filter((u) => u.alive && u.side === 'player');
  const enemies = units.filter((u) => u.alive && u.side === 'enemy');
  const threats = [];
  for (const p of players) {
    let worst = null;
    for (const e of enemies) {
      // Best tile the enemy can reach that still strikes p.
      for (const spot of moveRange(board, units, e, e.move).values()) {
        const ghost = { ...e, x: spot.x, y: spot.y };
        if (!canHitFrom(board, ghost, spot.x, spot.y, p)) continue;
        const preview = previewAttack(board, units, ghost, p);
        const expected = preview.damage * preview.hitChance / 100;
        if (!worst || expected > worst.expected) {
          worst = {
            target: p, attacker: e, damage: preview.damage,
            hitChance: preview.hitChance, expected,
            base: preview.base, heightMul: preview.heightMul,
            flank: preview.flank, cover: preview.cover,
            shieldSoak: preview.shieldSoak, kills: preview.kills,
            distance: manhattan(e.x, e.y, p.x, p.y),
          };
        }
      }
    }
    if (worst) threats.push(worst);
  }
  return threats.sort((a, b) => (b.kills - a.kills) || (b.expected - a.expected));
}

export function threatLine(threat) {
  if (!threat) return 'No enemy can reach your line next turn. Climb freely.';
  // Print every multiplier the preview applied, so the arithmetic on
  // screen reconciles: BASE x HIGH GROUND x FLANK x COVER - SHIELD.
  const mods =
    (threat.heightMul > 1 ? ' × HIGH GROUND ×2' : '') +
    (threat.flank ? ' × FLANK ×1.5' : '') +
    (threat.cover ? ' × COVER ×0.5' : '') +
    (threat.shieldSoak ? ` − SHIELD ${threat.shieldSoak}` : '');
  const kill = threat.kills ? ' — LETHAL' : '';
  return `${threat.attacker.name} reaches ${threat.target.name}: ` +
    `BASE ${threat.base}${mods} = ${threat.damage} dmg at ${threat.hitChance}%${kill}.`;
}
