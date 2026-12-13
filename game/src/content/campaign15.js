// The campaign: 15 battles in 3 acts. Each battle names its map, the enemy
// banner, how many soldiers guard it, and which commander waits at the end
// of the act. Win one to unlock the next; the banner remembers the fallen.

const B = (name, map, foe, soldiers, commander, brief) =>
  ({ name, map, foe, soldiers, commander, brief });

export const ACTS = [
  { name: 'ACT I — THE CLIMB', line: 'Learn the one rule or feed the ash.' },
  { name: 'ACT II — THE TOLL', line: 'The Covenant prices every hill you stand on.' },
  { name: 'ACT III — WHERE BANNERS END', line: 'Two banners walk up. One walks down.' },
];

export const BATTLES = [
  B('First Embers', 0, 'ashen', 5, -1, 'Cross the ford. Take the hill. Live.'),
  B('Stairs of Ash', 1, 'ashen', 5, -1, 'Terraces punish the lazy. Climb in turns.'),
  B('The Hollow', 2, 'ashen', 6, -1, 'They hold the rim. Break the bowl.'),
  B('Tollbridge', 3, 'gilded', 6, -1, 'Greed\'s bridge, Greed\'s rules: pay or climb.'),
  B('The Ash Widow', 4, 'ashen', 6, 0, 'Mara Vane waits on the terrace. End her mourning.'),
  B('Saint\'s Ruins', 5, 'ashen', 6, -1, 'Ruins are seats. Sit higher than the dead.'),
  B('Emberwood Fire', 6, 'gilded', 7, -1, 'Captain Cinder owns these trees. Burn her lease.'),
  B('The Long Slope', 7, 'gilded', 7, -1, 'One slope, two armies, no flat mercy.'),
  B('Black River Bend', 8, 'ashen', 7, -1, 'The bend hides a hill. The hill hides a war.'),
  B('Tollmaster\'s Due', 9, 'gilded', 7, 1, 'Greed collects in person this time.'),
  B('Throat of the Host', 10, 'ashen', 7, -1, 'Climb the throat. Do not get swallowed.'),
  B('Dawnwatch', 11, 'ashen', 8, -1, 'Hold the ridge at dawn. Ridgewolf is coming.'),
  B('The Causeway', 12, 'gilded', 8, -1, 'No cover. All courage. Cross anyway.'),
  B('Pyre of Banners', 13, 'ashen', 8, -1, 'Nine banners burned. Refuse to be tenth.'),
  B('Where Banners End', 23, 'ashen', 8, 10, 'The Ash King on the highest ground. Take it.'),
];

export function battleByIndex(i) { return BATTLES[Math.max(0, Math.min(BATTLES.length - 1, i))]; }
