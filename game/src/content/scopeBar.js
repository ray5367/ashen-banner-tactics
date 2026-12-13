// The scope of the game, counted from the content tables themselves, and
// the one rule every screen prints. Numbers here are never typed twice:
// if a table grows, every footer and title grows with it.

import { UNITS } from './units36.js';
import { MAPS } from './maps24.js';
import { ALL_ABILITIES } from './abilities48.js';
import { COMMANDERS } from './commanders12.js';
import { BATTLES } from './campaign15.js';
import { MEDAL_COUNT } from './medals60.js';
import { TERRAIN_LIST } from './terrain8.js';
import { MODES } from './modes6.js';

export const GAME_TITLE = 'ASHEN BANNER';

export const ONE_RULE = 'HIGH GROUND DOUBLES EVERY SHOT — CLIMB, THEN FIRE';

// The worked example printed on the title and HUD. Arithmetic: 10 x 2 x 1.5 = 30.
export const SCORE_FORMULA = 'DMG 30 = BASE 10 × HEIGHT ×2 × FLANK ×1.5';

export const SCOPE = {
  units: UNITS.length,          // 36
  maps: MAPS.length,            // 24
  abilities: ALL_ABILITIES.length, // 48
  commanders: COMMANDERS.length,   // 12
  battles: BATTLES.length,      // 15
  medals: MEDAL_COUNT,          // 60
  terrain: TERRAIN_LIST.length, // 8
  modes: MODES.length,          // 6
};

export const TITLE_LINE =
  `${GAME_TITLE} — ${SCOPE.units} units · ${SCOPE.maps} maps · ${SCOPE.abilities} abilities · ` +
  `${SCOPE.commanders} commanders · ${SCOPE.battles} battles · ${SCOPE.medals} medals`;

export const SCALE_BAR =
  `${SCOPE.units} UNITS · ${SCOPE.maps} MAPS · ${SCOPE.abilities} ABILITIES · ${SCOPE.commanders} COMMANDERS · ` +
  `${SCOPE.battles} BATTLES · ${SCOPE.medals} MEDALS · ${SCOPE.terrain} TERRAINS · ${SCOPE.modes} MODES`;
