// The arithmetic of a blow, shown to the player before they commit:
//   DMG = BASE x HEIGHT x FLANK, blunted by cover, soaked by shield.
// Height: shooting downhill (attacker above defender) doubles, per the
// one rule. Flank: an ally stands on the far side of the target, x1.5.
// Cover halves ranged damage. Hit chance is printed with its reasons,
// so a miss always explains itself.

import { tileAt } from './growBattlefield.js';
import { TERRAIN } from '../content/terrain8.js';
import { manhattan } from './moveAndRange.js';

export function isFlanked(units, attacker, target) {
  // An ally of the attacker stands adjacent to the target on the far side:
  // the ally-to-target step points the same way as the shot itself.
  const shotX = target.x - attacker.x;
  const shotY = target.y - attacker.y;
  return units.some((u) => u.alive && u.side === attacker.side && u.id !== attacker.id &&
    manhattan(u.x, u.y, target.x, target.y) === 1 &&
    (u.x - target.x) * shotX + (u.y - target.y) * shotY > 0);
}

export function previewAttack(board, units, attacker, target, opts = {}) {
  const base = attacker.damage + (opts.bonusDamage || 0) + (attacker.buffDamage || 0);
  const hA = tileAt(board, attacker.x, attacker.y)?.height ?? 0;
  const hT = tileAt(board, target.x, target.y)?.height ?? 0;
  const heightMul = hA > hT ? 2 : 1;
  const flank = isFlanked(units, attacker, target);
  const flankMul = flank ? 1.5 : 1;
  const ranged = manhattan(attacker.x, attacker.y, target.x, target.y) > 1;
  const cover = !opts.ignoreCover && ranged ? TERRAIN[tileAt(board, target.x, target.y).terrain].cover : 0;
  const coverMul = cover ? 0.5 : 1;
  const raw = Math.round(base * heightMul * flankMul * coverMul);
  const shieldSoak = opts.ignoreShield ? 0 : Math.min(target.shield || 0, raw);
  const damage = Math.max(1, raw - shieldSoak);

  let hitChance = 90;
  const reasons = ['BASE 90%'];
  if (cover) { hitChance -= 20; reasons.push('COVER −20%'); }
  if (hA > hT) { hitChance += 10; reasons.push('HEIGHT +10%'); }
  if (hA < hT) { hitChance -= 15; reasons.push('UPHILL −15%'); }
  if (flank) { hitChance += 5; reasons.push('FLANK +5%'); }
  hitChance = Math.max(35, Math.min(100, hitChance));

  const formula = `DMG ${damage} = BASE ${base}` +
    (heightMul > 1 ? ' × HEIGHT ×2' : '') +
    (flank ? ' × FLANK ×1.5' : '') +
    (cover ? ' × COVER ×0.5' : '') +
    (shieldSoak ? ` − SHIELD ${shieldSoak}` : '');
  // One-line form for the battle log: same arithmetic, no labels,
  // short enough to print whole instead of ellipsizing mid-formula.
  const compact = `${damage} = ${base}` +
    (heightMul > 1 ? '×2' : '') +
    (flank ? '×1.5' : '') +
    (cover ? '×0.5' : '') +
    (shieldSoak ? `−${shieldSoak}` : '');

  return {
    base, heightMul, flank, flankMul, cover, coverMul, raw, shieldSoak,
    damage, hitChance, reasons, formula, compact,
    kills: damage >= target.hp,
    heightAdvantage: hA - hT,
  };
}

// Why a shot missed, in words the ledger can quote.
export function missReason(preview, targetTerrainName) {
  if (preview.cover) return `MISSED — ${targetTerrainName.toUpperCase()} COVER −20%`;
  if (preview.heightAdvantage < 0) return 'MISSED — SHOOTING UPHILL −15%';
  return 'MISSED — THE ASH TOOK THE SHOT';
}
