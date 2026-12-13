// The three banners that fight over the ash, and the twelve soldier classes
// every banner fields. A unit is one class wearing one banner's colours:
// 12 classes x 3 banners = the 36 units of the codex.

export const BANNERS = [
  {
    id: 'ember', name: 'EMBER BANNER', short: 'EMBER', side: 'player',
    cloth: '#e25822', clothDark: '#9c3410', trim: '#f2c14e', skin: '#e8b98a',
    motto: 'We climb, then we burn.', hpMul: 1.3, dmgMul: 1.22, moveAdd: 0,
  },
  {
    id: 'ashen', name: 'ASHEN HOST', short: 'ASHEN', side: 'enemy',
    cloth: '#5a5f6e', clothDark: '#33363f', trim: '#c9ced6', skin: '#b9b3a4',
    motto: 'The ash remembers every name.', hpMul: 1.05, dmgMul: 0.9, moveAdd: 0,
  },
  {
    id: 'gilded', name: 'GILDED COVENANT', short: 'GILDED', side: 'enemy',
    cloth: '#8a6d1f', clothDark: '#5c470e', trim: '#ffe9a3', skin: '#d9a06b',
    motto: 'Every hill has a price.', hpMul: 0.95, dmgMul: 1.0, moveAdd: 1,
  },
];

// hp / move (tiles) / range (tiles) / damage (base) / speed (initiative)
export const CLASSES = [
  { id: 'spearman', name: 'Spearman', hp: 30, move: 4, range: 1, damage: 9, speed: 6, weapon: 'spear',
    tactics: 'Hold the slope. A spear from above ends arguments.' },
  { id: 'archer', name: 'Archer', hp: 20, move: 4, range: 4, damage: 8, speed: 8, weapon: 'bow',
    tactics: 'Climb first, loose second. Height doubles every arrow.' },
  { id: 'knight', name: 'Knight', hp: 42, move: 3, range: 1, damage: 12, speed: 4, weapon: 'sword',
    tactics: 'Walk into the flank, not the front. Armour hates sides.' },
  { id: 'pyromancer', name: 'Pyromancer', hp: 18, move: 3, range: 3, damage: 10, speed: 7, weapon: 'staff',
    tactics: 'Burn the forest they hide in. Cover is kindling.' },
  { id: 'cleric', name: 'Cleric', hp: 22, move: 4, range: 2, damage: 5, speed: 6, weapon: 'mace',
    tactics: 'Stand one step downhill of the wounded. Mend, then move.' },
  { id: 'scout', name: 'Scout', hp: 20, move: 6, range: 2, damage: 7, speed: 10, weapon: 'dagger',
    tactics: 'First up the cliff, first behind their line. Flank or flee.' },
  { id: 'crossbow', name: 'Crossbowman', hp: 22, move: 3, range: 5, damage: 12, speed: 5, weapon: 'crossbow',
    tactics: 'One bolt, one hill, one funeral. Reload behind a ruin.' },
  { id: 'paladin', name: 'Paladin', hp: 38, move: 3, range: 1, damage: 10, speed: 5, weapon: 'hammer',
    tactics: 'Plant the banner on high ground and dare them to climb.' },
  { id: 'warlock', name: 'Warlock', hp: 18, move: 4, range: 3, damage: 9, speed: 7, weapon: 'orb',
    tactics: 'Curses ignore cover. Ruins will not save them from you.' },
  { id: 'engineer', name: 'Engineer', hp: 24, move: 4, range: 2, damage: 6, speed: 6, weapon: 'wrench',
    tactics: 'Build the hill you wish you had. Then shoot from it.' },
  { id: 'berserker', name: 'Berserker', hp: 34, move: 5, range: 1, damage: 14, speed: 8, weapon: 'axe',
    tactics: 'Charge downhill. Momentum is a second axe.' },
  { id: 'banneret', name: 'Banneret', hp: 26, move: 4, range: 1, damage: 8, speed: 7, weapon: 'banner',
    tactics: 'Where the banner stands, the line holds. Stand tall.' },
];

export function bannerById(id) { return BANNERS.find((b) => b.id === id); }
export function classById(id) { return CLASSES.find((c) => c.id === id); }
