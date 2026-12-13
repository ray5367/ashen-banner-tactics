// THE BANNER REMEMBERS. Every soldier who falls under your banner is
// written here by name, with who felled them and in which round; campaign
// progress and best medal grades live beside them. Shown in the HUD and
// read aloud on the results ledger. Survives reloads via localStorage,
// and degrades to memory-only where storage is refused.

const KEY = 'ashen-banner-memory-v1';

const blank = () => ({
  fallen: [],            // {name, className, killerName, round, battle}
  battlesWon: 0,
  campaignUnlocked: 0,   // highest battle index unlocked
  bestMedals: {},        // deed name -> best grade index
  bestScore: 0,
  victories: 0,
  defeats: 0,
});

let memory = blank();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) memory = { ...blank(), ...JSON.parse(raw) };
} catch { /* storage refused: memory-only */ }

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* memory-only */ }
}

export function bannerMemory() { return memory; }
export function fallenCount() { return memory.fallen.length; }
export function memoryLine() {
  return `THE BANNER REMEMBERS ${memory.fallen.length} FALLEN`;
}

export function rememberBattle(state, battleTitle) {
  for (const f of state.fallen) {
    if (f.side === 'player') memory.fallen.push({ ...f, battle: battleTitle });
  }
  if (state.result === 'victory') { memory.victories++; memory.battlesWon++; }
  if (state.result === 'defeat') memory.defeats++;
  memory.bestScore = Math.max(memory.bestScore, state.stats.score || 0);
  persist();
}

export function unlockCampaignBattle(index) {
  memory.campaignUnlocked = Math.max(memory.campaignUnlocked, index);
  persist();
}

export function rememberMedals(earned) {
  for (const m of earned) {
    const prev = memory.bestMedals[m.deed.name] ?? -1;
    if (m.grade > prev) memory.bestMedals[m.deed.name] = m.grade;
  }
  persist();
}

export function totalMedalGrades() {
  return Object.values(memory.bestMedals).reduce((a, g) => a + g + 1, 0);
}
