// Six ways to fight. Every mode uses the same one rule; what changes is
// where the armies stand, who waits on the hill, and how the battle ends.

export const MODES = [
  { id: 'campaign', name: 'CAMPAIGN', key: '1', line: '15 battles, 3 acts, one banner.' },
  { id: 'skirmish', name: 'SKIRMISH', key: '2', line: 'A random map, two banners, no mercy.' },
  { id: 'siege', name: 'SIEGE', key: '3', line: 'Hold the high banner-point for 8 rounds.' },
  { id: 'ambush', name: 'AMBUSH', key: '4', line: 'Surrounded in the hollow. Climb out.' },
  { id: 'duel', name: 'DUEL', key: '5', line: 'Your champion vs a commander. One hill.' },
  { id: 'endless', name: 'ENDLESS ASH', key: '6', line: 'Waves until the banner falls. How deep?' },
];

export function modeById(id) { return MODES.find((m) => m.id === id) || MODES[0]; }
