# Slime Time 17z33: what's new and what to try

## What changed

### b226 (Dec 5) - A small dash
- Shift on PC: a short dash (3.4x speed for 0.12 s, about 60 px extra), 1.1 s cooldown. Goes the way you're moving, else aiming, else facing. Works online (guests predict it). Shows in the controls bar.
- Fixed: holding Shift could leave a movement key stuck (W vs w).

### b225 (Dec 5) - Castles are the shops
- Where you have a castle (Survival and the open modes, Night Siege), Old Glop's walking stall is gone: shop at your castle with E. Story and freelancing keep Old Glop.
- Every lord's castle you take becomes a shop too, each with its own stock (new every 3 minutes).
- Night Siege castle sells followers for goo: Seedling 8, Squire 18, Knight 34, +4 each time. Needs open horde slots; level-up picks offer horde slots in Night Siege again.
- A wall spot, or a smashed egg right by you, still comes first on E.

### b224 (Dec 5) - Every thing on the map answers elements
- Isaac: enemies too, and bushes, rocks, flowers, everything an element could act on; the whole world interactive.
- world.js: PROP_CLASS (tree, plant, wood, rock, crystal, machine; grass and flowers as 'meadow', keyed m+tile) and PROPFX class x element -> state and seconds (plant: burn, corrode, frost, scorch, bare, moss, bloom, wither; wood; rock: hot, molten, frost, wet, etched, scorch, moss, glint, shadow; crystal: charged...; machine: fizz in water, charged, rust, frost, scorch...; meadow: scorch, frost, wilt, flutter, lush, bloom). Shared undoings: fire thaws frost; water/ice douse a fire (charred) and cool hot/molten; light/dark cancel. A burnt or eaten bush or patch is 'gone' 90 s then grows back; trees as before. fxTarget(tx, ty); props carry xk.
- mission-sim.js _treeShot/_treeArea/_treeHit use fxTarget (meadow flag in the fx). wild-moves-sim.js: enemy shots of an element in flight and their landings act on the world too. game.js drawPropFx: one drawing by state for all non-tree things (tinted outline, flames, drips, frost, sparks, glints, glow, shrink/grow); hit puffs placed by class. Checked in a browser.

### b223 (Dec 5) - Poisoned enemies glow green
- Isaac: poisoned enemies only had a green circle under them; make them glow green, an aura.
- game.js drawPoisonGlow(en, mul, over): stepped green ellipses round the whole sprite (sized like the infected glow, plagueSize), pulsing, under it; a faint green light over it. The small disc in drawEnemyStatus went; the bubbles stay. Checked in a browser.

### b222 (Dec 5) - Egg repair cost climbs
- Isaac: egg repairs were too cheap to matter (he had ~200); start at 25 and add 15 every time you repair one.
- data.js SIEGE.nest repairCost 25, repairStep 15, repairPerNight 0 (was 60 + 20 a night held). siege-sim.js _siegeRepairCost = repairCost + repairStep x eggs rebuilt this run (siege.repairs, counted in _siegeRepair). Test updated.

### b221 (Dec 5) - Goo Coins as goo
- Isaac: the coins should look like goo: green, translucent, a little gooey, not gold coins.
- New scripts/art/make_goo_coins.py writes assets/items/pickups/bits_0..2.png (28x28): a green see-through blob, darker rim, lit top-left, a wet highlight, a bubble and a little drip; squat, round, tall across the frames (pickup-art.js plays 0,1,2,1, so it wobbles). pickup-art.js bits glow green; the '+N Drops' number green. The same picture shows wherever the coin icon is used.

### b220 (Dec 5) - Trees react to elements
- Isaac: the environment should react to every element (acid breaks a tree down and it falls; fire catches; ice frosts and thaws; water nothing; all the others too).
- world.js TREEFX + treeHit(tx, ty, el, at, roll) / treeFxOf(key): burn 6 s then charred 170 s (magma: then falls); poison corrode 7 s (-1.5 s a hit) then falls; ice frost 12 s from the last hit (fire thaws it); water/ice put a fire out (charred); lightning scorch 60 s, 25% ignites; wind bare 14 s; earth moss 40 s; light bloom 18 s (clears wither); dark wither 24 s (clears bloom). Falls use the existing felled trees (log, stump, regrow). Same hit twice counts once (host and guests agree).
- mission-sim.js: _treeShot (a player's shot of an element, once a tree a shot, in _updateBullets), _treeArea (a player's blast, in _explode), _treeHit emits fx 'tree'; game.js livingEvent applies it for guests and puffs the element's colours; drawTreeFx draws each state (tinted copies of the tree itself via sprites.propBox, flames, drips and lean, icicles, scorch streak, bare branches, vines, blossoms, grey droop). Checked in a browser for every element.

### b219 (Dec 5) - AGI and movement speed
- Isaac: raising AGI should very slightly raise movement speed; and a skill card that raises movement speed.
- data.js STAT_PICKS agiSpeed 0.004, agiSpeedMax 0.15; mission-sim.js _stats: speedMul x (1 + min(max, (AGI-1) x agiSpeed)). ro-stats.js AGI text mentions it. The card already existed (Fleet Foot, skill-tree.js PASSIVES 'fl', dealt with the other passive cards); raised to +4% a level (3%). Test: agi-speed-test.js.

### b218 (Dec 5) - Faster on your own goo
- Isaac: going over your own slime trail should make you move faster.
- data.js GOO_SPEED { mul 1.3, minAge 0.6, maxAge 6, step 14, max 60, r by stage (ground-fx TRAIL_R) }. mission-sim.js: _layGoo keeps where your slime has been (host side; not in the snapshot); _onOwnGoo: on a point at least 0.6 s old and under 6 s, within the trail's width; _moveKeeper speed x1.3 and p.onGoo. online.js moveOnce: a guest's screen keeps the same trail so its prediction matches. Test: goo-speed-test.js.

### b217 (Dec 5) - Trail drawn over ground marks
- Isaac: going over burnt spots, the slime trail goes under them; it should always be on top of what the slime passes over.
- game.js ground pass: groundFx.drawUnder (trail) and drawDebris now come after drawScorch, drawNestBed, drawPatches and attackFx.drawGround (lasting move marks); the warning rings still go last.

### b216 (Dec 5) - Stat picks show the moves they help
- Isaac: hovering a stat pick should show the moves it does something for (an INT move under INT, a physical attack under STR); nothing shown = it does nothing for your moves.
- game.js statHelps(stat): your moves (equipped, or learned), each physical (def.type arc or def.phys, as mission-sim uses for damage and cooldown) or special: STR physical damage; AGI physical speed; DEX physical speed and a little damage, special cast speed; INT special damage and cast speed; LUK crits on all; VIT none. A popover under the pick on hover, focus or pad focus (style.css .lu-stat-moves); nothing when it helps none. Checked in a browser.

### b215 (Dec 5) - Walls build again
- Isaac: in Night Siege the walls won't go up no matter how much goo; hold E does nothing.
- The cause: the wall spots (ring rx 124, ry 92) are inside the egg-repair reach (130 from the nest). With any egg smashed, interactNow sent E to tryNestRepair first and returned, so the wall never started (and the repair failed quietly without Drops). game.js: the wall spot comes first in interactNow and the on-screen action; the egg label hides at a spot. Reproduced in a browser with a smashed egg and no Drops: b214 builds nothing, b215 builds the wall.

### b214 (Dec 5) - Emperor at 28
- Isaac: the Emperor can stay at level 28. evo-hardmode.js King gate minLevel back to 28 (b213 had 25). Morphs: 5, 10, 15, 20, 28.

### b213 (Dec 5) - Morphs every five levels
- Isaac: the first three morphs come quick; make them five levels apart, every time.
- evo-hardmode.js STAGE_GATES minLevel: Seedling I 5 (3), Seedling II 10 (8), Knight 15 (14), Warden/Baron 20, King 25 (28), Emperor 30 (36), Emperor+ 35 (45). No standard route's own level is above these, so morphs land on 5, 10, 15, 20, 25; the King-to-Emperor 30-minute rule stays. Checked six lines.

### b212 (Dec 5) - Night Siege faster
- Isaac: Night Siege is too slow (no real danger until night 4); faster paced, more engaging, you have to try harder.
- data.js SIEGE: dayLen 150 (182); waveEvery 3.5 (5), base 4 (3), perNight 2.5 (1.5), max 22 (14), cap 90 (70); bossEvery 2 (3); raidChance 0.3 (0.2), still from night 2. dwarves: hp 40..1050 (30..900), dmg 8..52 (6..46), xp and level up to match, crossbows and hammers earlier in the mix, day scouts every 2.4 s (3.2), cap 6 (4), +2 a night (+1), max 14 (10).
- Tests updated to read these rather than the old numbers (day-seasons, modes, siege-nights: the first boss night is bossEvery; day scouts aside at dawn).

### b211 (Dec 5) - Trails grow with the slime
- Isaac: the element goo trail should get progressively bigger as the slime morphs; a big slime's trail looks tiny.
- ground-fx.js: TRAIL_R by stage 9, 13, 19, 27, 36, 46 (was 11 to 26, against bodies of 20 to 104 now); splats spaced by size; more and bigger droplets on big ones; the ribbon joins over a longer gap; a big one flattens a wider path of grass. Checked in a browser: Seedling vs Knight.

### b210 (Dec 5) - Spires call nest guards
- Isaac: in Night Siege the spires do nothing; make them summon a small slime that protects the eggs.
- data.js SIEGE.nest: guardMax 4, guardLeash 170, guardReach 320, guardHp 1.4, guardHpPerNight 0.5. siege-sim.js _siegeGuard: a CPU slime of one of the nest's kinds, health and move level by night, c.guard = the nest; siege.guard event; _siegeGuardFull. progression.js prop.use: in Night Siege a spire calls a guard instead of the gamble; with the nest full it says so and the spire stays for later. mission-sim.js _moveCpu/_cpuTarget: a guard treats the nest as its keeper (leash and reach from the eggs). game.js toast; modes-ui.js card. Test: siege-guard-test.js.

### b209 (Dec 5) - Split cards dressed in their elements
- Isaac: at the water/ice (etc.) choice, make the two boxes different (one covered in ice, one in water) so it's obvious and not picked by accident; for all elements.
- game.js: at the split, each of the two cards is wrapped in .lu-el .lu-el-<element> (is-stay / is-turn) with a tag under it (STAY WATER, doubles down / BECOME ICE, turns you into Nimb). The banner's leftover 'JOB LEVEL' now reads 'LEVEL'.
- style.css: .lu-el frame per element (gradient, border, glow pulse), a crest along its top (::before) and a moving pattern over it (::after) for all ten: water, ice, fire, magma, earth, poison, wind, lightning, light, dark. The BECOME tag pulses. Reduced motion: still.

### b208 (Dec 5) - Full is full
- Isaac: a full slime keeps eating and swaps pieces out; once it has its max (1 for the little one, 2 the next...) it shouldn't eat any more.
- ground-fx.js drawDebris: the pick-up needs room(id) again (what it holds plus what is flying in, against its stage's number); a full slime rolls over debris until a piece has dissolved (BELLY_LIFE, 60 s). (The oldest still dissolves early if it morphs into a form that holds fewer.)

### b207 (Dec 5) - Debris size limit
- Isaac: a Toxic Zimi Seedling swallowed a stick that stuck out of it, turning. He chose the size limit.
- ground-fx.js: DEB_SIZE per kind (0 small: pebble, petal, acorn, ember, icechip, chip, bolt; 1 medium: leaf, shell, pinecone, crystal; 2 large: twig, bone, reed); fits(s, kind): size <= the stage's hold - 1 (Seedling 0, Squire 1, Knight+ 2). The pick-up skips what doesn't fit (it stays on the ground). Test: belly-cap-test.js.

### b206 (Dec 5) - More gel
- Isaac: do it even more, like a reverse water drop: the liquid stays low, egg-shaped going up, flattening back out coming down.
- make_slimes.py sag: the drop 0.40*air of its height (was 0.17), a round full drop (sqrt profile), the base drawn in to meet it (0.30), the top narrowed (0.30, from a quarter up): bottom-heavy egg. Small ones lifted in the frame enough for the drop. 52 sheets redrawn; dedupe re-run. Video gel-hop-2.mp4 (second half at half speed).

### b205 (Dec 5) - Gel in the air
- Isaac: the flat-bottomed body (Morbolm, Morborus) stays flat even airborne; make it move like liquid/gel when it jumps. And send a video.
- make_slimes.py render: OPT sag (build_game.py sets it for body 3, Melty Ooze). Airborne amount from the same beats as sprites.js hopAt (small: HOP_T air phase; giant: max(0, sin(2pi p - 2.2)) * 0.9); the base pulls in (pinch 0.38*air below t .32) and the bottom hangs in a round drop (0.17*air of its height); giants get room under them. 52 slimes redrawn (all looks). Video: gel-hop.mp4 (Morbi, Morb, Morbolm, Morborus walking, game hop lift). Re-ran scripts/art/dedupe_sheets.py: the rebuild wrote back swirled-look copies; they're shared again via sheet-same.js.

### b204 (Dec 5) - Belogon's coils
- Isaac: the tesla coils look a little weird: shrink them, make them look better, askew, leaning out from each other.
- flair.py tesla_rods: drawn along a tilted axis (0.42 rad outward each), about 60% the size: two insulator rings, a copper winding on a dark core, a cap, a polished ball with sparks; the forked bolt arcs between the balls. Sheet redrawn.

### b203 (Dec 5) - Flair round 2
- Isaac: Molten Whimorus/Flumomar look the same as the fire ones (molten more rocky, fire more vapid and flamey); Belogon's rods weird (more pixels, more stylized); Halmorus's boulders look like a different animation (more pixels, more real, more diverse).
- flair.py: FINE (2 sheet px an art pixel) for these six; a skin layer painted on the body only (faded lower down, the face left clear). wisp_flames (Flumomar: six see-through wispy tongues, embers), lava_crown + _crust (Molten Flumomar: basalt spires with glowing cracks, lava dribble, smoke, a crust of rock plates with lava seams), flame_horns (Whimorus: ridged obsidian horns wreathed in flame; shortened to fit the frame), rock_horns + _crust (Molten Whimorus: stacked cracked-rock horns with lava seams), tesla_rods (Belogon: insulator discs, copper coil, shiny spheres, sparks, a forked arc drawn over its glow), boulders (Halmorus: five faceted stones of granite/sandstone/basalt with speckle or strata, cracks, dithered moss, pebbles, sprout). Six sheets redrawn.

### b202 (Dec 5) - Emperor flair
- Isaac: the new Emperors look good but cookie-cutter; add artistic flair.
- New scripts/art/slimes/flair.py: a feature per id, drawn on every idle and walk frame (build_game.py calls FL.apply after M.render), anchored to that frame's body top (solid pixels, ignoring sparkles above) so it rides the hop, phased by frame so it loops; 3 sheet px an art pixel, ink outline, a no-outline layer for glows/ooze. Flame crest, obsidian horns (hot for Molten), conductor rods + flickering arc, toxic ooze (kept on the body) + popping bubbles, spore toadstools, smoke vents, mossy boulders + sprout, geodes with a glint, sapling with a falling leaf, stone ridge, thorn crown + dark wisps, floating halo + rays. 14 sheets redrawn (all looks).

### b201 (Dec 5) - Debris on touch
- Isaac: picking up debris needs the exact spot and a wait; touching it should suck it up, no matter what.
- ground-fx.js drawDebris: reach = the body as drawn (half its width, kept in cur[id].a by drawBelly, carried across frames) or its size, plus 10 px for the bit; a flatter ellipse (dy x1.3, was x2). No room() check: it always takes it, and drawBelly dissolves the oldest past the stage's cap (all of them, not just one). Checked in a browser: Squire 2, Knight 3+, picked on touch while walking.

### b200 (Dec 5) - Debris by stage
- Isaac: every form only ever picks up one piece of debris; Seedling holds one, each bigger stage more.
- ground-fx.js: the bug: slime() rebuilt cur[id] every frame without cap, and drawDebris (the pick-up, room()) runs before drawBelly sets cap, so room() always saw 1. cur[id] now carries form and cap. New STAGE_CAP by move stage: Seedling 1, Squire 2, Knight 3, Baron 4, King 5, Emperor 6 (stageCap); bits shrink (down to half) when the stage holds more than the body fits at full size. Test: belly-cap-test.js.

### b199 (Dec 5) - One level; ice sheets
- Isaac: two level bars over the slime; skill level-ups already give stat picks, so one level system, one bar, one XP. And ice over a lake looked like squares; make it grow over naturally.
- data.js KEEPER_LEVEL.one, statEvery 2. mission-sim.js: _keeperXp hands off to _oneLevel (Base level = level, its XP = the level's XP, no keeper.level events); _tryLevel wraps _tryLevel0 and syncs; the Base level's stat growth (levelBonus) counts _statLevel = one point every 2 levels, about the old Base pace (it needed 7x XP). game.js: no violet Base bar, the summary shows one Level tile. On-screen 'Job level'/'Job Lv' now 'Level'/'Lv' (game.js, index.html, tour, badges, daily, boards, data, skill-tree). Test: one-level-test.js; fan-test wording.
- world.js chunk baker: frozen water is water under the ice for the shores; ice is per art pixel (code 5): frozen tiles blurred like the shores, against a threshold shaken by two world-space noises, so it spreads in round sheets with ragged frosty edges; painted in world space (cloudy/clear patches, hairline cracks, white rim, glints, ink at the bank); slush on open water just outside it; water pixels on a frozen tile repainted as water. Winter-frozen lakes get the same look.

### b198 (Dec 5) - New Emperors
- Isaac: "create the new final forms of the slimes that didn't have their final forms".
- branches.js NEW_EMP (before the Molten block): 12 Kings with no own-element Emperor get one, cloned from an Emperor of their element (stats, moves, tree data), named in the line's style, King's colours, no further morphs, noWild. The King gets a standard (its usual conditions, priority one under) and a fallback route to it; its old routes stay for slimes free to change element. The two fire ones get Molten versions (flumomar_mg, whimorus_mg) through the Molten block. D.NEW_EMPERORS.
  flumoom->Flumomar, whimolm->Whimorus, beloom->Belogon, zumboom->Zumbomar, zimoom->Zimomar, embaro->Embogon, halmolm->Halmorus, nimbolm->Nimbomar, lumoom->Lumogon, brimolm->Brimogon, shiloom->Shilomar, morbolm->Morborus.
- Art: species.json entries (the King's body, eyes, mouth and line; Emperor, legendary) and sheets drawn with build_game.py (all looks). Own-route fill now prefers the form's own family (Embolm -> Embomar). Test: egg-element-lock-test.js checks all 12.

### b197 (Dec 5) - Morph scene picture
- Isaac: blinking ice slime didn't happen offline (b195); he'll try online in the browser. Morphing into Toxic Zimin Squire showed a silhouetted egg the whole scene.
- evo-cine.js bakes both pictures once at start; a sheet not loaded yet baked as the loading egg. start() takes opts.ready/opts.height; draw() re-bakes a side as soon as its sheet is ready (and keeps asking for it). game.js passes ready (atlasRec && speciesReady) and evoFormHeight. Checked in a browser: zimin -> zimin_tx, not ready at start, shows Toxic Zimin.
- Isaac: every element should grow as far as any other. With eggs locked to their element, poison topped out at its King (Zimoom) and 21 other forms below Emperor only had routes into other elements. branches.js now gives each such form a route (standard + fallback, its usual conditions) to a slime of its own element one stage up (D.OWN_ROUTES lists them). An Emperor with no route in its element stays (progression.js), no crossing at the top. Test: every element egg reaches an Emperor of its element; no egg slime ever leaves its element.

### b196 (Dec 5) - Element eggs keep their element
- Isaac: water egg went to a nature slime then a toxic one; "if I choose a water egg, it should be just water... unless that's the only way to get there". Clear start still branches.
- progression.js: hatch records p.startEgg (respawns keep it). New _eggLocked(p) (non-CPU, started from a non-clear egg). _pickEvo wrapper: if locked or past the split (branchDone), a route to another element is swapped for the best route of the slime's own element it qualifies for, or it waits; only a form with no route in its element at all takes the other one (seven late forms, e.g. lumoom, zimoom, blimar).
- branches.js splitDue: no split cards for an element egg.
- Test: scripts/egg-element-lock-test.js (24 eggs, 288 slimes, 1155 morphs).

### b195 (Dec 5) - Draw log
- Isaac: the sprite check page draws everything fine on his PC (no row blinks), but in the game and on the title screen ice slimes still blink (water and clear don't). So the pictures and drawCreature are fine there; the game or title either skips drawing them sometimes, or something around them hides them.
- sprites.js drawCreature reports each draw (or a not-yet-loaded placeholder) to DBH.drawLog when it's on. sprite-check.js ?drawlog: a readout over the real game: per slime, draws in the last second, anim + frame, BLANK if the picture is empty, scale, squash, bob, alpha, blend mode, 2D/GL, NaN!; and the last picture of up to 8 slimes, live. New start-draw-log.bat (host-game.js --page drawlog).

### b194 (Dec 5) - Sprite check: rows drawn six ways
- Isaac (second video, title screen on b192/b193): the small background chase slimes blink out too, so it isn't big sheets. All 1256 look sheets (_d/_c/_cd/_s, through SHEET_SAME) checked: no blank frames, no size mismatches. Still can't make it happen here.
- sprite-check.js: under the four boxes, rows of six slimes (zima, plub, mell, bolb, nimbor, the one asked for) drawn A as the game hops them, B flipped, C at half size, D walk frames with no hop, E standing, F the walk frame pictures by hand (marked EMPTY if blank). The rows that blink on his PC say which step loses them.

### b193 (Dec 5) - No CATCH mark in Night Siege
- Isaac: the catch option still hovers over the dwarves in Night Siege; get rid of anything to do with catching there.
- b188 stopped the host's catching; the screen's older capture check (game.js captureEligible, used by the CATCH mark over foes once enough of a kind are beaten, the Catch prompt and the capture button) didn't ask the mode. Now it says no in siege and for any dwarf, and captureTarget returns nothing in siege. Checked in a live siege run with the charge ready: the old code drew CATCH 70 times over three dwarves, the new one 0.
- siege-nocapture-test.js checks it.

### b192 (Dec 5) - Big slime frames cut without the GPU; sprite check page
- Isaac: still vanishing through every jump after b190, and big slimes on the title screen too; small ones never. So not GPU memory (b190's guess; that change stays, it's still a real leak). The title draws on a plain 2D canvas and the game through WebGL, and both lose it: the frames themselves must come out blank on his machine.
- sprites.js sliceAtlas: the sheet is drawn once to a willReadFrequently (memory) canvas and each frame is copied out with getImageData/putImageData, not drawImage from a ~4000 px wide picture. A frame that comes out empty is counted (DBH.spriteCheck) and cut the old way.
- New js/sprite-check.js: index.html?check=<form> shows the form four ways (the game's frames, the old cut, the game's hop drawing, the raw sheet) with the GPU name and empty-frame counts. New start-sprite-check.bat (host-game.js --page check=nimbor). sprites._frames(id) exposed for it.

### b191 (Dec 5) - Size grows stage by stage
- Isaac: Nimbor (a Baron) looked like a final form; start small and grow a little each stage, only the final form at Nimbor's size.
- sprites.js stageFit in pickOfficialScale: each stage has its height on screen (STAGE_H: Seedling 20, Squire 28, Knight 42, Baron/Warden 60, King 80, Emperor and Emperor+ 104 = Nimbor's old 104). A slime keeps a quarter of its own difference from its stage's old usual height (STAGE_NOW, measured; STAGE_KEEP 0.25), so a stage still varies a little. Custom sheets (lords, Crystals, Brood Mother) are left as they were. Before: Barons stood ~99, Kings ~69, Emperors ~120.
- Body size for bumping follows the picture (bodyRadius), so Barons are a bit smaller to hit now, Kings a bit bigger.

### b190 (Dec 5) - GPU textures freed; blank frames retried
- Isaac (video, Night Siege, day 3): his big ice slime vanished for most of each hop while walking; its name and bars stayed. Every frame draws fine on its own (checked every ice slime, plain and hit-flash), in 2D and in headless WebGL; the difference is his graphics card.
- Cause (best reading): js/gl/renderer.js gave every slime frame (and every tint, hit flash, infected look) its own texture and never freed one: a canvas the game dropped kept its texture forever (only known through a WeakMap). Once the card was full, uploads failed; the out-of-memory check only runs every 0.4-1 s, so failed uploads in between were cached as empty textures and drawn as nothing for good.
- Now: every texture is listed (with a WeakRef to its canvas); every 120 frames, textures whose canvas is gone are deleted, and over 900 loaded, ones not drawn for 900 frames are freed (they reload when drawn). An upload that fails for room sweeps at once and retries, so it shows that frame. When out-of-memory is spotted, the uploads since the last check are forgotten so they reload instead of staying blank. The renderer's own textures (white, clear, circles, atlas) are never swept.
- New test: scripts/gl-sweep-test.js (a fake graphics card that runs out of room).

### b189 (Dec 5) - No spawning shut in; better pathing round obstacles
- Isaac: enemies spawn in little areas between cliffs and water they can't get out of; make them go around things to reach him.
- mission-sim.js _pocket: walks the open ground from a spot until 220 tiles are found; fewer and it's shut in (cached per tile, forgotten on map changes). _unpocket: swaps a shut-in spawn for open ground round the same centre at about the same distance (swimmers and flyers exempt). spawnEnemy uses it for spawns that pick a spot round a player: wild ones (no flags.x) and Night Siege dwarves (flags.cx/cy, passed by dwarf-sim.js and siege-sim.js). Lords on lairs, nest guards, home guards and other placed spawns stay where they're put; flags.pocketOk skips it (horde-water-test's placed followers).
- _flowField: the path map reaches 32 tiles each way (was 20), so a way round that bends past the old edge is found.
- New test: scripts/pocket-path-test.js (fails on the old code: pocket spawns, and a 60-tile wall never got round).

### b188 (Dec 5) - No capturing in Night Siege
- Isaac: you can still capture dwarves in Night Siege; take it out, it's just you and your teammates.
- horde-sim.js _hordeWhyNot: "off" in siege, so no catch spots (mission-sim.js _catchSpot) and no capture prompt or button. mission-sim.js _rollStatOffer: no horde slot card in siege. game.js: the Horde attack hint is hidden in siege.
- New test: scripts/siege-nocapture-test.js.

### b187 (Dec 5) - The element split is two level-up cards
- Isaac: at level 5, two moves, a water move or an ice move; water keeps you water (no more ice moves), ice turns you into the ice slime (only ice moves). All five pairs; replaces the Baron split.
- data.js BRANCH.atPick. branches.js splitDue/splitOffer/splitMoves: from CLEAR.level, a player's base-element slime before the Baron gets two cards: a move only its element has, and one only the partner has (fire/magma share fire's moves: two different fire moves). The partner's slime is at the same stage of its line (sameStage). The old Baron split (branchDue) is now only for CPU slimes.
- mission-sim.js _rollOffer: the split's cards come first; splitOffer in the snapshot. progression.js _splitPick (from skill.add): go = _applyForm to the partner's slime, old-element moves removed with their points refunded (its free starter excepted), eggForm set; stay = devoted. Emits branch.picked (opens the egg, toast) and skill.add. A reroll deals a new split.
- online.js: the split's cards go straight to the host. game.js: the cards are titled "WATER OR ICE?" with a line under each saying what it does. css .lu-split.
- New test: scripts/split-cards-test.js; branch-test.js now tests the CPU Baron split.

### b186 (Dec 5) - Warp timer pauses on level-up
- Isaac: the warp (R) timer kept running out while he was on a level-up.
- mission-sim.js _updateBurst: burstLeft doesn't count down while p.choosing > 0 (the level-up pick window, solo and online).
- New test: scripts/burst-pause-test.js.

### b185 (Dec 5) - Menu pictures fit, castle sits in the ridge
- Isaac: the mode pictures overlap their banners' frames; lower the castle into the mountain silhouette so it doesn't hover.
- css/hub.css (wide menu): each mode picture sits inside its banner, under the drips, clear of the edges and the SOLO OR CO-OP tag, with rounded corners; the tag stays on top.
- title-scene.js drawHome: the home stands on the lowest point of the ridge under it, 5 px into it (was the highest point, 2 px).
- (The Dec 5 Hatchery/Duel removal was stopped at Isaac's word before shipping; this build starts from b184.)

### b184 (Dec 4) - Old checker removed
- Isaac: "Delete it." Removed scripts/validate-evo.js: it still expected the old neglect morph routes and had been failing since before b170. Not one of the tests; nothing used it.

### b183 (Dec 4) - Biome lords, profile pop-up fix
- Isaac: "start with the pop up and then move to the Biome Lords".
- profile.js: the first-time Create your profile window closes if a run starts under it (a join link, a quick start); it comes back on the title screen.
- New scripts/art/slimes/lords/lords_build.py: the eight settled lord designs (Gorgemaw r4, Rootwarden r5 acid, Bogmother r3, Sunscour, Rimefang, Cinderhorn, Overclock, Hollow King r2) as sheets with 16 breathing + 26 hop frames, quantized (690 KB for all eight), and their atlas entries.
- New js/lords.js: D.LORD_LOOKS per biome, hidden never-wild enemy/species entries, D.lordName. mission-sim.js _updateLords sets e.look; the lord still fights with the year's native numbers (balance unchanged). look goes out in the snapshot and online pack (index 23); game.js draws en.look, names the lord on its label and in the fallen toast, and puts its bar and name over its head (lastHatAnchor).
- New test: scripts/lords-test.js.

### b182 (Dec 4) - Infected slimes look infected
- Isaac: infected slimes shouldn't look the same as before; lots of different zombified looks, same size and general look, clearly infected; glowing purple with purple mist as they move.
- New js/infected-look.js: each frame image of an infected slime rotted one of six ways (rotter, glowvein, pustule, split, sprouted, melting), picked by its id, with marks placed by a seed from its kind and id. Eyes found as the best mirrored pair of small dark/bright spots and turned glowing purple or dead and clouded. Made once per frame and variant, kept in a WeakMap. Concepts: scripts/art/slimes/infected/.
- sprites.js tintCanvas: tint "plague:<type>:<id>" goes through it (plain "plague" wash kept as the fallback). game.js plagueTint (the Brood Mother keeps her own sprite), drawPlagueGlow (stepped purple glow under it, sized from crownedBox), drawPlagueMark redone as mist puffs that rise, grow and fade.
- New test: scripts/infected-look-test.js.

### b181 (Dec 4) - Level-up rerolls
- Isaac: a reroll button for the level-up picks that rerolls both the skill cards and the stat picks; you get some as you level, and the Lab sells more; a skill already taken leaves only the stats to reroll.
- data.js REROLL {start 2, every 5}; LAB Lucky Dice (stat reroll, +1 per level, max 5, 60/120/200/300/420).
- mission-sim.js _rerolls (lazy starting stock incl. Lab), +1 at every 5th job level in _tryLevel, `rerolls` in the snapshot; lab.js/mission-sim.js Lab mods know `reroll`.
- progression.js `reroll` intent: spends one, redeals whichever is still waiting (skillOffer and/or statOffer). online.js forwards it to the host.
- game.js: Reroll button (R) under the stat row, also shown in the tree view while a stat pick waits; R doesn't warp while there's something to reroll. css .lu-reroll.
- New test: scripts/reroll-test.js.

### b180 (Dec 4) - Brood Mother redrawn
- Isaac: she looked too much like Bogmother. broodmother.py mother() redone as a virus zombie: rotting purple-grey flesh, torn wounds on a glowing purple virus core (pulsing), virus veins, boils, a bloodshot glowing eye and a dead clouded one under heavy angry brows, a slack crooked jaw with broken teeth, glowing purple ooze running and pooling, spiked virus particles drifting round her. No egg sacs or spore stalks.

### b179 (Dec 4) - Blight Fall reworked, the Brood Mother
- No count limit and no clock (dur 1e9): the run only ends the usual way, everyone down. Removed loseAt / loseShare / minWild and the runOver "blight".
- Never before WORLD_EVENTS.blight.minTime (420 s): the together pick swaps it for another kind if it would come earlier.
- The Blight biome (biomes.js DEFS.blight, special: never native, never a home or side; colour #9a40e0 in game.js / turf.js / home-ui.js; skipped as a raid source in home-sim.js and in faction trust): every landEvery (3) s each Blight slime turns its cell to the Blight (start zone spared, cells remembered), and a healthy wild slime on Blight land catches it landCatch (8%) of the time. On a win the cells go back (war.flip). wev.state blight { n, land }; the chip shows infected and land.
- The Brood Mother (js/broodmother.js, enemy "broodmother" on muboom's numbers, noWild, spawned with paidOk): her own sheet, scripts/art/slimes/lords/broodmother.py (16 breathing frames with swelling egg sacs and pulsing spore bulbs, a heavy 26-frame hop; palette PNG, 120 KB).
- rally-test updated (land turns and comes back, no game over, never before 7 minutes, she is never wild); world-events-test keeps its friends'-schedule check on the other three kinds.

### b178 (Dec 4) - Survival with friends
- Blight Fall (event-sim.js kind "blight", data.js WORLD_EVENTS.blight): never on the solo roll, only on the together schedule (2+ keepers). A Blight Mother (King; an Emperor from 20 min when one can be had; infected, x5 health, x1.3 damage, x1.5 size) lands with a brood of 8 infected. Blight slimes puff spores every 9-14 s, infecting the nearest healthy wild slime within 240 60% of the time (no plague cap); a newly caught one spreads only after 20 s. Won when every Blight slime is dead (the Mother's death alone doesn't end it); pay x1.5. Lost when 50 are alive, or 55% of the wild slimes (with 30+ about): runOver reason "blight" for everyone. wev.state carries blight { n, max, share }; world-events.js shows a meter.
- js/net/rally-sim.js (new; data.js RALLY; Survival with 2+ keepers): Most Wanted (every 60 s the leader by level then KOs; snapshot wanted; minimap ring and a MOST WANTED tag; price 200 + 40 a minute on top, max 1500, paid through modes-sim _bountyOnKo), Sky Cache (first at 4-7 min, then every 6-9 min, at the keepers' middle, 15 s warning and minimap mark; a gold chest flagged sky: +250-400 Drops and half a level of XP on top; rally.cache.won to all), turf news (every 10 s from _domCensus: a side passing 25/50/75% or wiped out, with its keepers' names), truce (while a world event is live _pvpFoes is false). Installed last in mission-sim.js (it wraps _bountyOnKo, _pvpFoes, _takeChest).
- game.js rallyEvent toasts; scripts/rally-test.js (new).

### b177 (Dec 4) - Under the hood
- A small change, noted in private-art/NOTES.md.

### b176 (Dec 4) - Under the hood
- Not described here on purpose: see private-art/NOTES.md (outside the game folder). Its test is private-art/qz-test.js.

### b175 (Dec 4) - Clear Slime physical moves
- js/clear-moves.js (new): Body Slam (arc, wide and heavy, big knockback), Quickstep (beam: a dash through a line), Rebound (chain: bounces enemy to enemy), Flurry (arc, rapid jabs, cooldown 0.42 down to 0.19 s). All def.phys (Strength's physMul and physCdMul, as claws), no element, no forks: D.moveChain offers them to element "none" (the Clear Slime) from the start, slot special. Learned ones stay after taking an element.
- Weak Spot: skill-tree.js CLEAR_PASSIVES "ws", offered only with skills["#cl"] (mission-sim _stampSkills marks a Clear Slime); in _roll every CLEAR_MOVES.weakSpotEvery(level) hits (8 at Lv 1 down to 3 at Lv 10) is a sure critical, fx crit with ws, "WEAK SPOT!" float.
- js/clear-fx.js (new): their own looks, hooked in front of sig-fx and the swing drawer like metal-fx.js: Body Slam lunge, squash and shockwave crescent with dust; Flurry gel pokes; Quickstep afterimages and a white cut; Rebound jelly ball hopping in arcs with rings; Weak Spot white-gold crack burst. moves-gallery.html has a Clear row.
- scripts/clear-moves-test.js (new).

### b174 (Dec 4) - Level-only morphing
- js/evo-hardmode.js LEVEL_ONLY: a morph needs the level of the stage it leaves (Squire at 3, Knight at 8, Baron at 14, King at 20, Emperor at 28; 18 out of Warden, 36 out of Emperor into the rare Emperor+ forms) and the route's own level. Health (minHpRatio), time in the form (minFormTime), run time (minRunTime) and the hidden stat caps (evo-stat-gates) no longer count. One clock stays: King to Emperor (the final form) needs FINAL_RUN_TIME = 1800 s (30 min) of run, was 60 min; no other stage waits on time.
- js/rarity.js: ordinary routes (standard, fallback, recover) skip the hidden rarity extras (mood, hour, bond...) when level-only is on; they used to block e.g. Plubar from morphing at all on level. Special routes keep their own requirement (knockouts of a kind, getting knocked out, items, partner, holds, secret mood or hour) on top of level, so variety and secrets stay.
- species-catalog.js branchProgress no longer counts health toward the morph progress bar.
- levels-test: an Emperor needs 30 minutes of run, and no other morph waits on the clock.
- Timing: a headless bot run was tried to time the levels, but the bot could not fight well enough (it stayed level 1), so no timing numbers yet.

### b173 (Dec 4) - Volmar, Flumum, Zumbor and Marbor reachable again
- Their only routes were the miserable-slime ('neglect') routes removed in b170. Each now has a plague-scarred route (kind dark, priority 72, so it beats that Knight's other dark route) from its own line's Knight: volm -> Volmar, fluma -> Flumum, zumb -> Zumbor, marb -> Marbor. Needs: 12 Plague-attribute knockouts, knocked out at least twice, 8 s fighting on at low health (Desperation), plus the usual level and health (hard mode puts the Knight to Baron step around level 16).
- scripts/plague-route-test.js (new): each route opens, and stays shut if any one of the needs is missing; a clean run still takes the usual route.
- scripts/validate-evo.js knows about js/sheet-same.js, so the sheets deleted in b171 don't show as missing.

### b172 (Dec 4) - Horde attack hint
- index.html prompt bar: the click hint (data-glyph="send") was still labelled "Send partner" from the partner days; it now reads "Horde attack", since clicking a wild slime sends your horde at it (b90).

### b171 (Dec 4) - Duplicates cleaned up
- Pictures: 60 sprite sheets and egg pictures that were byte-for-byte copies of another file are deleted (about 2 MB). js/sheet-same.js (new, made by scripts/art/dedupe_sheets.py) tells js/sprites.js loadImage which kept file to load instead. Re-run that script after regenerating art, since the art scripts write the copies back.
- Slimes that share one sheet (and so look the same): Belol, Brimum, Fluman and Mubol; Belum and Flumum. The Clear Slime's see-through, debris and swirl looks were all the same as its plain sheet. Egg 8 and 9 had a second copy as _p0.
- Code: seven mood functions in js/rarity.js (deriveMood, moodOf, onFarmCycle, scheduleWindows, noteBudHit, noteFaintSignal, normalizeDiscoveries) had become word-for-word copies of js/net/rarity-sim.js once happiness was gone; rarity.js now uses the host's ones. net/rarity-sim.js now loads before rarity.js in index.html.
- Leftovers removed: the farm's hunger, joy and training settings in data.js (fullnessDecayPerSec 0.85, hungerDrainMult, careMistake*, exitHungerPrompt, petJoy, trainJoy, trainBond, trainCooldown, FARM_HUNGER_DRAIN_MULT), the dead belly drain in game.js updateCare, the unused silentHunger argument, the old Hatchery-needs comment, and hunger mentions in the authority / mission-sim headers.
- Left as is: start-online.sh and start-online.command (same file, both launchers needed), the desktop app icon (same as the web icon, both needed), and the tiny clamp/dist2 helpers copied in brawl.js and net/brawl-sim.js.

### b170 (Dec 4) - Happiness is gone
- No happiness: no Joy bar, no mood strip tiers, no Happiness meter in the pause screen, no joy from kill streaks, bosses, level ups or resting, no joy lost from hits, faints or Desperation, no misery slowdown, no happy-tier bonus shots.
- Morphing: every minHappiness / maxHappiness condition removed from the morph tree, and the 259 'neglect' routes (the miserable-slime routes) deleted. Volmar, Flumum, Zumbor and Marbor were only reachable that way, so the player can no longer morph into them (they still exist as wild slimes).
- Hidden moods now come from kills, hits avoided, health and staying close, not joy. Bond starts at 40 and grows with kills.

### b169 (Dec 4) - Food fully deleted
- All leftover food code and data removed: food list, rare foods, garden and seeds, diet, favourite foods, hunger, the food bag limit, the feed menu, the Feed and F/LB buttons, food pictures, the Eat bar.
- Morph routes: about 1,060 of the 1,327 routes still asked for meals eaten or a favourite food. Those food conditions are gone, so every route opens on its other conditions again (level, happiness, kills and so on).
- Moods/rare routes that needed refused meals or starving now use being left alone and deliberate losses instead; 'devoted' needs 30 kills instead of 12 meals.

### b168 (Dec 4) - Feeding is gone
- No food drops, no hunger, no Eat bar, no feed button or feed menu.
- The belly always stays full; happiness (joy) is kept.
- Removed: the Hungry curse, the Lab's Full Belly boost, the Lunchbox, meat in the shop, food in Spire chests, the feeding story goal and tour step, and the feeding badges.

### b167 (Dec 4) Easier on a phone
- body.touch-ui: tickTouchAuto (auto warp at 100% with 3+ foes within 300 or a boss; auto feed under 35% fullness), FEED button off, move bar / soak chip / bag row hidden. DPR cap 1.5 on touch, adaptive step-down at 24 ms, particles 140. Turf win card: 4.5 s and tap-to-close on touch. Desktop unchanged.

### b166 (Dec 4) No more rival; the infected spread
- Deleted net/rival-sim.js and everything that used it: data RIVAL/TROPHY, Rival Scan/Twin Sigil/Rival Bait, rival drops and scrolls from it, Rival badges, Trophy Room and hub rival box, rival HUD, minimap mark, music, war-front side-taking, snapshot fields, tests (rival-test, rival-terrain-test; feud/warfront parts). "rival" left only where it means an opposing biome/player.
- Infected: PLAGUE.spreadFrom 4 (King), spreadChance 0.35, spores every 9-14 s infect the nearest healthy wild slime within 150 (plague-sim _plagueSpores). infected-spread-test (new).

### b165 (Dec 4) Master a move
- skill-tree RULES.masterShots 1, masterArea 1.3: at cap (25) mission-sim adds a shot (count) and widens radius/explode/width/arc. skill.mastered event: toast, burst; gold frame on the move bar; card line before it. Checked: plainSpurt 1 shot at 24, 2 at 25.

### b164 (Dec 4) Moves top out at 25
- skill-tree RULES.cap 25 (Isaac). Level 25: x1.9 damage, cooldown x0.73. Skill list shows Lv n/25 past 10.

### b163 (Dec 4) No ceilings
- skill-tree.js RULES.cap 99 for moves (passives keep their max): past 10, +6% damage a level and cooldown / (1 + 2.5% a level), floor x0.45; moveLevel returns cdMul, applied in mission-sim weapon cooldowns. Cards show POWER/SPEED past 10; tree shows a star. FOE_GROW.max 0 = no cap. move-overlevel-test (new), foe-grow-test updated.

### b162 (Dec 4) Enemies grow from their kills
- net/foe-grow-sim.js + data.js FOE_GROW: XP for knocking out your slime (6), an ally/horde slime (2), a wild slime (1), an egg (2); level every 2 XP +1 per level grown, max 15; each level a stat (STAT_PICKS tiers), 60% leaning to its role; STR/INT dmg +5%, VIT hp +7%, AGI speed +2.5% and flee, DEX hit, LUK crit (x1.5 on you); moves 6% faster a level (to x0.5). Hooks: hurtBud, _wildKill, _siegeEggHurt; shots carry eid. Chevrons and Lv pops on screen. foe-grow-test (new).

### b161 (Dec 4) Lucky stat picks
- STAT_PICKS.tiers: +1 (78), +2 Good (15), +3 Rare (5.5), +4 Jackpot (1.5); average 1.3 a pick. p.statAmt rolled with the offer; tier badge and glow on the button; Rare and Jackpot burst. Badges bl10/bl25/bl50 now job level 15/35/60 (jl10/25/50/75 already existed). stat-picks-test checks the tiers.

### b160 (Dec 4) Stats come with your level-ups
- data.js STAT_PICKS: each job level gives a stat pick of 4 random stats (+1), sometimes a horde slot (30% while the horde can grow). Base levels give no status points (keeper level kept internally). Measured: same pace as before (about 1 raise per job level).
- mission-sim _statPickGain/_rollStatOffer, progression stat.pick, snapshot statPicks/statOffer, online guest. game.js: stat row under the cards and atop the tree, keys 4-7, chip badge, Stats [T] read-only. Clear bonus = 3 picks. Help text and tour updated. stat-picks-test (new).

### b159 (Dec 4) Ooze through your own walls
- game.js oozeK / oozeDraw: your slime (and co-op slimes) squash and sink into a standing goo wall as they pass, with splashes in and out; no slow-down. Walls fade to 50% with your slime just behind. Video: goo-wall-ooze.mp4.

### b158 (Dec 4) Walls balanced
- Measured: full ring 36 goo (under 2 days), free full mend each dawn. Now: cost 3 + 1 per standing wall (ring 102), dawnMend 0.35, hpPerNight 0.15, breaker x3 Guard / x1.5 Ironbeard, goo perKill 0.2. Build prompt shows the current price. siege-fence-test checks.

### b157 (Dec 4) Goo comes faster while you fight
- SIEGE.fence.goo heat: each dwarf kill +1 heat (max 10); rate = (0.3 + 0.3 x heat) / every; after 2 s heat cools. Trickle about 1 goo / 40 s, busy about 1 / 4 s. Heat in the snapshot; HUD chip shows +1/Ns and glows when hot. siege-fence-test checks busy vs lull.

### b156 (Dec 4) Goo walls
- Fences drawn as goo mounds in the element colour (game.js drawFence, wallCol). Wood renamed goo in all text. data.js SIEGE.fence.goo: 1 goo every 12 s, 1 s quicker per night held (min 5), +1 per night held at dawn; no drops from kills; coins 0. siege-sim _siegeGoo; siege-fence-test updated.

### b155 (Dec 4) Bolters keep their distance
- dw_xbow: no contact damage; holds `keep` off you even past fences; at the eggs it stands off and shoots them (dwarf-sim _dwarfAtEgg, bolts with egg in _updateFoeShots, siege-sim _siegeEggHurt). dwarf-test checks range and damage.

### b154 (Dec 4) A castle you can't walk through
- data.js SIEGE.castle box; siege-sim sets sim._solidBoxes (checked in mission-sim _slide, so it holds with no map too) and world.setSolids (pathing, guests). Castle y-sorted by its base; fades to 45% with your slime or keeper behind it. dwarf-test checks nobody stands inside.

### b153 (Dec 4) Dwarves storm Night Siege
- Night Siege spawns only dwarves (net/dwarf-sim.js, js/dwarves.js, assets/sprites/dwarves.png from scripts/art/dwarves): Ironbeard (axe: chop, Axe Throw, Whirl from night 2), Bolter (crossbow: keeps ~190 away, Bolt, Volley from night 3), Guard (hammer: smash, Ground Slam that roots you). No element.
- spawnEnemy refuses slimes in Siege and dwarves outside it. Night numbers in data.js SIEGE.dwarves follow what the slime attackers had. Bosses are Guards, giants are Ironbeards, flyer night is Crossbow night. Day scouts give XP.
- Walk, wind-up and strike frames; bolts and axes fly with their own look. Tests: dwarf-test (new); elements, modes, siege-nights, soak updated.

### b152 (Dec 4) Night Siege: your own castle
- Siege only: a Clear Slime is offered every element at the start, with no Not now and no soaking.
- The nest is drawn as a castle of your slime's element (home-ui.js THEME), drawn under everything; eggs sit in a flagstone courtyard; castle health = eggs added up.
- Siege texts say castle instead of nest. Soaked chip hidden in Siege.

### b151 (Dec 4) Soaking takes 20
- Clear Slime needs 20 knockouts of an element (was 10). Level-10 fallback unchanged.

### b150 (Dec 4) Clear Slime soaks up its element
- Knock out 10 slimes of an element and a Clear Slime can become it; partner elements count for the base.
- Not now keeps it earned; Z (or the Soaked chip) reopens the choice with every element earned so far.
- Level-10 fallback offers the most-soaked element. CPU slimes still pick at level 5. Eggs are unchanged.

**Paid slimes stay out of the wild (build 149).** Isaac asked whether the metal, gold and gummy slimes never show up in the wild. They were meant not to (each carried a noWild flag) but nothing checked the flag, and the game counted them as desert natives: about a third of desert nest picks were paid slimes.
- biomes.js homeOf: a paid slime is nobody's native.
- mission-sim.js spawnEnemy: a paid slime asked for as a wild one (a nest, a boss, a field Emperor, a siege, the weather's remaps) comes as the plain slime it was made from (wildAs).
- New test: scripts/paid-wild-test.js (2,400 nest picks across every land, none paid).

**Slimes eat what they slurp (build 148).** Isaac: "all the items uniformly sized, and a small slime can only fit one or two... the bigger the slime the more of them it can fit... and they slowly disintegrate inside the slime, as if it's eating them."
- Every bit is one size now, and a slime holds as many as fit in its body: a baby holds one, a big slime up to ten. Full, it rolls right over the rest. Each bit has its own place in the belly, bobbing a little, so they don't pile up.
- A bit stays whole for a while, then wears away pixel by pixel (its outline last, so it keeps its shape), loose pixels paling to the slime's colour and drifting, shedding little crumbs, until it's gone. About a minute from slurp to gone.

**Detailed debris (build 147).** Isaac: "put some extra juice into the debris, extra pixels, so they aren't too blocky... I want it to look like leaves, sticks, bones."
- Every bit is now a 16x16 shaded pixel sprite (scripts/art/debris/make_debris.py, assets/sprites/debris.png): a leaf with its midrib, side veins and stalk (orange in fall), a stick with bark, a knot and a budding side twig, a speckled pebble with a shine, a curved petal, an acorn with a crosshatched cap, a ribbed scallop shell, a bone with knobbly ends, a scaled pinecone, a faceted ice chip, an ember rock with glowing cracks, a cattail reed, a circuit chip with gold legs, a threaded bolt and a purple crystal.
- They lie at different angles on the ground, tumble as they're slurped in, and turn slowly as they drift inside a slime, sized to the slime.

**Weather powers and slurped-up debris (build 146).** Isaac: "the weather affects the slime's attacks... lightning affects lightning, rain affects water, winter helps ice, summer helps fire. And let's make debris get sucked up by a slime if they run over it, so in the see-through ones you could see it floating around in them."
- The sky powers up its element (weather.js elementBoost, used by every hit in mission-sim.js): a thunderstorm gives lightning slimes +30%; rain (and a storm's rain) gives water slimes +25%; winter gives ice slimes +25%; summer gives fire and magma slimes +25%. A note says so when it starts, and the Warp chip glows with a bolt while it lasts.
- Debris lies about, a different kind for each land (pebbles, petals and twigs on the plains; leaves and acorns in the forest; shells and little bones in the desert; pinecones and ice chips in the snow; ember rocks round the volcano; reed bits in the swamp; chips and bolts in Circuit City). A slime that rolls over a bit slurps it up with a blup, and it floats around inside see-through slimes, bobbing slowly, until it dissolves. Up to five at once; metal and gold slimes swallow them out of sight. The ground's bits come back after a few minutes. Your friends' slimes do it too.
- New test: scripts/sky-test.js.

**A reactive slime world (build 145).** Isaac: "make the environment more reactive and more dynamic with the angle of the slime world... all those, go ahead and start."
- Goo trails (js/ground-fx.js): every slime that's someone's partner leaves a wet ribbon of its own element behind it, with droplets, a glossy streak and a longer-lasting mark: fire scorches the grass, magma leaves black crust, ice frosts it, poison leaves green ooze, earth mud, metal oil, gold glitter, gummy candy colours, and so on. The ribbon thins as it dries.
- Squishy ground: grass, tufts and flowers go flat under anything walking over them, slimes and enemies alike, and spring back up with a wobble once they've gone.
- Puddles: a slime moving through a puddle or the shallows throws ripples and droplets.
- Living land: round every home the ground turns to its element (frost, lava crust, puddles, moss, ooze, crystal shards, glowing flowers, shadow, candy, coins, gears), with a few twinkles. It spreads further with every upgrade.
- Wild slimes with habits: herds already graze, drink at water and sleep at night. Now on a bright day a herd sometimes stops to play, chasing each other round in a ring. And small slimes scatter when something big comes near (a boss, a lord, a Crowned slime, a giant, or a keeper's slime at King or above): they bolt the other way, then settle where they end up. A sleeping herd sleeps through it.
- Drawn cheaply (about 0.2% of the frame). New test: scripts/habits-test.js.

**Element ultimates (build 144).** Isaac: "make sure all the final moves are relative to the element of the slime, whatever branch you pick... look different and do something different, something special, leaving lasting marks on the map... including new ones for the jelly, the gold and the metal."
- An Emperor's ultimate (Warp at full meter) now comes from what it actually is, so the branch you took decides it. Thirteen, each with its own way of going off, its own colours, its own particles, its own effect and its own mark left on the map for minutes:
  - Fire, Sunburst: drops like a sun; a crater, the ground round it left burning.
  - Magma, Magma Fissure: the ground splits in a line ahead; lava wells up along it and burns for minutes (black crust, glowing orange cracks).
  - Water, Tidal Wave: washes everything back, soaks the ground (rippling puddles), heals you a little.
  - Ice, Glacier Fan: a fan of ice spikes freezes everything in it; water in it becomes ice you can walk on.
  - Earth, Quake Ring: a ring of heaved-up stone; everything in it stunned (broken rubble).
  - Poison, Toxic Bloom: a six-petalled pool of poison; anything that walks in keeps choking (bubbling green ooze).
  - Wind, Cyclone: drags everything to the middle and spins it dizzy (grass flattened in a swirl).
  - Lightning, Thunder Grid: bolts strike all over at once (glassy forked scars).
  - Light, Halo Judgment: seven pillars of light in a ring; heals you a third (rings of light).
  - Dark, Void Rift: a cursed rift straight ahead that drinks life back into you (black tear, purple cracks).
  - Gummy (new), Sugar Rain: gummy blobs rain down and stick enemies fast; the sweet bits heal you (candy splats).
  - Gold (new), Jackpot: coins burst everywhere; everything it knocks out pays extra Goo (scattered coins).
  - Metal (new), Steam Hammer: eight steam pistons slam out in a star, then rivets fly every way; armoured the whole time (oil, bolts and gears).
- Poison zones now hurt (they only marked before). New test: scripts/ult-element-test.js; ultimate-test.js updated.

**Life in the background (build 143).** Isaac: "make something go on in the background... slimes running around chasing each other... or castles growing up and going back down or switching."
- A pack of little slimes chases along the near hills behind the main page. Now and then the one in front turns round and chases the rest back the way they came.
- On the far ridge a home rises out of the ground as a goo hut, grows into a house, a fortress and a castle with waving flags (each step with a jelly boing), then sinks and comes back up built of the next element: water, fire, earth, ice, dark, gold, gummy, lightning.
- Both sit behind the ground with a little distance haze, and take on the sky's light at sunset, at night and in storms.

**Slimy menus (build 142).** Isaac: "rework the layout and the look of the boxes on the main page and the whole UI... make them more slimy. Make them look good though, no chintzy stuff. Plenty of pixels, plenty of color, plenty of slime."
- New pixel goo art (scripts/art/ui/make_goo.py, assets/ui): boxes with goo dripping off the top edge (tapered drips with round beads, a wavy melting edge, glossy highlights), glossy jelly buttons, thin jelly-rimmed cards and rising bubbles, in nine slime colours. One stylesheet (css/slime-ui.css) applies it on top of everything.
- Main page: each mode is a goo box in its own colour (Story mint, Survival gold, Night Siege grape, Eggs pink) with bubbles rising inside; the bottom menu and the top bar are jelly buttons that squish and jiggle when you point at them; your name box is lime goo.
- Every window (Cabinet, Items, Slimepod, Badges, League, Shop, How to play, What's new, Daily, Eggs, Graphics, Join, your profile, the pause menu, Skills, Stats) is a goo box of its own colour, its cards jelly-rimmed, its buttons jelly (gold for the main action), its close button a little berry jelly. The setup screen's cards and go strip are goo too.
- Fixed: What's new crashed when opened (every entry since build 110 was written the wrong way); a test now checks it. Goo Tap and Green Thumb left the Lab (they fed the Hatchery and the Ranch garden); anything spent on them is refunded.

**Full checkup (build 141).** Isaac: "test everything, run some serious diagnostics and some optimizing tests."
- Tested: all 111 tests; every mode (Story, Open World, One Life, Ranked, Weekly, Night Siege) on desktop and phone with no errors; two players online (host and a phone friend); accounts, saves, leaderboards, bug reports and the shop server (forged payments refused, password tries limited, no files reachable outside the game, no plain passwords stored); ten minutes of game time with no memory growth.
- Faster: ground lookups go through a small fixed-size cache in front of the old one, and the enemy crowd sorts without making a new helper each time. A crowd of 450 slimes runs about 37% faster.
- Smaller: the 24 paid slimes (gold, gummy, metal) each carried four exact copies of their sprite sheet for looks they never use. The 96 copies are gone, 6.7 MB lighter, and the art scripts don't write them any more.
- Ranch leftovers cleared: seeds no longer drop (nothing to plant them in); the tutorial's Hatchery step is gone and its food step says "press F to feed, anywhere"; food descriptions say press F; the Harvest, Training and Play badges are gone and the rest of that group is called Care; the locked-egg message says how lines open now (your slime taking that element in a run); the online "down" and "waiting" messages no longer mention the Ranch.
- Small phone held sideways (iPhone SE size): the top buttons stay in one row, the three modes sit side by side, nothing covered. Tablet held sideways (iPad): the logo and "Clear Day" sit in the open space right of the modes instead of under the buttons.

**Iron Haul's headphones level (build 140).** Isaac: on the lighter grey metal slime the headphones were still slightly askew. Its smokestack made the head look tilted, so headphones on the metal slimes are now always drawn level.

**Headphones on Iron Haul and Rust Engine (build 139).** Isaac: on the two middle metal slimes the headphones still weren't attached to the head. They're pulled in so both cups sit against the body.

**Headband and metal headphones (build 138).** Isaac: widen the ninja headband around the whole jelly on Melon Medley, Boba Cube and Clear Slime; headphones on the metal slimes should hug the round body, not the gears and smokestacks.
- The ninja headband's cloth now stretches to both edges of the slime, with the steel plate in the middle and the knot at the back. On slimes whose eyes sit at the top of the head (Clear Slime) it's lifted so the eyes show.
- Headphones on Steel Slime, Iron Haul, Rust Engine and Quadex are fitted to each one's round body.

**Shades and headband fit (build 137).** Isaac: the ninja headband covered Rust Engine's and Steel Slime's eyes; on Melon Medley an eye peeked past the shades; the shades were crooked on Nimborus and Midas Goldie.
- Glasses, goggles, the moustache and the headband now size by the slime's height as well as its width, so wide flat slimes don't blow them up. The headband sits on the forehead with the eyes showing.
- Face wear stays level, never tilted.

**Headphones fit wide slimes (build 136).** Isaac: on Rust Engine and Melon Medley "they don't fit right... way, way off", and Steel Slime and Boba Cube "should be readjusted as well".
- The headphones are drawn in three pieces now: a cup on each side of that slime's head, the band stretched across between them, all sized by the body's height. A wide, flat slime no longer makes them huge.

**Accessories sit right on every slime (build 135).** Isaac asked to see each slime wearing each one, facing both ways.
- Fixed: a slime with something floating over its head (a Goldie's drop, its coins, its crown of drops) had that taken for its head, so its hat or glasses came out tiny and in the air. The head is now found only in body joined to the slime.
- Slimes are only drawn from the side (facing left or right), so there is no from-behind view where the eyes would be hidden.

**Twelve accessories in the Shop, 99 cents each (build 134).** Isaac: "throw them all in the game, put them behind a paywall. Ninety nine cents each."
- Head: Cowboy Hat, Chef Hat, Headphones (it bops to a beat, the cups thump and music notes pop off them), Ninja Headband, Sprout (grows with your slime: sprout, seedling, bud, flower, a big bloom at Emperor).
- Face: Cool Shades, Goggles, Gentleman (a big handlebar moustache and a gold monocle). They sit on your slime's own eyes, found in its picture.
- Back: Angel Wings, Bat Wings. Behind the body; a slow lazy flap standing still, quick hard flaps on the move.
- Over its head: Halo (bobs, its glow breathes), Rain Cloud (bobs and rains on it).
- One thing in each place at a time, so a slime can wear four at once. Made on Plub and scaled to whoever wears it; they lean, squash and turn with the slime. Friends online see what you wear.
- Paid through the Shop's Stripe checkout (the price is the server's, from the catalog). Real payments still need the Stripe account switched on before launch.
- Test code: type /dressup on the menu to try every accessory for this session. REMOVE BEFORE LAUNCH, with /metalslime, /gummyslime and /goldslime.
- Known: a tall hat can sit under your health bar.

**Homes for the paid slimes (build 133).** Isaac: "There shouldn't be branching castles. It should be just one for each of them. And the jelly one should be like translucent jello... green or pink... Gold one should obviously be made out of gold and pretty blingy, or maybe look kind of like a casino. And then the metal one should be like steampunk metal with like gears and smokestacks."
- Gummy: see-through pink jello that wobbles, gummy bits floating inside, sugar sparkles on the tops, a cherry on every peak. Sweet or Sour, the same home.
- Gold: gold bricks and a red roof, casino marquee bulbs chasing round every top, a gold coin spinning on every peak, a red carpet at the door, stacks of gold bars, dice, and bling glinting. Midas or Jackpot, the same home.
- Metal: riveted bronze and iron, gears turning on the walls, a copper pipe across, smokestacks puffing on every peak.

**Homes follow your slime's element pair, and change at the branch (build 132).** Isaac: "make the ice and the water guys have the same castle, but I want it to be watery. And then if you choose the ice path, it'll be frozen. Same with the fire one... fire and magma... they should follow those pairs and then change at the branch based upon what you choose."
- A home is now built of its owner's slime's element, not its biome. One home a pair (the game's branch pairs), and it changes the moment the slime takes the other side, with a message.
- Water: blue-washed stone, little waterfalls off the tops, a pool rippling at its foot, bubbles. Ice: the frozen ice-block castle, icicles, snow.
- Fire (new): red brick with flames along every top and peak, smoke rising. Magma: dark basalt, glowing lava cracks and drips.
- Earth: logs, vines and leaves. Poison: mossy mud-stone, sludge, bubbles and reeds.
- Wind: the thatched windmill farmhouse with gusts. Lightning: steel, circuit traces, tesla coils with lightning arcing between them.
- Light (new): white marble with gold trim, halos over the peaks, soft rays and motes of light. Dark: dark stone, glowing runes, glitching, floating shards.
- An egg or a Clear Slime (no element yet) has the plain goo-and-stone home; so do Gold, Gummy and Metal until their own homes are done. The flag keeps your biome's colour. The sandstone look is gone.

**Every biome's home follows its slimes' element (build 131).** Isaac: "they definitely need to get their own looks based upon what element they come from. And do we have a lightning one too?"
- Checked against which slimes actually live in each biome: Circuit City is the lightning one, Jelly Plains is earth and wind, and Dry Crust is fire and earth (not wind: build 130 had that wrong).
- Jelly Plains: a timber farmhouse with a thatched roof, grass swaying on the tops, a windmill turning on the peak, gusts blowing past.
- Circuit City: dark steel with glowing circuit traces, a tesla coil on every peak, lightning arcing between the towers and down to the ground, sparks.
- Dry Crust: its wind touches are gone; now heat shimmers off it, sun-baked, a bleached skull by the door.

**The Gold slime is in, and the Ranch code is cleared out (build 130).** Isaac: "Put the gold slime in, and then clear out the dead ranch code." And: "Is the Dry Crust maybe for the wind element?"
- Gold Egg: polished gold with a ruby set in it. Paid, like Metal and Gummy (a PAID silhouette in the egg picker; /goldslime tries it, a test code to remove before launch).
- The Goldies move: 16 resting frames (a slow breath, the drops, coins and gems over their heads each bobbing on their own beat) and 26 a hop (squash, spring up stretched, land, settle; what floats over it trails behind).
- Gold Drip, Goldie, Goldbub, then Midas (Gilded Goldie, Midas Goldie, Golden Majesty: its drops become a floating crown) or Jackpot (Lucky Goldie, Jackpot Goldie, Treasure Goldie: coins and gems float over it). Taking a Jackpot move turns it into that stage of the Jackpot line, with a burst of coins. They never turn up in the wild.
- Dry Crust is the wind's land: its home now has gusts blowing past and a pinwheel spinning on top.
- Ranch and Hatchery code removed for good: the ranch screen hooks, the ranch gates, the Ranch button and G key, a friend's ranch visit online, ranch training and scheduled ranch trips, the Hatchery partner and its end-of-run goo, expeditions and bloodlines, Hatchery guards at home, the ranch-only items (Restore Disk, Eraser, Vitamin, Joy Toy, Power Boost), and the last ranch wording on screen. Pylon chests no longer give Hatchery goo.

**Every biome's home is built of its own stuff (build 129).** Isaac: "make every biome's castle reflect its element... the ice one could be made out of ice... hold off on the gold one, the jelly one and the metal one."
- Ember Crags: dark basalt with glowing lava cracks, lava dripping off the tops, flames on every peak, embers rising.
- Freezeland: built of ice blocks (the hut is an igloo), icicles, snow on every top and peak, sparkles.
- Native Forest: log walls, hanging vines, leafy tufts on the tops, flowers at the foot.
- Sludge Marsh: mossy mud-stone, sludge drips, bubbles rising, reeds, a bog puddle.
- Gloom: dark purple stone with glowing runes, slices that glitch sideways, shards floating over it.
- Dry Crust: sandstone, sand drifted against the walls, striped awnings.
- Jelly Plains and Circuit City keep the plain goo-and-stone look for now (the jelly and metal ones, to do separately).

**Your home grows (build 128).** Isaac: "things you can buy at the shop and things you can pick up will help your biome grow and defend itself" and "start out as... a slime gooey hut, and then it'll grow into a house and then a fortress and then a castle as your biome grows in strength."
- Old Glop always sells home upgrades while you have a home (each pricier every time): Goo Wall (raiders at home do 12% less damage a level, up to 5), Goo Turret (shoots the nearest raider or wild slime, harder as the run goes on, up to 4), Home Guard (one more guard, all tougher, up to 4), Sturdy Home (+25% health, faster mending, up to 5), Biome Sprout (3 neighbouring cells round home turn to your side, up to 4).
- Chests can hold home pickups too: Goo Brick, Turret Spark, Biome Sprout, Hearth Stone. Only when your home can take them; freelancers never get them.
- The home's look follows its strength (every upgrade, plus the land your side holds round it): a gooey slime hut, then a goo-plastered house, a stone fortress with goo on the battlements, then a castle with towers and banners. Goo walls ring it and turrets stand in front as you buy them. Upgrades are shared with friends on the same home.

**Chests (build 127).** Isaac: Megabonk's chests, "every time you pick it up, it costs more."
- The crates around the map are chests now. Press E: it costs Drops, and each one you open makes your next one dearer (15, 20, 30, 40, 60, 80, 115, 160...). They no longer spill free Drops; you still get the XP.
- Each holds one item for the run, common, rare or epic, and the same item again stacks: Sticky Glove (+6% damage), Quick Goo (5% faster attacks), Bouncy Boots, Thick Gel, Magnet Jelly, Lucky Clover, Pack Treat (horde hits harder), Hard Shell, Leech Drop, Warm Core, Study Snack, and epics Big Heart, Golden Goo and Pack Crown.
- The price shows over the chest (red if you can't pay); what you have shows under your mood. Jackpot's Drops now have something real to compete with.
- Next: the home biome shop (walls, turrets, guards, a tougher home).

**Ranch and Hatchery gone for good (build 126).** Isaac: "get rid of them. Get rid of them for good."
- The Ranch, the Hatchery, ranch minigames, expeditions and training are removed: their screens, hub tile, HUD chip, shop items (tickets, gate keys, seeds) and farm backdrops.
- Your slime now eats anywhere: press F (or tap Feed) in a run whenever you have food.
- Locked eggs open by turning a slime to that element in a run, or play once with an Element Seed from the Lab.
- A PvP knockout sends you home instead of to the ranch. Protein Steak gives +6 stats.
- Next: chests across the map that cost more each time, and a shop that grows your home biome and its defences.

**Casino slot machine (build 125).** Isaac: "a little bit bigger than the one that you had... hovering above the head... a little wider and... more lavish looking, like it's from a casino." The Slot Machine is a bit bigger and wider and bobs gently over the slime's head: a red velvet cabinet with a thick gold frame and gold corner studs, a crest on top with a red jewel and a star, marquee lights chasing round it (racing red and white on a win), three gold-framed reels under glass, payline marks, and a gold lever with a red ball that pulls down as the reels start.

**Small slot machine (build 124).** Isaac: "it's probably only the same size as like one of the smaller slimes, and like right above their head... I don't want it to cover up where the slime is... the jackpot up top, maybe that's okay." The Slot Machine and a lucky roll's 777 are about a small slime's size now, just over the slime's head whatever its size (the sim sends how tall it stands). JACKPOT! still goes up top, big, and a win still rains coins.

**Jackpot costs more, wins big (build 123).** Isaac: "that doesn't cost much... when the jackpot thing happens... is it big?... it's small, just over the dude's head."
- Costs up (an enemy drops about 3 Drops): a Jackpot shot costs 2 Drops (broke: x0.7, no roll); a Slot Machine pull costs 10 (three coins pays back 75); Big Investment sinks a quarter of your Drops (x1.85 for 25 sunk, x6.2 for 400).
- The Slot Machine is big now: a full slot machine with marquee lights over the slime, reels stopping one by one. A win flashes the screen gold and rains coins across the screen; three 7s put JACKPOT! across the top in huge letters. A lucky roll's 777 pops up bigger too.
- Still to do: make the run shop worth spending Drops in, so what Jackpot burns really costs something.

**Jackpot plays with money (build 122).** Isaac: "make some of the gold dude's moves revolve around spending money... Jackpot only... a move where it rolls... three things like as if it was slots, and each combination will do something different... one of them will actually hurt you and... damage all the enemies on the screen, one to guarantee crit... make it fair... it really comes down to how you play."
- Drops (the money you pick up in a run) fuel Jackpot. A Gold that has gone Jackpot picks up a quarter more Drops, and each Jackpot shot costs a Drop: paid, it rolls its luck as before; broke, it still fires at three-quarter strength with no roll. Midas doesn't touch money.
- **Slot Machine** (was Jackpot!): 3 Drops a pull. The reels spin over the slime and stop one by one. Mixed: a normal burst. Three 7s: a sure critical, three times as hard. Three cherries: heals you a fifth. Three bells: dazzles every enemy round you. Three coins: pays out 30 Drops. Three skulls: it hurts you (a tenth of your health) and hits every enemy on screen at double strength. About a third of pulls land three of a kind.
- **Big Investment** (was Gem Rain): sinks a fifth of your Drops into one hit, coins arcing over into the target. Broke it hits at x0.6; 20 Drops sunk x1.7; 400 sunk x5.6, with a growing chance to CRIT (double) and to shower coins on everything nearby. Save up and it's devastating.
- Fair: Drops are what the shop takes too, so every Drop Jackpot burns on its moves is one it doesn't spend there; the extra quarter it earns pays for it. Numbers in gold-moves.js MONEY; tested in scripts/gold-moves-test.js.

**Coin Torrent (build 121).** Isaac: "the gilding ray... just shoot a bunch of coins, like a big stream of coins instead, and call it... something else." Midas's beam is now Coin Torrent: a roaring stream of spinning gold coins pours out of the slime through a line of enemies, spraying off the far end. It still gilds what it hits. (Its id is coinRush; the free light move already called Gold Rush keeps its name.)

**Gold moves (build 120).** Isaac: "Now work on the branching moves and what they might do." Gold, the paid treasure slime, has its moves: Coin Flick to start, then a fan of 18 that splits on its first fork, using 13 different kinds of move.
- **Midas**, the golden touch: Midas Touch, Coin Torrent (a roaring stream of gold coins; it was Gilding Ray), Molten Pour, Crown Toss, Gold Leaf, Statue Drop (a solid gold statue falls on the target), Royal Decree, Gilded Halo, Scepter Bolts. Its marks GILD enemies: gold creeps up their skin and they slow right down.
- **Jackpot**, luck: Slot Spin, Lucky Dice, Piggy Bank, Coin Fountain, Domino Run, Roulette, Jackpot!, Gem Rain, Lucky Charm. Every Jackpot move rolls when it fires: 60% a half-strength hit, 25% a normal one, 15% JACKPOT at three times as hard, with three 7s popping up over the slime and coins pouring out. That averages exactly a normal hit. Its marks DAZZLE enemies: glitter round their heads, and they take 15% more.
- Sounds: Midas rings like struck gold (bells with a shimmer); Jackpot clinks coins and dings like a slot machine, with a rising run of chimes for a JACKPOT.
- No move deals more over time than the free moves. Nothing plays as Gold yet (no Gold slime in the game), so see them at moves-gallery.html#Gold. Tested in `scripts/gold-moves-test.js`.

**Gummy hatching (build 119).** Isaac: "when you look at the egg and you see the little guy next to it, I want it to just be that centerpiece, the core... when it hatches... jelly to come up around it through the ground... not an animation that stops the game."
- In the egg picker the Gummy Egg's slime is its bare core: no gel.
- When it hatches, it comes out as that bare core on the ground; a pink puddle spreads under it, then its gel wells up out of the ground round it, wobbling, and lifts the core into place. Three quarters of a second; the game never stops, and you can run from the first frame.
- Drawn from a core-only sheet (`geldrop_core.png`, from `gummy_line.py`) through a new hook in `sprites.js` (`frameFilter`); `js/gummy-hatch.js`.
- The egg stays pink (Isaac likes both; the green one is drawn too, `egg_gummy_green_p0.png`).

**Gummy Slime, behind a paywall (build 118).** Isaac: "Yes, I want it put in... a gummy egg... green or pink, but also like see through ish... a gummy shine."
- The Gummy line is in the game: Gummy Egg, Gel Drop, Gel Bud, Gel Cube, then Sweet (Boba Cube, Lava Jelly, Melon Medley) or Sour (Lime Fizz, Sour Galaxy, Sour Snowstorm). Each wobbles like jelly: 24 resting frames and 40 a hop (other slimes have 16 and 26), a ripple running up the gel and its core lagging a beat behind.
- Its side is the first fork of its move fan (Job Lv 10). A Gel Cube grows into a Boba Cube; the moment a Gummy takes a Sour move, it turns into the Sour slime of the same stage with a fizzing pop, and grows on up the Sour line.
- The Gummy Egg: a see-through pink gel shell, darker at its edge like a gumdrop, a wet shine down its side, sugar flecks on top, and the little slime's core curled up inside. A green one is drawn too (`egg_gummy_green_p0.png`), to swap in if wanted.
- Paid: in the egg picker it is a silhouette marked PAID; no Element Seed, Hatchery or random egg gives it, and its slimes never turn up in the wild. To try it now: on any menu, type /gummyslime and press Enter (until you reload). Remove that code before launch.
- Art: `scripts/art/slimes/gummy/` (`gummy_line.py --game .` writes the sheets). Tested in `scripts/gummy-line-test.js`.

**Sour fights, Sweet supports; Sweet helps friends (build 117).** Isaac: "the sour's got stronger attacks, and maybe it can even take more hits, and the sweet can't, but it can bolster its little guys" and "use my buffs and heals on other players if I want."
- Once a Gummy picks its side: Sour hits 15% harder and takes 15% less from hits; Sweet hits 10% softer and takes 10% more. Still no stronger than the free elements (magma hits 35% harder). `data.js` ELEMENT_STATS gummySour / gummySweet.
- Sweet's healing moves (Sugar Rush, Honey Glaze, Cotton Candy Cloud) now also heal other players' slimes near you and power them up, at half the strength they give your followers (`HORDE.friendShare`). Never a player you're fighting (PvP flag up, or a feud). Hearts rise off them too.
- Tested in `scripts/gummy-moves-test.js`.

**Horde cap: Gummy is the crowd slime (build 115).** Isaac: "maximum three for other people... only to the four slot. That way, the only one that can get the biggest slime is the... sweet jelly slime."
- Every slime but Gummy can buy 3 horde slots: three small ones, a Knight and a small one, or one Baron. Room for More adds one more (4, room for a King) and is only offered once.
- Gummy buys all 6 and takes Room for More twice: 8 slots for a Sweet Gummy, 7 for a Sour one (Isaac: "maybe one less"). Only a Sweet Gummy can recruit an Emperor.
- Old saves with more slots are trimmed to the new cap. Numbers in `data.js` HORDE (baseSlots, baseCard, crowd, emperorRank); tested in `scripts/horde-test.js`.

**Gummy moves (build 114).** Gummy, the crowd slime you'll buy, has its moves: Gum Drop to start, then a fan of 18 that splits on its first fork into two sides, using 13 different kinds of move.
- **Sweet** looks after your horde: Sugar Rush, Honey Glaze and Cotton Candy Cloud heal your followers nearby and make them hit harder for a few seconds (hearts rise off each one). Its attacks leave enemies Sticky (slowed): Taffy Lash, Pearl Shot, Marshmallow Mine, Gumball Rain, Lollipop Swirl, Sprinkle Storm.
- **Sour** attacks: Sour Spray, Fizz Pop, Pucker Shot, Soda Geyser, Acid Drop, Zest Ring, Sour Belt, Rock Candy March, Lemon Bomb. It leaves enemies Sour: they hit weaker and fizz away a little health.
- Pixel effects for each (sprinkles, goo, bubbles, a soda geyser, a rainbow sour belt, rock-candy crystals) and sounds (Sweet boings, plops and chimes; Sour fizz and crackle; a rising chime when it heals). No move deals more over time than the free moves; healing only reaches your own followers.
- Nothing plays as Gummy yet (no Gummy slime in the game), so see them at moves-gallery.html#Gummy. Tested in `scripts/gummy-moves-test.js`.

**Metal Slime polish (build 113).** Quad Exhaust is rounder: one even body with only a small lip at its foot, no tire belly. The sizes now step up every stage (the Rust Engine a touch smaller, Quad Exhaust a touch bigger than it); before, the game was shrinking Quad Exhaust for the empty room round its stacks. Resting, a Metal slime's eyes smoulder low and its stacks let out a lazy wisp; moving, its eyes burn bright like stirred embers, its stacks billow and the Rust Engine's cogs spin faster. Firing a move while it stands, its stacks puff and its eyes flare.

**Metal Slime, behind a paywall (build 112).** The Metal line is in the game: Metal Egg, Chrome Drop, Plated Drop, Steel Slime, Iron Hauler, Rust Engine, Quad Exhaust. Each stage idles and hops like every slime, with its stacks, cogs and smoke on its back, and each is bigger than the last. Metal is the toughest element and slow (no extra damage), lightning and magma hit it hard, and it beats ice and earth. It morphs straight up its own line, with no split at the Baron (its move fan's first fork is its split: Exhaust or Rust). It is a paid egg: in the egg picker it is a silhouette marked PAID, and no Element Seed, Hatchery or random egg gives it. Buying isn't built yet (that needs real payments and the purchase checked on the server before launch). To try it now: on any menu, the egg picker included, type /metalslime and press Enter. Metal opens until you reload, and its egg is picked. Remove that code before launch.

**Move sounds (build 111).** Every move now makes a sound of its own element when it fires and when it lands: water drips and splashes, ice tings and snaps with a crackle, fire whoomps and crackles, magma booms and hisses, earth thunks and crunches, wind whooshes, lightning zaps and crackles, poison blorps and squelches, dark swells, light chimes, and Metal clinks, backfires (with the hiss of smoke), clangs, rattles its chain and snaps its trap. Big blasts sound bigger than plain shots. So a big fight is not a wall of noise, the same sound can't repeat too fast, only a few play at once, and moves further from your slime are quieter. All made in code, no recordings; the mute button mutes them.

**Metal moves (build 110).** Metal, the first element you'll buy, has its moves: Bolt Spit to start, then a fan of 18 that splits on its first fork into two sides. Exhaust is fast and loud (Backfire, Piston Punch, Smoke Bomb, Turbo Ram, Nitro Blast, Afterburner, Muffler Mortar, Soot Spray, Spark Plugs) and leaves enemies Smoked, so they hit weaker. Rust is slow and grinding (Rust Slam, Scrap Shrapnel, Anvil Drop, Corrode Ray, Rust Chain, Scrap Storm, Iron Quake, Bear Trap, Wrecking Ball) and leaves them Corroded, so they take more and rot. Every move has its own pixel effects: billowing smoke, sparks, rust flakes, stains, cracks, a falling anvil, a real chain. Metal hits harder but fires slower, so it deals no more over time than the free elements. Nothing plays as Metal yet (no Metal slime or shop listing), so see them looping at moves-gallery.html#Metal. The Metal Egg art is drawn too.

**Element Seeds (build 109).** New in the Lab: Element Seeds, bought with Goo Coins. Fire, Water, Earth, Wind and Light seeds cost 60; Ice, Magma, Poison, Lightning and Dark cost 120. Up to 9 of each. Pick a locked egg in the egg picker while you hold its seed and that run starts as that element; the seed is used when the run starts. Eggs you have already opened stay free.

**Versus and Duel on hold (build 108).** Isaac: "those are going to be different now... put them on hold... I want them taken off the screen for now."
- The Versus tile is gone from the main menu (three modes now: Story, Survival, Night Siege), Versus and Duel are gone from the online lobby's mode buttons, and their boards are gone from the League.
- A saved choice of Versus or Duel falls back to Open World. The help page and the tour no longer mention them.
- The code behind them is all still there: `data.js` `MODES.off` lists the modes on hold; take one out to bring it back.

**Magma and Poison Eggs (build 107).** Neither element had small slimes, so each now has a line of its own:
- **Magma Egg:** Molten Plubi, Molten Plubel, Molten Plub, then the Molten Barons (fire's first line, in magma: dark crust, glowing seams). It only ever grows into magma slimes.
- **Poison Egg:** Toxic Zimi, Toxic Zimin, Toxic Zimer, then poison Barons (Embor and the rest). It only ever grows into poison slimes.
- Each has its own egg: a dark Magma egg with orange seams, a sickly green Poison egg with purple spots. The picker now has 11 eggs: Clear and one for each of the ten elements, each base element followed by its other side (Fire, Magma, Water, Ice, Earth, Poison, ...).
- **How you open them:** turn to Magma or Poison at the Baron split. Turning to any other side opens its egg the same way (Ice, Lightning, Dark).
- Starting from either egg you are already the other side: no split.
- Six new slime pictures; `js/branches.js` (`cloneLine`); tested in `scripts/branch-test.js`.
- **Not checked:** two players online, a phone; whether these show up as wild slimes.

**Fire melts ice bridges (build 106).** Isaac: "if I make an ice bridge or my follower makes an ice bridge and a fire person or a magma person steps on it, it will melt and drop them in the water."
- A fire or magma slime (yours, a follower, or a wild one) that steps onto ice made by a move or an ice slime melts it at once, about a tile round it, with a puff of steam, and falls in: a splash, "Fell through!", 8% of its health (never the last point), soaked and held for a moment, then it climbs out on the nearest bank. Any burn on it is put out.
- The hole it leaves is open water again, so the bridge is broken for everyone behind it.
- Frozen lakes and winter ice do not melt this way; only bridges. Flying fire slimes pass over without touching it.
- Numbers: `data.js` `CROSSING` (`melt`, `dunk`, `held`). Tested in `scripts/horde-water-test.js`.
- **Not checked:** two players online, a phone.

**Who crosses what: water, ice bridges, lava (build 105).** Isaac: "make it fair so the air ones, the water ones, and the ice ones can cross, but the other ones can't. However, if the ice one crosses and creates an ice bridge, then the ones that couldn't cross otherwise can. And I also like the idea that fire and magma guys can cross lava."
- **Your horde crosses water by element now** (its body shape no longer counts): water and wind followers go straight over water; ice followers freeze the water round them and ahead of them as they go; everyone else (earth, poison, lightning, light, dark, fire, magma) waits on the bank.
- **Ice bridges:** the ice an ice follower leaves (about a tile wide, for 14 seconds) is ground anyone can walk on, so the followers that could not cross follow it over. The same goes for the ice your own ice slime makes.
- **Fire and magma walk on lava:** your slime, your followers and wild fire and Molten slimes. Not on water. And lava's edge no longer scorches a fire or magma slime.
- Rules: `data.js` `CROSSING`. The map now has a fourth way to move: over lava but not water. Test: `scripts/horde-water-test.js`.
- **Not checked:** two players online, a phone. Followers left far behind are still brought back by the leash after a while, as before.

**Status effects, by move (build 104).** Isaac: "status effects based upon what move you're using. Freezing can freeze an opponent or more than one, depending on how strong the move is. Burning, same... poisoning... arcing with lightning, shock damage... all the elements should have some cool stuff... and I want it to look good."
- **Stronger moves, stronger marks.** How often a move leaves its mark, and for how long, now goes by how far down its element's fan it is: the starter x1, the Job Lv 10 / 20 / 30 forks x1.3 / x1.65 / x2.1 as often (and longer). A last-fork ice move freezes about a third of what it hits, against one in ten for the starter.
- **Marks spread.** From the Job Lv 20 fork on, a freeze, burn, poison, root, soak, curse or daze that takes jumps to the 2 nearest (Lv 20 moves, within 80 px) or 4 nearest (Lv 30 moves, within 120 px) as well, with a burst of colour from one to the next. One strong ice hit can freeze five at once.
- **Lightning arcs.** A shock jumps on to 1 / 2 / 3 / 4 more slimes (by the move's fork), each taking 45% of the hit and a shock, drawn as a jagged bolt slime to slime.
- **Poison stacks** up to 3 doses, each adding to its damage a second.
- **Magma burns harder:** a magma slime's fire moves burn more often and for more, and leave fire on the ground more often.
- **Every element's mark, on top of what was there:** fire burns, magma burns harder, ice freezes (bosses are chilled instead), water soaks (and soaked slimes freeze or shock easier), earth roots, poison poisons, wind blows back, lightning shocks and arcs, light dazes (they hit weaker), dark curses (they take more).
- **Now they reach you too.** A wild slime's move that hits you can mark your slime: burn and poison eat at you (never your last point), a freeze holds you for under a second and then you cannot be frozen again for 3 seconds (only slowed), a shock holds you briefly, a soak or roots slow you, a curse makes hits hurt more, a daze weakens your moves, wind blows you back.
- **Look:** every mark is drawn on the slime now, not only as a coloured pip: a block of ice, flames, sickly green bubbles, crackling sparks, drips, vines round the foot, frost glitter, dark wisps, stars round the head. Yours show on your own slime the same way.
- Numbers: `data.js` `STATUS` (power, spread, arc, stack, onYou). Test: `scripts/status-test.js`.
- **Not checked:** two players online (a friend's marks may not show on your screen), a phone, a big crowd for speed. The numbers are first guesses.

**Element branches, and Magma (build 103).** Isaac: "the water one can be water or ice, the nature one nature or poison... you pick water, then your next branch is you can either double down on water and make it stronger, or become ice instead"; fire's other side is Magma; "really lean on the different stats... fire is faster, magma is slower but its moves hit harder, maybe a different kind of splash."
- **Level 5:** a Clear Slime now chooses one of five base elements: Fire, Water, Earth, Wind, Light.
- **The split, at the morph into a Baron** (the first morph after the pick): a box asks "Stay Water" or "Become Ice" (keys 1 and 2). The pairs: Fire or Magma, Water or Ice, Earth or Poison, Wind or Lightning, Light or Dark. Staying is "doubling down": +12% damage and health for the rest of the run. Turning morphs it into a Baron of the other element. It happens once. A CPU slime picks by itself.
- **Every element leans your slime its own way** for the whole run (`data.js` `ELEMENT_STATS`):
  - Fire: 15% faster, fires 12% quicker, 10% less health.
  - Magma: 20% slower, 35% more damage, 25% more health, fires 15% slower, and its bursts, blasts, pools and swipes reach 45% wider.
  - Water: 12% more health, pulls pickups 30% farther. Ice: 15% more damage, 12% wider blasts, a little slower.
  - Earth: 30% more health, 5% more damage, 10% slower. Poison: fires 15% quicker, a bit more health, a bit less damage.
  - Wind: 22% faster, pulls pickups 30% farther, 15% less health. Lightning: 20% more damage, fires 10% quicker, 15% less health.
  - Light: 10% more health, fires 8% quicker. Dark: 28% more damage, 5% faster, 10% less health.
- **Magma is new.** 26 Molten slimes, one for every grown fire slime (Baron and up), with the same shapes in a new body: dark crust with glowing orange seams. They learn fire's moves (the same fan); magma's stats make them land slower, harder and wider. Water and wind beat magma; magma beats ice and dark. They grow into Molten versions of whatever fire grows into.
- **Poison is playable** now, as Earth's other side.
- Turning into ice, lightning, dark or poison opens that slime's egg if it has one (Ice, Lightning and Dark Eggs).
- Starting from the Ice, Lightning or Dark Egg: you are already the other side, so there is no split.
- **Not done:** no Magma or Poison egg (no line starts as them); wild Molten slimes are in the game's lists but I did not check whether they turn up in the wild; Versus and Duel do not use the split. The stat numbers are first guesses.
- Code: `js/branches.js`. Art: `make_slimes.py` (`magma` palette). Test: `scripts/branch-test.js`.

**Horde tuning (build 102).** A bot played the game (12-minute fights, and one-life runs on 5 seeds), comparing points spent on the horde with points spent on stats.
- **What it found with the old numbers:** a follower lived about 18 seconds and landed under a tenth of the kills; slots came slowly (3 by minute 12); and spending points on the horde did *worse* than spending them on stats (one-life runs lasted about 2 minutes against about 3).
- **Changes** (`data.js` `HORDE`):
  - Slots are cheaper: 2, 3, 4, 5, 6, 8 status points (were 3, 4, 6, 8, 10, 12).
  - Followers are tougher and hit harder: health x2.2 (was x1.6), damage x1.6 (was x1.4).
  - **New: a badly hurt follower falls back.** Under 35% health it leaves the fight, comes to your side ("Mending" shows over it) and heals 8% a second until it is at 90%, then goes back in. Every follower also heals 1% a second.
- **What it does now:** a follower lasts about 4 to 5 minutes in a steady fight, you lose one every minute and a half or so, the horde lands 15 to 20% of the kills, and one-life runs with the horde lasted about 4 minutes against about 3 for stats only. So it is a fair choice, not a trap and not a must.
- The bot is a worse player than you (it dies early), so these are comparisons, not promises. Not checked with two players online.

**The fan drawn, and poison's own moves (build 101).** The two jobs parked on Dec 1.
- **The skills window draws your element's moves as a tree**, under "Fire moves: your path" (and so on): your starter at the top, then the two first-fork moves, two under each of those, three under each of those, with "Job Lv 10 / 20 / 30" down the side. Gold rings and a gold line: the moves you took, with their level. Green: open to take now. Grey: opens at a later Job level. Faded with a red cross: closed, because you took its neighbour. Hover or tap one to read what it does and why it is closed; with a point to spend and no cards waiting, tap an open one twice to take it.
- The list under it no longer repeats the closed and not-yet-open fan moves (they are in the tree); it keeps your moves and the ones open now, with their Equip and + buttons.
- A Clear Slime is told its moves show up once it picks an element at level 5.
- **The ten poison moves written for the fan** (Bog Burst, Sludge Slam, Venom Lance, Mire Trap, Ooze Skip, Muck Pop, Scum Drop, Slop Rebound, Bog Stream, Mire Gob) each have their own look now instead of one plain slime blob: five toxic colour sets (acid green, venom violet, bog brown, scum yellow, toxic teal), their own shapes, and their own way of landing (a violet ray, a teal jet, a puddle trap, ooze strands, a sealing splat, a web).
- **Not checked:** the tree on a phone screen (it scales down; the 12 bottom moves get small). No poison slime can be hatched yet, so the poison looks are seen only on wild poison slimes and in testing.

**Wild slimes use their element's moves (build 100).** Isaac: "make the wild slimes use the move fans."
- Until now wild slimes could only bite. Now many carry one move from their own element's fan, picked by how grown they are: Seedlings their element's starter (Scorch Lob, Mist Plop...), Knights a first-fork move, Barons a second-fork move, Lords and Emperors a last-fork move. About 3 in 10 small slimes carry one, rising to every Emperor.
- While one is coming for your slime and you are in reach (about 230 px), it uses its move every 3.5 to 6 seconds. Every move takes one of three shapes, and all can be dodged:
  - **Shot** (projectiles, beams, chains, missiles): a glob in the move's colour flies at where you were. Step aside.
  - **Ring** (bursts, novas, swipes): a coloured ring fills in round the slime for 0.75 s, then everything in it is hit. Step out.
  - **Drop** (strikes, mines): a mark appears under you and fills for 0.85 s, then it lands there. Move off it.
- Damage is 80% of that slime's bite (rings and drops 1.35 times that, since you see them coming), times its element against yours: fire hurts an ice slime more and a fire slime less. "Weak!" or "Resist" shows when it matters.
- At most 5 moves a second across the whole world, so a crowd cannot bury you. Your own horde never fires at you; eggs and slimes at the ranch are not aimed at.
- Numbers: `data.js` `WILD_MOVES` (`on: false` for bites only). Code: `js/net/wild-moves-sim.js`. Test: `scripts/wild-moves-test.js`.
- **Not done:** wild slimes do not use moves on each other or on your horde, only on players' slimes. Moves do not set burn, freeze and the like on you yet. Rivals keep their own moves as before.
- **Not checked:** two players online, a phone, a long run for balance. The numbers are first guesses.

**One egg per element, and its slimes differ (build 99).** Isaac: "make them actually a little bit different, but still make it randomized when you pick the fire egg."
- **The picker has 9 eggs:** Clear, Fire, Water, Ice, Wind, Earth, Lightning, Light, Dark. An element with several slime lines shows one egg, and it hatches one of them at random each run (Fire: 3, Wind: 3, Lightning: 3, Light: 4, Earth: 6).
- **Each of those lines leans a different way**, for the whole run (`data.js` `FLAVORS`):
  - Tough: 15% more health, 5% slower.
  - Quick: 12% faster, 8% less health.
  - Fierce: 12% more damage, 8% less health.
  - Keen: pulls in pickups from 40% farther, 3% faster.
  - Hardy: 8% more health and 5% more damage, 5% slower.
  - Nimble: 6% faster and 6% more damage, 6% less health.
  - Fire, Wind, Lightning get Tough, Quick, Fierce; Light adds Keen; Earth has all six. Water, Ice and Dark have one line each, so no lean.
- A notice says which you got when it hatches ("It hatched a Tough one: more health, a little slower"), and when a Clear Slime takes its element. Hovering an egg in the picker lists its kinds.
- **Unlocks:** taking an element as a Clear Slime opens that element's egg. Eggs opened before (one line each) still count: any line of an element opens its egg.
- The Hatchery still raises single lines, as before.
- **Not checked:** two players online, a phone. The numbers are first guesses.

**Eggs show and say their element (build 98).** Isaac: "make them somewhat reflect what they are going to be... the clear egg kind of translucent with a shadow in the middle" and "just name them the elements instead of Plub or whatever."
- **New shells, by element.** Fire: reds and oranges with flames. Water: blue waves. Ice: pale blue with a frost cap and crystals. Wind: yellow-green gusts and stripes. Earth: browns and greens with stones, patches and spots. Lightning: purple with a yellow bolt. Light: cream and gold with a sun and stars. Dark: a near-black shell with glowing crescents. Eggs of one element are shades of the same colour with different marks, so no two are alike.
- **The Clear Egg** is see-through, with the dark shape of the slime sitting inside it and two small eyes.
- **Names.** Eggs are called by element: Fire Egg 1 to 3, Water Egg, Ice Egg, Wind Egg 1 to 3, Earth Egg 1 to 6, Lightning Egg 1 to 3, Light Egg 1 to 4, Dark Egg. The picker lists them in that order after the Clear Egg. The slimes that hatch keep their own names (Plubi and so on), and the line under each egg still says them.
- Art: `scripts/art/make_eggs.py` (`ELEMENT_OF`, `ELEMENT_LOOK`, `clear_egg`). Names: `egg-lines.js`.
- **Not checked:** a phone.

**Eggs are earned (build 97).** Isaac: "if we take the character selection away, it might take from the game... maybe after you become an element, you unlock that egg and you can start out as that element." This changes part of build 96 below: the egg picker stays, and clear is no longer forced.
- **The Clear Egg is the only egg a new player has.** It is No. 001 in the picker; the other 22 show as locked.
- **Taking an element opens that slime's egg for good.** The first time your Clear Slime becomes a line at level 5, that line's egg opens (a notice says so). Next run you can pick it and start as that slime the old way, from its own egg.
- **Clear's reward:** 3 bonus status points when it takes its element (`data.js` `CLEAR.bonusPoints`), since an element egg skips the clear levels.
- **Random egg** now picks among the eggs you have opened, not every egg in the game.
- **Versus and Duel** have no Clear Slime: with the Clear Egg picked you get one of your opened eggs, or Plub if you have none.
- **Changed for existing saves:** the five eggs that used to be open from the start (Plub, Nimb, Pomi, Morbi, Brimi) are locked until earned. Eggs already opened through the Hatchery stay open, and the Hatchery still opens eggs as before.
- **Not done:** the Goo Coin item to start as an element (parked). Online, a guest's unlocked eggs are on their own device, so the host cannot check them.
- **Not checked:** two players online, a phone.

**Everyone starts as a Clear Slime (build 96).** Isaac: "the eggs didn't really make sense anymore... what if we pick clear, a white or see-through one, until we pick our first element... wait till level five before you choose."
- **The start:** no egg to choose. Every run begins as the same small see-through Clear Slime. It has no element (nothing is strong or weak against it) and only the plain move. It never morphs by itself.
- **Level 5:** a box asks "Choose your element" with eight buttons (keys 1 to 8): Fire, Water, Ice, Wind, Earth, Lightning, Light, Dark. You become a young slime (a Knight) of that element and can learn its first move. Where an element has several lines (Earth has six, Light four, Fire, Wind and Lightning three), the run's dice pick which. From there everything is as before.
- **No Poison:** no line in the game starts as poison, so it is not on the list.
- **Starting over** (Open World) brings you back as your chosen line's egg, not clear again. A CPU slime, or a player who has stepped away, takes an element at random.
- **Unchanged:** Versus and Duel (they start grown, so they still use the egg pick) and a slime brought from the Hatchery. The old egg picker is still on the main menu's Eggs tile and in the online lobby, but what you pick there no longer matters outside Versus: the host puts everyone in as clear.
- **Parked (Isaac: "we'll revisit that"):** a Goo Coin item in the Lab that lets you start as an element.
- Rules: `data.js` `CLEAR` (`level`, `on: false` for the old eggs). Art: one new sheet, `clear.png`. Test: `scripts/clear-start-test.js`.
- **Not checked:** two players online, a phone, a controller on the element box (keys and clicks were). The Clear Slime is pale: on snow it may be hard to see.

**The hop, redrawn: twice the frames (build 95).** Isaac: "dedicate more resources to the slimes and how they move... I don't know how many more frames you need, but maybe double it."
- **26 walk frames for every slime, up from 13,** played twice as fast, so a hop takes about as long as before and is twice as smooth. All 281 slimes, all five looks each, were redrawn.
- **The frames now carry the shape of a jump,** not only a squash: it sinks and spreads to gather itself, springs off tall and thin with its top thrown forward, rounds out at the top, comes down belly first, flattens on the ground, and wobbles back to itself. Its face is left a little behind the body and looks the way it is going.
- **Giants** still do not jump: they gather, heave their top forward and let the rest roll after, more strongly than before.
- **Your own slime starts each move from the crouch** (it used to start wherever the world's clock was, sometimes mid-air), and when you let go in the air it finishes that hop instead of snapping to the ground.
- The game still lifts the body for the height (a frame has no room for it); the squash it added in build 94 is turned down, since the frames do that now. Numbers: `make_slimes.py` `WALK_N`, `WALK_FPS`, `HOP_T`; `sprites.js` `HOP`.
- Sheets are now two rows, so the widest is about 4,000 pixels across instead of 8,000.
- **Cost:** the download grows (see the build size), and each slime kind on screen holds more frames in memory. Not checked on a phone or with a big crowd.

**Slimes hop when they move (build 94).** Isaac: "it doesn't really look like I'm moving... like it's floating across the screen."
- Every walking slime (yours, friends, wild ones, followers) now crouches, springs up, stretches in the air and flattens as it lands, with its shadow shrinking under it. Small and middle slimes jump about 11 to 20 px; giant slimes are too heavy, so they heave and roll instead.
- **How:** no new pictures were drawn. The 13 walk frames each slime already had only rise a few pixels (all the frame has room for), so the game now carries the whole body through a bigger hop in step with those frames. Numbers: `sprites.js` `HOP` (`on: false` gives the old look).
- Dust puffs now come once per hop, on the landing. Your health and XP bars ride a little higher while you move so the hop does not go through them. Hats follow the hop.
- **Not checked:** on a phone, or with a big crowd on screen. Flying slimes and eggs are unchanged.

**Crossing water (build 93).** Isaac: "water slimes... can cross water. Ice slimes can freeze water as they cross, just where they walk. And then air slimes can make a big leap over the water... automatically when you try to move over the water."
- **Water slime:** walks straight into open water and swims.
- **Ice slime:** the water freezes under and just ahead of it as it walks (about one tile around it); the ice melts again after 14 seconds. Others can walk on that ice while it lasts.
- **Wind slime:** when it is pushed against water it springs over to the nearest ground in that direction, up to 460 px away (about 9 tiles). In the air it cannot be hit. Wider water than that: it stays on the bank.
- **Everyone else** is stopped as before. The "too deep to wade" hint now names the three ways and does not show for those three.
- The rule goes by the slime's element (the same one that picks its move fan). Numbers are in `data.js` `WATER_WAYS`. An egg does none of it.
- **Not done / not checked:** your horde does not follow you over water (they wait and are pulled back by the leash). Wild slimes and CPU rivals do not use these. Lava is untouched. Checked alone in the browser with one slime of each kind; not checked with two players online or on a phone.
- New test: `scripts/water-ways-test.js`.

**The hologram is cut for good (build 92).** Isaac: "cut them for good."
- **Deleted:** the hologram pictures (`assets/sprites/frames/keepers/`, 1.4 MB), the four tools that drew them (`make_keepers.py`, `holo2/3/4.py`), and about 480 lines in `sprites.js`: its sheets, the mist it stood on, its glow, its night re-draw, the smoke and the trail. Every place that drew one in play, on the menu tiles, the title, the lobby and the ranch is removed.
- **The rival's name** used to hang over the rival's hologram, a few steps behind its slime. It now sits over the rival's slime.
- **Found and fixed on the way: the ranch.** Since build 82 you were steering something invisible at the Slime Ranch while your slime trailed after it. You now move the slime itself there too, and there is no "walk up to your slime" before feeding.
- **Still there, on purpose:** the list of the eight old colour names (old saves and rooms carry one), the hidden colour picker on the setup and lobby screens, and the old "slime follows you" rules behind `data.js` DIRECT, which four older tests still run. With the pictures gone, switching DIRECT off would give those rules with nothing to see.
- **Not checked:** the rival's name over its slime was not seen in play (no rival turned up in the test run). The ranch was checked in the browser: the slime moved with the keys.

**Hologram outfits removed (build 91).** Second of the three leftovers from "you are the slime".
- **Cabinet:** the ten hologram outfits and their previews are gone. It now holds Titles, Slimepods and Ranch backdrops. Badges that used to hand out an outfit no longer hand out anything extra; the badges themselves are untouched.
- **"Projection" is out of the text:** the setup tour step, the old pick-your-projection lines, the profile card's "X projection", the Cabinet's blurb. The secret chat code that unlocked a hidden hologram now does nothing.
- **Titles tidied while there:** "Knight Player" and "Baron Player" (an awkward result of yesterday's rewording) are "Young Knight" and "Ring Baron"; "Partner" is "Good Company". The two Slimepedia titles are removed, since the Slimepedia is gone and nobody could earn them, with the leftover Slimepedia rules in `data.js`.
- `js/outfits.js` is deleted. Nobody's save is harmed: an old outfit choice in a save is simply ignored.
- **Still in the files, never shown:** the hologram pictures and the code that drew them, and the hidden picker on the setup and lobby screens. They are what the "one switch" (data.js DIRECT) would need to bring the hologram back. Say if you want them cut out for good.

**Click a slime to send your horde at it (build 90).** Isaac: "when you click... that same clicking will make your swarm attack that."
- The click (tap, or right stick + RT) that used to send your partner now sends the horde: every follower runs to the slime you picked and bites it, wherever it is within 900 px of you.
- It stays their target until it falls, you pick another, or it gets more than 900 px from you. With nothing picked they guard you as before (whatever is hostile close to you).
- A picked slime stays picked that far out for anyone with a horde slot (before, a pick was dropped past about 500 px).
- A follower that is being bitten is held up by the hits, as any slime is.
- `faction-sim.js` _rallyAct, `data.js` HORDE.send. Checked in `scripts/horde-test.js` (5 new checks) with the click sent straight to the game's rules; not clicked by hand in the browser.

**"Keeper" and "partner" taken out of the game's text (build 89).** First of the three leftovers from "you are the slime" (build 82).
- About 200 lines of on-screen text changed, in the menus, HUD, help, tour, Old Glop's Story lines, badges, items, Lab, ranch, modes and online messages.
- **The words now:** "your partner" is "your slime" (or just "you"); "another keeper" is "another player"; "rival keeper" is "rival"; "CPU partners" are "CPU allies"; "Keeper Rank" is "Rank"; "Keeper Lv" is "Base Lv".
- Lines that described the old way were rewritten, not just reworded: Old Glop's welcome ("That egg is you"), the phone stick tip, the level tips, the fall and come-back messages, the arena intro.
- The default name and title for a player with none is "Slime" (was "Keeper"). The rank-5 title "Keeper" is now "Wanderer".
- The pause sheet's "Keeper HP" bar is gone (the hologram could not be hurt anyway); "Partner HP" is "Health".
- **Left for the next step (outfits):** every line that says "projection", the outfit names, and the projection picker.
- **Not touched:** the names inside the code (functions, save fields, picture folders), the "Partner" title in the Goo Coin shop, and old entries in What's New. Versus and duel tips still say to tap a rival's slime to go after it, which is how that mode reads today; not rechecked in play.

**Every egg of yours hatches right away (build 88).** Isaac: "no matter what, if you start out as an egg, it should hatch right away if you are the player."
- The egg you come back as after falling in Open World now hatches in one second too (it was 8). `data.js` RESPAWN.hatchSec. With build 87's start-of-run change, there is no egg wait left for a player anywhere.
- The 10 seconds of protection after coming back is unchanged.

**Hatch straight away (build 87).** Isaac: "start off as an egg and hatch immediately."
- A run starts with one second as the egg (long enough to see it crack), then you are out. It was 8 seconds. `data.js` HATCH.time.
- Wild slimes arrive as you hatch, not a second before.
- **Unchanged:** the egg you come back as after falling in Open World still takes 8 seconds (`RESPAWN.hatchSec`). Say if that should go too.
- A run that ends inside that first second still does not use up packed items (it was: inside the first 8 seconds).

**The Shop: accessories and skins, nothing on sale yet (build 86).** Isaac: "don't worry about adding the actual hats... I want to direct you in what hats or skins I'm going to want for sale... accessories and skins."
- **Renamed and reshaped:** the front-screen button is SHOP. Two shelves: **Accessories** (hats, glasses and whatever else a slime wears; one per place: head, face) and **Skins** (a whole new look; one at a time).
- **Empty on purpose:** the three hats of build 85 are off sale. `js/store-catalog.js` has no items; its header shows the one line it takes to put something on sale. Both shelves say "Nothing here yet."
- **The three hat drawings are kept** as art (Top Hat, Party Hat, Winter Cap in `js/hats-data.js`), for sale to nobody. `DBH.debugHat("tophat")` still puts one on for a look.
- **Payments unchanged** from build 85 (Stripe, switched off until the keys are set: `HOSTING.md`). The server test now brings its own stand-in items, one of each kind.
- **Not drawn yet:** a face accessory and a skin can be listed, bought, owned and chosen, but nothing draws them on the slime yet. That is built with the first one of each (the metal skin Isaac plans). Head accessories are drawn (the hat system).
- **Not done:** a skin that can only be had from the shop needs nothing extra, since nothing else gives skins. Still never run against the real Stripe.
- Files renamed: `js/hat-shop.js` is now `js/store.js`, `js/hat-shop-data.js` is now `js/store-catalog.js`.

**The Hat Shop: cosmetics for real money (build 85).** Isaac: "a shop in the front screen that we will use for real money... I want people to pay real money for these cosmetics."
- **On the front screen:** a HAT SHOP button. Three hats to start: Top Hat, Party Hat, Winter Cap, each shown on your slime, moving.
- **Wearing one:** your slime wears the hat you chose in play, pinned to its head like the crown. Friends in your game see it.
- **Paying:** through Stripe. Buy sends a signed-in player to Stripe's own payment page; card details never touch the game's server. When Stripe confirms the payment, the hat is written into the player's account on the server. Refund in Stripe and the hat is taken back.
- **It takes no money yet.** It sells only once you have a Stripe account and have put its two keys on Railway: the steps are in `HOSTING.md` ("The hat shop"). Until then the shop shows the hats with "Coming soon".
- **Prices are placeholders** ($1.99, $1.99, $2.99): `slime-time/js/hat-shop-data.js`. The price charged is always the server's, never one sent from a browser.
- **Safeguards, tested** (`scripts/shop-test.js`, 23 checks): no checkout without signing in; only items on the list; a hat is granted only by a message with Stripe's signature, paid in full, for our price; a forged, altered or replayed message is refused; told twice counts once; saving the game does not lose a hat.
- **Not done / to know:**
  - **Never run against the real Stripe.** Stripe is stood in for in the test, and this build machine cannot reach it. Do a test-mode purchase with Stripe's test card before taking real money.
  - A player must have an account, and the accounts Volume must be attached on Railway, or what people bought is wiped by a redeploy.
  - Who is wearing what in a friend's game is taken on the wearer's word: a cheat could show a hat they have not paid for on other people's screens. Their own account still would not own it.
  - No terms of sale, refund policy or tax settings are written. Stripe can collect tax, but that is switched on in Stripe, not here.
  - Hats are small on the smallest slimes. The four hat drawings were made by the art tool and checked by eye at a few sizes.
- Files: `shop-server.js`, `js/hat-shop.js`, `js/hat-shop-data.js`, hats in `scripts/art/hats/make_hats.py`. Tester: `DBH.debugHat("tophat")`.

**Every slime redrawn: twice the pixels, lit like jelly (build 84).** Isaac: "give the crown and the slimes even more pixels and even more definition... shading". He approved the mock-up (`slime-shading-options.png`).
- **Pixels.** Every sheet is fine detail now: small and middling slimes 2 sheet pixels to the unit (was 1), big ones 4 (was 2). On-screen sizes are unchanged.
- **Light.** The three flat bands are replaced by the body lit as a rounded mass from the upper left, cut into eight tones of its colour (the darkest leaning to violet, the lightest nearly white), with a big soft shine and its small partner, light glowing through low on the far side, a lit rim inside the dark edge, and an outline in the body's own colour. `scripts/art/slimes/make_slimes.py` GEL / gel_field / _gel.
- **Unchanged:** shapes, sizes, faces, specks, debris, cores, spikes, how see-through the clear ones are, the swirl colours (each swirl colour is lit the same way), and every animation frame count.
- **The crown** is drawn at the same fineness: thirteen widths, with seven points, grooved band, bigger gems under every point and round pearls on the large ones.
- **Size:** the slime pictures went from 19 MB to 38 MB. Each sheet is saved as a palette picture (nothing lost), which is what keeps it to double.
- **To know:** checked by eye on a handful of kinds in the browser and on the title, not on all 281. The art tool no longer reproduces the old sheets (the old `make_slimes.py` is not kept in the build). Rebuilding every sheet takes about 12 minutes.

**The crown is a hat now (build 83).** Isaac: "with the big guys and the crowns, it doesn't really look good on them... [a Santa-hat Poring's] moves with them and stays right where it should on their head." This is the test case for cosmetics.
- **Pinned to the head, frame by frame.** The game reads every frame of a slime for the top of its head, the middle of the head, how wide it is and which way it leans (`sprites.js` headAnchor). Feelers, horns and sparks are ignored: the head starts at the first row a quarter as wide as the body.
- **Drawn on the slime's own pixels.** A new crown (gold, velvet inside, a red gem, blue gems, pearls on the points) in eight widths, each also in fine detail for the big sheets, so a hat pixel is exactly a slime pixel and nothing is stretched. Light from the upper left, a dark outline, a soft shadow where the rim meets the gel.
- **It moves with the body.** It takes the body's squash and lean, follows the head on a spring so it settles a beat behind, and tips back as the slime surges.
- **Any slime, any hat.** `DBH.hats.draw(ctx, hat, key, anchor, time)`; a new hat is one drawing function in `scripts/art/hats/make_hats.py`. Only the Crowned slimes wear one so far: nothing is for sale yet and your own slime has no hat slot yet.
- Files: `js/hats.js`, `js/hats-data.js` (made by the tool), `assets/sprites/hats/crown.png`, `docs/hat-sheet-crown.png` (every size, enlarged).
- **To know:** checked by eye on three kinds (Plubar, Nimbi, Volmar) in the browser, not on all of them. Leaning turns the crown a few degrees, which roughens its pixels a little while it leans.

**You are the slime (build 82).** Isaac: "no more hologram... we're not dragging a slime. Now we're going to be the main slime."
- **Movement.** Your stick/keys move the slime itself. Nothing walks ahead of it and nothing trails behind. It still aims and fires on its own. Before it hatches, you are the egg.
- **Gone from play:** the hologram (yours, your friends', the rival's), the slime running to keep up, wandering off toward enemies by itself, being sent to a clicked slime or a clicked spot (a click now only aims).
- **Gone from the menus:** the projection on the mode tiles and the lobby, and the "Your projection" card when setting up a run.
- **Down or fainted:** you stay where you fell (before, the hologram could still walk).
- **How it's built:** one switch, `data.js` DIRECT. Under it the old "keeper" is still what your input moves (position, Base level, status points, camera); the slime is pinned to it and it is never drawn. The old follow rules are still in the code behind the switch, and four older tests now run with the switch off.
- **Not done:** the slime walks where the hologram could, so one that can fly or swim does not cross water on its own any more. Text all over the game still says "keeper" and "partner". Projection outfits are still listed and now do nothing. Warp bursts that used to dart between enemies now stay with you. Not tried with two players online, on a phone, or in PvP.
- Test: `scripts/direct-test.js`.

**Wild hordes (build 81).** Isaac: "random hordes of slimes roaming around."
- A band of 6 to 10 wild slimes (up to two kinds, taken from what is about) gathers out of your sight and roams as one, each with a small red pennant. A notice says one is near.
- From 2 minutes in, off the gentle start: a roll every 40 seconds (60%), at least 100 seconds apart, two bands at most.
- Come within about 230 px, or hit one, and all of it comes for you. Out of its sight for 6 seconds and it gathers up and roams on. Left very far behind, it is gone.
- Beat the last one: 30 Drops and a ring of XP. Its members can be recruited into your horde like any slime.
- A band does not fight within itself, but it does brawl with other biomes' slimes it walks into, and with your horde.
- Its own dice: nothing else in a run rolls differently. Not in Versus or duels.
- **To know:** numbers are a first pass, untested by a person. On a map with a lot of water a band can get strung along a shore. Not tried with two players online or on a phone.
- Rules: `data.js` WILD_HORDE. Code: `js/net/horde-sim.js`. Test: `scripts/wild-horde-test.js`. Tester: `DBH.debugWildHorde(dx, dy, n)`.

**The horde (build 80).** Isaac: "throughout the game you can gather quite a few slimes following you around to help you out... relatively easy to acquire and to lose."
- **Slots.** Status window (T): a Horde box at the top. Spend status points on a slot instead of a stat. Six slots to buy, costing 3, 4, 6, 8, 10, 12 points.
- **Recruiting.** With room free, a wild slime you (or your horde) beat lies where it fell for 14 seconds. Walk up and press E: it joins, no dice. One lies there at a time, the newest. Never one of a higher rank than your partner, and never a boss, Crowned slime, infected slime, nemesis or rival.
- **Size.** Slots by rank: Seedling I and II 1, Knight 2, Baron and Warden 3, King 4, Emperor 5.
- **Fighting.** A horde slime keeps near you, goes for anything hostile close by, and what it beats counts as yours (XP, drops, and a slime to recruit). It has 1.6x the health and 1.4x the bite of a wild one of its kind. Wild slimes fight back at it, and one that bites a wild slime draws that slime onto itself for 3 seconds.
- **Losing them.** A horde slime that falls is gone and its slots are free. You can also let one go from the Status window. Outrun one by a long way and it is brought back to your side. At the ranch they wait and are left alone.
- **Cards.** Once you hold a slot, four more level-up cards can come up: Small Fry (1-slot slimes +8% damage a level), Big Bruisers (2+ slots, +8%), Thick Skins (+6% health), Room for More (+1 slot, twice).
- **What it replaced.** The old catching (beat 45 of a kind, a 6% try) and the single caught companion with its passive and Merge morph can no longer be reached. Their code is still in the files.
- **Not done / to know:** numbers are a first pass and untested by a person. No horde in Versus or duels. In Night Siege wild slimes don't turn on the horde (that mode switches slime-against-slime fighting off). The horde cards reuse the sword, heart and magnet icons. Not tried with two players online or on a phone.
- Rules: `data.js` HORDE. Code: `js/net/horde-sim.js`. Test: `scripts/horde-test.js` (replaces `catch-test.js`).

**Memories screen removed (build 79).**
- The Memories screen (the old Vault), its menu button and its tour step are gone, along with the leftover kept-slime code behind it.
- **Still working, just without a screen:** a partner that reaches Baron or beyond leaves a memory, and the next egg of that line hatches with 1 to 3 skill points. The run-over screen and the egg picker still say so. (Isaac: say the word and this goes too.)

**No Slimepedia, no carrying caught slimes over (build 78).**
- **Slimepedia: gone.** The button, the screen and `js/slimepedia.js` are removed, and so is the Discoveries tile on the menu. (The Slimepedia's page rewards went with it.)
- **Catching is for that run only.** A slime you catch still joins you as an ally for the rest of the run. It is no longer kept afterwards, and nothing can be brought into the next run. Anything already kept is cleared.
- **The Vault is now Memories.** That screen only ever held two things: kept slimes and partner memories. The kept slimes are gone, so it is renamed and shows just the memories.
- **Still there for now** (Isaac: to be decided): catching itself, the Hatchery, the Eggs screen, and the Morph Log behind the old Discoveries tile (no longer reachable from the menu).
- **Fix:** the menu's name plate could come up as one line instead of two, depending on what loaded first. It is always SLIME over TIME now.

**Bigger name on the front screen (build 77).** SLIME over TIME, on every screen size. On a desktop it fills the whole gap between the menu panels (about 40% wider than before, the two lines closer together). On a phone it is two lines as well, about twice the height it was, and the menu cards start under it.

**The wordmark, dressed as the elements (build 76).** Each letter now looks like its element, not just its colour: S is molten lava with flames on top, L is clear water with bubbles, I is rock with moss and grass, M is wind with pale curls, E has a lightning bolt through it and sparks, T is bubbling acid with fumes, I is ice with frost and icicles, M shines with little stars round it, E is shadow with a violet rim and wisps. `element_fx` in `scripts/art/logo/make_logo.py`.

**The wordmark, in the elements' own colours (build 75).** Each letter is one element, in that element's colour as the slimes wear it: S fire, L water, I earth, M wind, E lightning, T poison, I ice, M light, E dark. Each carries a few specks the way its slimes do (embers, bubbles, pebbles, sparks...). Still fat, glossy and three drips. `"elements"` in `scripts/art/logo/make_logo.py`.

**The wordmark Isaac picked (build 74).** The nine-colour one, reworked: every letter a different slime colour, turned up brighter than the sprites so the name pops; fatter, glossier letters with a broad band of light and a darker belly; and only three drips. `"pop"` in `scripts/art/logo/make_logo.py`; `assets/app/logo-wide.png` and `logo-stacked.png` are rebuilt from it.

**New front screen and wordmark (build 73).**
- **The wordmark:** SLIME TIME in big, dripping slime letters, drawn from scratch (hand-built letters, no font) by `scripts/art/logo/make_logo.py`. Two pictures in `assets/app/`: `logo-wide.png` (one line) and `logo-stacked.png` (SLIME over TIME). The wide menu uses the two-line one, filling the open middle; phones use the one-line one. The look in the build is "goo green"; three other looks (sherbet, nine elements, stacked badge) are in the same script, one word to switch.
- **The scene:** no egg and no keeper on the front screen any more. One slime, a different kind each visit, dinks about the meadow: it hops off somewhere, stops, looks about, now and then jumps for no reason. Clicking the scene makes it jump. (`drawDinker` in `js/title-scene.js`.) The egg-pick screen still shows the egg.
- The sky's name sits under the wordmark now.

**Moves go by element: the fans (build 72).** The biggest change since the rename. A slime's moves now come from its element (its colour), not from which creature it is.
- **Nine elements:** fire, water, earth, wind, lightning, poison, ice, light, dark. Nature and Beast are earth, Machine is lightning, Slime is poison, Holy is light.
- **What you start with:** Plain Spurt and one move of your own element (Scorch Lob for fire, Mist Plop for water, ...). Neither is a choice.
- **The fan:** 18 moves an element, 2 then 4 then 12. Fork 1: pick 1 of 2. Fork 2: your pick opens its own 2, pick 1. Fork 3: that pick opens its own 3, pick 1. The side you leave closes, with everything under it. 12 different final moves an element.
- **When a fork opens:** every 10 Job levels: 10, 20, 30. When one is open, the level-up cards are exactly its moves. In between, points go into the moves you own and the masteries.
- **Slots:** unchanged (2 / 2 / 3 / 4 by rank, +1 from the Lab). By the end you own 5 moves and carry 4. With the Lab's Move Slot you may take a second final move.
- **Only existing moves, each in its own element.** Nothing was moved from one element to another (a test checks it). Poison only ever had nine moves, so ten were written for it: Mire Gob, Bog Burst, Sludge Slam, Venom Lance, Mire Trap, Ooze Skip, Muck Pop, Scum Drop, Slop Rebound, Bog Stream. They borrow their numbers from existing moves of the same kind and do not have their own effect art yet.
- **Gone from play:** the per-creature move kits, the grow-into chains and the old Knight choice. 172 moves are in use (162 + 9 starters + Plain Spurt), down from 646. The other move data is still in `js/data.js` and `js/moves.js`, unreachable, because a warp surge still borrows from the old pools and the effect art is keyed to it; it can be cut out in a later pass.
- **Emperor:** the x1.6 punch now goes to the final (fork 3) moves. The ultimate on R is unchanged.
- **Egg screen:** an egg's blurb and move list now show its element and that element's fan.
- **Where:** `MOVE_FAN`, `FAN_STARTER`, `FAN_RULES` at the end of `js/moves.js`; the rules are `fanBlocked` / `fanOpen` in `js/skill-tree.js`; test `scripts/fan-test.js`. `scripts/signature-test.js` (the old chains) is removed.
- **Not done:** wild slimes do not use the fans (they fight as before); the skills window lists the 19 moves in a column with their state ("Opens at Job Lv 10", "Closed: you took ...") rather than drawing the fan.

**One face per line, and sherbet swirl slimes (build 71).**
- **A line keeps its face.** Eyes and mouth now belong to the family line (the Sprout a creature grows from, following the standard morphs), so a slime looks like the same creature from Sprout to Emperor and different lines read as different personalities. 44 lines. `"line"`, `"eyes"`, `"mouth"` in `scripts/art/slimes/species.json`.
- **Star eyes** go with the line too: its big slimes have the black stars, its smaller ones solid eyes (stars need the room). The Plub line is one: stars and a jagged mouth.
- **Sherbet swirl slimes.** Any wild slime, of any kind, turns up now and then (about 1 in 25) as a sherbet swirl: marbled bands of orange, raspberry, lime and cream that sway inside it as it idles and moves. Same slime, same face, same rules; only the look. `swirl: 0.04` in `SLIME_SPAWN` (`js/up-atlas-index.js`, written by `build_game.py`); the fifth sheet per creature is `<name>_s.png`.
- **Three more colour sets are ready but not used:** rainbow, berry and citrus (`SWIRLS` in `make_slimes.py`).
- **Size:** the sprite folder is now about 19 MB (was 12), because every creature has a fifth sheet.
- **Testers:** `DBH.debugWild("plub", 100, 0)` puts an ordinary wild slime near you; set `SLIME_SPAWN.swirl = 1` in the console first to make every new one a swirl.

**Sprout eyes and star eyes (build 70).**
- **Sprouts:** the white is out of their stalk eyes; each stalk ends in a plain black dot (dark Sprouts: a glowing one).
- **Big slimes:** black star eyes are a fifth kind of eyes, for the big slimes only. 37 of the 176 have them (`"eyes":"star"` in `scripts/art/slimes/species.json`).

**New faces: no smiles, no white marks in the eyes (build 69).** Every creature is dealt its own face, and it keeps it.
- **Eyes (no white marks):** solid dark (113 creatures), narrow and tall (65), glowing pupil (58), slanted and angry (45).
- **Mouths (never a smile):** none (73), flat line (64), small dot (57), fangs (47), jagged (40). Common slimes can have a mouth now too.
- **Top tier:** the same faces as everyone; their star, slit and extra eyes and the toothy grin are gone. They still have the glowing core.
- **Unchanged:** Old Glop keeps his brows and moustache.
- **Where:** each creature's `eyes` and `mouth` are written in `scripts/art/slimes/species.json`; the shapes and the odds are `EYE_KINDS`, `MOUTH_KINDS`, `EYE_ODDS`, `MOUTH_ODDS` in `make_slimes.py`. All 1,124 sheets were rebuilt; sizes and the sprite index are the same.

**Crowned slimes: the crown sits, they blob along, a little smaller (build 68).**
- **The crown sits on the head.** It is placed on the top of the body as drawn in that very frame (`drawCrowned` in `js/sprites.js` hands the spot back), sunk a little into it, so it rides down when the slime spreads out and back up when it gathers.
- **They no longer slide.** A Crowned slime gathers itself up tall, then surges forward spreading out low and wide, about once every two seconds. The rules move it on the same beat (fast on the surge, nearly still while gathering), so it travels when it spreads. `gait` and `lurch` in `CROWNED` (`js/data.js`).
- **A little smaller:** drawn 1.9x (was 2.2x), body 1.6x in the rules (was 1.8x), and never taller than about 215 px on screen (was 250).
- The health bar and name stay steady above it instead of bobbing with the gait.

**Big slimes redrawn in fine detail (build 67).** The big slimes (Baron and up, 176 of them, and so every Crowned slime of those kinds) were drawn on a small grid and stretched 3 to 4 times on screen, so their edges looked blocky next to the small ones. They are now drawn with twice the pixels each way.
- **Shape:** the outline, the shading bands and the see-through layers are worked out at the full resolution, so the curve of the body is smooth and the outline is a thin line instead of a thick step.
- **Shine:** a curved shine follows the lit shoulder, with a soft band of bounced light inside the shaded edge.
- **Details:** eyes, mouths, specks, debris, spikes and sparkles stay where they were and the size they were, with their corners rounded.
- **Small slimes are untouched** (all 420 of their sheets are identical, file for file).
- **How:** `HD = {"giant": 2}` in `scripts/art/slimes/make_slimes.py`; big sheets are 96x96 a frame and marked `"hd": 2` in `js/up-atlas-index.js`; `js/sprites.js` (`sheetDensity`) draws them at half the scale so sizes, shadows and hit boxes in the game are what they were. The sprite folder grew from about 7 MB to 12 MB.

**Crowned slimes (build 66).** A new roaming mini boss: a really big slime with a gold crown.
- **What it is:** any kind of wild slime that is on the map at the time, drawn about twice the size with a crown, its name ("Crowned Plubar") and a gold health bar. Gold diamond on the minimap, and a notice when one turns up.
- **How it behaves:** it strolls about by itself. Walk within about 210 px, or hit it, and it turns on you; get about 560 px away and it goes back to roaming. One that ends up very far from everybody is gone.
- **When:** from 2:30 into a run, a 50% roll every minute, one at a time, at least 2:30 between them. Never while you stand in the starting zone.
- **How tough:** 6x the health, 1.35x the damage and 0.85x the speed of the same slime uncrowned.
- **What it pays:** a ring of 8 XP orbs (1.5x each) and 40 Drops, on top of its normal loot.
- **Where the numbers are:** `CROWNED` in `js/data.js`. Rules in `js/net/mission-sim.js` (`_updateCrowned`, `_crownDown`), drawing in `js/game.js` (`drawCrown`). Test: `scripts/crowned-test.js`. Testers: `DBH.debugCrown("plubar")` in the console puts one beside you.
- **Also:** the hatch and morph card said "Evolution"; it says "Morph" now.
- **Not yet:** Crowned slimes are not playable or catchable as crowned, and they use no special moves.

**Data is now goo (build 65).** The resource runs pay and eggs eat is called **goo** everywhere on screen: Goo Chip, goo cache, Vital / Battle / Study / Swift Goo, Goo Tap, Goo Magnet, Goo Miner, and the how-to-play text. Only wording changed; the code still keeps it in fields named `data`, which no player sees.

**Final sweep (build 64).** A search of every file for the old franchise's words, creature names and move names now comes back empty apart from the items listed last.
- **Ranks and types inside the code:** the old rank and type words that were still used as keys are gone. Ranks are `Seedling I`, `Seedling II`, `Knight`, `Baron`, `Warden`, `King`, `Emperor`, `Emperor+`; types are `Pure`, `Plague`, `Feral`. On screen they still read Sprout, Squire, Knight, Baron, Warden, King, Emperor, High Emperor and Pure, Blight, Wild (`D.RANK_NAME`, `D.ATTR_NAME`).
- **On screen:** the Dark Area is now **the Gloom** (biome, world event, badge text). Morph banners say morph, not evolution. The merge badge is Merger.
- **Ids:** Shell Stones are `ss_ember`, `ss_gold`, `ss_glow`, `ss_spark`, `ss_gale`, `ss_dawn`; Slimepod colours are `slimepod-ember`, `-frost`, `-gale`, `-spark`, `-moss`, `-tide`, `-dawn`, `-glow`, `-bloom`, `-gold`; the two redrawn props are `thornknot` and `gloomhorn`.
- **Files:** `js/vs-knight.js`, `js/net/plague-sim.js`, `scripts/plague-test.js`, `scripts/seedling-nest-test.js`.
- **Fixes found on the way:** a second lobby bot asked for a creature that did not exist (now Melar); two rarity entries pointed at creatures not in the game.
- **Hidden rules unchanged:** the before/after dump matched again (two type words, Young Bird and Young Dragon, are worded so the home-biome rule reads them as before).
- **What the search still finds, on purpose:** `digi-night` in `HOSTING.md` and `build-desktop.bat` (your repo and Railway service), and plain English: the ultimate move, megaton, miracle, digits.
- **Left for you to decide:** creature `type` words in the tree (Reptile, Young Bird...) are plain words but came with the old roster; this file and `ROADMAP.md` were word-swapped, so old entries read oddly in places.

**Names inside the code (build 63).** Step 4b: nothing in the code, the data or a saved game uses an old name any more.
- **Creatures and moves:** all 281 creature ids and the move ids are the slime names (`plub`, `emberLob`, ...). Code names, CSS classes and save fields follow: keeper, slimepod, shellstone, sigil, gooCoins, vault, slimepedia, morph.
- **Hidden rules are unchanged.** Everything the game used to work out from an id (rarity rolls, bloodlines, shiny odds, favourite food, move icons and effects, the weekly map) is now a fixed table (`HASH_PIN`, `LINE_PIN`, `FORM_PIN`, `SHINY_PIN`, `ICON_PIN`, `FAVE_PIN`, `LOOK_PIN`). A before/after dump of every rule matched.
- **Everyone starts fresh.** Progress from before Slime Time does not carry over. `js/fresh-start.js` loads first and clears the old save in each browser once (the login stays). The account server deletes any stored save without the new mark instead of sending it, and the leaderboard server empties its boards once. Usernames and passwords still work. This cannot be undone once it is deployed.
- **Fallback art:** the hand-drawn stand-in creatures are gone; an id without a sheet draws a plain slime.
- **Art tools stand alone:** `scripts/art/slimes/species.json` holds each creature's body and rarity, and `build_game.py` reproduces the shipped sheets and index exactly. Sheets were rebuilt once: same sizes, decoration specks moved slightly.
- **Small fixes:** lobby bots could ask for a creature that did not exist (now Bolb); four fusion recipes for creatures not in the game are removed; two shop pictures had lost their file names.
- **Kept on purpose:** save keys still start with `dbh_`, and `HOSTING.md` still says `digi-night` where it means your GitHub repo and Railway service, because those are still called that.

**File names and developer notes (build 62).** Step 4a of making the game Isaac's own title: everything named on disk. The internal ids inside the code are step 4b.
- **Game folder:** `slime-time` (was the old project name). `host-game.js` and `boards-server.js` look there now. If the old folder is still in your GitHub repo, delete it there.
- **Sprite sheets:** `assets/sprites/atlases-slimes/<slime name>.png` (plus `_d`, `_c`, `_cd`), listed per creature in `js/up-atlas-index.js`; each sheet is named after its creature.
- **Eggs:** `assets/sprites/frames/eggs/egg_<slime name>_p0.png` (`eggFile()` in `js/sprites.js` works the name out from the creature's sheet). **Keepers:** `assets/sprites/frames/keepers/`.
- **Removed from the build:** the old source and credit notes, the old sprite manifest, the three evolution-tree pictures, the evolution and rarity write-ups, the signature-move write-up and the two scripts that built data from the old sources. `README.md` is rewritten. `ROADMAP.md`, `HOSTING.md` and the docs that stay use the new names.
- **Skill group:** Claws is now Swipes.
- **Not done yet (4b):** creature ids, move ids and words like the old device and player names are still used inside the code and in saved games. Changing them reshuffles anything the game seeds from an id (the hidden extra conditions on rare morphs among them) unless those are pinned first, so that step is its own build.

**Every egg its own colour (build 61).** Isaac: "more distinct colour" (eight of the 22 eggs were olive and cream, because that many Sprouts use the earth look).
- The 22 eggs take 22 hues spread evenly round the colour wheel (`wheel()` in `scripts/art/make_eggs.py`); they no longer copy their slime's colours. The fire starter keeps an orange and the ice starter a blue. Shells alternate pale with a vivid pattern, vivid with a pale pattern, and pale with a deep pattern.
- Art only: no code changed.

**One egg for each Sprout (build 60).** Isaac: "I only want there to be as many eggs as there are beginning forms."
- **22 eggs, 22 Sprouts.** Each line has one shell: its own pattern (dots, spots, stripes, zigzag, flames, stars, patches, sash, diamonds, cracked; they repeat after ten) in colours read off its Sprout. The 235 egg images are now 24 files: the 22 designs, plus two copies shown for an instant while a shell loads.
- **No more shell re-rolls:** `EGG_PATTERNS` is 1 (`js/sprites.js`), so picking an egg no longer changes its pattern.
- **Random and mystery eggs:** the new frame `egg_any` shows one of the 22 (the random egg flips through them; a Hatchery mystery egg shows one picked by its seed, which says nothing about what will hatch).
- **Generator:** `scripts/art/make_egg_base.py` writes the plain shell to `scripts/art/egg_base.png`; `scripts/art/make_eggs.py` paints the 22.

**Original art in place of the borrowed pieces (build 59).** Step 3 of 5 of making the game Isaac's own title.
- **Eggs:** a new shell outline and shading drawn from nothing (`scripts/art/make_egg_base.py`), then all 235 egg images regenerated on it. Line eggs take their colours from the new slime sheets (`scripts/art/make_eggs.py` now reads `atlases-slimes`). The eight swirl eggs became drip eggs.
- **Scenery** (`js/terrain-art.js`, same prop ids and footprints, so maps and collisions are unchanged): booth -> jelly jar; street lamp -> mushroom lamp; vending machine -> goo barrel; streetcar -> giant snail shell; thorn knot -> thorn knot; gloom pylon -> gloom horn; TV screens -> standing pools; bus stop and warning sign -> wooden signposts; telegraph poles and wires -> lantern posts and rope lines; rusty gear -> half-buried stone ring. The summoning pylon is a crooked tusk with goo veins and a gloom orb.
- **Old Glop:** his own sheet, a mossy giant slime with white brows and a moustache (`ELDER` in `scripts/art/slimes/build_game.py`).
- **App icons:** a slime on a green tile (browser, phone and Windows app).
- **Removed:** the old item-icon crops, their loader (`js/item-art.js`, already switched off) and the four scripts that made them.
- **Checked and left alone:** the keeper holograms, the pickups and the move icons are drawn by this project's own scripts; nothing borrowed remained in them.

**New names for every move (build 58).** Step 2 of 5 of making the game Isaac's own title. List approved by Isaac on Dec 1.
- **All 646 moves** have a new two-word name (element word + shape word) and a plain one-line description that carries over the effect the old text mentioned (slows, burns, knocks back, passes through, bursts on landing).
- **Where:** one table at the end of `js/moves.js` (`SLIME_MOVE_TEXT`, applied by `DBH.applyMoveText()`). To rename a move, change it there.
- **Why a table and not the definitions:** many moves are built from templates as the game starts, and their internal ids are made from the old names. Renaming the definitions would change the ids and break saves, so the old names stay inside `js/moves.js`, `js/data.js` and `js/species-catalog.js` until the internal-id step.
- **Visuals unchanged:** each move's effect art is designed from the words of its original name, so those words are kept as `lookName` / `lookText` and `js/sig-fx.js` reads them.
- **Known mismatch:** a few new names no longer describe what the effect looks like (a move that shows bubbles may now have a fire name, because names follow the move's element).

**New names for everything players read (build 57).** Isaac: remove everything slime and make it his own title. This is step 1 of 5: the words on screen. Glossary approved by Isaac on Dec 1.
- **Creatures:** all 281 have original names (264 different ones; costume variants share their base name). Each family shares a root and the ending shows the rank: Plubi, Plubin, Plub, Plubar, Pluboom, Pluborus.
- **Words:** morph (was the old evolve word); ranks Sprout, Squire, Knight, Warden, Baron, King, Emperor, High Emperor; Keeper (the player); Old Glop (the guide and shopkeeper); Slimepod; Goo Coins (menu) and Drops (in a run); the Vault; Slimepedia; Slime Ranch and ranch gates; Gel Charms; Shell Stones; Sigils and Sigil Pieces; Gloom Pylons; the Mire; Sprout Hollow; Jelly Plains and Dry Crust; types Pure, Wild and Blight.
- **How it was done:** about 3,200 pieces of text in 190 files, changed only inside on-screen text and comments. The rules still use the old internal keys, so play and saves are unchanged. Anything that prints a stage or a type goes through `DBH.rank()` / `DBH.attrName()` (end of `js/data.js`).
- **Removed:** the fan-project notice on the menu, the old-source notes inside the morph data, and the creature "type" line in the Slimepedia.
- **Still to do:** move names (646, many borrowed) and their descriptions, which still describe the old creatures' bodies; eggs, item icons, keeper sprites and the phone-booth / pylon scenery art; internal ids, file names and dev notes (this file's older entries included); then a final sweep.

**Slime Time: every creature is a slime (build 56).** Isaac: swap the slime sprites for original slimes from his Slime Art Bible so a legal version can be sold, and rename the game to Slime Time.
- **New name.** The title logo (`js/title-scene.js`, `paintLogo`), the page title, the phone/app name, the Windows app name and installer (`Slime-Time-Setup.exe`), the server messages and the menus all say Slime Time. Left alone on purpose: the folder `slime-time`, the package/repo name `digi-night` (GitHub and Railway use it), the weekly-challenge seed, and the Windows app id, so saves, deploys and installed apps keep working.
- **New art.** All 281 creature sheets are original slimes, drawn pixel by pixel by `scripts/art/slimes/` (no third-party art). They live in `assets/sprites/atlases-slimes/`; the old `atlases-slimes/` sheets and their preview images are removed from the game.
  - Element decides the colour: fire, water, earth, wind, lightning, poison, ice, light, dark. The game has ten elements and the bible nine, so Nature and Beast both use the earth look, Machine uses lightning, Slime uses poison and Holy uses light.
  - Stage decides size and how much you see inside: Sprout tiny plain, Squire tiny grainy, Knight standard, Warden standard see-inside, Baron giant, King giant with an inner layer and a smile, Emperor giant with a glowing core, odd eyes and a grin. This does not use the hidden rarity tiers, so it gives nothing away.
  - Six body shapes are mixed through the roster; the look is fixed per creature.
- **Four looks each, rolled per creature.** Solid, debris, see-through, see-through with debris (`<id>.png`, `_d`, `_c`, `_cd`). `js/sprites.js` `slimeLook` picks one from the creature's own id number, so it never changes while it lives and every player sees the same one. Odds are in `SLIME_SPAWN` in `js/up-atlas-index.js`: 28% see-through; debris in 45% of those and 30% of solid ones. Partners, portraits and menus use the solid look.
- **Sizes are unchanged.** Each sheet says how big the body is in its frame (`bh` / `bw`), so slimes are drawn at the same on-screen heights and with the same hitboxes as before.
- **Style sheet.** `docs/slime-style-sheet.png` is the reference for any new slime.
- **Not changed yet (still slime):** creature names, move names, evolution lines, Old Glop, the Slimepod, Goo Coins, phone booths and Gloom Pylons, the profile pictures and item icons, and the "unofficial fan project" notice at the bottom of the menu. These need their own pass before the game is sold.

**A smaller egg on the menu (build 55).** Isaac: make the egg a little smaller.
- On the main menu the egg (and its glow) is drawn at 75% of its old size (`js/title-scene.js`, `ek`). Its hill, your keeper and the babies are unchanged. The egg-pick screen keeps the full-size egg.

**A tidier main menu (build 54).** Isaac: rework the mode screen to feel more consolidated (PokéBonk's menu as the reference, not a copy). He picked mockup C, with the egg and the slime visible instead of hidden behind the buttons.
- **Wide screens** (at least 1200 × 620; `css/hub.css`, the build 54 block):
  - **PLAY panel down the left:** the four modes as banners, each with its art on the left and its name and description on the right. The SOLO OR CO-OP / ONLINE ONLY tag sits on the art.
  - **YOUR SLIME down the right:** Hatchery, Eggs and Discoveries.
  - **Menu dock at the bottom right:** Vault, Cabinet, Lab, Items, Slimepod, Badges, Slimepedia, League and How to Play, in two rows.
  - The logo and the sky chip are centred over the open middle. The profile chip and the top-right buttons are unchanged.
- **The egg scene** (`js/title-scene.js`): on this layout, the egg on its hill, your keeper and the two babies stand in the open gap between the panels. They're still the same size and still hanging out round the egg, just a little closer so the whole group fits. It follows the menu if the window is resized.
- **Narrower windows and phones** keep the old layout. Below 1200 px the gap is too narrow for the egg scene.
- Every button does the same as before; only where things sit changed. The mode cards' name and description are now wrapped together (`hub-mtxt`), which changes nothing in the old layout.

**The season 1 phone booth (build 53).** Isaac sent a photo of the the old reference art booth; build 52's booths didn't match it.
- **Redrawn from the photo** (`js/terrain-art.js` phonebooth):
  - a thick orange roof slab, and thin silver posts (doubled at the front corners)
  - glass you can really see through: it is drawn see-through (new `clear()` helper), so the ground behind shows, with a few glints
  - inside, a grey post carrying the green payphone: silver face, coin slot, keypad, and the handset hung down its left side on a curly cord
  - a directory board angled under the roof, and a shelf with a blue phone book
  - a grey concrete slab underfoot
- **Snow:** a white roof, frosted glass and a drift at the foot. **Bog:** sinking into the mud.
- Footprint unchanged. Build 52's green-roof version is gone.

**Real phone booths (build 52).** Isaac: the phone booths didn't actually look like phone booths.
- **Redrawn** (`js/terrain-art.js` phonebooth) as the Japanese public booth from the Mire's beach, seen a little from the side so it reads as a box:
  - a silver frame and a darker side panel going back
  - a white roof slab with a green sign and a white handset symbol
  - clear glass with diagonal glints, and a solid kick panel at the bottom
  - the door handle
  - inside: the lime-green payphone (handset across the top, small screen, keypad, coin slot, curly cord) on a shelf, with a yellow phone book under it
- **Same new look** for the snowed-in booth (snow on the roof, frost on the glass, a drift at the foot) and the one sinking into the bog.
- Slightly bigger than before (40 × 74 instead of 32 × 66). Its footprint (what you bump into) is unchanged.

**Giant hologram fix (build 51).** Isaac: after picking a biome and spawning in, his hologram was as big as the screen and slowly shrank to normal.
- **Cause:** each hologram remembers the run-clock time of its last turn, for the quick squash when it turns (`js/sprites.js`). A new run restarts the clock at 0, but that time wasn't forgotten, so the game thought the turn was still to come. The squash math then made the hologram huge, and it shrank as the new run's clock caught up with the old turn time.
  - It only happened when you started a run after already playing one, without reloading the page. It affected every hologram (yours, friends', rival keepers).
- **Fix:** a new run clears the remembered turn (and the afterimage trail), and the squash can never go past one normal squash.
- **Checked:** turning at 10 minutes into one run and then starting another measured 1,352 px tall on build 50 and 84 px (normal) on build 51.

**A bigger, brighter Hatchery (build 50).** Isaac: the care buttons should be bigger and more colourful, the info bigger and bubblier, and the screen should use the full width instead of feeling cluttered.
- **Full screen:** the Hatchery uses the whole window (up to 1900 px wide) in three rounded panels: the stand (slots, your slime, its progress and diet), **Care** in its own middle column, and your data, treats and bloodline.
  - Below 1240 px wide: stand and Care side by side, data underneath. On phones: one column, with Care straight under your slime.
- **Care buttons:** Feed, Treat, Clean, Play, Train and Sleep are big candy-style buttons in a 3 × 2 grid, each with its own colour and picture (🍖 🍬 🧽 ⚽ 💪 🌙, ☀️ to wake). They lift on hover and press down on click, and they grow on taller screens. Clean greys out when there's nothing to clean.
- **Meters:** Hunger, Mood and Energy are cards with an icon, a big number and a thick rounded bar. Mess shows the droppings or "Spotless". A low meter glows red.
- **Bigger, rounder text and panels everywhere on the screen:** personality, the message (now a speech bubble), training and treat choices (pill buttons), slots, data rows, the fed bars, treats, bloodline notes and Hall of Fame.
- **Before it hatches,** Care shows a bobbing egg and what to do.
- Nothing about how care works changed; only how it looks. The old care styles were replaced rather than overridden, so no duplicate CSS was left behind.

**Release tidy-up (build 49).**
- **Phones:** the home box (build 46) and the war-orders box came after the phone layout, and on a phone they pushed down over the Warp button and the run timer.
  - Now, on phones only, the timer sits under the minimap.
  - The Home box is one line (biome, health, bar); its raid line shows again while raiders are at the walls.
  - The Last Stand box drops its description line. The war orders box is hidden in Simple HUD; it's in the run menu's war map.
- **Duplicates checked:**
  - **Rarity code:** the only copied code is `js/rarity.js` (the player's copy: offline ranch, local screens) and `js/net/rarity-sim.js` (the host's, with its own clock). They're kept apart on purpose, because their mood and clock rules differ. A note at the top of each file now says so.
  - **Coin image:** `bits_3.png` was the same picture as `bits_1.png`. The coin animation reuses that frame now, and the extra file is gone.
  - **Launchers:** `start-online.command` and `start-online.sh` are the Mac and Linux launchers and are meant to be the same.
- **Removed:** `serve-game.py`, an old test server that pointed at a folder that doesn't exist and that `host-game.js` replaced.
- **Hidden requirements stay hidden:** the developer list of evolution requirements (`DBH.evaluateBranches`) now only works in debug mode. Before, anyone could call it from the browser console.
- **Checked for release:** all automated tests, the evolution data check, a 5-minute bot run, a three-player online game (homes, lobby tags, a home falling in One Life), the phone layout, and a clean page load with no missing files or errors.
  - Images were already packed tight; lossless re-packing saved only 2%, so the art was left alone.
  - The server already compresses and caches the game's files.

**Only your own home puts you out (build 48).** In One Life, Ranked or Weekly:
- **With friends:** when a home falls, only the players of that home are out. Everyone else keeps playing.
- **Out means out:** you go down for good and watch your friends with the left/right spectator view. The messages and the Home box say "you're out". Teammates can't revive you, and a ranch visit won't stand you back up.
- **Alone,** or when the last player still up is knocked out, the run ends as before ("YOUR HOME FELL").
- Open World is unchanged: there, a fallen home only takes away your restarts and your ranch.

**Online, everyone picks their own home (build 47).**
- **In the room:** a **YOUR HOME** row with arrows sits under your Egg pick (the eight biomes, then Freelance). It only shows in modes that use homes.
- **Everyone's pick, by their name:** each player in the Keepers list has a tag in their biome's colour (striped for Freelance), so you can see who's which, or that you've picked the same, before the host presses Start.
- **Same biome:** you share one home, start together, and defend it together.
- **Different biomes:** each of you gets your own home in your own land, starts there, and is on that side. Each home has its own two guards, its own raids and its own land count for the evolution gate and the score.
  - Your team's biomes never raid each other's homes, and every home's guards leave the whole team alone.
  - A friend's home being raided shows on your map with a short message, so you can go and help.
  - A stationed Hatchery slimes works for every player: each one guards its owner's home and goes back to its owner's Hatchery with how it did.
- **Freelance** can be picked by one player while the others have homes.
- **Losing a home:** the players of that home lose their restarts and their ranch. (One Life, Ranked and Weekly: see build 48.)
- A friend on an older copy of the game, which sends no pick, still takes the host's home.

**Your home biome: the run revolves around it.** This is in Open World, One Life, Ranked and Weekly. It's not in Night Siege, Story, Versus or Duel.
- **The choice:** on the setup screen, a **YOUR HOME** row with the eight biomes and **Freelance**. Your pick is remembered. Online, everyone plays for the host's home.
- **Home:** your side's home (a den in its colours, with a banner) stands in its land as close to the start as it can, and you start beside it.
  - The land round home stays gentle for a fresh egg, like the start always was.
  - Your side is set for the run, so the messenger doesn't ask and you can't switch.
  - The turf meter counts the land round your home.
- **What hangs on it:**
  - While it stands, a fallen partner starts over as an egg at home, even alone in Open World (which used to be one life).
  - Once it falls, there are no more restarts and no ranch.
  - In One Life, Ranked or Weekly, losing your home ends the run ("YOUR HOME FELL").
- **Raids, so the war comes to you.** From 5 minutes in, and then every 2½ to 3½ minutes, the biome pushing hardest on your land sends a squad at your home: 3 at first, up to 11, with a captain at the head from 10 minutes.
  - You get a 25-second warning, a minimap marker and toasts.
  - Raiders at the walls wear it down. It mends itself when none are near.
  - The HUD has a **Home** box under your side: its health and the next raid. It flashes red while it's under attack.
- **Guards:** two of your side's slimes stand guard and are replaced as they fall.
  - Tick **Station your Hatchery [slimes] at home** on the setup screen and the one on your stand guards it too: tougher the further you raised it, and a Brave one hits harder.
  - Afterwards it comes back proud: +mood, and +1 stat if it helped beat 4 or more raiders. If it was knocked out, it comes back worn out and sulking.
  - While it's stationed it doesn't go on an expedition.
- **Land powers you:**
  - On your side's land: +12% damage and +20% XP.
  - Deep in enemy land (none of yours within 2 cells): −12% damage.
- **The gate:** your partner can't reach King until your side holds 15% more of the land round home than it did at the start, or 40% more for Emperor (capped at 35% and 50% of that land). It says so when it's held back.
- **Score:** land-minutes, your side's share of the land added up minute by minute, are worth 40 points each on the boards. The server caps them at the run's own minutes.
- **Freelance:** no home and no side, no biome will ever befriend you, and every kill pays +15% XP and +25% Drops. Respawns follow the old rules.

**The Hatchery as a game of its own.** Everything happens on the one Hatchery screen, around the slime on the stand. There are no rooms and no sparring.
- **Care.** Once an egg hatches, its needs are Hunger, Mood, Energy and Mess. They drift in real time, also while you're away.
  - Buttons under it: **Feed, Treat ▾, Clean, Play, Train ▾ and Sleep**.
  - Leaving a need at the bottom counts as a **care mistake**. Nothing ever dies, and a long time away counts at most one mistake per need.
  - Put it to bed before you leave: it sleeps through until it gets hungry.
  - The stand shows droppings, Zzz with the lights down, a bubble when it wants something, and hearts and sweat when you care for it or train it.
- **Personality.** How you raise it decides Brave, Gentle, Lazy, Smart, Cheerful or Grumpy. It settles each time it morphs and changes how it fights in a run:
  - Brave: +8% damage, takes 5% more.
  - Gentle: heals slowly.
  - Lazy: +12% health, 6% slower.
  - Smart: +10% XP, faster moves.
  - Cheerful: warp meter 15% faster.
  - Grumpy: +5% critical chance, hungrier.
- **Training.** Six drills (STR, AGI, VIT, INT, DEX, LUK), up to 2, 4, 7 and 10 points by stage. It needs energy, food and a decent mood, and slacks off now and then when it's unhappy. The points come with it into a run.
- **Care steers its morph**, and none of this is ever shown to the player:
  - Care mistakes pull toward the neglect forms.
  - Its personality leans it toward certain elements.
  - A stage raised with no mistakes and a high mood can open a **Hatchery-only path**: a form that no normal branch from it reaches. It's the same one each time for the same slime and personality.
- **Tied to the biomes:**
  - **Treats.** A run brings home one per 4 minutes spent in a biome (up to 3 per biome), plus one from your side's biome if it holds 30% of the land. The eight treats are Meadow Apple, Forest Mushroom, Bog Lily, Cactus Fruit, Snow Berry, Ember Pepper, Chip Cookie and Glitch Candy. Each fills the belly, cheers it up, and pulls its next morph toward that biome's element.
  - **Land.** The more land your side holds at the end of a run, the more data the run pays: up to +50%.
- **Visitors.** After a run there's a 45% chance a wild slime from a biome you were in stops by, if nobody's already waiting. It stays for 3 runs and brings one of:
  - a gift (treats and data);
  - a trade (your data for its data and a treat);
  - an egg (for Goo Coins, your next egg is Rare or better);
  - a challenge for the one on your stand (win: +1 stat and Goo Coins).

  The main-screen Hatchery tile says VISITOR, HUNGRY, MESSY, TIRED or SAD when someone needs you.
- **Hall of Fame.** A Baron can retire instead of going into a run. Its line gains a trait, it goes into the family tree, and each one in the Hall makes every run pay +2% data, up to +20%. The Hall of Fame button shows them all.
- The run-over screen lists the treats you brought home and says when a visitor is waiting.

**Report a bug.** Players can send you a bug report from the pause screen, the game-over screen, the What's new window, the phone's ☰ menu, or with F8.
- The player writes what happened. The game adds what it was doing: the build, the screen, the mode, the partner, run time, online or solo, curses, the device, the graphics chip, the frame rate, the last errors and the last events of the run.
- Reports go to the server and are kept beside the accounts. To read them, set a Railway variable **BUG_KEY** and open `/bugs?key=YOUR_BUG_KEY` (see HOSTING.md). On your own computer, `localhost:8790/bugs` works without a key. **Done** removes a report.
- If the server can't be reached, the player can copy the report instead.

**What's new tab.** A **What's new** button at the top of the main screen. It has a dot while there's an update you haven't read, and it never pops up by itself. It lists each update in plain player language, newest first, with a Report a bug button at the bottom. To add an entry for a future update, put it at the top of `js/news.js`.

**Easier on a phone.** All of this only happens on a phone (a touch screen the size of a phone). Computers and tablets are unchanged.
- **Simple HUD**, on by default: the fight screen keeps only what you need. The season, weather, side, Drops, PvP chip and move names are tucked away, and the minimap is smaller.
- **Battery saver**, on by default: 30 frames a second and lighter effects, so the phone stays cool and the battery lasts.
- Both switch on and off in the run menu (the ☰ button).
- **Bigger thumb buttons**: Warp, Feed, Ranch, Act, Menu and Pause are all larger. The run menu also gains **Slimepod**, **Emotes** and **War map**, so they don't need buttons of their own on the HUD.
- **Landscape**: holding the phone upright shows a "turn your phone sideways" card. The first tap goes full screen and locks the screen sideways, where the phone allows it (Android; iPhones don't allow it in the browser).
- **Touch tutorial**: four quick cards the first time you play on a phone (move, your partner fights, Warp, the menu). The world waits while they're up.
- **Get the app**: a new button on the main screen adds Slime Time to the home screen, so it opens full screen like an app. Android shows its install prompt; on iPhone it shows the Share → Add to Home Screen steps. The Download app and Graphics buttons are hidden on phones.
- The Slimepod window has a compact layout on short screens.

**A real Slimepod.** Your Slimepod is now something you carry and build up. Open it from **SLIMEPOD** on the main screen, from the Items window, or in a run from the Status screen (**T**), where it sits at the top.
- **Four models:** the Slimepod from Adventure (3 sockets), the Pod Mk II from 02 (4 sockets, +4% partner health, at Keeper Rank 5), the Pod Mk III from Keepers (5 sockets with a card slot, +4% damage, at Rank 12), and the Pod Mk IV (6 sockets with two card slots, +4% damage and job XP, at Rank 25).
- **Sockets:** Sigil (your Sigil Pieces go here now), Screen, Antenna, Battery and Card Slot. The Lab's Slimepod Port still adds a sigil socket.
- **18 parts**, common to prismatic. Some examples: Mono and Color Screens (job XP), Scope Screen (critical chance), Long Antenna and Signal Booster (pickup range, warp meter, longer warp bursts), Lithium and Overcharge Cells (health, speed, slow healing), and Power, Speed, Guard and Hyper Chips (damage, faster moves, less damage taken).
- **Getting parts:** they drop from bosses, biome lords, big slimes, pylon chests and beaten rivals. A part you already have turns into Goo Coins. Everyone starts with a Mono Screen and an AA Battery already in.
- **Swapping:** click a socket on the drawn Slimepod, then pick a part. You can swap any time, even mid-run, and it takes effect at once. When you play alone, the world waits while the Slimepod is open. Online it doesn't, and your friends' Slimepods count in co-op too.
- The device is drawn in the Slimepod colour you wear from the Cabinet.

**Daily gift and daily quests.** A **Daily** button at the top of the main screen (with a red dot when something is waiting). Every day you play there's a Goo Coin gift that grows each day in a row (10, 15, 20, 25, 30, 40, then 80 on day 7) and goes back to day 1 if you miss a day. There are also three small quests a day, like "Beat 3 captains at the border war", "Open 3 chests" or "Beat 15 slimes from the snow", each paying 20 to 35 Goo Coins. Everyone gets the same three on the same day, and you can swap one a day. They reset at midnight. The window opens by itself the first time you visit on a new day.

**The Slimepedia.** A **SLIMEPEDIA** button on the main screen opens a collection book with one page per stage (Seedling, Knight, Baron, King, Emperor) and all 264 slimes. Each slime has four marks: seen, beaten, caught and raised. Ones you haven't seen are dark silhouettes marked "???". Each page pays Goo Coins at 25%, 50%, 75% and 100% of its marks. Seeing half of the slime earns the title *Field Researcher*, and seeing all of them earns *Slimepedia Master*. Like the Morph Log, it never says how to raise anything.

**Keeper outfits and sigil Slimepods, earned with badges.** There are 9 outfits for your projection, each with a new colour and something worn on top: Leader's Goggles, Keeper Cap, Ember Scarf, Dark Horns, Signal Antenna, Lord's Crown, Halo Ring, Golden Projection and Glitch Projection. There are also 10 Slimepod colours named after the sigils (Ember, Frost, Gale, Spark, Moss, Tide, Dawn, Glow, Bloom, Gold). None of them can be bought: each comes with a badge, and the Cabinet shows which one. Your Slimepod colour also changes the shell of the level-up cards. Friends see your outfit online. No egg skins.

**Curses (run modifiers).** A **CURSES** button on the setup screen lets you pick any of: Swift Foes, Thick Hides, Sharp Fangs, Glass Partner, Bottomless Belly, No Ranch and Closed Shop. Each one makes the run harder and adds 15 to 25% to the rank XP and Goo Coins the run pays. Online, the host's curses count for everyone, and everyone gets the bonus. They're never used in Versus or a Duel, and they can only make a run harder.

**Emotes and pings for co-op.** Tap **C** to point at a spot ("Look here!"). Hold **C** for a wheel of 8 emotes: Help!, Look here!, Let's go!, Danger!, Wait!, Regroup!, Thanks! and Nice!. On a controller, hold **View**. Everyone sees a bubble over your keeper, and Look here, Danger, Help and Regroup also put a marker on the ground and the minimap. There's also an **Emote** button on the HUD in online games.

**A cheat sheet on the pause screen.** One page with your partner's and keeper's health, the six stats, points waiting to be spent, your moves with icons and levels, the mode, your side, the rival score, your curses, the mode's goal, today's quests and the Slimepedia count. It gives no morph hints.

**Controller-friendly menus everywhere.** With a controller, the D-pad or stick moves a yellow ring to the nearest button in that direction, so grids work as grids. A presses, B closes the window or goes back, and LB/RB turn the Slimepedia pages. This works on the main screen, the setup screen and every window (Daily, Slimepedia, Curses, Cabinet and so on).

**Level-up cards are little Slimepods ("K · Colour Screen").** Each card is a light grey handheld trimmed in the move's element colour (purple for an Option), with three buttons under a backlit colour screen. On the screen: the emblem glowing in that colour, the name in the game's own pixel lettering, a NEW or LV tag, two or three plain rows (DMG and COOL, plus SHOTS when they change: old > new), and the move's level as a row of pips with the next one blinking. Options show their bonus now and next ("+12% > +16%"). The "JOB LEVEL 12!" banner is in pixel lettering too. On phones the cards stack. Press 1, 2 or 3 or click; Skip still opens the tree. The pixel lettering has a % sign now.

**Graphics card help, up front.** The first time someone opens Slime Time, a window shows which graphics chip the game is using (✔ your graphics card / ⚠ the weak built-in chip / ✖ no chip at all) and walks them through switching:
- the browser's graphics acceleration switch, with a copyable settings address;
- on Windows, a button that opens Windows' graphics settings, to set the browser to *High performance*.
The steps come in the order that fits the problem. While the game is on a weak or software chip, the window comes back each visit until it's fixed or "Don't show again". A **Graphics** button at the top of the main screen opens it any time, and so does Pause > Graphics help.

**Slime Time as a Windows app.** A new `desktop-app` folder and `build-desktop.bat` build `Slime-Time-Setup.exe`. The app opens your online game in its own window, so it's always the latest version, with the same accounts and online play. It uses the graphics card by itself: on first start it sets its own Windows graphics preference to High performance and tells the engine to use the strong card. It has full screen (F11) and a Retry page when offline. Once the installer is offered (see `desktop-app/README.md`: a GitHub release plus the `DOWNLOAD_URL` variable in Railway), a **⬇ Download app** button appears at the top of the main screen, and in the graphics window as the easiest fix. Inside the app, the button is hidden.

**Tidy-up.** I removed 19 pieces of code that nothing in the game used anymore, left behind by earlier reworks: the old field-food pickers, an old way of syncing the host, a couple of unused drawing helpers and an old spawn queue, among others. Nothing you play changes; all tests and a played run pass the same.

**Summoning pylons look like the Gloom Pylons from Adventure 02.** The pylons you break to call up a fight are now tall black obelisks, square and slightly tapered to a point, on a low plinth. A broken one is snapped off halfway with its top lying beside it. They still appear in every biome and work as before. The decorative gloom pylons added in the last build are gone, so the only black towers are the ones you can use.

**The biomes have the Mire's odd things in them.** The Mire of the first two anime is nature with pieces of the human world dropped into it, plus its own strange marks. The biomes now have them too, all newly drawn in the game's pixel style. Two in three ruin patches are now the biome's own junk instead of stone pillars (the rest are still old stonework), and the odd ones turn up on their own as well:
- **Plains:** a field of telephone booths with the phones off the hook, bus stops, half-buried gears, and power lines of telegraph poles with wires sagging between them.
- **Forest:** street lamps among the trees, a vine-covered vending machine, an overgrown streetcar.
- **Desert:** power lines over the sand, a streetcar buried in a dune, rusting gears and big Thorn Knots.
- **Snow:** a snowed-in street corner with a frosted phone booth, lamps with snow caps and a frozen vending machine.
- **Swamp:** street lamps still lit over the bog, a phone booth sinking into the mud, broken TVs.
- **Volcano:** Thorn Knots sunk in the rock, warning signs, and now and then a black Gloom Pylon.
- **Circuit:** red and blue vending machines, power lines, and glowing blue TV screens like the gates between worlds.
- **Glitch:** Gloom Pylons, Thorn Knots and TVs full of static.
The phone booths, vending machines, streetcars, big gears and Gloom Pylons block your way like the stone pillars do.

**Every slime fights every other biome's.** Wild slimes no longer walk past each other to get at you. Two slimes from different biomes that come near each other fight: bosses, lords and Emperors included. Infected (blight) slimes fight everything, and everything fights them, even their own kind. A nemesis goes for anything not from its biome, and everything goes for it. A slime that gets bitten turns on whoever bit it. The winner heals some and gets a little tougher with each kill (up to 4). A kill between wild slimes drops nothing for you.
To keep it as hard as before, you still come first once you're close: a slime with you or your partner nearby goes for you, so a crowd on you stays a crowd on you. Out on the field, they brawl among themselves. A fight with another slime doesn't send its herd after you. None of this happens in Night Siege or Versus.
**Constant war at the borders.** Squads meet at a front you can see twice as often (every 10–18 seconds instead of 28–46), they're bigger (4–6 a side), and up to 32 soldiers can be fighting at once. Soldiers also fight the other side's wild slimes, and a soldier that's turned on you still fights the other side when they're nearer than you. A squad that can't reach the other one (lava or a lake between them) gives up and goes home instead of piling up on the bank.
**The flags along the borders are gone.** There are no more standards planted along every front or where a battle forms up. A front now shows as churned ground and the fighting on it. Captains still carry a banner on their back.
**A smarter rival.** It sizes up a boss, Emperor or lord before taking it on. If it can win, it goes for it gladly. If it can't, it keeps clear and backs away if one comes close ("Too strong! Fall back!"). Bosses from another biome go for it when it passes, like for anything else. Badly hurt, it breaks off and gets clear, and it gets its breath back when nothing's near. When a wild slime bites it, it fights back if it can win, or gets away if it can't. If a wild slime beats it, you're told, it drops nothing and it's back sooner than when you beat it.

**All new music, in the spirit of the old reference art on the PlayStation.** The old chiptune pieces are gone. Every piece is newly written and played on instruments built to sound like that game's: marimba, flute, ocarina, music box, kalimba, electric piano, plucked and bowed strings, slap bass, synth brass, choir, church organ, harpsichord, a lute and distorted guitar, all in a big hall reverb.
- **Each biome has its own music,** picked from where you're standing (cross a border and it changes after a few seconds):
  - **Plains:** breezy flute and guitar.
  - **Forest:** calm, a bit mysterious, kalimba over a laid-back lo-fi beat.
  - **Swamp:** a spooky graveyard bounce on harpsichord and organ.
  - **Desert:** a lute over hand drums in an old eastern scale.
  - **Snow:** an ice cathedral of music box and choir.
  - **Volcano:** hard rock with brass and guitar.
  - **Circuit lands:** machine-town funk with a synth lead and slap bass.
  - **Glitch lands:** cold and eerie, with the old chip sounds.
- **Every biome has a night version** that's slower and softer, on other instruments. The music no longer follows the seasons.
- **The screens have their own music too:**
  - **Title:** an adventure theme on brass and strings.
  - **Menus, lobby and Old Glop's shop:** a cheerful, bouncy town tune.
  - **Ranch:** an ocarina tune.
  - **End of a run:** a quiet piece.
- **Fights:**
  - **Bosses:** a fast rock battle theme.
  - **Eclipse:** gothic organ and choir.
  - **Night Siege:** a march to hold the walls by.
  - **Versus and duels:** the battle theme.
The war drums near a front and the softer music deep in your own land still work on top of all of it.

**XP drops are shards of data now.** The green jewels are gone. Experience drops as small, lopsided, white-blue crystal splinters, about two-thirds the size of the old gem. There are six different shapes, so a pile never looks stamped out. Each has a pale lit face, a blue side, a deep blue underside, a white edge where the light catches, and a glitchy cut or two across it. On the field they sway a little, glow white-blue, glint now and then, and tiny square drops of data drift up off them and fade.

**Morphing plays a full animation.** When your partner morphs, the game stops for a short anime-style scene (about 5 seconds). The world fades into a dark field of falling code. Your partner stands in a spotlight as "PLUB morph to…" comes up and rings of code rise around it. It turns to light, its outline flickers between its old body and its new one faster and faster, and then there's a white flash. The new slimes appears in full colour with light rays behind it, its name slams in ("PLUBOMAR!") with its stage underneath, and sparks of data fly out. Warp, warden, DNA and dark morphs name themselves on screen. Click, tap, Space or Enter skips to the reveal, and a second press goes straight back to the game. With reduced effects on there's no flicker and no flash: the two outlines cross-fade instead. Hatching keeps its quick card.
While it plays you can't attack or be attacked: your moves don't fire, nothing can hurt your partner or you, and you stay put. Playing alone, the whole game waits. Online, the others play on around you while you're safe. When it ends you get a moment's grace before the fight is back on.

**Level-up cards are slime cards now.** When a job level comes up, the three choices open big in the middle of the screen under a "JOB LEVEL 12!" banner, each one dealt like a slime card: a frame in the move's element colour (orange for fire, blue for water and so on), a silver Card Slash stripe down the left, your partner's stage as a gold badge (I for a Sprout up to VI for an Emperor), its attribute chip (Pure, Wild or Blight), the move's emblem in a holo art window with a little data code, and a shiny NEW! or UPGRADE sticker. Underneath are the move's real numbers as attack rows: ○ Damage, △ Cooldown and ✕ Shots or Area (or what it does), and on an upgrade the old number ▶ the new one in green. Passives are purple Option cards ("always on") with their effect in a text box. Press 1, 2 or 3, or click a card; Skip still takes you to the tree.

**The biome war, part 4: things to do at the front.** Once you've picked a side (Survival):
- **Raids on your land.** Every 4 to 5 minutes or so, a neighbouring enemy drops a squad (led by a captain) deep in your side's land near you. You get an alarm, a red target ring on the ground, crossed swords on the map and a countdown in your orders box. Drive them out within a minute and you're paid; if 2 or more are still standing on the spot when time runs out, that patch of land (up to 3 squares) goes over to them.
- **Outposts to capture.** Little camps (a ring of stakes, a tent and a flag) on the borders near you, held by whoever owns the ground, with 3 guards. Beat the guards, then stand in the camp for 6 seconds: the camp and the ground round it flip to your side, and 2 of your side's slime move in to guard it. An outpost makes its side push 25% harder on the borders near it, so taking one really moves the war.
- **Supply caravans.** Every couple of minutes a slow, tough cart (crates on its back, in its side's colour) and 2 escorts cross the land near you, half the time your side's, half the time an enemy's. See your own through and your side pushes 30% harder for 2 minutes (and you're paid); stop an enemy's and you're paid. The orders box shows which way it is and how much health the cart has left.
All three are on the war map (with a key) and only ever announced to your side. None of it in Night Siege.
- **Your rival picks a side.** Once you've picked yours, your rival joins the enemy that presses your side hardest. Its name tag says who it fights for ("for Ember Crags"), you're told when it joins, it shows on the war map, and it roams the borders between its side and yours. Wherever it's out on the field near a border, its side pushes 35% harder there, so beating it back really helps; beating it also pays war merit. Switch to its side and it picks another enemy.
- **Your side shapes your partner.** Once you've earned your place on a side (50 war merit), a morph your partner already qualifies for that leads to a slime at home in your side's biome wins over the others of the same rank. Fight for the snow side and an icy route is likelier, for the volcano a fiery one. Never shown in the game, like the rest of the morph rules.
- **War in the music.** Near a front, marching drums come in over whatever's playing, louder the closer you are, full during a raid on your land. Deep in your own side's land, away from any front, the music goes softer and mellower. New sounds: an alarm when raiders land, a war horn when you take an outpost or your supplies get through, a drum roll as an outpost falls.
- **War chronicle.** The run-over screen tells the story of your war: who you fought for, the rank you reached, how much land your side won and lost, who gained the most, then a timeline: raids, outposts, caravans, promotions, lords falling (and whether it was you), who came to rule, the Last Stand, your rival's side.

**Move and passive emblems look drawn, not rendered.** They were glossy enamel badges with smooth shading and soft glows. Now they're painted like animation cels: flat colours in two or three hard-edged tones, a thick ink line round each shape, a few white glints, ink hatching on the shaded side of the badge, a crisp inked rim and a little paper grain. Same designs, so every move still looks like itself. The passives (and the stat upgrades on level-up cards) were old pixel sprites in a different style; they're now matching badges: a sword (Power), a stopwatch (Quick), a heart (Vital), chevrons (Fleet Foot), a horseshoe magnet (Data Magnet) and a green cross (Recovery).

**Ranch training does what each station says, a little at a time.** Each station now does one thing directly, in small steps that add up over a long run (training starts from nothing each run):
- **Punching bag:** physical moves hit harder, +0.2% a point, up to +15%.
- **Chalkboard:** special moves hit harder, +0.2% a point, up to +15%.
- **Running track:** your partner runs faster, +0.2% a point, up to +15% (it was +0.5% up to +60%, far too much).
- **Playing:** a little more max health (up to +10%), a little luck (up to +3% crit chance), and happiness drops slower (up to 25% slower).
It still hands out status points on top, as before: every 10 Offense gives +1 STR and +1 DEX, Intelligence +1 INT and +1 LUK, Agility +1 AGI, Bond +1 VIT. Each station's card says what it does and what your training is worth right now. It still steers which morphs open, as before.

**Fixed: the League's X stopped working after switching tabs.** The big LEAGUE title ended up over the X and took the click, and the window re-centred itself as each tab's board changed height, so the X jumped about. The X is now always on top, stays in the same spot on every tab and while you scroll, and closes the window every time.

**Night Siege leaves the biomes out.** The biome war was already switched off in Night Siege, but drops of it still showed. Now there's nothing about the biomes on screen there: no "Entering Freezeland" lines, no side meter, standing with the biomes, war orders or war news, no "Your side" or "War map" in the pause menu, and M doesn't open the war map. (Versus and Duel too.) Everything is still there in the other modes.

**Night Siege fences: clearer and easier to keep up.**
- **They cost Drops** (the counter on your screen). The prompt used to say "coins" or "Goo Coins", which looked like a different money; it was always your Drops. Rebuilding a smashed egg says Drops now too.
- **Your wood is always on screen** in Night Siege, right under your Drops. It used to show only while standing on a fence spot.
- **Twice as much wood:** a beaten slime drops it 30% of the time (was 15%), a raider 50% (was 35%), a boss still 6.
- **The prompt says what's missing:** "need 1 more wood (beaten slimes drop it)" or "need 4 more Drops". At night, standing at a spot says "Fences go up by day" instead of nothing.

**CPU teammates fight smarter.** A CPU partner (added on the setup screen) used to fire its move non-stop, at nothing when nothing was around, chase the nearest enemy anywhere on the map until it ran into water, and shoot at things far out of reach. Now it:
- only attacks when something is within reach of its move, and holds its fire otherwise,
- only notices enemies near it or near you,
- gives up on one it can't get to (water or cliffs in the way) for a few seconds and picks another or comes back,
- and stays close to you when there's nothing to fight.

**Fixed: wide slimes were cut off in the hatch and evolution pictures.** Porbi (wide and flat) was zoomed in so far its sides were off the frame. Wide ones now fit side to side; everyone else looks the same as before.

**Fewer heals, and you have to go and get them.** Left alone for five minutes, a partner used to end up ringed by about 30 heals: the world dropped one every 9 seconds a few steps from you, and they never went away. Now:
- The world's own heal comes every **30 seconds** (was 9), lands **7 to 15 tiles away** in a random direction (was 2 to 5), and doesn't come at all while 2 are already lying near you.
- A heal nobody picks up **fades after a minute**.
- Beaten slimes drop a heal **15%** of the time (was 30%), elites 40% (was 60%). Bosses still always drop one.
In a test of five minutes standing still: 7 heals appeared instead of 33, never more than 2 at once, none closer than 7 tiles.

**The war map got a makeover.** It's about 30% bigger and shows the real land: rivers, lakes, lava, ice, cliffs (shaded, with a lit ridge and a dark south face) and paths, each tinted in the colour of whoever holds it. Each biome's name is written across its biggest block of land ("YOUR SIDE" under yours), there's a gold frame, a compass, a START flag, a pin for you, bigger lords' crowns, and a key along the bottom. Same layout, same side panel. It's drawn once when you open it and only redrawn where borders move.

**You can't start boxed in any more.** Cliffs and lakes are random, and on about 1 world in 14 they closed a ring round the start, water one side and cliffs the other, with no way out. Now, when a world is made, the start checks for a way out to open country; if there isn't one it lays a land bridge (a dirt path, 3 tiles wide) across the narrowest gap, like a river ford. You still can't walk on water anywhere. Everyone in an online run gets the same bridge. Respawns (as a fresh egg, or back on your own side's land) never put you in a pocket with no way out either. Tested on 300 worlds: the old game trapped you on 21 of them, now none.

**Picking your egg: a drop-down of every egg you've unlocked.** On the run setup screen the egg card now shows just the egg you've picked (no more arrows or the faded eggs either side). Click the egg, its name or **Choose egg** and a big panel drops down with every egg you've unlocked side by side, five to a row (four or three on a phone), Random first. Scroll up and down, click one and it's yours. Click outside it or press Escape to close it. The button at the bottom still opens the full page with the locked eggs too.

**Fixed: the Open World description still said a downed friend has 15 seconds.** It's 45 (then 20 s longer each time), on the setup screen and in How to Play.

**A performance pass over the whole game.** Every mode was played by test bots (Story, Open World, Survival, Night Siege, Versus, and online co-op with a host and a guest), and the busiest scenes were measured before and after. No errors turned up. What got faster:
- **Fewer draws per frame.** Every word on screen (names, numbers, signs) was its own picture on the graphics card, and each one, plus every health bar and box between them, was a separate draw. Words now share one sheet, and plain shapes draw from it too, so a crowd's labels and bars go up together: about 355 draws a frame in a busy fight down to about 260. This matters most on a laptop graphics chip like Intel UHD.
- **No more waiting on the graphics card.** The game drew each batch over the same spot in the card's memory, so the driver had to wait for the last one to finish, hundreds of times a frame. Batches are now laid end to end. It also stopped asking the card "are you out of memory?" about 12 times a second in busy scenes (that makes it stop and wait); 2 or 3 times a second is plenty.
- **No frosted glass.** The blur behind the HUD boxes and windows was one of the costliest things on screen (in the evolution scene, 16 of 18 frames ran slow with it, 2 of 5 without). The boxes are now a little more solid instead.
- **Walking into the ranch doesn't freeze.** The ranch's yard was painted the moment you walked in (about a second's freeze). It's now painted a little at a time while you play, once the run has settled and only when a frame has time to spare.
- **Lighter everywhere:** colours, text sizes and the terrain under everyone's feet are worked out once and remembered instead of every frame, and the minimap's land is redrawn only after you've moved a way.
In the test browser (which draws without a graphics card, so it's slower than yours) a busy fight went from about 23 ms a frame to 13 ms, and the slowest frames from about 43 ms to 22 ms.

**Your side is at peace with you the moment you pick it.** Pick a side (or win one over) and its slime leave you and your partner alone straight away, and nothing you do can hit them: shots and blasts pass through, your partner ignores them, and clicking one does nothing. Before, they only calmed down once you'd built up trust, and you could still hit them by clicking.

**The biome war, part 3: it matters.**
- **The ruling biome bends the world.** Whoever holds the most of the land that decides the war (35% and well ahead) rules it; over half, it rules outright, and its effects are twice as strong. Everyone is told when a biome takes or loses the rule:
  - **Freezeland:** long, cold winter nights, and its soldiers grow stronger in winter
  - **Ember Crags:** fierce summers, more lightning storms and grass fires
  - **Dry Crust:** drought, almost no rain
  - **Sludge Marsh:** the rains set in
  - **Native Forest:** spring rains
  - **Jelly Plains:** calm, clear skies
  - **Circuit City:** lightning storms
  - **Gloom:** long nights all year, and eclipses
  The war map's header shows who rules and what it's doing.
- **The Last Stand.** When one biome holds 70% of the land, the biggest one left makes a last stand: its **Warlord** (a raid boss, twice a lord, tougher with more players) and its army come out at its border nearest the start. Everyone gets the alert, a red Last Stand box with a 5-minute countdown, the Warlord's health and an arrow to it. Beat it and that biome caves in. Run out of time and it surges back for 4 minutes. Everyone who fought it shares the Drops, whatever their side. Merit goes to the winning side (or the defenders, if it held). Once per run for each leader.
- **Turf decides where rivals come back.** With players on different sides, if a rival player's side holds the start, your partner starts over on your own side's nearest land instead. The ranch gate at the start is barred to you ("Rivals' gate") while their side holds it, as long as you have a ranch gate of your own.

**The biome war, part 2: you're part of it.**
- **War ranks.** Fighting for your side earns war merit: beating its enemies near its land, captains, lords, orders done, ground your side takes near you. Ranks and what they give you:
  - **Soldier (50):** +15% Drops for kills on your side's land, and Old Glop sells you your side's **War Standard**
  - **Sergeant (150):** one more ally rallies to you, and orders pay 25% more
  - **Captain (350):** +10% damage against your side's enemies
  - **General (700):** your kills at the front count double in the war
  - **Warlord (1200):** +15% XP for kills on your side's land, and one more ally
  Switch sides and you start again as a Recruit.
- **Orders from your side**, one at a time, shown under the side meter with a countdown and an arrow pointing the way: **Break the front** (beat 6 of the enemy there), **Hold the line** (stand on a border your side is losing while the enemy sends a squad at you; while you're there the push against it nearly stops), **Take out their captain** (a battle breaks out near you), **Topple the lord**. Each pays Drops, merit and trust. Miss the time and nothing's lost but the pay.
- **Captains.** Every border battle is led by a captain on each side: tougher, bigger, its side's standard on its back and its title over its head. Beating one breaks its side at that front.
- **Your land pays.** Kills on your side's land drop extra Drops.
- **War Standard** (Old Glop, Soldier and up): raise it from the bag and two of your side's slimes fight beside you for 90 seconds.

**The biome war, part 1: you can see it.**
- **War map (M, or click "Your side" under the minimap, or Pause > War map).** Who holds the land round you, the ring of land that decides the war, every live front with arrows showing who's pushing where and how close each border is to falling, the lords' lairs (crossed out once beaten), and you and your friends. Beside it: every biome's share of the land, and your side's own fronts ("Pushing into Freezeland 72%", "Under attack by Gloom 40%"). The game keeps running while it's open.
- **War news is only about your side.** "Ember Crags is breaking into Freezeland!", "Gloom is breaking into Ember Crags! Defend your border", battles your side is in, your lord or an enemy lord falling, each with a marker on the minimap. Fights between two other biomes stay quiet, and with no side (or "just survive") there's no war news at all.
- **Fronts on the ground.** Contested borders are churned up, the two sides' banners face off across the line, and when a border battle breaks out each squad plants its standard where it forms up.

**Nemeses and infected slimes go round water instead of piling up on the shore.** Hunters that pick their own target (nemeses, infected slimes, faction soldiers in a war, Night Siege attackers) walked straight at it, so they got stuck pushing into water and bunched up on the bank. They now find a way round like every other slime; when there's no known way they follow the shoreline; and one that's been stuck against water for a couple of seconds backs off and tries again instead of clumping. In testing, hunters reaching the far side of a wide river went from 0 of 36 to 30 of 36, and none were left bunched on the near shore. Fighting up close is unaffected.

**No more false "saved from another device".** With a well-played account (a save over about 64 KB), switching away from the game tab made the next save look out of date, so the game stopped saving and showed "This account was saved from another device", even with nobody else on the account. Switching tabs now does a normal, checked save; a save the browser refuses no longer throws the count off; and if the server's newer save turns out to be this tab's own, it just carries on. The warning still shows when the account really is saved from a second device.

**Reviving says which key, and pauses the clock.** Next to a downed friend the prompt now reads "Hold E to revive Deke" (your controller's button on a gamepad, the revive button on a phone), and the ring over them says the same. While someone is holding it, the downed player's timer stops, their ring turns gold, and their own bar says "A friend is reviving you: timer paused". Let go early and it carries on from where it stopped.

**Longer days and nights that follow the seasons.** A day now lasts a whole season (about 8 minutes, was 4), so each season is one dawn, one day, one dusk and one night. How much of it is night depends on the season:
- **Summer:** about 4 3/4 min of day, 2 min of night.
- **Spring:** about 3 1/2 min of day, 3 1/4 min of night.
- **Fall:** about 3 1/4 min of day, 3 1/2 min of night.
- **Winter:** about 2 min of day, nearly 5 min of night.
Dusk and dawn are about 40 seconds each. Each season starts at dawn. Night-only morphs go by the same clock as the sky. Night Siege keeps its own short, even days so its waves play the same.

**Hunger and misery can't kill, they wear you down.** Your partner never loses health from starving or being miserable. Instead it gets a little slower and weaker as the belly empties (from "hungry" down) or as happiness drops below 40, and it stops getting worse at an empty belly and zero happiness:
- Empty belly: speed -20%, attack speed -8%, damage -15%.
- Zero happiness (Miserable): speed -10%, attack speed -12%, damage -10%.
- Both at once (the floor, as bad as it gets): speed -28%, attack speed -19%, damage -23%.
The mood line on the HUD now shows the real numbers. (It used to show happiness bonuses like "ATK SPD +10%" that the game wasn't actually applying.)

**More time to revive a friend, and a way out.** In Survival (Open World) with friends, a downed partner now waits **45 seconds** for a revive (was 15), still 20 s longer each later fall (45, 65, 85...). The downed player's bar has a **Don't wait: respawn now** button: click it twice and you're straight back as a fresh egg near the start, the same as the timer running out. One Life has no timer, so no button there.

**The egg page no longer lags.** It used to read pixels back from your graphics card about 170 times a second, even when you weren't touching it. Now each egg is measured once when the page opens, only the egg you're hovering or have picked animates, and the title scene behind the page pauses while it's open. Same look, smooth scrolling.

**The menus run smoother too (setup screen, title, lobby).** The game's own full-screen canvas kept drawing a sky behind the menus every frame, even though the title scene covers it completely. It now rests while you're on the menus and comes back the moment a run starts. On a laptop graphics chip that was costing a full screen of drawing per frame.

**Four modes, and a new main menu**
- The menu now opens on four big mode cards: **Story**, **Survival**, **Night Siege** and **Versus**. Hatchery, Eggs and Discoveries sit in a wider row underneath, so they don't look like they belong to the card above them.
- **No more Online tile.** Pick any mode, then on the setup screen choose **Just play** or **Invite friends**. Invite friends opens the lobby with that mode already picked. Got an invite yourself? **Join a friend** is up top, next to your Goo Coins.
- **Story (solo or co-op):** Old Glop gives you one goal at a time: hatch, beat wild slimes, feed your partner, reach job level 5, learn a move, morph, pick a side, visit the ranch, reach Knight, beat a boss, reach Baron.
  - The goal and how far you've got show at the top of the screen. Each goal pays a bit of XP.
  - The game opens up as you go. The rival shows up at the Knight goal, blight outbreaks at the boss goal, and world events after the last goal. Brimin waits to ask about sides until that's the goal.
  - **With friends, the party shares the goals.** "Beat wild slimes" counts everyone's kills (5 each). Goals like "Feed your partner" need every player to do them, and the top bar shows "waiting on your team" once you're done.
  - A fallen partner hatches again, like Open World. After the last goal, the run carries on with everything on.
- **Survival:** the whole open world, same as before. Its four rule sets (Open World/Respawn, One Life, Ranked, Weekly Map) are picked on the setup screen. Only Survival runs go on the League boards.
- **Night Siege (solo or co-op, one life):**
  - **By day:** level up and stock up.
  - **At dusk:** you get a warning. Then waves come at every player from off screen until dawn.
  - **Each night is harder:** more attackers and stronger stages. Every 3rd night brings a boss.
  - **At dawn:** the attackers left run off, and everyone still standing gets XP and drops.
  - **Score:** the top bar shows the time to night or dawn and how many attackers are left. The game over screen counts the nights you held out.
- **Versus (online only, two or more players):**
  - **The race:** 10 minutes, with each player starting on their own side of the map. The top bar shows the clock and both levels.
  - **The middle of the map:** an XP cache drops every minute, and a mini boss shows up at 2:30, 5:00 and 7:30. They're marked on the minimap.
  - **Falling in the race:** your partner comes back on your side of the map, same form and level.
  - **The showdown:** everyone is pulled into an arena and the wild slimes are cleared. Then it's best of three rounds with a 3-2-1 countdown, and keepers can't be hurt.
  - **Round rules:** a knocked-out partner is out of that round, not sent to the ranch. A round that runs past 75 seconds goes to whoever has more health left.
  - **The win:** a "You win!" or "You lose" card, then the game over screen.
  - **Hosting:** clicking Versus on the menu hosts a room. The lobby won't start Versus until someone has joined.
- **What it has eaten (Hatchery).** Under the slime on the stand: a bar split by data type, with each type's name, amount and share, for what it has eaten **since it last grew** (what steers its next morph, or which egg it hatches into) and for **all it has eaten** (what goes with it into a run). Names and numbers as well as colours.
- **Three Hatchery slots, and death matters.**
  - **Three slots:** raise up to three slimes at once. Each slot has its own egg and its **own bloodline**. Your data is still one pool and you choose where it goes: pour it all into one, or share it out. Tap a slot to put it **on the stand**: that's the one you feed, take into a run from the setup screen, and bring to a Duel. Each slot card shows what's in it, its line and generation, and how many traits it has. A save from before keeps its slime and line in slot 1.
  - **When your Hatchery slimes falls in its run** (the run ends because your partner fell, or in Open World the first time it falls and starts over as an egg):
    - **It had reached Emperor:** a **valorous death**. The line goes on and earns its 2 traits as usual.
    - **As a King:** the line goes on but loses 1 trait level (the biggest first), and earns nothing.
    - **As a Baron (or Warden):** the line loses 3 trait levels, and earns nothing.
    - **As a Knight or younger:** the whole bloodline is **erased**, traits and all, and that slot starts a new line. The Hatchery remembers which line ended and why.
  - **A run it survives** earns traits as before (Emperor 2, a great run 1). **In Night Siege, losing the nest counts as a fall** (judged by its stage the same way), since guarding the eggs is the job. Your keeper going down isn't your slime dying.
  - The run-over screen says what happened to the line, and the family tree marks valorous deaths (gold) and falls (red) with what was lost.
  - **Expeditions go as a team:** everything hatched in your slots goes out together (not the one in your run): the best one's finds, +15% for each other one, with the data shared out over their elements.

- **Expeditions (Hatchery).** The slime on your Hatchery stand (once it has hatched) goes exploring whenever you play a run without it, and comes back when the run ends, so even a run that goes badly brings something home.
  - **What it finds**, for each minute you were out (up to 30): data of its own element (4 a minute for a Knight) and Goo Coins (3 a minute). A Seedling finds half as much, a Squire three quarters, a Baron 1.4x, and an older bloodline up to half again more (+5% a generation).
  - **Sometimes more:** an item for your stash (about 3% a minute, up to 50% a run) and, rarely, a **map to a rare egg** (about 1.2% a minute, up to 30%): your next new egg is Rare or better.
  - The run-over screen says what it brought back, and the Hatchery shows its last trip under the stand.
  - Nothing for a run shorter than a minute, a Duel, or a run you took it into (then it was with you).

- **A League board for every mode.** The League window (LEAGUE on the main menu; it needs you logged in on the online server, like before) has four new tabs next to the Survival ones:
  - **Story:** fastest to finish the story.
  - **Night Siege:** most nights held in one run.
  - **Versus:** Versus matches won, all time.
  - **Duel:** no ranking. Duels are just for fun, so this tab only shows **your own record**: wins, losses and the share won. Every finished duel, won or lost, goes on it. Duels still never level, morph, earn traits or pay anything.
  - **Every entry shows what it was done with:** the partner's form, and "Hatchery Gen N" if it came from your Hatchery (a Hatchery run, or the slime you duelled with).
  - Each tab says in a line what it counts. Survival's boards (Level, Fastest Emperor, Survival, Lords, PvP) now only count Survival runs, so a long Night Siege run doesn't land on the Survival board.
  - What sends a run in: a Survival run of a minute or more (as before), a finished Story, a Night Siege run with a night held, a won Versus or Duel. The server turns away runs that couldn't be real (9 nights in 5 minutes, a Versus win before the race was over).

**Full test sweep: fixes**
- **Fixed: ultimate ground marks.** An Emperor ultimate that leaves something on the ground (Scorch Outburst's crater, Graceful Cannon's ice, Sizzle Ray's burnt ring, and the rest) crashed while drawing it, so the mark never showed. It shows now. Two drawing functions shared a name and one replaced the other.
- **E shows the key only on the thing it will do.** A pylon chest, a slime to catch and a data cache can all be in reach at once. Before, each showed an E prompt, but E only ever does one of them. Now only that one shows the key. Press E again for the next one.
- Playing with friends: the gem pull on a friend's screen starts fresh every run.
- Lag check: with 150 enemies, 120 gems, chests, catch spots and ground attacks all going at once, the new features add no time per frame or per game tick. The few short hitches left happen when a new piece of map is drawn for the first time. That was already the case before these changes.

**Fixed: a partner reborn as an egg wouldn't attack**
- If you'd swapped your equipped moves, then fell and came back as an egg, the new partner hatched with nothing equipped. It wouldn't attack until you equipped its moves yourself.
- Now a rebirth clears the old list, and the new partner equips its own starting moves when it hatches.
- As a safety net, a partner that knows any move is never left with nothing equipped.

**Food is half as common**
- Wild slimes drop food half as often. A regular one drops it 11% of the time (was 22%), an elite 30% (was 60%), and a boss 50% (it used to always drop some).
- Unchanged: Old Glop still sells up to 3 meat a visit, your ranch garden still grows vegetables, and pylon chests still hold their rare foods.

**Tell your partner to attack a spot on the ground**
- **Right-click the ground** and your slime runs up close and aims all its moves at that spot for 3 seconds. Then it goes back to fighting on its own.
- Every move that lands there leaves its element on the ground. **Fire sets grass alight**, **Ice freezes water** (a bridge for a while), **Water puts fires out**, Slime leaves goo, and Wind fans flames.
- An orange target ring marks the spot. The ring empties as the 3 seconds run out.
- **Touch:** hold your finger on the ground for half a second. **Controller:** aim with the right stick and press RT. If there's an enemy that way, RT still sends your partner after it, as before. If not, it attacks the ground there.
- Left-clicking an enemy or open ground cancels the order. It reaches up to about 380 px from you, and an egg can't do it.
- Works with friends online too.

**Pylon chests wait at the pylon for you to open**
- Beat everything a pylon lets out and the chest now appears at the **foot of the pylon**. Before, it dropped wherever the last one fell and you picked it up by walking over it.
- It stays put like a regular chest. Walk up and press **E** to open it. It won't fly to you or open by accident.
- The grade still depends on what came out of the pylon: a swarm gives bronze, a pack with a Knight gives silver, and the big one gives gold. What's inside is the same as before.
- You can tell the grades apart without colour. Each one has its name above it ("Gold chest"). Bronze is a wooden chest with a flat lid, silver is steel with a rounded lid and studs, and gold is bigger with a star on top.
- Playing with friends: anyone can open it, and whoever opens it gets what's inside. It's gone for everyone after that.

**The mouse wheel scrolls windows**
- With the skills window open, rolling the wheel over it scrolls the list. You don't have to drag the scroll bar any more.
- The same goes for any window in the game that has more to show, like the bag, stats and the shop.
- Over the game itself, the wheel still zooms, and at the ranch it still flips through the item slots.

**Old Glop's shop: every item redrawn**
- Everything Old Glop sells now matches the Meat: smooth rounded shapes, soft shading and a clean outline, nothing blocky.
- The redrawn items are Sprint Boots, Training Ticket, Gate Key, Lure (now a fishing float), Treasure Map, Care Reset (an eraser), Sigil of Ember, and all six Shell Stones. Each Shell Stone has its own colour, and its name is on the card.
- **Seed packets show their crop on the label:** a carrot, cucumber, tomato, corn cob, cabbage or potato, so you can tell them apart without going by colour. The same packets show in your bag and when seeds drop.
- The new pictures show in the Bag and at the ranch too.
- Shop icons are drawn at an even size now, so no pixel comes out wider than the one next to it.

**Playing with friends: gems and heals come to everyone now**
- Before, a friend who joined your game had to stand right on a gem or heal to get it. The pull only worked for the host.
- Now a friend's gems and heals fly to them from the same distance as yours. They start flying on the friend's own screen straight away, without waiting for the host.
- A friend's pull reaches a little further, to make up for the delay over the internet. Pull boosts (from the Lab or items) count for friends too.
- Food doesn't fly to a friend whose bag is full.

**Catching reworked: catch the ones you defeat**
- You no longer throw at a living slime. Defeat enough of one kind in a run, and **the next one of that kind you defeat doesn't vanish**: it lies where it fell, on its side, inside a yellow ring that runs down over **20 seconds**.
- **Walk up and press E for one try.** Catch it and it joins you. Miss, or take too long, and it fades away. The count for that kind starts over either way.
- **Only you can catch the ones you defeat.** Online, friends see "Isaac's to catch" and can't take it.
- **Harder and rarer:** a **6%** chance (was 10%), and half as many defeats again first: 45 Knights of one kind (was 30), 30 Babies, 38 Squire, 53 Barons, 60 Kings, 68 Emperors.
- Bosses, infected slimes, nemeses, rival keepers' partners and raiders never stay down to be caught, and there's no catching in Versus.

**Picking a skill: you sit in a shield**
- When a job level-up brings up the skill cards online, **you and your partner sit inside a shield**:
  - you **stay in place**
  - **nothing can hurt you**
  - your partner **doesn't attack**
  - you get **40 seconds** to choose (twice the old 20)

  Everyone else can see the bubble round you, labelled "Picking a skill". (Solo was already like this, with the whole world waiting.)
- **The moment you pick a card or close the window, the shield drops** and everything resumes straight away: moving, attacking, and being hit.
- **Escape now closes the skill cards** (and drops the shield) instead of opening the pause menu.
- No warping from inside the shield.

**Survival's Open World: down, not out, on a timer**
- **Alone:** one death and the run is over. No more coming back forever.
- **With friends:** when your partner falls, you go **down where you fell** and a timer starts: **15 seconds** the first time, then **20 seconds longer** each time after (35, 55, ...).
  - **A friend who gets to you in time** holds E by your fallen partner and you're back up where you fell, **slime and all**.
  - **If the timer runs out**, you start over near the start as a **fresh egg** (keeping your keeper, base level and stat points, with bonus XP to catch up, as before).
  - **Everyone down at once:** the run is over.
- **What you see:** while you're down, the spectate bar says "Back as a fresh egg in 12 s, unless a friend revives you first". Your friends see a countdown ring over your fallen partner with "Hold E here to revive", and the ring turns red under 5 seconds.
- Story still brings your partner straight back as an egg, since that's where new players learn.
- **Fixed: reviving a friend never worked** in a game of two or more. Each tick, whoever wasn't holding E cancelled the revive, and the last one standing wasn't allowed to revive anyway. Both are fixed, here and in One Life.

**Eggs: the full dex grid from the main menu**
- The **Eggs** tile on the main menu now opens the egg grid, not the old one-at-a-time picker.
- Like a slime dex, **every egg has its own number and its own spot**: No. 001 Plub Line, No. 002 Nimb Line, and so on. Opened eggs show in full; ones you haven't opened are silhouettes in their own numbered spots, so there can be gaps between eggs you have. It's five across and scrolls down. Your Hatchery partner and the Random egg come after the numbered ones.
- **Hover an egg** (tap once on a phone) for its line, how it plays, its signature moves, and every morph path you've reached with it. Click (or tap again) to take it.

**The Ranch Pass is gone from the Lab, with a full refund**
- The Ranch Pass made ranch visits longer, but the ranch has no time limit any more, so it did nothing. It's been taken out of the Lab.
- If you bought any levels, you get back **every Goo Coin you spent on it** (up to 505 for all five) the next time the game loads. It's paid once, and the Lab's note at the bottom says how much came back.

**A simpler ranch panel**
- The panel at the bottom of the ranch is now just **your food and a Pet button**. Each food is a tile with its picture, how many you have, and its number key. Click one to pick it, then click it again (or press E) next to your partner to feed it. Pet is the big pink button.
- One short line under it says what to do ("Berry picked. Click it again, or press E, to feed it." / "Walk up to your partner to feed it.").
- Removed: the training and gate summary (each station's sign still says what it trains), the turned-down-food counter, and the Bag, Skills and Status buttons (still on I, K and T). Seeds are planted by walking to a garden bed. Care items (Vitamin, Medicine, Joy Toy...) are used from the item row at the bottom left, where the Vitamin now has a picture.

**Your partner never refuses food any more**
- A sulking partner (one that went hungry and is unhappy) used to turn down meals. Now it **always eats**, out in the world and at the ranch. When it's sulking, "Sulking, but it ate it" pops up over it.
- The only time food is turned away is a completely full belly ("It's full!"), so a meal isn't wasted.
- **The hidden routes still work:** some of the rarest morphs need a sulky partner. A grudging meal now counts where a refusal used to, once per hunger cycle.
- The Picky Eater badge is now "Feed your partner while it's sulking".

**Sprout, Squire and Knight slimes are 12% bigger**
- Every Sprout, Squire and Knight is now drawn 12% bigger: your partner, wild ones, rivals and CPU partners. For example, Plubi is 17 → 19 px, Plubel 23 → 26 and Plub 39 → 44, so a Knight now stands about 90% of a keeper's height. Barons and up are unchanged.
- Hitboxes grew with them, so what you see is what you hit, and what hits you.

**Attack moves and passive skills look different now**
- **Level-up cards:** an attack has a warm red-orange card with a solid border, a "⚔ ATTACK" banner naming its kind (Shot, Claw, Aura, Orbit, Signature, Technique) and a **square** icon frame. A passive has a cool teal card with a **dashed** border, a "✚ PASSIVE · always on" banner and a **round** icon frame.
- **The skills list (K)** matches: every row has an ATTACK or PASSIVE tag and a square or round icon frame. The sections read "⚔ Attacks: Shots" and so on, and the last one, "✚ Passives: always on, no move slot needed", sits under a dashed divider.
- The word and the shape say which kind it is too, so it never depends on colour.

**Fixed: a starving partner now speeds back up as soon as it eats**
- A starving partner (belly at 10 or below) is 20% slower and does 15% less damage. When you fed it at the ranch, it stayed slow and weak until you walked out the gate, because the ranch didn't recheck its hunger. Now it's back to full speed and strength the moment it eats. Starving still counts while you're at the ranch.
- New test: scripts/hunger-test.js.

**Feeding at the ranch: walk up to your partner**
- Your partner now **hangs back** at the ranch. When you arrive it waits a few steps off. It only follows once you're well away, then stops a few steps short of you. Walk up to it and it stays put.
- **You have to be next to it** to feed it or give it an item, the same as petting. From further away you're told to walk up to it.
- **Next to it, a prompt over its head says what E does:** "Feed Meat (x3) [E]", "Give Vitamin [E]", or "Pet [E]" with nothing selected. When you carry more than one food, a line under it says keys 1 to 9 pick another.

**Fixed: the Night Siege tile's enemies**
- The wild slimes closing in on the Night Siege tile on the main menu were mostly orange placeholder cones. The art asked for three creatures which aren't in the game. It now shows real wild Knights: Lum, Brim, Zimus and Whim.

**Spectating, and world events made for friends**
- **Spectating:** online, when you're down in a one-life run and waiting for a teammate to pick you up, the camera now follows a friend who's still fighting.
  - A bar along the bottom shows who you're watching, their slimes, level and health.
  - **Left / right** (keys, stick, the joystick, or the arrows on the bar) flick between everyone still up. The last stop is **your own spot**, where a friend has to come to revive you.
  - If the friend you're watching goes down too, it moves to the next one. Once you're revived, the camera is back on you.
- **World events with friends:** the three world events (blight outbreak, Gloom surge, rampaging Emperor) were already in the game, but rare. Most runs had none, and they came 8 to 50 minutes in.
  - **Alone:** still rare, as before.
  - **With 2 or more keepers in the run:** the first one comes **5 to 10 minutes** after you're together, then another **15 to 25 minutes** after each one ends.
  - **Crew bonus:** every extra keeper who turns up to fight it adds **+20% pay for everyone**, up to +60%. It shows in the victory message.

**Sharp zoom**
- The mouse wheel used to zoom in small free steps (70% to 180%), so the camera almost never sat where the pixel art is crisp, and the ground looked a little smeared.
- Now **each notch jumps to the next sharp zoom**. Pixel art is crisp when each art pixel covers a whole number of your screen's pixels. On a normal screen that's **100% and 200%**; on a 150% Windows screen, 133% and 200%; on a phone or Retina screen, 100%, 150% and 200%. There's also one **wide view** (about 70%) for seeing more, which is a little soft, and the zoom note says so.
- A pinch on a phone snaps to the nearest step when you let go. A small note shows the zoom when it changes. The closest zoom in went from 180% to 200%.
- The ground, trees, rocks and your keeper are pixel-perfect at those steps. Slime sprites are each scaled to their own size, so they look smooth at any zoom but are never exactly on the grid.

**Equipped moves, a move bar, and the Move Slot**
- **Your partner only uses the moves it has equipped:** 2 as a Sprout or Squire, 3 as a Knight, and 4 from Baron up. It can still learn as many as you like.
- **Swap any time** in Skills (K). Every learned move has an **Equip** or **Unequip** button, and the window shows your equipped moves at the top. With every slot full, pressing Equip asks which one to swap out. You can't unequip your last move.
- A move learned with every slot full waits in the skills window, and a message tells you. A bigger move of the same kind (Singe Blob after Ember Lob) takes its smaller one's slot by itself. New slots from morphing fill up on their own. A move you take off by hand stays off.
- **A bigger move needs the one before it at Lv 7** (it was Lv 3). Every move still goes to Lv 10.
- **The move bar:** bottom right (along the bottom, left of the buttons, on phones). There's a square for each slot with the move's emblem, name and level. A ready move is in full colour with a gold border. When it fires, it turns grey and a dark sweep winds back like a clock as it recharges. Empty slots are dashed. Orbits never wait, so they always show ready.
- **Move Slot** in the Lab: 1,500 Goo Coins, one level only. It gives one more equipped move at every stage: 3 as a Sprout, 4 as a Knight, 5 from Baron.
- **Balance:** a partner used to fire every move it knew, 6 to 16 of them by Baron. With only 3 or 4 now, **each equipped move hits 1.75 times as hard**. Smaller moves in a chain also add more to the bigger one (3% per level, was 1.5%), so climbing a chain pays off. Measured against Night Siege bosses, nights 3 to 12 come out about the same as before, and night 18 at about 80%.
- CPU partners, rivals and Duel builds now fill their slots first, then raise the move that unlocks a bigger one.
- **Fixed for online guests:** spending a skill point, raising a stat and swapping moves sometimes showed "Can't learn that yet" even though it worked. Guests now see the right result straight away.
- Story's skill goal, the tour, How to Play and the skills window all explain equipped moves and the move bar.

**Story mode now teaches the whole game**
- Old Glop's goals went from 11 to 18. The new ones: **Raise a stat (T)**, **Train at the ranch**, **Hit a weakness** (land 3 hits your foe is weak to) and **Surge morph (R)**. The old "Go back to the ranch" goal is now the training one, since you have to go to the ranch to train.
- His words now explain more as you go: CRIT and MISS on the damage numbers, the two levels (job level gives skill points, base level gives stat points, and what every stat does), the stages up to Emperor, the up and down arrows for weak and resist, and the warp meter.
- After the Baron goal come **four short lessons** about what's waiting outside the run, each on screen for about 15 seconds: the Hatchery, bloodlines and expeditions, the other modes (Survival, Night Siege, Versus, Duel) and the League. Lessons pay no XP and need nothing from you. Then the story is done, and the run goes on.
- **Missed what Old Glop said? Click the goal chip at the top** and he says it again.

**The tutorial is up to date**
- Old Glop's first-time tour no longer mentions things that are gone. It now covers the four modes (endless Night Siege with fences, Versus and Duel), the three Hatchery slots, bloodlines and expeditions, a League board for every mode, and the two kinds of level.
- The setup screen part has two new stops: **What you bring** (your Sigil Piece, Charm and one-run items) and **With friends** (Invite friends instead of Just play). There's a new card on **job level and base level**.
- **How to Play** has new sections: Four ways to play, Two kinds of level, Damage numbers, the League, Hatchery slots and bloodlines (every death rule), and Expeditions. The old Hatchery line that said it "does not come back" now explains bloodlines.

**The League got a glow-up**
- It now fills the whole screen: drifting stars and sweeping light beams behind, a shimmering rainbow **LEAGUE** title with the week under it, and a gold frame that pulses.
- **Emblem tabs:** every board is a chunky button with its own medal, grouped by mode (Survival gold, Story mint, Night Siege violet, Versus red, Duel orange). The board you're on lifts up and glows.
- **A podium for the top three:** their slimes stand on gold, silver and bronze blocks, breathing and bobbing, with big **1ST / 2ND / 3RD** numbers. The winner gets a pulsing crown. Each shows the player, their score, and their form and Hatchery generation.
- **Your banner:** "YOU #4", or "On the podium!", or how to get on the board if you aren't yet.
- Places 4 to 20 slide in one after another; your own row is highlighted and marked.
- **Duel** shows your record as a big glowing ring with the share you've won.
- **Faction season** is now a tug-of-war: one bar split between the biomes by land taken, each piece named, and the leader marked with ▲ in the list below.
- Places are always numbers and words too, never just gold, silver or bronze. With reduced effects on, nothing moves.

- **Duel (new, under Versus).** In the lobby, Versus now has two kinds: **Race** (the 7-minute race to Emperor) and **Duel**.
  - **Straight into the arena** with your Hatchery slimes just as it is: its form, its job level for its stage (Knight 8, Baron 14), and its **bloodline traits**. No race, no levelling, no morphing. Best of three; with three or more it's every partner for themselves, as in the Versus showdown.
  - **Nothing to lose:** your Hatchery slime isn't spent and nothing about it changes. A duel doesn't pay rank XP, Vault memories or Hatchery data either, so it can't be farmed. The end screen says "Your Hatchery slime is just as it was."
  - Its skill points are spent for it the way you'd build it: its own main move first, then its melee, then the rest.
  - **The lobby** shows YOUR HATCHERY SLIMES in place of the egg (name, level, generation, its traits), and everyone's card shows what they're bringing. Nothing hatched yet? You fight as Plub, Lv 8, and the lobby and the arena tell you so.
  - Checked online: the guest brought a Nimbor (Gen 3, INT +4, Power +4%), the host fell back to Plub, and the duel ran to the end screen.

- **Bloodlines (Hatchery).** Your Hatchery slimes are one line now, parent to child, still one at a time. Each one you take into a run is a generation.
  - **Earning traits:** if it **reaches Emperor** in its run, the line earns **2 traits**; a **great run** earns **1**: reaching King, lasting 20 minutes, holding 6 nights in Night Siege, or finishing the story. The run-over screen tells you what it passed on.
  - **Every egg after carries all of them** into its run. Traits: a stat (+2 STR, AGI, VIT, INT, DEX or LUK a level, mostly the one its element favours, sometimes the one that goes with it), **Power** (+4% damage a level), **Quick Study** (+6% XP), **Head Start** (+1 skill point at the start), **Lucky Scales** (better shiny chance). Each goes to level 5, and a line holds 16 levels in all.
  - **The Hatchery shows the line:** its generation, each trait as words and numbers with its level, and a **Family tree** button listing every generation: what it was, what it became, why it passed something on (or didn't) and what it carried. The status window (T) says when a stat came from the bloodline.
- **Night Siege bosses: health that makes sense, and they don't leave.**
  - A boss's health is now Night Siege's own instead of the open world's (which ran into the millions): **6,000 on night 3**, then **30% more each night**: about 13,000 on night 6, 29,000 on night 9, 64,000 on night 12. That's about 50 seconds for a partner built for that night. A **giant** is 1.6x the night's boss (more each time round the special nights). With two keepers a boss has 60% more, and 60% more again for each extra keeper.
  - **More keepers, more and tougher attackers (Night Siege only):** for each keeper past the first, waves are 40% bigger (two keepers 1.4x, three 1.8x, four 2.2x, and the most that can be out at once grows the same way) and every ordinary attacker has 20% more health. This replaces the old "one more attacker per extra keeper".
  - **A boss stays past dawn.** The other attackers still run off, but a boss or giant you didn't beat stays, day and all, still going for the eggs, until you beat it. The dawn card tells you who stayed.
- **An Emperor's main move hits harder.** An Emperor's own signature is its ultimate (R), so it fights with its King's main move; now, at Emperor, that main move (its whole primary line) does 1.6x. In the bench, Plubomar's best hit went from 621 to 860 and its damage a second from about 3,000 to 4,000, against Pluboom's 638 and 1,850. Its average hit still looks close to Pluboom's because an Emperor also fires lots of small extra moves (aura, sweeps, stomps) that pull the average down.
- **Checked: your damage does grow.** A partner that puts its skill points into its own main move and its status points into its main stat goes from about 42 a hit (Plub, night 3) to 140-270 a hit with far more hits a second later on: about 117 damage a second on night 3, 265 on night 6, 580 on night 9 and 1,850 on night 12. Points left unspent or spread over every move keep a partner hitting for single digits. (scripts/siege-boss-bench.js measures it.)

- **Damage numbers on every hit, in every mode (classic RPG style).**
  - **Every single hit gets its own number**, never added together, so you see exactly what each hit did. Hits landing on the same enemy at the same moment fan out left and right so none hides another. Up to 140 can be on screen (48 with reduced effects), so crowds don't lose them.
  - **Criticals:** bigger, gold, with "!" and a small **CRIT** over the number.
  - **Weakness:** orange with an **up arrow**. **Resisted:** grey with a **down arrow**. The arrows mean you can tell them apart without colour.
  - **PvP and Versus showdowns:** hits on a rival's partner now show numbers too.
  - Lightning striking a puddle now shows numbers for everything it zaps.
  - **Every miss says MISS**, in the same pixel letters as the numbers (pale, smaller, drifting up off the target), not the old small plain-text "miss". Several misses at one spot fan out like the numbers. Online, everyone sees every miss.
  - **No numbers on your own partner** when it gets hit: the red edge and the jolt on a big hit are still there. That red edge now only shows for your own partner, not when a friend's gets hit online.
  - Online, guests now see up to 32 hits a snapshot (was 10), so they get nearly every number too.

- **Versus: race to Emperor (new).**
  - **7-minute race** (was 10). The mini bosses come at 1:45, 3:30 and 5:15.
  - **You start as a Knight.** In the lobby, when the host picks Versus, the egg picker becomes **YOUR KNIGHT**: Plub, Nimb and Morb are always there, plus any Knight you've raised in the **Hatchery** (Knights reached in a run don't count). The Hatchery now remembers every Knight it raises; one raised before this update only counts if it's the egg on the stand now. Your friends see your pick on your card. Every Knight offered has a line that goes to Emperor.
  - **XP and level-ups are the same as ever**, so the race isn't spent clicking skill cards. What's quicker is morphing.
  - **The MORPH meter** sits in the top bar next to your level, with a number beside it, and shows your rival's too. When it's full and your partner has the level (4 for Baron, 7 for King, 10 for Emperor), it morphs on the spot along its line, and the meter starts again. If it's full but you're short on level, it says "full · needs Lv 7".
    - **Kills** fill it a little: 1 a kill, 3 for an elite, 8 for a boss.
    - **Caches** in the middle now also drop 6 orange MORPH orbs (a double arrow pointing up), worth 5 each.
    - **Mini bosses** pay everyone who hurt them, by how much damage each did: 60, 60, then 80 for the last one. Criticals and hitting its weakness count, so a smaller partner with the right element can earn more than a bigger one. You see "+N MORPH" and a toast with your share.
    - **No runaway leader:** whoever is clearly ahead (by a quarter of a meter or more, counting stages) gets 75% of what the middle pays. Kills always pay in full.
  - **The target marker is much easier to see:** a thick ring on the ground round the targeted partner with four brackets turning on it, a big arrow bobbing over its head pointing down, and TARGET or YOUR TARGET in a dark box above. **Fixed:** for guests it never showed at all (the host has a different name on a guest's screen); now it does, checked with three players.
  - **Fixed:** in Versus your XP was being shared with your rival, as in co-op. Now it's yours alone.
  - **Three or more in the showdown: gang up on the leader.** It's every partner for themselves. Tap or click a rival's partner to send yours after it; that pick holds until it's knocked out or the round ends. Until you pick, your partner goes for the strongest one still standing (stage, then level, then health), so the Baron and the King both go for the Emperor, then turn on each other once it's out. The top bar says who you're after and whether it's your pick or the strongest, and a ring with TARGET (or YOUR TARGET) sits over that partner. The showdown card explains it when there are three or more of you. A match of two works as before.
  - Checked online: the guest picked Nimb in the lobby, the host saw it on their card, and both started as their Knights with their own meters.
- **Setup screen, bottom strip:** the "Isaac as Cyan, with the Plub Line egg…" line is gone. In its place is a bigger **Bringing in** panel with a socket for every loadout slot: Sigil (and a second Sigil slot, shown locked until you buy the Lab's Slimepod Port), Charm, and your one-run item or scroll. Each socket shows the item's emblem and name, or an empty socket. Tap it to change your items. The only text left there is a warning when something stops you starting, like a locked egg.
- **Your name, not your colour:** your profile name now shows under your keeper in game. The lobby player list shows each player's name and egg, without the projection colour. The colour names stay on the projection picker.
- **New holograms:** your projection has no legs now. It's redrawn with half again as many pixels (finer outlines, a rim light, shading, glinting eyes and fine scanlines). Below the waist it breaks apart into digital mist: the rows slip and the pixels drop out over the ring it's projected from.
  - **Moving:** it glides and floats instead of walking. It leans into the move, the mist streams out behind it, and a faint afterimage trails for a moment.
  - **Below the waist** you still sense a body coming apart, so it never looks like a floating torso. A faint column of flickering scanlines tapers down to the ring, bright glitch slices slide across it, and about 30 sparkles drift down and spread (a few twinkle white). Moving, it all streams out behind.
  - **Size:** in game it stands a little taller than before, since the body now gets the room the legs had. In the menus it's fitted to the old size.
- **Chat (online):**
  - **In the lobby:** a chat box sits under the player list. Press Enter to start typing, Enter to send and Esc to stop.
  - **In a run:** Enter opens a "Say:" line at the bottom left. Everyone in the run sees your message there, however far apart you are. Lines fade after about 9 seconds, and all recent ones show while you're typing.
  - **While you type:** your keeper stops, because the keys are typing. Enter sends and gives you control back, and Esc cancels. A controller still moves you.
  - **On a touch screen:** there's a small 💬 button.
  - **The rules:** messages go through the host, which caps them at 140 characters and allows 5 every 6 seconds per player. Someone who joins late gets the last 20 lobby lines.
- **A secret projection:** the black hologram with the cigarette (a thank-you to one of the testers).
  - **Hidden:** he isn't on the picker until he's unlocked.
  - **Unlocking:** type the code in the online lobby chat, starting with "/". The code is never sent to anyone, and only you see the "Unlocked" note.
  - **After that:** he stays on that device's projection picker for good, and everyone else in the run sees him.
  - **Other codes:** a wrong code just says "Nothing happens." A code typed in game says codes only work in the lobby.
- **Feeding, hunger and happiness:**
  - **Why feeding sometimes stopped:** a partner that had starved once and was a bit unhappy would quietly refuse food once its belly was over 15%. It wasn't a cooldown, and nothing told you why. Now a hungry partner always eats. It only sulks when it's more than 45% full, and then it says so ("Sulking: not hungry enough to give in"). A partner that's nearly full (96%) says "It's full!".
  - **Hunger is a need:** below 35% a food bubble pops up over your partner's head (other players' too). At 10% or less the bubble turns red and pulses, and your partner is starving: 20% slower, 15% weaker, and it gets unhappier by the second.
  - **Happiness is how you treat it:** happiness goes up for fight streaks, beating bosses (+8), level ups (+3), its favourite food (+12) and resting somewhere quiet. Resting means standing still, fed, with no wild slimes nearby, and it goes up to 85. Happiness drops when it starves, faints (−12) or takes big hits. Ordinary hits barely matter now, where before every scratch drained it.
  - **Food:** meat, fish and veg mostly fill it up, and berries (sweets) mostly cheer it up. Each slime has a favourite food, marked with a ♥ in the feed menu, and tastes can change when it morphs.
- **The ranch is a place now:**
  - **Getting there:** the Ranch button (G) and its countdown are gone. A glowing Ranch gate (a pixel archway with a little fence and a RANCH sign) stands just north of where every run starts. Another appears beside every nest your side has taken over, coloured like that biome. Walk up to one and press E (Y on a controller, Act on a phone). You still can't go in with an enemy close.
  - **Finding it:** the Ranch chip on the HUD shows the way to the nearest gate with an arrow and a step count, and it's marked on the minimap.
  - **Feeding is at the ranch only.** Food you find goes in your bag, and you feed your partner at the ranch. Pressing F out in the world tells you so. The belly drains much slower now: a full one lasts about 8 minutes, up from about 3, so you head home now and then rather than all the time.
  - **Story mode** walks you to the gate for the feeding goal.
  - **F does nothing out in the world now.** It only opens the feed menu at the ranch.
- **Ranch training is worth more, and costs more:**
  - **Food is stamina:** every session costs a quarter of the belly (the play station costs a tenth), and your partner won't train when it's under a third full.
  - **Meals by taste:** its favourite food fills a third of the belly (♥ in the feed menu), ordinary food a quarter, and food it dislikes only a sixth and makes it a little grumpy (☹ in the feed menu). Each slime has one food it dislikes, and that can change when it morphs.
  - **A smaller bag:** you can carry at most 10 pieces of food. The bag counter shows how full it is, and with a full bag, food stays on the ground.
  - **Fresh sessions:** you start with 3 fresh sessions, which pay in full. After that each session pays less (70%, 45%, 25%) until you go out and fight. Every 10 wild slimes you beat brings back one fresh session, up to 3. Walking out and straight back in doesn't reset anything.
  - **Gates make it count:** every nest gate your side holds adds 10% to what training gives, up to double. The start gate doesn't count.
  - **On the ranch panel:** it shows the gate bonus, your fresh sessions (and how many more wild slimes you need for the next one) and the session cost. After each session you see what you gained, the gate bonus, and how tired your partner was.
- **Gloom pylons are a gamble now:** every time you break one, a hidden roll decides what comes out:
  - **About 70%:** a swarm of 5–6 Squire slime. Easy experience.
  - **About 20%:** a pack of 3 Squire ones led by 1–2 Knights.
  - **About 10%:** first the ground shakes ("Something huge is coming… RUN!"), and about 1.6 seconds later an evil mini boss, well above you, climbs out. It's faster than normal and hunts you down.
  - **Chests:** beat everything the pylon let out and a chest drops where the last one fell. It's bronze for the swarm, silver for the pack and gold for the mini boss. Walk over it to open it.
- **What's in a chest:** Drops (bronze 20–40, silver 60–100, gold 160–260), a chunk of **Hatchery data** of one random element (bronze 40, silver 75, gold 250; it's banked with the rest of the run's data when the run ends), and **one rare food**, picked at random. A toast says what you got.
- **Rare foods:** feed them at the ranch like any meal. They have a gold star in the feed menu and bag, don't count toward the 10-food limit, and taste doesn't matter to them.
  - **Sweet Nut:** a big happiness boost (+30).
  - **Protein Steak:** the next training session counts double.
  - **Golden Meat:** fills the belly right up, and it counts as its favourite whatever its taste.
  - **Goo Seed:** +14 to one random training stat (Offense, Intelligence or Agility) for the rest of the run.
  - **Evo Fruit:** its next morph has a 60% chance to take one of its rare routes. Which one is a surprise. If it has nowhere rare to go yet, the fruit keeps.
  - **Moldy Meat:** +3 care mistakes and a grumpier partner. Use it on purpose to head for a dark form: all 57 dark routes need 2 or more care mistakes, so one covers that part. It still has to meet the rest of the route's needs.
- **The odds, one food per chest:**
  - **Bronze:** Sweet Nut 45%, Protein Steak 33%, Moldy Meat 14%, Golden Meat 8%.
  - **Silver:** Protein Steak 28%, Golden Meat 24%, Goo Seed 24%, Moldy Meat 11%, Sweet Nut 8%, Evo Fruit 5%.
  - **Gold:** Goo Seed 28%, Golden Meat 24%, Evo Fruit 20%, Moldy Meat 15%, Protein Steak 13%.
- **The garden gives lasting boosts now, and meals don't heal.** Healing from food was pointless next to the green crosses on the field, so it's gone, from vegetables and from the balanced-diet bonus alike (that bonus still gives extra happiness). Instead, every vegetable you feed your partner gives a small boost for the rest of the run, each to a different stat. Field food (meat, fish, berries) never does this, so the garden is the only way to get them. Each counts up to 10 meals of that vegetable, and the slow crops give more:
  - **Carrot:** +1.5% partner speed.
  - **Cucumber:** +1.5% attack rate.
  - **Tomato:** +2% damage.
  - **Corn:** +4% pickup range.
  - **Cabbage:** +2.5% defence (it takes less damage).
  - **Potato:** +3% max health.
- **The bag (I):** press **I** (or Bag in the touch menu) to open a window with everything you carry, grouped into food, rare food, garden, seeds and items, with a count and a picture for each. Click something to read what it does, then **Throw away 1** or **Throw away all**, so a full food bag never stops you grabbing a boss drop. The game keeps running while it's open. The top shows how full the food bag is, and the bottom shows your garden boosts so far. When the bag is full, the "10/10 full [I]" chip on the bag row opens it too.
- **Ranch training is three quick mini games now, and you can see exactly what it gives.**
  - **Power Strike (punching bag, Offense):** a needle sweeps a bar; press E when it's on the gold mark. 5 strikes, each graded Perfect, Great, Good or Miss, and each one faster.
  - **Pattern Recall (chalkboard, Intelligence):** shapes light up one by one; repeat them with 1-4 or by clicking. Two rounds: 3 shapes, then 5.
  - **Rockfall Run (running track, Agility):** it's played on the track itself now. Your partner sprints laps from the start gate for 14 seconds (a bit over one lap) while the camera follows. Rocks drop onto the lanes: a shadow with a red ring shows where, about ¾ of a second before one lands. Hurdles stand in a lane too. Press E (or tap A / D) to switch between the inner and outer lane. One lane is always left open. A hit makes your partner stumble for a moment. A small map at the top shows the whole oval, what's ahead, your lane and the clock.
  - **The track looks better:** a start gate with a chequered banner and pennants, posts every quarter lap, and dust kicking up behind your partner as it runs.
- **The ranch has a new look and a planned layout.**
  - **Layout:** Old Glop's cottage sits at the top. A round stone plaza is in the middle, where you arrive, with lamp posts and two benches. Straight cobbled paths run from it to everything else:
    - north to the cottage door
    - west to the training yard (a sanded yard with a timber edge, holding the chalkboard and punching bag side by side, with crates and barrels)
    - east to the play lawn (a fenced lawn with flower planters at its corners) and on to the track's start gate
    - south to the garden and out through the gate
  - **Ground:** the lumpy, hand-drawn-looking dirt is gone. The grass is one even tone with fine tufts and straight mowing stripes. The paths are laid cobbles with a clean kerb. The plaza is flagstones laid in rings. In the garden, each plot is its own raised bed in a timber frame, with straw walks between them.
  - **The ranch panel** is a slim bar now: what's going on at the left, the four buttons in a 2x2 block at the right, so much more of the yard stays in view.
- **The Status window (T), Classic-RPG-style.**
  - **The left side:** each stat shows the points you put in, plus one green bonus ("STR 20 +10"). Click a stat's name to pick it.
  - **The right side:** a sheet for the picked stat:
    - where its green bonus comes from ("+4 from ranch training (Punching Bag), +2 from morphing, +4 from levelling up")
    - every number your stats make: physical and special damage, attack and cast speed, crit chance, lucky dodge, hit, flee, max HP, defence
    - the ones this stat changes are lit, with what one more point would make them ("Critical chance 3.1% -> 3.4%")
  - **Speeds at the bottom:** your partner's run speed and your own.
- **Three separate speeds.**
  - **Attack speed:** AGI (and a little DEX), as before.
  - **Your partner's run speed:** the running track. Every point of its Agility makes your partner 0.5% faster, up to +60%. Carrots add to it too.
  - **Your own run speed:** **Sprint Boots**, new at Old Glop's stall. Each level is +6%, up to level 5 (+30%), and the price goes up each time.
  - **Your partner always keeps ahead of you:** however fast your boots make you, it runs a bit faster.
- **The ranch: no time limit, and a gate to leave by.**
  - **Stay as long as you like:** the timer that sent you back automatically is gone. The world, and your friends in it, carry on while you're inside, so the cost of staying is what you're missing out there.
  - **Leaving:** walk to the glowing **WORLD** gate in the fence at the bottom of the ranch (past the garden) and press E. The "Return" button is gone, and a **Status** button is in its place. Esc closes whatever window is open and otherwise reminds you where the gate is.
  - **Windows at the ranch:** Status (T), Skills (K) and the bag (I) all open there.
- **Screen tidy-up: things that were no longer useful are gone.**
  - **Out in the world:**
    - The Shop button only shows while Old Glop is visiting (Q works the same).
    - The "Catch: defeat many of one kind" chip only appears once you're working towards a catch.
    - The empty strip under the Warp meter is gone.
    - "Skills [K]" is off the controls bar, since the Skills chip already says it.
  - **At the ranch:** the world's own chips and controls step aside: the PvP flag, KOs, the catch chip, the Warp meter, the Shop button (the Stall is the shop there), the controls bar and the pause button (pause does nothing at the ranch).
  - **The ranch panel:**
    - The "The world goes on without you" line is gone.
    - Joy and fullness are gone from it, since the bars at the top left show them.
    - The Train button is gone: it did the same as E. The main button now says what E does where you stand: Power Strike, Pattern Recall, Rockfall Run, Play, Shop, Garden, Leave, or Pet / Use.
    - A Bag button takes the Train button's place.
    - The "Garden" plate is gone; the garden's own signpost says it.
- **The shop is Old Glop, and only Old Glop.** Walk up to him and press E: out in the world when he comes by, or at his cottage door at the ranch. The Shop button, the Q key, the ranch's Stall button and the touch menu's Shop are all gone. The ranch panel's fourth button is now Skills.
- **One-run items: more of them, and up to three per run.**
  - **Packing:** the setup screen's Bringing in panel has three one-run places now, and a fourth with the Lab's new **Kit Bag** (260 Goo Coins). A rival's scroll takes one of the places. Everything you pack is used up by the run, unless the run ends before your egg hatches.
  - **Finding them:** they turn up by luck out on the map. A wild slime you beat drops one now and then (0.4%), a big one more often (4%), and pylon chests too (bronze 8%, silver 18%, gold 40%). Bosses and rivals still drop them as before.
  - **New ones, all small head starts:**
    - **Power, Swift, Hardy, Wise, Keen and Clover Seeds:** +3 STR / AGI / VIT / INT / DEX / LUK for the run (the Status window lists it as "from a one-run item")
    - **Bit Pouch:** start with 50 Drops
    - **Lunchbox:** start full, with 3 meat in the bag
    - **Sprout Tonic:** crops grow 30% faster
    - **Lucky Egg (rare):** +10% job XP
    - **Shiny Charm (rare):** twice the shiny chance all run
- **Goo Coins are now Goo Coins.** The money you keep between runs, for the Lab and the cosmetics, is called Goo Coins everywhere. Drops are the in-run money.
- **Old Glop's stall, reworked.**
  - **Always on the shelf:** Meat, but only three a visit, so food stays hard-won; and the Sprint Boots.
  - **This visit only:** four things, different every visit (and on every ranch visit), one of each a visit:
    - **Training Ticket (45):** a fresh training session now, without beating 10 more wild slimes for it
    - **Seed Packets (25):** two seeds of a vegetable you choose (so you can grow the boost you want)
    - **Gate Key (40):** use it from the bag (I) out in the world and a ranch gate opens right where you stand
    - **Lure (55):** a pack of the kind you're closest to catching comes running
    - **Treasure Map (35):** the three nearest unbroken gloom pylons show gold on the minimap for two minutes
    - **Shell Stones (180):** each opens one shell morph: Ember (Morb -> Morbard), Gold (Morb or Gold Blimor -> Morbeld), Light (Pumor -> Shilard), Knowledge (Emb -> Embard), Love (Porb -> Porbard), Hope (Mell -> Melard). Your partner still has to be ready for it.
    - now and then a Care Reset (40) or the Sigil of Ember (160)
  - **Prices:** fixed. Only the boots climb.
  - **Removed:** the fish and berry packs, the Data Chip, the Restore Disk, the Power Vitamin, the Training Ball and the Power Chip.
  - **Using tools:** the bag window (I) has a **Use** button for the Gate Key, Lure and Treasure Map, and they sit on the bag row where a click uses them.
- **Picking things up, reworked.**
  - **A small magnet to start:** 50 px instead of 125, so you nearly walk over a drop to take it.
  - **Drops stay where they fall:** nothing drifts or slides any more, and your partner running past doesn't pull them in. Once a drop is inside your magnet circle it flies straight to you (a job level-up still pulls everything near you in).
  - **You can see the circle:** a faint dashed ring shows round your keeper while a drop is close to it.
  - **Growing it:** Surge Mantle level-up picks (+22% each), corn from the garden, the Magnet Bell charm, the Lab's Scan Range and a Slime ally.
  - **In the Status window:** a Pickup range line shows how far it reaches now.
- **The landscape looks softer.**
  - **Grass:** broad sunny and shady patches blend into each other with a soft dither, and little grass tufts are scattered across the green, so it's no longer one flat colour.
  - **Water:** it's shallow and lighter along the bank and gets darker the further out you go, shading smoothly from tile to tile.
  - **Ripples:** the "~" marks on every water tile are gone. A few short, soft ripples now drift with the current and fade in and out, and glints are rarer.
  - **Tall grass fields:** they have ragged edges now (the outer rows thin out and the rows sit off the grid), and the ground under them is darker, so a field sits into the grass instead of looking like a pasted rectangle.
  - **Paths:** a few pebbles.
  - Cliff tops, lava, ice and the digital biomes keep their own look. Trees, rocks, slime and keepers already had soft shadows.
- **Smooth shores and paths, and easy to read if you're colour-blind.**
  - **No more staircase edges:** lakes, rivers, lava and dirt paths follow smooth round curves instead of the tile grid. Only the picture changed: where you can walk and swim is exactly where it was.
  - **Every shore has a two-pixel dark ink line with a bright foam line inside it,** so water stands apart from land by brightness, not colour. A strip of grass stays at the foot of every cliff.
  - **Dirt paths are lighter, with a firmer edge,** so they show against the grass for red-green colour-blind players too.
  - **Freezeland's ice lakes** get the same smooth edges, and ice that freezes over in winter gets a darker blue-grey rim so it shows against snow.
  - **Checked through colour-blind filters** (red-green and blue-yellow) in all eight biomes: water is darker than the ground with an ink outline; lava is bright with bubbles and an ink outline; cliffs keep the hatching and the black edge; ice is dark and speckled; paths are lighter than the grass.
- **More life in the scenery.**
  - **Reeds with a cattail** grow on the banks of lakes in the green biomes (and the marsh).
  - **Clumps of little flowers** (white, yellow, pink or lilac) in the grass. Lots in spring, fewer in summer, a few in autumn, none in winter.
  - **Wind:** slow gusts roll across tall grass fields, so the grass leans together in a wave and settles. Wading through it still rustles it as before.
- **Every biome has its own mood.**
  - A light colour wash and, for the darker or hotter places, softly darkened screen edges: warm and smoky in Ember Crags, deep green under the Native Forest, murky in the Sludge Marsh, sun-bleached in the Dry Crust, cool blue in Freezeland, cyan in Circuit City, and dark purple in the Gloom. Jelly Plains just gets a touch of sunshine.
  - Walk over a border and it fades from one mood to the next over a couple of seconds. The day and night cycle (dusk glow, dark nights with light round you and fires, dawn) still plays on top.
  - Kept light on purpose: checked again through the colour-blind filters, and water, lava, paths and cliffs still stand out the same.
  - Turning effects down (reduced effects) drops the darkened edges.
- **Biome borders curve.**
  - Where two biomes meet, the ground, the paths, the tops of plateaus and the colour of lakes change along a wandering, curved line instead of a staircase of tiles.
  - Lava and water no longer touch along a straight seam: each pulls back, leaving a strip of bank with an outline on both sides. Water never takes on lava's look or Freezeland ice's look at a border, so what you see still tells you what it does.
  - Cliff edges and faces stay exactly where they were.
- **Trees, shores and hill tops come alive.**
  - **Trees sway:** leafy trees and snowy pines lean with the same gusts that roll through the tall grass, trunks staying put. Cacti and dead trees stay still.
  - **Falling leaves in autumn:** now and then a leaf drops from a tree, flutters down, lies on the grass a moment and fades.
  - **The shore ebbs:** the foam along every lake and river slowly washes out a pixel and back, as if small waves were lapping the bank. Lava and ice don't.
  - **Plateau tops:** grass tufts (not in winter) and pebbles on top of the hills, kept clear of the edges so the cliff outline stays clean.
  - With reduced effects on: no sway and no leaves, and the foam holds still.
- **Each biome has its own little particles.**
  - **Ember Crags:** embers rise off the lava, flicker and cool from yellow to red.
  - **Freezeland:** a light snowfall drifts across (each flake has a faint shadow so it shows on the snow).
  - **Native Forest (and a few in Jelly Plains):** fireflies wander and blink at night, except in winter.
  - **Sludge Marsh:** bubbles rise in the water, swell and pop.
  - They stay put in the world as you walk; at most 90 at once; none with reduced effects.
- **Lava moves.** A dark crust drifts slowly over the lava with glowing cracks round its plates, so the surface churns. About a third of it is crust, so lava is still by far the brightest thing on screen (checked again through the colour-blind filters). Held still with reduced effects.
- **Checked what all the new scenery costs.** Measured each new piece every frame in the forest and the volcano: the ground with its foam and lava, the ripples, leaves, particles and the biome mood each take well under half a millisecond of the computer's time a frame. With reduced effects the particles and leaves cost nothing. The moving foam and lava crust now only cover the part of each patch of ground that actually has shore or lava on it, so weaker graphics chips have less to paint.
- **Days, nights and seasons last 35% longer.**
  - **A day** (dawn, day, dusk, night) is now about 4 minutes (243 s, was 180), so nights are longer too.
  - **A season** is now about 8 minutes (486 s, was 360), still two days a season, and a year is about 32 minutes.
  - **The enemies keep pace with the seasons:** each slime stage still lasts one season (Babies in spring, Knights arriving through summer and so on), so the stages come about 35% later in a run. How fast the field fills up is unchanged.
  - **The difficulty climbs 10% more each season** to make up for it: every season adds +22% enemy health (was +20%), +11% damage (was +10%), and a little more speed, spawn rate and crowd than before. The XP bonus per season is the same.
  - **About 10% more enemies everywhere:** they arrive about 10% more often and up to about 10% more can be out at once, from the first minute to the late game.
  - **Night Siege nights are 35% longer.**
  - The Early Bloomer badge now means Baron before the first summer at about 8 minutes, and the help screen says the seasons change about every 8 minutes.
- **Night Siege: defend Sprout Hollow.**
  - **A nest of five Eggs** (a straw bed ringed with coloured stones) sits a little below where the run starts. It's on the minimap, and at dusk and through the night an arrow at the edge of the screen points back to it.
  - **The attackers come for the eggs,** in from all round the nest, not round you. But if you or your partner are within about a third of a screen of one, it turns and fights you instead, and it stays on you until you're well away. They never try to run round you.
  - **Eggs crack as they're hurt** (cracks and a small health bar, so you can see which need you), and a smashed one is left as shell pieces. At dawn the cracked eggs mend; smashed ones stay smashed.
  - **Lose every egg and the run is over** ("The eggs are gone"), just as it is if your partner falls. The bar at the top shows how many eggs are left, and you hear "They're at the eggs!" when they get there.
  - In co-op the whole wave comes in round the nest, wherever you each are. Checked online: host and guest both see the nest.
  - **Eggs hatch into helpers:** an egg that makes it through 3 nights unbroken hatches at dawn into its own Seedling slimes (Brimi, Zimi, Marbi, Luli, Geli, Morbi, Whimi or Pomi), which fights at your side, and a fresh egg takes its place. One hatches a dawn, up to 3 helpers at once; they come out tougher on later nights.
  - **Rebuild a smashed egg:** by day, stand at the nest and press E: a smashed egg is rebuilt for Goo Coins (60, plus 20 for every night you've held). The price shows over the nest; it can't be done at night.
  - **Raiders:** from night 2, about one attacker in five is a raider (a cracked egg with a red "!" over it). Raiders never turn on you; they go straight for the eggs, so you have to chase them down.
  - **The eggs toughen up** each night, like the attackers do (+30% of their health for every night held).
  - **Wood and fences.** In Night Siege only, beaten slime sometimes drop **wood**: a little tied bundle of logs. You pick it up like coins, and there's no limit to how much you carry. About 1 kill in 7 drops one (raiders about 1 in 3, and a boss always drops 6). The top bar shows your wood and how many fence pieces are standing. Wood never drops in Story, Survival or Versus.
    - **Building:** there are 12 fence spots in a ring round the nest. By day they show as faint pegs with a dotted line. Stand on one and **hold E** (pad: hold Y; phone: tap **Build** and stand still) for a moment. A ring fills over your head, and a piece goes up for **3 wood + 10 Goo Coins**. The label says what you have and whether you need wood or coins. You can't build at night.
    - **What fences do:** an attacker outside the ring that wants an egg (or you, standing inside) has to break the piece in its way. Gaps let them straight through. You and your partner walk through your own fence.
    - **Damage:** a hurt piece shows a health bar and cracks, and below half it leans and loses its top rail. A broken one is two stumps; build on it again for the same price. You hear "A fence was broken!" when one goes. Standing pieces mend at dawn and get 30% tougher for every night held.
    - Checked online: a guest picks up wood, builds a fence, and both players see it.
  - **Special nights.** Night Siege is endless: there's no last night and no win. The nights keep coming until the eggs are gone or your partner falls. From night 2, every other night is a special one. They come round in this order, and each time round they get nastier:
    - **Swarm night:** about twice as many attackers (more each time round), from a stage lower, with about half the health and 30% faster.
    - **Flyer night:** only flying slimes. They cross rivers and cliffs, and they **fly right over your fences**.
    - **Giant night:** a **giant boss** comes in early, twice the size and about 1.6 times a normal boss's health, with half the usual wave as guards. It has **GIANT** written over its health bar. There's no ordinary boss that night.
    - **Raider night:** nearly every attacker (85%) is a raider that ignores you and goes for the eggs.
    - **You get a heads-up:** by day the top bar says what's coming tonight (for example "tonight: SWARM"). The dusk warning and the night card name the night and say what to do about it, and the big "NIGHT 4 · FLYERS" text says it too.
    - **Endless climb:** after night 8 (once the stages top out at Emperor), each night's attackers get +15% health and +6% damage per night past it, and a few more come each wave (up to 24).
  - **Quicker days:** a Night Siege day is now about 3 minutes (182 s) instead of 4 (243 s), 25% shorter than every other mode. Day and night shrink together: about 1 min 56 s of daylight to level up and build, then a 66 s night. Seasons keep their usual length (8 minutes), so a season now spans about two and a half Night Siege days. Checked online: host and guest both run on the shorter day, and Survival is back to 243 s.
  - **End screen:** when a Night Siege run ends, the game over screen now shows eggs hatched, eggs smashed (and how many you rebuilt), fences built (and how many were broken), wood gathered, and bosses and giants beaten, under the nights survived.
  - **Just the nest and the nights.** Night Siege no longer has the rival keeper, blight outbreaks or any other world event (the Gloom surge and the rampaging Emperor are gone too). The biomes hold still: no biome wars moving the borders and no skirmishes, and a nemesis can't take land either. Story and Survival keep all of these. Seasons still turn, so winter can still freeze the water.
- **Moves hit harder (to look at).**
  - **Big moves wind up:** 46 moves now gather for a moment before they go off, so you see them coming: the Emperors' own beams, bursts, strikes and novas (0.3 s), plus the few that always did (Scorch Outburst, Sizzle Ray...). Every other attack stays instant.
  - **Only big hits pause:** the brief freeze now happens only for a big move landing a real chunk, a heavy blow or critical on a tough enemy, a tough or boss kill, or a heavy hit on your partner. Ordinary kills and small criticals no longer pause at all (before, every kill and every critical did), so the screen never stutters through a crowd.
  - **Marks on the ground:** blasts from King and Emperor moves, and every big move's hits, leave a mark for about five seconds. Each element has its own shape, so they read without colour too: fire a charred blotch with embers, ice a six-spoked frost star, water a wet ring, dark a stain with curling tendrils, holy a ring with a cross, lightning forked cracks, nature scattered leaves, slime a splat with drips, wind curved scuffs, beast three claw gouges.
  - **Bright moves light the night:** fire, holy, lightning and ice shots, flashes and fresh marks keep their glow over the night darkness, like the holograms.
  - With reduced effects: fewer, shorter marks and no night glow.
- **Brimin only asks in Story and Survival.** In Versus (a 10-minute race) and Night Siege (holding out) he no longer asks you to pick a biome side. Checked online in Versus for both players and solo in Night Siege.
- **Phones:**
  - **Fixed:** a thin dark line ran across the screen along every chunk edge on phones with sharp screens (the game draws at 1.5x there and the ground's last row blended into an empty strip below it). Gone now; desktops never had it.
  - **On a touchscreen played with a keyboard or controller,** the on-screen stick now hides, so it can't sit over the full HUD (that's what covered the Mood panel). One touch brings the phone layout and the stick back.
  - Played by touch, the phone layout already hides the Mood panel and every key hint like [K]; checked again.
- **Full test pass (everything checked, three things fixed).**
  - **Fixed:** Brimin's "pick a side" card could pop up on top of the skill picker after a job level-up, covering it. Now he waits while the picker is open (and steps aside if it opens while he's asking), then asks once it's closed.
  - **Fixed:** two badges still used the old season lengths: Prodigy (King before the first fall) now means about 16 minutes and Surge morph (Emperor before the first winter) about 24 minutes, matching the longer seasons.
  - **Fixed:** the rare field Emperors kept the old season timing; they now first appear in the first winter (about 24 minutes in), once a season, and come often from Year 4 (about 97 minutes), as intended.
  - **Checked with no problems:** all 69 automated test files (1,044 checks); every script loads; every mode started in a real browser (Story, Open World, One Life, Ranked, Weekly Map, Night Siege) with seasons and dusk passing; real fights, level-ups, skill picks, a fallen partner hatching again; Night Siege's warning, night and attackers; two players online in co-op and in Versus (joining by code, both in sync); the bag, status and skills windows; Old Glop's shop and buying; the ranch, all four training games and their result cards, and the gate out; every tile on the main menu; two in-game years in one run (memory steady, no slowdown); five runs back to back (no leaks); a phone-sized screen with touch controls.
- **Holograms look more like light.**
  - **A pool of light on the ground** round every projection, in its own colour, breathing slowly. Soft by day, glowing at night.
  - **Night no longer dims you:** the projection is drawn again over the night darkness, so it stays bright, as a light source should.
  - **Pixels drift up off the mist:** a few come loose from where the legs fade out and float up past the body, as if it were shedding data.
  - **Moving scanlines:** bright lines scroll slowly down through the projection (held still with reduced effects).
  - No shading on the figure (it would make it look solid) and no reflections in water, as we agreed.
- **Fixed:** every tree, rock and tuft on the map was being drawn twice each frame. Now it's drawn once, which saves work on busy screens.
  - **The signs:** under each station's sign (and the track's), a line says what it trains and what a session gives right now, like "Offense +13 (Perfect +16)". It updates as things change (repeats, tiredness, ranch gates, a Protein Steak).
  - **The result card:** when a session ends, a card pops up with the grade, the gain in big letters ("+18 Offense"), the stat's bar filling from old to new, how it went ("4 perfect, 1 great"), why it gave that much, and what the next session there is worth. A number also flies off your partner.
  - **How the score works:** Perfect gives x1.25 the station's gain, Great x1.05, Good x0.85 and Okay x0.45. Leaving mid-game still pays for what you did. The play station works as before.
  - **Training now makes your partner stronger:** every 10 points of a training stat give free bonus points in the Status window, on top of the ones you spend:
    - **Offense (punching bag):** +1 STR and +1 DEX
    - **Intelligence (chalkboard):** +1 INT and +1 LUK
    - **Agility (running track):** +1 AGI
    - **Bond (play):** +1 VIT
    - **On the card:** the result card says when you hit one ("+1 STR and DEX!"), your bonus so far, and where the next one is.
    - **Morph steering stays:** over 40 Offense closes wisdom routes and over 48 closes speed routes; over 48 Intelligence or 80 Agility closes strength routes; angel routes want them even.
- **Shinies are stronger now:**
  - **Hatching:** an egg can hatch shiny, at the same 1-in-1,000 chance as a morph. The Prism Shard's 3x counts for both.
  - **The boost:** a partner that turns shiny morphing gets +2.5% to everything: damage, health, speed and attack rate. One that hatched shiny gets +5%. It keeps the boost for the rest of the run, through every form.
  - **The shiny moment:** when your partner turns shiny, only your screen plays a 3-second event. Big golden-rainbow "SHINY!" letters pop in over spinning light rays and twinkling sparkles, with a line saying how much stronger it is. Nothing can hurt you or your partner for those 3 seconds. Playing alone, the game holds still for it; online, the world keeps going for everyone else, but you're safe. The pause screen tag shows the boost afterwards (✦ Shiny +5%).
  - **Every Sprout and Squire form has a shiny look**, made with the same colour formula as the rest. Mostly-black ones like Plubi now get a coloured body too, not just new eyes.
- **Online lobby:** the host picks one of the four modes (and the Survival rules). Friends now play the host's mode (before, a friend always counted as Open World).


**Fixes**
- **Blur and lag next to growing snow (or any biome war):** fixed at the root. Host frame spikes went from about 280 ms to 100 ms in the same test.
- **Biomes out of sync between host and friend:** fixed. Both screens now show the same map.
- **Friend can't see the host / host's partner stuck in place:** fixed.
- **Drops:** they now fly straight to the nearest player instead of swirling around.
- **Graphics card:** the game asks the browser for the gaming GPU. If hardware acceleration is off, a popup explains how to turn it on.
- **Performance readout:** press F3, or Pause > Performance. Far-away enemies update less often, with no visible difference.

**Signature moves**
- Every slime line has its own signature moves:
  - 2 at Sprout and at Squire, about 4 at Knight and Baron, more at King and Emperor.
  - Moves from earlier stages carry over.
  - Some moves grow into a stronger version and replace the old one.
  - The Knight branch choice locks out the other path for the run.
- Difficulty is a smidge harder than before.
- **Every move looks different now.** All 364 have their own shape, colours, motion, trail and hit effect, and I've hand-checked them all.
- Upgraded moves look like a bigger version of the move they replaced.
- **New move emblems:** the level-up cards and skill tree show a detailed, shaded emblem for every move, each one different, built from the move's own look.
- **Gallery:** open `/moves-gallery.html` to see every line's moves side by side. Click a box to replay a move; there's a slow-motion button.

**Turf wars and sides**
- Brimin pops up early and asks you to pick a side, or "Just survive". Pause > Your side changes it later.
- **Only one friendly biome at a time.** If you don't pick, every biome you help warms up to you. The first one you win over all the way (to "Trusted") becomes your side, and the others go back to neutral.
- **Victory:** win when your side holds half the land around the start. That earns new badges and extra rank pay.

**World events (rare)**
- **How often:** most runs have none, some have one, and now and then a run has two. They come 8 to 50 minutes in.
- **The three kinds:**
  - A blight outbreak: hunt down Patient Zero.
  - A Gloom surge: the land turns to Glitch until you beat the Surge Lord.
  - A rampaging Emperor.
- **Warnings:** everyone gets a warning, then a timer at the top of the screen and a marker on the minimap.
- **Rewards:** when it falls, everyone gets paid, whatever side they're on. There are 5 new badges.

**Picking an egg**
- On the run setup, click the egg (or **See all eggs**) for a grid of every egg. Opened ones show the egg, the seedling it hatches into, how it plays (like "Fire · up close") and a few moves; unopened ones are silhouettes. Hover one to see the whole line and every morph path you've reached with it. The online lobby (tap the egg's name) and Your Eggs screen have it too.

## Things to try tonight
1. **Story with a friend.** Check that the goals make sense and that "waiting on your team" shows when you've done your part.
2. **Night Siege until you lose.** Is night 1 too easy or night 4 too hard? Tell me which night it starts to feel unfair.
3. **Versus with a friend.** Does 10 minutes feel right? Are the caches and mini bosses in the middle worth fighting over? How do the rounds feel?
4. **Online with a friend, near a snow border.** Check for blur, lag or mismatched land. Press F3 to see the frame times.
5. **Watch your partner's signature moves at every stage.** Do they look like their names? Note any that look wrong.
6. **Ignore Brimin and fight at a border.** Check that the first biome to reach "Trusted" becomes your side and Brimin tells you.
7. **Force a world event to see one without waiting.** As the host, open the browser console (F12) and type:
   `DBH.wevForce("surge")` (or `"outbreak"` / `"rampage"`). The warning shows 25 s before it starts.
8. **Turn PvP on with V, both of you.** Check that fights still work.
9. **Hand the egg grid to someone who doesn't know slime.** See if they can pick an egg without help, and check that the hover card shows the paths you've actually raised.
10. **Stand by a lake for ten seconds and watch the shore, then by some trees.** Is the motion calm, not distracting? In autumn, are the falling leaves nice or too many?
11. **Play a Night Siege to night 3 or 4.** Is the nest easy to find and defend? Is 420 (about a third of a screen) the right distance for them to turn on you? Do the eggs fall too fast or too slowly?
12. **Play until night.** Does your projection glow nicely, and is its light on the ground too strong or too faint? With a friend, check theirs too.
12. **Visit the volcano, Freezeland, the marsh and a forest at night.** Do the embers, snow, bubbles and fireflies feel right, and is the lava crust nice or too busy?
13. **Walk across a few biome borders.** Do the moods feel right, and are any of them too dark or too strong? Does a border look natural now?
14. **Walk round a lake, a path and a tall grass field.** Do the shores and paths look smooth? Does the grass sway feel calm, not jittery? Ask a colour-blind player whether water, lava, ice, cliffs and paths are easy to tell apart.

## What I checked for the modes (automatically)
- **Tests:** a new modes test runs the real game rules for all three new modes.
  - **Story:** shared goals, totals across the party, and things opening up in order.
  - **Night Siege:** the warning, the waves, the boss on night 3, the dawn pay, and attackers in co-op.
  - **Versus:** split starts, caches, mini bosses, the showdown, real fighting, 2–1 rounds, and the round time limit.
  - **All 64 automated tests pass, the new one included.**
- **Two browsers, host and friend:**
  - **Versus:** the race, the showdown, the rounds and the result all showed on both screens, ending on game over for both.
  - **Night Siege:** night 1 came in on both screens with the same top bar, and both got the dawn pay.
  - **Story:** started solo from the new menu card; Old Glop's first two goals showed and cleared. The Survival, Night Siege and Versus menu routes were checked too.
  - **No errors on either screen.**
- **Fixed along the way:** in the Versus arena the partners started too far apart to see each other. They now start close enough to go straight at each other.

## What I checked today (automatically, two players in two browsers)
- **Run:** about 3 minutes of host and guest together. It covered picking sides, a real morph on each side, both partners as Emperors with their full signature sets, a snow war, a Gloom surge (warning, fight, victory, land handed back), PvP and a long stretch with lots of enemies.
- **Results:**
  - No errors on either screen.
  - Both screens showed the same map, clock and positions.
  - Nothing the guest sent was rejected.
  - The new move effects cost about the same per frame as the old ones.
- **Fixed during this run:** a world event's timer used to stop while anyone's partner was back in its egg. It keeps running now.
- **Tests:** all 64 automated tests pass.
- **Can't check from here:** how it feels on your real graphics card. The test browsers draw without one, so their frame times are slower than yours will be.

## Worth watching
- **Night Siege difficulty:** these are first-guess numbers: 3 attackers per player every 5 seconds on night 1, plus 1.5 more each night, with stages stepping up from Sprout. Tell me how it feels and I'll tune it.
- **Versus showdown in co-op-sized rooms:** with 3 or more players it's last one standing each round. That's tested in the rules but hasn't had a real playtest yet.
- **Surge Lord toughness:** in the test, two Emperors took about 6% of the Surge Lord's health in 15 seconds. Those Emperors were boosted straight to level 70, not real builds. If it feels too tough in a real run, tell me and I'll lower its health.
- **Early moves at high level:** level-up cards can still offer a line's early signature moves (like Glacier Pulse) to an Emperor. That's how carry-over works today. Say if you'd rather they stop showing up that late.
