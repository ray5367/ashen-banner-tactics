// 48 abilities: four for every one of the twelve classes. Each ability is a
// named, costed trick with a cooldown; the sim resolves them by `kind`:
// strike (bonus damage), volley (area damage), heal, ward (shield points),
// push (shove downhill), burn (damage over turns), rally (buff allies),
// snipe (long-range shot that ignores cover).

const A = (name, kind, power, range, cooldown, text) => ({ name, kind, power, range, cooldown, text });

export const ABILITIES_BY_CLASS = {
  spearman: [
    A('Brace the Slope', 'ward', 8, 0, 3, 'Gain 8 shield. The hill holds you.'),
    A('Downhill Thrust', 'strike', 6, 1, 2, '+6 damage. Gravity signs the blow.'),
    A('Shieldwall Push', 'push', 2, 1, 3, 'Shove a foe 2 tiles. Off the hill, ideally.'),
    A('Ashen Phalanx', 'rally', 2, 2, 4, 'Allies within 2 gain +2 damage for 2 turns.'),
  ],
  archer: [
    A('High Loose', 'snipe', 5, 6, 3, 'Range 6 shot, ignores cover, +5 damage.'),
    A('Arrow Rain', 'volley', 5, 4, 4, '5 damage to a tile and every tile beside it.'),
    A('Ember Tips', 'burn', 3, 4, 3, 'Target burns for 3 a turn, 2 turns.'),
    A('Ghost Step', 'rally', 2, 0, 3, 'Self: +2 move next turn. Gone before they aim.'),
  ],
  knight: [
    A('Oathbreaker Blow', 'strike', 8, 1, 3, '+8 damage. The oath was theirs to keep.'),
    A('Banner Charge', 'push', 3, 1, 4, 'Shove a foe 3 tiles and follow the shove.'),
    A('Iron Vow', 'ward', 12, 0, 4, 'Gain 12 shield. Plate and stubbornness.'),
    A('Rally the Line', 'rally', 3, 2, 4, 'Allies within 2 gain +3 damage for 2 turns.'),
  ],
  pyromancer: [
    A('Cinder Bloom', 'volley', 7, 3, 4, '7 fire damage in a cross of tiles.'),
    A('Kindle Cover', 'burn', 4, 3, 2, 'Target burns 4 a turn; forest cover ends.'),
    A('Ember Lance', 'snipe', 6, 5, 3, 'Range 5 lance of fire, ignores cover.'),
    A('Ash Veil', 'ward', 7, 0, 3, 'Gain 7 shield of swirling ash.'),
  ],
  cleric: [
    A('Mend the Fallen', 'heal', 14, 2, 2, 'Heal an ally for 14.'),
    A('Dawn Blessing', 'rally', 2, 2, 3, 'Allies within 2 gain +2 damage, 2 turns.'),
    A('Sanctuary', 'ward', 10, 2, 3, 'Give an ally 10 shield.'),
    A('Smite the Ash', 'strike', 7, 2, 3, '+7 holy damage at range 2.'),
  ],
  scout: [
    A('Hamstring', 'strike', 4, 1, 2, '+4 damage; target loses 2 move next turn.'),
    A('Cliff Runner', 'rally', 3, 0, 3, 'Self: +3 move next turn. Cliffs are stairs.'),
    A('Smoke Pot', 'ward', 6, 0, 3, 'Gain 6 shield and break their aim.'),
    A('Backstab', 'strike', 9, 1, 4, '+9 damage from a flank. They never saw you.'),
  ],
  crossbow: [
    A('Piercing Bolt', 'snipe', 7, 6, 3, 'Range 6, ignores cover and shield, +7.'),
    A('Winch and Loose', 'strike', 6, 5, 2, '+6 damage on a long shot.'),
    A('Pavise Plant', 'ward', 9, 0, 3, 'Gain 9 shield behind the great shield.'),
    A('Bolt Fan', 'volley', 4, 4, 4, '4 damage across a cross of tiles.'),
  ],
  paladin: [
    A('Judgement', 'strike', 9, 1, 4, '+9 damage. The verdict is downhill.'),
    A('Lay on Hands', 'heal', 12, 1, 3, 'Heal an ally (or self) for 12.'),
    A('Aegis of Dawn', 'ward', 12, 2, 4, 'Give an ally 12 shield.'),
    A('Consecrate', 'rally', 2, 2, 3, 'Allies within 2 gain +2 damage, 2 turns.'),
  ],
  warlock: [
    A('Grave Chill', 'burn', 5, 3, 3, 'Target withers: 5 a turn, 2 turns.'),
    A('Soul Lance', 'snipe', 6, 5, 3, 'Range 5, ignores cover. Souls have no roofs.'),
    A('Hex of Slopes', 'push', 2, 3, 3, 'Drag a foe 2 tiles toward the low ground.'),
    A('Pact Shield', 'ward', 8, 0, 3, 'Gain 8 shield. The price comes later.'),
  ],
  engineer: [
    A('Raise a Rampart', 'ward', 10, 1, 3, 'Give an ally 10 shield of packed ash.'),
    A('Scrap Mortar', 'volley', 6, 4, 4, '6 damage in a cross. Mostly nails.'),
    A('Oil Slick', 'burn', 3, 2, 2, 'Target burns 3 a turn and slips downhill.'),
    A('Field Repairs', 'heal', 10, 1, 3, 'Heal an ally for 10. Spare parts included.'),
  ],
  berserker: [
    A('Avalanche Swing', 'strike', 10, 1, 3, '+10 damage. The slope swings with you.'),
    A('Body Check', 'push', 3, 1, 3, 'Shove a foe 3 tiles. Into a river, ideally.'),
    A('Blood Price', 'rally', 4, 0, 4, 'Self: +4 damage for 2 turns. It costs.'),
    A('Whirlwind', 'volley', 6, 1, 4, '6 damage to every adjacent foe.'),
  ],
  banneret: [
    A('Raise the Banner', 'rally', 3, 3, 4, 'Allies within 3 gain +3 damage, 2 turns.'),
    A('Banner Slam', 'strike', 6, 1, 2, '+6 damage. The pole is oak.'),
    A('Hold This Ground', 'ward', 10, 2, 3, 'Give an ally 10 shield.'),
    A('Second Wind', 'heal', 10, 2, 3, 'Heal an ally for 10. The banner still flies.'),
  ],
};

export const ALL_ABILITIES = Object.entries(ABILITIES_BY_CLASS).flatMap(([classId, list]) =>
  list.map((a) => ({ ...a, classId })));

export function abilitiesForClass(classId) { return ABILITIES_BY_CLASS[classId] || []; }
