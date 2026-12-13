// The 36 units of the codex: every class under every banner, with the
// banner's own name for the soldier and its stat lean applied.

import { BANNERS, CLASSES } from './bannersAndClasses.js';
import { abilitiesForClass } from './abilities48.js';

// Each banner names its soldiers its own way.
const BANNER_NAMES = {
  ember: ['Cinder Spear', 'Ember Archer', 'Coal Knight', 'Flamecaller', 'Dawn Cleric', 'Ash Scout',
    'Ember Crossbow', 'Sun Paladin', 'Cinder Warlock', 'Forge Engineer', 'Ember Berserker', 'Banner of Embers'],
  ashen: ['Grave Spear', 'Ash Archer', 'Pale Knight', 'Ashcaller', 'Grave Cleric', 'Pale Scout',
    'Ash Crossbow', 'Tomb Paladin', 'Grave Warlock', 'Ruin Engineer', 'Ash Berserker', 'Banner of Ash'],
  gilded: ['Coin Spear', 'Gilt Archer', 'Gilded Knight', 'Goldcaller', 'Coin Cleric', 'Gilt Scout',
    'Gilded Crossbow', 'Vault Paladin', 'Coin Warlock', 'Mint Engineer', 'Gilt Berserker', 'Banner of Gold'],
};

export const UNITS = BANNERS.flatMap((banner) =>
  CLASSES.map((cls, i) => ({
    id: `${banner.id}-${cls.id}`,
    name: BANNER_NAMES[banner.id][i],
    classId: cls.id,
    className: cls.name,
    bannerId: banner.id,
    bannerName: banner.name,
    hp: Math.round(cls.hp * banner.hpMul),
    move: cls.move + banner.moveAdd,
    range: cls.range,
    damage: Math.max(1, Math.round(cls.damage * banner.dmgMul)),
    speed: cls.speed,
    weapon: cls.weapon,
    tactics: cls.tactics,
    abilities: abilitiesForClass(cls.id).map((a) => a.name),
  })));

export function unitById(id) { return UNITS.find((u) => u.id === id); }
export function unitsOfBanner(bannerId) { return UNITS.filter((u) => u.bannerId === bannerId); }
