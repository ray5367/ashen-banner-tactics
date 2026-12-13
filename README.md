[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ray5367/ashen-banner-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ray5367/ashen-banner-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# ASHEN BANNER — 36 units · 24 maps · 48 abilities · 12 commanders · 15 battles · 60 medals

**THE ONE RULE: HIGH GROUND DOUBLES EVERY SHOT — CLIMB, THEN FIRE.**

`DMG 30 = BASE 10 × HEIGHT ×2 × FLANK ×1.5`

A turn-based tactics game about one argument: who owns the hill.
Three banners — Ember (yours), the Ashen Host, the Gilded Covenant —
fight over ash-choked battlefields where every shot fired downhill
doubles, flanks multiply by 1.5, cover halves ranged fire, and
shooting uphill costs you 15% accuracy. The damage preview shows the
full arithmetic before you commit, and every miss explains itself.

## The scope, counted from the content tables

- **36 units** — 12 classes (Spearman, Archer, Knight, Pyromancer,
  Cleric, Scout, Crossbowman, Paladin, Warlock, Engineer, Berserker,
  Banneret) × 3 banners, each with HP / move / range / damage / speed
  and a tactics line.
- **48 abilities** — 4 per class: strikes, volleys, heals, wards,
  pushes, burns, rallies and cover-ignoring snipes, all on cooldowns.
- **24 named maps** — seeded battlefields (Cinderford Crossing, The
  Banner Stairs, Gallows Hill, Where Banners End…) whose ridges,
  bowls, steps and slopes decide where the high ground gathers.
- **12 enemy commanders** — Mara Vane the Ash Widow, Tollmaster Greed,
  the Ash King… each with a second phase at half health.
- **15 campaign battles in 3 acts**, plus Skirmish, Siege (hold the
  banner-point 8 rounds), Ambush, Duel and Endless Ash — **6 modes**.
- **60 medals** — 15 deeds × 4 grades (Bronze, Silver, Gold, Ember).
- **8 terrains** — ash plain, old road, cinderwood, broken ruin,
  ember hill, ash cliff, black river, deep ash — with height, cover
  and move costs painted onto the grid.

## How a battle plays

Initiative order runs down the portrait strip at the top. On your
soldier's activation: click a blue tile to walk, click a red enemy to
strike, or arm one of four abilities (keys 1–4) and pick a target.
The side panel shows the selected soldier, the exact damage formula
and hit chance for the hovered enemy, a **nearest-threat** warning
naming who reaches whom next turn (and whether it is lethal), and
the battle log. Enemy commanders climb before they fire, flank when
they can, and mend their wounded.

Win and the results ledger breaks your score down by source, grades
it S/A/B/C/D, counts medals, and names the cost. Lose and the
why-you-died panel names the killer, the round and the margin.
**R = instant restart**, always. And **THE BANNER REMEMBERS** every
fallen soldier by name, across battles and reloads.

## Controls

Mouse: click to move / strike / target. Keys: 1–6 modes on the title,
1–4 abilities, arrows/WASD move the cursor, Enter confirm, Space end
turn, C codex, R instant restart, M mute. All sound is synthesised
live with WebAudio — war drums, horns, fire — no audio files.

## Run it

```sh
node serve.ts          # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in build
```

Static files only, no build step, no network: `game/index.html` plus
ES modules under `game/src/`, one job per file — `content/` (the
tables the scope is counted from), `sim/` (battlefield, pathing,
combat math, enemy AI, battle state), `render/` (palette, terrain,
soldier sprites, title vista), `ui/` (title, battle, codex, campaign,
results ledger), `feel/` (damage floaters, nearest threat), `audio/`
(synth), `memory/` (the banner remembers), `shots/` (deterministic
screenshot staging via `?shot=1..4`).

MIT licensed. Built for the make.fun best turn-based tactics bounty.
