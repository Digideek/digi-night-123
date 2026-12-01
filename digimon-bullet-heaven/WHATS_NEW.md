# Digi Night 17z33: what's new and what to try

## What changed

**A smaller egg on the menu (build 55).** Isaac: make the egg a little smaller.
- On the main menu the egg (and its glow) is drawn at 75% of its old size (`js/title-scene.js`, `ek`). Its hill, your tamer and the babies are unchanged. The egg-pick screen keeps the full-size egg.

**A tidier main menu (build 54).** Isaac: rework the mode screen to feel more consolidated (PokéBonk's menu as the reference, not a copy). He picked mockup C, with the egg and the Digimon visible instead of hidden behind the buttons.
- **Wide screens** (at least 1200 × 620; `css/hub.css`, the build 54 block):
  - **PLAY panel down the left:** the four modes as banners, each with its art on the left and its name and description on the right. The SOLO OR CO-OP / ONLINE ONLY tag sits on the art.
  - **YOUR DIGIMON down the right:** Hatchery, Eggs and Discoveries.
  - **Menu dock at the bottom right:** DigiBank, Cabinet, Lab, Items, Digivice, Badges, Digidex, League and How to Play, in two rows.
  - The logo and the sky chip are centred over the open middle. The profile chip and the top-right buttons are unchanged.
- **The egg scene** (`js/title-scene.js`): on this layout, the egg on its hill, your tamer and the two babies stand in the open gap between the panels. They're still the same size and still hanging out round the egg, just a little closer so the whole group fits. It follows the menu if the window is resized.
- **Narrower windows and phones** keep the old layout. Below 1200 px the gap is too narrow for the egg scene.
- Every button does the same as before; only where things sit changed. The mode cards' name and description are now wrapped together (`hub-mtxt`), which changes nothing in the old layout.

**The season 1 phone booth (build 53).** Isaac sent a photo of the Digimon Adventure booth; build 52's booths didn't match it.
- **Redrawn from the photo** (`js/terrain-art.js` phonebooth):
  - a thick orange roof slab, and thin silver posts (doubled at the front corners)
  - glass you can really see through: it is drawn see-through (new `clear()` helper), so the ground behind shows, with a few glints
  - inside, a grey post carrying the green payphone: silver face, coin slot, keypad, and the handset hung down its left side on a curly cord
  - a directory board angled under the roof, and a shelf with a blue phone book
  - a grey concrete slab underfoot
- **Snow:** a white roof, frosted glass and a drift at the foot. **Bog:** sinking into the mud.
- Footprint unchanged. Build 52's green-roof version is gone.

**Real phone booths (build 52).** Isaac: the phone booths didn't actually look like phone booths.
- **Redrawn** (`js/terrain-art.js` phonebooth) as the Japanese public booth from File Island's beach, seen a little from the side so it reads as a box:
  - a silver frame and a darker side panel going back
  - a white roof slab with a green sign and a white handset symbol
  - clear glass with diagonal glints, and a solid kick panel at the bottom
  - the door handle
  - inside: the lime-green payphone (handset across the top, small screen, keypad, coin slot, curly cord) on a shelf, with a yellow phone book under it
- **Same new look** for the snowed-in booth (snow on the roof, frost on the glass, a drift at the foot) and the one sinking into the bog.
- Slightly bigger than before (40 × 74 instead of 32 × 66). Its footprint (what you bump into) is unchanged.

**Giant hologram fix (build 51).** Isaac: after picking a biome and spawning in, his hologram was as big as the screen and slowly shrank to normal.
- **Cause:** each hologram remembers the run-clock time of its last turn, for the quick squash when it turns (`js/sprites.js`). A new run restarts the clock at 0, but that time wasn't forgotten, so the game thought the turn was still to come. The squash math then made the hologram huge, and it shrank as the new run's clock caught up with the old turn time.
  - It only happened when you started a run after already playing one, without reloading the page. It affected every hologram (yours, friends', rival tamers).
- **Fix:** a new run clears the remembered turn (and the afterimage trail), and the squash can never go past one normal squash.
- **Checked:** turning at 10 minutes into one run and then starting another measured 1,352 px tall on build 50 and 84 px (normal) on build 51.

**A bigger, brighter Hatchery (build 50).** Isaac: the care buttons should be bigger and more colourful, the info bigger and bubblier, and the screen should use the full width instead of feeling cluttered.
- **Full screen:** the Hatchery uses the whole window (up to 1900 px wide) in three rounded panels: the stand (slots, your Digimon, its progress and diet), **Care** in its own middle column, and your data, treats and bloodline.
  - Below 1240 px wide: stand and Care side by side, data underneath. On phones: one column, with Care straight under your Digimon.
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
  - **Rarity code:** the only copied code is `js/rarity.js` (the player's copy: offline farm, local screens) and `js/net/rarity-sim.js` (the host's, with its own clock). They're kept apart on purpose, because their mood and clock rules differ. A note at the top of each file now says so.
  - **Coin image:** `bits_3.png` was the same picture as `bits_1.png`. The coin animation reuses that frame now, and the extra file is gone.
  - **Launchers:** `start-online.command` and `start-online.sh` are the Mac and Linux launchers and are meant to be the same.
- **Removed:** `serve-game.py`, an old test server that pointed at a folder that doesn't exist and that `host-game.js` replaced.
- **Hidden requirements stay hidden:** the developer list of evolution requirements (`DBH.evaluateBranches`) now only works in debug mode. Before, anyone could call it from the browser console.
- **Checked for release:** all automated tests, the evolution data check, a 5-minute bot run, a three-player online game (homes, lobby tags, a home falling in One Life), the phone layout, and a clean page load with no missing files or errors.
  - Images were already packed tight; lossless re-packing saved only 2%, so the art was left alone.
  - The server already compresses and caches the game's files.

**Only your own home puts you out (build 48).** In One Life, Ranked or Weekly:
- **With friends:** when a home falls, only the players of that home are out. Everyone else keeps playing.
- **Out means out:** you go down for good and watch your friends with the left/right spectator view. The messages and the Home box say "you're out". Teammates can't revive you, and a farm visit won't stand you back up.
- **Alone,** or when the last player still up is knocked out, the run ends as before ("YOUR HOME FELL").
- Open World is unchanged: there, a fallen home only takes away your restarts and your farm.

**Online, everyone picks their own home (build 47).**
- **In the room:** a **YOUR HOME** row with arrows sits under your Digi Egg pick (the eight biomes, then Freelance). It only shows in modes that use homes.
- **Everyone's pick, by their name:** each player in the Tamers list has a tag in their biome's colour (striped for Freelance), so you can see who's which, or that you've picked the same, before the host presses Start.
- **Same biome:** you share one home, start together, and defend it together.
- **Different biomes:** each of you gets your own home in your own land, starts there, and is on that side. Each home has its own two guards, its own raids and its own land count for the evolution gate and the score.
  - Your team's biomes never raid each other's homes, and every home's guards leave the whole team alone.
  - A friend's home being raided shows on your map with a short message, so you can go and help.
  - A stationed Hatchery Digimon works for every player: each one guards its owner's home and goes back to its owner's Hatchery with how it did.
- **Freelance** can be picked by one player while the others have homes.
- **Losing a home:** the players of that home lose their restarts and their farm. (One Life, Ranked and Weekly: see build 48.)
- A friend on an older copy of the game, which sends no pick, still takes the host's home.

**Your home biome: the run revolves around it.** This is in Open World, One Life, Ranked and Weekly. It's not in Night Siege, Story, Versus or Duel.
- **The choice:** on the setup screen, a **YOUR HOME** row with the eight biomes and **Freelance**. Your pick is remembered. Online, everyone plays for the host's home.
- **Home:** your side's home (a den in its colours, with a banner) stands in its land as close to the start as it can, and you start beside it.
  - The land round home stays gentle for a fresh egg, like the start always was.
  - Your side is set for the run, so the messenger doesn't ask and you can't switch.
  - The turf meter counts the land round your home.
- **What hangs on it:**
  - While it stands, a fallen partner starts over as an egg at home, even alone in Open World (which used to be one life).
  - Once it falls, there are no more restarts and no farm.
  - In One Life, Ranked or Weekly, losing your home ends the run ("YOUR HOME FELL").
- **Raids, so the war comes to you.** From 5 minutes in, and then every 2½ to 3½ minutes, the biome pushing hardest on your land sends a squad at your home: 3 at first, up to 11, with a captain at the head from 10 minutes.
  - You get a 25-second warning, a minimap marker and toasts.
  - Raiders at the walls wear it down. It mends itself when none are near.
  - The HUD has a **Home** box under your side: its health and the next raid. It flashes red while it's under attack.
- **Guards:** two of your side's Digimon stand guard and are replaced as they fall.
  - Tick **Station your Hatchery [Digimon] at home** on the setup screen and the one on your stand guards it too: tougher the further you raised it, and a Brave one hits harder.
  - Afterwards it comes back proud: +mood, and +1 stat if it helped beat 4 or more raiders. If it was knocked out, it comes back worn out and sulking.
  - While it's stationed it doesn't go on an expedition.
- **Land powers you:**
  - On your side's land: +12% damage and +20% XP.
  - Deep in enemy land (none of yours within 2 cells): −12% damage.
- **The gate:** your partner can't reach Ultimate until your side holds 15% more of the land round home than it did at the start, or 40% more for Mega (capped at 35% and 50% of that land). It says so when it's held back.
- **Score:** land-minutes, your side's share of the land added up minute by minute, are worth 40 points each on the boards. The server caps them at the run's own minutes.
- **Freelance:** no home and no side, no biome will ever befriend you, and every kill pays +15% XP and +25% Bits. Respawns follow the old rules.

**The Hatchery as a game of its own.** Everything happens on the one Hatchery screen, around the Digimon on the stand. There are no rooms and no sparring.
- **Care.** Once an egg hatches, its needs are Hunger, Mood, Energy and Mess. They drift in real time, also while you're away.
  - Buttons under it: **Feed, Treat ▾, Clean, Play, Train ▾ and Sleep**.
  - Leaving a need at the bottom counts as a **care mistake**. Nothing ever dies, and a long time away counts at most one mistake per need.
  - Put it to bed before you leave: it sleeps through until it gets hungry.
  - The stand shows droppings, Zzz with the lights down, a bubble when it wants something, and hearts and sweat when you care for it or train it.
- **Personality.** How you raise it decides Brave, Gentle, Lazy, Smart, Cheerful or Grumpy. It settles each time it digivolves and changes how it fights in a run:
  - Brave: +8% damage, takes 5% more.
  - Gentle: heals slowly.
  - Lazy: +12% health, 6% slower.
  - Smart: +10% XP, faster moves.
  - Cheerful: warp meter 15% faster.
  - Grumpy: +5% critical chance, hungrier.
- **Training.** Six drills (STR, AGI, VIT, INT, DEX, LUK), up to 2, 4, 7 and 10 points by stage. It needs energy, food and a decent mood, and slacks off now and then when it's unhappy. The points come with it into a run.
- **Care steers its digivolution**, and none of this is ever shown to the player:
  - Care mistakes pull toward the neglect forms.
  - Its personality leans it toward certain elements.
  - A stage raised with no mistakes and a high mood can open a **Hatchery-only path**: a form that no normal branch from it reaches. It's the same one each time for the same Digimon and personality.
- **Tied to the biomes:**
  - **Treats.** A run brings home one per 4 minutes spent in a biome (up to 3 per biome), plus one from your side's biome if it holds 30% of the land. The eight treats are Meadow Apple, Forest Mushroom, Bog Lily, Cactus Fruit, Snow Berry, Ember Pepper, Chip Cookie and Glitch Candy. Each fills the belly, cheers it up, and pulls its next digivolution toward that biome's element.
  - **Land.** The more land your side holds at the end of a run, the more data the run pays: up to +50%.
- **Visitors.** After a run there's a 45% chance a wild Digimon from a biome you were in stops by, if nobody's already waiting. It stays for 3 runs and brings one of:
  - a gift (treats and data);
  - a trade (your data for its data and a treat);
  - an egg (for DigiCoins, your next egg is Rare or better);
  - a challenge for the one on your stand (win: +1 stat and DigiCoins).

  The main-screen Hatchery tile says VISITOR, HUNGRY, MESSY, TIRED or SAD when someone needs you.
- **Hall of Fame.** A Champion can retire instead of going into a run. Its line gains a trait, it goes into the family tree, and each one in the Hall makes every run pay +2% data, up to +20%. The Hall of Fame button shows them all.
- The run-over screen lists the treats you brought home and says when a visitor is waiting.

**Report a bug.** Players can send you a bug report from the pause screen, the game-over screen, the What's new window, the phone's ☰ menu, or with F8.
- The player writes what happened. The game adds what it was doing: the build, the screen, the mode, the partner, run time, online or solo, curses, the device, the graphics chip, the frame rate, the last errors and the last events of the run.
- Reports go to the server and are kept beside the accounts. To read them, set a Railway variable **BUG_KEY** and open `/bugs?key=YOUR_BUG_KEY` (see HOSTING.md). On your own computer, `localhost:8790/bugs` works without a key. **Done** removes a report.
- If the server can't be reached, the player can copy the report instead.

**What's new tab.** A **What's new** button at the top of the main screen. It has a dot while there's an update you haven't read, and it never pops up by itself. It lists each update in plain player language, newest first, with a Report a bug button at the bottom. To add an entry for a future update, put it at the top of `js/news.js`.

**Easier on a phone.** All of this only happens on a phone (a touch screen the size of a phone). Computers and tablets are unchanged.
- **Simple HUD**, on by default: the fight screen keeps only what you need. The season, weather, side, Bits, PvP chip and move names are tucked away, and the minimap is smaller.
- **Battery saver**, on by default: 30 frames a second and lighter effects, so the phone stays cool and the battery lasts.
- Both switch on and off in the run menu (the ☰ button).
- **Bigger thumb buttons**: Warp, Feed, Farm, Act, Menu and Pause are all larger. The run menu also gains **Digivice**, **Emotes** and **War map**, so they don't need buttons of their own on the HUD.
- **Landscape**: holding the phone upright shows a "turn your phone sideways" card. The first tap goes full screen and locks the screen sideways, where the phone allows it (Android; iPhones don't allow it in the browser).
- **Touch tutorial**: four quick cards the first time you play on a phone (move, your partner fights, Warp, the menu). The world waits while they're up.
- **Get the app**: a new button on the main screen adds Digi Night to the home screen, so it opens full screen like an app. Android shows its install prompt; on iPhone it shows the Share → Add to Home Screen steps. The Download app and Graphics buttons are hidden on phones.
- The Digivice window has a compact layout on short screens.

**A real Digivice.** Your Digivice is now something you carry and build up. Open it from **DIGIVICE** on the main screen, from the Items window, or in a run from the Status screen (**T**), where it sits at the top.
- **Four models:** the Digivice from Adventure (3 sockets), the D-3 from 02 (4 sockets, +4% partner health, at Tamer Rank 5), the D-Power from Tamers (5 sockets with a card slot, +4% damage, at Rank 12), and the D-Ark (6 sockets with two card slots, +4% damage and job XP, at Rank 25).
- **Sockets:** Crest (your Crest Pieces go here now), Screen, Antenna, Battery and Card Slot. The Lab's Digivice Port still adds a crest socket.
- **18 parts**, common to prismatic. Some examples: Mono and Color Screens (job XP), Scope Screen (critical chance), Long Antenna and Signal Booster (pickup range, warp meter, longer warp bursts), Lithium and Overcharge Cells (health, speed, slow healing), and Power, Speed, Guard and Hyper Chips (damage, faster moves, less damage taken).
- **Getting parts:** they drop from bosses, biome lords, big Digimon, spire chests and beaten rivals. A part you already have turns into DigiCoins. Everyone starts with a Mono Screen and an AA Battery already in.
- **Swapping:** click a socket on the drawn Digivice, then pick a part. You can swap any time, even mid-run, and it takes effect at once. When you play alone, the world waits while the Digivice is open. Online it doesn't, and your friends' Digivices count in co-op too.
- The device is drawn in the Digivice colour you wear from the Cabinet.

**Daily gift and daily quests.** A **Daily** button at the top of the main screen (with a red dot when something is waiting). Every day you play there's a DigiCoin gift that grows each day in a row (10, 15, 20, 25, 30, 40, then 80 on day 7) and goes back to day 1 if you miss a day. There are also three small quests a day, like "Beat 3 captains at the border war", "Open 3 chests" or "Beat 15 Digimon from the snow", each paying 20 to 35 DigiCoins. Everyone gets the same three on the same day, and you can swap one a day. They reset at midnight. The window opens by itself the first time you visit on a new day.

**The Digidex.** A **DIGIDEX** button on the main screen opens a collection book with one page per stage (Baby, Rookie, Champion, Ultimate, Mega) and all 264 Digimon. Each Digimon has four marks: seen, beaten, caught and raised. Ones you haven't seen are dark silhouettes marked "???". Each page pays DigiCoins at 25%, 50%, 75% and 100% of its marks. Seeing half of the Digimon earns the title *Field Researcher*, and seeing all of them earns *Digidex Master*. Like the Digivolution Log, it never says how to raise anything.

**Tamer outfits and crest Digivices, earned with badges.** There are 9 outfits for your projection, each with a new colour and something worn on top: Leader's Goggles, Tamer Cap, Courage Scarf, Dark Horns, Signal Antenna, Lord's Crown, Angel Halo, Golden Projection and Glitch Projection. There are also 10 Digivice colours named after the crests (Courage, Friendship, Love, Knowledge, Sincerity, Reliability, Hope, Light, Kindness, Miracles). None of them can be bought: each comes with a badge, and the Cabinet shows which one. Your Digivice colour also changes the shell of the level-up cards. Friends see your outfit online. No egg skins.

**Curses (run modifiers).** A **CURSES** button on the setup screen lets you pick any of: Swift Foes, Thick Hides, Sharp Fangs, Glass Partner, Bottomless Belly, No Farm and Closed Shop. Each one makes the run harder and adds 15 to 25% to the rank XP and DigiCoins the run pays. Online, the host's curses count for everyone, and everyone gets the bonus. They're never used in Versus or a Duel, and they can only make a run harder.

**Emotes and pings for co-op.** Tap **C** to point at a spot ("Look here!"). Hold **C** for a wheel of 8 emotes: Help!, Look here!, Let's go!, Danger!, Wait!, Regroup!, Thanks! and Nice!. On a controller, hold **View**. Everyone sees a bubble over your tamer, and Look here, Danger, Help and Regroup also put a marker on the ground and the minimap. There's also an **Emote** button on the HUD in online games.

**A cheat sheet on the pause screen.** One page with your partner's and tamer's health, the six stats, points waiting to be spent, your moves with icons and levels, the mode, your side, the rival score, your curses, the mode's goal, today's quests and the Digidex count. It gives no digivolution hints.

**Controller-friendly menus everywhere.** With a controller, the D-pad or stick moves a yellow ring to the nearest button in that direction, so grids work as grids. A presses, B closes the window or goes back, and LB/RB turn the Digidex pages. This works on the main screen, the setup screen and every window (Daily, Digidex, Curses, Cabinet and so on).

**Level-up cards are little Digivices ("K · Colour Screen").** Each card is a light grey handheld trimmed in the move's element colour (purple for an Option), with three buttons under a backlit colour screen. On the screen: the emblem glowing in that colour, the name in the game's own pixel lettering, a NEW or LV tag, two or three plain rows (DMG and COOL, plus SHOTS when they change: old > new), and the move's level as a row of pips with the next one blinking. Options show their bonus now and next ("+12% > +16%"). The "JOB LEVEL 12!" banner is in pixel lettering too. On phones the cards stack. Press 1, 2 or 3 or click; Skip still opens the tree. The pixel lettering has a % sign now.

**Graphics card help, up front.** The first time someone opens Digi Night, a window shows which graphics chip the game is using (✔ your graphics card / ⚠ the weak built-in chip / ✖ no chip at all) and walks them through switching:
- the browser's graphics acceleration switch, with a copyable settings address;
- on Windows, a button that opens Windows' graphics settings, to set the browser to *High performance*.
The steps come in the order that fits the problem. While the game is on a weak or software chip, the window comes back each visit until it's fixed or "Don't show again". A **Graphics** button at the top of the main screen opens it any time, and so does Pause > Graphics help.

**Digi Night as a Windows app.** A new `desktop-app` folder and `build-desktop.bat` build `Digi-Night-Setup.exe`. The app opens your online game in its own window, so it's always the latest version, with the same accounts and online play. It uses the graphics card by itself: on first start it sets its own Windows graphics preference to High performance and tells the engine to use the strong card. It has full screen (F11) and a Retry page when offline. Once the installer is offered (see `desktop-app/README.md`: a GitHub release plus the `DOWNLOAD_URL` variable in Railway), a **⬇ Download app** button appears at the top of the main screen, and in the graphics window as the easiest fix. Inside the app, the button is hidden.

**Tidy-up.** I removed 19 pieces of code that nothing in the game used anymore, left behind by earlier reworks: the old field-food pickers, an old way of syncing the host, a couple of unused drawing helpers and an old spawn queue, among others. Nothing you play changes; all tests and a played run pass the same.

**Summoning spires look like the Control Spires from Adventure 02.** The spires you break to call up a fight are now tall black obelisks, square and slightly tapered to a point, on a low plinth. A broken one is snapped off halfway with its top lying beside it. They still appear in every biome and work as before. The decorative black spires added in the last build are gone, so the only black towers are the ones you can use.

**The biomes have the Digital World's odd things in them.** The Digital World of the first two anime is nature with pieces of the human world dropped into it, plus its own strange marks. The biomes now have them too, all newly drawn in the game's pixel style. Two in three ruin patches are now the biome's own junk instead of stone pillars (the rest are still old stonework), and the odd ones turn up on their own as well:
- **Plains:** a field of telephone booths with the phones off the hook, bus stops, half-buried gears, and power lines of telegraph poles with wires sagging between them.
- **Forest:** street lamps among the trees, a vine-covered vending machine, an overgrown streetcar.
- **Desert:** power lines over the sand, a streetcar buried in a dune, rusting gears and big Black Gears.
- **Snow:** a snowed-in street corner with a frosted phone booth, lamps with snow caps and a frozen vending machine.
- **Swamp:** street lamps still lit over the bog, a phone booth sinking into the mud, broken TVs.
- **Volcano:** Black Gears sunk in the rock, warning signs, and now and then a black Control Spire.
- **Circuit:** red and blue vending machines, power lines, and glowing blue TV screens like the gates between worlds.
- **Glitch:** Control Spires, Black Gears and TVs full of static.
The phone booths, vending machines, streetcars, big gears and Control Spires block your way like the stone pillars do.

**Every Digimon fights every other biome's.** Wild Digimon no longer walk past each other to get at you. Two Digimon from different biomes that come near each other fight: bosses, lords and Megas included. Infected (virus) Digimon fight everything, and everything fights them, even their own kind. A nemesis goes for anything not from its biome, and everything goes for it. A Digimon that gets bitten turns on whoever bit it. The winner heals some and gets a little tougher with each kill (up to 4). A kill between wild Digimon drops nothing for you.
To keep it as hard as before, you still come first once you're close: a Digimon with you or your partner nearby goes for you, so a crowd on you stays a crowd on you. Out on the field, they brawl among themselves. A fight with another Digimon doesn't send its herd after you. None of this happens in Night Siege or Versus.
**Constant war at the borders.** Squads meet at a front you can see twice as often (every 10–18 seconds instead of 28–46), they're bigger (4–6 a side), and up to 32 soldiers can be fighting at once. Soldiers also fight the other side's wild Digimon, and a soldier that's turned on you still fights the other side when they're nearer than you. A squad that can't reach the other one (lava or a lake between them) gives up and goes home instead of piling up on the bank.
**The flags along the borders are gone.** There are no more standards planted along every front or where a battle forms up. A front now shows as churned ground and the fighting on it. Captains still carry a banner on their back.
**A smarter rival.** It sizes up a boss, Mega or lord before taking it on. If it can win, it goes for it gladly. If it can't, it keeps clear and backs away if one comes close ("Too strong! Fall back!"). Bosses from another biome go for it when it passes, like for anything else. Badly hurt, it breaks off and gets clear, and it gets its breath back when nothing's near. When a wild Digimon bites it, it fights back if it can win, or gets away if it can't. If a wild Digimon beats it, you're told, it drops nothing and it's back sooner than when you beat it.

**All new music, in the spirit of Digimon World on the PlayStation.** The old chiptune pieces are gone. Every piece is newly written and played on instruments built to sound like that game's: marimba, flute, ocarina, music box, kalimba, electric piano, plucked and bowed strings, slap bass, synth brass, choir, church organ, harpsichord, a lute and distorted guitar, all in a big hall reverb.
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
  - **Menus, lobby and Jijimon's shop:** a cheerful, bouncy town tune.
  - **Farm:** an ocarina tune.
  - **End of a run:** a quiet piece.
- **Fights:**
  - **Bosses:** a fast rock battle theme.
  - **Eclipse:** gothic organ and choir.
  - **Night Siege:** a march to hold the walls by.
  - **Versus and duels:** the battle theme.
The war drums near a front and the softer music deep in your own land still work on top of all of it.

**XP drops are shards of data now.** The green jewels are gone. Experience drops as small, lopsided, white-blue crystal splinters, about two-thirds the size of the old gem. There are six different shapes, so a pile never looks stamped out. Each has a pale lit face, a blue side, a deep blue underside, a white edge where the light catches, and a glitchy cut or two across it. On the field they sway a little, glow white-blue, glint now and then, and tiny square bits of data drift up off them and fade.

**Digivolving plays a full animation.** When your partner digivolves, the game stops for a short anime-style scene (about 5 seconds). The world fades into a dark field of falling code. Your partner stands in a spotlight as "AGUMON digivolve to…" comes up and rings of code rise around it. It turns to light, its outline flickers between its old body and its new one faster and faster, and then there's a white flash. The new Digimon appears in full colour with light rays behind it, its name slams in ("WARGREYMON!") with its stage underneath, and sparks of data fly out. Warp, armor, DNA and dark digivolutions name themselves on screen. Click, tap, Space or Enter skips to the reveal, and a second press goes straight back to the game. With reduced effects on there's no flicker and no flash: the two outlines cross-fade instead. Hatching keeps its quick card.
While it plays you can't attack or be attacked: your moves don't fire, nothing can hurt your partner or you, and you stay put. Playing alone, the whole game waits. Online, the others play on around you while you're safe. When it ends you get a moment's grace before the fight is back on.

**Level-up cards are Digimon cards now.** When a job level comes up, the three choices open big in the middle of the screen under a "JOB LEVEL 12!" banner, each one dealt like a Digimon card: a frame in the move's element colour (orange for fire, blue for water and so on), a silver Card Slash stripe down the left, your partner's stage as a gold badge (I for a Baby up to VI for a Mega), its attribute chip (Vaccine, Data or Virus), the move's emblem in a holo art window with a little data code, and a shiny NEW! or UPGRADE sticker. Underneath are the move's real numbers as attack rows: ○ Damage, △ Cooldown and ✕ Shots or Area (or what it does), and on an upgrade the old number ▶ the new one in green. Passives are purple Option cards ("always on") with their effect in a text box. Press 1, 2 or 3, or click a card; Skip still takes you to the tree.

**The biome war, part 4: things to do at the front.** Once you've picked a side (Survival):
- **Raids on your land.** Every 4 to 5 minutes or so, a neighbouring enemy drops a squad (led by a captain) deep in your side's land near you. You get an alarm, a red target ring on the ground, crossed swords on the map and a countdown in your orders box. Drive them out within a minute and you're paid; if 2 or more are still standing on the spot when time runs out, that patch of land (up to 3 squares) goes over to them.
- **Outposts to capture.** Little camps (a ring of stakes, a tent and a flag) on the borders near you, held by whoever owns the ground, with 3 guards. Beat the guards, then stand in the camp for 6 seconds: the camp and the ground round it flip to your side, and 2 of your side's Digimon move in to guard it. An outpost makes its side push 25% harder on the borders near it, so taking one really moves the war.
- **Supply caravans.** Every couple of minutes a slow, tough cart (crates on its back, in its side's colour) and 2 escorts cross the land near you, half the time your side's, half the time an enemy's. See your own through and your side pushes 30% harder for 2 minutes (and you're paid); stop an enemy's and you're paid. The orders box shows which way it is and how much health the cart has left.
All three are on the war map (with a key) and only ever announced to your side. None of it in Night Siege.
- **Your rival picks a side.** Once you've picked yours, your rival joins the enemy that presses your side hardest. Its name tag says who it fights for ("for Ember Crags"), you're told when it joins, it shows on the war map, and it roams the borders between its side and yours. Wherever it's out on the field near a border, its side pushes 35% harder there, so beating it back really helps; beating it also pays war merit. Switch to its side and it picks another enemy.
- **Your side shapes your partner.** Once you've earned your place on a side (50 war merit), a digivolution your partner already qualifies for that leads to a Digimon at home in your side's biome wins over the others of the same rank. Fight for the snow side and an icy route is likelier, for the volcano a fiery one. Never shown in the game, like the rest of the digivolution rules.
- **War in the music.** Near a front, marching drums come in over whatever's playing, louder the closer you are, full during a raid on your land. Deep in your own side's land, away from any front, the music goes softer and mellower. New sounds: an alarm when raiders land, a war horn when you take an outpost or your supplies get through, a drum roll as an outpost falls.
- **War chronicle.** The run-over screen tells the story of your war: who you fought for, the rank you reached, how much land your side won and lost, who gained the most, then a timeline: raids, outposts, caravans, promotions, lords falling (and whether it was you), who came to rule, the Last Stand, your rival's side.

**Move and passive emblems look drawn, not rendered.** They were glossy enamel badges with smooth shading and soft glows. Now they're painted like animation cels: flat colours in two or three hard-edged tones, a thick ink line round each shape, a few white glints, ink hatching on the shaded side of the badge, a crisp inked rim and a little paper grain. Same designs, so every move still looks like itself. The passives (and the stat upgrades on level-up cards) were old pixel sprites in a different style; they're now matching badges: a sword (Power), a stopwatch (Quick), a heart (Vital), chevrons (Fleet Foot), a horseshoe magnet (Data Magnet) and a green cross (Recovery).

**Farm training does what each station says, a little at a time.** Each station now does one thing directly, in small steps that add up over a long run (training starts from nothing each run):
- **Punching bag:** physical moves hit harder, +0.2% a point, up to +15%.
- **Chalkboard:** special moves hit harder, +0.2% a point, up to +15%.
- **Running track:** your partner runs faster, +0.2% a point, up to +15% (it was +0.5% up to +60%, far too much).
- **Playing:** a little more max health (up to +10%), a little luck (up to +3% crit chance), and happiness drops slower (up to 25% slower).
It still hands out status points on top, as before: every 10 Offense gives +1 STR and +1 DEX, Intelligence +1 INT and +1 LUK, Agility +1 AGI, Bond +1 VIT. Each station's card says what it does and what your training is worth right now. It still steers which digivolutions open, as before.

**Fixed: the League's X stopped working after switching tabs.** The big LEAGUE title ended up over the X and took the click, and the window re-centred itself as each tab's board changed height, so the X jumped about. The X is now always on top, stays in the same spot on every tab and while you scroll, and closes the window every time.

**Night Siege leaves the biomes out.** The biome war was already switched off in Night Siege, but bits of it still showed. Now there's nothing about the biomes on screen there: no "Entering Freezeland" lines, no side meter, standing with the biomes, war orders or war news, no "Your side" or "War map" in the pause menu, and M doesn't open the war map. (Versus and Duel too.) Everything is still there in the other modes.

**Night Siege fences: clearer and easier to keep up.**
- **They cost Bits** (the counter on your screen). The prompt used to say "coins" or "DigiCoins", which looked like a different money; it was always your Bits. Rebuilding a smashed egg says Bits now too.
- **Your wood is always on screen** in Night Siege, right under your Bits. It used to show only while standing on a fence spot.
- **Twice as much wood:** a beaten Digimon drops it 30% of the time (was 15%), a raider 50% (was 35%), a boss still 6.
- **The prompt says what's missing:** "need 1 more wood (beaten Digimon drop it)" or "need 4 more Bits". At night, standing at a spot says "Fences go up by day" instead of nothing.

**CPU teammates fight smarter.** A CPU partner (added on the setup screen) used to fire its move non-stop, at nothing when nothing was around, chase the nearest enemy anywhere on the map until it ran into water, and shoot at things far out of reach. Now it:
- only attacks when something is within reach of its move, and holds its fire otherwise,
- only notices enemies near it or near you,
- gives up on one it can't get to (water or cliffs in the way) for a few seconds and picks another or comes back,
- and stays close to you when there's nothing to fight.

**Fixed: wide Digimon were cut off in the hatch and evolution pictures.** Pururumon (wide and flat) was zoomed in so far its sides were off the frame. Wide ones now fit side to side; everyone else looks the same as before.

**Fewer heals, and you have to go and get them.** Left alone for five minutes, a partner used to end up ringed by about 30 heals: the world dropped one every 9 seconds a few steps from you, and they never went away. Now:
- The world's own heal comes every **30 seconds** (was 9), lands **7 to 15 tiles away** in a random direction (was 2 to 5), and doesn't come at all while 2 are already lying near you.
- A heal nobody picks up **fades after a minute**.
- Beaten Digimon drop a heal **15%** of the time (was 30%), elites 40% (was 60%). Bosses still always drop one.
In a test of five minutes standing still: 7 heals appeared instead of 33, never more than 2 at once, none closer than 7 tiles.

**The war map got a makeover.** It's about 30% bigger and shows the real land: rivers, lakes, lava, ice, cliffs (shaded, with a lit ridge and a dark south face) and paths, each tinted in the colour of whoever holds it. Each biome's name is written across its biggest block of land ("YOUR SIDE" under yours), there's a gold frame, a compass, a START flag, a pin for you, bigger lords' crowns, and a key along the bottom. Same layout, same side panel. It's drawn once when you open it and only redrawn where borders move.

**You can't start boxed in any more.** Cliffs and lakes are random, and on about 1 world in 14 they closed a ring round the start, water one side and cliffs the other, with no way out. Now, when a world is made, the start checks for a way out to open country; if there isn't one it lays a land bridge (a dirt path, 3 tiles wide) across the narrowest gap, like a river ford. You still can't walk on water anywhere. Everyone in an online run gets the same bridge. Respawns (as a fresh egg, or back on your own side's land) never put you in a pocket with no way out either. Tested on 300 worlds: the old game trapped you on 21 of them, now none.

**Picking your egg: a drop-down of every egg you've unlocked.** On the run setup screen the egg card now shows just the egg you've picked (no more arrows or the faded eggs either side). Click the egg, its name or **Choose egg** and a big panel drops down with every egg you've unlocked side by side, five to a row (four or three on a phone), Random first. Scroll up and down, click one and it's yours. Click outside it or press Escape to close it. The button at the bottom still opens the full page with the locked eggs too.

**Fixed: the Open World description still said a downed friend has 15 seconds.** It's 45 (then 20 s longer each time), on the setup screen and in How to Play.

**A performance pass over the whole game.** Every mode was played by test bots (Story, Open World, Survival, Night Siege, Versus, and online co-op with a host and a guest), and the busiest scenes were measured before and after. No errors turned up. What got faster:
- **Fewer draws per frame.** Every word on screen (names, numbers, signs) was its own picture on the graphics card, and each one, plus every health bar and box between them, was a separate draw. Words now share one sheet, and plain shapes draw from it too, so a crowd's labels and bars go up together: about 355 draws a frame in a busy fight down to about 260. This matters most on a laptop graphics chip like Intel UHD.
- **No more waiting on the graphics card.** The game drew each batch over the same spot in the card's memory, so the driver had to wait for the last one to finish, hundreds of times a frame. Batches are now laid end to end. It also stopped asking the card "are you out of memory?" about 12 times a second in busy scenes (that makes it stop and wait); 2 or 3 times a second is plenty.
- **No frosted glass.** The blur behind the HUD boxes and windows was one of the costliest things on screen (in the evolution scene, 16 of 18 frames ran slow with it, 2 of 5 without). The boxes are now a little more solid instead.
- **Walking into the farm doesn't freeze.** The farm's yard was painted the moment you walked in (about a second's freeze). It's now painted a little at a time while you play, once the run has settled and only when a frame has time to spare.
- **Lighter everywhere:** colours, text sizes and the terrain under everyone's feet are worked out once and remembered instead of every frame, and the minimap's land is redrawn only after you've moved a way.
In the test browser (which draws without a graphics card, so it's slower than yours) a busy fight went from about 23 ms a frame to 13 ms, and the slowest frames from about 43 ms to 22 ms.

**Your side is at peace with you the moment you pick it.** Pick a side (or win one over) and its Digimon leave you and your partner alone straight away, and nothing you do can hit them: shots and blasts pass through, your partner ignores them, and clicking one does nothing. Before, they only calmed down once you'd built up trust, and you could still hit them by clicking.

**The biome war, part 3: it matters.**
- **The ruling biome bends the world.** Whoever holds the most of the land that decides the war (35% and well ahead) rules it; over half, it rules outright, and its effects are twice as strong. Everyone is told when a biome takes or loses the rule:
  - **Freezeland:** long, cold winter nights, and its soldiers grow stronger in winter
  - **Ember Crags:** fierce summers, more lightning storms and grass fires
  - **Server Desert:** drought, almost no rain
  - **Sludge Marsh:** the rains set in
  - **Native Forest:** spring rains
  - **File Plains:** calm, clear skies
  - **Circuit City:** lightning storms
  - **Dark Area:** long nights all year, and eclipses
  The war map's header shows who rules and what it's doing.
- **The Last Stand.** When one biome holds 70% of the land, the biggest one left makes a last stand: its **Warlord** (a raid boss, twice a lord, tougher with more players) and its army come out at its border nearest the start. Everyone gets the alert, a red Last Stand box with a 5-minute countdown, the Warlord's health and an arrow to it. Beat it and that biome caves in. Run out of time and it surges back for 4 minutes. Everyone who fought it shares the Bits, whatever their side. Merit goes to the winning side (or the defenders, if it held). Once per run for each leader.
- **Turf decides where rivals come back.** With players on different sides, if a rival player's side holds the start, your partner starts over on your own side's nearest land instead. The farm gate at the start is barred to you ("Rivals' gate") while their side holds it, as long as you have a farm gate of your own.

**The biome war, part 2: you're part of it.**
- **War ranks.** Fighting for your side earns war merit: beating its enemies near its land, captains, lords, orders done, ground your side takes near you. Ranks and what they give you:
  - **Soldier (50):** +15% Bits for kills on your side's land, and Jijimon sells you your side's **War Standard**
  - **Sergeant (150):** one more ally rallies to you, and orders pay 25% more
  - **Captain (350):** +10% damage against your side's enemies
  - **General (700):** your kills at the front count double in the war
  - **Warlord (1200):** +15% XP for kills on your side's land, and one more ally
  Switch sides and you start again as a Recruit.
- **Orders from your side**, one at a time, shown under the side meter with a countdown and an arrow pointing the way: **Break the front** (beat 6 of the enemy there), **Hold the line** (stand on a border your side is losing while the enemy sends a squad at you; while you're there the push against it nearly stops), **Take out their captain** (a battle breaks out near you), **Topple the lord**. Each pays Bits, merit and trust. Miss the time and nothing's lost but the pay.
- **Captains.** Every border battle is led by a captain on each side: tougher, bigger, its side's standard on its back and its title over its head. Beating one breaks its side at that front.
- **Your land pays.** Kills on your side's land drop extra Bits.
- **War Standard** (Jijimon, Soldier and up): raise it from the bag and two of your side's Digimon fight beside you for 90 seconds.

**The biome war, part 1: you can see it.**
- **War map (M, or click "Your side" under the minimap, or Pause > War map).** Who holds the land round you, the ring of land that decides the war, every live front with arrows showing who's pushing where and how close each border is to falling, the lords' lairs (crossed out once beaten), and you and your friends. Beside it: every biome's share of the land, and your side's own fronts ("Pushing into Freezeland 72%", "Under attack by Dark Area 40%"). The game keeps running while it's open.
- **War news is only about your side.** "Ember Crags is breaking into Freezeland!", "Dark Area is breaking into Ember Crags! Defend your border", battles your side is in, your lord or an enemy lord falling, each with a marker on the minimap. Fights between two other biomes stay quiet, and with no side (or "just survive") there's no war news at all.
- **Fronts on the ground.** Contested borders are churned up, the two sides' banners face off across the line, and when a border battle breaks out each squad plants its standard where it forms up.

**Nemeses and infected Digimon go round water instead of piling up on the shore.** Hunters that pick their own target (nemeses, infected Digimon, faction soldiers in a war, Night Siege attackers) walked straight at it, so they got stuck pushing into water and bunched up on the bank. They now find a way round like every other Digimon; when there's no known way they follow the shoreline; and one that's been stuck against water for a couple of seconds backs off and tries again instead of clumping. In testing, hunters reaching the far side of a wide river went from 0 of 36 to 30 of 36, and none were left bunched on the near shore. Fighting up close is unaffected.

**No more false "saved from another device".** With a well-played account (a save over about 64 KB), switching away from the game tab made the next save look out of date, so the game stopped saving and showed "This account was saved from another device", even with nobody else on the account. Switching tabs now does a normal, checked save; a save the browser refuses no longer throws the count off; and if the server's newer save turns out to be this tab's own, it just carries on. The warning still shows when the account really is saved from a second device.

**Reviving says which key, and pauses the clock.** Next to a downed friend the prompt now reads "Hold E to revive Deke" (your controller's button on a gamepad, the revive button on a phone), and the ring over them says the same. While someone is holding it, the downed player's timer stops, their ring turns gold, and their own bar says "A friend is reviving you: timer paused". Let go early and it carries on from where it stopped.

**Longer days and nights that follow the seasons.** A day now lasts a whole season (about 8 minutes, was 4), so each season is one dawn, one day, one dusk and one night. How much of it is night depends on the season:
- **Summer:** about 4 3/4 min of day, 2 min of night.
- **Spring:** about 3 1/2 min of day, 3 1/4 min of night.
- **Fall:** about 3 1/4 min of day, 3 1/2 min of night.
- **Winter:** about 2 min of day, nearly 5 min of night.
Dusk and dawn are about 40 seconds each. Each season starts at dawn. Night-only digivolutions go by the same clock as the sky. Night Siege keeps its own short, even days so its waves play the same.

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
- **No more Online tile.** Pick any mode, then on the setup screen choose **Just play** or **Invite friends**. Invite friends opens the lobby with that mode already picked. Got an invite yourself? **Join a friend** is up top, next to your DigiCoins.
- **Story (solo or co-op):** Jijimon gives you one goal at a time: hatch, beat wild Digimon, feed your partner, reach job level 5, learn a move, digivolve, pick a side, visit the farm, reach Rookie, beat a boss, reach Champion.
  - The goal and how far you've got show at the top of the screen. Each goal pays a bit of XP.
  - The game opens up as you go. The rival shows up at the Rookie goal, virus outbreaks at the boss goal, and world events after the last goal. Tokomon waits to ask about sides until that's the goal.
  - **With friends, the party shares the goals.** "Beat wild Digimon" counts everyone's kills (5 each). Goals like "Feed your partner" need every player to do them, and the top bar shows "waiting on your team" once you're done.
  - A fallen partner hatches again, like Open World. After the last goal, the run carries on with everything on.
- **Survival:** the whole open world, same as before. Its four rule sets (Open World/Respawn, One Life, Ranked, Weekly Map) are picked on the setup screen. Only Survival runs go on the League boards.
- **Night Siege (solo or co-op, one life):**
  - **By day:** level up and stock up.
  - **At dusk:** you get a warning. Then waves come at every player from off screen until dawn.
  - **Each night is harder:** more attackers and stronger stages. Every 3rd night brings a boss.
  - **At dawn:** the attackers left run off, and everyone still standing gets XP and bits.
  - **Score:** the top bar shows the time to night or dawn and how many attackers are left. The game over screen counts the nights you held out.
- **Versus (online only, two or more players):**
  - **The race:** 10 minutes, with each player starting on their own side of the map. The top bar shows the clock and both levels.
  - **The middle of the map:** an XP cache drops every minute, and a mini boss shows up at 2:30, 5:00 and 7:30. They're marked on the minimap.
  - **Falling in the race:** your partner comes back on your side of the map, same form and level.
  - **The showdown:** everyone is pulled into an arena and the wild Digimon are cleared. Then it's best of three rounds with a 3-2-1 countdown, and tamers can't be hurt.
  - **Round rules:** a knocked-out partner is out of that round, not sent to the farm. A round that runs past 75 seconds goes to whoever has more health left.
  - **The win:** a "You win!" or "You lose" card, then the game over screen.
  - **Hosting:** clicking Versus on the menu hosts a room. The lobby won't start Versus until someone has joined.
- **What it has eaten (Hatchery).** Under the Digimon on the stand: a bar split by data type, with each type's name, amount and share, for what it has eaten **since it last grew** (what steers its next digivolution, or which egg it hatches into) and for **all it has eaten** (what goes with it into a run). Names and numbers as well as colours.
- **Three Hatchery slots, and death matters.**
  - **Three slots:** raise up to three Digimon at once. Each slot has its own egg and its **own bloodline**. Your data is still one pool and you choose where it goes: pour it all into one, or share it out. Tap a slot to put it **on the stand**: that's the one you feed, take into a run from the setup screen, and bring to a Duel. Each slot card shows what's in it, its line and generation, and how many traits it has. A save from before keeps its Digimon and line in slot 1.
  - **When your Hatchery Digimon falls in its run** (the run ends because your partner fell, or in Open World the first time it falls and starts over as an egg):
    - **It had reached Mega:** a **valorous death**. The line goes on and earns its 2 traits as usual.
    - **As an Ultimate:** the line goes on but loses 1 trait level (the biggest first), and earns nothing.
    - **As a Champion (or Armor):** the line loses 3 trait levels, and earns nothing.
    - **As a Rookie or younger:** the whole bloodline is **erased**, traits and all, and that slot starts a new line. The Hatchery remembers which line ended and why.
  - **A run it survives** earns traits as before (Mega 2, a great run 1). **In Night Siege, losing the nest counts as a fall** (judged by its stage the same way), since guarding the eggs is the job. Your tamer going down isn't your Digimon dying.
  - The run-over screen says what happened to the line, and the family tree marks valorous deaths (gold) and falls (red) with what was lost.
  - **Expeditions go as a team:** everything hatched in your slots goes out together (not the one in your run): the best one's finds, +15% for each other one, with the data shared out over their elements.

- **Expeditions (Hatchery).** The Digimon on your Hatchery stand (once it has hatched) goes exploring whenever you play a run without it, and comes back when the run ends, so even a run that goes badly brings something home.
  - **What it finds**, for each minute you were out (up to 30): data of its own element (4 a minute for a Rookie) and DigiCoins (3 a minute). A Baby finds half as much, an In-Training three quarters, a Champion 1.4x, and an older bloodline up to half again more (+5% a generation).
  - **Sometimes more:** an item for your stash (about 3% a minute, up to 50% a run) and, rarely, a **map to a rare egg** (about 1.2% a minute, up to 30%): your next new egg is Rare or better.
  - The run-over screen says what it brought back, and the Hatchery shows its last trip under the stand.
  - Nothing for a run shorter than a minute, a Duel, or a run you took it into (then it was with you).

- **A League board for every mode.** The League window (LEAGUE on the main menu; it needs you logged in on the online server, like before) has four new tabs next to the Survival ones:
  - **Story:** fastest to finish the story.
  - **Night Siege:** most nights held in one run.
  - **Versus:** Versus matches won, all time.
  - **Duel:** no ranking. Duels are just for fun, so this tab only shows **your own record**: wins, losses and the share won. Every finished duel, won or lost, goes on it. Duels still never level, digivolve, earn traits or pay anything.
  - **Every entry shows what it was done with:** the partner's form, and "Hatchery Gen N" if it came from your Hatchery (a Hatchery run, or the Digimon you duelled with).
  - Each tab says in a line what it counts. Survival's boards (Level, Fastest Mega, Survival, Lords, PvP) now only count Survival runs, so a long Night Siege run doesn't land on the Survival board.
  - What sends a run in: a Survival run of a minute or more (as before), a finished Story, a Night Siege run with a night held, a won Versus or Duel. The server turns away runs that couldn't be real (9 nights in 5 minutes, a Versus win before the race was over).

**Full test sweep: fixes**
- **Fixed: ultimate ground marks.** A Mega ultimate that leaves something on the ground (Terra Force's crater, Graceful Cannon's ice, Positron Laser's burnt ring, and the rest) crashed while drawing it, so the mark never showed. It shows now. Two drawing functions shared a name and one replaced the other.
- **E shows the key only on the thing it will do.** A spire chest, a Digimon to catch and a data cache can all be in reach at once. Before, each showed an E prompt, but E only ever does one of them. Now only that one shows the key. Press E again for the next one.
- Playing with friends: the gem pull on a friend's screen starts fresh every run.
- Lag check: with 150 enemies, 120 gems, chests, catch spots and ground attacks all going at once, the new features add no time per frame or per game tick. The few short hitches left happen when a new piece of map is drawn for the first time. That was already the case before these changes.

**Fixed: a partner reborn as an egg wouldn't attack**
- If you'd swapped your equipped moves, then fell and came back as an egg, the new partner hatched with nothing equipped. It wouldn't attack until you equipped its moves yourself.
- Now a rebirth clears the old list, and the new partner equips its own starting moves when it hatches.
- As a safety net, a partner that knows any move is never left with nothing equipped.

**Food is half as common**
- Wild Digimon drop food half as often. A regular one drops it 11% of the time (was 22%), an elite 30% (was 60%), and a boss 50% (it used to always drop some).
- Unchanged: Jijimon still sells up to 3 meat a visit, your farm garden still grows vegetables, and spire chests still hold their rare foods.

**Tell your partner to attack a spot on the ground**
- **Right-click the ground** and your Digimon runs up close and aims all its moves at that spot for 3 seconds. Then it goes back to fighting on its own.
- Every move that lands there leaves its element on the ground. **Fire sets grass alight**, **Ice freezes water** (a bridge for a while), **Water puts fires out**, Slime leaves goo, and Wind fans flames.
- An orange target ring marks the spot. The ring empties as the 3 seconds run out.
- **Touch:** hold your finger on the ground for half a second. **Controller:** aim with the right stick and press RT. If there's an enemy that way, RT still sends your partner after it, as before. If not, it attacks the ground there.
- Left-clicking an enemy or open ground cancels the order. It reaches up to about 380 px from you, and an egg can't do it.
- Works with friends online too.

**Spire chests wait at the spire for you to open**
- Beat everything a spire lets out and the chest now appears at the **foot of the spire**. Before, it dropped wherever the last one fell and you picked it up by walking over it.
- It stays put like a regular chest. Walk up and press **E** to open it. It won't fly to you or open by accident.
- The grade still depends on what came out of the spire: a swarm gives bronze, a pack with a Rookie gives silver, and the big one gives gold. What's inside is the same as before.
- You can tell the grades apart without colour. Each one has its name above it ("Gold chest"). Bronze is a wooden chest with a flat lid, silver is steel with a rounded lid and studs, and gold is bigger with a star on top.
- Playing with friends: anyone can open it, and whoever opens it gets what's inside. It's gone for everyone after that.

**The mouse wheel scrolls windows**
- With the skills window open, rolling the wheel over it scrolls the list. You don't have to drag the scroll bar any more.
- The same goes for any window in the game that has more to show, like the bag, stats and the shop.
- Over the game itself, the wheel still zooms, and at the farm it still flips through the item slots.

**Jijimon's shop: every item redrawn**
- Everything Jijimon sells now matches the Digi Meat: smooth rounded shapes, soft shading and a clean outline, nothing blocky.
- The redrawn items are Sprint Boots, Training Ticket, Gate Key, Lure (now a fishing float), Treasure Map, Care Reset (an eraser), Crest of Courage, and all six Digimentals. Each Digimental has its own colour, and its name is on the card.
- **Seed packets show their crop on the label:** a carrot, cucumber, tomato, corn cob, cabbage or potato, so you can tell them apart without going by colour. The same packets show in your bag and when seeds drop.
- The new pictures show in the Bag and at the farm too.
- Shop icons are drawn at an even size now, so no pixel comes out wider than the one next to it.

**Playing with friends: gems and heals come to everyone now**
- Before, a friend who joined your game had to stand right on a gem or heal to get it. The pull only worked for the host.
- Now a friend's gems and heals fly to them from the same distance as yours. They start flying on the friend's own screen straight away, without waiting for the host.
- A friend's pull reaches a little further, to make up for the delay over the internet. Pull boosts (from the Lab or items) count for friends too.
- Food doesn't fly to a friend whose bag is full.

**Catching reworked: catch the ones you defeat**
- You no longer throw at a living Digimon. Defeat enough of one kind in a run, and **the next one of that kind you defeat doesn't vanish**: it lies where it fell, on its side, inside a yellow ring that runs down over **20 seconds**.
- **Walk up and press E for one try.** Catch it and it joins you. Miss, or take too long, and it fades away. The count for that kind starts over either way.
- **Only you can catch the ones you defeat.** Online, friends see "Isaac's to catch" and can't take it.
- **Harder and rarer:** a **6%** chance (was 10%), and half as many defeats again first: 45 Rookies of one kind (was 30), 30 Babies, 38 In-Training, 53 Champions, 60 Ultimates, 68 Megas.
- Bosses, infected Digimon, nemeses, rival tamers' partners and raiders never stay down to be caught, and there's no catching in Versus.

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
  - **A friend who gets to you in time** holds E by your fallen partner and you're back up where you fell, **Digimon and all**.
  - **If the timer runs out**, you start over near the start as a **fresh egg** (keeping your tamer, base level and stat points, with bonus XP to catch up, as before).
  - **Everyone down at once:** the run is over.
- **What you see:** while you're down, the spectate bar says "Back as a fresh egg in 12 s, unless a friend revives you first". Your friends see a countdown ring over your fallen partner with "Hold E here to revive", and the ring turns red under 5 seconds.
- Story still brings your partner straight back as an egg, since that's where new players learn.
- **Fixed: reviving a friend never worked** in a game of two or more. Each tick, whoever wasn't holding E cancelled the revive, and the last one standing wasn't allowed to revive anyway. Both are fixed, here and in One Life.

**Eggs: the full dex grid from the main menu**
- The **Eggs** tile on the main menu now opens the egg grid, not the old one-at-a-time picker.
- Like a Digimon dex, **every egg has its own number and its own spot**: No. 001 Agumon Line, No. 002 Gabumon Line, and so on. Opened eggs show in full; ones you haven't opened are silhouettes in their own numbered spots, so there can be gaps between eggs you have. It's five across and scrolls down. Your Hatchery partner and the Random egg come after the numbered ones.
- **Hover an egg** (tap once on a phone) for its line, how it plays, its signature moves, and every digivolution path you've reached with it. Click (or tap again) to take it.

**The Farm Pass is gone from the Lab, with a full refund**
- The Farm Pass made farm visits longer, but the farm has no time limit any more, so it did nothing. It's been taken out of the Lab.
- If you bought any levels, you get back **every DigiCoin you spent on it** (up to 505 for all five) the next time the game loads. It's paid once, and the Lab's note at the bottom says how much came back.

**A simpler farm panel**
- The panel at the bottom of the farm is now just **your food and a Pet button**. Each food is a tile with its picture, how many you have, and its number key. Click one to pick it, then click it again (or press E) next to your partner to feed it. Pet is the big pink button.
- One short line under it says what to do ("Berry picked. Click it again, or press E, to feed it." / "Walk up to your partner to feed it.").
- Removed: the training and gate summary (each station's sign still says what it trains), the turned-down-food counter, and the Bag, Skills and Status buttons (still on I, K and T). Seeds are planted by walking to a garden bed. Care items (Vitamin, Medicine, Joy Toy...) are used from the item row at the bottom left, where the Vitamin now has a picture.

**Your partner never refuses food any more**
- A sulking partner (one that went hungry and is unhappy) used to turn down meals. Now it **always eats**, out in the world and at the farm. When it's sulking, "Sulking, but it ate it" pops up over it.
- The only time food is turned away is a completely full belly ("It's full!"), so a meal isn't wasted.
- **The hidden routes still work:** some of the rarest digivolutions need a sulky partner. A grudging meal now counts where a refusal used to, once per hunger cycle.
- The Picky Eater badge is now "Feed your partner while it's sulking".

**Baby, In-Training and Rookie Digimon are 12% bigger**
- Every Baby, In-Training and Rookie is now drawn 12% bigger: your partner, wild ones, rivals and CPU partners. For example, Botamon is 17 → 19 px, Koromon 23 → 26 and Agumon 39 → 44, so a Rookie now stands about 90% of a tamer's height. Champions and up are unchanged.
- Hitboxes grew with them, so what you see is what you hit, and what hits you.

**Attack moves and passive skills look different now**
- **Level-up cards:** an attack has a warm red-orange card with a solid border, a "⚔ ATTACK" banner naming its kind (Shot, Claw, Aura, Orbit, Signature, Technique) and a **square** icon frame. A passive has a cool teal card with a **dashed** border, a "✚ PASSIVE · always on" banner and a **round** icon frame.
- **The skills list (K)** matches: every row has an ATTACK or PASSIVE tag and a square or round icon frame. The sections read "⚔ Attacks: Shots" and so on, and the last one, "✚ Passives: always on, no move slot needed", sits under a dashed divider.
- The word and the shape say which kind it is too, so it never depends on colour.

**Fixed: a starving partner now speeds back up as soon as it eats**
- A starving partner (belly at 10 or below) is 20% slower and does 15% less damage. When you fed it at the farm, it stayed slow and weak until you walked out the gate, because the farm didn't recheck its hunger. Now it's back to full speed and strength the moment it eats. Starving still counts while you're at the farm.
- New test: scripts/hunger-test.js.

**Feeding at the farm: walk up to your partner**
- Your partner now **hangs back** at the farm. When you arrive it waits a few steps off. It only follows once you're well away, then stops a few steps short of you. Walk up to it and it stays put.
- **You have to be next to it** to feed it or give it an item, the same as petting. From further away you're told to walk up to it.
- **Next to it, a prompt over its head says what E does:** "Feed Meat (x3) [E]", "Give Vitamin [E]", or "Pet [E]" with nothing selected. When you carry more than one food, a line under it says keys 1 to 9 pick another.

**Fixed: the Night Siege tile's enemies**
- The wild Digimon closing in on the Night Siege tile on the main menu were mostly orange placeholder cones. The art asked for Goblimon, Tsukaimon and Dokunemon, which aren't in the game. It now shows real wild Rookies: Gotsumon, Gazimon, Otamamon and Kokuwamon.

**Spectating, and world events made for friends**
- **Spectating:** online, when you're down in a one-life run and waiting for a teammate to pick you up, the camera now follows a friend who's still fighting.
  - A bar along the bottom shows who you're watching, their Digimon, level and health.
  - **Left / right** (keys, stick, the joystick, or the arrows on the bar) flick between everyone still up. The last stop is **your own spot**, where a friend has to come to revive you.
  - If the friend you're watching goes down too, it moves to the next one. Once you're revived, the camera is back on you.
- **World events with friends:** the three world events (virus outbreak, Dark Area surge, rampaging Mega) were already in the game, but rare. Most runs had none, and they came 8 to 50 minutes in.
  - **Alone:** still rare, as before.
  - **With 2 or more tamers in the run:** the first one comes **5 to 10 minutes** after you're together, then another **15 to 25 minutes** after each one ends.
  - **Crew bonus:** every extra tamer who turns up to fight it adds **+20% pay for everyone**, up to +60%. It shows in the victory message.

**Sharp zoom**
- The mouse wheel used to zoom in small free steps (70% to 180%), so the camera almost never sat where the pixel art is crisp, and the ground looked a little smeared.
- Now **each notch jumps to the next sharp zoom**. Pixel art is crisp when each art pixel covers a whole number of your screen's pixels. On a normal screen that's **100% and 200%**; on a 150% Windows screen, 133% and 200%; on a phone or Retina screen, 100%, 150% and 200%. There's also one **wide view** (about 70%) for seeing more, which is a little soft, and the zoom note says so.
- A pinch on a phone snaps to the nearest step when you let go. A small note shows the zoom when it changes. The closest zoom in went from 180% to 200%.
- The ground, trees, rocks and your tamer are pixel-perfect at those steps. Digimon sprites are each scaled to their own size, so they look smooth at any zoom but are never exactly on the grid.

**Equipped moves, a move bar, and the Move Slot**
- **Your partner only uses the moves it has equipped:** 2 as a Baby or In-Training, 3 as a Rookie, and 4 from Champion up. It can still learn as many as you like.
- **Swap any time** in Skills (K). Every learned move has an **Equip** or **Unequip** button, and the window shows your equipped moves at the top. With every slot full, pressing Equip asks which one to swap out. You can't unequip your last move.
- A move learned with every slot full waits in the skills window, and a message tells you. A bigger move of the same kind (Nova Blast after Pepper Breath) takes its smaller one's slot by itself. New slots from digivolving fill up on their own. A move you take off by hand stays off.
- **A bigger move needs the one before it at Lv 7** (it was Lv 3). Every move still goes to Lv 10.
- **The move bar:** bottom right (along the bottom, left of the buttons, on phones). There's a square for each slot with the move's emblem, name and level. A ready move is in full colour with a gold border. When it fires, it turns grey and a dark sweep winds back like a clock as it recharges. Empty slots are dashed. Orbits never wait, so they always show ready.
- **Move Slot** in the Lab: 1,500 DigiCoins, one level only. It gives one more equipped move at every stage: 3 as a Baby, 4 as a Rookie, 5 from Champion.
- **Balance:** a partner used to fire every move it knew, 6 to 16 of them by Champion. With only 3 or 4 now, **each equipped move hits 1.75 times as hard**. Smaller moves in a chain also add more to the bigger one (3% per level, was 1.5%), so climbing a chain pays off. Measured against Night Siege bosses, nights 3 to 12 come out about the same as before, and night 18 at about 80%.
- CPU partners, rivals and Duel builds now fill their slots first, then raise the move that unlocks a bigger one.
- **Fixed for online guests:** spending a skill point, raising a stat and swapping moves sometimes showed "Can't learn that yet" even though it worked. Guests now see the right result straight away.
- Story's skill goal, the tour, How to Play and the skills window all explain equipped moves and the move bar.

**Story mode now teaches the whole game**
- Jijimon's goals went from 11 to 18. The new ones: **Raise a stat (T)**, **Train at the farm**, **Hit a weakness** (land 3 hits your foe is weak to) and **Warp digivolve (R)**. The old "Go back to the farm" goal is now the training one, since you have to go to the farm to train.
- His words now explain more as you go: CRIT and MISS on the damage numbers, the two levels (job level gives skill points, base level gives stat points, and what every stat does), the stages up to Mega, the up and down arrows for weak and resist, and the warp meter.
- After the Champion goal come **four short lessons** about what's waiting outside the run, each on screen for about 15 seconds: the Hatchery, bloodlines and expeditions, the other modes (Survival, Night Siege, Versus, Duel) and the League. Lessons pay no XP and need nothing from you. Then the story is done, and the run goes on.
- **Missed what Jijimon said? Click the goal chip at the top** and he says it again.

**The tutorial is up to date**
- Jijimon's first-time tour no longer mentions things that are gone. It now covers the four modes (endless Night Siege with fences, Versus and Duel), the three Hatchery slots, bloodlines and expeditions, a League board for every mode, and the two kinds of level.
- The setup screen part has two new stops: **What you bring** (your Crest Piece, Charm and one-run items) and **With friends** (Invite friends instead of Just play). There's a new card on **job level and base level**.
- **How to Play** has new sections: Four ways to play, Two kinds of level, Damage numbers, the League, Hatchery slots and bloodlines (every death rule), and Expeditions. The old Hatchery line that said it "does not come back" now explains bloodlines.

**The League got a glow-up**
- It now fills the whole screen: drifting stars and sweeping light beams behind, a shimmering rainbow **LEAGUE** title with the week under it, and a gold frame that pulses.
- **Emblem tabs:** every board is a chunky button with its own medal, grouped by mode (Survival gold, Story mint, Night Siege violet, Versus red, Duel orange). The board you're on lifts up and glows.
- **A podium for the top three:** their Digimon stand on gold, silver and bronze blocks, breathing and bobbing, with big **1ST / 2ND / 3RD** numbers. The winner gets a pulsing crown. Each shows the player, their score, and their form and Hatchery generation.
- **Your banner:** "YOU #4", or "On the podium!", or how to get on the board if you aren't yet.
- Places 4 to 20 slide in one after another; your own row is highlighted and marked.
- **Duel** shows your record as a big glowing ring with the share you've won.
- **Faction season** is now a tug-of-war: one bar split between the biomes by land taken, each piece named, and the leader marked with ▲ in the list below.
- Places are always numbers and words too, never just gold, silver or bronze. With reduced effects on, nothing moves.

- **Duel (new, under Versus).** In the lobby, Versus now has two kinds: **Race** (the 7-minute race to Mega) and **Duel**.
  - **Straight into the arena** with your Hatchery Digimon just as it is: its form, its job level for its stage (Rookie 8, Champion 14), and its **bloodline traits**. No race, no levelling, no digivolving. Best of three; with three or more it's every partner for themselves, as in the Versus showdown.
  - **Nothing to lose:** your Hatchery Digimon isn't spent and nothing about it changes. A duel doesn't pay rank XP, DigiBank memories or Hatchery data either, so it can't be farmed. The end screen says "Your Hatchery Digimon is just as it was."
  - Its skill points are spent for it the way you'd build it: its own main move first, then its melee, then the rest.
  - **The lobby** shows YOUR HATCHERY DIGIMON in place of the egg (name, level, generation, its traits), and everyone's card shows what they're bringing. Nothing hatched yet? You fight as Agumon, Lv 8, and the lobby and the arena tell you so.
  - Checked online: the guest brought a Garurumon (Gen 3, INT +4, Power +4%), the host fell back to Agumon, and the duel ran to the end screen.

- **Bloodlines (Hatchery).** Your Hatchery Digimon are one line now, parent to child, still one at a time. Each one you take into a run is a generation.
  - **Earning traits:** if it **reaches Mega** in its run, the line earns **2 traits**; a **great run** earns **1**: reaching Ultimate, lasting 20 minutes, holding 6 nights in Night Siege, or finishing the story. The run-over screen tells you what it passed on.
  - **Every egg after carries all of them** into its run. Traits: a stat (+2 STR, AGI, VIT, INT, DEX or LUK a level, mostly the one its element favours, sometimes the one that goes with it), **Power** (+4% damage a level), **Quick Study** (+6% XP), **Head Start** (+1 skill point at the start), **Lucky Scales** (better shiny chance). Each goes to level 5, and a line holds 16 levels in all.
  - **The Hatchery shows the line:** its generation, each trait as words and numbers with its level, and a **Family tree** button listing every generation: what it was, what it became, why it passed something on (or didn't) and what it carried. The status window (T) says when a stat came from the bloodline.
- **Night Siege bosses: health that makes sense, and they don't leave.**
  - A boss's health is now Night Siege's own instead of the open world's (which ran into the millions): **6,000 on night 3**, then **30% more each night**: about 13,000 on night 6, 29,000 on night 9, 64,000 on night 12. That's about 50 seconds for a partner built for that night. A **giant** is 1.6x the night's boss (more each time round the special nights). With two tamers a boss has 60% more, and 60% more again for each extra tamer.
  - **More tamers, more and tougher attackers (Night Siege only):** for each tamer past the first, waves are 40% bigger (two tamers 1.4x, three 1.8x, four 2.2x, and the most that can be out at once grows the same way) and every ordinary attacker has 20% more health. This replaces the old "one more attacker per extra tamer".
  - **A boss stays past dawn.** The other attackers still run off, but a boss or giant you didn't beat stays, day and all, still going for the eggs, until you beat it. The dawn card tells you who stayed.
- **A Mega's main move hits harder.** A Mega's own signature is its ultimate (R), so it fights with its Ultimate's main move; now, at Mega, that main move (its whole primary line) does 1.6x. In the bench, WarGreymon's best hit went from 621 to 860 and its damage a second from about 3,000 to 4,000, against MetalGreymon's 638 and 1,850. Its average hit still looks close to MetalGreymon's because a Mega also fires lots of small extra moves (aura, sweeps, stomps) that pull the average down.
- **Checked: your damage does grow.** A partner that puts its skill points into its own main move and its status points into its main stat goes from about 42 a hit (Agumon, night 3) to 140-270 a hit with far more hits a second later on: about 117 damage a second on night 3, 265 on night 6, 580 on night 9 and 1,850 on night 12. Points left unspent or spread over every move keep a partner hitting for single digits. (scripts/siege-boss-bench.js measures it.)

- **Damage numbers on every hit, in every mode (Ragnarok style).**
  - **Every single hit gets its own number**, never added together, so you see exactly what each hit did. Hits landing on the same enemy at the same moment fan out left and right so none hides another. Up to 140 can be on screen (48 with reduced effects), so crowds don't lose them.
  - **Criticals:** bigger, gold, with "!" and a small **CRIT** over the number.
  - **Weakness:** orange with an **up arrow**. **Resisted:** grey with a **down arrow**. The arrows mean you can tell them apart without colour.
  - **PvP and Versus showdowns:** hits on a rival's partner now show numbers too.
  - Lightning striking a puddle now shows numbers for everything it zaps.
  - **Every miss says MISS**, in the same pixel letters as the numbers (pale, smaller, drifting up off the target), not the old small plain-text "miss". Several misses at one spot fan out like the numbers. Online, everyone sees every miss.
  - **No numbers on your own partner** when it gets hit: the red edge and the jolt on a big hit are still there. That red edge now only shows for your own partner, not when a friend's gets hit online.
  - Online, guests now see up to 32 hits a snapshot (was 10), so they get nearly every number too.

- **Versus: race to Mega (new).**
  - **7-minute race** (was 10). The mini bosses come at 1:45, 3:30 and 5:15.
  - **You start as a Rookie.** In the lobby, when the host picks Versus, the egg picker becomes **YOUR ROOKIE**: Agumon, Gabumon and Veemon are always there, plus any Rookie you've raised in the **Hatchery** (Rookies reached in a run don't count). The Hatchery now remembers every Rookie it raises; one raised before this update only counts if it's the egg on the stand now. Your friends see your pick on your card. Every Rookie offered has a line that goes to Mega.
  - **XP and level-ups are the same as ever**, so the race isn't spent clicking skill cards. What's quicker is digivolving.
  - **The DIGIVOLVE meter** sits in the top bar next to your level, with a number beside it, and shows your rival's too. When it's full and your partner has the level (4 for Champion, 7 for Ultimate, 10 for Mega), it digivolves on the spot along its line, and the meter starts again. If it's full but you're short on level, it says "full · needs Lv 7".
    - **Kills** fill it a little: 1 a kill, 3 for an elite, 8 for a boss.
    - **Caches** in the middle now also drop 6 orange DIGIVOLVE orbs (a double arrow pointing up), worth 5 each.
    - **Mini bosses** pay everyone who hurt them, by how much damage each did: 60, 60, then 80 for the last one. Criticals and hitting its weakness count, so a smaller partner with the right element can earn more than a bigger one. You see "+N DIGIVOLVE" and a toast with your share.
    - **No runaway leader:** whoever is clearly ahead (by a quarter of a meter or more, counting stages) gets 75% of what the middle pays. Kills always pay in full.
  - **The target marker is much easier to see:** a thick ring on the ground round the targeted partner with four brackets turning on it, a big arrow bobbing over its head pointing down, and TARGET or YOUR TARGET in a dark box above. **Fixed:** for guests it never showed at all (the host has a different name on a guest's screen); now it does, checked with three players.
  - **Fixed:** in Versus your XP was being shared with your rival, as in co-op. Now it's yours alone.
  - **Three or more in the showdown: gang up on the leader.** It's every partner for themselves. Tap or click a rival's partner to send yours after it; that pick holds until it's knocked out or the round ends. Until you pick, your partner goes for the strongest one still standing (stage, then level, then health), so the Champion and the Ultimate both go for the Mega, then turn on each other once it's out. The top bar says who you're after and whether it's your pick or the strongest, and a ring with TARGET (or YOUR TARGET) sits over that partner. The showdown card explains it when there are three or more of you. A match of two works as before.
  - Checked online: the guest picked Gabumon in the lobby, the host saw it on their card, and both started as their Rookies with their own meters.
- **Setup screen, bottom strip:** the "Isaac as Cyan, with the Agumon Line egg…" line is gone. In its place is a bigger **Bringing in** panel with a socket for every loadout slot: Crest (and a second Crest slot, shown locked until you buy the Lab's Digivice Port), Charm, and your one-run item or scroll. Each socket shows the item's emblem and name, or an empty socket. Tap it to change your items. The only text left there is a warning when something stops you starting, like a locked egg.
- **Your name, not your colour:** your profile name now shows under your tamer in game. The lobby player list shows each player's name and egg, without the projection colour. The colour names stay on the projection picker.
- **New holograms:** your projection has no legs now. It's redrawn with half again as many pixels (finer outlines, a rim light, shading, glinting eyes and fine scanlines). Below the waist it breaks apart into digital mist: the rows slip and the pixels drop out over the ring it's projected from.
  - **Moving:** it glides and floats instead of walking. It leans into the move, the mist streams out behind it, and a faint afterimage trails for a moment.
  - **Below the waist** you still sense a body coming apart, so it never looks like a floating torso. A faint column of flickering scanlines tapers down to the ring, bright glitch slices slide across it, and about 30 sparkles drift down and spread (a few twinkle white). Moving, it all streams out behind.
  - **Size:** in game it stands a little taller than before, since the body now gets the room the legs had. In the menus it's fitted to the old size.
- **Chat (online):**
  - **In the lobby:** a chat box sits under the player list. Press Enter to start typing, Enter to send and Esc to stop.
  - **In a run:** Enter opens a "Say:" line at the bottom left. Everyone in the run sees your message there, however far apart you are. Lines fade after about 9 seconds, and all recent ones show while you're typing.
  - **While you type:** your tamer stops, because the keys are typing. Enter sends and gives you control back, and Esc cancels. A controller still moves you.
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
  - **Happiness is how you treat it:** happiness goes up for fight streaks, beating bosses (+8), level ups (+3), its favourite food (+12) and resting somewhere quiet. Resting means standing still, fed, with no wild Digimon nearby, and it goes up to 85. Happiness drops when it starves, faints (−12) or takes big hits. Ordinary hits barely matter now, where before every scratch drained it.
  - **Food:** meat, fish and veg mostly fill it up, and berries (sweets) mostly cheer it up. Each Digimon has a favourite food, marked with a ♥ in the feed menu, and tastes can change when it digivolves.
- **The farm is a place now:**
  - **Getting there:** the Farm button (G) and its countdown are gone. A glowing Digi-gate (a pixel archway with a little fence and a FARM sign) stands just north of where every run starts. Another appears beside every nest your side has taken over, coloured like that biome. Walk up to one and press E (Y on a controller, Act on a phone). You still can't go in with an enemy close.
  - **Finding it:** the Farm chip on the HUD shows the way to the nearest gate with an arrow and a step count, and it's marked on the minimap.
  - **Feeding is at the farm only.** Food you find goes in your bag, and you feed your partner at the farm. Pressing F out in the world tells you so. The belly drains much slower now: a full one lasts about 8 minutes, up from about 3, so you head home now and then rather than all the time.
  - **Story mode** walks you to the gate for the feeding goal.
  - **F does nothing out in the world now.** It only opens the feed menu at the farm.
- **Farm training is worth more, and costs more:**
  - **Food is stamina:** every session costs a quarter of the belly (the play station costs a tenth), and your partner won't train when it's under a third full.
  - **Meals by taste:** its favourite food fills a third of the belly (♥ in the feed menu), ordinary food a quarter, and food it dislikes only a sixth and makes it a little grumpy (☹ in the feed menu). Each Digimon has one food it dislikes, and that can change when it digivolves.
  - **A smaller bag:** you can carry at most 10 pieces of food. The bag counter shows how full it is, and with a full bag, food stays on the ground.
  - **Fresh sessions:** you start with 3 fresh sessions, which pay in full. After that each session pays less (70%, 45%, 25%) until you go out and fight. Every 10 wild Digimon you beat brings back one fresh session, up to 3. Walking out and straight back in doesn't reset anything.
  - **Gates make it count:** every nest gate your side holds adds 10% to what training gives, up to double. The start gate doesn't count.
  - **On the farm panel:** it shows the gate bonus, your fresh sessions (and how many more wild Digimon you need for the next one) and the session cost. After each session you see what you gained, the gate bonus, and how tired your partner was.
- **Black spires are a gamble now:** every time you break one, a hidden roll decides what comes out:
  - **About 70%:** a swarm of 5–6 In-Training Digimon. Easy experience.
  - **About 20%:** a pack of 3 In-Training ones led by 1–2 Rookies.
  - **About 10%:** first the ground shakes ("Something huge is coming… RUN!"), and about 1.6 seconds later an evil mini boss, well above you, climbs out. It's faster than normal and hunts you down.
  - **Chests:** beat everything the spire let out and a chest drops where the last one fell. It's bronze for the swarm, silver for the pack and gold for the mini boss. Walk over it to open it.
- **What's in a chest:** Bits (bronze 20–40, silver 60–100, gold 160–260), a chunk of **Hatchery data** of one random element (bronze 40, silver 75, gold 250; it's banked with the rest of the run's data when the run ends), and **one rare food**, picked at random. A toast says what you got.
- **Rare foods:** feed them at the farm like any meal. They have a gold star in the feed menu and bag, don't count toward the 10-food limit, and taste doesn't matter to them.
  - **Sweet Nut:** a big happiness boost (+30).
  - **Protein Steak:** the next training session counts double.
  - **Golden Meat:** fills the belly right up, and it counts as its favourite whatever its taste.
  - **Digi-Seed:** +14 to one random training stat (Offense, Intelligence or Agility) for the rest of the run.
  - **Evo Fruit:** its next digivolution has a 60% chance to take one of its rare routes. Which one is a surprise. If it has nowhere rare to go yet, the fruit keeps.
  - **Moldy Meat:** +3 care mistakes and a grumpier partner. Use it on purpose to head for a dark form: all 57 dark routes need 2 or more care mistakes, so one covers that part. It still has to meet the rest of the route's needs.
- **The odds, one food per chest:**
  - **Bronze:** Sweet Nut 45%, Protein Steak 33%, Moldy Meat 14%, Golden Meat 8%.
  - **Silver:** Protein Steak 28%, Golden Meat 24%, Digi-Seed 24%, Moldy Meat 11%, Sweet Nut 8%, Evo Fruit 5%.
  - **Gold:** Digi-Seed 28%, Golden Meat 24%, Evo Fruit 20%, Moldy Meat 15%, Protein Steak 13%.
- **The garden gives lasting boosts now, and meals don't heal.** Healing from food was pointless next to the green crosses on the field, so it's gone, from vegetables and from the balanced-diet bonus alike (that bonus still gives extra happiness). Instead, every vegetable you feed your partner gives a small boost for the rest of the run, each to a different stat. Field food (meat, fish, berries) never does this, so the garden is the only way to get them. Each counts up to 10 meals of that vegetable, and the slow crops give more:
  - **Carrot:** +1.5% partner speed.
  - **Cucumber:** +1.5% attack rate.
  - **Tomato:** +2% damage.
  - **Corn:** +4% pickup range.
  - **Cabbage:** +2.5% defence (it takes less damage).
  - **Potato:** +3% max health.
- **The bag (I):** press **I** (or Bag in the touch menu) to open a window with everything you carry, grouped into food, rare food, garden, seeds and items, with a count and a picture for each. Click something to read what it does, then **Throw away 1** or **Throw away all**, so a full food bag never stops you grabbing a boss drop. The game keeps running while it's open. The top shows how full the food bag is, and the bottom shows your garden boosts so far. When the bag is full, the "10/10 full [I]" chip on the bag row opens it too.
- **Farm training is three quick mini games now, and you can see exactly what it gives.**
  - **Power Strike (punching bag, Offense):** a needle sweeps a bar; press E when it's on the gold mark. 5 strikes, each graded Perfect, Great, Good or Miss, and each one faster.
  - **Pattern Recall (chalkboard, Intelligence):** shapes light up one by one; repeat them with 1-4 or by clicking. Two rounds: 3 shapes, then 5.
  - **Rockfall Run (running track, Agility):** it's played on the track itself now. Your partner sprints laps from the start gate for 14 seconds (a bit over one lap) while the camera follows. Rocks drop onto the lanes: a shadow with a red ring shows where, about ¾ of a second before one lands. Hurdles stand in a lane too. Press E (or tap A / D) to switch between the inner and outer lane. One lane is always left open. A hit makes your partner stumble for a moment. A small map at the top shows the whole oval, what's ahead, your lane and the clock.
  - **The track looks better:** a start gate with a chequered banner and pennants, posts every quarter lap, and dust kicking up behind your partner as it runs.
- **The farm has a new look and a planned layout.**
  - **Layout:** Jijimon's cottage sits at the top. A round stone plaza is in the middle, where you arrive, with lamp posts and two benches. Straight cobbled paths run from it to everything else:
    - north to the cottage door
    - west to the training yard (a sanded yard with a timber edge, holding the chalkboard and punching bag side by side, with crates and barrels)
    - east to the play lawn (a fenced lawn with flower planters at its corners) and on to the track's start gate
    - south to the garden and out through the gate
  - **Ground:** the lumpy, hand-drawn-looking dirt is gone. The grass is one even tone with fine tufts and straight mowing stripes. The paths are laid cobbles with a clean kerb. The plaza is flagstones laid in rings. In the garden, each plot is its own raised bed in a timber frame, with straw walks between them.
  - **The farm panel** is a slim bar now: what's going on at the left, the four buttons in a 2x2 block at the right, so much more of the yard stays in view.
- **The Status window (T), Ragnarok-style.**
  - **The left side:** each stat shows the points you put in, plus one green bonus ("STR 20 +10"). Click a stat's name to pick it.
  - **The right side:** a sheet for the picked stat:
    - where its green bonus comes from ("+4 from farm training (Punching Bag), +2 from digivolving, +4 from levelling up")
    - every number your stats make: physical and special damage, attack and cast speed, crit chance, lucky dodge, hit, flee, max HP, defence
    - the ones this stat changes are lit, with what one more point would make them ("Critical chance 3.1% -> 3.4%")
  - **Speeds at the bottom:** your partner's run speed and your own.
- **Three separate speeds.**
  - **Attack speed:** AGI (and a little DEX), as before.
  - **Your partner's run speed:** the running track. Every point of its Agility makes your partner 0.5% faster, up to +60%. Carrots add to it too.
  - **Your own run speed:** **Sprint Boots**, new at Jijimon's stall. Each level is +6%, up to level 5 (+30%), and the price goes up each time.
  - **Your partner always keeps ahead of you:** however fast your boots make you, it runs a bit faster.
- **The farm: no time limit, and a gate to leave by.**
  - **Stay as long as you like:** the timer that sent you back automatically is gone. The world, and your friends in it, carry on while you're inside, so the cost of staying is what you're missing out there.
  - **Leaving:** walk to the glowing **WORLD** gate in the fence at the bottom of the farm (past the garden) and press E. The "Return" button is gone, and a **Status** button is in its place. Esc closes whatever window is open and otherwise reminds you where the gate is.
  - **Windows at the farm:** Status (T), Skills (K) and the bag (I) all open there.
- **Screen tidy-up: things that were no longer useful are gone.**
  - **Out in the world:**
    - The Shop button only shows while Jijimon is visiting (Q works the same).
    - The "Catch: defeat many of one kind" chip only appears once you're working towards a catch.
    - The empty strip under the Warp meter is gone.
    - "Skills [K]" is off the controls bar, since the Skills chip already says it.
  - **At the farm:** the world's own chips and controls step aside: the PvP flag, KOs, the catch chip, the Warp meter, the Shop button (the Stall is the shop there), the controls bar and the pause button (pause does nothing at the farm).
  - **The farm panel:**
    - The "The world goes on without you" line is gone.
    - Joy and fullness are gone from it, since the bars at the top left show them.
    - The Train button is gone: it did the same as E. The main button now says what E does where you stand: Power Strike, Pattern Recall, Rockfall Run, Play, Shop, Garden, Leave, or Pet / Use.
    - A Bag button takes the Train button's place.
    - The "Garden" plate is gone; the garden's own signpost says it.
- **The shop is Jijimon, and only Jijimon.** Walk up to him and press E: out in the world when he comes by, or at his cottage door at the farm. The Shop button, the Q key, the farm's Stall button and the touch menu's Shop are all gone. The farm panel's fourth button is now Skills.
- **One-run items: more of them, and up to three per run.**
  - **Packing:** the setup screen's Bringing in panel has three one-run places now, and a fourth with the Lab's new **Kit Bag** (260 DigiCoins). A rival's scroll takes one of the places. Everything you pack is used up by the run, unless the run ends before your egg hatches.
  - **Finding them:** they turn up by luck out on the map. A wild Digimon you beat drops one now and then (0.4%), a big one more often (4%), and spire chests too (bronze 8%, silver 18%, gold 40%). Bosses and rivals still drop them as before.
  - **New ones, all small head starts:**
    - **Power, Swift, Hardy, Wise, Keen and Clover Seeds:** +3 STR / AGI / VIT / INT / DEX / LUK for the run (the Status window lists it as "from a one-run item")
    - **Bit Pouch:** start with 50 Bits
    - **Lunchbox:** start full, with 3 meat in the bag
    - **Sprout Tonic:** crops grow 30% faster
    - **Lucky Egg (rare):** +10% job XP
    - **Shiny Charm (rare):** twice the shiny chance all run
- **DigiBits are now DigiCoins.** The money you keep between runs, for the Lab and the cosmetics, is called DigiCoins everywhere. Bits are the in-run money.
- **Jijimon's stall, reworked.**
  - **Always on the shelf:** Meat, but only three a visit, so food stays hard-won; and the Sprint Boots.
  - **This visit only:** four things, different every visit (and on every farm visit), one of each a visit:
    - **Training Ticket (45):** a fresh training session now, without beating 10 more wild Digimon for it
    - **Seed Packets (25):** two seeds of a vegetable you choose (so you can grow the boost you want)
    - **Gate Key (40):** use it from the bag (I) out in the world and a farm gate opens right where you stand
    - **Lure (55):** a pack of the kind you're closest to catching comes running
    - **Treasure Map (35):** the three nearest unbroken black spires show gold on the minimap for two minutes
    - **Digimentals (180):** each opens one armor digivolution: Courage (Veemon -> Flamedramon), Miracles (Veemon or Gold Guardromon -> Magnamon), Light (Gatomon -> Nefertimon), Knowledge (Armadillomon -> Digmon), Love (Hawkmon -> Halsemon), Hope (Patamon -> Pegasusmon). Your partner still has to be ready for it.
    - now and then a Care Reset (40) or the Crest of Courage (160)
  - **Prices:** fixed. Only the boots climb.
  - **Removed:** the fish and berry packs, the Data Chip, the Restore Disk, the Power Vitamin, the Training Ball and the Power Chip.
  - **Using tools:** the bag window (I) has a **Use** button for the Gate Key, Lure and Treasure Map, and they sit on the bag row where a click uses them.
- **Picking things up, reworked.**
  - **A small magnet to start:** 50 px instead of 125, so you nearly walk over a drop to take it.
  - **Drops stay where they fall:** nothing drifts or slides any more, and your partner running past doesn't pull them in. Once a drop is inside your magnet circle it flies straight to you (a job level-up still pulls everything near you in).
  - **You can see the circle:** a faint dashed ring shows round your tamer while a drop is close to it.
  - **Growing it:** Magnet Field level-up picks (+22% each), corn from the garden, the Magnet Bell charm, the Lab's Scan Range and a Slime ally.
  - **In the Status window:** a Pickup range line shows how far it reaches now.
- **The landscape looks softer.**
  - **Grass:** broad sunny and shady patches blend into each other with a soft dither, and little grass tufts are scattered across the green, so it's no longer one flat colour.
  - **Water:** it's shallow and lighter along the bank and gets darker the further out you go, shading smoothly from tile to tile.
  - **Ripples:** the "~" marks on every water tile are gone. A few short, soft ripples now drift with the current and fade in and out, and glints are rarer.
  - **Tall grass fields:** they have ragged edges now (the outer rows thin out and the rows sit off the grid), and the ground under them is darker, so a field sits into the grass instead of looking like a pasted rectangle.
  - **Paths:** a few pebbles.
  - Cliff tops, lava, ice and the digital biomes keep their own look. Trees, rocks, Digimon and tamers already had soft shadows.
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
  - A light colour wash and, for the darker or hotter places, softly darkened screen edges: warm and smoky in Ember Crags, deep green under the Native Forest, murky in the Sludge Marsh, sun-bleached in the Server Desert, cool blue in Freezeland, cyan in Circuit City, and dark purple in the Dark Area. File Plains just gets a touch of sunshine.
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
  - **Native Forest (and a few in File Plains):** fireflies wander and blink at night, except in winter.
  - **Sludge Marsh:** bubbles rise in the water, swell and pop.
  - They stay put in the world as you walk; at most 90 at once; none with reduced effects.
- **Lava moves.** A dark crust drifts slowly over the lava with glowing cracks round its plates, so the surface churns. About a third of it is crust, so lava is still by far the brightest thing on screen (checked again through the colour-blind filters). Held still with reduced effects.
- **Checked what all the new scenery costs.** Measured each new piece every frame in the forest and the volcano: the ground with its foam and lava, the ripples, leaves, particles and the biome mood each take well under half a millisecond of the computer's time a frame. With reduced effects the particles and leaves cost nothing. The moving foam and lava crust now only cover the part of each patch of ground that actually has shore or lava on it, so weaker graphics chips have less to paint.
- **Days, nights and seasons last 35% longer.**
  - **A day** (dawn, day, dusk, night) is now about 4 minutes (243 s, was 180), so nights are longer too.
  - **A season** is now about 8 minutes (486 s, was 360), still two days a season, and a year is about 32 minutes.
  - **The enemies keep pace with the seasons:** each Digimon stage still lasts one season (Babies in spring, Rookies arriving through summer and so on), so the stages come about 35% later in a run. How fast the field fills up is unchanged.
  - **The difficulty climbs 10% more each season** to make up for it: every season adds +22% enemy health (was +20%), +11% damage (was +10%), and a little more speed, spawn rate and crowd than before. The XP bonus per season is the same.
  - **About 10% more enemies everywhere:** they arrive about 10% more often and up to about 10% more can be out at once, from the first minute to the late game.
  - **Night Siege nights are 35% longer.**
  - The Early Bloomer badge now means Champion before the first summer at about 8 minutes, and the help screen says the seasons change about every 8 minutes.
- **Night Siege: defend Primary Village.**
  - **A nest of five Digi-eggs** (a straw bed ringed with coloured stones) sits a little below where the run starts. It's on the minimap, and at dusk and through the night an arrow at the edge of the screen points back to it.
  - **The attackers come for the eggs,** in from all round the nest, not round you. But if you or your partner are within about a third of a screen of one, it turns and fights you instead, and it stays on you until you're well away. They never try to run round you.
  - **Eggs crack as they're hurt** (cracks and a small health bar, so you can see which need you), and a smashed one is left as shell pieces. At dawn the cracked eggs mend; smashed ones stay smashed.
  - **Lose every egg and the run is over** ("The eggs are gone"), just as it is if your partner falls. The bar at the top shows how many eggs are left, and you hear "They're at the eggs!" when they get there.
  - In co-op the whole wave comes in round the nest, wherever you each are. Checked online: host and guest both see the nest.
  - **Eggs hatch into helpers:** an egg that makes it through 3 nights unbroken hatches at dawn into its own Baby Digimon (Poyomon, Pichimon, Yuramon, Zerimon, Leafmon, Chibomon, Pabumon or Jyarimon), which fights at your side, and a fresh egg takes its place. One hatches a dawn, up to 3 helpers at once; they come out tougher on later nights.
  - **Rebuild a smashed egg:** by day, stand at the nest and press E: a smashed egg is rebuilt for DigiCoins (60, plus 20 for every night you've held). The price shows over the nest; it can't be done at night.
  - **Raiders:** from night 2, about one attacker in five is a raider (a cracked egg with a red "!" over it). Raiders never turn on you; they go straight for the eggs, so you have to chase them down.
  - **The eggs toughen up** each night, like the attackers do (+30% of their health for every night held).
  - **Wood and fences.** In Night Siege only, beaten Digimon sometimes drop **wood**: a little tied bundle of logs. You pick it up like coins, and there's no limit to how much you carry. About 1 kill in 7 drops one (raiders about 1 in 3, and a boss always drops 6). The top bar shows your wood and how many fence pieces are standing. Wood never drops in Story, Survival or Versus.
    - **Building:** there are 12 fence spots in a ring round the nest. By day they show as faint pegs with a dotted line. Stand on one and **hold E** (pad: hold Y; phone: tap **Build** and stand still) for a moment. A ring fills over your head, and a piece goes up for **3 wood + 10 DigiCoins**. The label says what you have and whether you need wood or coins. You can't build at night.
    - **What fences do:** an attacker outside the ring that wants an egg (or you, standing inside) has to break the piece in its way. Gaps let them straight through. You and your partner walk through your own fence.
    - **Damage:** a hurt piece shows a health bar and cracks, and below half it leans and loses its top rail. A broken one is two stumps; build on it again for the same price. You hear "A fence was broken!" when one goes. Standing pieces mend at dawn and get 30% tougher for every night held.
    - Checked online: a guest picks up wood, builds a fence, and both players see it.
  - **Special nights.** Night Siege is endless: there's no last night and no win. The nights keep coming until the eggs are gone or your partner falls. From night 2, every other night is a special one. They come round in this order, and each time round they get nastier:
    - **Swarm night:** about twice as many attackers (more each time round), from a stage lower, with about half the health and 30% faster.
    - **Flyer night:** only flying Digimon. They cross rivers and cliffs, and they **fly right over your fences**.
    - **Giant night:** a **giant boss** comes in early, twice the size and about 1.6 times a normal boss's health, with half the usual wave as guards. It has **GIANT** written over its health bar. There's no ordinary boss that night.
    - **Raider night:** nearly every attacker (85%) is a raider that ignores you and goes for the eggs.
    - **You get a heads-up:** by day the top bar says what's coming tonight (for example "tonight: SWARM"). The dusk warning and the night card name the night and say what to do about it, and the big "NIGHT 4 · FLYERS" text says it too.
    - **Endless climb:** after night 8 (once the stages top out at Mega), each night's attackers get +15% health and +6% damage per night past it, and a few more come each wave (up to 24).
  - **Quicker days:** a Night Siege day is now about 3 minutes (182 s) instead of 4 (243 s), 25% shorter than every other mode. Day and night shrink together: about 1 min 56 s of daylight to level up and build, then a 66 s night. Seasons keep their usual length (8 minutes), so a season now spans about two and a half Night Siege days. Checked online: host and guest both run on the shorter day, and Survival is back to 243 s.
  - **End screen:** when a Night Siege run ends, the game over screen now shows eggs hatched, eggs smashed (and how many you rebuilt), fences built (and how many were broken), wood gathered, and bosses and giants beaten, under the nights survived.
  - **Just the nest and the nights.** Night Siege no longer has the rival tamer, virus outbreaks or any other world event (the Dark Area surge and the rampaging Mega are gone too). The biomes hold still: no biome wars moving the borders and no skirmishes, and a nemesis can't take land either. Story and Survival keep all of these. Seasons still turn, so winter can still freeze the water.
- **Moves hit harder (to look at).**
  - **Big moves wind up:** 46 moves now gather for a moment before they go off, so you see them coming: the Megas' own beams, bursts, strikes and novas (0.3 s), plus the few that always did (Terra Force, Positron Laser...). Every other attack stays instant.
  - **Only big hits pause:** the brief freeze now happens only for a big move landing a real chunk, a heavy blow or critical on a tough enemy, a tough or boss kill, or a heavy hit on your partner. Ordinary kills and small criticals no longer pause at all (before, every kill and every critical did), so the screen never stutters through a crowd.
  - **Marks on the ground:** blasts from Ultimate and Mega moves, and every big move's hits, leave a mark for about five seconds. Each element has its own shape, so they read without colour too: fire a charred blotch with embers, ice a six-spoked frost star, water a wet ring, dark a stain with curling tendrils, holy a ring with a cross, lightning forked cracks, nature scattered leaves, slime a splat with drips, wind curved scuffs, beast three claw gouges.
  - **Bright moves light the night:** fire, holy, lightning and ice shots, flashes and fresh marks keep their glow over the night darkness, like the holograms.
  - With reduced effects: fewer, shorter marks and no night glow.
- **Tokomon only asks in Story and Survival.** In Versus (a 10-minute race) and Night Siege (holding out) he no longer asks you to pick a biome side. Checked online in Versus for both players and solo in Night Siege.
- **Phones:**
  - **Fixed:** a thin dark line ran across the screen along every chunk edge on phones with sharp screens (the game draws at 1.5x there and the ground's last row blended into an empty strip below it). Gone now; desktops never had it.
  - **On a touchscreen played with a keyboard or controller,** the on-screen stick now hides, so it can't sit over the full HUD (that's what covered the Mood panel). One touch brings the phone layout and the stick back.
  - Played by touch, the phone layout already hides the Mood panel and every key hint like [K]; checked again.
- **Full test pass (everything checked, three things fixed).**
  - **Fixed:** Tokomon's "pick a side" card could pop up on top of the skill picker after a job level-up, covering it. Now he waits while the picker is open (and steps aside if it opens while he's asking), then asks once it's closed.
  - **Fixed:** two badges still used the old season lengths: Prodigy (Ultimate before the first fall) now means about 16 minutes and Warp Digivolve (Mega before the first winter) about 24 minutes, matching the longer seasons.
  - **Fixed:** the rare field Megas kept the old season timing; they now first appear in the first winter (about 24 minutes in), once a season, and come often from Year 4 (about 97 minutes), as intended.
  - **Checked with no problems:** all 69 automated test files (1,044 checks); every script loads; every mode started in a real browser (Story, Open World, One Life, Ranked, Weekly Map, Night Siege) with seasons and dusk passing; real fights, level-ups, skill picks, a fallen partner hatching again; Night Siege's warning, night and attackers; two players online in co-op and in Versus (joining by code, both in sync); the bag, status and skills windows; Jijimon's shop and buying; the farm, all four training games and their result cards, and the gate out; every tile on the main menu; two in-game years in one run (memory steady, no slowdown); five runs back to back (no leaks); a phone-sized screen with touch controls.
- **Holograms look more like light.**
  - **A pool of light on the ground** round every projection, in its own colour, breathing slowly. Soft by day, glowing at night.
  - **Night no longer dims you:** the projection is drawn again over the night darkness, so it stays bright, as a light source should.
  - **Pixels drift up off the mist:** a few come loose from where the legs fade out and float up past the body, as if it were shedding data.
  - **Moving scanlines:** bright lines scroll slowly down through the projection (held still with reduced effects).
  - No shading on the figure (it would make it look solid) and no reflections in water, as we agreed.
- **Fixed:** every tree, rock and tuft on the map was being drawn twice each frame. Now it's drawn once, which saves work on busy screens.
  - **The signs:** under each station's sign (and the track's), a line says what it trains and what a session gives right now, like "Offense +13 (Perfect +16)". It updates as things change (repeats, tiredness, farm gates, a Protein Steak).
  - **The result card:** when a session ends, a card pops up with the grade, the gain in big letters ("+18 Offense"), the stat's bar filling from old to new, how it went ("4 perfect, 1 great"), why it gave that much, and what the next session there is worth. A number also flies off your partner.
  - **How the score works:** Perfect gives x1.25 the station's gain, Great x1.05, Good x0.85 and Okay x0.45. Leaving mid-game still pays for what you did. The play station works as before.
  - **Training now makes your partner stronger:** every 10 points of a training stat give free bonus points in the Status window, on top of the ones you spend:
    - **Offense (punching bag):** +1 STR and +1 DEX
    - **Intelligence (chalkboard):** +1 INT and +1 LUK
    - **Agility (running track):** +1 AGI
    - **Bond (play):** +1 VIT
    - **On the card:** the result card says when you hit one ("+1 STR and DEX!"), your bonus so far, and where the next one is.
    - **Digivolution steering stays:** over 40 Offense closes wisdom routes and over 48 closes speed routes; over 48 Intelligence or 80 Agility closes strength routes; angel routes want them even.
- **Shinies are stronger now:**
  - **Hatching:** an egg can hatch shiny, at the same 1-in-1,000 chance as a digivolution. The Prism Shard's 3x counts for both.
  - **The boost:** a partner that turns shiny digivolving gets +2.5% to everything: damage, health, speed and attack rate. One that hatched shiny gets +5%. It keeps the boost for the rest of the run, through every form.
  - **The shiny moment:** when your partner turns shiny, only your screen plays a 3-second event. Big golden-rainbow "SHINY!" letters pop in over spinning light rays and twinkling sparkles, with a line saying how much stronger it is. Nothing can hurt you or your partner for those 3 seconds. Playing alone, the game holds still for it; online, the world keeps going for everyone else, but you're safe. The pause screen tag shows the boost afterwards (✦ Shiny +5%).
  - **Every Baby and In-Training form has a shiny look**, made with the same colour formula as the rest. Mostly-black ones like Botamon now get a coloured body too, not just new eyes.
- **Online lobby:** the host picks one of the four modes (and the Survival rules). Friends now play the host's mode (before, a friend always counted as Open World).


**Fixes**
- **Blur and lag next to growing snow (or any biome war):** fixed at the root. Host frame spikes went from about 280 ms to 100 ms in the same test.
- **Biomes out of sync between host and friend:** fixed. Both screens now show the same map.
- **Friend can't see the host / host's partner stuck in place:** fixed.
- **Drops:** they now fly straight to the nearest player instead of swirling around.
- **Graphics card:** the game asks the browser for the gaming GPU. If hardware acceleration is off, a popup explains how to turn it on.
- **Performance readout:** press F3, or Pause > Performance. Far-away enemies update less often, with no visible difference.

**Signature moves**
- Every Digimon line has its own signature moves:
  - 2 at Baby and at In-Training, about 4 at Rookie and Champion, more at Ultimate and Mega.
  - Moves from earlier stages carry over.
  - Some moves grow into a stronger version and replace the old one.
  - The Rookie branch choice locks out the other path for the run.
- Difficulty is a smidge harder than before.
- **Every move looks different now.** All 364 have their own shape, colours, motion, trail and hit effect, and I've hand-checked them all.
- Upgraded moves look like a bigger version of the move they replaced.
- **New move emblems:** the level-up cards and skill tree show a detailed, shaded emblem for every move, each one different, built from the move's own look.
- **Gallery:** open `/moves-gallery.html` to see every line's moves side by side. Click a box to replay a move; there's a slow-motion button.

**Turf wars and sides**
- Tokomon pops up early and asks you to pick a side, or "Just survive". Pause > Your side changes it later.
- **Only one friendly biome at a time.** If you don't pick, every biome you help warms up to you. The first one you win over all the way (to "Trusted") becomes your side, and the others go back to neutral.
- **Victory:** win when your side holds half the land around the start. That earns new badges and extra rank pay.

**World events (rare)**
- **How often:** most runs have none, some have one, and now and then a run has two. They come 8 to 50 minutes in.
- **The three kinds:**
  - A virus outbreak: hunt down Patient Zero.
  - A Dark Area surge: the land turns to Glitch until you beat the Surge Lord.
  - A rampaging Mega.
- **Warnings:** everyone gets a warning, then a timer at the top of the screen and a marker on the minimap.
- **Rewards:** when it falls, everyone gets paid, whatever side they're on. There are 5 new badges.

**Picking an egg**
- On the run setup, click the egg (or **See all eggs**) for a grid of every egg. Opened ones show the egg, the baby it hatches into, how it plays (like "Fire · up close") and a few moves; unopened ones are silhouettes. Hover one to see the whole line and every digivolution path you've reached with it. The online lobby (tap the egg's name) and Your Digi Eggs screen have it too.

## Things to try tonight
1. **Story with a friend.** Check that the goals make sense and that "waiting on your team" shows when you've done your part.
2. **Night Siege until you lose.** Is night 1 too easy or night 4 too hard? Tell me which night it starts to feel unfair.
3. **Versus with a friend.** Does 10 minutes feel right? Are the caches and mini bosses in the middle worth fighting over? How do the rounds feel?
4. **Online with a friend, near a snow border.** Check for blur, lag or mismatched land. Press F3 to see the frame times.
5. **Watch your partner's signature moves at every stage.** Do they look like their names? Note any that look wrong.
6. **Ignore Tokomon and fight at a border.** Check that the first biome to reach "Trusted" becomes your side and Tokomon tells you.
7. **Force a world event to see one without waiting.** As the host, open the browser console (F12) and type:
   `DBH.wevForce("surge")` (or `"outbreak"` / `"rampage"`). The warning shows 25 s before it starts.
8. **Turn PvP on with V, both of you.** Check that fights still work.
9. **Hand the egg grid to someone who doesn't know Digimon.** See if they can pick an egg without help, and check that the hover card shows the paths you've actually raised.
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
  - **Story:** started solo from the new menu card; Jijimon's first two goals showed and cleared. The Survival, Night Siege and Versus menu routes were checked too.
  - **No errors on either screen.**
- **Fixed along the way:** in the Versus arena the partners started too far apart to see each other. They now start close enough to go straight at each other.

## What I checked today (automatically, two players in two browsers)
- **Run:** about 3 minutes of host and guest together. It covered picking sides, a real digivolve on each side, both partners as Megas with their full signature sets, a snow war, a Dark Area surge (warning, fight, victory, land handed back), PvP and a long stretch with lots of enemies.
- **Results:**
  - No errors on either screen.
  - Both screens showed the same map, clock and positions.
  - Nothing the guest sent was rejected.
  - The new move effects cost about the same per frame as the old ones.
- **Fixed during this run:** a world event's timer used to stop while anyone's partner was back in its egg. It keeps running now.
- **Tests:** all 64 automated tests pass.
- **Can't check from here:** how it feels on your real graphics card. The test browsers draw without one, so their frame times are slower than yours will be.

## Worth watching
- **Night Siege difficulty:** these are first-guess numbers: 3 attackers per player every 5 seconds on night 1, plus 1.5 more each night, with stages stepping up from Baby. Tell me how it feels and I'll tune it.
- **Versus showdown in co-op-sized rooms:** with 3 or more players it's last one standing each round. That's tested in the rules but hasn't had a real playtest yet.
- **Surge Lord toughness:** in the test, two Megas took about 6% of the Surge Lord's health in 15 seconds. Those Megas were boosted straight to level 70, not real builds. If it feels too tough in a real run, tell me and I'll lower its health.
- **Early moves at high level:** level-up cards can still offer a line's early signature moves (like Squish Bounce) to a Mega. That's how carry-over works today. Say if you'd rather they stop showing up that late.
