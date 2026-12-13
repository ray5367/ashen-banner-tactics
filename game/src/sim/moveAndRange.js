// Where a soldier can walk and what they can reach. Movement is Dijkstra
// over terrain move costs; occupied tiles block both passing and landing.
// Attack range is Manhattan distance, with height stretching a ranged
// weapon's reach by one tile per level of advantage.

import { tileAt } from './growBattlefield.js';
import { TERRAIN } from '../content/terrain8.js';

export const manhattan = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);

export function occupiedSet(units, exceptId = null) {
  const set = new Set();
  for (const u of units) if (u.alive && u.id !== exceptId) set.add(`${u.x},${u.y}`);
  return set;
}

// Returns a Map "x,y" -> {x, y, cost, path:[{x,y}...]} for every tile the
// unit can end its move on, including its starting tile at cost 0.
export function moveRange(board, units, unit, movePoints) {
  const blocked = occupiedSet(units, unit.id);
  const best = new Map();
  const startKey = `${unit.x},${unit.y}`;
  best.set(startKey, { x: unit.x, y: unit.y, cost: 0, path: [{ x: unit.x, y: unit.y }] });
  const frontier = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (frontier.length) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift();
    const curEntry = best.get(`${cur.x},${cur.y}`);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      const tile = tileAt(board, nx, ny);
      if (!tile || blocked.has(`${nx},${ny}`)) continue;
      const cost = cur.cost + TERRAIN[tile.terrain].moveCost;
      if (cost > movePoints) continue;
      const key = `${nx},${ny}`;
      if (!best.has(key) || cost < best.get(key).cost) {
        best.set(key, { x: nx, y: ny, cost, path: [...curEntry.path, { x: nx, y: ny }] });
        frontier.push({ x: nx, y: ny, cost });
      }
    }
  }
  return best;
}

// Effective weapon reach from a tile: ranged weapons (range > 1) gain +1
// reach per height level above the target's ground, capped at +2.
export function reachFrom(board, unit, fromX, fromY, target) {
  if (unit.range <= 1) return 1;
  const hA = tileAt(board, fromX, fromY)?.height ?? 0;
  const hT = tileAt(board, target.x, target.y)?.height ?? 0;
  return unit.range + Math.max(0, Math.min(2, hA - hT));
}

export function canHitFrom(board, unit, fromX, fromY, target) {
  const d = manhattan(fromX, fromY, target.x, target.y);
  return d >= 1 && d <= reachFrom(board, unit, fromX, fromY, target);
}

// Every tile inside weapon reach of a position (for the range overlay).
export function attackTiles(board, unit, fromX, fromY) {
  const tiles = [];
  const hA = tileAt(board, fromX, fromY)?.height ?? 0;
  const maxReach = unit.range <= 1 ? 1 : unit.range + 2;
  for (let y = 0; y < board.h; y++) {
    for (let x = 0; x < board.w; x++) {
      const d = manhattan(fromX, fromY, x, y);
      if (d < 1 || d > maxReach) continue;
      const hT = tileAt(board, x, y).height;
      const reach = unit.range <= 1 ? 1 : unit.range + Math.max(0, Math.min(2, hA - hT));
      if (d <= reach) tiles.push({ x, y });
    }
  }
  return tiles;
}
