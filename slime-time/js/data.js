/* Slime Time — game data.
 * Add species, evolutions, weapons, and enemies here.
 * See README.md for a walkthrough.
 */
(function (global) {
  "use strict";

  var CARE = {
    /* Dec 4 (Isaac): feeding ("Take the feeding mechanic out entirely") and happiness ("take the happiness out of
     * the game") are both gone. The belly (fullness) is always full and nothing reads it any more. */
    fullnessMax: 100,
    startFullness: 100,
    fullnessDecayPerSec: 0,
    killStreakWindow: 2.6,
    killStreakEvery: 5,
    restQuiet: 320, restAfter: 2.5,
    desperationHpRatio: 0.25,
    desperationDamageOut: 1.55,
    desperationSpeed: 1.28,
    desperationFireRate: 1.4,
    desperationDamageIn: 1.45
  };


  /* Dec 1 (Isaac: "no more hologram... we're going to be the main slime"). You ARE the slime: your stick
   * moves it directly, and there is no projection walking about with a slime trailing after it.
   * Under the bonnet the "keeper" is still the thing your input moves (its position, its Base level and
   * status points, the camera): the slime is simply pinned to it. (Dec 2: the hologram's pictures and the code
   * that drew it are deleted, so turning this off would bring back the old follow rules with nothing to see.) (sprites.js
   * drawKeeper, mission-sim.js _movePartner / _moveKeeper). CPU partners are as before. */
  var DIRECT = { on: true };

  /* Dec 2 (Isaac): how YOUR slime gets over open water, by its element. It happens by itself as you steer at the water.
   *   water      it swims: open water is no wall to it.
   *   ice        the water freezes just where it walks: a patch `r` px round the spot ahead of it, for `sec` seconds.
   *   wind       it leaps: pushed against water, it springs to the nearest shore in that direction, up to `max` px
   *              away, at `speed` px a second, `height` px high at the top; `cd` seconds before the next.
   * Every other element goes round, or uses a ford. Lava and the deep rivers of a few biomes stop everyone but a leaper.
   * mission-sim.js _moveKeeper / _waterWay. */
  /* Dec 2 (Isaac): "the eggs didn't really make sense anymore... we pick clear, a white or see-through one, until
   * we pick our first element... wait till level five before you choose." Every run (but Versus and Duel, which
   * start grown) begins as the same Clear Slime: no element, the plain move only. At `level` it is asked which
   * element to take and becomes a young slime (a Knight) of it. The pools are worked out in egg-lines.js
   * (D.CLEAR.pool): each egg line's Knight, under the Knight's own element. */
  var CLEAR = { on: true, form: "clear", egg: "eggform_clear", line: "clear", level: 5, notModes: { versus: 1, duel: 1 },
                /* Dec 4 (Isaac: "you kill X amount of slimes of that kind... it'll give you a chance whether you want to be
                 * fire... you might have to go search out the specific slime you want to become"): a Clear Slime soaks up
                 * the element of every slime it knocks out (a branch's counts for its base: ice for water, magma for fire...).
                 * `need` of one element and it may become it (asked; "not now" keeps it earned, Z brings the choice back).
                 * No choice by `fallback` level and it is offered what it soaked most of (or any, if nothing). */
                soak: { need: 20, fallback: 10 },
                bonusPoints: 3,     /* status points a Clear Slime gets when it takes its element: its reward for the slower start (an element egg skips those levels) */
                order: ["fire", "water", "earth", "wind", "light"],         /* Dec 2: only the five base elements at level 5; the other five come at the split (BRANCH) */
                names: { fire: "Fire", water: "Water", ice: "Ice", wind: "Wind", earth: "Earth", lightning: "Lightning", light: "Light", dark: "Dark", poison: "Poison", magma: "Magma" } };
  /* Dec 2 (Isaac: "a clear slime could branch... the water one can be water or ice, the nature one nature or poison";
   * "you pick water... then your next branch is you can either double down on water and make it stronger, or
   * become ice instead"; fire's other side is Magma). The split comes at the morph into a Baron, the first one after
   * the element is picked. Staying ("doubling down") gives `devoted`; turning means morphing into a Baron of the
   * other element. Magma is new: fire's moves, on Molten versions of fire's grown slimes (js/branches.js). */
  /* Dec 5 (Isaac: "you pick water... at level five, I want you to be able to choose... two moves, a water move or an ice
   * move. If you pick the water move, you stay water... if you pick ice, you turn into the ice slime... you can only
   * pick ice moves"): `atPick` moves the split to the first level-up cards once the slime has its element (from
   * CLEAR.level): two cards, one move of each side. The other side's move turns it into that element's Knight
   * (CLEAR.pool); its old element's moves go, their points come back. All five pairs; it replaces the Baron split. */
  var BRANCH = { on: true, at: 3, atPick: true, pairs: { fire: "magma", water: "ice", earth: "poison", wind: "lightning", light: "dark" },
                 devoted: { damage: 1.12, hp: 1.12 } };
  /* Dec 2 (Isaac: "really lean on the different stats... fire is faster, magma is slower but its moves hit harder,
   * maybe a different kind of splash"): what each element does to YOUR slime, for the whole run, on top of
   * everything else. hp, speed, damage: multipliers. cd: time between moves (below 1 is faster). magnet: pickup
   * reach. area: how wide bursts, blasts and pools spread. Wild slimes are not changed by this. */
  var ELEMENT_STATS = {
    fire:      { speed: 1.15, cd: 0.88, hp: 0.9,  says: "fast, quick to fire, a little fragile" },
    magma:     { speed: 0.8,  damage: 1.35, hp: 1.25, cd: 1.15, area: 1.45, says: "slow and tough, hits hard, wide blasts" },
    water:     { hp: 1.12, magnet: 1.3, says: "steady, pulls pickups from farther" },
    ice:       { damage: 1.15, speed: 0.95, area: 1.12, says: "hits harder, a little slower" },
    earth:     { hp: 1.3, speed: 0.9, damage: 1.05, says: "very tough, slower" },
    poison:    { cd: 0.85, hp: 1.05, damage: 0.95, says: "fires faster, wears foes down" },
    wind:      { speed: 1.22, hp: 0.85, magnet: 1.3, says: "the fastest, light on health" },
    lightning: { damage: 1.2, cd: 0.9, hp: 0.85, says: "hard and fast hits, fragile" },
    light:     { hp: 1.1, cd: 0.92, magnet: 1.1, says: "sturdy and quick to fire" },
    dark:      { damage: 1.28, hp: 0.9, speed: 1.05, says: "the hardest hits, low health" },
    /* Dec 3 (Isaac: "the sour's got stronger attacks, and maybe it can even take more hits, and the sweet can't, but it
     * can bolster its little guys"): a Gummy's side, once its first fork is picked (gummy-moves.js). Sour is the
     * fighter, Sweet the support. Still inside what the free elements get (magma hits 1.35, earth has 1.3 health). */
    gold:       { hp: 1.0, says: "luck and riches: Midas gilds enemies to a crawl, Jackpot gambles every hit" },
    gummy:      { hp: 1.0, says: "the crowd slime: leads the biggest horde; Sweet looks after it, Sour fights" },
    gummySour:  { damage: 1.15, taken: 0.85, says: "the fighter: hits harder and takes hits better" },
    gummySweet: { damage: 0.9, taken: 1.1, says: "the support: softer, heals and powers up its horde and friends" },
    metal:     { hp: 1.3, speed: 0.85, says: "the toughest, slow; its moves hit hard but fire slowly" }      /* Dec 3: bought, so no better than the free ones (earth is hp 1.3, speed 0.9) */
  };
  /* Dec 2 (Isaac: "make them actually a little bit different, but still make it randomized when you pick the fire
   * egg"): where an element has several slime lines, they share one egg (the picker shows one Fire Egg, not three),
   * the egg hatches one of them at random, and each line leans a different way. Multipliers on the slime's own
   * health, run speed, damage and pickup reach, for the whole run. Handed out in order (egg-lines.js), so the
   * three fire lines are Tough, Quick and Fierce; Earth, with six, gets all of them. One-line elements get none. */
  var FLAVORS = {
    order: ["tough", "quick", "fierce", "keen", "hardy", "nimble"],
    tough:  { name: "Tough",  hp: 1.15, speed: 0.95, says: "more health, a little slower" },
    quick:  { name: "Quick",  speed: 1.12, hp: 0.92, says: "faster, a little less health" },
    fierce: { name: "Fierce", damage: 1.12, hp: 0.92, says: "hits harder, a little less health" },
    keen:   { name: "Keen",   magnet: 1.4, speed: 1.03, says: "pulls in pickups from farther away" },
    hardy:  { name: "Hardy",  hp: 1.08, damage: 1.05, speed: 0.95, says: "a bit tougher and stronger, a bit slower" },
    nimble: { name: "Nimble", speed: 1.06, damage: 1.06, hp: 0.94, says: "a bit faster and stronger, a bit less health" }
  };
  /* Dec 2 (Isaac: "make the wild slimes use the move fans"): js/net/wild-moves-sim.js.
   *   chance   share of wild slimes that carry a move, by stage (Seedling I, Seedling II, Knight, Baron, Lord, Emperor)
   *   first    seconds before the first use once it is after you; cd: seconds between uses after that
   *   reach    how far off it will fire a shot (minReach: not when it is already on top of you, biting)
   *   dmgMul   a move's damage as a share of its bite; bigMul: rings and drops (you see them coming) hit harder
   *   speed, shotR  how fast a shot flies, and how big it is
   *   ring, drop    how wide, and how long the warning before it lands
   *   perSec   moves a second across the whole world, at most */
  var WILD_MOVES = { on: true, chance: [0.3, 0.45, 0.6, 0.75, 0.9, 1], first: [1.2, 3.0], cd: [3.5, 6.0],
                     reach: 230, minReach: 24, dmgMul: 0.8, bigMul: 1.35, speed: 210, shotR: 8,
                     ring: { r: 64, warn: 0.75 }, drop: { r: 40, warn: 0.85 }, perSec: 5 };
  /* Dec 2 (Isaac: "make it fair so the air ones, the water ones, and the ice ones can cross, but the other ones
   * can't... if the ice one crosses and creates an ice bridge, then the ones that couldn't cross otherwise can...
   * fire and magma guys can cross lava"). horde: how a follower crosses, by its element (its body no longer
   * matters): 1 over water, 3 over lava; none = only on land and ice. iceAhead: an ice follower near water freezes
   * the water round it and this far ahead of it (toward you) every half second, for WATER_WAYS.ice.sec: a bridge
   * anyone can use. lavaProof: elements that walk on lava (you, your followers and wild slimes of them) and are not
   * scorched by it. */
  var CROSSING = { horde: { water: 1, wind: 1, ice: 1, fire: 3, magma: 3 }, iceAhead: 30, iceR: 52, lavaProof: { fire: 1, magma: 1 },
    /* Dec 2 (Isaac): a fire or magma slime that steps on an ice bridge melts it (melt: how far round it) and falls in:
     * it loses `dunk` of its health (never the last point), is held for `held` s soaking wet, and climbs out on the
     * nearest bank. Frozen lakes and winter ice do not melt like that. */
    melt: 44, dunk: 0.08, held: 0.6 };
  /* Dec 5 (Isaac: "when you go over your own slime, you'll go faster"): sliding on your own goo trail. The host keeps
   * where your slime has been (a point every `step` px, kept `maxAge` s); on one of them laid at least `minAge` s ago
   * (not the goo you are laying right now), within its trail's width (r, by stage, as ground-fx.js TRAIL_R draws it),
   * you move `mul` times as fast. */
  /* Dec 5 (Isaac: "make a small dash, shift on PC"): a short burst of speed the way you're moving (or aiming, standing
   * still). mul x your speed for `time` s: about 70 px. Then `cd` s before the next. */
  var DASH = { on: true, mul: 3.4, time: 0.12, cd: 1.1 };
  var GOO_SPEED = { on: true, mul: 1.3, minAge: 0.6, maxAge: 6, step: 14, max: 60, r: [9, 13, 19, 27, 36, 46] };
  var WATER_WAYS = {
    ice: { r: 34, sec: 14, ahead: 22 },
    wind: { max: 460, speed: 560, height: 54, cd: 0.5, step: 12 }
  };

  var KEEPER = {
    maxHp: 84,
    /* Nov 15: the keeper cannot be targeted or hurt. The partner is the
     * whole stake: solo, the run ends when it goes down. */
    invulnerable: true,
    speed: 150,
    radius: 11,
    iFrame: 0.6,
    magnet: 90,
    carryMax: 3
  };

  /* 17z33: the three speeds. The partner's run speed: + trackPer for each point of the track's Agility
   * training, up to trackMax. The keeper's: Sprint Boots from Old Glop's stall, + per a level, max levels. */
  var SPEEDS = { trackPer: 0.002, trackMax: 0.15, boots: { per: 0.06, max: 5 } };   /* 17z33: track was +0.5% a point up to +60%; now slow and small */
  /* 17z33 (Isaac): what each ranch station does, a little at a time ([per point of training, the most it can add]):
   *   the punching bag (Offense):     physical moves hit harder
   *   the chalkboard (Intelligence):  special moves hit harder
   *   the running track (Agility):    the partner runs faster (SPEEDS above)
   *   playing (Bond):                 a little more max health, and a little luck (crits)
   * Training starts from nothing each run, so these build up over a long run, never all at once. */
  var TRAIN_FX = { phys: [0.002, 0.15], spec: [0.002, 0.15], bondHp: [0.0015, 0.10], bondCrit: [0.04, 3] };

  /* Lava: nobody can walk on it. A partner right at its edge is scorched
   * (never below 1 HP, so the lava alone cannot end a run). Enemies are not
   * burned, so luring a horde into lava earns nothing. */
  var LAVA = { edge: 14, every: 0.5, damage: 0.03, minDamage: 2 };
  /* Herds (from 20 Nov every one comes out of a nest, data.js NESTS): they mill
   * around until a keeper or partner comes within `aggro` of any of them (or
   * one is hit), then the whole herd charges. Left `forgetAt` px behind, a herd
   * goes back into its nest (it is not killed). */
  var PACKS = { aggro: 185, wander: 70, idleSpeed: 0.3, forgetAt: 2600 };

  /* Warp burst: a meter that creeps up by itself and fills faster from
   * damage dealt. Full, R flashes the partner into the standard next form
   * of its line for a few seconds: its strongest moves at a furious rate,
   * heavy criticals, darting from enemy to enemy. Then it is itself again.
   * Only ever the well-known standard form, so nothing about the secret
   * routes is given away. */
  var BURST = {
    time: 6,            /* seconds it lasts */
    passive: 0.55,      /* meter per second just for being in the fight (full in about 3 minutes alone) */
    perDamage: 3.2,     /* meter for dealing one enemy's whole health in damage */
    bossMul: 5,         /* damage to bosses and Emperors counts this much more */
    cooldownMul: 0.3,   /* moves come this much sooner */
    damageMul: 1.35,
    critBonus: 35,      /* added to crit chance, in % */
    speedMul: 1.7,
    guard: 0.5,         /* damage taken while it lasts */
    seek: 330,          /* how far it will dash for its next target */
    /* Three styles (moves.js burstStyleOf picks one per form). Anything
     * set here replaces the number above for that style. */
    styles: {
      striker:   { label: "Striker", cooldownMul: 0.22, damageMul: 1.3, critBonus: 55, speedMul: 1.9, guard: 0.6 },
      bombarder: { label: "Bombarder", cooldownMul: 0.24, damageMul: 1.5, critBonus: 15, speedMul: 1, guard: 0.5, explode: 52 },
      guardian:  { label: "Guardian", cooldownMul: 0.5, damageMul: 1.2, critBonus: 10, speedMul: 1.15, guard: 0.25,
                   pulseEvery: 0.4, pulseRadius: 125, pulseDamage: 0.6, pulseKnock: 190 }
    }
  };

  /* Shinies: every morph (and, since 17z33, the hatch) has this chance of turning
   * the partner shiny. Once shiny it stays shiny through every later form.
   * The colours are worked out per slime in sprites.js (shinyCanvas). */
  /* 17z33: hatching can come out shiny too (same chance). A shiny is stronger in everything (damage,
   * health, speed, attack rate): evoBoost when it turned shiny morphing, hatchBoost when it hatched shiny. */
  var SHINY = { chance: 0.001, evoBoost: 0.025, hatchBoost: 0.05, guardSec: 3.2 };   /* guardSec: the shiny moment, nothing can hurt you */

  /* Regional slimes: each biome is home to certain kinds (biomes.js
   * homeOf). This share of ordinary spawns, Seedling swarms and idle packs is
   * swapped for a native of the biome the keeper is standing in, of the same
   * stage. The rest wander in from anywhere. */
  var REGION = { share: 0.7 };
  /* 17z33 (Isaac): every slime fights every other biome's (js/net/feud-sim.js).
   *   notice   how near another side's slime has to be for a fight to start; leash: how far it will chase one
   *   scan     how often (s) it looks round      cell: the size of the lookup grid
   *   focus    a keeper or partner within this comes first, as before
   *   dmgMul   they bite each other at this share of what they'd do to you, so a fight lasts
   *   vet      the winner of a kill heals `heal` of its health and, up to `max` kills, gets `hp` more health
   *            and `dmg` more bite each time */
  var FEUD = { notice: 300, leash: 480, scan: 0.5, cell: 320, focus: 210, dmgMul: 0.6, vet: { heal: 0.3, hp: 0.12, dmg: 0.06, max: 4 } };
  /* The caught ally: a helper, not a second partner.
   *   It throws one attack every `attackEvery` seconds at `damageMul`.
   *   It earns `xpShare` of the XP of everything defeated, levels up, and
   *   morphs along its standard line only at the levels in `evolveAt`
   *   (by the stage it is leaving). No branches: it is a wild slime.
   *   Its real worth is its passive, by element. Merge morphing with it
   *   (when it is the other half of a pair with your partner) absorbs it:
   *   the partner keeps the passive for the rest of the run and the ally
   *   slot is free again. `stackMax` of the same passive can be kept. */
  var ALLY = {
    attackEvery: 7, damageMul: 0.6, xpShare: 0.5, xpBase: 14, xpPower: 1.6, hpPerLevel: 0.05,
    evolveAt: { "Seedling I": 3, "Seedling II": 6, Knight: 12, Baron: 20, Warden: 20, King: 30 },
    stackMax: 2,
    passives: {
      fire:    { label: "+8% attack", damage: 1.08 },
      ice:     { label: "attacks 7% sooner", cooldown: 0.93 },
      water:   { label: "heals 0.4% health a second", regen: 0.004 },
      nature:  { label: "+12% max health", maxHp: 1.12 },
      wind:    { label: "+10% slime speed", budSpeed: 1.10 },
      machine: { label: "takes 8% less damage", guard: 0.92 },
      beast:   { label: "+6% critical chance", crit: 6 },
      slime:   { label: "+25% pickup range", magnet: 1.25 },
      dark:    { label: "warp burst charges 20% faster", burst: 1.2 },
      holy:    { label: "+5% lucky dodge", dodge: 5 }
    }
  };

  /* Lords: one huge native boss deep inside each stretch of a biome
   * (world.js lairs: one candidate per `cell` x `cell` tiles, kept only if
   * the country around it is all one biome). It stands at its ring of
   * stones and ignores everyone until they come within `aggro`. It is a
   * Baron in Year 1, a King in Year 2 and an Emperor from Year 3, and
   * tougher every year. Beaten, it is gone for the run. */
  var LORD = { spawnAt: 1500, aggro: 230, wander: 36, hpMul: 2.6, hpPerYear: 0.6, dmgMul: 1.35, dmgPerYear: 0.2, size: 1.5,
    stages: ["Grown (Baron)", "Full (King)", "King (Emperor)"], xpOrbs: 10, xpMul: 2, bits: 60, forgetAt: 2600 };

  /* A job level-up buys a breather: the skill tree opens in the middle of
   * the screen for `time` seconds. For that long the partner cannot be
   * hurt, and (in a solo run) every enemy stands still. Points not spent
   * are kept. */
  /* Job level-up: while the skill window is open nothing can hurt the partner and, in a solo run,
   * every enemy stands still. No countdown: it ends when the window closes or the point is spent
   * (`time` is only a backstop in case a window never closes). Online the others cannot be made
   * to wait, so the levelling partner alone is safe, for `coopTime` seconds at most. */
  /* time: solo (the world waits). coopTime: online, where the world goes on (17z33, Isaac: 20 -> 40 s, and you sit in a
   * shield: the pair stays put, can't be hurt and doesn't attack, until you pick or close the window) */
  var LEVEL_PAUSE = { time: 600, coopTime: 40 };
  /* Level-up cards: each skill point comes with `count` random skills to
   * choose from (weights: a move not yet learned, one already known, a
   * mastery). New skills are learned only from a card; the point can go
   * into anything already known instead, which also uses up the offer. */
  /* Terrain (world.js, terrain-art.js). Pylons and caches sit at most one to a
   * cell of the map; press E beside one.
   *   pylon: a gloom pylon. Breaking it calls up an evil mini boss.
   *   cache: a data crate. Opening it drops Drops and XP. */
  var TERRAIN = {
    spireCell: 26, spireChance: 0.7,           /* tiles per cell, and the chance a cell has one */
    cacheCell: 14, cacheChance: 0.55,
    useRadius: 78,                             /* how close the keeper must be to press E */
    spire: {
      hpMul: 0.75, dmgMul: 1, size: 1.15,      /* against a normal boss of the same moment */
      bits: 25, xpOrbs: 6,
      /* 17z33: breaking one is a gamble (net/spire-sim.js). The hidden roll: a swarm of Squire ones
       * (smallCount), a pack of Squire ones led by Knights (mixedCount + mixedLeaders), or, after a
       * rumbleSec warning, the evil mini boss below (bigSpeed: it hunts you down). Beat all of it for a chest. */
      roll: { small: 0.7, mixed: 0.2, big: 0.1 }, smallCount: [5, 6], mixedCount: [3, 3], mixedLeaders: [1, 2],
      rumbleSec: 1.6, bigSpeed: 1.15, forgetSec: 420,
      /* each chest: Drops (Dec 4: the rare foods inside went with feeding) */
      chests: {
        bronze: { bits: [20, 40], data: 40 },
        silver: { bits: [60, 100], data: 75 },
        gold: { bits: [160, 260], data: 250 }
      },
      dataTypes: ["fire", "ice", "water", "dark", "holy", "machine", "nature", "slime", "wind", "beast"],
      /* who comes out, by year: the first of these the game knows, picked by the pylon's place */
      evil: [["mubar", "belar", "brimar", "gelar", "mubol", "fluman", "brimum"],
             ["belolm", "gelolm", "belaro", "nimboom", "bolbaro", "pomoom", "mubaro"],
             ["belomar", "belorus", "pluborus", "muborus", "zumborus", "brimorus"]]
    },
    cache: { bits: [0, 0], xpOrbs: 3 }        /* Dec 3: a cache is a chest now (LOOT): it costs Drops and holds an item */
  };
  /* Chests (Dec 3, Isaac: Megabonk's chests, "every time you pick it up, it costs more"). A cache on the map
   * (TERRAIN.cache) costs Drops to open, and each one you open makes your next one dearer (cost: base x grow^n,
   * rounded to 5). Inside is one item for this run, picked by rarity; the same item again stacks.
   * An enemy drops about 3 Drops, so the first chest is about 5 kills. js/net/loot-sim.js. */
  var LOOT = {
    cost: { base: 15, grow: 1.4, round: 5, max: 900 },
    odds: { common: 68, rare: 26, epic: 6 },
    list: [
      { id: "l_glove",  rarity: "common", name: "Sticky Glove",  text: "+6% damage",               fx: { dmg: 1.06 } },
      { id: "l_quick",  rarity: "common", name: "Quick Goo",     text: "attacks 5% faster",        fx: { cd: 0.95 } },
      { id: "l_boots",  rarity: "common", name: "Bouncy Boots",  text: "+6% move speed",           fx: { mspd: 1.06 } },
      { id: "l_gel",    rarity: "common", name: "Thick Gel",     text: "+8% health",               fx: { hp: 1.08 } },
      { id: "l_magnet", rarity: "common", name: "Magnet Jelly",  text: "+20% pickup reach",        fx: { magnet: 1.2 } },
      { id: "l_clover", rarity: "common", name: "Lucky Clover",  text: "+3% critical chance",      fx: { crit: 3 } },
      { id: "l_snack",  rarity: "common", name: "Pack Treat",    text: "your horde hits 8% harder", fx: { horde: 1.08 } },
      { id: "l_shell",  rarity: "rare",   name: "Hard Shell",    text: "takes 7% less damage",     fx: { guard: 0.93 } },
      { id: "l_leech",  rarity: "rare",   name: "Leech Drop",    text: "a crit heals 1%",          fx: { leech: 0.01 } },
      { id: "l_core",   rarity: "rare",   name: "Warm Core",     text: "heals 0.3% a second",      fx: { regen: 0.003 } },
      { id: "l_book",   rarity: "rare",   name: "Study Snack",   text: "+10% XP",                  fx: { xp: 1.1 } },
      { id: "l_heart",  rarity: "epic",   name: "Big Heart",     text: "+15% health, +5% damage",  fx: { hp: 1.15, dmg: 1.05 } },
      { id: "l_golden", rarity: "epic",   name: "Golden Goo",    text: "+10% damage, attacks 6% faster", fx: { dmg: 1.1, cd: 0.94 } },
      { id: "l_crown",  rarity: "epic",   name: "Pack Crown",    text: "your horde hits 20% harder", fx: { horde: 1.2 } },
      /* Dec 3: pickups that grow your home (HOME.up). Only in your chests while you have a home. */
      { id: "l_brick",  rarity: "common", name: "Goo Brick",     text: "your home gets a goo wall", home: "wall" },
      { id: "l_spark",  rarity: "rare",   name: "Turret Spark",  text: "your home gets a turret", home: "turret" },
      { id: "l_sprout", rarity: "rare",   name: "Biome Sprout",  text: "your land spreads round home", home: "land" },
      { id: "l_hearth", rarity: "epic",   name: "Hearth Stone",  text: "your home gets sturdier", home: "heart" }
    ]
  };
  /* Status effects and ground patches (mission-sim.js "_applyElement", "_addPatch").
   * Every hit a partner, ally or teammate lands carries its move's element and
   * can leave that element's mark on the enemy:
   *
   *   fire    Burn     damage over time
   *   ice     Freeze   cannot move or bite (bosses are only chilled: slowed)
   *   water   Soak     slowed a little, and open to the reactions below
   *   nature  Root     slowed a lot
   *   wind    Gust     thrown twice as far and winded for a moment
   *   machine Shock    stunned
   *   beast   Bleed    damage over time
   *   slime   Poison   long damage over time, slowed a little
   *   dark    Curse    takes more damage
   *   holy    Daze     deals less damage
   *
   * Reactions on an enemy:   water on Burn puts it out.  fire on Soak dries it,
   * on Freeze thaws it (leaving it soaked).  ice on Soak freezes for sure and for
   * longer; ice on Burn puts it out.  wind on Burn spreads the burn to enemies
   * close by.  machine on Soak shocks twice as often and for twice as long.
   *
   * Ground patches (bigger moves leave them more often and wider):
   *   fire  flames that burn what stands in them; on grass they last longer and creep
   *   wet   a puddle: soaks       ice   a sheet: chills       goo   slime: poisons
   * Reactions on the ground: water puts fire out and washes goo away.  fire dries a
   * puddle, melts ice to a puddle and sets goo alight.  ice freezes a puddle into a
   * sheet and smothers fire.  wind fans fire wider and dries puddles.
   * Times are halved on bosses. Enemy hits do not apply any of this. */
  /* 17z33 (Isaac: "right-click the ground and my slime attacks that spot, so Ice can freeze water or Fire can
   * light the grass"): right-click (touch: hold on the ground; controller: RT with no enemy that way) and the partner
   * walks within `stand` of the spot and aims every move at it for `sec` seconds. Each move that fires there leaves
   * its element on the ground for sure (fire burns grass, ice freezes water, water soaks, slime goo, wind fans flames).
   * Not further than `maxRange` from the keeper. Clicking an enemy or the ground (left) ends it. */
  var GROUND_STRIKE = { sec: 3, maxRange: 380, stand: 70, mark: 1.2 };
  var STATUS = {
    fire:    { s: "burn",   chance: 0.25, time: 3,   dps: 0.25 },      /* dps: share of the hit's damage dealt each second */
    ice:     { s: "freeze", chance: 0.15, time: 1.2, wetMul: 1.7 },
    water:   { s: "wet",    chance: 0.35, time: 5 },
    nature:  { s: "root",   chance: 0.2,  time: 2 },
    wind:    { s: "gust",   chance: 0.2,  knock: 2, stun: 0.35, spread: 84 },
    machine: { s: "shock",  chance: 0.15, time: 0.6 },
    beast:   { s: "bleed",  chance: 0.2,  time: 4,   dps: 0.18 },
    slime:   { s: "poison", chance: 0.25, time: 6,   dps: 0.12 },
    dark:    { s: "curse",  chance: 0.2,  time: 4,   taken: 1.2 },
    holy:    { s: "daze",   chance: 0.2,  time: 4,   dealt: 0.7 },
    magma:   { s: "burn",   chance: 0.35, time: 4,   dps: 0.35 },      /* Dec 2: magma's burn is heavier, and it leaves fire on the ground more often */
    /* Dec 3: Metal's two sides (metal-moves.js). Smoked: choking, it hits weaker. Corroded: its skin rusts through, so
     * it takes more from every hit and rots a little each second. */
    exhaust: { s: "smoke",   chance: 0.3,  time: 3,   dealt: 0.72 },
    rust:    { s: "corrode", chance: 0.3,  time: 5,   taken: 1.18, dps: 0.05 },
    /* Dec 3: Gummy's two sides (gummy-moves.js). Sticky: gummed to the spot, it moves slowly. Sour: puckered up, it hits
     * weaker, and it stings a little each second. */
    sweet:   { s: "sticky",  chance: 0.35, time: 2.5 },
    sour:    { s: "sour",    chance: 0.3,  time: 4,   dealt: 0.8, dps: 0.04 },
    midas:   { s: "gilded",  chance: 0.3,  time: 2.2 },               /* Dec 3: Gold's Midas side: skin stiffening to gold, slow */
    jackpot: { s: "dazzled", chance: 0.25, time: 2.5, taken: 1.15 },  /* Dec 3: Gold's Jackpot side: blinded by glitter, takes more */
    slow: { wet: 0.85, root: 0.4, poison: 0.85, chill: 0.6, sticky: 0.55, gilded: 0.5 },
    /* Dec 2 (Isaac: "status effects based upon what move you're using. Freezing can freeze an opponent or more than
     * one, depending on how strong the move is... arcing with lightning, shock damage... I want it to look good"):
     *   power   chance and time multipliers by how far down its element's fan the move is (0 the starter or any
     *           other move, 1 / 2 / 3 the forks at Job Lv 10 / 20 / 30)
     *   spread  from fork `minFork` on, a mark that takes also jumps to up to n[fork] more within r[fork] of it
     *           (freeze, burn, poison, root, wet, curse, daze): one frozen, then a few round it
     *   arc     lightning: a shock jumps on to the nearest n[fork] slimes within r, each taking dmg of the hit and a shock
     *   stack   poison piles up to `max` doses, each adding to the damage a second
     *   onYou   wild slimes' moves (wild-moves-sim.js) mark YOUR slime: chance for a shot / a ring or drop; how long
     *           each lasts on you (shorter than on them), a freeze then leaves you unfreezable for `freezeGuard` s */
    power: [1, 1.3, 1.65, 2.1],
    spread: { minFork: 2, n: [0, 0, 2, 4], r: [0, 0, 80, 120], kinds: { freeze: 1, burn: 1, poison: 1, root: 1, wet: 1, curse: 1, daze: 1, chill: 1, smoke: 1, corrode: 1, sticky: 1, sour: 1, gilded: 1, dazzled: 1 } },
    arc: { n: [1, 2, 3, 4], r: 130, dmg: 0.45, time: 0.5 },
    stack: { max: 3 },
    onYou: { shot: 0.3, big: 0.55, freeze: 0.8, freezeGuard: 3, shock: 0.4, burn: 3, poison: 5, wet: 4, root: 1.2, curse: 3, daze: 3, chill: 2, smoke: 3, corrode: 4, sticky: 2, sour: 3, gilded: 1.5, dazzled: 2, dps: 0.2, knock: 46 },
    chillTime: 2.4,
    bossTime: 0.5,
    patch: {
      kinds: { fire: "fire", water: "wet", ice: "ice", slime: "goo" },
      chance: [0.05, 0.06, 0.1, 0.16, 0.24, 0.34, 0.45],       /* by the move's tier, 1 to 6 */
      radius: 20, perTier: 8, maxRadius: 84,
      life: { fire: 3.5, wet: 8, ice: 6, goo: 6 },
      fireDps: 0.3, gooDps: 0.15,
      gap: 0.3, max: 48,
      grassLife: 1.8, spreadEvery: 1, spreadChance: 0.3, spreadGen: 2
    }
  };
  /* Lightning in a thunderstorm (mission-sim.js _updateStorm). A bolt comes
   * down every `every` seconds somewhere within `range` of a keeper, sometimes
   * (`seekEnemy`) right on an enemy. The ground crackles for `warn` seconds
   * first. It hurts every enemy within `radius` (a share of its full health,
   * far less on bosses, Emperors and lords) and shocks it; a partner caught in
   * it loses `partner` of its health, never its last point. Keepers are never
   * hit. Then it leaves fire where it landed, and grass there burns. */
  var STORM = {
    every: [3.5, 7.5], range: [110, 460], seekEnemy: 0.4, warn: 0.9,
    radius: 62, enemy: 0.4, big: 0.05, minDamage: 8, shock: 0.9,
    partner: 0.1, partnerRadius: 46,
    fireRadius: 44, fireDps: [5, 1.2]                  /* burn a second: base, plus this for each minute of the run */
  };
  /* Grass that burns (world.js burn / isGrass). Fire on grass chars the
   * ground under it; tall grass catches for sure and carries the fire
   * further. Charred ground cannot burn again until it has grown back:
   * `regrow` seconds of battle time, short green shoots for the last `sprout`. */
  /* The living map (Nov 20; world.js ICE / FELL / PUD, mission-sim.js "_packRoutine")
   *   fellR         a blast at least this wide knocks trees flat
   *   patchIceSec   how long ice from a move holds frozen water (a bridge)
   *   routine       how undisturbed packs spend the day */
  var LIVING = {
    fellR: 64, patchIceSec: 30,
    leash: 220,                    /* a flying or swimming partner goes no further than this from you while over water */
    routine: { drinkChance: 0.45, drinkSec: 22, drinkReach: 420, grazeSec: 18, roam: 220, herdSpeed: 9, sleepAggro: 0.45, prowl: 2, prowlSpeed: 1.6 }
  };

  /* Biome wars (Nov 20; war-sim.js, world.js territory). Tuned so that a
   * season's edge alone moves a front a cell (8 tiles) every couple of
   * minutes, a handful of one side's dead at the front makes it give way in
   * under a minute, and a fallen lord lets its whole country cave in.
   *   radius        how many cells round each keeper the fighting is worked out
   *   rate / leak   pressure gained per second per unit of push / lost without push (full = the cell falls)
   *   loss*         a death counts 1 (a boss 4, a lord lordLoss) for lossLife seconds within lossRadius px
   *   season        strength in each biome's good and bad seasons; nightOwl: Gloom after dark
   *   skirmish*     squads of each side's natives meeting at a front you can see */
  var WAR = {
    tick: 1, radius: 7, rate: 0.034, leak: 0.01, maxPush: 2, maxFlipsPerTick: 1,
    wobble: 0.12, wobbleEvery: 150,
    lossWeight: 0.14, lossLife: 150, lossRadius: 1300, bossLoss: 4, lordLoss: 6, lordRadius: 4800, maxDead: 400,
    base: {},
    season: {
      snow: { winter: 1.4, summer: 0.8 }, volcano: { summer: 1.35, winter: 0.8 }, desert: { summer: 1.3, winter: 0.85 },
      forest: { spring: 1.25, fall: 0.9 }, plains: { spring: 1.2, winter: 0.9 }, swamp: { fall: 1.3, summer: 0.9 }, circuit: {}
    },
    nightOwl: { glitch: 1.35 },
    skirmishFirst: 20, skirmishEvery: [10, 18], skirmishNear: [380, 1100], squad: [4, 6], scatter: 70, maxUnits: 32,   /* 17z33 (Isaac): "constant war" at the edges: twice as often, bigger, more at once */
    seek: 520, aggro: 150, holdFor: 25, fightMul: 0.45,   /* soldiers hit each other softer than they hit you, so a fight lasts long enough to watch */
    color: { plains: "#8ad84a", forest: "#2fb05a", desert: "#f0c860", snow: "#bfe8ff", swamp: "#a8e83a", volcano: "#ff6a2a", circuit: "#3ae0ff", glitch: "#d070ff" }
  };

  /* The war, played (17z33, Isaac: the biome war should be integrated and important; warplay-sim.js).
   *   ranks     war merit for your side, earned in the run (it starts over if you change sides)
   *   perk      what each rank adds: Drops and XP for kills on your side's land, extra rallied allies, bonus
   *             quest pay, damage against your side's enemies, front kills that count double for the war
   *   merit     per kill of an enemy-side slime near your side's land (x its stage weight), a captain, a lord,
   *             a quest done, each cell your side takes near you
   *   landBits  extra Drops for any sided keeper's kills on their side's land
   *   captain   every border battle's squads are led by a captain: tougher, bigger, a standard on its back;
   *             beating one breaks that side at that front (warWeight losses) and pays
   *   quests    orders from your side, one at a time, offered every so often while you have a side */
  var WARPLAY = {
    ranks: [
      { id: "recruit", name: "Recruit", at: 0, perk: "" },
      { id: "soldier", name: "Soldier", at: 50, perk: "+15% Drops for kills on your side's land, and Old Glop sells you your side's War Standard" },
      { id: "sergeant", name: "Sergeant", at: 150, perk: "One more ally rallies to you, and orders pay 25% more" },
      { id: "captain", name: "Captain", at: 350, perk: "+10% damage against your side's enemies" },
      { id: "general", name: "General", at: 700, perk: "Your kills at the front count double in the war" },
      { id: "warlord", name: "Warlord", at: 1200, perk: "+15% XP for kills on your side's land, and one more ally rallies to you" }
    ],
    merit: { kill: 1, captain: 20, lord: 70, flip: 3, flipNear: 1.6 },
    landBits: 0.1, soldierBits: 0.15, sergeantQuest: 0.25, captainDmg: 0.1, generalWar: 2, warlordXp: 0.15,
    captain: { hpMul: 3.2, dmgMul: 1.3, size: 1.22, xpMul: 3, bits: 24, warWeight: 5 },
    quests: {
      firstAt: 40, gap: [40, 70], near: 2600,
      kinds: {
        breakFront: { kills: 6, radius: 700, sec: 240, bits: 40, merit: 22, trust: 6 },
        hold: { secs: 40, radius: 360, sec: 180, bits: 45, merit: 26, trust: 8, slow: 0.25 },
        captain: { sec: 200, bits: 50, merit: 30, trust: 8 },
        lord: { sec: 600, reach: 7000, bits: 130, merit: 90, trust: 20, chance: 0.25 }
      },
      bitsPerYear: 0.5
    },
    standard: { allies: 2, sec: 90 }
  };

  /* The war, and what it changes (17z33; warend-sim.js). The biome holding the most of the land that decides
   * the war (the disc round the start, turf.js) leads; holding `rule` of it (and `lead` more than the next) it
   * rules, and at `full` it rules outright. A ruling biome bends the world its way (fx: weather odds, how long
   * the nights run, its own strength in its season), half as much below `full`.
   * At `finale` of the land, the biggest biome left makes a LAST STAND: its Warlord and an army come out at
   * the border nearest the start, and everyone is told. Beat the Warlord within `sec` and that biome caves in
   * (a huge loss there for `collapseSec`); fail and it surges back (`surge` strength for `surgeSec`). Everyone
   * who fought it shares the pay, whatever their side. Once a run per leader. */
  /* 17z33 (Isaac): things to do at the front (net/warfront-sim.js). Distances in territory cells unless said.
   *   raid:    every `every` s (from `first`), a squad of `size` lands on a cell of your side's land `near`-`far`
   *            cells from you, all round it yours; `secs` to drive them off; if `loseAt` or more are still within
   *            `holdR` px of the spot then, it and up to `flips` cells round it go over to them. `pay` to everyone
   *            on your side within `payR` px when it's driven off.
   *   post:    up to `max` camps on borders `near`-`far` cells from you, `apart` cells apart, a new one tried every
   *            `every` s; `guards` guards; with none left, standing within `capR` px for `secs` s takes it (its cell
   *            and the cells round it held by the same side); `newGuards` of yours move in; guards come back after
   *            `rearm` s once nobody is within `quiet` px; its side pushes `pushMul` x harder within `reach` cells;
   *            packed up when nobody is within `forget` cells.
   *   caravan: every `every` s (from `first`), up to `max` at once: a cart (`hpMul` x health, `speed` x speed) and
   *            `escorts` escorts crossing `len` cells of one side's land past you; `enemyShare` of them an enemy's.
   *            Delivered (within `arriveR` px): its side pushes `bonusMul` x harder for `bonusSecs` s, and its
   *            keepers who stayed within `escortR` px for `escortShare` of the trip get `escortPay`. Stopped: keepers
   *            against that side within `payR` px get `raidPay`. Gives up after `maxSecs`. */
  var WARFRONT = {
    from: 240,
    raid: { first: 120, every: [240, 330], size: [4, 5], near: 3, far: 8, secs: 60, holdR: 240, loseAt: 2, flips: 3, payR: 900, pay: { bits: 45, merit: 40 } },
    post: { max: 2, near: 3, far: 13, apart: 4, every: 40, guards: 3, capR: 80, secs: 6, newGuards: 2, rearm: 120, quiet: 700, pushMul: 1.25, reach: 2, forget: 26, payR: 400, pay: { bits: 30, merit: 50 } },
    caravan: { first: 200, every: [110, 170], max: 1, len: [7, 11], enemyShare: 0.5, hpMul: 5, speed: 0.55, escorts: 2, arriveR: 90, maxSecs: 150,
      bonusMul: 1.3, bonusSecs: 120, escortR: 360, escortShare: 0.5, escortPay: { bits: 30, merit: 35 }, payR: 900, raidPay: { bits: 35, merit: 30 } },
    /* your side shapes your partner: with this much war merit, a morph route to a slime at home in your
     * side's biome wins over others it qualifies for at the same rank (progression.js _pickEvo) */
    evoMerit: 50
  };
  var WAREND = {
    every: 5, rule: 0.35, lead: 0.08, full: 0.5,
    fx: {
      snow: { text: "Winter grips the land: nights run long and Freezeland's soldiers grow stronger in the cold", night: { winter: 0.12, fall: 0.05 }, weather: { storm: 1.3 }, strength: { winter: 1.25 } },
      volcano: { text: "The land smoulders: summers are fierce, and lightning storms (and grass fires) come more often", night: { summer: -0.06 }, weather: { storm: 1.8, rain: 0.6 }, strength: { summer: 1.2 } },
      desert: { text: "Drought: rain hardly comes, and the sun beats down", weather: { rain: 0.35, storm: 0.6, clear: 1.6 }, strength: { summer: 1.2 } },
      swamp: { text: "The rains set in: wet weather comes far more often", weather: { rain: 2.2, storm: 1.3 }, strength: { fall: 1.2 } },
      forest: { text: "The wild grows back: spring rains come often", weather: { rain: 1.6 }, strength: { spring: 1.2 } },
      plains: { text: "Calm skies: clear, settled weather", weather: { clear: 1.8, storm: 0.6 }, strength: { spring: 1.15 } },
      circuit: { text: "The air crackles: lightning storms come often", weather: { storm: 2.2 }, strength: {} },
      glitch: { text: "Darkness spreads: nights run long all year, and eclipses come often", night: { spring: 0.08, summer: 0.08, fall: 0.08, winter: 0.08 }, weather: { eclipse: 2.5, clayPlunge: 1.4 }, strength: {} }
    },
    finale: { at: 0.7, sec: 300, warn: 25, squads: 2, squad: 4, hpMul: 2, hpPerPlayer: 0.6, dmgMul: 1.4, size: 1.45, collapse: 40, collapseSec: 180, surge: 1.5, surgeSec: 240, bits: 150, merit: 60, reach: 2600, orbs: 10 }
  };

  /* Living populations (Nov 20; nest-sim.js, world.js nestsNear). Replaces the waves.
   *   activate     a nest within this many px of a keeper has its herd out
   *   cap          how many a nest holds (herd / nursery / alpha), +capPerYear a year, at most capMax
   *   breedSec     one more every this many seconds, out of sight or not
   *   startFull    how full a nest is the first time anyone comes near
   *   settlers     how many a conquering biome starts a taken nest with */
  var NESTS = { tick: 1, activate: 980, cap: { herd: 6, nursery: 7, alpha: 5 }, capPerYear: 1, capMax: 11, breedSec: 40, seedlingBreedSec: 10, seedlingCapAdd: 2, startFull: 1, settlers: 2, scatter: 70 };

  /* Faction trust (Nov 20; faction-sim.js). Per keeper, per biome, 0 to max.
   *   trusted     at or above: that biome leaves you be, and your side's attacks pass over it unless you click one
   *   allyHold    once allied (max), it stays so until trust falls below this
   *   killGain    for each biome bordering the spot (within frontCells) where you kill a slime; killLoss from its own
   *   hit*        a landed hit costs trust (more if they trusted you), at most once per hitEvery seconds per biome
   *   fade*       trust not added to for fadeAfter seconds drifts down fade a second
   *   rally*      allied: up to rallyCap of its slime within rallyReach come to you; they go for anything hostile
   *               within guard of you, and drift off past rallyLeave */
  var FACTIONS = {
    tick: 1, max: 100, trusted: 40, allyHold: 85, frontCells: 3,
    /* Nov 21: allies came within a minute or two; it is real work now. A kill gives killGain x
     * the stage weight (a Sprout is worth little, an Emperor a lot), less the closer you are to the top
     * (down to topKeep of it near max), and a biome gives at most perMinute in any minute. */
    killGain: 1.5, killLoss: 12, bossMul: 2.5, lordMul: 9,
    stageWeight: { "Seedling I": 0.25, "Seedling II (Squire)": 0.5, "Young (Knight)": 1, "Grown (Baron)": 2, "Full (King)": 3.5, "King (Emperor)": 6, "King (Emperor+)": 7, "Warden": 2 },
    topKeep: 0.25, perMinute: 8,
    warmAt: 15,                                            /* "friendly": its slime start to warm to you (a faint heart, a word of thanks) */
    hitLoss: 0.5, hitLossTrusted: 4, hitEvery: 0.5,
    fadeAfter: 60, fade: 0.25,
    rallyCap: 3, rallyReach: 520, rallyLeave: 1100, guard: 320
  };

  /* PvP (Nov 20; pvp-sim.js). Keepers backed by different biomes (and none in common) fight on sight.
   *   reach   partner-to-partner distance it starts at; share: of each move's damage
   *   koAt    a partner at or below this share of its health is beaten: home to the ranch with koHp,
   *           the winner takes `drops` of the loser's Drops, and the loser comes back with a koShield-second shield */
  var PVP = { reach: 240, share: 0.7, koAt: 0.08, koHp: 0.3, bits: 0.25, koShield: 6, flagOff: 10 };   /* flagOff: seconds to lower the PvP flag */
  /* Allies that grow (pvp-sim.js): a slime rallied to you levels from its own kills (1 each, 4 for a
   * boss) and `share` of each of yours; xpBase + xpPer per level to the next. Each level: health x hpPer
   * (heals healPer), damage x dmgPer. At evolveAt levels it morphs into its line's standard next form. */
  var ALLY_GROWTH = { share: 0.35, bossXp: 4, xpBase: 4, xpPer: 2, maxLevel: 12, hpPer: 1.12, healPer: 0.3, dmgPer: 1.1, evolveAt: [4, 8] };

  /* Levels and toughness (Nov 20, Classic-RPG-style; mission-sim.js "_levelUp"/"_xpGap").
   * Every wild slime has a level inside its stage's band (band), higher the further from the start
   * (farFrac of the band over farPx) and a little at random; bosses and alpha leaders +bossLv, lords
   * +lordLv, Emperors in the field at the top. Within its band each level above the bottom is +hpPerLv
   * health. All of them: x hpMul health, x dmgMul damage ("properly tough"), x xpMul XP.
   * The gap to your partner's job level:
   *   a slime above you hits dmgPerLvAbove harder a level (up to dmgCapAbove) and gives xpPerLvAbove
   *   more XP a level (up to xpCapAbove);
   *   one more than freeBelow levels below you gives xpPerLvBelow less a level, down to xpFloor:
   *   cutting down weak ones is easy, but it won't level you.
   * Never empty: a nest below lowAt breeds lowMul times as fast; and when fewer than wanderMin wild
   * slimes are within wanderNear of a keeper, a small wandering herd of the local biome drifts in from
   * off-screen every wanderEvery seconds. */
  /* Wild slimes far from everyone are updated one tick in `every`, catching up the time they missed
   * (mission-sim.js _updateEnemies, 17z33); `far` is about twice what any screen shows */
  var SIM_LOD = { far: 2600, every: 4 };
  /* 17z33 (Isaac): daily gifts and quests (js/daily.js). gift: Goo Coins for day 1..7 in a row.
     quests: goal and Goo Coin pay for each kind; three are picked each day. */
  /* 17z33 (Isaac): curses, the optional run modifiers (js/curses.js, js/net/curse-sim.js). k: how strong;
     bonus: extra share of the run's rank XP and Goo Coins. They stack (added up). Never in Versus or a Duel. */
  var CURSES = [
    { id: "swift", name: "Swift Foes", text: "Wild slimes move 25% faster.", k: 1.25, bonus: 0.2 },
    { id: "tough", name: "Thick Hides", text: "Wild slimes have 40% more health.", k: 1.4, bonus: 0.25 },
    { id: "fierce", name: "Sharp Fangs", text: "Wild slimes hit 30% harder.", k: 1.3, bonus: 0.25 },
    { id: "glass", name: "Glass Slime", text: "Your slime has 30% less max health.", k: 0.7, bonus: 0.2 },
    { id: "closed", name: "Closed Shop", text: "Old Glop never brings his shop.", bonus: 0.15 }
  ];
  var DAILY = {
    gift: [10, 15, 20, 25, 30, 40, 80],
    quests: {
      kos: { goal: 40, pay: 20 }, biome: { goal: 15, pay: 25 }, boss: { goal: 1, pay: 35 }, evolve: { goal: 2, pay: 25 },
      chest: { goal: 3, pay: 20 }, levels: { goal: 12, pay: 20 }, minutes: { goal: 15, pay: 30 }, catch: { goal: 1, pay: 30 },
      plague: { goal: 4, pay: 25 }, spire: { goal: 2, pay: 30 }, captain: { goal: 3, pay: 35 }
    }
  };

  var LEVELS = {
    band: { "Seedling I": [1, 4], "Seedling II (Squire)": [3, 8], "Young (Knight)": [7, 15], "Grown (Baron)": [14, 24], "Warden": [16, 24],
      "Full (King)": [22, 32], "King (Emperor)": [30, 42], "King (Emperor+)": [40, 50] },
    farPx: 12000, farFrac: 0.6, bossLv: 3, lordLv: 6, hpPerLv: 0.05,
    hpMul: 1.8, dmgMul: 1.4, xpMul: 1.7,
    /* by the wild one's stage (17z33): the signature sets made partners hit 0.92x / 0.91x / 1.05x /
     * 1.14x / 1.21x / 1.30x as hard as before at Sprout .. Emperor (a typical build at a typical job
     * level, every line); this cancels that and adds 5% on top, "as hard as before, a smidge harder" */
    stageHp: { "Seedling I": 0.97, "Seedling II (Squire)": 0.96, "Young (Knight)": 1.1, "Grown (Baron)": 1.2, "Warden": 1.2,
      "Full (King)": 1.27, "King (Emperor)": 1.37, "King (Emperor+)": 1.37 },
    dmgPerLvAbove: 0.05, dmgCapAbove: 1.0, xpPerLvAbove: 0.06, xpCapAbove: 0.6,
    freeBelow: 3, xpPerLvBelow: 0.15, xpFloor: 0.05,
    lowAt: 2, lowMul: 3,
    wanderEvery: [40, 70], wanderMin: 6, wanderNear: 1200, wanderSize: [3, 5], wanderDist: [950, 1150]
  };

  /* Run modes, respawning, scores, bounties (Nov 20; js/net/modes-sim.js, boards-server.js, hub.js League).
   *   MODES.list   what the run setup offers: open (respawn), survival, ranked, weekly (one life each but open)
   *   RESPAWN      Open World only. When your partner (or keeper) falls: back hatchSec later as the line's
   *                egg, near the start (near: px from the centre), shield seconds of safety. Base level,
   *                stat points, Drops, bag and faction standing are kept. zone: inside seedling px the nests stay
   *                Babies and Squire all run long; inside knight px, up to Knight; no field Emperors or
   *                alpha leaders there. catchUp: XP multiplier while the job level is more than catchUpGap
   *                below the best it reached this run.
   *   BOUNTY       streak PvP wins in a row without losing puts base Drops on your head, +per for each more.
   *   MODES.score  how a run is scored for the boards (modes-sim.js _score). */
  var MODES = {
    /* 17z33: four modes on the main menu (MODES.main). Survival is the whole open world, with four
     * sets of rules under it (group "survival"); Story, Night Siege and Versus are their own. */
    list: [
      { id: "story", group: "story", name: "Story", short: "Learn with Old Glop", blurb: "Old Glop gives you one goal at a time and the rest of the game opens up as you go. Solo or with friends: the party shares the goals." },
      { id: "open", group: "survival", name: "Open World", short: "Revive", blurb: "With friends: fall, and a friend can revive you where you fell before your timer runs out (45 s, then 20 s longer each time). Too late, and you start over as an egg near the start. Everyone down: the run is over. Alone: one life, unless your home still stands." },
      { id: "survival", group: "survival", name: "One Life", short: "One life", blurb: "One life. When your slime falls, the run is over." },
      { id: "ranked", group: "survival", name: "Ranked", short: "Hardcore", blurb: "One life, no CPU allies, scored for the Ranked board.", ranked: true },
      { id: "weekly", group: "survival", name: "Weekly Map", short: "This week", blurb: "One life on this week's map: the same world for everyone. Scored for the Weekly board.", ranked: true },
      { id: "siege", group: "siege", name: "Night Siege", short: "One life", blurb: "Pick your element, then level up and stock up by day. At night wave after wave comes for your castle: hold out till dawn, then do it again. One life." },
      { id: "versus", group: "versus", name: "Versus", short: "Race", online: true, blurb: "Seven minutes to race to Emperor, each on your own side of the map, starting as a Knight. Then everyone is pulled into an arena: best of three." },
      /* (17z33, Isaac) a straight duel: your Hatchery slimes as it is, thrown straight into the arena; nothing is
       * lost (it isn't spent, nothing it has changes) and nothing is levelled */
      { id: "duel", group: "versus", name: "Duel", short: "Duel", online: true, blurb: "Straight into the arena with your Hatchery slimes as it is, bloodline and all: no levelling, nothing to lose. Best of three." }
    ],
    main: [
      { id: "story", name: "Story", tag: "Solo or co-op", blurb: "New to Slime Time? Old Glop walks you through it, one goal at a time." },
      { id: "survival", name: "Survival", tag: "Solo or co-op", blurb: "Everything on: turf wars, PvP, world events. Last as many seasons as you can." },
      { id: "siege", name: "Night Siege", tag: "Solo or co-op", blurb: "Grow by day. Hold out against the waves by night. One life." },
      { id: "versus", name: "Versus", tag: "Online only", blurb: "Race to Emperor, then fight a real player. Or duel straight away with your Hatchery slimes. Best of three." }
    ],
    /* Dec 2 (Isaac: "those are going to be different now... put them on hold... I want them taken off the screen
     * for now"): modes switched off. They are left out of the main menu and the online lobby, and a saved choice of
     * one falls back to Open World. The code behind them is still there; delete a line here to bring one back. */
    off: { versus: 1, duel: 1 },
    score: { perLandMinute: 40, perMinute: 10, perLevel: 25, perKill: 1, perLord: 300, perBoss: 60, perPvp: 150, emperor: 2000, emperorMin: 500, emperorLatePerMin: 15 }
  };
  MODES.main = MODES.main.filter(function (m) { return !MODES.off[m.id]; });
  MODES.shown = MODES.list.filter(function (m) { return !MODES.off[m.id]; });
  /* Night Siege (17z33, net/siege-sim.js). Nights follow the day clock (seasons.js, 243 s a day):
   * waves from `startAt` of the day (dusk) till `endAt` (dawn). Every waveEvery seconds a ring of
   * attackers comes for each keeper: base + perNight a night (+ perPlayer for each extra keeper),
   * from stages by night; a boss with them every bossEvery nights. Surviving a night pays everyone
   * dawnXp of a level and drops. One life. */
  /* Dec 5 (Isaac: "make Night Siege a little faster paced. I didn't almost die until night four... it needs to feel like you
   * need to try harder... more engaging"): shorter days, quicker and bigger waves from night 1, a boss every 2nd night,
   * raiders from night 1, tougher dwarves sooner (crossbows and hammers earlier), busier days. Was: dayLen 182,
   * waveEvery 5, base 3, perNight 1.5, max 14, cap 70, bossEvery 3, raidChance 0.2, dwarves hp 30..900, dmg 6..46,
   * day every 3.2 / cap 4 / +1 a night / max 10. */
  var SIEGE = { dayLen: 150,          /* a Night Siege day: 25% shorter than the rest (243 s), so day and night are both quicker */
    startAt: 0.6, endAt: 0.965, warnAt: 0.52, waveEvery: 3.5, base: 4, perNight: 2.5, max: 22, ring: [560, 720], cap: 90,
    /* more keepers, more and tougher attackers (17z33, Isaac): for each keeper past the first, `more` x as many in a
     * wave (and the wave's top and the cap on how many are out grow with it) and `hp` x the health of each
     * ordinary attacker. Bosses have their own (boss.perPlayer). */
    perPlayer: { more: 0.4, hp: 0.2 },
    stages: [["Seedling", "Squire"], ["Squire", "Knight"], ["Knight"], ["Knight", "Baron"], ["Baron"], ["Baron", "King"], ["King"], ["King", "Emperor"]],
    bossEvery: 2, dawnXp: 0.35, dawnBits: 40,
    /* Sprout Hollow (17z33): a nest of Eggs to defend, a little below where the run starts. The
     * attackers come in round the nest and go for the eggs, unless a keeper or partner is within `aggro`
     * (about a third of a screen): then they turn on them, and only go back to the eggs once everyone is
     * past `release`. They never try to go round you. A smashed egg stays smashed; a cracked one mends
     * at dawn. All of them smashed: the run is over. */
    /* Dec 4: the castle behind the eggs is solid: a box this wide either side of the nest, from `back` to `front` above
     * the nest's middle (the castle's base sits at front). Attackers hit the eggs from the sides and the front. */
    castle: { half: 52, back: 92, front: 44 },
    nest: { eggs: 5, ring: 40, offset: 110, eggR: 13, hp: 300, aggro: 420, release: 520, biteMul: 1,
      /* each egg is one of these Babies' eggs; one that has seen `hatchAfter` dawns unbroken hatches (one a
       * dawn, while fewer than `helpers` hatchlings are up) into that Seedling, which fights at your side, and a
       * fresh egg takes its place. Hatchlings come out tougher on later nights. */
      kinds: ["brimi", "zimi", "marbi", "luli", "geli", "morbi", "whimi", "pomi"],
      hatchAfter: 3, helpers: 3, helperHpPerNight: 0.6,
      hpPerNight: 0.3,          /* the eggs toughen as the nights do: +30% of hp for every night held */
      /* by day, at the nest: rebuild a smashed egg for repairCost + repairPerNight x nights held */
      /* Dec 5 (Isaac: "they were so cheap to repair... start out at 25, and every time you repair one it will go up... add 15
       * every time"): repairCost, then repairStep more for every egg already rebuilt this run (was 60 + 20 a night held) */
      repairCost: 25, repairStep: 15, repairPerNight: 0, repairReach: 130,
      /* from raidFrom night on, about raidChance of the attackers ignore you and go straight for the eggs */
      raidFrom: 2, raidChance: 0.3,
      /* Dec 5 (Isaac: in Night Siege the spires did nothing; "make them summon... a small slime or something that will
       * protect the eggs"): break a spire in Night Siege and a guard slime comes out and makes for the nest. It stays
       * within guardLeash of the eggs, takes on any attacker within guardReach of them, and fights until it falls.
       * At most guardMax up at once; tougher and its move stronger on later nights. */
      guardMax: 4, guardLeash: 170, guardReach: 320, guardHpPerNight: 0.5, guardHp: 1.4 },
    /* fences round the nest (17z33): spots on a ring; by day, hold E at an empty or broken one to put up a piece
     * for `wood` wood and `coins` Goo Coins. An attacker outside the ring that wants in (for an egg, or for you
     * inside) has to break the piece in its way; gaps let them through. Pieces mend at dawn and toughen each
     * night held; a broken one has to be rebuilt. Wood drops only in Night Siege: woodChance of kills (a raider
     * more often, a boss always, woodBoss of it), and there's no limit on how much you carry. */
    /* Dec 4 (Isaac: "instead of making them wood, we should make them slime walls... whatever element we are... solid walls
     * that... look like mounds... instead of the enemies dropping it... over time we gather this resource. So the longer we
     * keep our castle alive, the more"): the pieces are goo walls now, in your element's colour, built with goo (still
     * `wood` inside the code), and no Drops. Goo comes in by itself while the castle stands: 1 every `goo.every` s, quicker by
     * goo.perNight s for every night held (down to goo.min), and goo.dawn more for each night held, every dawn. Kills drop none. */
    /* Dec 4 (Isaac: "I don't want to be able to constantly build up my walls and never get attacked... make there be a good
     * balance... doesn't make you unbeatable"). Measured: a full ring was 36 goo, under two days' goo, and every dawn mended
     * every wall for free, so after day 2 they cost nothing. Now: each wall costs `perWall` more goo for every wall already
     * standing (a full ring is 102 goo, about five good days), dawn only mends `dawnMend` of a wall, walls toughen half as
     * fast as before, and dwarves are built to break them (breaker: a Guard's hammer x3, an Ironbeard's axe x1.5). Bolters
     * shoot over them. */
    fence: { spots: 12, rx: 124, ry: 92, hp: 220, hpPerNight: 0.15, wood: 3, perWall: 1, coins: 0, reach: 60, hold: 0.8, dawnMend: 0.35,
      breaker: { dw_hammer: 3, dw_axe: 1.5 },
      goo: { every: 12, perNight: 1, min: 5, dawn: 1,
        /* Dec 4 (Isaac: "the more... dwarves you kill, the faster you... produce goo... the longer you wait in between kills,
         * it'll... reduce the speed... in the lull, it slows down to a trickle"): your goo runs at `every`'s pace times
         * (trickle + perKill x heat). Every dwarf you knock out adds 1 heat (up to maxHeat); `grace` s after your last one it
         * starts to cool, losing `cool` of it a second. */
        trickle: 0.3, perKill: 0.2, maxHeat: 10, grace: 2, cool: 0.25 },
      woodChance: 0.3, woodRaider: 0.5, woodBoss: 6 },   /* 17z33: twice as much wood (Isaac only got one fence up) */
    /* special nights (17z33). Night Siege never ends: no last night, no win, the nights keep coming till the
     * eggs are gone or your partner falls. From night `from`, every `every` nights is a special one, in
     * `order`, round and round, each lap (`lap` = once through the order) a little nastier:
     *  swarm:  `count` x as many, from a stage lower, `hp` x health, `spd` x speed (more each lap)
     *  flyer:  only flying slimes (fall back to any if a stage has none); they fly over rivers, cliffs and fences
     *  giant:  one giant boss `hp` x a boss's health (+hpPerLap a lap), `scale` x as big, with `guards` x the usual
     *          wave; it comes in at `at` of the night (no ordinary boss that night)
     *  raider: `chance` of them are raiders (straight for the eggs, never you)
     * After the last stage (stages.length nights) the nights keep climbing: endless.hp / dmg more per night
     * past it, and endless.more more attackers a wave (up to endless.max). */
    nights: { from: 2, every: 2, order: ["swarm", "flyer", "giant", "raider"],
      swarm: { count: 2.2, countPerLap: 0.4, hp: 0.55, spd: 1.3, back: 1 },
      flyer: { count: 1 },
      giant: { hp: 1.6, hpPerLap: 0.4, scale: 2, guards: 0.5, at: 0.15 },
      raider: { chance: 0.85 } },
    endless: { hp: 0.15, dmg: 0.06, more: 0.5, max: 24 },
    /* (17z33, Isaac, measured with scripts/siege-boss-bench.js) a Siege boss's health is its own, not the open
     * world's (which grows with run time into the millions): `hp` on night `from`, x perNight every night after,
     * about 50 s for a partner built for that night. A giant is nights.giant.hp of that (+hpPerLap a lap). A boss
     * doesn't leave at dawn: it stays, day and all, till it's beaten. Players get more players' worth: x (1 +
     * perPlayer) for each keeper past the first. */
    boss: { hp: 6000, from: 3, perNight: 1.3, perPlayer: 0.6 },
    /* Dec 4 (Isaac: "change the enemy from slimes to like dwarves... they're just neutral element... axes, bows... just
     * running up and trying to kill you... give them a move set... two or three... kind of annoying and constantly get
     * tougher as the waves go on and more of them"; he picked Ironbeard, Bolter (a crossbow) and Guard). Night Siege has
     * no slimes to fight at all now: only dwarves (net/dwarf-sim.js, art scripts/art/dwarves). They have no element:
     * nothing is strong or weak against them, but your slimes' burns, freezes and so on still land on them.
     * The night's numbers (night 1..8, then the endless climb above): health, bite, XP and level. They follow what the
     * slime attackers had (measured Dec 4), so the nights are as hard as before. Each kind takes its share (hp/dmg/xp).
     * mix: how often each kind comes, by night (axe, crossbow, hammer). By day a few scouts come at you (day), so
     * there is still something to level up on. */
    dwarves: {
      hp:  [40, 80, 140, 230, 360, 540, 780, 1050],
      dmg: [8, 13, 18, 24, 31, 38, 45, 52],
      xp:  [18, 28, 40, 56, 78, 110, 150, 190],
      lv:  [4, 8, 12, 16, 20, 25, 30, 35],
      mix: [[1, 0.45, 0.15], [1, 0.6, 0.35], [1, 0.7, 0.55]],
      boss: "dw_hammer", giant: "dw_axe", volley: "dw_xbow",
      day: { every: 2.4, cap: 6, perNight: 2, max: 14, ring: [460, 620], from: 0.03 },
      perSec: 6 } };
  /* Versus (17z33, net/versus-sim.js): a race of `race` seconds, each keeper on their own side of the
   * map (spread from the middle); caches of XP every cacheEvery seconds and mini bosses at bossAt in
   * the middle; then the showdown, best of toWin rounds, in an arena in the middle. */
  /* Bloodlines (17z33, Isaac): the Hatchery's slimes are one line, parent to child, one at a time. When the one
   * you took into a run reaches Emperor (`emperor` traits) or has a great run (`great`: reached King, lasted
   * `seconds`, held `nights` in Night Siege, or finished Story), the line earns a trait, and every egg after
   * carries all of them. Each trait has levels (`max`), and the line holds `cap` levels in all. Per level:
   * a stat +`stat` (STR, AGI, VIT, INT, DEX or LUK, mostly the one its element favours), Power +`power` damage,
   * Quick Study +`learn` XP, Head Start +`skill` skill point at the start, Lucky Scales x(1 + `shiny`) shiny chance.
   * js/hatchery.js keeps the line and its family tree; the sim reads p.blood (mission-sim.js, progression.js). */
  /* When the Hatchery slimes falls in its run (Isaac): after reaching Emperor it's a valorous death, reborn into the
   * line, which carries on and earns as usual; as a King the line loses `lose.King` trait levels, as a
   * Baron (or Warden) `lose.Baron`, and nothing is earned; as a Knight or younger the whole bloodline is
   * erased and starts again. A run it survives earns as above. */
  var BLOODLINE = { emperor: 2, great: 1, seconds: 1200, nights: 6, max: 5, cap: 16, stat: 2, power: 0.04, learn: 0.06, skill: 1, shiny: 0.5,
    lose: { King: 1, Baron: 3, Warden: 3 }, slots: 3,
    names: { str: "STR", agi: "AGI", vit: "VIT", int: "INT", dex: "DEX", luk: "LUK", power: "Power", learn: "Quick Study", skill: "Head Start", shiny: "Lucky Scales" },
    weights: { fav: 40, second: 15, power: 15, learn: 10, skill: 10, shiny: 10 } };
  /* Expeditions (17z33, Isaac): while you play a run without it, the Hatchery slimes on the stand (hatched, not
   * taken in) goes exploring, and comes back when the run ends (one of at least `minSec`) with what it found,
   * for each minute out (up to `capMin`): `data` of its own element and `coins` Goo Coins, x its stage
   * (stageMul: Sprout, Squire, Knight, Baron) and x (1 + genBonus a bloodline generation, up to genMax);
   * an item at itemPer a minute (up to itemMax); a map to a rare egg at eggPer a minute (up to eggMax): the next
   * new egg is Rare or better. Nothing for a Duel, and nothing if it was the one you took in. */
  var EXPEDITION = { minSec: 60, capMin: 30, data: 4, coins: 3, stageMul: [0.5, 0.75, 1, 1.4], genBonus: 0.05, genMax: 0.5,
    itemPer: 0.03, itemMax: 0.5, eggPer: 0.012, eggMax: 0.3,
    /* with more than one hatched in the Hatchery (17z33: three slots) they go out together: the best one's finds,
     * +team for each other one, the data shared out over their elements */
    team: 0.15 };
  /* 17z33 (Isaac): your home biome (js/net/home-sim.js, js/home-ui.js). On the setup screen you pick a biome to
   * start in (or go freelance, biomeless). Your side's home stands in its land near the start, and everything
   * turns on it. Not in Night Siege, Story, Versus or a Duel.
   *   home      hp, regen (a second, with no raider within `calm`), the radius raiders hit it from (`reach`)
   *   raid      the war comes to you: the strongest neighbour sends a squad at your home `first` s in, then
   *             every `every` [min, max] s; size base + one per `perMin` minutes (up to max), a captain from
   *             `captainAt` s; each raider standing at the home takes `dmg` a second off it (x1 + year x perYear)
   *   guards    your side's slimes that stand guard at home; `hatch` the Hatchery slimes you station there
   *             (its health and damage x hpMul / dmgMul, by stage)
   *   land      on your side's land: dmg and xp; deep in enemy land (no land of yours within `deep` cells): dmg
   *   gate      your side must hold this much of the land round your home for your partner to reach these: x the
   *             share it held when the run began, never more than `cap`
   *   score     points for each land-minute (your side's share of the land, every minute) on the boards
   *   free      a freelancer has no home and no side: every biome is out to get you; xp and drops on everything */
  var HOME = {
    modes: ["open", "survival", "ranked", "weekly"],
    home: { hp: 1200, regen: 3, calm: 420, reach: 90 },
    raid: { first: 300, every: [150, 220], base: 3, perMin: 4, max: 11, captainAt: 600, dmg: 5, perYear: 0.5, warn: 25 },
    guards: { n: 2, every: 90, hatch: { hpMul: [1, 1.4, 2.2, 3.4], dmgMul: [1, 1.2, 1.6, 2.2] }, leash: 320 },
    land: { dmg: 1.12, xp: 1.2, deep: 2, deepDmg: 0.88 },
    gate: { King: 1.15, Emperor: 1.4, "Emperor+": 1.4, cap: { King: 0.35, Emperor: 0.5, "Emperor+": 0.5 } },
    radius: 12, score: 40,
    free: { xp: 1.15, bits: 1.25 },
    /* Dec 3 (Isaac: "things you can buy at the shop and things you can pick up will help your biome grow and defend
     * itself"). Upgrades to your side's home, bought from Old Glop (shop.js, kind "home") or found in chests
     * (LOOT, fx.home). Shared by everyone on that home. home-sim.js _homeUp.
     *   wall    goo walls: raiders at the home do `cut` less damage a level
     *   turret  one more turret a level: shoots the nearest raider or wild slime in `range` every `every` s,
     *           harder as the run goes on (dmg x (1 + time / grow))
     *   guard   one more guard a level, each guard `hp`/`dmg` tougher a level
     *   heart   a sturdier home: +`hp` of its health and +`regen` mending a level
     *   land    your land spreads: up to `cells` neighbouring cells near home turn to your side */
    /* how it looks (home-ui.js): a slime hut, then a house, a fortress, a castle, as its strength (every upgrade
     * level, plus a point for each tenth of the land round it your side holds) reaches these */
    looks: { house: 4, fortress: 10, castle: 17 },
    up: {
      wall:   { max: 5, cut: 0.12 },
      turret: { max: 4, every: 1.3, range: 300, dmg: 9, grow: 200 },
      guard:  { max: 4, hp: 0.2, dmg: 0.15 },
      heart:  { max: 5, hp: 0.25, regen: 0.5 },
      land:   { max: 4, cells: 3 }
    }
  };

  var VERSUS = { race: 420, spread: 1900, cacheEvery: 60, cacheOrbs: 9, cacheLv: 0.14, bossAt: [105, 210, 315], toWin: 2, countdown: 3, between: 3, roundSec: 75, arena: 650, clear: 1300, reviveSec: 6, reviveHp: 0.6,
    /* (17z33, Isaac) a 7-minute race where Emperor is in reach. Everyone starts as a Knight: Plub, Nimb or Morb,
     * or any Knight they've raised (vs-knight.js). XP and level-ups are as usual; what's different is morphing:
     * a MORPH meter (meter points a stage) fills, and once it's full and the partner is at least the stage's
     * level in `evoLv`, it morphs at once along its line's standard route, up to Emperor. Kills fill it a little
     * (meterKill, meterElite, meterBoss); the middle fills it a lot: a cache drops `cacheMeter` orbs of
     * cacheMeterVal; a mini boss pays bossMeter[n] split by the damage each partner did to it (criticals and type
     * advantage count, so the right element can beat a bigger partner to it). Whoever is clearly ahead (leadBy
     * meter points, counting a stage as `meter`) gets leadMul of what the middle pays. */
    start: ["plub", "nimb", "morb"],
    meter: 100, evoLv: { Knight: 4, Baron: 7, Warden: 7, King: 10 },
    meterKill: 1, meterElite: 3, meterBoss: 8,
    cacheMeter: 6, cacheMeterVal: 5, bossMeter: [60, 60, 80], leadBy: 25, leadMul: 0.75,
    /* Duel (MODES "duel"): no race; each keeper's partner is their Hatchery slimes as it is (form, its stage's
     * job level, its bloodline), or `fallback` at `fallbackLevel` for someone with nothing hatched yet */
    duel: { fallback: "plub", fallbackLevel: 8 } };
  /* Dec 1 (Isaac: "no matter what, if you start out as an egg, it should hatch right away if you are the player"): hatchSec 1, was 8 */
  var RESPAWN = { hatchSec: 1, near: [250, 520], shield: 10, zone: { cradle: 1300, seedling: 2200, knight: 4500 }, catchUp: 1.75, catchUpGap: 2,
    startLv: 3, startHp: 1, startHerd: 2, freshSec: 30 };   /* in the Sprout zone: wild levels capped at startLv, no LEVELS toughening, herds of
                                                             startHerd (+1 from a nest); a partner beaten within freshSec of hatching makes no nemesis */   /* in the Sprout zone: wild levels capped at startLv, no LEVELS toughening (playtest, Nov 20) */
  var BOUNTY = { streak: 3, base: 300, per: 150 };
  /* Nemeses (Nov 20; js/net/nemesis-sim.js). A wild slime that beats a keeper's partner remembers it.
   *   pts       what each kill is worth to it: a keeper's partner (any keeper) or another wild slime
   *   tiers     points for each title; past the last, one more every `beyond`. No ceiling.
   *   titles    shown over it as "<the first keeper it beat>'s <title>"
   *   perKill   a partner beaten: levels, health and damage multiplied, healed in full
   *   perWild   a wild kill: a little stronger, healed a little, a level every lvEvery of them
   *   Every new title it morphs (when its line goes further).
   *   notice    it comes for a keeper's side inside this; otherwise it hunts other biomes' slime
   *             within hunt, or roams
   *   herdFrom  from this title on it gathers its own biome's slime as a herd (herdPer more a title)
   *   conquerFrom  from this title on, standing in another biome's land for conquerSec takes it
   *   reward    XP and Drops when you finally beat it, per title */
  var NEMESIS = {
    pts: { partner: 10, wild: 1, big: 4 },
    tiers: [10, 20, 35, 55, 80, 110, 150], beyond: 50,
    titles: ["Nemesis", "Scourge", "Tyrant", "Warlord", "Calamity", "Doom", "Apocalypse"],
    perKill: { lv: 4, hp: 1.5, dmg: 1.22 },                 /* Nov 21: 4 levels a win (was 6); it morphs only when its level gets there */
    leaveSec: 90, edgeWait: 6,                              /* after beating you it heads out of the low-level area for leaveSec; one left waiting at the start's edge gives up after edgeWait s */
    perWild: { hp: 1.03, dmg: 1.01, heal: 0.2, lvEvery: 3 },
    radiusPer: 0.06, radiusMax: 1.8,
    notice: 650, hunt: 700, roam: 900,
    herdFrom: 3, herdPer: 2, herdReach: 450, herdEvery: 5,
    conquerFrom: 4, conquerSec: 8,
    reward: { xp: 80, bits: 60, orbs: 6 }
  };

  var GRASSFIRE = {
    regrow: 170, sprout: 45,
    tallIgnite: 0.6, tallSpreadGen: 4, tallSpreadChance: 0.6,
    season: { spring: 1, summer: 1.25, fall: 1.4, winter: 0.35 },    /* how readily it creeps, by season */
    wetSpread: 0.35, wetLife: 0.6                                    /* in rain: creeps less, burns out sooner */
  };
  /* Keeper Rank: the one thing a run always leaves behind. Rank XP is paid when a
   * run ends, to the profile; ranks never reset. Every rank pays Goo Coins and
   * the milestone ranks open a title in the Cabinet. */
  var RANK = {
    max: 50,
    need: { base: 120, step: 45 },          // XP from rank r to r+1 = base + step * (r - 1)
    pay: { perMinute: 10, perKill: 0.25, boss: 30, turfWar: 200, turfUnderdog: 150,
      stage: { "Seedling": 0, "Squire": 15, "Knight": 50, "Baron": 120, "Warden": 120, "Hybrid": 120, "King": 260, "Emperor": 500, "Emperor+": 650 } },
    bits: { base: 15, perRank: 5 },         // Goo Coins paid on reaching rank r
    titles: [
      { rank: 3, id: "title-rank-3", name: "Field Runner" },
      { rank: 5, id: "title-rank-5", name: "Wanderer" },
      { rank: 10, id: "title-rank-10", name: "Sigil Bearer" },
      { rank: 15, id: "title-rank-15", name: "Night Walker" },
      { rank: 20, id: "title-rank-20", name: "Gate Keeper" },
      { rank: 30, id: "title-rank-30", name: "Eclipse Chaser" },
      { rank: 40, id: "title-rank-40", name: "Royal Knight" },
      { rank: 50, id: "title-rank-50", name: "Legend of the Night" }
    ]
  };

  /* The Lab: Goo Coins buy small permanent boosts. Small on purpose: a maxed Lab
   * helps, it does not carry a bad build. `per` is the gain per level. */
  var LAB = {
    cost: [25, 50, 90, 140, 200],          // Goo Coins for level 1..5 of any upgrade
    runBitsPer: 8,                          // a finished run pays 1 Goo Coin per this much rank XP
    /* upgrades taken out of the Lab: whatever was spent on them is given back once (lab.js refundRetired).
     * Ranch Pass (17z33, Isaac): longer ranch visits, but the ranch has no time limit any more. */
    retired: { farm: { name: "Ranch Pass" }, tap: { name: "Goo Tap" }, thumb: { name: "Green Thumb" } },   /* Dec 3: Goo Tap fed the Hatchery and Green Thumb the Ranch garden, both gone */
    list: [
      { id: "vital",  name: "Vital Goo",  stat: "hp",     per: 0.02,  unit: "%", text: "Slime max health" },
      { id: "power",  name: "Battle Goo", stat: "dmg",    per: 0.015, unit: "%", text: "Damage from every move" },
      { id: "scan",   name: "Scan Range",  stat: "magnet", per: 0.05,  unit: "%", text: "Pickup range" },
      { id: "study",  name: "Study Goo",  stat: "xp",     per: 0.02,  unit: "%", text: "Job XP gained" },
      { id: "bits",   name: "Bit Finder",  stat: "bits",   per: 0.05,  unit: "%", text: "Drops found in a run" },
      { id: "warp",   name: "Warp Coil",   stat: "burst",  per: 0.04,  unit: "%", text: "Warp meter fills by itself faster" },
      { id: "swift",  name: "Swift Goo",  stat: "speed",  per: 0.01,  unit: "%", text: "Slime move speed" },
      { id: "notes",  name: "Field Notes", stat: "bxp",    per: 0.02,  unit: "%", text: "Base XP gained" },
      /* one level only, its own price: a second Sigil slot (see ITEMS) */
      { id: "port",   name: "Slimepod Port", stat: "slot", per: 1,     unit: "slot", text: "A second Sigil slot in your Slimepod", max: 1, costs: [300] },
      /* 17z33: a fourth one-run item */
      { id: "kit",    name: "Kit Bag",       stat: "useslot", per: 1,  unit: "slot", text: "Take a fourth one-run item into a run", max: 1, costs: [260] },
      /* 17z33 (Isaac): a big saving goal, +1 only: one more equipped move at every stage (skill-tree.js EQUIP) */
      { id: "moveslot", name: "Move Slot",   stat: "moveslot", per: 1, unit: "move", text: "One more equipped move at every stage (3 as a Sprout, 4 as a Knight, 5 from Baron)", max: 1, costs: [1500] },
      /* Dec 4 (Isaac): more level-up rerolls (REROLL) */
      { id: "dice",  name: "Lucky Dice",    stat: "reroll", per: 1, unit: "reroll", text: "One more level-up reroll at the start of every run", max: 5, costs: [60, 120, 200, 300, 420] }
    ]
  };

  /* Element Seeds (Dec 3; Isaac, Dec 2: "a consumable item that you just get with Goo Coins... I'm going to use my
   * goo coins to start out as a fire element"). Bought in the Lab, one kind per element; picking a locked egg in the
   * egg picker while you have its seed starts that run as that element, and the seed is used up when the run starts.
   * An egg you have opened needs no seed. price: the five base elements, and their other sides (which also skip
   * the split, so cost more). max: how many of one kind you can hold. */
  var SEEDS = { price: { base: 60, other: 120 }, max: 9 };
  /* Items you keep between runs. Three kinds, found as rare drops:
   *   sigil  a Sigil Piece, plugged into the Slimepod (one slot; the Lab's Slimepod Port adds a
   *          second). Information and utility. Dropped by biome lords.
   *   charm  worn by the partner (one slot). A small trait. Dropped by bosses.
   *   cons   used up by a run (one per run, chosen beforehand). Dropped by bosses.
   * `fx` is what it does: mission-sim.js _gear reads the numbers, game.js the screen-side ones. */
  var ITEMS = {
    /* 17z33: one-run items also turn up by luck out on the map: field (any wild slimes you beat), elite
     * (a big or elite one), and in pylon chests by tier */
    drop: { boss: 1 / 3, bossCharm: 0.6, lord: 0.5, rarity: { common: 0.75, rare: 0.21, prismatic: 0.04 },
      field: 0.004, elite: 0.04, chest: { bronze: 0.08, silver: 0.18, gold: 0.4 },
      /* 17z33: Slimepod parts (js/slimepod.js): from bosses, lords, big slimes and pylon chests */
      part: { boss: 0.3, lord: 0.5, elite: 0.012, chest: { bronze: 0.05, silver: 0.15, gold: 0.35 } } },
    useSlots: 3, useSlotsMax: 4,                               // one-run items a run can take; the Lab's Kit Bag adds one
    dupeBits: { common: 15, rare: 40, prismatic: 120 },      // gear you already own turns into Goo Coins
    maxStack: 9, maxScrolls: 12,
    list: [
      { id: "c_weather", kind: "sigil", rarity: "common", name: "Weather Eye", text: "A minute's warning before storms, meteor showers and eclipses.", fx: { weather: 1 } },
      { id: "c_egg", kind: "sigil", rarity: "common", name: "Egg Sense", text: "Slimes your horde has room for show on the minimap.", fx: { eggsense: 1 } },
      { id: "c_farm", kind: "sigil", rarity: "common", name: "Ranch Clock", text: "Slime Ranch visits last 20 seconds longer.", fx: { farm: 20 } },
      { id: "c_hatch", kind: "sigil", rarity: "rare", name: "Hatch Light", text: "+15% job XP for the first three minutes.", fx: { earlyXp: 1.15, earlyUntil: 180 } },
      { id: "m_fire", kind: "charm", rarity: "common", name: "Ember Charm", text: "+10% damage from Fire moves.", fx: { elem: "fire" } },
      { id: "m_ice", kind: "charm", rarity: "common", name: "Frost Charm", text: "+10% damage from Ice moves.", fx: { elem: "ice" } },
      { id: "m_water", kind: "charm", rarity: "common", name: "Tide Charm", text: "+10% damage from Water moves.", fx: { elem: "water" } },
      { id: "m_dark", kind: "charm", rarity: "common", name: "Shade Charm", text: "+10% damage from Dark moves.", fx: { elem: "dark" } },
      { id: "m_holy", kind: "charm", rarity: "common", name: "Halo Charm", text: "+10% damage from Holy moves.", fx: { elem: "holy" } },
      { id: "m_machine", kind: "charm", rarity: "common", name: "Gear Charm", text: "+10% damage from Machine moves.", fx: { elem: "machine" } },
      { id: "m_nature", kind: "charm", rarity: "common", name: "Leaf Charm", text: "+10% damage from Nature moves.", fx: { elem: "nature" } },
      { id: "m_slime", kind: "charm", rarity: "common", name: "Ooze Charm", text: "+10% damage from Slime moves.", fx: { elem: "slime" } },
      { id: "m_wind", kind: "charm", rarity: "common", name: "Gale Charm", text: "+10% damage from Wind moves.", fx: { elem: "wind" } },
      { id: "m_beast", kind: "charm", rarity: "common", name: "Fang Charm", text: "+10% damage from Beast moves.", fx: { elem: "beast" } },
      { id: "m_bell", kind: "charm", rarity: "common", name: "Magnet Bell", text: "+20% pickup range.", fx: { magnet: 1.2 } },
      { id: "m_heart", kind: "charm", rarity: "common", name: "Hearty Charm", text: "+6% slime health.", fx: { hp: 1.06 } },
      { id: "m_tag", kind: "charm", rarity: "rare", name: "Swift Tag", text: "The warp burst meter fills 20% faster.", fx: { burst: 1.2 } },
      { id: "m_leech", kind: "charm", rarity: "rare", name: "Leech Charm", text: "A critical hit heals 1% of your slime's health.", fx: { leech: 0.01 } },
      { id: "m_clock", kind: "charm", rarity: "prismatic", name: "Old Clock", text: "Warp bursts last a second longer.", fx: { burstTime: 1 } },
      { id: "m_prism", kind: "charm", rarity: "prismatic", name: "Prism Shard", text: "Three times the chance of a shiny morph.", fx: { shiny: 3 } },
      { id: "u_protein", kind: "cons", rarity: "common", name: "Protein", text: "Your slime hatches at level 3, with two skill points to spend.", fx: { level: 3 } },
      { id: "u_lucky", kind: "cons", rarity: "rare", name: "Lucky Charm", text: "The first morph this run is 20 times likelier to turn shiny.", fx: { luckyShiny: 20 } },
      { id: "u_wind", kind: "cons", rarity: "prismatic", name: "Second Wind", text: "Once this run, a blow that would finish your slime leaves it on half health instead.", fx: { wind: 1 } },
      /* 17z33: small head starts */
      { id: "u_str", kind: "cons", rarity: "common", name: "Power Seed", text: "Start the run with +3 STR.", fx: { attr: { str: 3 } } },
      { id: "u_agi", kind: "cons", rarity: "common", name: "Swift Seed", text: "Start the run with +3 AGI.", fx: { attr: { agi: 3 } } },
      { id: "u_vit", kind: "cons", rarity: "common", name: "Hardy Seed", text: "Start the run with +3 VIT.", fx: { attr: { vit: 3 } } },
      { id: "u_int", kind: "cons", rarity: "common", name: "Wise Seed", text: "Start the run with +3 INT.", fx: { attr: { int: 3 } } },
      { id: "u_dex", kind: "cons", rarity: "common", name: "Keen Seed", text: "Start the run with +3 DEX.", fx: { attr: { dex: 3 } } },
      { id: "u_luk", kind: "cons", rarity: "common", name: "Clover Seed", text: "Start the run with +3 LUK.", fx: { attr: { luk: 3 } } },
      { id: "u_bits", kind: "cons", rarity: "common", name: "Bit Pouch", text: "Start the run with 50 Drops.", fx: { bits: 50 } },
      { id: "u_tonic", kind: "cons", rarity: "common", name: "Sprout Tonic", text: "Crops grow 30% faster this run.", fx: { crop: 1.3 } },
      { id: "u_egg", kind: "cons", rarity: "rare", name: "Lucky Egg", text: "+10% job XP this run.", fx: { xp: 1.1 } },
      { id: "u_shiny", kind: "cons", rarity: "rare", name: "Shiny Charm", text: "Twice the chance of a shiny all run.", fx: { shiny: 2 } },
      /* 17z33 (Isaac): Slimepod parts. `slot` is the socket it fits (js/slimepod.js, data SLIMEPOD). fx keys:
       * dmg cd mspd hp xp magnet burst (multipliers), guard (damage taken, a multiplier), crit (percentage
       * points), regen (share of max health a second), burstTime (seconds). */
      { id: "p_mono", kind: "part", slot: "screen", rarity: "common", name: "Mono Screen", text: "+5% job XP.", fx: { xp: 1.05 } },
      { id: "p_grid", kind: "part", slot: "screen", rarity: "common", name: "Grid Screen", text: "+3% critical chance.", fx: { crit: 3 } },
      { id: "p_color", kind: "part", slot: "screen", rarity: "rare", name: "Color Screen", text: "+10% job XP and +10% pickup range.", fx: { xp: 1.1, magnet: 1.1 } },
      { id: "p_scope", kind: "part", slot: "screen", rarity: "rare", name: "Scope Screen", text: "+6% critical chance.", fx: { crit: 6 } },
      { id: "p_holo", kind: "part", slot: "screen", rarity: "prismatic", name: "Holo Screen", text: "+8% damage and +8% job XP.", fx: { dmg: 1.08, xp: 1.08 } },
      { id: "p_stub", kind: "part", slot: "antenna", rarity: "common", name: "Stub Antenna", text: "+15% pickup range.", fx: { magnet: 1.15 } },
      { id: "p_whip", kind: "part", slot: "antenna", rarity: "common", name: "Whip Antenna", text: "The warp burst meter fills 8% faster.", fx: { burst: 1.08 } },
      { id: "p_long", kind: "part", slot: "antenna", rarity: "rare", name: "Long Antenna", text: "+30% pickup range, warp meter 10% faster.", fx: { magnet: 1.3, burst: 1.1 } },
      { id: "p_booster", kind: "part", slot: "antenna", rarity: "prismatic", name: "Signal Booster", text: "Warp meter 25% faster, warp bursts last a second longer.", fx: { burst: 1.25, burstTime: 1 } },
      { id: "p_aa", kind: "part", slot: "battery", rarity: "common", name: "AA Battery", text: "+5% slime health.", fx: { hp: 1.05 } },
      { id: "p_coin", kind: "part", slot: "battery", rarity: "common", name: "Coin Cell", text: "Your slime runs 4% faster.", fx: { mspd: 1.04 } },
      { id: "p_lith", kind: "part", slot: "battery", rarity: "rare", name: "Lithium Cell", text: "+10% slime health, runs 5% faster.", fx: { hp: 1.1, mspd: 1.05 } },
      { id: "p_solar", kind: "part", slot: "battery", rarity: "rare", name: "Solar Cell", text: "Your slime slowly heals (0.3% of its health a second).", fx: { regen: 0.003 } },
      { id: "p_over", kind: "part", slot: "battery", rarity: "prismatic", name: "Overcharge Cell", text: "+12% slime health and heals 0.4% a second.", fx: { hp: 1.12, regen: 0.004 } },
      { id: "p_power", kind: "part", slot: "chip", rarity: "common", name: "Power Chip", text: "+5% damage.", fx: { dmg: 1.05 } },
      { id: "p_speed", kind: "part", slot: "chip", rarity: "common", name: "Speed Chip", text: "Moves recharge 5% faster.", fx: { cd: 0.95 } },
      { id: "p_guard", kind: "part", slot: "chip", rarity: "rare", name: "Guard Chip", text: "Your slime takes 10% less damage.", fx: { guard: 0.9 } },
      { id: "p_hyper", kind: "part", slot: "chip", rarity: "prismatic", name: "Hyper Chip", text: "+10% damage, moves recharge 8% faster.", fx: { dmg: 1.1, cd: 0.92 } }
    ]
  };

  /* 17z33 (Isaac): the Slimepod you carry (js/slimepod.js). Each model has sockets for parts (ITEMS kind
   * "part") and Sigil Pieces, and a small buff of its own. The Lab's Slimepod Port adds a sigil socket to any
   * model. rank: the Keeper Rank that earns it. start: parts every keeper is given once. */
  var SLIMEPOD = {
    start: ["p_mono", "p_aa"],
    slotNames: { sigil: "Sigil", screen: "Screen", antenna: "Antenna", battery: "Battery", chip: "Card Slot" },
    models: [
      { id: "dv01", name: "Slimepod", from: "", slots: ["sigil", "screen", "battery"], fx: {}, text: "The classic. Three sockets." },
      { id: "d3", name: "Pod Mk II", from: "", rank: 5, slots: ["sigil", "screen", "antenna", "battery"], fx: { hp: 1.04 }, text: "Four sockets, and +4% slime health." },
      { id: "dpower", name: "Pod Mk III", from: "", rank: 12, slots: ["sigil", "screen", "antenna", "battery", "chip"], fx: { dmg: 1.04 }, text: "Five sockets with a card slot, and +4% damage." },
      { id: "dark", name: "Pod Mk IV", from: "", rank: 25, slots: ["sigil", "screen", "antenna", "battery", "chip", "chip"], fx: { dmg: 1.04, xp: 1.04 }, text: "Six sockets, two card slots, +4% damage and job XP." }
    ]
  };
  /* Partner memories: a partner that reached Baron or beyond leaves a memory
   * of itself for its egg line. The next egg of that line hatches with a few
   * skill points already in hand. One memory per line; the best one is kept. */
  var MEMORY = {
    tier: { "Baron": 1, "Warden": 1, "Hybrid": 1, "King": 2, "Emperor": 3, "Emperor+": 3 },   // stage reached -> skill points at hatch
    max: 3
  };


  /* Infected slimes (js/net/plague-sim.js). A wild slime carrying a blight: tinted purple, it
   * attacks any slimes it can see. It goes for a keeper's side first, then for wild slimes
   * that are not infected, and for other infected ones only when it sees nothing else.
   *   firstAt, every   seconds before the first one wanders in, then the gap between them [min, max]
   *   wild             how many wander in on their own at once
   *   cap              the most infected at once, spread included
   *   sight            how far it sees, in pixels
   *   stageAt          minutes on the clock -> the stages it may arrive as
   *   hpMul/dmgMul/spdMul   against a plain one of its kind; `caught` for one that caught it from another
   *   wildMul          its damage to other wild slimes, on top (so its fights end)
   *   biteCd           seconds between its hits on a wild slime
   *   grow             kills it needs to morph, by the stage it is leaving; feedHeal is the share of health a kill gives back
   *   spreadFrom       the stage from which its hits pass the blight on; spreadChance per hit survived
   *   fightBack        seconds a wild slime keeps fighting the one that hit it
   *   pay              what beating one gives: XP orbs (each xpMul of its kind's XP), drops, and Hatchery data
   *   forgetAt         left this far behind every keeper, it is gone */
  /* Rare world events (event-sim.js, 17z33). roll: chance of none / one / two in a run (the rest
   * of the second number up to 1 is two). They land at random between window[0] and window[1]
   * seconds into the run, at least `gap` apart, each announced `warn` seconds ahead. Health grows
   * by hpPer for every keeper past the first. Pay when it falls, to everybody in the run whatever
   * their side: reward.xp of a level's XP and drops (more later on), `away` of that for anyone who
   * never came near (within `near`). */
  var WORLD_EVENTS = {
    roll: [0.55, 0.35], window: [480, 3000], gap: 600, warn: 25, near: 1400, dist: [1300, 2100], hpPer: 0.6,
    kinds: ["outbreak", "surge", "rampage", "blight"],
    dur: { outbreak: 300, surge: 300, rampage: 360, blight: 1e9 },
    reward: { xp: 0.6, away: 0.5, keeper: 0.4, bits: 90, bitsPerMin: 0.03 },
    outbreak: { hpMul: 4, dmgMul: 1.2, carriers: 2, ultAt: 20, leaves: 8, leaveR: 1500 },
    surge: { hpMul: 1.8, spdMul: 0.75, emperorAt: 30, every: 4, perStep: 3, maxRing: 4 },
    rampage: { hpMul: 1.3, spdMul: 1.1 },
    /* Dec 4 (Isaac: "a big one drops down with a big group, and it starts spreading really quickly... so you want to join
     * together and fight it to eradicate it"; "only after seven minutes"; "no limit on how many it can infect... the game
     * doesn't end unless the Blight Mother kills you and your teammates"): Blight Fall. Never before `minTime` s into the
     * run, only with company. The Brood Mother lands with `pack` infected round her. Every Blight slime puffs spores every
     * `spore` s, infecting the nearest healthy wild slime within `sporeR` `chance` of the time (no cap); a newly caught one
     * spreads only after `mature` s. Where Blight slimes go, the land turns to the Blight biome (`land` every `landEvery`
     * s under each one), and healthy wild slimes on Blight land catch it (`landCatch` of them every `landEvery` s).
     * No clock and no limit: it goes on until every Blight slime is dead (pay x`payMul`, the land handed back). The run
     * only ends the usual way, when everyone is down. */
    blight: { minTime: 420, hpMul: 5, dmgMul: 1.3, size: 1.3, pack: 8, spore: [9, 14], sporeR: 240, chance: 0.6, mature: 20, landEvery: 3, landCatch: 0.08, payMul: 1.5 },
    /* 17z33 (Isaac: make multiplayer more appealing): with 2+ keepers in the run, events stop being rare.
     * The first comes `first` seconds in (counted from when the second keeper is there), then one every `every`
     * seconds after the last one ended. Solo keeps the rare roll. `crew`: +pay for every other keeper who came. */
    together: { players: 2, first: [300, 600], every: [900, 1500], crew: 0.2, crewMax: 0.6 }
  };

  /* Dec 4 (Isaac: "how can we make the multiplayer feel more real in survival mode... more streamlined and dynamic"):
   * net/rally-sim.js. All only with `players` or more keepers in a Survival run.
   *   wanted  every `every` s the leading keeper (level, then KOs) is Most Wanted: marked on every minimap, with a price on
   *           their head (base Drops, +perMin a minute they stay on top, up to max) paid to whoever beats them in PvP
   *   cache   a Sky Cache falls between the keepers (first after `first`, then every `every` s), announced `warn` s ahead;
   *           the first to open it takes bits, xp (of a level) and a gold chest's worth
   *   turf    every `every` s: when a side's land passes one of `marks`, or a side is wiped off the map, everyone is told,
   *           with the names of the keepers on that side
   *   truce   while a world event is live, keepers cannot hurt each other (they have a common enemy) */
  var RALLY = {
    players: 2,
    wanted: { every: 60, base: 200, perMin: 40, max: 1500 },
    cache: { first: [240, 420], every: [360, 540], warn: 15, bits: [250, 400], xp: 0.5 },
    turf: { every: 10, marks: [0.25, 0.5, 0.75] },
    truce: true
  };

  var PLAGUE = {
    firstAt: 75, every: [55, 85], wild: 2, cap: 6, sight: 430,
    stageAt: [[0, ["Young (Knight)"]], [5, ["Young (Knight)", "Grown (Baron)"]], [12, ["Grown (Baron)"]], [18, ["Grown (Baron)", "Full (King)"]]],
    hpMul: 3, dmgMul: 1.5, spdMul: 1.1,
    caught: { hpMul: 1.6, dmgMul: 1.2, spdMul: 1.05 },
    wildMul: 2.2, biteCd: 0.8,
    grow: [4, 6, 12, 24, 40], feedHeal: 0.1,
    /* Dec 4 (Isaac: "an infected slime... aggressive towards everything, and if it levels up and gets to a really big form,
     * it can spread its disease around"): it spreads once it has grown to `spreadFrom` (4: King): by its bite (spreadChance),
     * and with a spore cloud every `spores.every` s that infects one wild slime within `spores.r` (never more than cap). */
    spreadFrom: 4, spreadChance: 0.35, spores: { every: [9, 14], r: 150 },
    fightBack: 3,
    pay: { xpOrbs: 5, xpMul: 1.2, bits: 18, data: 8 },
    forgetAt: 2400
  };

  /* Dec 4: the rival (another keeper and slime on the map) is gone (Isaac: "since we got away from the... tamer thing, the
   * rival doesn't really make sense"). */
  var SKILL_CARDS = { count: 3, newWeight: 3, ownedWeight: 2, passiveWeight: 1 };
  /* Dec 4 (Isaac: "I want the same stat like abilities and roles to be accessible to the enemies... I want them to level up
   * as they kill things, and I want them to also increase stats... some of them might be able to use their stats and
   * skills to their advantage and be stronger than you"). Any enemy (wild slime, dwarf, Crowned, boss) that knocks
   * something out earns XP: `xp` for what it beat (your slime, a slime fighting at your side or in your horde, another
   * wild slime, an egg in Night Siege). Every `need` XP (+ needPer more for each level it already grew) it goes up a
   * level, with no cap (max 0), and raises a stat the way you do (STAT_PICKS: same tiers), leaning `lean` of the time to
   * what suits it: a bruiser STR and VIT, a swarm slime AGI, a crossbowman DEX, the rest whatever it raised before.
   * What a point does for it (`per`): STR and INT its bite and moves, VIT its health (and it heals that much), AGI its
   * speed and dodging, DEX its aim, LUK its chance of a critical hit on you. Its move comes round faster by `moveCd` a
   * level. A grown one shows little gold chevrons over its health bar. */
  var FOE_GROW = { on: true, xp: { player: 6, ally: 2, wild: 1, egg: 2 }, need: 2, needPer: 1, max: 0, lean: 0.6,   /* max 0: no cap (Dec 4, Isaac: "Don't cap it. They can just keep growing") */ heal: 0.25,
    per: { str: 0.05, int: 0.05, vit: 0.07, agi: 0.025, agiFlee: 2, dex: 3, luk: 1.5 }, critMul: 1.5, moveCd: 0.06, moveCdMin: 0.5 };
  /* Dec 4 (Isaac: "incorporate it into the skill card area. So when we get a skill level up, um, below it, we should have
   * like three or four... different stats... the only way we can level them up is just kind of like random... it rotates
   * randomly. That way, your build doesn't necessarily go the way you want"). Base levels no longer give status points to
   * spend. Instead every job level comes with a pick: `count` stats at random (of STR, AGI, VIT, INT, DEX, LUK), and the
   * one you click goes up by `raise`. Measured: the old base levels gave about one raise a job level, so the pace is the
   * same. While your horde can still grow, `hordeChance` of the time one of the picks is a horde slot instead (the slots
   * used to be bought with status points). A Clear Slime's reward for taking its element is `clearPicks` extra picks. */
  /* Dec 4 (Isaac: "sometimes... instead of luck being plus one or plus two, it's like plus three or four... rare... different
   * tiers"): each stat on offer rolls its own tier. tiers: how much it raises the stat, how often (weights), and its name on
   * the button. On average a pick gives about 1.3 (it was 1). */
  /* Dec 4 (Isaac: "a reroll button for when we get our skills... roll both the skill and the stat upgrades"): one reroll
   * deals new skill cards and new stat picks together (only the ones still waiting). A run starts with `start`, gets one
   * more every `every` job levels, and the Lab's Lucky Dice adds more at the start. */
  var REROLL = { on: true, start: 2, every: 5 };
  /* agiSpeed (Dec 5, Isaac): each point of AGI past the first also adds this much movement speed, up to agiSpeedMax */
  var STAT_PICKS = { on: true, count: 4, raise: 1, hordeChance: 0.3, clearPicks: 3, agiSpeed: 0.004, agiSpeedMax: 0.15,
    tiers: [ { raise: 1, w: 78 }, { raise: 2, w: 15, name: "Good" }, { raise: 3, w: 5.5, name: "Rare" }, { raise: 4, w: 1.5, name: "Jackpot" } ] };

  /* Pacing (Nov 16): the opening was slow for what it paid.
   *   jobEarly              the first job levels cost this fraction of the curve,
   *                         so the first skill points arrive within seconds
   *   baseEarly             the first base levels cost this many times the curve
   *                         (Nov 18: base level 4 was arriving 15 s into the fighting)
   *   openRate, openCap     more spawns and a higher limit for the first
   *                         `openUntil` seconds, easing back over `openFade`
   *   openHp                and those early enemies have this much health,
   *                         so there are more fights and each ends sooner
   *   group                 enemies arrive together, a few at a time, at one
   *                         edge of the screen instead of one by one
   *   magnet*               XP comes to you from further and faster, and a
   *                         job level-up pulls in everything within levelMagnet */
  var PACING = {
    jobEarly: [0.55, 0.55, 0.65, 0.75, 0.85, 0.93],
    baseEarly: [2.2, 1.6, 1.3, 1.1],
    openRate: 1.45, openCap: 2, openHp: 1, openUntil: 180, openFade: 120,
    /* Health by stage, for the rank and file (bosses, lords and field Emperors are untouched). Babies
     * take two hits from a fresh partner (one once its damage is up by about a third), Squire two or three, and each stage up asks for more. */
    stageHp: { "Seedling I": 0.37, "Seedling II (Squire)": 0.38, "Young (Knight)": 0.5, "Grown (Baron)": 0.65, "Warden": 0.65, "Full (King)": 0.33, "King (Emperor)": 0.7, "King (Emperor+)": 0.7 },
    /* The field stays on Kings from minute 24 to 72 while the partner keeps growing, so
     * Kings toughen over that stretch (x1 at `from` minutes, + perMin a minute, up to max). */
    lateHp: { "Full (King)": { from: 24, perMin: 0.025, max: 2.5 } },
    /* Enemy health against the clock, sized to what a build with its status points spent can do
     * (ro-stats.js): [minute, multiplier]. It does not look at the player: spend the points and the
     * table above holds; leave them and everything takes about 1.5x the hits by the Baron era
     * and more than twice by the King era. Bosses and lords included; swarm Babies are not. */
    buildHp: [[0, 1], [4, 1.1], [9, 1.25], [15, 1.5], [22, 1.8], [32, 2.15], [50, 2.6], [80, 3.2]],
    followPartner: false,                      /* the field's stage follows the clock only; it used to wait for the partner to morph */
    belowShare: 0.4,                           /* how much of the field is the stage below (was 0.2): little ones to cut through */
    group: { min: 3, max: 4, spread: 44 },
    /* 17z33: a small magnet to start (you nearly walk over a drop to take it); pickup-range boosts grow it.
     * Drops don't drift: they wait until they're inside it. */
    magnetRadius: 50, magnetSpeed: 430,
    /* 17z33 (Isaac: "for my friend the gems didn't come, he had to stand on them"): the host sees a guest where it
     * was a moment ago, so a guest's pull reaches this much further to make up the lag (about 0.25 s of walking) */
    remoteMagnet: 42, levelMagnet: 650, xpOrbScale: 1.35,
  };

  var LEASH = {
    offsetBehind: 40,
    /* the partner fights close to its keeper, so where you run matters */
    roamRadius: 130,
    returnRadius: 175,
    /* it walks toward the nearest wild slimes only if that one is within this of the keeper
     * (about a third of the screen across). Before Nov 17 there was no limit: it strained
     * toward whatever was nearest, however far. A clicked target is not limited by this. */
    seekRadius: 300,
    holdRange: 52,
    feedRadius: 46,
    fieldFeedRadius: 64,
    goRadius: 300,   /* how far from the keeper a click can send the partner */
    goHold: 0.75,    /* seconds it waits there before fighting on its own again */
    unstick: 18
  };

  var FAINT = {
    duration: 3.2,
    reviveHpRatio: 0.22
  };

  var WEAPONS = {
    emberLob: {
      id: "emberLob",
      name: "Ember Lob",
      type: "projectile",
      maxLevel: 5,
      color: "#ff8a2a",
      glow: "#ffd27a",
      summary: "Hurls small fireballs at the nearest foe.",
      levels: [
        { damage: 14, cooldown: 0.7, count: 1, speed: 340, pierce: 0, radius: 6, spread: 0.16, knockback: 40 },
        { damage: 18, cooldown: 0.62, count: 1, speed: 360, pierce: 0, radius: 7, spread: 0.16, knockback: 45 },
        { damage: 22, cooldown: 0.56, count: 2, speed: 380, pierce: 1, radius: 7, spread: 0.2, knockback: 50 },
        { damage: 28, cooldown: 0.5, count: 2, speed: 400, pierce: 1, radius: 8, spread: 0.22, knockback: 55 },
        { damage: 36, cooldown: 0.44, count: 3, speed: 430, pierce: 2, radius: 9, spread: 0.24, knockback: 60 }
      ]
    },
    blazeCoat: {
      id: "blazeCoat",
      name: "Blaze Coat",
      type: "aura",
      maxLevel: 5,
      color: "#ff5a1a",
      glow: "#ffb040",
      summary: "A burning ring that scorches anything nearby.",
      levels: [
        { damage: 8, cooldown: 0.45, radius: 52 },
        { damage: 11, cooldown: 0.4, radius: 62 },
        { damage: 15, cooldown: 0.36, radius: 74 },
        { damage: 20, cooldown: 0.32, radius: 88 },
        { damage: 28, cooldown: 0.28, radius: 104 }
      ]
    },
    magmaPearls: {
      id: "magmaPearls",
      name: "Magma Pearls",
      type: "orbit",
      maxLevel: 5,
      color: "#7ecbff",
      glow: "#d4f0ff",
      summary: "Shield orbs circle you and smash into enemies.",
      levels: [
        { damage: 12, cooldown: 0.28, count: 1, radius: 44, size: 8, spin: 2.4 },
        { damage: 15, cooldown: 0.26, count: 2, radius: 48, size: 8, spin: 2.5 },
        { damage: 19, cooldown: 0.24, count: 2, radius: 54, size: 9, spin: 2.7 },
        { damage: 24, cooldown: 0.22, count: 3, radius: 60, size: 10, spin: 2.9 },
        { damage: 32, cooldown: 0.2, count: 4, radius: 68, size: 11, spin: 3.2 }
      ]
    },
    moltenCuff: {
      id: "moltenCuff",
      name: "Molten Cuff",
      type: "arc",
      maxLevel: 5,
      color: "#ffd36a",
      glow: "#fff3c0",
      summary: "A sweeping claw slash in the direction you face.",
      levels: [
        { damage: 22, cooldown: 1.05, range: 58, arc: 0.95, duration: 0.16, knockback: 90 },
        { damage: 28, cooldown: 0.95, range: 66, arc: 1.05, duration: 0.17, knockback: 100 },
        { damage: 36, cooldown: 0.86, range: 74, arc: 1.15, duration: 0.18, knockback: 110 },
        { damage: 46, cooldown: 0.78, range: 84, arc: 1.25, duration: 0.2, knockback: 125 },
        { damage: 60, cooldown: 0.7, range: 96, arc: 1.4, duration: 0.22, knockback: 140 }
      ]
    },
    singeBlob: {
      id: "singeBlob",
      name: "Singe Blob",
      type: "projectile",
      maxLevel: 5,
      signature: true,
      color: "#ff4d1a",
      glow: "#ffcf6b",
      summary: "Plubar's heavy fireball. Hits hard and punches through.",
      levels: [
        { damage: 34, cooldown: 1.15, count: 1, speed: 300, pierce: 2, radius: 12, spread: 0.1, knockback: 80 },
        { damage: 42, cooldown: 1.05, count: 1, speed: 320, pierce: 3, radius: 13, spread: 0.1, knockback: 90 },
        { damage: 52, cooldown: 0.95, count: 2, speed: 340, pierce: 3, radius: 14, spread: 0.18, knockback: 100 },
        { damage: 64, cooldown: 0.88, count: 2, speed: 360, pierce: 4, radius: 15, spread: 0.2, knockback: 110 },
        { damage: 80, cooldown: 0.8, count: 3, speed: 380, pierce: 5, radius: 16, spread: 0.22, knockback: 120 }
      ]
    },
    kindleHomer: {
      id: "kindleHomer",
      name: "Kindle Homer",
      type: "missile",
      maxLevel: 5,
      signature: true,
      color: "#5ad0ff",
      glow: "#b8f0ff",
      summary: "Homing organic missiles from Pluboom's chest cannons.",
      levels: [
        { damage: 28, cooldown: 1.35, count: 2, speed: 240, pierce: 0, radius: 8, homing: 5.5, knockback: 50, life: 1.8 },
        { damage: 34, cooldown: 1.22, count: 2, speed: 260, pierce: 0, radius: 8, homing: 6, knockback: 55, life: 1.9 },
        { damage: 42, cooldown: 1.1, count: 3, speed: 280, pierce: 1, radius: 9, homing: 6.5, knockback: 60, life: 2.0 },
        { damage: 52, cooldown: 1.0, count: 3, speed: 300, pierce: 1, radius: 10, homing: 7, knockback: 70, life: 2.1 },
        { damage: 66, cooldown: 0.9, count: 4, speed: 320, pierce: 1, radius: 11, homing: 7.5, knockback: 80, life: 2.2 }
      ]
    },
    scorchOutburst: {
      id: "scorchOutburst",
      name: "Scorch Outburst",
      type: "nova",
      maxLevel: 5,
      signature: true,
      color: "#ffd200",
      glow: "#fff4a0",
      summary: "Plubomar gathers a sun and hurls it. Explodes on impact.",
      levels: [
        { damage: 70, cooldown: 2.4, count: 1, speed: 210, radius: 16, explode: 70, knockback: 140, life: 2.2 },
        { damage: 85, cooldown: 2.2, count: 1, speed: 220, radius: 18, explode: 82, knockback: 150, life: 2.3 },
        { damage: 105, cooldown: 2.0, count: 1, speed: 230, radius: 20, explode: 96, knockback: 160, life: 2.4 },
        { damage: 130, cooldown: 1.85, count: 1, speed: 240, radius: 22, explode: 110, knockback: 170, life: 2.5 },
        { damage: 160, cooldown: 1.7, count: 1, speed: 250, radius: 24, explode: 128, knockback: 180, life: 2.6 }
      ]
    },
    plainFling: {
      id: "plainFling",
      name: "Plain Fling",
      type: "projectile",
      maxLevel: 5,
      signature: true,
      color: "#b6d94c",
      glow: "#e8ff8a",
      summary: "Volmar's messy lob. Slow, but it sticks and splatters.",
      levels: [
        { damage: 16, cooldown: 1.1, count: 1, speed: 220, pierce: 0, radius: 10, spread: 0.2, knockback: 30, slow: 0.7, slowTime: 0.8 },
        { damage: 20, cooldown: 1.0, count: 2, speed: 230, pierce: 0, radius: 11, spread: 0.25, knockback: 34, slow: 0.65, slowTime: 0.9 },
        { damage: 26, cooldown: 0.9, count: 2, speed: 240, pierce: 1, radius: 12, spread: 0.28, knockback: 38, slow: 0.6, slowTime: 1.0 },
        { damage: 32, cooldown: 0.82, count: 3, speed: 250, pierce: 1, radius: 13, spread: 0.3, knockback: 42, slow: 0.55, slowTime: 1.1 },
        { damage: 40, cooldown: 0.74, count: 3, speed: 260, pierce: 1, radius: 14, spread: 0.32, knockback: 46, slow: 0.5, slowTime: 1.2 }
      ]
    },
    hailJet: {
      id: "hailJet",
      name: "Hail Jet",
      type: "projectile",
      maxLevel: 5,
      color: "#4aa7ff",
      glow: "#b8e0ff",
      summary: "A freezing burst of blue flame at the nearest foe.",
      levels: [
        { damage: 13, cooldown: 0.72, count: 1, speed: 350, pierce: 0, radius: 6, spread: 0.14, knockback: 38 },
        { damage: 17, cooldown: 0.64, count: 1, speed: 370, pierce: 0, radius: 7, spread: 0.14, knockback: 42 },
        { damage: 21, cooldown: 0.56, count: 2, speed: 390, pierce: 1, radius: 7, spread: 0.2, knockback: 48 },
        { damage: 27, cooldown: 0.5, count: 2, speed: 410, pierce: 1, radius: 8, spread: 0.22, knockback: 52 },
        { damage: 34, cooldown: 0.44, count: 3, speed: 430, pierce: 2, radius: 9, spread: 0.24, knockback: 58 }
      ]
    },
    rimeJet: {
      id: "rimeJet",
      name: "Rime Jet",
      type: "projectile",
      maxLevel: 5,
      signature: true,
      color: "#7ecbff",
      glow: "#e8f6ff",
      summary: "Nimbor's blue fire stream. Fast and piercing.",
      levels: [
        { damage: 30, cooldown: 1.05, count: 1, speed: 420, pierce: 3, radius: 10, spread: 0.08, knockback: 70 },
        { damage: 38, cooldown: 0.95, count: 1, speed: 440, pierce: 3, radius: 11, spread: 0.08, knockback: 80 },
        { damage: 48, cooldown: 0.86, count: 2, speed: 460, pierce: 4, radius: 12, spread: 0.16, knockback: 90 },
        { damage: 60, cooldown: 0.78, count: 2, speed: 480, pierce: 4, radius: 13, spread: 0.18, knockback: 100 },
        { damage: 76, cooldown: 0.7, count: 3, speed: 500, pierce: 5, radius: 14, spread: 0.2, knockback: 110 }
      ]
    },
    shiverSwipe: {
      id: "shiverSwipe",
      name: "Shiver Swipe",
      type: "arc",
      maxLevel: 5,
      signature: true,
      color: "#c9e8ff",
      glow: "#ffffff",
      summary: "Nimbaro's wide freezing slash.",
      levels: [
        { damage: 40, cooldown: 0.95, range: 70, arc: 1.2, duration: 0.18, knockback: 120 },
        { damage: 50, cooldown: 0.86, range: 78, arc: 1.28, duration: 0.19, knockback: 130 },
        { damage: 64, cooldown: 0.78, range: 88, arc: 1.36, duration: 0.2, knockback: 140 },
        { damage: 80, cooldown: 0.7, range: 98, arc: 1.45, duration: 0.21, knockback: 155 },
        { damage: 100, cooldown: 0.64, range: 110, arc: 1.55, duration: 0.22, knockback: 170 }
      ]
    },
    slushHunter: {
      id: "slushHunter",
      name: "Graceful Cannon",
      type: "missile",
      maxLevel: 5,
      signature: true,
      color: "#9ad8ff",
      glow: "#ffffff",
      summary: "Nimborus's homing beam-missiles.",
      levels: [
        { damage: 32, cooldown: 1.2, count: 3, speed: 300, pierce: 0, radius: 7, homing: 7, knockback: 55, life: 1.9 },
        { damage: 40, cooldown: 1.1, count: 3, speed: 320, pierce: 1, radius: 8, homing: 7.4, knockback: 60, life: 2.0 },
        { damage: 50, cooldown: 1.0, count: 4, speed: 340, pierce: 1, radius: 8, homing: 7.8, knockback: 70, life: 2.1 },
        { damage: 64, cooldown: 0.9, count: 4, speed: 360, pierce: 1, radius: 9, homing: 8.2, knockback: 80, life: 2.2 },
        { damage: 80, cooldown: 0.82, count: 5, speed: 380, pierce: 2, radius: 10, homing: 8.6, knockback: 90, life: 2.3 }
      ]
    },
    plainSpurt: {
      id: "plainSpurt",
      name: "Plain Spurt",
      type: "projectile",
      maxLevel: 3,
      color: "#c8f0ff",
      glow: "#ffffff",
      summary: "A short-range bubble spit. Weak, but it is a start.",
      levels: [
        { damage: 6, cooldown: 1.15, count: 1, speed: 200, pierce: 0, radius: 5, spread: 0.1, knockback: 16, life: 0.42 },
        { damage: 8, cooldown: 1.05, count: 1, speed: 210, pierce: 0, radius: 5, spread: 0.1, knockback: 18, life: 0.46 },
        { damage: 10, cooldown: 0.95, count: 1, speed: 220, pierce: 0, radius: 6, spread: 0.12, knockback: 20, life: 0.5 }
      ]
    },
    scorchLob: {
      id: "scorchLob",
      name: "Scorch Lob",
      type: "projectile",
      maxLevel: 3,
      color: "#ff9a3a",
      glow: "#ffd27a",
      summary: "Plubel's tiny fire spit. Close range and modest punch.",
      levels: [
        { damage: 9, cooldown: 0.95, count: 1, speed: 240, pierce: 0, radius: 5, spread: 0.12, knockback: 22, life: 0.52 },
        { damage: 12, cooldown: 0.88, count: 1, speed: 255, pierce: 0, radius: 6, spread: 0.12, knockback: 26, life: 0.56 },
        { damage: 15, cooldown: 0.8, count: 1, speed: 270, pierce: 0, radius: 6, spread: 0.14, knockback: 30, life: 0.6 }
      ]
    },
    shiverSlug: {
      id: "shiverSlug",
      name: "Shiver Slug",
      type: "projectile",
      maxLevel: 3,
      color: "#9ad8ff",
      glow: "#e8f6ff",
      summary: "Nimbin's chilly bubble spit. Short and sharp.",
      levels: [
        { damage: 9, cooldown: 0.95, count: 1, speed: 240, pierce: 0, radius: 5, spread: 0.12, knockback: 22, life: 0.52 },
        { damage: 12, cooldown: 0.88, count: 1, speed: 255, pierce: 0, radius: 6, spread: 0.12, knockback: 26, life: 0.56 },
        { damage: 15, cooldown: 0.8, count: 1, speed: 270, pierce: 0, radius: 6, spread: 0.14, knockback: 30, life: 0.6 }
      ]
    }
  };

  var STAT_UPGRADES = {
    speed: {
      id: "speed",
      name: "Speed Up",
      summary: "Move 12% faster.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.speedMul *= 1.12;
      }
    },
    magnet: {
      id: "magnet",
      name: "Surge Mantle",
      summary: "Pull XP and snacks from farther away.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.magnetMul *= 1.22;
      }
    },
    maxHp: {
      id: "maxHp",
      name: "Vital Boost",
      summary: "Raise max Health and heal a little.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.maxHpMul *= 1.16;
        stats.healOnTake = 0.2;
      }
    },
    damage: {
      id: "damage",
      name: "Power Up",
      summary: "All attacks deal 14% more damage.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.damageMul *= 1.14;
      }
    },
    cooldown: {
      id: "cooldown",
      name: "Quick Claws",
      summary: "Weapons fire 10% more often.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.cooldownMul *= 0.9;
      }
    }
  };

  /* Evolution rules:
   * to: form id
   * minLevel, minHpRatio (Dec 4: food and happiness are gone)
   * optional: kind "neglect" | "recover" | "standard"
   */
  var SPECIES = {
    eggform_plub: {
      id: "eggform_plub",
      name: "Egg",
      stage: "Egg",
      line: "plub",
      color: "#e88928",
      belly: "#f3ddb0",
      radius: 10,
      base: { maxHp: 70, speed: 42, magnet: 70, damage: 1 },
      startWeapon: null,
      eggFrame: "egg_08",
      hatchTo: "plubi",
      evolutions: []
    },
    eggform_nimb: {
      id: "eggform_nimb",
      name: "Egg",
      stage: "Egg",
      line: "nimb",
      color: "#4aa7ff",
      belly: "#e8f0ff",
      radius: 10,
      base: { maxHp: 70, speed: 42, magnet: 70, damage: 1 },
      startWeapon: null,
      eggFrame: "egg_09",
      hatchTo: "nimbi",
      evolutions: []
    },
    plubi: {
      id: "plubi",
      name: "Plubi",
      stage: "Seedling",
      line: "plub",
      color: "#2a2a30",
      belly: "#f0e8c0",
      radius: 8,
      base: { maxHp: 62, speed: 108, magnet: 74, damage: 0.7 },
      startWeapon: "plainSpurt",
      evolutions: [
        { to: "plubel", kind: "standard", minLevel: 2, minHpRatio: 0.3 }
      ]
    },
    plubel: {
      id: "plubel",
      name: "Plubel",
      stage: "Squire",
      line: "plub",
      color: "#e87880",
      belly: "#f3ddb0",
      radius: 9,
      base: { maxHp: 82, speed: 124, magnet: 80, damage: 0.85 },
      startWeapon: "scorchLob",
      evolutions: [
        { to: "plub", kind: "standard", minLevel: 4, minHpRatio: 0.35 }
      ]
    },
    nimbi: {
      id: "nimbi",
      name: "Nimbi",
      stage: "Seedling",
      line: "nimb",
      color: "#e06078",
      belly: "#f8d0d8",
      radius: 8,
      base: { maxHp: 62, speed: 108, magnet: 74, damage: 0.7 },
      startWeapon: "plainSpurt",
      evolutions: [
        { to: "nimbin", kind: "standard", minLevel: 2, minHpRatio: 0.3 }
      ]
    },
    nimbin: {
      id: "nimbin",
      name: "Nimbin",
      stage: "Squire",
      line: "nimb",
      color: "#e8d0a0",
      belly: "#f4e8c8",
      radius: 9,
      base: { maxHp: 82, speed: 126, magnet: 80, damage: 0.85 },
      startWeapon: "shiverSlug",
      evolutions: [
        { to: "nimb", kind: "standard", minLevel: 4, minHpRatio: 0.35 }
      ]
    },
    plub: {
      id: "plub",
      name: "Plub",
      stage: "Knight",
      line: "plub",
      starter: true,
      color: "#f0a030",
      belly: "#f3ddb0",
      radius: 16,
      base: { maxHp: 110, speed: 150, magnet: 86, damage: 1 },
      startWeapon: "emberLob",
      evolutions: [
        {
          to: "plubar",
          kind: "standard",
          minLevel: 8,
          minHpRatio: 0.4
        },
        {
          to: "volmar",
          kind: "neglect",
          minLevel: 8,
          minHpRatio: 0
        }
      ]
    },
    plubar: {
      id: "plubar",
      name: "Plubar",
      stage: "Baron",
      line: "plub",
      color: "#e88928",
      belly: "#f0d7a4",
      radius: 22,
      base: { maxHp: 160, speed: 145, magnet: 94, damage: 1.15 },
      signatureWeapon: "singeBlob",
      evolutions: [
        {
          to: "pluboom",
          kind: "standard",
          minLevel: 15,
          minHpRatio: 0.5
        }
      ]
    },
    pluboom: {
      id: "pluboom",
      name: "Pluboom",
      stage: "King",
      color: "#c45a3a",
      belly: "#6a7a88",
      radius: 26,
      base: { maxHp: 220, speed: 148, magnet: 102, damage: 1.3 },
      signatureWeapon: "kindleHomer",
      evolutions: [
        {
          to: "plubomar",
          kind: "standard",
          minLevel: 22,
          minHpRatio: 0.6
        }
      ]
    },
    plubomar: {
      id: "plubomar",
      name: "Plubomar",
      stage: "Emperor",
      color: "#e8a020",
      belly: "#f3e2b0",
      radius: 26,
      base: { maxHp: 280, speed: 160, magnet: 114, damage: 1.5 },
      signatureWeapon: "scorchOutburst",
      evolutions: []
    },
    volmar: {
      id: "volmar",
      name: "Volmar",
      stage: "Baron",
      color: "#7a5aa0",
      belly: "#c9b07a",
      radius: 20,
      base: { maxHp: 140, speed: 120, magnet: 90, damage: 0.85 },
      signatureWeapon: "plainFling",
      evolutions: [
        {
          to: "plubar",
          kind: "recover",
          minLevel: 10,
          minHpRatio: 0.5
        }
      ]
    },
    nimb: {
      id: "nimb",
      name: "Nimb",
      stage: "Knight",
      line: "nimb",
      starter: true,
      unlock: { type: "evolveTo", form: "plubar", alsoTime: 180 },
      unlockHint: "Morph Plub into Plubar, or survive 3:00 in a single run.",
      color: "#d8dce8",
      belly: "#f0c878",
      radius: 16,
      base: { maxHp: 108, speed: 152, magnet: 86, damage: 1 },
      startWeapon: "hailJet",
      evolutions: [
        {
          to: "nimbor",
          kind: "standard",
          minLevel: 8,
          minHpRatio: 0.4
        },
        {
          to: "volmar",
          kind: "neglect",
          minLevel: 8,
          minHpRatio: 0
        }
      ]
    },
    nimbor: {
      id: "nimbor",
      name: "Nimbor",
      stage: "Baron",
      line: "nimb",
      color: "#f4f6fa",
      belly: "#3a4a6a",
      radius: 22,
      base: { maxHp: 155, speed: 165, magnet: 94, damage: 1.15 },
      signatureWeapon: "rimeJet",
      evolutions: [
        {
          to: "nimbaro",
          kind: "standard",
          minLevel: 15,
          minHpRatio: 0.5
        }
      ]
    },
    nimbaro: {
      id: "nimbaro",
      name: "Nimbaro",
      stage: "King",
      color: "#e8ecf4",
      belly: "#2a3548",
      radius: 24,
      base: { maxHp: 210, speed: 170, magnet: 102, damage: 1.3 },
      signatureWeapon: "shiverSwipe",
      evolutions: [
        {
          to: "nimborus",
          kind: "standard",
          minLevel: 22,
          minHpRatio: 0.6
        }
      ]
    },
    nimborus: {
      id: "nimborus",
      name: "Nimborus",
      stage: "Emperor",
      color: "#b8c4d4",
      belly: "#6aa0d0",
      radius: 26,
      base: { maxHp: 270, speed: 175, magnet: 114, damage: 1.5 },
      signatureWeapon: "slushHunter",
      evolutions: []
    }
  };

  var STARTERS = ["plub", "nimb"];

  /* Egg-pick options. `line` matches SPECIES.line and the knight id. */
  var EGGS = [
    { id: "plub", name: "Plub Line", egg: "eggform_plub", hatch: "plubi", frame: "egg_08", blurb: "Hatches into Plubi, then Plubel, then Plub." },
    { id: "nimb", name: "Nimb Line", egg: "eggform_nimb", hatch: "nimbi", frame: "egg_09", blurb: "Hatches into Nimbi, then Nimbin, then Nimb." }
  ];

  /* The egg always hatches at exactly `time` seconds (no shortcuts).
   * No enemies spawn until `enemyLead` seconds before the hatch, then the
   * opening wave floods in (`openingFlood` Belin). */
  var HATCH = {
    time: 1,             /* Dec 1 (Isaac: "start off as an egg and hatch immediately"): one second, long enough to see it crack. Was 8.
                          * An egg you come back as after falling is the same (RESPAWN.hatchSec). */
    enemyLead: 0,        /* nothing arrives before you are out of the shell (was 1 s before the hatch) */
    openingFlood: 4,
    feedBonus: 0,
    protectBonus: 0,
    protectRadius: 90
  };

  /* Hold-E rescue. Solo mode (starting party size 1) gets one self-revive
   * charge per round after a terminal death. Party mode (humans + configured
   * CPU teammates >= 2 at start) is teammate-only, needs 2 living, no self
   * or last-survivor exception. */
  var PARTY_REVIVE = {
    hold: 3,
    radius: 80,
    hpRatio: 0.4,
    keeperHpRatio: 0.5,
    minLiving: 1           /* 17z33 (Isaac): the last one standing can pick a friend up (was 2: no last-survivor revive) */
  };
  /* Survival, Open World (17z33, Isaac). Alone, one death ends the run. With friends you go down and a timer
   * starts: first `first` seconds, `more` longer each time after. A friend who reaches your partner before it runs
   * out revives you where you fell, slime and all; if it runs out, you start over near the start as a fresh egg
   * (modes-sim.js _respawn). Everyone down at once: the run is over. */
  /* 17z33 (Isaac): 45 s to reach a downed friend (was 15), still 20 s more each later fall; the downed player can opt out and respawn as an egg at once */
  var DOWN_TIMER = { first: 45, more: 20 };

  /* Mission weather (the list of skies and their numbers) lives in js/weather.js. */

  var LINES = {
    plub: { egg: "eggform_plub", seedling: "plubi", training: "plubel", knight: "plub", baron: "plubar" },
    nimb: { egg: "eggform_nimb", seedling: "nimbi", training: "nimbin", knight: "nimb", baron: "nimbor" }
  };

  var ENEMIES = {
    belin: {
      id: "belin",
      name: "Belin",
      role: "swarm",
      color: "#c9b7e8",
      accent: "#4a3560",
      radius: 11,
      hp: 18,
      speed: 108,
      damage: 8,
      xp: 3,
      contactCd: 0.55
    },
    brim: {
      id: "brim",
      name: "Brim",
      role: "bruiser",
      color: "#c4a06a",
      accent: "#3a2a18",
      radius: 15,
      hp: 48,
      speed: 78,
      damage: 14,
      xp: 7,
      contactCd: 0.6
    },
    bel: {
      id: "bel",
      name: "Bel",
      role: "fast",
      color: "#6a6a8a",
      accent: "#e8e8f0",
      radius: 13,
      hp: 32,
      speed: 128,
      damage: 12,
      xp: 8,
      contactCd: 0.5,
      fly: true
    },
    bolbum: {
      id: "bolbum",
      name: "Bolbum",
      role: "boss",
      color: "#c43a3a",
      accent: "#2a1010",
      radius: 34,
      hp: 520,
      speed: 70,
      damage: 24,
      xp: 60,
      contactCd: 0.7,
      elite: true,
      boss: true
    },
    /* Dec 4: Night Siege's dwarves (SIEGE.dwarves, net/dwarf-sim.js). Only ever in Night Siege (dwarf). Their health,
     * bite and XP are the night's (SIEGE.dwarves) times their own share (hpK, dmgK, xpK). moves: what each one does
     * besides walking up and hitting you; every move is one you can see coming and step out of:
     *   shot  something flies at where you were (look: how it looks)     ring  it swings round itself after a wind-up
     *   drop  a mark under you, then it lands there (mark: what it leaves on you, for markT s)
     * reach [min, max]: how far you have to be; cd [min, max] s between uses; dmg: of its bite; from: the first night it
     * knows it. keep: a crossbowman holds off about this far and shoots. */
    dw_axe: { id: "dw_axe", name: "Ironbeard", dwarf: "axe", role: "bruiser", color: "#b04a3a", accent: "#9aa2b0", radius: 13, hp: 30, speed: 92, damage: 6, xp: 15, contactCd: 0.8,
      hpK: 1, dmgK: 1, xpK: 1, says: "Axe. Chops up close, throws his axe from further off, and spins it round when you crowd him.",
      moves: [ { id: "dw_throw", name: "Axe Throw", shape: "shot", look: "axe", reach: [110, 270], cd: [4, 6], dmg: 0.9, speed: 240, r: 9 },
               { id: "dw_spin", name: "Whirl", shape: "ring", reach: [0, 76], cd: [5, 7], dmg: 1.3, r: 74, warn: 0.7, from: 2 } ] },
    dw_xbow: { id: "dw_xbow", name: "Bolter", dwarf: "xbow", role: "ranged", color: "#2e6a5a", accent: "#e8c050", radius: 12, hp: 20, speed: 80, damage: 4, xp: 13, contactCd: 1,
      hpK: 0.65, dmgK: 0.8, xpK: 0.9, keep: 190, says: "Crossbow. Keeps his distance and shoots; later on he looses three at once.",
      moves: [ { id: "dw_bolt", name: "Bolt", shape: "shot", look: "bolt", reach: [40, 330], cd: [2.0, 2.8], dmg: 1.25, speed: 380, r: 6 },
               { id: "dw_volley", name: "Volley", shape: "shot", look: "bolt", n: 3, spread: 0.24, reach: [40, 300], cd: [7, 9], dmg: 0.9, speed: 340, r: 6, from: 3 } ] },
    dw_hammer: { id: "dw_hammer", name: "Guard", dwarf: "hammer", role: "tank", color: "#3a5a9a", accent: "#e88a3a", radius: 15, hp: 60, speed: 66, damage: 8, xp: 26, contactCd: 1,
      hpK: 2, dmgK: 1.35, xpK: 1.7, says: "War hammer. Slow and tough. Smashes up close, and slams the ground where you stand: it holds you in place.",
      moves: [ { id: "dw_slam", name: "Ground Slam", shape: "drop", reach: [0, 150], cd: [5, 7], dmg: 1.5, r: 54, warn: 0.9, mark: "root", markT: 1.1 } ] }
  };

  /* Wave timeline: at `at` seconds, these spawn rates (seconds per spawn) apply.
   * Later entries replace earlier ones. Bosses use `bossEvery` after `bossAt`.
   */
  var WAVES = [
    { at: 0, rates: { belin: 2.2 }, cap: 6, hpMul: 0.75, dmgMul: 0.7, spdMul: 0.9 },
    { at: 24, rates: { belin: 1.25 }, cap: 12, hpMul: 0.85, dmgMul: 0.85, spdMul: 0.95 },
    { at: 50, rates: { belin: 0.7, brim: 2.8 }, cap: 28, hpMul: 1, dmgMul: 1, spdMul: 1 },
    { at: 90, rates: { belin: 0.55, brim: 1.8, bel: 2.4 }, cap: 52, hpMul: 1.35, dmgMul: 1.12, spdMul: 1.08 },
    { at: 150, rates: { belin: 0.42, brim: 1.3, bel: 1.6 }, cap: 64, hpMul: 1.6, dmgMul: 1.2, spdMul: 1.12 },
    { at: 240, rates: { belin: 0.32, brim: 0.95, bel: 1.15 }, cap: 76, hpMul: 2.0, dmgMul: 1.3, spdMul: 1.16 },
    { at: 360, rates: { belin: 0.26, brim: 0.75, bel: 0.9 }, cap: 88, hpMul: 2.6, dmgMul: 1.42, spdMul: 1.2 }
  ];

  var BOSSES = { firstAt: 75, every: 90, type: "bolbum", hpScalePer: 0.45 };

  /* Rare late-game field Emperors (not bosses). Tunable. Challenge in late waves should come from Kings, not Emperor density. */
  var EMPEROR_SPAWN = {
    /* Field Emperors (the big roaming ones). Really rare for the first three
     * years: from Winter of Year 1 one may show up once a season. From Year 4
     * (about 97 min) they come often, two at a time. Always brutal.
     * 17z33: in 486 s seasons (were 1080 / 4320 / 360 for 360 s seasons). */
    firstAt: 1458,
    rareUntil: 5832,
    rareEvery: 486,
    rareChance: 0.3,
    interval: 40,
    cooldown: 55,
    maxOnScreen: 2,
    hpMul: 9,
    dmgMul: 1.6,
    spdMul: 1.08,
    includeEmperorPlus: true
  };

  /* Crowned slimes (Dec 1, Isaac): a really big slime with a crown that roams the land, a mini boss.
   * It can be any kind of wild slime that is about at the time. It wanders until somebody comes
   * close or hits it, then it fights; lose it and it goes back to wandering.
   *   firstAt / every / chance   from firstAt seconds, one roll every `every` seconds
   *   maxAlive / cooldown        how many at once, and the wait after one appears
   *   hpMul / dmgMul / spdMul    against the same slime uncrowned
   *   size / minRadius / look    body size in the rules (and the least it can be) / how much bigger it is drawn
   *   gait / lurch               how it moves: it gathers up and surges forward `gait` radians a second, bulging `lurch` wide as it goes
   *   aggro / forget / hold      how close wakes it / how far away it gives up the chase / seconds it keeps coming after a hit
   *   roam / roamSpeed / leave   how far each stroll goes / its strolling pace / this far from everyone it is gone
   *   xpOrbs / xpMul / bits      what it pays: a ring of XP orbs and a pile of Drops */
  /* The horde (Dec 1, Isaac: "you can gather quite a few slimes following you around... relatively easy
   * to acquire and to lose"). js/net/horde-sim.js.
   *   slots     bought with status points in the Status window: the nth slot costs slotCost[n]. Up to
   *             maxSlots that way; the Room for More card adds its own on top.
   *   cost      slots a slime takes, by its rank (0 Seedling I ... 5 Emperor). Small = 1 slot, big = 2+.
   *   recruit   with room for it, a slime you (or your horde) beat lies there for waitSec: walk up, press E.
   *             Never one of a higher rank than your partner, a boss, a Crowned slime or anything special.
   *   lost      a follower that falls is gone, and its slots are free again.
   *   dmgMul/hpMul  a follower against a wild one of its own kind. small/big/tough: what one level of a
   *             horde card adds (skill-tree.js HORDE_PASSIVES: Small Fry, Big Bruisers, Thick Skins; Room for More adds a slot).
   *   leash     farther from you than this and it is brought back to your side.
   *   retreat/mend/back/regen   below `retreat` of its health a follower falls back to your side and heals `mend` of
   *             its health a second until it is at `back`, then goes back in; every follower heals `regen` a second.
   * Dec 2 tuning (a bot played 12-minute runs, scripts/horde-tune notes in WHATS_NEW): with the first numbers a
   * follower lived about 18 s and landed under a tenth of the kills, and spending points on the horde did worse than
   * spending them on stats. Now: slots cheaper, followers tougher and harder-hitting, and they fall back to heal. */
  var HORDE = {
    maxSlots: 6, slotCost: [2, 3, 4, 5, 6, 8],
    /* Dec 3 (Isaac: "maximum three for other people... only to the four slot. That way, the only one that can get the
     * biggest slime is the... sweet jelly slime"). Gummy is the crowd slime: it buys all maxSlots and takes every
     * level of Room for More. Every other slime buys `baseSlots` and Room for More gives it `baseCard` at most, so
     * 3 slots (three small ones, a Knight and a small one, or one Baron), 4 with the card (a King). An Emperor
     * (5 slots) only ever follows a Sweet Gummy. */
    baseSlots: 3, baseCard: 1, crowd: { gummy: 1 }, emperorRank: 5,
    sourLess: 1,
    friendShare: 0.5,    /* Dec 3: a Sweet move's heal and power-up on another player's slime, against on a follower */         /* Dec 3 (Isaac: "maybe one less"): a Sour Gummy leads one slot fewer than a Sweet one, 7 to 8 */
    cost: [1, 1, 2, 3, 4, 5],
    waitSec: 14, range: 92,
    dmgMul: 1.6, hpMul: 2.2, small: 0.08, big: 0.08, tough: 0.06,
    retreat: 0.35, mend: 0.08, back: 0.9, regen: 0.01,
    leash: 1000, ring: [86, 58],
    send: 900            /* click a slime and the whole horde goes for it, if it is within this of you (faction-sim.js _rallyAct) */
  };

  /* Wild hordes (Dec 1, Isaac: "random hordes of slimes roaming around"). js/net/horde-sim.js.
   * Now and then a band of the wild slimes that are about gathers out of sight and roams the land together.
   * It keeps moving as one until somebody comes close or hits one of them: then all of it comes for you.
   * Shake it off for `calm` seconds and it gathers up and roams on. Beat the last one for `bits` + XP.
   *   firstAt/every/chance/cooldown/maxAlive   when one may turn up (its own dice)
   *   size [min, max], kinds: how many different kinds at most    spawnAt: how far from you it gathers
   *   aggro/forget/calm/leave   like a Crowned slime's    roam/roamSpeed: how far a leg is, how fast it walks */
  var WILD_HORDE = {
    firstAt: 120, every: 40, chance: 0.6, cooldown: 100, maxAlive: 2,
    size: [6, 10], kinds: 2, spawnAt: 780, ring: 30,
    aggro: 230, forget: 620, calm: 6, leave: 2600,
    roam: 520, roamSpeed: 0.5, legSec: [7, 13],
    bits: 30, xpOrbs: 6, xpMul: 1.2
  };

  var CROWNED = {
    firstAt: 150, every: 60, chance: 0.5, maxAlive: 1, cooldown: 150,
    hpMul: 6, dmgMul: 1.35, spdMul: 0.85,
    size: 1.6, minRadius: 23, look: 1.9,
    gait: 3.0, lurch: 0.12,
    aggro: 210, forget: 560, hold: 6,
    roam: 420, roamSpeed: 0.45, leave: 2400,
    xpOrbs: 8, xpMul: 1.5, bits: 40
  };

  /* Slow, deliberate leveling (Nov 13): the curve is much steeper than
   * a typical survivors game so each level — and each evolution — is earned. */
  var XP = {
    base: 9,
    power: 1.78,
    orbValue: 4,
    debugXpMul: 12
  };

  /* Hit knockback: every hit gives the enemy a short shove away from the
   * attack. `scale` turns a weapon's knockback value into launch speed;
   * the shove eases out over ~0.2s. Bosses and Emperors are much heavier. */
  var KNOCKBACK = { scale: 22, min: 10, decay: 11, bossMul: 0.3, emperorMul: 0.15, eliteMul: 0.6, maxSpeed: 520, stun: 0.12,
    /* Push strength by the attacker's stage: Sprout, Squire, Knight,
     * Baron, King, Emperor. Weak at first, grows as you evolve. */
    stageMul: [0.3, 0.5, 0.75, 1.0, 1.25, 1.5] };

  var PLAYER = {
    pickupRadius: 18,
    iFrame: 0.7,
    /* No health comes back on its own (restRegen 0; it was 3% a second after 3 s
     * without a hit). Healing is food, the ranch, drops, the Recovery skill
     * (skill-tree.js "rg") and a Water ally's passive. */
    restAfter: 3,
    restRegen: 0,
    invulnFlash: 0.08
  };

  var SAVE_KEY = "dbh_save_v1";

  var PALETTE = {
    ink: "#1a1230",
    night: "#071224",
    bg0: "#0c1c28",
    bg1: "#10261e",
    teal: "#34c8c0",
    mint: "#7cf0c0",
    gold: "#f0c020",
    orange: "#f07818",
    fire: "#ff6030",
    cream: "#ffe9b8",
    grid: "rgba(52,200,192,0.10)",
    xp: "#7cf0c0",
    meat: "#e85a4a",
    toy: "#ffb0e0",
    hud: "#e8f0f8"
  };

  var FX = {
    particleCap: 220,
    particleCapLow: 70,
    trailInterval: 0.028
  };

  function xpForLevel(level) {
    var early = PACING.jobEarly[(level | 0) - 1];
    return Math.max(1, Math.round((XP.base * Math.pow(level, XP.power) + 8 * level) * (early || 1)));
  }


  function waveAt(time) {
    var found = WAVES[0];
    var i;
    for (i = 0; i < WAVES.length; i++) {
      if (time >= WAVES[i].at) found = WAVES[i];
    }
    return found;
  }

  global.DBH = {
    CARE: CARE,
    WEAPONS: WEAPONS,
    STAT_UPGRADES: STAT_UPGRADES,
    SPECIES: SPECIES,
    STARTERS: STARTERS,
    EGGS: EGGS,
    HATCH: HATCH,
    PARTY_REVIVE: PARTY_REVIVE,
    LINES: LINES,
    ENEMIES: ENEMIES,
    WAVES: WAVES,
    BOSSES: BOSSES,
    EMPEROR_SPAWN: EMPEROR_SPAWN,
    CROWNED: CROWNED,
    DIRECT: DIRECT,
    WATER_WAYS: WATER_WAYS,
    GOO_SPEED: GOO_SPEED,
    DASH: DASH,
    CLEAR: CLEAR,
    SEEDS: SEEDS,
    CROSSING: CROSSING,
    BRANCH: BRANCH,
    ELEMENT_STATS: ELEMENT_STATS,
    WILD_MOVES: WILD_MOVES,
    FLAVORS: FLAVORS,
    HORDE: HORDE,
    WILD_HORDE: WILD_HORDE,
    XP: XP,
    PLAYER: PLAYER,
    KNOCKBACK: KNOCKBACK,
    KEEPER: KEEPER,
    SPEEDS: SPEEDS,
    TRAIN_FX: TRAIN_FX,
    LEASH: LEASH,
    PACING: PACING,
    LEVEL_PAUSE: LEVEL_PAUSE,
    SKILL_CARDS: SKILL_CARDS, STAT_PICKS: STAT_PICKS, REROLL: REROLL, FOE_GROW: FOE_GROW,
    TERRAIN: TERRAIN,
    LOOT: LOOT,
    STORM: STORM,
    LIVING: LIVING,
    NESTS: NESTS,
    LEVELS: LEVELS,
    SIM_LOD: SIM_LOD,
    MODES: MODES,
    SIEGE: SIEGE,
    VERSUS: VERSUS,
    BLOODLINE: BLOODLINE,
    EXPEDITION: EXPEDITION,
    RESPAWN: RESPAWN,
    BOUNTY: BOUNTY,
    NEMESIS: NEMESIS,
    FACTIONS: FACTIONS,
    PVP: PVP,
    ALLY_GROWTH: ALLY_GROWTH,
    WAR: WAR, WARPLAY: WARPLAY, WAREND: WAREND, WARFRONT: WARFRONT,

    PLAGUE: PLAGUE,
    WORLD_EVENTS: WORLD_EVENTS,
    RALLY: RALLY,
    DOWN_TIMER: DOWN_TIMER,
    /* where the ranch partner walks this frame: { mx, my, moving } (farm.js and progression.js both use it) */
    farmFollow: function (x, y, mx, my, dt, cfg) {
      var f = (cfg && cfg.follow) || { gap: 84, leash: 120 }, dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy), tx, ty, k;
      if (d <= f.leash) return { mx: mx, my: my, moving: false };
      tx = x - dx / d * f.gap; ty = y - dy / d * f.gap;
      k = Math.min(1, 3.2 * dt);
      return { mx: mx + (tx - mx) * k, my: my + (ty - my) * k, moving: true };
    },
    RANK: RANK,
    LAB: LAB,
    DAILY: DAILY,
    CURSES: CURSES,
    SLIMEPOD: SLIMEPOD,
    HOME: HOME,
    MEMORY: MEMORY,
    ITEMS: ITEMS,

    GRASSFIRE: GRASSFIRE,
    STATUS: STATUS,
    GROUND_STRIKE: GROUND_STRIKE,
    LORD: LORD,
    REGION: REGION,
    FEUD: FEUD,
    ALLY: ALLY,
    SHINY: SHINY,
    BURST: BURST,
    LAVA: LAVA,
    PACKS: PACKS,
    FAINT: FAINT,
    SAVE_KEY: SAVE_KEY,
    PALETTE: PALETTE,
    FX: FX,
    xpForLevel: xpForLevel,
    waveAt: waveAt,
    /* End-of-round survivor brawl. everyLevels: 1 = after every level-up, 3 = every third. */
    /* What morphing gives on the spot, per morph (hatching does
     * not count): attack, attack rate and partner speed, on top of the new
     * form's bigger health. */
    /* The keeper's (base) level: the same XP gems as the partner, `xpMul`
     * times the requirement (7 since Nov 18; it was 3.5). Status points and what the six stats do follow
     * the classic RPG rules in js/ro-stats.js. Wiped when the run ends. */
    KEEPER_LEVEL: { xpMul: 7, luckyEvoPer: 0.004, luckyEvoMax: 0.25,
      /* Dec 5 (Isaac: "there doesn't need to be two bars and two XPs and two levels"): one level. The old Base level is
       * the slime's level now (mission-sim.js _keeperXp), shown once; its stat growth comes one point every `statEvery`
       * levels, so the pace stays about what the slow Base level gave (it needed 7x the XP). */
      one: true, statEvery: 2 },
    /* Eggs beyond the five starters open by defeating that Seedling in the wild:
     * `first` for the first egg won, `step` more for each one after. */
    EGG_UNLOCK: { first: 1000, step: 250, common: ["plub", "nimb", "pomi", "morbi", "brimi"], starters: ["clear"]   /* Dec 2: only the Clear Egg is open at first; the rest are earned (CLEAR) */ },
    EVO_BOOST: { damage: 0.08, cooldown: 0.03, speed: 0.03, minHpRatio: 0.75, maxCount: 6 },
    /* 17z33 (Isaac): the morph cinema (game.js): how long it plays, when the flash comes, how soon it can be
     * skipped, the most the sim holds the keeper out of the fight if the client never says it is over, the grace after */
    EVO_CINE: { secs: 4.8, flashAt: 3.0, skipAfter: 0.8, max: 6.5, grace: 0.6 },
    /* Saying "not yet": the offer returns after this many levels, and each
     * wait hands out ONE of these at random. Small on purpose. */
    EVO_HOLD: {
      everyLevels: 5,
      perks: [
        { id: "tough", stat: "hp", mul: 1.05, label: "Tough: +5% health" },
        { id: "keen", stat: "dmg", mul: 1.04, label: "Keen: +4% attack" },
        { id: "quick", stat: "cd", mul: 0.97, label: "Quick: attacks 3% faster" },
        { id: "nimble", stat: "spd", mul: 1.04, label: "Nimble: +4% speed" },
        { id: "greedy", stat: "magnet", mul: 1.12, label: "Greedy: pulls drops from farther" }
      ]
    },
    /* Nov 21: no brawl screen, ever. PvP is the real-time fight out on the map (pvp-sim.js),
     * the same as meeting any other slimes: you keep walking your keeper with WASD and your
     * partners just fight. The brawl code stays for its tests; nothing in a run starts one. */
    BRAWL_OFF: true,
    BRAWL_CFG: {
      everyLevels: 1,
      minLevel: 2,
      skipEgg: true,
      /* Dynamic party: 1..N humans + optional CPU. Default 0 bots — solo is the base game. */
      slots: null,
      botCount: 0,
      botCountMax: 5,
      partyCap: 6,
      maxPlayers: 6,
      soloMode: "skip", /* "skip" | "bonus" when fewer than 2 fighters */
      soloBonusSeconds: 12,
      oddsSeconds: 4.2,
      reviveSeconds: 2.4,
      resultSeconds: 3.2,
      maxFightSeconds: 40,
      arenaW: 720,
      arenaH: 520,
      arenaD: 520,
      baseHp: 96,
      baseDamage: 11,
      regenPerSec: 2.2,
      attackCd: 0.48,
      dashCd: 3.0,
      alwaysDownBots: 1
    },
    /* Slime Ranch intermission (ids 14, 17). Visit gaps are battle-time intervals 3, 6, 10, then +4 minutes — not absolute due-stamps at t=3/6/10. */
    FARM_CFG: {
      /* Nov 20: the ranch is visited when you choose (the "Ranch" button, G), not on a timer. The world
       * keeps going while you're there; you can't go with an enemy within blockRadius, and it takes
       * chargeSec of standing still to get there. You come back where you left. */
      onDemand: true, blockRadius: 380, chargeSec: 2, returnShield: 2,
      intervalMinutes: [3, 6, 10],
      intervalPlus: 4,
      stayCapSeconds: 120,
      noTimeLimit: true,           /* 17z33: stay as long as you like (the world goes on; the belly empties); leave by the gate */
      exitGate: { y: 784, reach: 66 },
      warnAt: [15, 5],
      petRadius: 58,
      /* 17z33 (Isaac): the partner hangs back, so feeding means walking up to it. It only follows once you're
       * `leash` away, and stops `gap` from you (outside petRadius); walk up to it and it stays put. */
      follow: { gap: 84, leash: 120 },
      /* Enlarged fenced yard. Stations sit in the infield; the agility
       * track is a black ring just inside the fence (see farm.js trackGeom). */
      /* 17z33: training runs on food and on getting out there.
       *  - each session costs its station's fullnessCost of the belly (a quarter; play: a tenth); it won't
       *    start under trainMinFull
       *  - fresh sessions (fresh.max, you start with fresh.start) pay in full; one comes back for every
       *    fresh.killsPer wild slimes beaten out in the world. Without one, a session pays fresh.tired
       *    (less each time) until you go and fight
       *  - every ranch gate your side holds (a nest you've taken over: farm-gates.js) adds gateBonus to
       *    what training gives, up to gateBonusMax more (double) */
      trainMinFull: 33, gateBonus: 0.1, gateBonusMax: 1.0,
      fresh: { max: 3, start: 3, killsPer: 10, tired: [0.7, 0.45, 0.25] },
      stations: {
        /* 17z33: a planned yard: the cottage at the top, a stone plaza in the middle, the training yard to
         * the west (chalkboard and punching bag), the play lawn to the east, the garden to the south */
        bag:   { id: "bag",   x: 470, y: 390, stat: "offense",       label: "Punching bag", gain: 12, diminish: 0.65, timeCost: 6, fullnessCost: 25, radius: 48 },
        board: { id: "board", x: 235, y: 390, stat: "intelligence",  label: "Chalkboard",    gain: 12, diminish: 0.65, timeCost: 6, fullnessCost: 25, radius: 48 },
        track: { id: "track", x: 1248, y: 420, cx: 660, cy: 420, rx: 588, ry: 328, width: 44, inset: 30, lapsTarget: 1.25, stat: "agility", label: "Running track", gain: 12, diminish: 0.65, timeCost: 8, fullnessCost: 25, radius: 36 },
        bond:  { id: "bond",  x: 975, y: 380, stat: "bond",          label: "Play station",  gain: 10, diminish: 0.7,  timeCost: 8, fullnessCost: 10, radius: 54 }
      },
      /* Vegetable garden: plots in the south infield (see farm-art.js). */
      garden: { x: 494, y: 530, cols: 3, rows: 2, plotW: 96, plotH: 58, gapX: 22, gapY: 20, radius: 46 },
      yardW: 1320,
      yardH: 820,
      shed: { x: 590, y: 196, w: 140, h: 90 },
      heal: {
        hp: 0.2,
        keeperHp: 0.2,
        /* 17z33 (Isaac: left AFK for 5 minutes, came back to ~30 heals round him): fewer, and not at your feet.
         * Kills drop one less often; the world's own heal comes every 30 s (was 9), lands 7-15 tiles away
         * (was 2-5), not while 2 are already lying near you; and an untaken heal fades after a minute */
        dropChance: 0.15,
        eliteChance: 0.4,
        bossChance: 1,
        worldEvery: 30,
        worldNear: [340, 720],
        worldMax: 2,
        life: 60
      }
    },
    /* Battle clock counts down, then up in red. Spawn ramp is overtime only. */
    /* The battle clock counts up from 0:00. Difficulty comes from the
     * seasons (js/seasons.js), not from an overtime ramp. */
    BATTLE_CFG: {
      countUp: true,
      duration: 600,
      overtime: false,
      overtimeRamp: 0,
      overtimeRampMax: 1
    },
    /* Persistent post-brawl currency (not the in-run Drops purse). */
    GOOCOINS: {
      name: "Goo Coins",
      winReward: 8,
      betPool: 6,
      minBetPayout: 1
    }
  };
})(window);

/* Slime Time: what players read for a stage or a type. The game's own keys (Knight, Baron, Pure...) stay as
 * they are in the data and the rules; anything shown on screen goes through DBH.rank() / DBH.attrName(). */
(function (root) {
  var D = root.DBH; if (!D) return;
  D.RANK_NAME = { "Seedling": "Sprout", "Seedling I": "Sprout", "Fresh": "Sprout", "Squire": "Squire", "Seedling II": "Squire", "Seedling II (Squire)": "Squire",
    "Knight": "Knight", "Young (Knight)": "Knight", "Warden": "Warden", "Baron": "Baron", "Grown (Baron)": "Baron",
    "King": "King", "Full (King)": "King", "Emperor": "Emperor", "King (Emperor)": "Emperor", "Emperor+": "High Emperor", "King (Emperor+)": "High Emperor" };
  D.rank = function (s) { return (s != null && D.RANK_NAME[s]) || s || ""; };
  D.ATTR_NAME = { Pure: "Pure", Plague: "Blight", Feral: "Wild" };
  D.attrName = function (a) { return (a != null && D.ATTR_NAME[a]) || a || ""; };
})(window);
