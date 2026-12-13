// 24 named maps. Each is a seeded recipe: the same seed always grows the
// same battlefield, so a map is a place you can learn, not a dice roll.
// weights steer how much of each terrain the recipe scatters; ridge says
// where the high ground gathers (the argument every map is about).

const M = (name, seed, ridge, weights, line) => ({ name, seed, ridge, weights, line });

export const MAPS = [
  M('Cinderford Crossing', 1101, 'center', { water: 3, forest: 2, hill: 2, road: 2 }, 'A river, a ford, and one hill worth dying on.'),
  M('The Banner Stairs', 1102, 'steps', { cliff: 3, hill: 3, ruin: 1 }, 'Terraces of ash. Every step is a firing line.'),
  M('Widow\'s Hollow', 1103, 'bowl', { forest: 4, ash: 2, hill: 1 }, 'Low in the middle. Whoever climbs out, wins.'),
  M('Gilded Tollbridge', 1104, 'center', { water: 4, road: 3, ruin: 2 }, 'Pay the toll in height or pay it in blood.'),
  M('Ashfall Terrace', 1105, 'steps', { ash: 3, cliff: 2, hill: 2 }, 'The ash falls upward here. So should you.'),
  M('Ruins of Saint Vael', 1106, 'scatter', { ruin: 5, forest: 2, hill: 1 }, 'Broken walls, perfect seats, old prayers.'),
  M('Emberwood Ambush', 1107, 'scatter', { forest: 6, hill: 2, road: 1 }, 'The trees are loaded. Bring fire.'),
  M('The Long Slope', 1108, 'slope', { hill: 4, cliff: 2, plain: 2 }, 'One great incline. Downhill is a weapon.'),
  M('Black River Bend', 1109, 'center', { water: 5, forest: 2, hill: 2 }, 'The river bends around a single proud hill.'),
  M('Covenant Vaultfield', 1110, 'scatter', { ruin: 4, road: 2, ash: 2 }, 'Gold under ash. Everyone brought shovels and spears.'),
  M('Throat of the Host', 1111, 'steps', { cliff: 4, ash: 2, forest: 1 }, 'A narrow climb into the Ashen Host\'s teeth.'),
  M('Dawnwatch Ridge', 1112, 'ridge', { hill: 3, cliff: 2, forest: 2 }, 'Hold the ridge at dawn or lose it by noon.'),
  M('The Sunken Causeway', 1113, 'center', { water: 4, road: 4, hill: 1 }, 'A road through black water. No cover, all courage.'),
  M('Pyre of Nine Banners', 1114, 'bowl', { ash: 4, ruin: 2, cliff: 1 }, 'Nine banners burned here. Yours is tenth.'),
  M('Gallows Hill', 1115, 'center', { hill: 3, cliff: 2, forest: 2 }, 'They hanged a king here. The view is excellent.'),
  M('Mire of the Fallen', 1116, 'scatter', { ash: 4, water: 2, forest: 2 }, 'Deep ash, slow feet, high stakes.'),
  M('Covenant Counting House', 1117, 'scatter', { ruin: 5, road: 2, hill: 1 }, 'Every coin counted. Every corpse too.'),
  M('The Ember Staircase', 1118, 'steps', { hill: 3, cliff: 3, road: 1 }, 'Climb fast. The top step shoots double.'),
  M('Sorrow\'s Ford', 1119, 'center', { water: 3, ash: 2, hill: 2 }, 'Cross low, die low. Cross high, live.'),
  M('Host of the Hollow Crown', 1120, 'bowl', { cliff: 2, forest: 3, ruin: 2 }, 'A crown-shaped hollow. Kings fell in.'),
  M('Last Light Plateau', 1121, 'ridge', { cliff: 3, hill: 2, plain: 2 }, 'The last flat light before the ash dark.'),
  M('The Tithe Road', 1122, 'slope', { road: 4, hill: 2, forest: 2 }, 'A road that taxes the low and pays the high.'),
  M('Vael\'s Broken Throne', 1123, 'center', { ruin: 3, cliff: 2, ash: 2 }, 'Sit the broken throne. Shoot from it.'),
  M('Where Banners End', 1124, 'steps', { cliff: 3, ash: 3, ruin: 2 }, 'The last map. The highest ground. The end.'),
];

export function mapByIndex(i) { return MAPS[((i % MAPS.length) + MAPS.length) % MAPS.length]; }
