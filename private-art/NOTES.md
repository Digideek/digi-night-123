# Private notes (not in the game folder, so not on the live site)

## The Crystal (qz forms) — build b176, Dec 4

What Isaac asked for: a Clear Slime that turns down every element becomes a Crystal at level 25. Nobody should know it
exists until they get there: no egg, never pickable, never in the wild, never in the news or patch notes. Only a
secret badge ("Hidden Facet") once you reach it.

- **When:** still Clear at level 25, the moment it gets there (b177: no time wait, unlike other final forms' 30 minutes). Not in
  Night Siege (there you pick your element before the run). `js/net/progression.js`, the Clear block.
- **Which:** one of 36 looks at random, each 1 in 36: forms Pure, Rising, Veined, Crowned, Spired, Starlit x colours
  Amethyst, Clear Quartz, Rose Quartz, Citrine, Emerald, Sapphire. Ids `qz` + form letter (a-f) + colour number (1-6).
  `js/qz-line.js`. Sheets: `private-art/crystal/crystal_line.py <game folder>` (needs `crystal_round2.py`,
  `crystal_concepts.py` beside it). Concept sheets: `crystal_concepts.py`, `crystal_round2.py ... grid`.
- **Look:** clear jelly on the bottom phasing into faceted quartz on top, an amethyst-style crest of points growing out,
  more points sprouting, a ring of shards turning round it (Shard Halo + Amethyst Crest, Isaac's pick).
- **Moves:** keeps the Clear Slime's physical moves (Body Slam, Quickstep, Rebound, Flurry, Weak Spot) and learns three
  special ones the moment it turns (`js/clear-moves.js` QZ_MOVES, drawn in `js/clear-fx.js`):
  Meteor Rain (strike: crystals fall and shatter), Crystal Gleam (beam: rainbow ray), Shard Halo (orbit: spinning shards).
- **Hidden gift:** reflects elemental special attacks (never physical) back at whoever fired them
  (`js/net/mission-sim.js` `_qzReflect`). Chance 8% + 0.17% per Luck point, max 25%. Reflected damage: half the hit
  + 0.5% per Intelligence point, max the whole hit. "REFLECT!" float, mirror flash, prism streak back.
- **Balance (Isaac: worth it, not unfair, a viable build if built right):** base health and damage 5% under an average
  final form. Strength for the physical moves, Intelligence for the Crystal moves and reflected damage, Luck for the
  reflect chance.
- **Test:** `node private-art/qz-test.js` (kept out of the game folder; run it with the others).
- **Caveat:** the game's code (qz-line.js etc.) has to contain it, so someone reading the code could find it; names and
  comments are kept plain.
