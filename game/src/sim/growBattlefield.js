// Grows a battlefield from a map recipe: a 12x9 grid of terrain where the
// high ground gathers the way the map's ridge says it should. The two
// deployment edges stay gentle so armies can form up before the climb.

import { makeRng } from './seededRng.js';
import { TERRAIN } from '../content/terrain8.js';

export const BOARD_W = 12;
export const BOARD_H = 9;

function ridgeBias(ridge, x, y) {
  const cx = (BOARD_W - 1) / 2;
  const cy = (BOARD_H - 1) / 2;
  switch (ridge) {
    case 'center': return 1 - Math.min(1, Math.hypot(x - cx, y - cy) / 5);
    case 'bowl': return Math.min(1, Math.hypot(x - cx, y - cy) / 5);
    case 'steps': return x / (BOARD_W - 1);
    case 'slope': return 1 - x / (BOARD_W - 1);
    case 'ridge': return 1 - Math.abs(y - cy) / cy;
    default: return 0.45; // scatter
  }
}

export function growBattlefield(mapDef, extraSeed = 0) {
  const rng = makeRng(mapDef.seed * 7919 + extraSeed);
  const weights = { plain: 6, ash: 1, forest: 1, hill: 1, ...mapDef.weights };
  const bag = [];
  for (const [id, w] of Object.entries(weights)) for (let i = 0; i < w; i++) bag.push(id);

  const tiles = [];
  for (let y = 0; y < BOARD_H; y++) {
    for (let x = 0; x < BOARD_W; x++) {
      let id = rng.pick(bag);
      const bias = ridgeBias(mapDef.ridge, x, y);
      // High ground gathers where the ridge points.
      if (bias > 0.72 && rng.chance(0.55)) id = rng.chance(0.4) ? 'cliff' : 'hill';
      else if (bias > 0.5 && rng.chance(0.35)) id = 'hill';
      else if (bias < 0.25 && (id === 'cliff' || id === 'hill')) id = rng.pick(['plain', 'ash', 'forest']);
      // Deployment edges (two columns each side) stay walkable and low.
      if (x < 2 || x >= BOARD_W - 2) {
        if (id === 'cliff' || id === 'water') id = 'plain';
        if (id === 'hill' && rng.chance(0.6)) id = 'plain';
      }
      tiles.push({ x, y, terrain: id, height: TERRAIN[id].height });
    }
  }
  // Guarantee a throne: at least two cliff tiles away from the edges.
  const cliffs = tiles.filter((t) => t.terrain === 'cliff');
  if (cliffs.length < 2) {
    const mid = tiles.filter((t) => t.x >= 4 && t.x <= 7 && t.y >= 2 && t.y <= 6);
    for (const t of rng.shuffle(mid).slice(0, 2 - cliffs.length)) {
      t.terrain = 'cliff'; t.height = TERRAIN.cliff.height;
    }
  }
  return { w: BOARD_W, h: BOARD_H, tiles, mapName: mapDef.name };
}

export function tileAt(board, x, y) {
  if (x < 0 || y < 0 || x >= board.w || y >= board.h) return null;
  return board.tiles[y * board.w + x];
}

export function heightAt(board, x, y) {
  const t = tileAt(board, x, y);
  return t ? t.height : 0;
}
