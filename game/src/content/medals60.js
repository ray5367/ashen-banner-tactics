// 60 medals: 15 deeds, each struck in 4 grades (Bronze, Silver, Gold,
// Ember). The ledger counts what you earned this battle; the banner keeps
// the best grade of every deed forever.

export const GRADES = ['BRONZE', 'SILVER', 'GOLD', 'EMBER'];

const D = (name, stat, thresholds, line) => ({ name, stat, thresholds, line });

export const DEEDS = [
  D('High Ground', 'heightKills', [1, 2, 3, 5], 'Kills struck from above.'),
  D('Flank Artist', 'flankKills', [1, 2, 3, 4], 'Kills from the side they forgot.'),
  D('Banner Breaker', 'kills', [3, 5, 7, 10], 'Enemies felled by your banner.'),
  D('Unbroken', 'survivors', [3, 4, 5, 6], 'Your soldiers still standing.'),
  D('Swift Banner', 'fastWin', [12, 9, 7, 5], 'Win in this many rounds or fewer.'),
  D('Commander\'s Fall', 'commanderKills', [1, 1, 2, 3], 'Commanders brought down.'),
  D('Cliff Dancer', 'cliffShots', [1, 3, 5, 8], 'Shots fired from height 2.'),
  D('Mercy of Dawn', 'healed', [10, 25, 45, 70], 'Health mended in battle.'),
  D('Ash Walker', 'tilesMoved', [30, 60, 100, 150], 'Tiles crossed by your banner.'),
  D('Ability Weaver', 'abilitiesUsed', [2, 4, 6, 9], 'Abilities unleashed.'),
  D('Iron Wall', 'shielded', [8, 20, 35, 55], 'Shield points raised.'),
  D('Pyre Keeper', 'burnDamage', [5, 12, 22, 35], 'Burn damage dealt.'),
  D('Downhill Avalanche', 'pushKills', [1, 2, 3, 4], 'Foes shoved to their doom.'),
  D('Perfect Round', 'noLossRounds', [2, 4, 6, 9], 'Rounds with nobody lost.'),
  D('Ledger of Ash', 'score', [800, 1600, 2600, 4000], 'Battle score in the ledger.'),
];

export const MEDAL_COUNT = DEEDS.length * GRADES.length; // 60

// Grade index 0..3 earned for a deed at a stat value, or -1 for none.
// fastWin is inverted: fewer rounds is better, and 0 means no win yet.
export function medalGradeFor(deed, value) {
  if (deed.stat === 'fastWin') {
    if (!value) return -1;
    let g = -1;
    deed.thresholds.forEach((t, i) => { if (value <= t) g = i; });
    return g;
  }
  let g = -1;
  deed.thresholds.forEach((t, i) => { if (value >= t) g = i; });
  return g;
}

export function medalsEarned(stats) {
  return DEEDS.map((deed) => ({ deed, grade: medalGradeFor(deed, stats[deed.stat] || 0) }))
    .filter((m) => m.grade >= 0);
}
