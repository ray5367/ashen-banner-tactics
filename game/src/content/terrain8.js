// Eight kinds of ground. Height is the game's whole argument: a shot fired
// downhill (attacker height above defender height) doubles. Cover blunts
// ranged fire. Move cost is what crossing the tile charges your legs.

export const TERRAIN = {
  plain: { id: 'plain', name: 'Ash Plain', height: 0, cover: 0, moveCost: 1, passable: true,
    base: '#4a4238', speck: '#5d5344', line: 'Open ground. Honest, exposed, flat.' },
  road: { id: 'road', name: 'Old Road', height: 0, cover: 0, moveCost: 1, passable: true,
    base: '#6b5b43', speck: '#7d6b50', line: 'Fast feet, no cover. Armies die on roads.' },
  forest: { id: 'forest', name: 'Cinderwood', height: 0, cover: 1, moveCost: 2, passable: true,
    base: '#2e4030', speck: '#3f5a42', line: 'Cover vs ranged fire. Burns beautifully.' },
  ruin: { id: 'ruin', name: 'Broken Ruin', height: 1, cover: 1, moveCost: 2, passable: true,
    base: '#5c554b', speck: '#71685b', line: 'Height 1 and cover. The best cheap seat.' },
  hill: { id: 'hill', name: 'Ember Hill', height: 1, cover: 0, moveCost: 2, passable: true,
    base: '#6e5136', speck: '#85643f', line: 'Height 1. Shots from here double downhill.' },
  cliff: { id: 'cliff', name: 'Ash Cliff', height: 2, cover: 0, moveCost: 3, passable: true,
    base: '#7a4a30', speck: '#96603c', line: 'Height 2. The throne of the battlefield.' },
  water: { id: 'water', name: 'Black River', height: -1, cover: 0, moveCost: 3, passable: true,
    base: '#274b5c', speck: '#35667c', line: 'Low, slow, and everyone shoots down at you.' },
  ash: { id: 'ash', name: 'Deep Ash', height: 0, cover: 0, moveCost: 2, passable: true,
    base: '#3c3a3e', speck: '#4e4b52', line: 'Slow going. The fallen make poor footing.' },
};

export const TERRAIN_LIST = Object.values(TERRAIN);
export function terrainById(id) { return TERRAIN[id]; }
