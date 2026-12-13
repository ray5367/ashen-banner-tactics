// Twelve enemy commanders. Each fights in two phases: at half health the
// second phase wakes — more damage, a named temper, and a line they say
// while it happens. Beating one is the loudest line in the ledger.

const C = (name, title, bannerId, classId, hp, damage, phase2, line, phaseLine) =>
  ({ name, title, bannerId, classId, hp, damage, phase2, line, phaseLine });

export const COMMANDERS = [
  C('MARA VANE', 'the Ash Widow', 'ashen', 'warlock', 46, 8, '+3 damage, curses ignore shield',
    'I buried three banners. Yours is prettier.', 'Phase II — the widow stops mourning.'),
  C('TOLLMASTER GREED', 'of the Gilded Toll', 'gilded', 'knight', 58, 9, '+2 move, shoves on every hit',
    'The bridge is mine. The hill is rented.', 'Phase II — he collects in person.'),
  C('SAINT VAEL', 'the Broken Saint', 'ashen', 'paladin', 62, 8, 'heals 6 a turn, +2 damage',
    'I died on this hill. I kept it.', 'Phase II — the saint stands back up.'),
  C('CAPTAIN CINDER', 'of the Emberwood', 'gilded', 'pyromancer', 44, 10, 'volleys burn the ground',
    'Your forest, my kindling.', 'Phase II — the whole wood lights.'),
  C('THE PALE SCOUT', 'who maps graves', 'ashen', 'scout', 40, 7, '+3 move, strikes twice from flanks',
    'I have already drawn your grave. Nice view.', 'Phase II — she is behind you now.'),
  C('VAULTKEEPER ORIN', 'of the Covenant', 'gilded', 'engineer', 52, 7, 'raises ramparts each turn',
    'Every hill here is collateral.', 'Phase II — the vault defends itself.'),
  C('GENERAL HOLLOW', 'of the Hollow Crown', 'ashen', 'banneret', 56, 8, 'allies gain +3 damage',
    'A crown is just a hill you wear.', 'Phase II — the hollow fills with soldiers.'),
  C('SISTER EMBERWINE', 'the Tithe Collector', 'gilded', 'cleric', 48, 6, 'mends allies 10 a turn',
    'Ten percent of everything. Including you.', 'Phase II — the tithe comes due.'),
  C('RIDGEWOLF KARR', 'of Dawnwatch', 'ashen', 'berserker', 60, 11, '+4 damage downhill',
    'Wolves hunt from above. So do I.', 'Phase II — the wolf stops circling.'),
  C('MINTMASTER SOL', 'who coins the dead', 'gilded', 'crossbow', 46, 10, 'bolts pierce shield and cover',
    'Your name, stamped in gold, face down.', 'Phase II — the mint runs hot.'),
  C('THE ASH KING', 'last of the Host', 'ashen', 'knight', 72, 10, '+3 damage, +10 shield a turn',
    'All banners end. Mine ends last.', 'Phase II — the king remembers being alive.'),
  C('LADY GILDED', 'the Covenant\'s Price', 'gilded', 'archer', 50, 9, 'range 6, height triples her shot',
    'I bought this hill. You are trespassing.', 'Phase II — she pays in arrows.'),
];

export function commanderByIndex(i) { return COMMANDERS[((i % COMMANDERS.length) + COMMANDERS.length) % COMMANDERS.length]; }
