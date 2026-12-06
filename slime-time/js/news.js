/* Slime Time: the "What's new" tab (17z33, Isaac: "not a pop-up, a What's new tab you can click").
 * A button at the top of the main screen; a dot on it while there's an update you haven't looked at
 * (dbh_news_seen). Newest first. Written for players: what changed and how to use it, nothing technical.
 * Add a new entry at the top of NEWS with each update. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var NEWS = [
    { id: "b226", when: "Dec 5", title: "A small dash", items: [ "Press Shift on PC for a quick little dash the way you're moving (or the way you're aiming, standing still). About a second before the next." ] },
    { id: "b225", when: "Dec 5", title: "Castles are the shops", items: [ "Old Glop no longer wanders where you have a castle: walk up to your castle and press E to shop. Story and freelancing still have Old Glop.", "Beat a lord and take his castle: it becomes a shop too, with its own stock, which changes every few minutes.", "Night Siege: your castle sells followers for goo (Seedling, Squire, Knight of your element). You need open horde slots, and level-up picks offer them there now. So a gummy can have a horde too." ] },
    { id: "b224", when: "Dec 5", title: "The whole world answers elements", items: [ "Not just trees: bushes, mushrooms, stumps, logs, rocks, crystals, grass, flowers and the old machines all react to elements now, and enemies' moves count too.", "Bushes and grass burn away or get eaten by acid and grow back; rocks glow hot, run molten, frost over, get wet, acid-etched, mossy, scorched or glint; machines short out in water, crackle with lightning, rust in poison; flowers wilt, frost, bloom or grow lush.", "Fire melts frost; water and ice put out fires and cool hot rock; light and dark undo each other." ] },
    { id: "b223", when: "Dec 5", title: "Poison glows", items: [ "A poisoned enemy now glows with a pulsing green aura round its whole body (with the sickly bubbles still rising off it), instead of a small green disc." ] },
    { id: "b222", when: "Dec 5", title: "Egg repairs get dearer", items: [ "Rebuilding a smashed egg in Night Siege costs 25 Drops for the first, and 15 more for each one after that in the run (25, 40, 55, 70...)." ] },
    { id: "b221", when: "Dec 5", title: "Goo Coins look like goo", items: [ "The coins you pick up are blobs of green, see-through goo now (with a shine and a bubble inside) that wobble on the ground, instead of gold coins." ] },
    { id: "b220", when: "Dec 5", title: "Trees answer your element", items: [ "Shoot a tree with your moves and it reacts to your element: fire sets it burning, then it stands charred; magma burns it down; poison eats it away until it topples; ice frosts it over until it thaws; lightning scorches it and sometimes sets it alight; wind blows its leaves off; earth grows moss and vines on it; light makes it blossom; dark withers it. Water does nothing, but it puts a burning tree out. Burnt and fallen trees grow back in time." ] },
    { id: "b219", when: "Dec 5", title: "Faster with AGI", items: [ "AGI now also gives a little movement speed: +0.4% for each point (up to +15%).", "Fleet Foot, the movement-speed skill card, now gives +4% a level (was 3%)." ] },
    { id: "b218", when: "Dec 5", title: "Slide on your own goo", items: [ "Moving back over your own goo trail makes you 30% faster, for as long as the trail is fresh (about 6 seconds). Loop back on yourself to zip around." ] },
    { id: "b217", when: "Dec 5", title: "Trail on top", items: [ "Your goo trail now lies over burnt ground, burning patches and the marks moves leave, since your slime goes over them." ] },
    { id: "b216", when: "Dec 5", title: "See what a stat does for your moves", items: [ "Hover a stat on the level-up screen and it lists the moves it helps and how (STR: physical damage; AGI: physical speed; INT: special damage and cast speed; DEX: both a little; LUK: crits on all). If nothing shows, it doesn't help any of your moves." ] },
    { id: "b215", when: "Dec 5", title: "Walls build again", items: [ "Fixed: once an egg had been smashed, holding E at a wall spot tried to rebuild the egg instead (and did nothing without Drops). Standing at a wall spot, E builds the wall; away from the spots, E still rebuilds an egg." ] },
    { id: "b214", when: "Dec 5", title: "Emperor back at 28", items: [ "The Emperor morph is at level 28 again (and still not before 30 minutes into the run). Squire 5, Knight 10, Baron 15, King 20." ] },
    { id: "b213", when: "Dec 5", title: "A morph every five levels", items: [ "Morphs now come every five levels: Squire at 5, Knight at 10, Baron at 15, King at 20, Emperor at 25 (still not before 30 minutes into the run). They were at 3, 8, 14, 20 and 28." ] },
    { id: "b212", when: "Dec 5", title: "Night Siege picks up the pace", items: [ "Shorter days (150 s, was 182), bigger waves more often from night 1, a boss every 2nd night, tougher dwarves sooner (crossbows and hammers from the first nights), more raiders from night 2 and busier days." ] },
    { id: "b211", when: "Dec 5", title: "Bigger slimes, bigger trails", items: [ "Your goo trail grows with every morph: a thin ribbon behind a Seedling, a wide swath behind an Emperor, with more and bigger droplets round it." ] },
    { id: "b210", when: "Dec 5", title: "Spires call guards", items: [ "In Night Siege, breaking a spire lets out a guard slime. It heads for your nest, stays by the eggs and fights any attacker that comes near them. Up to 4 at once; tougher on later nights." ] },
    { id: "b209", when: "Dec 5", title: "The big choice looks big", items: [ "At the element split, the two cards are dressed in their elements (water bubbles and a wave, ice frost and icicles, fire flames, magma cracked rock, earth stones and moss, poison drips, wind streaks, lightning zigzags and flashes, light rays, dark thorns and smoke), each with STAY or BECOME written under it, so you can't change by accident." ] },
    { id: "b208", when: "Dec 5", title: "Full is full", items: [ "A full slime stops picking up debris: a Seedling holds 1, a Squire 2, and so on. Once a piece inside has dissolved (about a minute), it has room again." ] },
    { id: "b207", when: "Dec 5", title: "Only what fits", items: [ "A slime only slurps up debris that fits inside it: a Seedling takes small bits (pebbles, petals, acorns, embers, chips), a Squire leaves, shells, pinecones and crystals too, and from Knight up sticks, bones and reeds. Anything bigger it just rolls over." ] },
    { id: "b206", when: "Dec 5", title: "More gel", items: [ "The flat-bottomed slimes droop much more in the air now: like a drop of liquid, the gel stays low, so they turn egg-shaped (narrow top, round heavy bottom) as they go up and spread flat again as they come down." ] },
    { id: "b205", when: "Dec 5", title: "Gel in the air", items: [ "The flat-bottomed slimes (like Morb, Morbolm and Morborus) move like gel now: off the ground their base pulls in and the bottom hangs down in a round drop, then spreads flat again when they land." ] },
    { id: "b204", when: "Dec 5", title: "Belogon's coils", items: [ "Belogon's tesla coils are smaller and lean out from each other, with the bolt arcing between their tips." ] },
    { id: "b203", when: "Dec 5", title: "Fire vs molten, sharper flair", items: [ "Flumomar's flames are taller and wispier, with embers; Molten Flumomar wears a crown of cracked volcanic rock with lava in the cracks, a lava dribble and a rocky crust.", "Whimorus's horns are wreathed in flame; Molten Whimorus has heavy horns of cracked rock and a rocky crust.", "Belogon's rods are tesla coils now: insulators, copper windings, polished spheres and a forked arc.", "Halmorus carries a cairn of real-looking stones: granite, sandstone and basalt, with moss and pebbles." ] },
    { id: "b202", when: "Dec 5", title: "Emperors with flair", items: [ "The twelve new Emperors each have a feature of their own, moving as they do: Flumomar a flame crest, Whimorus obsidian horns, Belogon conductor rods with an arc, Zumbomar toxic ooze, Zimomar spore toadstools, Embogon smoking vents, Halmorus mossy boulders, Nimbomar geode crystals, Lumogon a sapling, Brimogon a stone ridge, Shilomar a thorn crown, Morborus a halo." ] },
    { id: "b201", when: "Dec 5", title: "Debris on touch", items: [ "Touch a bit of debris and your slime slurps it up straight away, no need to sit on the exact spot. When it's full, the oldest piece inside dissolves to make room." ] },
    { id: "b200", when: "Dec 5", title: "Bigger slimes hold more", items: [ "A slime holds more debris as it grows: a Seedling holds 1, a Squire 2, a Knight 3, a Baron 4, a King 5, an Emperor 6. (Every slime was stuck at one.)" ] },
    { id: "b199", when: "Dec 5", title: "One level, natural ice", items: [ "One level now: one bar over your slime, one XP, one level. Each level-up still gives a skill point and a stat pick.", "Ice over water spreads in rounded sheets with a frosty edge, cracks and a little slush around it, instead of square tiles." ] },
    { id: "b198", when: "Dec 5", title: "Twelve new Emperors", items: [ "Twelve Kings that had no Emperor of their own element now grow into one: Flumomar, Whimorus, Belogon, Zumbomar, Zimomar, Embogon, Halmorus, Nimbomar, Lumogon, Brimogon, Shilomar and Morborus, plus Molten Flumomar and Molten Whimorus.", "The Poison Egg now tops out at Zimomar." ] },
    { id: "b197", when: "Dec 5", title: "Morph scene shows the new slime", items: [ "Every element egg can now grow all the way to an Emperor of its own element (poison used to stop at its King).", "Morphing into a slime the game hadn't loaded yet (like Toxic Zimin) showed a dark egg shape for the whole scene. Now the new slime appears as soon as it loads." ] },
    { id: "b196", when: "Dec 5", title: "An element egg stays its element", items: [ "Hatch from a Water Egg and it only ever morphs into water slimes; the same for every element egg. No water/ice cards for it either.", "The Clear Egg still picks an element and gets the split cards. After the split it morphs within its new element." ] },
    { id: "b195", when: "Dec 5", title: "A live drawing readout", items: [ "start-draw-log.bat opens the game with a readout over it: every slime on screen, how often it is drawn, and the picture it used, to find why ice slimes blink out on some computers." ] },
    { id: "b194", when: "Dec 5", title: "A better slime drawing check", items: [ "start-sprite-check.bat now also shows rows of slimes hopping six different ways, to find out why slimes blink out on some computers." ] },
    { id: "b193", when: "Dec 5", title: "No CATCH over dwarves", items: [ "The CATCH mark no longer floats over dwarves in Night Siege, and the catch prompt never shows there. Dwarves can't be caught anywhere." ] },
    { id: "b192", when: "Dec 5", title: "Another go at the blinking big slimes", items: [ "Big slimes' frames are now copied out of their picture sheets a safer way, which doesn't go through the graphics card. A frame that still comes out empty is caught.", "New: start-sprite-check.bat opens a check page that shows a big slime four ways side by side, with your graphics card's name." ] },
    { id: "b191", when: "Dec 5", title: "Slimes grow stage by stage", items: [ "Every slime now grows a little with each stage instead of one big jump at Baron: Seedlings small, then Squire, Knight, Baron, King, and only the Emperor at full size (what a Baron used to be).", "Wild slimes follow the same sizes, so you can tell a King from a Baron at a glance." ] },
    { id: "b190", when: "Dec 5", title: "Slimes stop blinking out", items: [ "Fixed: on a PC with a graphics card, a long run (Night Siege especially) could fill the card's memory with old slime pictures, and then some frames of your slime (often its hop) drew as nothing. Old pictures are let go now, and a picture that fails to load is tried again instead of staying blank." ] },
    { id: "b189", when: "Dec 5", title: "No more stuck slimes", items: [ "Enemies (and Night Siege dwarves) no longer spawn in little pockets shut in by cliffs and water. A spot like that is swapped for open ground nearby.", "Enemies find their way round lakes and ridges much farther out, so they come at you round the long way instead of pushing into the water or the rock." ] },
    { id: "b188", when: "Dec 5", title: "No capturing in Night Siege", items: [ "Night Siege is just you and your team now: beaten slimes (dwarves included) can't be caught, and the level-up stats never offer a horde slot there. Survival is unchanged." ] },
    { id: "b187", when: "Dec 5", title: "Your element's big choice, on the cards", items: [ "From level 5, the first level-up cards after your slime has its element are a choice of two: a move of your element, or a move of its partner. Water or Ice, Fire or Magma, Earth or Poison, Wind or Lightning, Light or Dark.", "Take your element's move and you stay it, doubled down: +12% damage and health. Take the partner's and you turn into that element's slime, at the same stage. Either way, from then on you only get that element's moves (plus the plain ones). Turning gives back the points you put into your old element's moves.", "The old choice at the Baron morph is gone." ] },
    { id: "b186", when: "Dec 5", title: "Warp waits for your level-up", items: [ "Level up during a warp and its timer now waits while you pick your skill and stat, alone or online. It picks up again once you've chosen." ] },
    { id: "b185", when: "Dec 5", title: "Main menu touch-ups", items: [ "The pictures on the Story, Survival and Night Siege banners now fit inside their frames.", "The home on the far mountains (hut to castle) now sits down in the ridge instead of hovering on top of it." ] },
    { id: "b184", when: "Dec 4", title: "Tidying up", items: [ "Removed an old developer check that no longer matched the game. Nothing changes in play." ] },
    { id: "b183", when: "Dec 4", title: "The biome lords are here", items: [ "Every biome's lair now holds its own lord, a huge one-of-a-kind boss you can never catch or play: Gorgemaw (Jelly Plains), Rootwarden (Native Forest), Sunscour (Dry Crust), Rimefang (Freezeland), Bogmother (Sludge Marsh), Cinderhorn (Ember Crags), Overclock (Circuit City) and Hollow King (Gloom).", "Fixed: the Create your profile window could stay open over a run." ] },
    { id: "b182", when: "Dec 4", title: "The infected look sick now", items: [ "An infected slime no longer just turns purple. It keeps its own size and shape but looks rotten, in one of six ways: mouldy and bitten, glowing veins, boils, split open on a glowing core, spore stalks sprouting, or melting into a puddle.", "Glowing purple or dead clouded eyes, a purple glow around it, and purple mist drifting off it as it moves. No two look quite the same." ] },
    { id: "b181", when: "Dec 4", title: "Reroll your level-ups", items: [ "A Reroll button on the level-up cards (or press R): new skill cards and new stats in one go. Already took the skill? It rerolls just the stats, and the other way round.", "Every run starts with 2 rerolls and earns one more every 5 job levels.", "New in the Lab: Lucky Dice, up to 5 more rerolls at the start of every run." ] },
    { id: "b180", when: "Dec 4", title: "The Brood Mother, redrawn", items: [ "The Blight Fall's Brood Mother has a new look all her own: a rotting, virus-ridden zombie slime, torn open on a glowing purple core, one bloodshot eye and one dead one, a broken hanging jaw, glowing ooze dripping off her and virus spores drifting round her." ] },
    { id: "b179", when: "Dec 4", title: "Blight Fall: the Brood Mother", items: [ "The Blight Fall's boss is now the Brood Mother: bloated, rotten, egg sacs on her back with her young inside, a crown of glowing spore stalks.", "The blight now poisons the land it crosses, turning it into the Blight, and healthy slimes on that land can catch it. Wipe out every infected slime and the land goes back.", "No limit and no timer: it keeps spreading until you stop it. It only ends your run the usual way, if everyone goes down.", "It never comes in the first 7 minutes of a run." ] },
    { id: "b178", when: "Dec 4", title: "Survival with friends: Blight Fall, Most Wanted and more", items: [ "BLIGHT FALL: now and then, when you play with friends, an infected Blight Mother crashes down with her brood and the blight spreads fast. Drop your fights and wipe out every infected slime together, or it takes the map and everyone loses.", "TRUCE: while a world event is on, players can't hurt each other. Team up!", "MOST WANTED: whoever's in the lead is marked on everyone's map, with a price on their head that grows the longer they stay on top. Beat them in PvP to claim it.", "SKY CACHE: every few minutes a chest falls from the sky between you all. First one to open it takes it.", "Turf news: everyone hears when a side passes a quarter, half or three quarters of the land (and whose side it is), or gets wiped off the map." ] },
    { id: "b175", when: "Dec 4", title: "Clear Slime fighting moves", items: [ "A Clear Slime now has fighting moves of its own to spend skill points on: Body Slam, Quickstep, Rebound and Flurry. All physical, so Strength makes them hit harder.", "New passive for Clear Slimes only: Weak Spot. Every few hits is a sure critical.", "Already learned them and then took an element? You keep them." ] },
    { id: "b174", when: "Dec 4", title: "Morphing goes on level", items: [ "Morphing now just needs your level: Squire at 3, Knight at 8, Baron at 14, King at 20 and the final form, Emperor, at 28.", "No more health checks or waiting in a form. The only clock left: the final form needs a run of at least 30 minutes.", "Secret routes still have their own secret extras." ] },
    { id: "b173", when: "Dec 4", title: "Four slimes are back", items: [ "Volmar, Flumum, Zumbor and Marbor can be morphed into again, by a secret route of their own.", "Hint: it is for a battle-scarred Knight that has fought the plague. Can you work it out?" ] },
    { id: "b172", when: "Dec 4", title: "Clearer controls hint", items: [ "The controls hint at the bottom of the screen now says Horde attack (click a slime and your horde goes for it) instead of the old Send partner." ] },
    { id: "b171", when: "Dec 4", title: "Spring cleaning", items: [ "Behind-the-scenes tidy-up: about 60 picture files that were exact copies are gone, so the game is about 2 MB smaller to download.", "Nothing looks or plays any different." ] },
    { id: "b170", when: "Dec 4", title: "Happiness is gone", items: [ "No more happiness or mood: the Joy bar is gone, and nothing makes your slime happier or sadder.", "Morphing no longer needs happiness: just level, health and each route's other goals.", "The miserable-slime morph routes are gone with it." ] },
    { id: "b169", when: "Dec 4", title: "Food fully cleared out", items: [ "Every last bit of the food system is gone: food, seeds, the garden, hunger and the Eat bar.", "Morphs no longer look at what your slime has eaten, so every morph route can open again." ] },
    { id: "b168", when: "Dec 4", title: "Feeding is gone", items: [ "No more feeding: no food drops, no hunger, no Eat bar and no feed button. Your slime is always full.", "Happiness still counts.", "The Hungry curse, the Full Belly Lab boost and the Lunchbox are gone. Spire chests give Drops instead of food." ] },
    { id: "b167", when: "Dec 4", title: "Easier on a phone", items: [ "On a phone you just steer and pick your cards: your warp (or Emperor ultimate) goes off by itself once it's full and you're in a fight, and your slime eats by itself when it gets hungry.", "Less on the screen: the move bar, the food bag and the FEED button are gone on phones (moves already fire by themselves).", "Smoother: phones draw at a slightly lower resolution (pixel art doesn't need more), drop detail sooner if frames slow down, and use fewer particles.", "The turf war win screen closes by itself sooner on a phone, and a tap closes it." ] },
    { id: "b166", when: "Dec 4", title: "No more rival; the infected spread", items: [ "The rival (another tamer and slime roaming the map) is gone, with its badges, items, trophies and Trophy Room.", "Infected slimes stay: purple, aggressive towards everything, growing into bigger forms as they kill.", "Once one grows to King size it spreads its sickness: its bite can pass it on, and every so often it puffs out a cloud of spores that infects a wild slime nearby." ] },
    { id: "b165", when: "Dec 4", title: "Master a move", items: [ "Take a move all the way to level 25 and it's Mastered: it fires one more shot and its area (blasts, swipes, beams, auras) is 30% bigger.", "The card tells you when the next pick will master it, and a Mastered move gets a gold frame on your move bar." ] },
    { id: "b164", when: "Dec 4", title: "Moves top out at 25", items: [ "A move now goes up to level 25 (not 99). Maxed, it hits about 1.9 times as hard as at level 10 and comes round about a third sooner." ] },
    { id: "b163", when: "Dec 4", title: "No ceilings", items: [ "Moves no longer stop at level 10: keep picking the same one and it goes all the way to 99. Every level past 10 adds 6% power and makes it come round sooner (up to a bit over twice as often).", "Its card shows POWER and SPEED once it's past 10, and the skill list marks it with a star.", "Enemies have no cap on how far they grow from their kills: every level they gain raises a stat. Passives keep their own limits." ] },
    { id: "b162", when: "Dec 4", title: "Enemies grow from their kills", items: [ "Any enemy that knocks something out (your slime, a slime in your horde, another wild slime, a Night Siege egg) earns XP. Enough, and it levels up and raises a stat, with the same lucky tiers as yours.", "It leans to what suits it: Bolters sharpen their aim, Guards toughen up, brutes hit harder, quick little slimes get quicker. A lucky one can land critical hits on you.", "Its moves come round faster as it grows. Gold chevrons over its health bar show how much it has grown; red means it's grown a lot." ] },
    { id: "b161", when: "Dec 4", title: "Lucky stat picks", items: [ "Each stat on a level-up rolls its own tier: mostly +1, sometimes +2 (Good), now and then +3 (Rare), and once in a while +4 (Jackpot), which shines.", "The base level badges are job level badges now: reach job level 15, 35 and 60." ] },
    { id: "b160", when: "Dec 4", title: "Stats come with your level-ups", items: [ "No more separate base level and status points. Every level-up now shows four stats under the skill cards, picked at random: click one (or press 4 to 7) and it goes up.", "Which stats come up changes every time, so your build won't always go the way you plan.", "Sometimes a horde slot comes up instead of a stat (horde slots used to cost status points).", "Press T to see your stats. A Clear Slime gets 3 bonus picks when it takes its element." ] },
    { id: "b159", when: "Dec 4", title: "Ooze through your own walls", items: [ "Your slime still goes through your own goo walls at full speed, but now it looks like it: it squashes down, sinks into the goo and blorps out the other side with a splash in the wall's colour.", "A goo wall turns see-through when your slime is just behind it, so you never lose sight of yourself." ] },
    { id: "b158", when: "Dec 4", title: "Walls are a choice, not a lock", items: [ "Each goo wall costs 1 more goo for every wall already standing: the first is 3, a full ring is 102 (about five good days).", "Dawn only patches a wall up a third of the way now; it used to make every wall good as new for free.", "Guards smash walls three times as hard and Ironbeards half again; Bolters shoot over them. Walls buy you time, they don't make you safe.", "Kills still speed up goo, a little less than before." ] },
    { id: "b157", when: "Dec 4", title: "Goo comes faster while you fight", items: [ "Every dwarf you knock out speeds up your goo. Keep the kills coming and it pours in; stop, and after a couple of seconds it slows back down to a trickle.", "The goo counter shows how fast it's coming in (+1 every so many seconds) and glows green while you're on a roll." ] },
    { id: "b156", when: "Dec 4", title: "Goo walls", items: [ "Night Siege's wooden fences are now goo walls: lumpy mounds in your element's colour (slime green while you're still Clear).", "You build them with goo instead of wood. Dwarves drop none: goo builds up by itself while your castle stands, faster the more nights you've held, with a bit extra every dawn.", "Walls cost goo only, no Drops." ] },
    { id: "b155", when: "Dec 4", title: "Bolters keep their distance", items: [ "Bolters never come up close now: they stand back about two slime-lengths and shoot, at you and at the eggs.", "Their bolts fly over fences, so you have to go out and deal with them.", "Bumping into one doesn't hurt you any more: all their damage is from bolts." ] },
    { id: "b154", when: "Dec 4", title: "A castle you can't walk through", items: [ "Night Siege's castle is a solid building now: dwarves (and you) walk round it, and can only get at the eggs from the sides and the front.", "Anything behind the castle is hidden by it, and anything in front of it covers it. When your slime goes round the back, the castle turns see-through so you never lose yourself." ] },
    { id: "b153", when: "Dec 4", title: "Dwarves storm Night Siege", items: [ "No more slimes in Night Siege: dwarves are coming for your castle. They have no element, so nothing is strong or weak against them, but your burns, freezes and the rest still work on them.", "Ironbeard swings an axe up close, throws it from further off, and from night 2 spins it round when you crowd him.", "Bolter keeps his distance and shoots crossbow bolts; from night 3 he fires three at once.", "Guard is slow and tough: he smashes up close and slams the ground under you, holding you in place.", "They get tougher every night and more of them come. By day a few scouts come at you, so you can still level up.", "Flyer night is now Crossbow night: nothing but Bolters." ] },
    { id: "b152", when: "Dec 4", title: "Night Siege: your own castle", items: [ "Night Siege starts by asking you to pick your element: there's no soaking up slimes out there.", "The nest is now a castle, built of your element: red brick for fire, watery for water, frozen for ice, lava for magma, and so on. Plain stone while you're still Clear.", "The eggs sit in the castle's courtyard, and its health bar is all of them added up." ] },
    { id: "b151", when: "Dec 4", title: "Soaking takes 20", items: [ "A Clear Slime now needs to knock out 20 slimes of an element (up from 10) before it can become it." ] },
    { id: "b150", when: "Dec 4", title: "Clear Slime soaks up its element", items: [ "A Clear Slime picks up an element by knocking out slimes of it: 10 of an element and you can become it.", "Say Not now to keep soaking. Press Z (or tap the Soaked chip) any time to pick from what you've earned.", "Partner elements count for the base (ice counts for water, magma for fire).", "Still Clear at level 10? You're offered what you soaked up most." ] },
    { id: "b149", when: "Dec 4", title: "Paid slimes are yours only", items: [ "Gold, gummy and metal slimes no longer turn up in the wild: only the players who own them have them." ] },
    { id: "b148", when: "Dec 4", title: "Slimes eat", items: [ "A slime holds as many bits as fit in its body: a baby one or two, a big slime up to ten.", "It slowly eats them: they crumble away inside it, pixel by pixel." ] },
    { id: "b147", when: "Dec 4", title: "Detailed debris", items: [ "The leaves, sticks, bones and shells your slime slurps up are proper little pixel drawings now, and they turn slowly as they float inside." ] },
    { id: "b146", when: "Dec 4", title: "Weather powers", items: [ "Thunderstorms power up lightning slimes, rain water slimes, winter ice slimes and summer fire slimes.", "Slimes slurp up leaves, pebbles and twigs they roll over, and you can see them floating inside." ] },
    { id: "b145", when: "Dec 4", title: "A living slime world", items: [ "Slimes leave goo trails of their element: fire scorches, ice frosts, poison oozes.", "Grass flattens under you and springs back; puddles ripple.", "The land round your home turns to its element and spreads as the home grows.", "Wild herds play together, and scatter when something big comes near." ] },
    { id: "b144", when: "Dec 3", title: "Element ultimates", items: [ "Every Emperor's ultimate now comes from its element: thirteen of them, each with its own look, its own power and its own lasting mark on the map.", "Gummy, Gold and Metal have brand new ones: Sugar Rain, Jackpot and Steam Hammer." ] },
    { id: "b143", when: "Dec 3", title: "Life in the background", items: [ "Little slimes chase each other across the hills behind the main menu.", "A home on the far ridge grows from a goo hut to a castle, then sinks and comes back in another element." ] },
    { id: "b142", when: "Dec 3", title: "Slimy menus", items: [ "Every menu is made of goo now: dripping goo boxes, jelly buttons that jiggle, bubbles rising inside.", "What's new opens again." ] },
    { id: "b141", when: "Dec 3", title: "Checkup", items: [ "Faster with big crowds, 6.7 MB smaller, small phones and tablets laid out better, and the last Ranch leftovers cleared." ] },
    { id: "b140", when: "Dec 3", title: "Level headphones", items: [ "Headphones sit level on Iron Haul." ] },
    { id: "b139", when: "Dec 3", title: "Metal headphones", items: [ "Headphones sit snug on Iron Haul and Rust Engine." ] },
    { id: "b138", when: "Dec 3", title: "Headband fit", items: [ "The ninja headband wraps the whole slime; headphones hug the metal slimes." ] },
    { id: "b137", when: "Dec 3", title: "Shades fit", items: [ "Shades and the ninja headband fit wide slimes and sit level." ] },
    { id: "b136", when: "Dec 3", title: "Headphones fit", items: [ "Headphones now fit wide slimes: a cup on each side, the band across the top." ] },
    { id: "b135", when: "Dec 3", title: "Better fit", items: [ "Hats and glasses now sit right on slimes with things floating over their heads, like the Goldies." ] },
    { id: "b134", when: "Dec 3", title: "Accessories", items: [ "Twelve things your slime can wear: hats, shades, wings, a halo, a rain cloud and more, in the Shop." ] },
    { id: "b133", when: "Dec 3", title: "Paid slime homes", items: [ "Gummy gets a wobbly jello castle, Gold a casino of gold, Metal a steampunk fortress with gears and smokestacks." ] },
    { id: "b132", when: "Dec 3", title: "Your home, your element", items: [ "Your home is built of your slime's element and changes when it branches: watery to frozen, fiery to molten, and more." ] },
    { id: "b131", when: "Dec 3", title: "Element homes", items: [ "Jelly Plains gets a windmill farmhouse, Circuit City crackles with lightning, Dry Crust bakes in the heat." ] },
    { id: "b130", when: "Dec 3", title: "Gold slime", items: [ "The Gold slime is in: a paid egg, Midas or Jackpot, every Goldie bobbing and hopping. The old Ranch code is cleared out." ] },
    { id: "b129", when: "Dec 3", title: "Biome homes", items: [ "Each biome's home is built of its own stuff: lava, ice, logs, sludge, gloom and sandstone." ] },
    { id: "b128", when: "Dec 3", title: "Your home grows", items: [ "Buy goo walls, turrets, guards and land for your home. It grows from a slime hut to a house, a fortress and a castle." ] },
    { id: "b127", when: "Dec 3", title: "Chests", items: [ "Crates on the map cost Drops now, more each time, and hold items that stack for the run." ] },
    { id: "b126", when: "Dec 3", title: "Ranch and Hatchery removed", items: [ "The Ranch and Hatchery are gone. Feed your slime anywhere with F; open locked eggs in runs or with Element Seeds." ] },
    { id: "b125", when: "Dec 3", title: "Casino slots", items: [ "The Slot Machine is a proper casino machine now: red velvet, gold trim, chasing lights, a lever." ] },
    { id: "b124", when: "Dec 3", title: "Small slots", items: [ "The Slot Machine sits small, just over your slime's head; JACKPOT! still goes up top." ] },
    { id: "b123", when: "Dec 3", title: "Big wins", items: [ "Jackpot moves cost more Drops, and a Slot Machine win is huge now: coins rain across the screen, JACKPOT! across the top." ] },
    { id: "b122", when: "Dec 3", title: "Slot Machine", items: [ "Jackpot Gold spends Drops: a Slot Machine with real combos, and Big Investment, a hit that grows with the Drops you sink into it." ] },
    { id: "b121", when: "Dec 3", title: "Coin Torrent", items: [ "Gold's Gilding Ray is now Coin Torrent: a roaring stream of gold coins." ] },
    { id: "b120", when: "Dec 3", title: "Gold moves", items: [ "Gold has its 19 moves. Midas gilds enemies to a crawl; Jackpot rolls its luck every hit, sometimes JACKPOT. See them in the moves gallery." ] },
    { id: "b119", when: "Dec 3", title: "Gummy hatching", items: [ "A Gummy hatches as its bare core, and its gel wells up out of the ground round it." ] },
    { id: "b118", when: "Dec 3", title: "Gummy Slime", items: [ "The jiggly Gummy line is in, behind a paywall, with a see-through Gummy Egg. Sweet or Sour at its first fork." ] },
    { id: "b117", when: "Dec 3", title: "Sweet and Sour", items: [ "Sour Gummy hits harder and takes hits better; Sweet is softer, but its heals and power-ups now reach friends near you too." ] },
    { id: "b115", when: "Dec 3", title: "Horde cap", items: [ "Most slimes lead up to 3 horde slots, 4 with Room for More. Gummy leads a real crowd, and only a Sweet Gummy can lead an Emperor." ] },
    { id: "b114", when: "Dec 3", title: "Gummy moves", items: [ "Gummy's 19 moves are made. Sweet heals and powers up your horde; Sour fizzes enemies. See them in the moves gallery." ] },
    { id: "b113", when: "Dec 3", title: "Metal polish", items: [ "Quad Exhaust is rounder and the biggest. Metal eyes glow like embers and the stacks smoke harder when it moves or attacks." ] },
    { id: "b112", when: "Dec 3", title: "Metal Slime", items: [ "The Metal line is in: six stages from Chrome Drop to Quad Exhaust. It is a paid egg, shown as a silhouette in the egg picker." ] },
    { id: "b111", when: "Dec 3", title: "Move sounds", items: [ "Every move now sounds like its element: water drips, ice snaps, fire crackles, lightning zaps, Metal clangs and backfires." ] },
    { id: "b110", when: "Dec 3", title: "Metal moves", items: [ "Metal's 19 moves are made: an Exhaust side that smokes enemies and a Rust side that corrodes them, each with its own effects." ] },
    { id: "b109", when: "Dec 3", title: "Element Seeds", items: [ "Buy a seed in the Lab with Goo Coins to start a run as an element whose egg you have not opened yet." ] },
    { id: "b108", when: "Dec 2", title: "Versus and Duel on hold",
      items: [ "Versus and Duel are off the menu for now while they are reworked." ] },
    { id: "b107", when: "Dec 2", title: "Magma and Poison Eggs",
      items: [ "New Magma and Poison Eggs, each with its own line of slimes.", "Turn to Magma or Poison at your Baron morph to open them." ] },
    { id: "b106", when: "Dec 2", title: "Fire melts ice bridges",
      items: [ "A fire or magma slime that steps on an ice bridge melts it and falls in, then climbs out on the bank." ] },
    { id: "b105", when: "Dec 2", title: "Crossing, for everyone",
      items: [ "Water and wind followers cross water; ice followers freeze a bridge the rest of your horde can follow over.", "Fire and magma slimes walk on lava, and it no longer burns them." ] },
    { id: "b104", when: "Dec 2", title: "Status effects",
      items: [ "Stronger moves burn, freeze and poison more often, and spread it to the slimes around: one big ice hit can freeze five.", "Lightning arcs from slime to slime, poison stacks, and wild slimes' moves can now burn, freeze or shock you too." ] },
    { id: "b103", when: "Dec 2", title: "Element branches and Magma",
      items: [ "At level 5 you pick Fire, Water, Earth, Wind or Light. At your Baron morph you double down or turn: Magma, Ice, Poison, Lightning or Dark.", "Every element plays differently: fire is fast, magma slow and crushing, earth tough, wind quick." ] },
    { id: "b102", when: "Dec 2", title: "Horde tuning",
      items: [ "Horde slots are cheaper, and followers are tougher and hit harder.", "A badly hurt follower now falls back to your side to mend, then goes back in." ] },
    { id: "b101", when: "Dec 2", title: "Your move tree, drawn",
      items: [ "The skills window draws your element's moves as a tree: gold for yours, green for open, crossed out for closed.", "Poison's ten newest moves each have their own look." ] },
    { id: "b100", when: "Dec 2", title: "Wild slimes fight back",
      items: [ "Wild slimes now use their element's moves on you: shots to sidestep, and rings and marks to step out of.", "Fire hurts ice slimes more; the bigger the slime, the bigger its move." ] },
    { id: "b99", when: "Dec 2", title: "One egg per element",
      items: [ "The picker has one egg per element. Fire, Wind, Lightning, Light and Earth each hatch one of several slimes at random.", "Each of those leans its own way: Tough, Quick, Fierce, Keen, Hardy or Nimble." ] },
    { id: "b98", when: "Dec 2", title: "Eggs show their element",
      items: [ "Every egg is redrawn in its element's colours and marks, and named for it: Fire Egg, Water Egg and so on.", "The Clear Egg is see-through, with the slime's shadow inside." ] },
    { id: "b97", when: "Dec 2", title: "Eggs are earned",
      items: [ "The Clear Egg is the only egg you start with.", "Take an element at level 5 and that slime's egg opens for good, plus 3 bonus status points." ] },
    { id: "b96", when: "Dec 2", title: "You start as a Clear Slime",
      items: [ "No more egg pick: every run starts as a see-through Clear Slime with no element.", "At level 5 you choose your element and become a slime of it." ] },
    { id: "b95", when: "Dec 2", title: "The hop, redrawn",
      items: [ "Every slime has twice the walking frames: it gathers, springs, hangs, lands and wobbles.", "Your slime starts each move from a crouch and finishes its hop when you stop." ] },
    { id: "b94", when: "Dec 2", title: "Slimes hop",
      items: [ "Slimes now hop as they move: crouch, spring, stretch and land.", "Giant slimes heave and roll instead." ] },
    { id: "b93", when: "Dec 2", title: "Crossing water",
      items: [ "Water slimes swim across open water.", "Ice slimes freeze the water where they walk.", "Wind slimes leap over it when you steer at it." ] },
    { id: "b92", when: "Dec 2", title: "You are the slime at the ranch too",
      items: [ "At the Slime Ranch you now move your slime directly, as you do everywhere else." ] },
    { id: "b91", when: "Dec 2", title: "Outfits gone",
      items: [ "The hologram's outfits are out of the Cabinet, along with the last mentions of a projection." ] },
    { id: "b90", when: "Dec 2", title: "Send the horde",
      items: [ "Click (or tap) a wild slime and your whole horde goes for it. With nothing picked, they guard you as before." ] },
    { id: "b89", when: "Dec 2", title: "You are the slime, in words too",
      items: [ "The game's text no longer talks about a keeper and a partner. It is you, your slime, other players and rivals." ] },
    { id: "b87", when: "Dec 1", title: "Out of the shell",
      items: [ "You hatch straight away: one second as an egg, not eight. The same when you come back after falling." ] },
    { id: "b86", when: "Dec 1", title: "The Shop",
      items: [
        "A <b>Shop</b> button on the front screen, with two shelves: Accessories (hats, glasses and the like) and Skins (a whole new look).",
        "Both shelves are empty for now. What you buy will be looks only."
      ] },
    { id: "b84", when: "Dec 1", title: "Juicier slimes",
      items: [
        "<b>Every slime is redrawn</b> with twice the pixels and lit like jelly: eight shades of its colour, a soft shine, light glowing through, a softer outline.",
        "The crown is finer too: more points, bigger gems and pearls on the large ones. Faces are unchanged."
      ] },
    { id: "b83", when: "Dec 1", title: "A crown that fits",
      items: [
        "The Crowned slimes' crown is redrawn and now sits on the head properly: it rides every bounce, leans with the slime and settles a beat behind.",
        "It is the first hat. Any slime can wear one the same way."
      ] },
    { id: "b82", when: "Dec 1", title: "You are the slime",
      items: [
        "<b>No more hologram.</b> You don't lead a slime around any more: you are the slime. Your stick moves it directly.",
        "Your moves still aim and fire on their own. Clicking a slime aims at it; it no longer sends you walking.",
        "The projection is gone from the menus too, and there is nothing to pick before a run but your egg."
      ] },
    { id: "b81", when: "Dec 1", title: "Wild hordes",
      items: [
        "<b>Wild hordes roam the land.</b> A band of 6 to 10 wild slimes, red pennants over their heads, walking together.",
        "Get close or hit one and the whole band comes for you. Lose them for a few seconds and they gather up and roam on.",
        "Beat the last one for a pile of Drops and XP. With room in your own horde, you can recruit from them like any other slime."
      ] },
    { id: "b80", when: "Dec 1", title: "The horde",
      items: [
        "<b>Gather a horde.</b> In the Status window (T), spend status points on a horde slot instead of a stat. With room free, a wild slime you beat stays down: walk up, press E, and it follows you and fights.",
        "Small slimes take 1 slot, a Knight 2, bigger ones more. Nothing above your partner's rank, no bosses, no Crowned slimes.",
        "Wild slimes fight back at your horde. One that falls is gone, and its room is free for the next.",
        "New level-up cards once you hold a slot: Small Fry, Big Bruisers, Thick Skins, Room for More.",
        "This replaces the old catching (the count, the 6% try, the single companion)."
      ] },
    { id: "b79", when: "Dec 1", title: "No more Memories screen",
      items: [
        "The Memories screen (the old Vault) is gone from the menu.",
        "A partner that reaches Baron or beyond still gives the next egg of its line a head start; the egg picker shows it."
      ] },
    { id: "b78", when: "Dec 1", title: "Lighter pockets",
      items: [
        "The Slimepedia and the Discoveries tile are gone.",
        "A slime you catch fights beside you for that run only; it no longer comes with you into the next one. The Vault is now called Memories."
      ] },
    { id: "b74", when: "Dec 1", title: "Nine colours",
      items: [ "The Slime Time name plate is now in all nine slime colours, fat and glossy: one letter for each element." ] },
    { id: "b73", when: "Dec 1", title: "A new front door",
      items: [
        "Slime Time has a new name plate: big, dripping slime letters.",
        "The front screen has a slime wandering about instead of the egg. Give it a poke."
      ] },
    { id: "b72", when: "Dec 1", title: "Moves by element",
      items: [
        "Your moves now come from your slime's element. You start with Plain Spurt and one move of your element.",
        "At Job level 10, 20 and 30 a fork opens: pick one move and the others close. Each pick decides what the next fork offers, so two slimes of the same element rarely end up alike.",
        "Poison slimes have ten new moves."
      ] },
    { id: "b71", when: "Dec 1", title: "Sherbet slimes",
      items: [
        "Now and then a wild slime turns up as a sherbet swirl: orange, raspberry, lime and cream, swaying around inside it.",
        "Every family of slimes now keeps the same eyes and mouth as it grows, so you can tell the lines apart by their faces."
      ] },
    { id: "b70", when: "Dec 1", title: "Dots and stars",
      items: [
        "Sprouts now have plain black dots for eyes, and some of the big slimes have black stars for eyes."
      ] },
    { id: "b69", when: "Dec 1", title: "New faces",
      items: [
        "Slimes have new faces: plain dark, narrow, angry or glowing eyes, and a flat line, a dot, fangs, a jagged mouth or no mouth at all. No more smiles."
      ] },
    { id: "b68", when: "Dec 1", title: "Crowned slimes blob along",
      items: [
        "Crowned slimes now gather up and surge forward instead of sliding, their crown stays on their head as they go, and they are a little smaller."
      ] },
    { id: "b67", when: "Dec 1", title: "Sharper big slimes",
      items: [
        "Every big slime has been redrawn with four times the pixels: smooth curves, a thin clean outline and a proper shine, instead of chunky blocks."
      ] },
    { id: "b66", when: "Dec 1", title: "Crowned slimes",
      items: [
        "Really big slimes wearing crowns now roam the land. They mind their own business until you get close or hit one, and they pay well when beaten.",
        "Look for the gold diamond on the minimap."
      ] },
    { id: "b65", when: "Dec 1", title: "Goo",
      items: [
        "What runs pay and eggs eat is now called goo. Data Chips are Goo Chips, and data caches are goo caches."
      ] },
    { id: "b64", when: "Dec 1", title: "The Gloom",
      items: [
        "The dark land that spreads from rifts is now called the Gloom.",
        "A last tidy-up of names behind the scenes. Nothing about how the game plays has changed."
      ] },
    { id: "b63", when: "Dec 1", title: "A fresh start",
      items: [
        "Slime Time starts fresh: progress and leaderboards from the old version are cleared for everyone. Your username and password still work.",
        "The last old names inside the game are gone. Nothing about how the game plays has changed.",
        "Lobby bots no longer ask for a slime that does not exist."
      ] },
    { id: "b62", when: "Dec 1", title: "Housekeeping",
      items: [
        "The skill group once called Claws is now Swipes.",
        "Behind the scenes, the game's picture files and folders now carry slime names. Nothing you see or play changes."
      ] },
    { id: "b61", when: "Dec 1", title: "Every egg its own colour",
      items: [
        "Each of the 22 eggs now has a colour no other egg has, so you can tell them apart at a glance. The fire starter's egg stays orange and the ice starter's stays blue."
      ] },
    { id: "b60", when: "Dec 1", title: "One egg for each Sprout",
      items: [
        "There are now exactly 22 eggs, one for each Sprout. Every line has a single egg of its own, with its own pattern, in the colours of the slime inside.",
        "The random egg and a Hatchery mystery egg show one of those 22 instead of a design of their own."
      ] },
    { id: "b59", when: "Dec 1", title: "New eggs, new scenery, and Old Glop",
      items: [
        "Every egg has been redrawn on a new shell shape, in the colours of the slime that hatches from it.",
        "The Mire has new things lying about: tall jelly jars, mushroom lamps, goo barrels, a giant snail shell, signposts and lantern posts with rope lines.",
        "Gloom Pylons are now crooked dark tusks with purple goo running down them and a gloom orb in the hook. Thorn knots, gloom horns and standing pools mark the gloom's land.",
        "Old Glop has his own look: a mossy old slime with white brows and a moustache.",
        "The app icon is a slime now."
      ] },
    { id: "b58", when: "Dec 1", title: "New names for every move",
      items: [
        "All 646 moves have new names: an element word and a shape word, like Ember Lob, Rime Puddle or Umbra Skitter.",
        "Each move's description now says plainly what your slime does and what the hit does: slows, burns, knocks back, passes through.",
        "The moves themselves are unchanged: same damage, same effects, same look, and the same ones you already learned."
      ] },
    { id: "b57", when: "Dec 1", title: "New names for everything",
      items: [
        "Every slime has its own name now. Each family shares a root and the ending shows its rank: Plubi, Plubin, Plub, Plubar, Pluboom, Pluborus.",
        "Growing into the next form is called morphing. The ranks are Sprout, Squire, Knight, Baron, King and Emperor.",
        "You are a Keeper, your guide is Old Glop, your device is the Slimepod, menu money is Goo Coins and money in a run is Drops.",
        "The types are Pure, Wild and Blight (Pure beats Blight, Blight beats Wild, Wild beats Pure). The world is the Mire, the farm is the Slime Ranch, and the towers are Gloom Pylons.",
        "Nothing about how the game plays has changed, and your saved progress is untouched."
      ] },
    { id: "b56", when: "Dec 1", title: "Slime Time: every creature is now a slime",
      items: [
        "The game has a new name: Slime Time.",
        "Every creature is now an original slime. Colour shows its element, size shows its stage (tiny Sprouts and Squires, standard Knights, giant Barons and up), and the later the stage, the more you can see inside it, up to a glowing core.",
        "No two meetings look quite the same: some slimes are solid and some are see-through, and some have drops floating inside them that drift as they move.",
        "Names, moves and everything else play exactly as before. Only the creature art and the game's name changed in this update."
      ] },
    { id: "b55", when: "Nov 30", title: "A smaller egg on the menu",
      items: [
        "The egg on the main menu is a little smaller, so it sits more naturally with your keeper and the sprout slimes."
      ] },
    { id: "b54", when: "Nov 30", title: "A tidier main menu",
      items: [
        "On a computer screen, the four modes are now banners down the left, Hatchery, Eggs and Discoveries sit down the right, and the menu buttons are in a dock at the bottom.",
        "Your egg, your keeper and the sprout slimes now stand in the open middle, where you can see them, instead of behind the buttons."
      ] },
    { id: "b53", when: "Nov 30", title: "The season 1 phone booth",
      items: [
        "The phone booths now match the ones from the old reference art: an orange roof, thin silver posts, glass you can see right through, and the green payphone on a post inside, with its directory board and a blue phone book on the shelf."
      ] },
    { id: "b52", when: "Nov 30", title: "Real phone booths",
      items: [
        "The phone booths in the biomes now look like the real ones from the beach in the anime: a glass booth with a silver frame, a white roof with the green phone sign, and a lime-green payphone inside with its phone book.",
        "The snowed-in and sunken booths got the same new look."
      ] },
    { id: "b51", when: "Nov 30", title: "No more giant hologram",
      items: [
        "Fixed: starting a new run after an earlier one could make your keeper hologram as big as the screen, slowly shrinking back to normal. It's the right size from the start now."
      ] },
    { id: "b50", when: "Nov 30", title: "A bigger, brighter Hatchery",
      items: [
        "The Hatchery now fills the whole screen: your slime on the left, its care in the middle, your goo and bloodline on the right.",
        "Feed, Treat, Clean, Play, Train and Sleep are big, colourful buttons with pictures, and Hunger, Mood, Energy and Mess are easy-to-read cards.",
        "Everything on the screen is a bit bigger and rounder. On a phone, the care buttons come right under your slime."
      ] },
    { id: "b49", when: "Nov 30", title: "Release tidy-up",
      items: [
        "On phones, the run timer now sits under the minimap, and the Home and Last Stand boxes are slimmer, so nothing covers the Warp button. Your war orders are in the menu's war map.",
        "Behind-the-scenes clean-up for the release: old leftover files removed, and everything checked again."
      ] },
    { id: "b48", when: "Nov 30", title: "Only your own home puts you out",
      items: [
        "In One Life, Ranked or Weekly with friends, when a home falls only the players of that home are out. Everyone else plays on.",
        "If you're out, you watch your friends finish the run (left / right to switch). You can't be revived, because there's no home to come back to.",
        "Playing alone, losing your home still ends the run. If the last home with someone in it falls, the run ends."
      ] },
    { id: "b47", when: "Nov 30", title: "Everyone picks their own home online",
      items: [
        "Playing online, each player now picks <b>their own home</b> in the room, with the new <b>YOUR HOME</b> arrows under your Egg. Pick the same biome as a friend to share a home, or a different one to have your own.",
        "Everyone's pick shows in a coloured tag under their name in the room, so you can see who's which before the game starts.",
        "Each home has its own guards and its own raids. Your team's homes never raid each other, and nobody's guards fight the team. A friend's home under attack shows on your map.",
        "In One Life, Ranked or Weekly, only <b>your own</b> home falling puts you out (see the next update)."
      ] },
    { id: "b46", when: "Nov 30", title: "Your home biome",
      items: [
        "On the setup screen, pick <b>your home</b>: one of the eight biomes, or go <b>Freelance</b>.",
        "You start at your side's <b>home</b> and fight for its land. While your home stands, a fallen partner starts over there (even alone in Open World). If it falls, there are no more restarts and the ranch is gone. In a one-life run, losing your home ends it.",
        "<b>The war comes to you:</b> from five minutes in, the biome pushing hardest on your land sends raids at your home, bigger as the run goes on, with captains later. A couple of your side's slimes stand guard, and you can <b>station your Hatchery slimes</b> there too.",
        "<b>Your land powers you:</b> on your side's land your partner hits harder and earns more XP. Deep in enemy land it's weaker.",
        "Your partner can only reach <b>King</b> and <b>Emperor</b> once your side holds more land round your home than it started with.",
        "The boards now score the land your side holds, minute by minute.",
        "<b>Freelance</b>: no home, no side, every biome against you, and more XP and Drops for everything you beat."
      ] },
    { id: "b45", when: "Nov 30", title: "The Hatchery comes alive",
      items: [
        "Once an egg hatches, it has <b>needs</b>: hunger, mood, energy and mess. They change in real time, even while you're away. Tuck it in before you go: it sleeps until it gets hungry.",
        "Look after it with the buttons under it: <b>Feed, Treat, Clean, Play, Train, Sleep</b>. Leaving a need at the bottom is a care mistake (nothing ever dies).",
        "How you raise it gives it a <b>personality</b> (Brave, Gentle, Lazy, Smart, Cheerful or Grumpy) that changes how it fights in a run. What you <b>train</b> comes with it as stat points.",
        "How well you look after it changes what it morphs into, and a slime raised really well can become something it never could in a run.",
        "Runs bring home <b>treats</b> from the biomes you spend time in, and the more land your side holds, the more goo a run pays. A treat pulls its growth toward that biome.",
        "<b>Visitors</b> from the biomes sometimes stop by after a run with a gift, a trade, an egg or a challenge.",
        "Raise one to Baron and you can <b>retire</b> it to the <b>Hall of Fame</b>: its line gets stronger, and every run pays a bit more data."
      ] },
    { id: "b44", when: "Nov 30", title: "Report a bug, and this tab",
      items: [
        "Something broke? Press <b>Report a bug</b> (on the pause screen, after a run, at the bottom of this window, or F8). Say what happened, and the game sends along what it was doing.",
        "This <b>What's new</b> tab: every update, in plain words. The dot on the button means there's one you haven't read."
      ] },
    { id: "b43", when: "Nov 30", title: "Easier on a phone",
      items: [
        "A <b>simple HUD</b> and a <b>battery saver</b> are on by default. Switch either one in the ☰ menu.",
        "Bigger thumb buttons. Slimepod, Emotes and the War map are in the ☰ menu.",
        "Play sideways: held upright, the game asks you to turn the phone.",
        "A few tips the first time you play on a phone.",
        "<b>Get the app</b> on the main screen puts Slime Time on your home screen, full screen like an app."
      ] },
    { id: "b42", when: "Nov 30", title: "A real Slimepod",
      items: [
        "Open <b>SLIMEPOD</b> on the main screen, or the Status screen (T) in a run.",
        "Put parts in its sockets for buffs: Screens, Antennas, Batteries and Card Slots, plus your Sigil Pieces. Swap them any time, even mid-run.",
        "Parts drop from bosses, biome lords, big slimes, pylon chests and rivals.",
        "Better models with more sockets come with Keeper Rank: the Pod Mk II at 5, the Pod Mk III at 12, the Pod Mk IV at 25."
      ] },
    { id: "b41", when: "Nov 30", title: "Daily quests, the Slimepedia, curses and more",
      items: [
        "<b>Daily</b>: a Goo Coin gift for every day you play (bigger each day in a row) and three small quests a day.",
        "<b>Slimepedia</b>: every slime you've seen, beaten, caught and raised. Filling pages pays Goo Coins.",
        "<b>Outfits</b> for your keeper and sigil-coloured <b>Slimepods</b>, earned with badges. Wear them from the Cabinet.",
        "<b>Curses</b> on the setup screen: make a run harder on purpose for more rank XP and Goo Coins.",
        "<b>Emotes</b>: tap C to point, hold C for the wheel (controller: hold View). Great with friends.",
        "The pause screen shows everything about your run in one place.",
        "Menus work with a controller everywhere."
      ] },
    { id: "b40", when: "Nov 29", title: "Slimepod level-up cards, graphics help, a Windows app",
      items: [
        "Level-up cards look like little Slimepods.",
        "If the game isn't using your graphics card, a window shows how to switch it on (the <b>Graphics</b> button).",
        "Slime Time for Windows: the <b>Download app</b> button on the main screen."
      ] },
    { id: "b39", when: "Nov 29", title: "The Mire looks the part",
      items: [
        "Phone booths, power lines, gears and other odd things from the anime are scattered through the biomes.",
        "The summoning pylons look like 02's Gloom Pylons.",
        "New music in the spirit of the old reference art, different for each biome, with boss themes.",
        "Morphing plays a full animation (nothing can hurt you while it plays).",
        "XP drops are glowing shards of data."
      ] },
    { id: "b38", when: "Nov 28", title: "Every biome fights every other",
      items: [
        "Wild slimes fight any slimes from another biome, and infected ones fight everyone.",
        "Constant war at the borders between biomes.",
        "A smarter rival that takes on bosses it can beat and avoids the ones it can't."
      ] }
  ];
  var KEY = "dbh_news_seen";
  function seen() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function unread() { return seen() !== NEWS[0].id; }
  function paint() { var d = document.getElementById("hub-news-dot"); if (d) d.hidden = !unread(); }
  function open() {
    var old = document.getElementById("news-box"); if (old) old.remove();
    var box = document.createElement("div"); box.className = "profile-overlay"; box.id = "news-box";
    var last = seen(), h = "<div class='profile-box news-card'><button type='button' class='profile-x' id='news-x' aria-label='Close'>&times;</button><h2>What's new</h2><div class='news-list'>", newOnes = true;
    NEWS.forEach(function (n) {
      if (n.id === last) newOnes = false;
      h += "<section class='news-item" + (newOnes && last ? " is-new" : "") + "'><header><b>" + n.title + "</b><small>" + n.when + (newOnes && last ? " <i>NEW</i>" : "") + "</small></header><ul>" + (n.items || (n.text ? [n.text] : [])).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></section>";
    });
    h += "</div><div class='news-foot'><span>Found something broken?</span><button type='button' class='btn ghost' id='news-bug'>Report a bug</button></div></div>";
    box.innerHTML = h;
    (document.getElementById("app") || document.body).appendChild(box);
    try { localStorage.setItem(KEY, NEWS[0].id); } catch (e) {}
    paint();
    function close() { box.remove(); document.removeEventListener("keydown", key, true); }
    function key(e) { if (e.key === "Escape") { close(); e.preventDefault(); e.stopPropagation(); } }
    document.addEventListener("keydown", key, true);
    box.querySelector("#news-x").addEventListener("click", close);
    box.querySelector("#news-bug").addEventListener("click", function () { close(); if (D.bugReport) D.bugReport.open(); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
  }
  D.news = { open: open, paint: paint, unread: unread, NEWS: NEWS };
})(typeof window !== "undefined" ? window : this);
