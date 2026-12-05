/* Curated move pools (Nov 15).
 *
 * A partner only learns moves that fit what it is. Every species belongs to
 * a move family (fire, ice, water, dark, holy, machine, nature, slime, wind,
 * beast), and each family has four slots that grow with the stage:
 *
 *   primary  Seedling: Plain Spurt -> Squire -> Knight -> Baron -> King -> Emperor
 *   melee    Squire: Headbutt -> Knight: a claw/horn/fin -> King: the big version
 *   aura     Baron and up
 *   orbit    King and up
 *
 * Moves carry over when the partner morphs. A level-up can then offer to
 * evolve a move into the bigger version of the new stage (Ember Lob ->
 * Emperor Flame), keeping most of its level. Squire forms only have the
 * small moves.
 *
 * The Plub and Nimb lines use their own named moves; everything else
 * gets its family's set.
 */
(function (global) {
  "use strict";
  var D = (global.DBH = global.DBH || {});
  if (!D.WEAPONS) return;
  var W = D.WEAPONS;

  function cloneLevels(src, dmgMul, cdMul) {
    return src.map(function (l) {
      var o = {}, k;
      for (k in l) o[k] = l[k];
      o.damage = Math.round(l.damage * (dmgMul || 1));
      if (cdMul) o.cooldown = Math.round(l.cooldown * cdMul * 100) / 100;
      return o;
    });
  }
  function make(id, name, tpl, color, glow, summary, dmgMul, cdMul) {
    if (W[id] || !W[tpl]) return;
    W[id] = { id: id, name: name, type: W[tpl].type, maxLevel: W[tpl].maxLevel, color: color, glow: glow, summary: summary, levels: cloneLevels(W[tpl].levels, dmgMul, cdMul) };
  }

  /* shared small moves */
  make("headbutt", "Headbutt", "moltenCuff", "#e8e0d0", "#ffffff", "A clumsy little charge. It is all a young slime has.", 0.45, 1.1);
  if (W.headbutt) { W.headbutt.maxLevel = 3; W.headbutt.levels = W.headbutt.levels.slice(0, 3); }

  /* Templates per tier: t1 small spit, t2 knight shot, t3 baron burst,
   * t4 ultimate seeking volley, t5 emperor nova. */
  var TPL = { t1: "scorchLob", t2: "lavaSquirt", t3: "moltenFling", t4: "surgeHunter", t5: "magmaBlowout", arc: "moltenCuff", bigArc: "shiverSwipe", aura: "blazeCoat", orbit: "magmaPearls" };

  var FAM = {
    fire: { c: "#ff8a2a", g: "#ffd27a", noun: "fire",
      names: ["Scorch Lob", "Lava Squirt", "Molten Fling", "Molten Stalker", "Magma Blowout", "Molten Cuff", "Kindle Whip", "Blaze Coat", "Magma Pearls"],
      ids: ["scorchLob", "lavaSquirt", "moltenFling", "moltenStalker", "magmaBlowout", "moltenCuff", "kindleWhip", "blazeCoat", "magmaPearls"] },
    ice: { c: "#7ecbff", g: "#e8f6ff", noun: "ice",
      names: ["Shiver Slug", "Rime Spit", "Slush Glob", "Sleet Hunter", "Chill Meltdown", "Icicle Sweep", "Shiver Swipe", "Chill Coat", "Glacier Marbles"],
      ids: ["shiverSlug", "rimeSpit", "slushGlob", "sleetHunter", "chillMeltdown", "icicleSweep", "shiverSwipe", "chillCoat", "glacierMarbles"] },
    water: { c: "#4aa7ff", g: "#d4f0ff", noun: "water",
      names: ["Mist Plop", "Gush Glob", "Ripple Dart", "Tide Seeker", "Maelstrom", "Surf Swat", "Torrent Swat", "Brook Sheen", "Surf Beads"],
      ids: ["mistPlop", "gushGlob", "rippleDart", "tideSeeker", "maelstrom", "surfSwat", "torrentSwat", "brookSheen", "surfBeads"] },
    dark: { c: "#a060d0", g: "#e8d0f0", noun: "shadow",
      names: ["Gloom Gob", "Umbra Dollop", "Umbra Shot", "Gloom Homer", "Eclipse Deluge", "Murk Whip", "Grim Sweep", "Hollow Haze", "Soot Marbles"],
      ids: ["gloomGob", "umbraDollop", "umbraShot", "gloomHomer", "eclipseDeluge", "murkWhip", "grimSweep", "hollowHaze", "sootMarbles"] },
    holy: { c: "#ffe27a", g: "#fffbe0", noun: "light",
      names: ["Glimmer", "Sun Pellet", "Bright Spit", "Radiant Chaser", "Aurora Overflow", "Bright Cuff", "Pearl Swipe", "Pearl Skin", "Gleam Beads"],
      ids: ["glimmer", "sunPellet", "brightSpit", "radiantChaser", "auroraOverflow", "brightCuff", "pearlSwipe", "pearlSkin", "gleamBeads"] },
    machine: { c: "#9aa7b8", g: "#e8eef4", noun: "metal",
      names: ["Spark", "Amp Shot", "Jolt Slug", "Surge Hunter", "Hum Overflow", "Charge Smack", "Amp Slap", "Amp Cloak", "Fizz Moons"],
      ids: ["spark", "ampShot", "joltSlug", "surgeHunter", "humOverflow", "chargeSmack", "ampSlap", "ampCloak", "fizzMoons"] },
    nature: { c: "#6fc24a", g: "#dcf5b8", noun: "plant",
      names: ["Nettle Shot", "Spore Spit", "Bark Dart", "Nettle Chaser", "Fern Eruption", "Petal Whip", "Spore Slap", "Vine Sheen", "Fern Marbles"],
      ids: ["nettleShot", "sporeSpit", "barkDart", "nettleChaser", "fernEruption", "petalWhip", "sporeSlap", "vineSheen", "fernMarbles"] },
    slime: { c: "#8a9a3a", g: "#d8e08a", noun: "sludge",
      names: ["Venom Shot", "Venom Pellet", "Venom Glob", "Venom Seeker", "Goo Eruption", "Slap", "Venom Cuff", "Scum Cloak", "Slop Beads"],
      ids: ["venomShot", "venomPellet", "venomGlob", "venomSeeker", "gooEruption", "slap", "venomCuff", "scumCloak", "slopBeads"] },
    wind: { c: "#8fe0d0", g: "#e0fff8", noun: "wind",
      names: ["Bluster Slug", "Draft Shot", "Squall Shot", "Puff Hound", "Zephyr Meltdown", "Draft Sweep", "Draft Lash", "Whirl Cloak", "Gale Moons"],
      ids: ["blusterSlug", "draftShot", "squallShot", "puffHound", "zephyrMeltdown", "draftSweep", "draftLash", "whirlCloak", "galeMoons"] },
    beast: { c: "#d0a060", g: "#f4e4c4", noun: "fang",
      names: ["Yap", "Boulder Glob", "Burrow Shot", "Grit Tracker", "Pebble Meltdown", "Clay Slap", "Quake Swipe", "Quake Haze", "Dust Orbs"],
      ids: ["yap", "boulderGlob", "burrowShot", "gritTracker", "pebbleMeltdown", "claySlap", "quakeSwipe", "quakeHaze", "dustOrbs"] }
  };
  var SLOT_TPL = [TPL.t1, TPL.t2, TPL.t3, TPL.t4, TPL.t5, TPL.arc, TPL.bigArc, TPL.aura, TPL.orbit];
  var SLOT_TEXT = [
    "A small NOUN spit. Short range, modest punch.",
    "A knight's NOUN shot at the nearest foe.",
    "A baron-weight NOUN blast that punches through.",
    "Seeking NOUN shots that chase their target.",
    "A emperor-stage NOUN globe that explodes on impact.",
    "A quick sweeping strike in the direction it faces.",
    "A wide, heavy strike that throws enemies back.",
    "A ring of NOUN that wears down anything close.",
    "Orbs of NOUN circle the slime and smash into enemies."
  ];
  var fam, i;
  for (fam in FAM) {
    for (i = 0; i < 9; i++) make(FAM[fam].ids[i], FAM[fam].names[i], SLOT_TPL[i], FAM[fam].c, FAM[fam].g, SLOT_TEXT[i].replace("NOUN", FAM[fam].noun));
  }

  /* Named lines. primary[stage], melee[stage], aura from Baron, orbit from King. */
  var LINES = {
    plub: { match: /^(?:plub|plub2|pluborus|plubi|eggform_plub|plubar|plubel|pluboom|belin|plubomar|plubomar2)$/, family: "fire",
      primary: ["plainSpurt", "scorchLob", "emberLob", "singeBlob", "kindleHomer", "scorchOutburst"],
      melee: [null, "headbutt", "moltenCuff", "moltenCuff", "kindleWhip", "kindleWhip"], aura: "blazeCoat", orbit: "magmaPearls" },
    nimb: { match: /^(?:eggform_nimb|nimb|nimb2|nimbor|nimborus|nimborus2|nimbi|nimbin|nimbaro)$/, family: "ice",
      primary: ["plainSpurt", "shiverSlug", "hailJet", "rimeJet", "rimeJet", "slushHunter"],
      melee: [null, "headbutt", "icicleSweep", "icicleSweep", "shiverSwipe", "shiverSwipe"], aura: "chillCoat", orbit: "glacierMarbles" }
  };


  /* Named lines for every egg (Nov 16). forms = the line's standard route;
   * shots = Squire, Knight, Baron, King, Emperor; melee = Knight
   * claw, King claw. "@id" borrows a move another line already owns
   * (where two routes meet in the same slime). look = what the line's
   * moves look like on screen (shape + colours; fx = whose trail and impact
   * behaviour it borrows), read by attack-fx.js. */
  var EGG_LINES = [
    { k: "morb", family: "fire", forms: ["morbi", "morbin", "morb", "morbar", "morbaro", "gelorus", "gelogon"],
      shots: ["Lava Spit", "Blaze Squirt", "Blaze Line", "Char Line", "Sizzle Ray"], melee: ["Cinder Slap", "Smolder Smack"], aura: "Molten Mantle", orbit: "Char Moons",
      look: { shape: "flame", fx: "fire", pal: ["#1a3a9a", "#3a7af0", "#9ad0ff", "#ffffff"], glow: "#5a9aff" } },
    { k: "pom", family: "fire", forms: ["pomi", "pomin", "pom", "pomar", "pomaro", "pomorus"],
      shots: ["Magma Streak", "Char Dollop", "Smolder Ray", "Singe Gusher", "Ember Stream"], melee: ["Ash Slap", "Blaze Swat"], aura: "Flare Shell", orbit: "Blaze Moons",
      look: { shape: "orb", fx: "fire", pal: ["#fff0c0", "#ff8a4a", "#e0203a", "#5a0a12"], glow: "#ff4a4a", bits: ["#e0203a", "#ff8a4a", "#fff0c0"] } },
    { k: "gela", family: "nature", forms: ["geli", "gelin", "gela", "gelan", "geloom"],
      shots: ["Vine Dart", "Moss Slug", "Petal Spurt", "Thorn Bounce", "@sizzleRay"], melee: ["Nettle Slap", "Fern Swat"], aura: "Bark Ring", orbit: "Pollen Droplets",
      look: { shape: "shard", fx: "nature", pal: ["#2a5a18", "#7ac83a", "#d8f07a", "#ffffff"], glow: "#a8e04a" } },
    { k: "blima", family: "machine", forms: ["blimi", "blimin", "blima", "blimor", "blimoom", "blimomar"],
      shots: ["Zap Homer", "Volt Pellet", "Arc Hunter", "Spark Blob", "Spark Stream"], melee: ["Jolt Lash", "Flicker Lash"], aura: "Surge Mantle", orbit: "Hum Moons",
      look: { shape: "star", fx: "machine", pal: ["#4a3a1a", "#b08a3a", "#f0d07a", "#fff8d0"], glow: "#e0b85a" } },
    { k: "lum", family: "machine", forms: ["lumi", "lumin", "lum", "lumum", "bolboom", "oldglop"],
      shots: ["Zap Glob", "Amp Fling", "Volt Stomp", "Charge Chaser", "Jolt Smash"], melee: ["Crackle Swish", "Charge Swish"], aura: "Arc Veil", orbit: "Zap Droplets",
      look: { shape: "blob", fx: "beast", pal: ["#3a2a1a", "#8a6a4a", "#c8a880", "#f0e0c8"], glow: "#c8a070" } },
    { k: "mubus", family: "dark", forms: ["mubi", "mubin", "mubus", "mubol", "mubolm", "muborus", "mubogon"],
      shots: ["Void Spout", "Eclipse Spit", "Void Blob", "Hollow Spurt", "Shadow Gusher"], melee: ["Dusk Smack", "Dusk Swipe"], aura: "Murk Sheen", orbit: "Shade Marbles",
      look: { shape: "orb", fx: "dark", pal: ["#b8ffd0", "#e040c0", "#5a1a6a", "#10061a"], glow: "#e050d0", bits: ["#e040c0", "#60ffb0", "#ffffff"] } },
    { k: "bolb", family: "wind", forms: ["bolbi", "bolbel", "lombi", "lombin", "bolb", "bolbor", "porboom", "lomborus"],
      shots: ["Cyclone Blob", "Gale Squirt", "Puff Squash", "Gale Lob", "Draft Rush"], melee: ["Peck", "Cyclone Slap"], aura: "Swirl Veil", orbit: "Puff Orbs",
      look: { shape: "flame", fx: "fire", pal: ["#9a2a4a", "#ff6a8a", "#ffc27a", "#fff6d8"], glow: "#ff8a9a" } },
    { k: "porb", family: "wind", forms: ["porbi", "porbin", "porb", "porbar"],
      shots: ["Breeze Fling", "Cyclone Pellet", "Gust Plop", "@galeLob", "@draftRush"], melee: ["Gust Slap", "Squall Swat"], aura: "Whisk Skin", orbit: "@puffOrbs",
      look: { shape: "leaf", fx: "wind", pal: ["#8a2a2a", "#e86a5a", "#ffd8c8", "#ffffff"], glow: "#ff9a8a" } },
    { k: "zumb", family: "nature", forms: ["whimi", "whimin", "zumb", "zumbar", "zumbolm", "bolborus"],
      shots: ["Clover Shot", "Petal Leap", "Clover Fling", "Petal Pound", "Clover Eruption"], melee: ["Fern Swish", "Vine Slap"], aura: "Root Haze", orbit: "Leaf Spinners",
      look: { shape: "bolt", fx: "machine", pal: ["#6a5a0a", "#f0d020", "#fff68a", "#ffffff"], glow: "#fff06a", bits: ["#fff68a", "#ffffff", "#f0d020"] } },
    { k: "zima", family: "water", forms: ["zimi", "zimin", "zima", "zimor", "zimaro", "zimorus"],
      shots: ["Brine Gob", "Torrent Stalker", "Drizzle Hunter", "Mist March", "Drizzle Lance"], melee: ["Brine Slap", "Surf Swish"], aura: "Mist Mantle", orbit: "Gush Pearls",
      look: { shape: "shard", fx: "water", pal: ["#0a5a6a", "#2ac0c8", "#a8f0f0", "#ffffff"], glow: "#5ae0e0" } },
    { k: "mell", family: "holy", forms: ["brimi", "brimin", "meli", "melin", "mell", "melor", "melolm", "melomar"],
      shots: ["Lumen Spit", "Gold Shot", "Gold Spout", "Glint Flop", "Star Chaser"], melee: ["Glow Whip", "Excalibur"], aura: "Halo Ring", orbit: "Bright Motes",
      look: { shape: "star", fx: "holy", pal: ["#5a7ad0", "#a8c8ff", "#e8f2ff", "#ffffff"], glow: "#c8dcff", bits: ["#ffffff", "#e8f2ff", "#a8c8ff"] } },
    { k: "marb", family: "nature", forms: ["slumi", "marbi", "marbin", "marb", "marbum", "marbaro", "embomar"],
      shots: ["Thorn Pellet", "Petal Jump", "Pollen Pellet", "Bramble Slug", "Moss Gusher"], melee: ["Bramble Sweep", "Clover Ray"], aura: "Moss Coat", orbit: "Spore Motes",
      look: { shape: "leaf", fx: "nature", pal: ["#8a2a6a", "#f06ab0", "#ffc0e0", "#ffffff"], glow: "#ff8ac8", bits: ["#f06ab0", "#ffc0e0", "#8ad04a"] } },
    { k: "belus", family: "beast", forms: ["beli", "belel", "belus", "belor", "pumaro", "shilorus"],
      shots: ["Mud Squirt", "Loam Blob", "Clay Hunter", "Stone Slug", "Pebble Hunter"], melee: ["Loam Swipe", "Stone Swat"], aura: "Quake Veil", orbit: "Clay Droplets",
      look: { shape: "shard", fx: "ice", pal: ["#2a3a9a", "#6a8aff", "#c8d8ff", "#ffffff"], glow: "#8aa0ff" } },
    { k: "fluma", family: "holy", forms: ["flumi", "flumin", "fluma", "flumol", "flumolm", "flumorus"],
      shots: ["Dawn Plop", "Pearl Squirt", "Glint Pellet", "Glint Loop", "Pearl Fling"], melee: ["Halo Smack", "Gleam Whip"], aura: "Lumen Coat", orbit: "Shine Droplets",
      look: { shape: "crescent", fx: "holy", spin: 0, pal: ["#7a5a0a", "#f0c020", "#fff0a0", "#ffffff"], glow: "#ffd84a" } },
    { k: "emb", family: "beast", forms: ["embi", "embin", "emb", "embar", "lumoom"],
      shots: ["Rumble Spit", "Rumble Squirt", "Gravel March", "Boulder Pound", "@slushHunter"], melee: ["Loam Whip", "Stone Cuff"], aura: "Quake Cloak", orbit: "Loam Moons",
      look: { shape: "blob", fx: "beast", pal: ["#5a4a1a", "#c8a83a", "#f0dc8a", "#fff8d8"], glow: "#e0c860" } },
    { k: "puma", family: "holy", forms: ["pumi", "pumin", "puma", "pumor", "pumoom", "bolbomar"],
      shots: ["Dawn Slug", "Glow Hose", "Radiant Stream", "Lumen Shot", "Glow Lob"], melee: ["Pearl Sweep", "Gold Swipe"], aura: "Gleam Shell", orbit: "Halo Motes",
      look: { shape: "star", fx: "holy", pal: ["#a83a7a", "#ff8ac8", "#ffd8ec", "#ffffff"], glow: "#ffa8d8", bits: ["#ffffff", "#ffd8ec", "#ff8ac8"] } },
    { k: "lull", family: "machine", forms: ["luli", "lulin", "lull", "lular", "luloom", "lulorus"],
      shots: ["Flicker Gob", "Fizz Dart", "Surge Plop", "Static Seeker", "Spark Hound"], melee: ["Zap Lash", "Volt Swish"], aura: "Volt Coat", orbit: "Arc Motes",
      look: { shape: "bolt", fx: "machine", pal: ["#1a5a2a", "#4ad06a", "#b8f8c0", "#ffffff"], glow: "#7af09a" } }
  ];
  function moveId(name) {
    var p = name.replace(/[^A-Za-z0-9 ]/g, "").split(" "), s = p[0].toLowerCase(), q;
    for (q = 1; q < p.length; q++) s += p[q].charAt(0).toUpperCase() + p[q].slice(1).toLowerCase();
    return s;
  }
  EGG_LINES.forEach(function (L) {
    var noun = FAM[L.family].noun, own = [];
    function mk(name, slot) {
      if (!name) return null;
      if (name.charAt(0) === "@") return name.slice(1);
      var id = moveId(name);
      if (W[id]) id = L.k + id.charAt(0).toUpperCase() + id.slice(1);
      make(id, name, SLOT_TPL[slot], L.look.pal[L.look.shape === "orb" ? 2 : 1], L.look.glow, SLOT_TEXT[slot].replace("NOUN", noun));
      own.push(id);
      return id;
    }
    var sh = L.shots.map(function (n, q) { return mk(n, q); }), m1 = mk(L.melee[0], 5), m2 = mk(L.melee[1], 6);
    LINES[L.k] = { match: new RegExp("^(" + L.forms.join("|") + ")$"), family: L.family,
      primary: ["plainSpurt"].concat(sh), melee: [null, "headbutt", m1, m1, m2, m2],
      aura: mk(L.aura, 7), orbit: mk(L.orbit, 8), look: L.look, own: own, forms: L.forms };
  });

  /* ---- A move of its own for every form (Nov 18) ----
   * The shot a form learns is that form's famous attack, and it should play
   * like it, not like the last one drawn bigger. Done line by line; a line
   * listed here has every stage's shot rebuilt: what it does (below) and how
   * it looks (attack-fx.js SHOT_STYLE). So far: Plub, Zima.
   *   lv.explode      bursts where it lands
   *   lv.turn         hunts: steers toward the nearest enemy and keeps its speed
   *   lv.boost        changes partway: after `boost` seconds it speeds up by boostMul and starts hunting
   *   def.charge      is gathered for that long before it is thrown
   *   type "march"    a row of bursts walking out toward the target
   *   type "beam" + lv.cone / lv.pulses   a widening blast that keeps blowing */
  function rows(n, f) { var out = [], i; for (i = 0; i < n; i++) out.push(f(i)); return out; }
  function reform(id, o) {
    var k;
    if (!W[id]) return;
    for (k in o) W[id][k] = o[k];
    W[id].maxLevel = W[id].levels.length;
  }
  /* Plub: one fireball that bursts into a splash of flame */
  reform("emberLob", { type: "projectile", summary: "Plub spits a fireball that bursts where it lands and splashes whatever is next to it.",
    levels: rows(5, function (i) { return { damage: [15, 20, 22, 28, 36][i], cooldown: [0.72, 0.64, 0.57, 0.5, 0.44][i], count: [1, 1, 2, 2, 2][i], speed: [340, 360, 380, 400, 420][i], pierce: 0, radius: [7, 7, 8, 8, 9][i], spread: 0.2, knockback: [40, 45, 50, 55, 60][i], explode: [26, 29, 32, 36, 40][i], life: 1.2 }; }) });
  /* Plubar: one huge, slow fireball and a big blast */
  reform("singeBlob", { name: "Singe Blob", type: "projectile", summary: "Plubar's giant fireball. Slow and heavy, and it blows up everything around where it hits.",
    levels: rows(5, function (i) { return { damage: [40, 52, 66, 84, 120][i], cooldown: [1.25, 1.15, 1.05, 0.96, 0.88][i], count: 1, speed: [260, 275, 290, 305, 320][i], pierce: 0, radius: [14, 15, 16, 17, 18][i], spread: 0.1, knockback: [90, 100, 110, 120, 130][i], explode: [52, 58, 64, 72, 80][i], life: 1.3 }; }) });
  /* Pluboom: missiles that swing out wide, hunt, and explode */
  reform("kindleHomer", { type: "missile", summary: "Pluboom's chest missiles. They swing out wide, hunt their targets down and explode.",
    levels: rows(5, function (i) { return { damage: [26, 32, 38, 46, 58][i], cooldown: [1.35, 1.22, 1.1, 1.0, 0.9][i], count: [2, 2, 3, 3, 4][i], speed: [230, 245, 260, 280, 300][i], pierce: 0, radius: [8, 8, 9, 10, 11][i], spread: 1.0, turn: [5, 5.3, 5.6, 5.9, 6.2][i], turnDelay: 0.22, knockback: [50, 55, 60, 70, 80][i], explode: [30, 34, 38, 42, 46][i], life: 2.0 }; }) });
  /* Plubomar: gathers a sun over its head, then throws it */
  reform("scorchOutburst", { charge: 0.45, summary: "Plubomar gathers a sun over its head, then hurls it. It levels everything where it lands." });

  /* Zimin: a puff of foam, several bubbles at once, close in */
  reform("brineGob", { type: "projectile", summary: "A puff of sea foam: a few bubbles at once, close in.",
    levels: rows(5, function (i) { return { damage: [4, 5, 5, 6, 7][i], cooldown: [0.95, 0.9, 0.86, 0.83, 0.8][i], count: [2, 2, 3, 3, 3][i], speed: [220, 228, 236, 244, 252][i], pierce: 0, radius: 5, spread: 0.3, knockback: [16, 18, 20, 22, 24][i], life: 0.55 }; }) });
  /* Zima: a school of little fish that swim out and chase */
  reform("torrentStalker", { type: "missile", summary: "Zima calls a school of fish. They swim out in a fan and chase down whatever is near.",
    levels: rows(5, function (i) { return { damage: [6, 8, 10, 13, 16][i], cooldown: [0.95, 0.88, 0.8, 0.72, 0.65][i], count: [3, 3, 4, 5, 6][i], speed: [210, 222, 235, 248, 260][i], pierce: 0, radius: 5, spread: 0.5, turn: [5, 5.4, 5.8, 6.2, 6.6][i], turnDelay: 0.12, knockback: [18, 20, 22, 24, 26][i], life: 1.3 }; }) });
  /* Zimor: the horn flies out, splits, and the torpedo inside lights up, hunts and explodes */
  reform("drizzleHunter", { type: "missile", summary: "Zimor fires its horn. The horn splits open and the torpedo inside rockets after the target and explodes.",
    levels: rows(5, function (i) { return { damage: [38, 48, 60, 52, 66][i], cooldown: [1.15, 1.05, 0.96, 0.9, 0.82][i], count: [1, 1, 1, 2, 2][i], speed: [150, 155, 160, 165, 170][i], pierce: 0, radius: 10, spread: 0.6, boost: 0.28, boostMul: 2.5, turn: [5, 5.4, 5.8, 6.2, 6.6][i], knockback: [80, 88, 96, 104, 110][i], explode: [40, 44, 48, 52, 58][i], life: 1.9 }; }) });
  /* Zimaro: the hammer comes down and a row of sparks walks out along the ground */
  reform("mistMarch", { type: "march", summary: "Zimaro slams its hammer down. A row of lightning strikes walks out along the ground toward the target.",
    levels: rows(5, function (i) { return { damage: [22, 27, 33, 40, 50][i], cooldown: [1.5, 1.4, 1.3, 1.2, 1.1][i], count: [3, 3, 4, 4, 5][i], step: 46, gap: 0.1, explode: [34, 36, 38, 42, 46][i], knockback: 70 }; }) });
  /* Zimorus: a blizzard that widens as it goes and keeps blowing */
  reform("drizzleLance", { type: "beam", summary: "Zimorus breathes a blizzard. It widens as it goes, keeps blowing, and freezes what it catches.",
    levels: rows(5, function (i) { return { damage: [26, 31, 38, 46, 56][i], cooldown: [2.3, 2.15, 2.0, 1.85, 1.7][i], range: [210, 225, 240, 255, 270][i], width: [80, 88, 96, 104, 112][i], cone: 1, pulses: 3, gap: 0.14, knockback: 60 }; }) });

  /* ---- The other seventeen lines (Nov 18, second pass) ----
   * Same idea, but written as a table: each move names what it does and the
   * numbers are worked out from what the move did before, so its strength
   * stays where it was (B = damage x shots of the old move at that level;
   * k slows or quickens the cast and scales the damage to match).
   *   shot    bullets: n, spread, full (a whole circle), pierce, explode, turn (hunts), jitter, once, tick
   *   beam    range, width, cone, pulses, fork (two crossing), twin (two side by side)
   *   chain   hops, jump          strike  n, scatter, pattern "ring", drop, land
   *   march   n, step, land       boom    a boomerang: out
   * charge = gathered that long first. */
  function grow(a, b, i) { return a + (b - a) * i / 4; }
  function gi(v, i) { return v && v.length === 2 ? Math.round(grow(v[0], v[1], i)) : v; }
  function gf(v, i) { return v && v.length === 2 ? Math.round(grow(v[0], v[1], i) * 100) / 100 : v; }
  function remake(id, o) {
    var d = W[id], old, lv = [], i, L, B, k = o.k || 1, n, c;
    if (!d) return;
    old = d.levels;
    /* what it did before, per second against one enemy (the test holds the new one to this) */
    if (o.t !== "nova") d.was = [old[0].damage * (old[0].count || 1) / old[0].cooldown, old[old.length - 1].damage * (old[old.length - 1].count || 1) / old[old.length - 1].cooldown];
    for (i = 0; i < 5; i++) {
      L = old[Math.min(i, old.length - 1)];
      B = (L.damage || 10) * (L.count || 1) * (o.pow || 1);
      c = Math.round((L.cooldown || 1) * k * 100) / 100;
      n = gi(o.n, i) || 1;
      if (o.t === "shot") {
        lv.push({ damage: Math.max(1, Math.round(B * k / n * (o.explode ? 0.62 : 1) * (o.pierce || o.once ? 0.85 : 1) / (o.tick ? 5 : 1))), single: 1, cooldown: c, count: n, speed: gi(o.speed || [300, 360], i), pierce: gi(o.pierce, i) || 0,
          radius: gi(o.radius || [6, 8], i), spread: o.spread || 0.18, full: o.full || 0, knockback: L.knockback || 40, explode: gi(o.explode, i) || 0, life: gf(o.life, i) || 1.2,
          turn: gf(o.turn, i) || 0, turnDelay: o.turnDelay || 0, jitter: o.jitter || 0, once: o.once || 0, tick: o.tick || 0 });
      } else if (o.t === "beam") {
        lv.push({ damage: Math.max(1, Math.round(B * k * 0.85 / ((o.pulses || 1) * (o.fork || o.twin ? 1.6 : 1)))), cooldown: c, range: gi(o.range || [150, 200], i), width: gi(o.width || [16, 22], i),
          cone: o.cone || 0, pulses: o.pulses || 1, gap: o.gap || 0.14, fork: o.fork || 0, twin: o.twin || 0, knockback: (L.knockback || 40) * 0.6 });
      } else if (o.t === "chain") {
        lv.push({ damage: Math.max(1, Math.round(B * k * 0.9)), cooldown: c, range: gi(o.range || [170, 220], i), hops: gi(o.hops || [1, 3], i), jump: gi(o.jump || [90, 120], i), knockback: 20 });
      } else if (o.t === "strike") {
        lv.push({ damage: Math.max(1, Math.round(B * k / (o.pattern === "ring" ? 2.2 : Math.pow(n, 0.75)) / 1.25)), cooldown: c, range: gi(o.range || [190, 240], i), explode: gi(o.explode || [36, 50], i), delay: o.delay || 0.35, gap: o.gap || 0,
          count: o.pattern === "ring" ? (o.per || 6) * 2 : n, per: o.per || 6, ring: o.ring || 0, pattern: o.pattern || "", scatter: gi(o.scatter || [50, 70], i), knockback: L.knockback || 60 });
      } else if (o.t === "march") {
        lv.push({ damage: Math.max(1, Math.round(B * k * 0.55)), cooldown: c, count: n, step: o.step || 46, gap: o.gap || 0.1, explode: gi(o.explode || [34, 46], i), knockback: 70 });
      } else if (o.t === "boom") {
        lv.push({ damage: Math.max(1, Math.round(B * k * 0.55)), cooldown: c, speed: gi(o.speed || [300, 360], i), out: gf(o.out || [0.5, 0.65], i), radius: gi(o.radius || [10, 13], i), knockback: 40 });
      } else {
        lv.push(L);
      }
    }
    d.levels = lv; d.maxLevel = 5;
    d.type = o.t === "shot" ? (o.turn ? "missile" : "projectile") : (o.t === "boom" ? "boomerang" : (o.t || d.type));
    if (o.name) d.name = o.name;
    if (o.s) d.summary = o.s;
    d.charge = o.charge || 0; d.drop = o.drop || ""; d.land = o.land || "";
  }
  /* Nimbaro had Nimbor's shot; give it its own */
  if (!W.hailPellet && W.rimeJet) {
    W.hailPellet = JSON.parse(JSON.stringify(W.surgeHunter || W.rimeJet));
    W.hailPellet.id = "hailPellet"; W.hailPellet.name = "Hail Pellet"; W.hailPellet.color = W.rimeJet.color; W.hailPellet.glow = W.rimeJet.glow;
    LINES.nimb.primary[4] = "hailPellet";
  }
  var REMAKE = {
    /* Nimb */
    hailJet: { t: "beam", k: 1.5, range: [120, 150], width: [34, 44], cone: 1, s: "Nimb breathes a stream of blue fire that widens as it goes." },
    rimeJet: { t: "beam", k: 1.7, range: [230, 290], width: [20, 28], s: "Nimbor's long blast of blue flame. It burns through everything in a line." },
    hailPellet: { t: "shot", k: 1.3, n: [3, 3], spread: 0.3, once: 1, speed: [380, 440], radius: [13, 16], life: 0.55, s: "Nimbaro slashes the air and three claw waves fly out, cutting through whatever they meet." },
    slushHunter: { t: "shot", k: 1.5, n: [4, 7], spread: 0.55, turn: [5, 6.5], turnDelay: 0.2, explode: [30, 42], speed: [250, 300], life: 2, name: "Slush Hunter", s: "Nimborus opens every hatch: a volley of freezing missiles that hunt and burst into ice." },
    /* Morb */
    lavaSpit: { t: "shot", k: 1, n: [2, 3], spread: 0.22, speed: [230, 260], life: 0.6, s: "Morbin blows a pair of bubbles." },
    blazeSquirt: { t: "shot", k: 0.9, n: [1, 2], pierce: [1, 2], speed: [420, 480], radius: [7, 9], s: "A fast bolt of blue fire that punches through the first enemy." },
    blazeLine: { t: "beam", k: 1.6, fork: 0.24, range: [200, 250], width: [16, 22], s: "Morbar's chest fires two beams that cross in an X." },
    charLine: { t: "beam", k: 1.9, cone: 1, pulses: 2, range: [200, 250], width: [70, 96], s: "Morbaro's sonic fire breath: a wide cone that blows twice." },
    sizzleRay: { t: "beam", k: 2.3, charge: 0.4, range: [320, 380], width: [40, 56], pow: 1.15, s: "Morbazar gathers power, then fires a huge beam through everything in its path." },
    /* Pom */
    magmaStreak: { t: "beam", k: 1.1, range: [80, 96], width: [40, 46], s: "Pomin snaps its red-hot jaws shut on whatever is right in front of it." },
    charDollop: { t: "shot", k: 1.25, n: [1, 1], explode: [34, 48], speed: [300, 340], radius: [9, 11], s: "Pom spits a red sphere of fire that explodes where it hits." },
    smolderRay: { t: "beam", k: 1.7, cone: 0, pulses: 2, gap: 0.16, range: [170, 210], width: [28, 38], s: "Pomar pours out a jet of fire, twice in a breath." },
    singeGusher: { t: "beam", k: 1.8, twin: 12, range: [250, 300], width: [14, 20], s: "Pomaro's two chest cannons fire side by side." },
    emberStream: { t: "beam", k: 2.3, charge: 0.45, range: [300, 360], width: [52, 68], pow: 1.15, s: "Pomorus raises its shield, gathers light on it, and fires a beam as wide as the shield." },
    /* Gela */
    vineDart: { t: "shot", k: 1.1, n: [1, 1], explode: [20, 28], speed: [240, 270], radius: [6, 7], life: 0.9, s: "Gelin tosses a pinecone that bursts on landing." },
    mossSlug: { t: "shot", k: 1.2, n: [1, 1], explode: [30, 44], speed: [300, 330], radius: [8, 10], s: "Gela spits a net that opens wide and catches everything around where it lands." },
    petalSpurt: { t: "shot", k: 0.4, n: [1, 1], pierce: [1, 2], jitter: 0.05, speed: [560, 620], radius: [5, 6], life: 0.6, s: "Gelan fires a fast stream of energy needles from its arm." },
    thornBounce: { t: "chain", k: 1.3, hops: [3, 7], jump: [110, 140], range: [190, 240], s: "Zumbazar blurs from enemy to enemy, striking each one faster than you can follow." },
    /* Blima */
    zapHomer: { t: "shot", k: 1.2, n: [1, 1], turn: [3, 4], explode: [20, 28], speed: [230, 260], life: 1.4, s: "Blimin fires a little missile that hunts and pops." },
    voltPellet: { t: "shot", k: 1.15, n: [1, 2], spread: 0.3, once: 1, speed: [280, 320], radius: [10, 13], life: 0.9, s: "Blima throws spinning gears that grind through everything in their way." },
    arcHunter: { t: "shot", k: 1.35, n: [2, 3], spread: 0.7, turn: [4.5, 6], turnDelay: 0.18, explode: [30, 40], speed: [250, 300], life: 1.8, s: "Blimor launches whistling missiles that curve round onto their targets." },
    sparkBlob: { t: "shot", k: 0.22, n: [1, 1], jitter: 0.09, speed: [600, 680], radius: [5, 6], life: 0.55, s: "Blimoom opens up with a gatling stream. Each shot is small; there are a lot of them." },
    sparkStream: { t: "beam", k: 2.2, charge: 0.4, range: [320, 380], width: [34, 48], pow: 1.15, s: "Blimomar charges its reactor and fires a ray through everything in a line." },
    /* Lum */
    zapGlob: { t: "shot", k: 1, n: [3, 4], spread: 0.2, pow: 1.2, speed: [280, 310], radius: [4, 5], life: 0.5, s: "Lumin spits a spray of pebbles." },
    ampFling: { t: "shot", k: 1.4, n: [1, 1], explode: [28, 38], speed: [330, 370], radius: [11, 14], pow: 1.1, s: "Lum hurls a rock the size of its head. It hits hard and shatters." },
    voltStomp: { pow: 1.4, t: "strike", k: 1.5, n: [3, 5], scatter: [50, 70], explode: [34, 44], delay: 0.45, gap: 0.09, drop: "fall", s: "Lumum lobs lava bombs that rain down on and around the target." },
    chargeChaser: { t: "shot", k: 1.7, n: [1, 2], spread: 0.6, turn: [2.6, 3.4], once: 1, speed: [150, 180], radius: [16, 20], life: 2.6, s: "Bolboom lets a nightmare out of its shell. It drifts after enemies and passes through all of them." },
    joltSmash: { pow: 1.4, t: "strike", k: 2, pattern: "ring", per: 6, ring: 74, range: [150, 170], explode: [40, 52], delay: 0.25, drop: "rise", land: "erupt", s: "Old Glop strikes the ground with its staff and two rings of stone burst up around it." },
    /* Mubus */
    voidSpout: { t: "beam", k: 1, range: [110, 140], width: [8, 10], s: "Mubin's eye fires a thin, quick beam." },
    eclipseSpit: { t: "shot", k: 0.8, n: [1, 2], spread: 0.12, speed: [360, 420], radius: [7, 8], s: "Mubus spits corrupted data. Quick, and it glitches as it flies." },
    voidBlob: { t: "shot", k: 1.5, n: [1, 1], once: 1, speed: [260, 290], radius: [22, 30], life: 0.6, s: "Mubol's shriek: a wide wave of sound that passes through everything close in front of it." },
    hollowSpurt: { t: "shot", k: 0.25, n: [1, 1], jitter: 0.16, speed: [520, 580], radius: [5, 6], life: 0.6, s: "Mubolm sprays a storm of energy shots." },
    shadowGusher: { t: "beam", k: 2.3, charge: 0.45, range: [320, 380], width: [44, 60], pow: 1.15, s: "Muborus's chest opens and a cannon of dark energy tears through everything in a line." },
    /* Bolb and Porb */
    cycloneBlob: { t: "shot", k: 0.7, n: [1, 1], speed: [380, 420], radius: [4, 5], life: 0.7, s: "Bolbel spits seeds, small and quick." },
    galeSquirt: { t: "shot", k: 1.25, n: [1, 1], once: 1, speed: [280, 320], radius: [10, 13], life: 0.9, s: "Bolb's twin spiral of flame. It drills through everything in its path." },
    puffSquash: { pow: 1.5, t: "strike", k: 1.5, n: [3, 6], scatter: [56, 76], explode: [32, 42], delay: 0.4, gap: 0.08, drop: "fall", s: "Bolbor beats its wings and fireballs rain down on and around the target." },
    galeLob: { t: "shot", k: 1.7, n: [1, 1], once: 1, speed: [340, 380], radius: [20, 26], life: 1.1, pow: 1.1, s: "Porboom throws a bird of fire. It flies through everything in front of it." },
    draftRush: { t: "beam", k: 2.1, cone: 1, pulses: 3, range: [230, 280], width: [84, 110], s: "Lomborus breathes crimson flame: a wide cone that keeps burning." },
    breezeFling: { pow: 1.5, t: "shot", k: 1, n: [3, 4], spread: 0.2, speed: [270, 300], radius: [4, 5], life: 0.5, s: "Porbin shakes loose a puff of feathers." },
    cyclonePellet: { t: "shot", k: 0.9, n: [2, 2], spread: 0.1, pierce: [1, 2], speed: [440, 500], radius: [6, 7], s: "Porb throws two sharp feathers, fast and straight." },
    gustPlop: { t: "shot", k: 1.4, n: [1, 2], spread: 0.25, once: 1, speed: [230, 260], radius: [16, 24], life: 1.0, s: "Porbar fires rings of sound that widen as they fly and pass through enemies." },
    /* Zumb */
    cloverShot: { t: "shot", k: 1, n: [1, 2], spread: 0.2, explode: [16, 22], speed: [230, 260], life: 0.7, s: "Whimin blows a bubble with a spark in it. It pops with a snap." },
    petalLeap: { t: "chain", k: 1, hops: [0, 2], jump: [80, 100], range: [170, 210], s: "Zumb's bolt of lightning hits its target the instant it fires." },
    cloverFling: { pow: 2, t: "shot", k: 1.6, n: [1, 1], tick: 0.3, speed: [120, 140], radius: [18, 24], life: 1.7, s: "Zumbar's ball of lightning rolls slowly forward, shocking whatever it touches again and again." },
    petalPound: { t: "strike", k: 1.5, n: [2, 4], scatter: [44, 60], explode: [40, 52], delay: 0.14, gap: 0.12, land: "zap", s: "Zumbolm's horn calls lightning down on the target, strike after strike." },
    cloverEruption: { t: "nova", charge: 0.4, s: "Bolborus gathers a ball of lightning between its horns and fires it." },
    /* Mell */
    lumenSpit: { t: "shot", k: 1, n: [2, 3], spread: 0.22, speed: [230, 260], life: 0.6, s: "Brimin puffs out a couple of bubbles." },
    goldShot: { t: "shot", k: 1.3, n: [1, 1], explode: [28, 40], speed: [300, 340], radius: [10, 13], s: "Mell puffs up and fires a ball of air. It goes off with a boom and shoves things back." },
    goldSpout: { t: "beam", k: 1.7, range: [240, 300], width: [22, 30], s: "Melor's fist of golden light, straight through everything in a line." },
    glintFlop: { pow: 1.4, t: "strike", k: 1.6, n: [2, 4], scatter: [60, 80], explode: [36, 46], delay: 0.3, gap: 0.12, drop: "rise", s: "Melolm calls pillars of light up under the target and those near it." },
    starChaser: { t: "shot", k: 1.6, n: [7, 7], spread: 0.28, turn: [4, 5.5], turnDelay: 0.25, explode: [26, 36], speed: [250, 290], life: 2, s: "Melomar looses seven orbs of holy light. Each finds a target and bursts." },
    /* Marb */
    thornPellet: { t: "shot", k: 1.1, n: [1, 1], explode: [18, 26], speed: [260, 290], life: 0.8, s: "Marbin spits a seed that pops." },
    petalJump: { t: "chain", k: 1.1, hops: [1, 2], jump: [70, 90], range: [130, 160], s: "Marb's vines whip out, lash the target and snap on to the next." },
    pollenPellet: { t: "shot", k: 1.3, n: [10, 16], full: 1, speed: [330, 370], radius: [4, 5], life: 0.42, pow: 4.5, s: "Marbum spins and needles fly out in every direction." },
    brambleSlug: { t: "shot", k: 1.5, n: [1, 1], charge: 0.25, explode: [44, 58], speed: [340, 380], radius: [11, 14], pow: 1.1, s: "Marbaro's hands close into a flower, and the flower fires." },
    mossGusher: { t: "beam", k: 2.1, cone: 1, pulses: 3, range: [220, 270], width: [84, 110], s: "Embomar looses a storm of petals: a wide cone that keeps coming." },
    /* Belus */
    mudSquirt: { t: "shot", k: 0.7, n: [1, 1], speed: [380, 420], radius: [5, 6], life: 0.7, s: "Belel flicks a quick blue spark." },
    loamBlob: { t: "shot", k: 1.2, n: [5, 8], spread: 0.11, speed: [460, 520], radius: [4, 5], life: 0.7, pow: 1.3, s: "Belus leaps and a spray of crystal shards comes down on the target." },
    clayHunter: { t: "shot", k: 1.6, n: [5, 9], spread: 0.3, turn: [4.5, 6], turnDelay: 0.22, speed: [220, 260], radius: [6, 7], life: 1.8, s: "Belor's nine tails each loose a ghost-fire that hunts something down." },
    stoneSlug: { t: "shot", k: 1.5, n: [2, 3], spread: 0.16, explode: [36, 48], speed: [320, 360], radius: [8, 10], s: "Pumaro throws paper talismans. Each one detonates in a seal of light." },
    pebbleHunter: { t: "shot", k: 1.8, n: [4, 4], spread: 0.5, turn: [4, 5], turnDelay: 0.15, once: 1, speed: [240, 280], radius: [12, 15], life: 2.4, pow: 1.25, s: "Shilorus sends out four fox spirits. They run down enemies and pass through every one." },
    /* Fluma */
    dawnPlop: { t: "shot", k: 0.7, n: [1, 1], speed: [380, 420], radius: [4, 5], life: 0.7, s: "Flumin flicks a chip of blade." },
    pearlSquirt: { t: "shot", k: 1.1, n: [1, 1], pierce: [2, 4], speed: [480, 540], radius: [7, 9], life: 0.6, s: "Fluma launches itself as a blade of light, straight through the first few enemies." },
    glintPellet: { t: "shot", k: 1.4, n: [1, 2], spread: 0.3, once: 1, speed: [340, 380], radius: [18, 24], life: 0.7, s: "Flumol's cut travels: a golden crescent that slices through a whole rank." },
    glintLoop: { t: "boom", k: 1.5, speed: [340, 400], out: [0.5, 0.62], radius: [13, 16], s: "Flumolm throws its blade. It scythes out through the enemy and back to its hand." },
    pearlFling: { t: "shot", k: 2.2, n: [1, 1], charge: 0.35, once: 1, speed: [300, 330], radius: [40, 52], life: 1.2, pow: 1.2, s: "Flumorus raises the legendary sword, and one great wave of light cuts across the field." },
    /* Emb */
    rumbleSpit: { t: "shot", k: 1.1, n: [1, 1], explode: [20, 28], speed: [240, 270], life: 0.8, s: "Embin spits a glob of mud that splatters." },
    rumbleSquirt: { t: "shot", k: 1.4, n: [1, 1], once: 1, speed: [200, 230], radius: [12, 15], life: 1.3, s: "Emb sends a boulder rolling. It bowls through everything in its way." },
    gravelMarch: { t: "march", k: 1.5, n: [3, 5], step: 44, land: "erupt", s: "Embar slams its tail down and a row of stone spikes bursts up toward the target." },
    boulderPound: { pow: 1.5, t: "strike", k: 1.7, n: [4, 6], scatter: [60, 84], explode: [38, 48], delay: 0.45, gap: 0.08, drop: "fall", s: "Lumoom calls a shower of meteors down on and around the target." },
    /* Puma */
    dawnSlug: { t: "shot", k: 1, n: [2, 3], spread: 0.22, speed: [230, 260], life: 0.6, s: "Pumin puffs out a couple of snowballs." },
    glowHose: { t: "beam", k: 1.4, cone: 1, pulses: 2, gap: 0.16, range: [120, 150], width: [60, 76], s: "Puma howls: rings of sound that spread out in front of it." },
    radiantStream: { t: "beam", k: 1.4, twin: 5, range: [210, 260], width: [8, 10], s: "Pumor's eyes flash and two thin beams lance out." },
    lumenShot: { t: "shot", k: 1.9, n: [1, 1], pierce: [4, 8], speed: [760, 840], radius: [8, 10], life: 0.6, pow: 1.2, s: "Pumoom draws and looses an arrow of light. Nothing in its line stops it." },
    glowLob: { t: "shot", k: 2.4, n: [1, 1], tick: 0.3, speed: [80, 95], radius: [30, 40], life: 2.4, s: "Bolbomar sets a tornado of fire loose. It crawls forward, burning whatever is inside it." },
    /* Lull */
    flickerGob: { t: "shot", k: 1, n: [2, 2], spread: 0.2, speed: [230, 260], life: 0.6, s: "Lulin blows two bubbles at once." },
    fizzDart: { t: "shot", k: 0.85, n: [1, 1], pierce: [1, 2], speed: [440, 500], radius: [7, 8], s: "Lull spits a bolt of green energy that punches through." },
    surgePlop: { t: "shot", k: 0.22, n: [1, 1], jitter: 0.08, speed: [600, 680], radius: [5, 6], life: 0.55, s: "Lular's arm cannons spin up and pour out a stream of pellets." },
    staticSeeker: { t: "shot", k: 1.1, n: [2, 4], spread: 0.6, turn: [6, 8], turnDelay: 0.12, explode: [28, 38], speed: [320, 380], life: 1.6, s: "Luloom's arm launchers fire fast missiles that snap onto their targets." },
    sparkHound: { t: "shot", k: 2.1, n: [6, 10], spread: 0.42, turn: [4.5, 6], turnDelay: 0.32, explode: [34, 44], speed: [260, 300], life: 2.2, pow: 1.3, s: "Lulorus opens every hatch at once. The sky fills with missiles." }
  };
  (function () { var k; for (k in REMAKE) remake(k, REMAKE[k]); })();

  /* ---- Signatures and techniques (Nov 18) ----
   * Two more kinds of move, both learnable from Sprout, so a young partner has
   * more to pick from than Plain Spurt and the masteries:
   *
   *   special  ONE move that belongs to the line and nobody else.
   *   tech     a few plain "data" moves every slime can learn (no element).
   *
   * Unlike shots and claws these do not replace one another: every one that
   * is learned fires on its own (slow) clock. They are built from seven new
   * kinds of attack (mission-sim.js _fireFrom):
   *   beam       hits everything on a line at once
   *   strike     lands on the target a moment later and bursts (fall: from the
   *              sky, rise: out of the ground)
   *   mine       is left on the ground and goes off under whoever steps on it
   *   boomerang  flies out through enemies and comes back through them
   *   burst      a shockwave round the partner that throws enemies back
   *   chain      jumps from enemy to enemy
   *   fan        a short-range spray (a plain projectile, many at once)
   * "grows" moves hit harder as the partner's stage rises (GROW), so one
   * learned as a Sprout is still worth its points later. */
  var GROW = [1, 1.45, 2.2, 3.3, 4.8, 6.6];
  var KIT = {
    beam: function (i) { return { damage: [9, 12, 15, 18, 22][i], cooldown: [2.6, 2.45, 2.3, 2.1, 1.9][i], range: [110, 122, 134, 147, 160][i], width: [16, 18, 20, 22, 24][i], knockback: 30 }; },
    strike: function (i) { return { damage: [14, 18, 23, 28, 34][i], cooldown: [3.2, 3.0, 2.8, 2.6, 2.4][i], range: [170, 180, 190, 200, 210][i], explode: [34, 39, 44, 49, 54][i], delay: 0.42, knockback: 60 }; },
    mine: function (i) { return { damage: [16, 21, 26, 32, 38][i], cooldown: [3.4, 3.2, 3.0, 2.8, 2.6][i], range: 150, radius: 9, explode: [40, 45, 50, 55, 60][i], life: 7, max: [2, 2, 3, 3, 4][i], knockback: 70 }; },
    boomerang: function (i) { return { damage: [8, 10, 13, 16, 20][i], cooldown: [2.8, 2.6, 2.45, 2.3, 2.1][i], speed: [260, 275, 290, 305, 320][i], out: [0.45, 0.48, 0.52, 0.56, 0.6][i], radius: [8, 8, 9, 9, 10][i], knockback: 30 }; },
    burst: function (i) { return { damage: [10, 13, 17, 21, 26][i], cooldown: [3.6, 3.4, 3.2, 3.0, 2.8][i], radius: [58, 67, 76, 86, 96][i], knockback: [150, 165, 180, 200, 220][i] }; },
    chain: function (i) { return { damage: [8, 10, 13, 16, 20][i], cooldown: [2.6, 2.45, 2.3, 2.1, 1.9][i], range: [150, 160, 170, 180, 190][i], hops: [2, 3, 3, 4, 5][i], jump: [90, 97, 105, 112, 120][i], knockback: 20 }; },
    fan: function (i) { return { damage: [5, 6, 8, 10, 12][i], cooldown: [2.4, 2.25, 2.1, 1.95, 1.8][i], count: [3, 4, 4, 5, 6][i], speed: 280, pierce: 0, radius: 5, spread: 0.2, knockback: 20, life: 0.45 }; }
  };
  function kit(id, name, kind, color, glow, summary, o) {
    if (W[id]) return null;
    var levels = [], i;
    for (i = 0; i < 5; i++) levels.push(KIT[kind](i));
    W[id] = { id: id, name: name, type: kind === "fan" ? "projectile" : kind, fan: kind === "fan", maxLevel: 5, grows: true, color: color, glow: glow, summary: summary, levels: levels };
    if (o) for (i in o) W[id][i] = o[i];
    return id;
  }

  /* every slime can learn these */
  var TECHS = [
    kit("bouncySpatter", "Bouncy Spatter", "burst", "#58e8ff", "#c8fbff", "A ring of raw goo bursts out of the slime and throws everything near it back."),
    kit("squishPuddle", "Squish Puddle", "mine", "#c8f0ff", "#ffffff", "Leaves a big bubble on the ground. It pops under the first enemy to touch it."),
    kit("jiggleSkip", "Jiggle Skip", "chain", "#7af0c0", "#e0fff2", "A glitch that leaps from enemy to enemy, weaker with every jump."),
    kit("plainFlop", "Plain Flop", "strike", "#9ad0ff", "#ffffff", "Calls a block of pixels down on the target. It lands a moment later and bursts.", { drop: "fall" })
  ];
  var TECH_LOOK = { bouncySpatter: "data", squishPuddle: "bubble", jiggleSkip: "data", plainFlop: "data" };

  /* one per line: [name, kind, what it says on the card, strike style] */
  var SPECIALS = {
    plub: ["Blaze Ray", "beam", "A jet of flame that scorches everything in a line."],
    nimb: ["Sleet Thump", "strike", "An icicle drops on the target and shatters.", "fall"],
    morb: ["Lava Squash", "strike", "A shock punch that goes off right under the target.", "rise"],
    pom: ["Ember Dab", "mine", "Burns a hazard mark into the ground. It blows up under the first enemy to cross it."],
    gela: ["Vine Smear", "mine", "Spins a web on the ground that snaps shut on whatever walks in."],
    blima: ["Charge Swingback", "boomerang", "Throws a spinning gear that cuts through enemies and comes back."],
    lum: ["Static Slam", "strike", "Drops a boulder on the target from above.", "fall"],
    mubus: ["Hollow Pulse", "burst", "A burst of tainted goo that throws everything near it back."],
    bolb: ["Gale Blob", "fan", "A spray of burning feathers at close range."],
    porb: ["Gust Boomer", "boomerang", "Throws its head feather. It slices through enemies and flies back."],
    zumb: ["Moss Leap", "chain", "A spark that jumps from enemy to enemy."],
    zima: ["Tide Flop", "strike", "A column of water and fish erupts under the target.", "rise"],
    mell: ["Dawn Hose", "beam", "A thin ray of light that pierces everything in a line."],
    marb: ["Bark Crash", "strike", "Roots burst out of the ground under the target.", "rise"],
    belus: ["Loam Glob", "fan", "A spray of leaf arrowheads at close range."],
    fluma: ["Sun Splash", "burst", "Spins its blades in a circle and throws everything near it back."],
    emb: ["Gravel Sputter", "burst", "Curls up and slams outward, shoving everything near it away."],
    puma: ["Glow Jump", "chain", "A bark that echoes from enemy to enemy."],
    lull: ["Flicker Line", "beam", "A blast of green fire that burns everything in a line."]
  };
  /* forms outside the named lines get their element's one */
  var FAM_SPECIAL = {
    fire: ["Ember Hose", "beam", "A jet of fire that scorches everything in a line."],
    ice: ["Sleet Drop", "strike", "A block of ice drops on the target and shatters.", "fall"],
    water: ["Geyser", "strike", "A column of water erupts under the target.", "rise"],
    dark: ["Eclipse Slick", "mine", "Leaves a curse on the ground that goes off under whoever crosses it."],
    holy: ["Aurora Line", "beam", "A thin ray of light that pierces everything in a line."],
    machine: ["Hum Loop", "boomerang", "Throws a saw blade that cuts through enemies and comes back."],
    nature: ["Sap Glob", "fan", "A spray of thorns at close range."],
    slime: ["Scum Dab", "mine", "Leaves a puddle of goo that bursts under whoever steps in it."],
    wind: ["Breeze Sputter", "burst", "A blast of wind that throws everything near it back."],
    beast: ["Pebble Spray", "burst", "A roar that throws everything near it back."]
  };
  (function () {
    var k, sp, L, f, id;
    for (k in SPECIALS) {
      L = LINES[k]; sp = SPECIALS[k];
      if (!L) continue;
      f = FAM[L.family];
      id = kit(moveId(sp[0]), sp[0], sp[1], L.look ? L.look.pal[L.look.shape === "orb" ? 2 : 1] : f.c, L.look ? L.look.glow : f.g, sp[2], sp[3] ? { drop: sp[3] } : null);
      if (!id) continue;
      L.special = id;
      if (L.own) L.own.push(id);
    }
    for (k in FAM_SPECIAL) {
      sp = FAM_SPECIAL[k];
      FAM[k].special = kit(moveId(sp[0]), sp[0], sp[1], FAM[k].c, FAM[k].g, sp[2], sp[3] ? { drop: sp[3] } : null);
    }
  })();
  TECHS = TECHS.filter(function (x) { return !!x; });
  D.MOVE_GROW = GROW;
  /* (17z33, Isaac) an Emperor's own shot is its ultimate (R), so it keeps its King's main move: at Emperor that
   * main move (anything in its primary line) hits this much harder, so reaching Emperor is a real jump */
  D.EMPEROR_PUNCH = 1.6;
  D.MOVE_TECHS = TECHS;
  D.MOVE_TECH_LOOK = TECH_LOOK;

  /* ---- Signature sets (17z33) ----
   * Each line's Sprout, Squire, Knight and Baron has signature moves of its own, made
   * for what that slime is. Twelve per line, always in this order (SIG_ROLE):
   *   0 Seedling seed        1 Seedling keeper
   *   2 Squire: grows from 0 (replaces it)        3 Squire keeper
   *   4 Knight: grows from 2 (replaces it)             5 / 6 Knight choice: take one, the other is locked for the run
   *   7 Knight keeper
   *   8 Baron: grows from 4                         9 grows from 5    10 grows from 6 (so only one of them, by your choice)
   *   11 Baron keeper
   * So a partner holds 2 at Sprout, 2 new at Squire, 3 new at Knight and 3 new at Baron; the
   * keepers stay as they are, the growing move keeps getting bigger and the old one goes.
   * [name, kind, card text, look]   look: d drop (fall / rise), el element, sh shape, ms mine look,
   * bf beam look, cf chain look, of boomerang look (attack-fx.js) */
  var SIG_ROLE = [
    { t: 0, mul: 0.9 }, { t: 0, mul: 0.9 },
    { t: 1, up: 0, mul: 1.1 }, { t: 1, mul: 1.0 },
    { t: 2, up: 2, mul: 1.3 }, { t: 2, br: 6, mul: 1.15 }, { t: 2, br: 5, mul: 1.15 }, { t: 2, mul: 1.05 },
    { t: 3, up: 4, mul: 1.55 }, { t: 3, up: 5, mul: 1.45 }, { t: 3, up: 6, mul: 1.45 }, { t: 3, mul: 1.2 }
  ];
  var SIG_SETS = {
    plub: [
      ["Sizzle Squirt", "fan", "Plubi blows a close spray of warm, fizzing bubbles.", { sh: "bubble" }],
      ["Ash Spatter", "burst", "Plubi puffs its black fuzz up big and bounces everything near it away."],
      ["Ash Squirt", "fan", "Plubel's bubbles come out boiling: more of them, and they scald.", { sh: "bubble" }],
      ["Char Crash", "strike", "Plubel hops high and lands on the target ears-first.", { d: "fall", sh: "blob" }],
      ["Sizzle Dart", "fan", "Plub gargles its fire into a scattering spray of embers.", { sh: "flame" }],
      ["Char Rush", "beam", "Plub lunges claws-first through everything in a line.", { bf: "fist" }],
      ["Blaze Pool", "mine", "Plub burns claw marks into the ground; they flare up under the next enemy across.", { ms: "mark" }],
      ["Cinder Flop", "strike", "Plub stomps and a quake bursts up under the target.", { d: "rise" }],
      ["Ember Stomp", "strike", "Plubar breathes fire into the sky; it falls on the target as a blazing rock.", { d: "fall", sh: "flame" }],
      ["Cinder Streak", "beam", "Plubar drives its horns through everything in a long line.", { bf: "fist" }],
      ["Scorch Trap", "mine", "Plubar scorches the ground into traps that flare up one after another.", { ms: "mark" }],
      ["Char Splat", "burst", "Plubar swings its whole tail round and throws everything near it back."]
    ],
    nimb: [
      ["Flurry Plop", "fan", "Nimbi spits a spray of cold, wobbly bubbles.", { sh: "bubble" }],
      ["Glacier Pulse", "burst", "Nimbi squashes flat and springs back, bouncing enemies away."],
      ["Frozen Dollop", "fan", "Nimbin's bubbles freeze in the air into little beads of ice.", { sh: "shard" }],
      ["Slush Swingback", "boomerang", "Nimbin flicks a chip of ice off its horn; it cuts out through enemies and back.", { sh: "shard" }],
      ["Frozen Ray", "beam", "Nimb breathes a thin ray of frost through a line of enemies."],
      ["Chill Jet", "beam", "Nimb charges horn-first through everything in its path.", { bf: "fist" }],
      ["Snow Dab", "mine", "Nimb kicks snow over the ground; it freezes round the next enemy to step in.", { ms: "puddle" }],
      ["Chill Pop", "burst", "Nimb pulls its fur pelt tight, then bursts out in a ring of frost."],
      ["Slush Slam", "strike", "Nimbor howls up a cloud that drops a spear of ice on the target.", { d: "fall", sh: "shard" }],
      ["Shiver Stream", "beam", "Nimbor bolts through a line of enemies, biting as it goes.", { bf: "bite" }],
      ["Permafrost", "mine", "Nimbor freezes patches of ground that snap shut on whatever crosses them.", { ms: "puddle" }],
      ["Icicle Link", "chain", "Nimbor's howl echoes from enemy to enemy, chilling each one."]
    ],
    morb: [
      ["Ember Fling", "fan", "Morbi burps a spray of blue bubbles.", { sh: "bubble" }],
      ["Ash Spray", "burst", "Morbi rolls round in a circle and bowls over everything near it."],
      ["Ember Pellet", "fan", "Morbin's bubbles come out fast and hot: a stinging spray.", { sh: "bubble" }],
      ["Ember Smash", "strike", "Morbin leaps and lands head-first on the target.", { d: "fall" }],
      ["Blaze Dart", "fan", "Morb spits a hot blue fireball that breaks into a spray.", { sh: "flame" }],
      ["Magma Hose", "beam", "Morb's flying kick ploughs through a line of enemies.", { bf: "fist" }],
      ["Magma Flop", "strike", "Morb jumps high and dives down on the target.", { d: "fall" }],
      ["Sizzle Spatter", "burst", "Morb shouts so loud it knocks everything near it back."],
      ["X-Burst", "strike", "Morbar's blue fire gathers into an X that bursts up under the target.", { d: "rise", sh: "star" }],
      ["Kindle Hose", "beam", "Morbar's long-legged kick tears through everything in a line.", { bf: "fist" }],
      ["Magma Pound", "strike", "Morbar climbs on its wings and dives, blowing the target apart.", { d: "fall" }],
      ["Lava Rebound", "boomerang", "Morbar throws an X of blue light that cuts out through enemies and back.", { sh: "star" }]
    ],
    pom: [
      ["Flare Slug", "fan", "Pomi puffs a spray of small fiery bubbles.", { sh: "bubble" }],
      ["Blaze Spout", "beam", "Pomi snaps its oversized jaws at whatever is in front of it.", { bf: "bite" }],
      ["Scorch Blob", "fan", "Pomin hiccups a burst of embers.", { sh: "flame" }],
      ["Flare Pop", "burst", "Pomin throws a rolling tantrum, shoving everything near it away."],
      ["Smolder Fling", "fan", "Pom spits a fan of red-hot sparks.", { sh: "orb" }],
      ["Molten Crash", "strike", "Pom digs, and its claws burst up under the target.", { d: "rise" }],
      ["Cinder Skip", "chain", "The Hazard mark on Pom's chest glares; its curse jumps from enemy to enemy.", { cf: "zig" }],
      ["Molten Squash", "strike", "Pom pounces on the target from a distance.", { d: "fall" }],
      ["Sizzle Jet", "beam", "Pomar roars a long column of fire through a line.", { bf: "jet" }],
      ["Cinder Smash", "strike", "Pomar's arm blades flash up out of the ground under the target.", { d: "rise", sh: "crescent" }],
      ["Magma Skip", "chain", "Pomar's Hazard mark burns red; its curse leaps through a whole crowd.", { cf: "zig" }],
      ["Char Pulse", "burst", "Pomar swings its heavy tail round, flattening everything close."]
    ],
    gela: [
      ["Vine Spit", "fan", "Geli shakes loose a spray of tiny leaves.", { sh: "leaf" }],
      ["Petal Slick", "mine", "Geli leaves a sticky bubble of sap that pops under the next enemy.", { ms: "bubble" }],
      ["Root Plop", "fan", "Gelin flings sharp drops of its twig cocoon.", { sh: "shard" }],
      ["Fern Spray", "burst", "Gelin spins inside its cocoon and knocks everything back."],
      ["Bramble Skip", "chain", "Gela whips a silk thread that snaps from enemy to enemy.", { cf: "vine" }],
      ["Root Smear", "mine", "Gela wraps the ground in silk that cocoons the first enemy in.", { ms: "web" }],
      ["Thorn Hose", "beam", "Gela wriggles at speed through a line of enemies.", { bf: "fist" }],
      ["Nettle Pulse", "burst", "Gela bursts out of a pile of leaves, scattering everything near it."],
      ["Root Leap", "chain", "Gelan darts from enemy to enemy, stinging each one.", { cf: "zig" }],
      ["Spore Pool", "mine", "Gelan lays silk traps that bind enemy after enemy.", { ms: "web" }],
      ["Leaf Jet", "beam", "Gelan zips through a line of enemies, arm spike out.", { bf: "fist" }],
      ["Swirl Sputter", "burst", "Gelan's wings buzz so hard the air throws everything near it back.", { el: "wind" }]
    ],
    blima: [
      ["Spark Pellet", "fan", "Blimi spits a spray of tiny goo chips.", { sh: "cube" }],
      ["Crackle Spray", "burst", "Blimi's lights flash and a pulse of goo throws enemies back."],
      ["Spark Plop", "fan", "Blimin puffs out a spread of tiny rockets.", { sh: "bolt" }],
      ["Flicker Drop", "strike", "Blimin launches itself and crashes down on the target.", { d: "fall" }],
      ["Spark Slug", "fan", "Blima spits a fan of little cogs.", { sh: "gear" }],
      ["Arc Jet", "beam", "Blima rolls on its rim through a line, grinding it down.", { bf: "fist", sh: "gear" }],
      ["Amp Pool", "mine", "Blima leaks oil that bursts into sparks under the next enemy.", { ms: "puddle" }],
      ["Buzz Bounce", "chain", "Blima's gears throw a spark that jumps from enemy to enemy.", { cf: "zig" }],
      ["Static Pound", "strike", "Blimor lobs a missile that comes down on the target and bursts.", { d: "fall", sh: "bolt" }],
      ["Charge Spout", "beam", "Blimor stomps forward through a line, flattening it.", { bf: "fist" }],
      ["Minefield", "mine", "Blimor plants proximity mines that go off one by one.", { ms: "mark" }],
      ["Hum Spray", "burst", "Blimor's armour vents a shockwave that throws everything near it back."]
    ],
    lum: [
      ["Crackle Spit", "fan", "Lumi spits a spray of grit.", { sh: "blob" }],
      ["Surge Burst", "burst", "Lumi curls up and rolls, bowling everything over."],
      ["Volt Spurt", "fan", "Lumin spits gravel and sharp stone chips.", { sh: "shard" }],
      ["Jolt Streak", "beam", "Lumin rams its hard little head through a line.", { bf: "fist" }],
      ["Flicker Crash", "strike", "Lum hurls stones up; they rain down on the target.", { d: "fall", sh: "blob" }],
      ["Arc Plunge", "strike", "Lum punches the ground and rocks burst up under the target.", { d: "rise", sh: "blob" }],
      ["Fizz Blot", "mine", "Lum leaves loose stones that blow apart under the next enemy.", { ms: "mark" }],
      ["Flicker Pulse", "burst", "Lum's grumpy stomp throws everything near it back."],
      ["Zap Stomp", "strike", "Lumum flings a boulder high; it lands on the target and shatters.", { d: "fall", sh: "blob" }],
      ["Volt Jet", "beam", "Lumum charges horn-first through a line.", { bf: "fist" }],
      ["Landslide", "mine", "Lumum loosens the ground into traps that cave in under enemies.", { ms: "mark" }],
      ["Magma Lob", "fan", "Lumum snorts a hot spray of ash and cinders.", { el: "fire", sh: "flame" }]
    ],
    mubus: [
      ["Shade Dollop", "fan", "Mubi sprays a puff of corrupted drops.", { sh: "cube" }],
      ["Umbra Skitter", "chain", "Mubi's tendrils latch onto one enemy after another.", { cf: "vine" }],
      ["Void Spurt", "fan", "Mubin spits a spray of buggy code.", { sh: "cube" }],
      ["Hex Streak", "beam", "Mubin slashes its nails through a line of enemies.", { bf: "bite" }],
      ["Hollow Pound", "strike", "Mubus plants a bug in the ground that bursts up under the target.", { d: "rise", sh: "cube" }],
      ["Dusk Hop", "chain", "Mubus's creepy giggle hops from enemy to enemy, cursing each.", { cf: "zig" }],
      ["Murk Smear", "mine", "Mubus leaves a corrupted patch that crashes the next enemy to touch it.", { ms: "mark" }],
      ["Void Spatter", "burst", "Mubus blinks out and back, popping everything near it away."],
      ["Hollow Plunge", "strike", "Mubol drops a ball of nightmares on the target.", { d: "fall", sh: "orb" }],
      ["Void Skip", "chain", "Mubol's cackle curses a whole crowd, jumping from one to the next.", { cf: "slash" }],
      ["Shadow Smear", "mine", "Mubol curses patches of ground that go off under enemy after enemy.", { ms: "mark" }],
      ["Soot Lance", "beam", "Mubol swoops low on its bat wings through a line of enemies.", { bf: "fist" }]
    ],
    bolb: [
      ["Gale Dollop", "fan", "Bolbi blows a spray of seed fluff.", { sh: "leaf" }],
      ["Squall Trap", "mine", "Bolbi plants a sprout that pops under the next enemy.", { ms: "bubble" }],
      ["Gust Dart", "fan", "Bolbel shakes a flurry of petals off its flower.", { sh: "leaf" }],
      ["Zephyr Crash", "strike", "Bolbel hops on its roots and lands on the target.", { d: "fall" }],
      ["Puff Dollop", "fan", "Bolb flaps a spinning spray of wind.", { sh: "leaf" }],
      ["Whisk Ray", "beam", "Bolb dives through a line of enemies, talons first.", { bf: "fist" }],
      ["Char Return", "boomerang", "Bolb flings a burning feather that cuts out through enemies and back.", { el: "fire", sh: "flame" }],
      ["Squall Sputter", "burst", "Bolb spins on one foot and blows everything near it away."],
      ["Char Thump", "strike", "Bolbor beats a storm of fire down on the target.", { d: "fall", el: "fire", sh: "flame" }],
      ["Draft Line", "beam", "Bolbor swoops through a long line, talons raking.", { bf: "fist" }],
      ["Smolder Return", "boomerang", "Bolbor throws a blazing plume that sears out through enemies and back.", { el: "fire", sh: "flame" }],
      ["Scorch Pop", "burst", "Hot air bursts off Bolbor's wings in a ring.", { el: "fire" }]
    ],
    porb: [
      ["Zephyr Pellet", "fan", "Porbi puffs a spray of downy feathers.", { sh: "leaf" }],
      ["Gust Pulse", "burst", "Porbi flutters its little wings and bumps everything away."],
      ["Breeze Gob", "fan", "Porbin flaps a gusty spray of feathers.", { sh: "leaf" }],
      ["Cyclone Lance", "beam", "Porbin pecks its way through a line of enemies.", { bf: "bite" }],
      ["Whirl Pellet", "fan", "Porb throws a fan of sharp quills.", { sh: "shard" }],
      ["Whisk Flop", "strike", "Porb drops from above, beak-first, on the target.", { d: "fall" }],
      ["Zephyr Sling", "boomerang", "Porb's headband feather snaps out and whirls back.", { sh: "leaf" }],
      ["Squall Pop", "burst", "Porb's strong wingbeat blows everything near it back."],
      ["Gust Flop", "strike", "Porbar rains a storm of quills down on the target.", { d: "fall", sh: "shard" }],
      ["Whisk Stomp", "strike", "Porbar folds its wings and dives on the target.", { d: "fall" }],
      ["Squall Return", "boomerang", "Porbar's horns spin a blade of wind out through enemies and back.", { sh: "crescent" }],
      ["Gale Streak", "beam", "Porbar flies low and hard through a line of enemies.", { bf: "fist" }]
    ],
    zumb: [
      ["Fern Shot", "fan", "Whimi spits a spray of sticky bubbles.", { sh: "bubble" }],
      ["Bark Spray", "burst", "Whimi wobbles and springs, bouncing everything near it away."],
      ["Bark Shot", "fan", "Whimin puffs a spray of soft, stretchy blobs.", { sh: "blob" }],
      ["Clover Line", "beam", "Whimin stretches out and smacks through a line of enemies.", { bf: "fist" }],
      ["Zap Pellet", "fan", "Zumb crackles a spray of sparks.", { el: "machine", sh: "bolt" }],
      ["Leaf Ray", "beam", "Zumb snaps its mandibles through a line of enemies.", { bf: "bite" }],
      ["Crackle Pool", "mine", "Zumb leaves a charged patch that zaps the next enemy to cross it.", { el: "machine", ms: "mark" }],
      ["Spore Spatter", "burst", "Zumb's wings hum and the air throws everything near it back."],
      ["Volt Plunge", "strike", "Zumbar calls a bolt down on the target.", { d: "fall", el: "machine", sh: "bolt" }],
      ["Moss Lance", "beam", "Zumbar drives its great horn through a line of enemies.", { bf: "fist" }],
      ["Jolt Blot", "mine", "Zumbar charges the ground into traps that discharge one after another.", { el: "machine", ms: "mark" }],
      ["Static Leap", "chain", "Lightning jumps from enemy to enemy off Zumbar's four wings.", { el: "machine", cf: "zig" }]
    ],
    zima: [
      ["Drizzle Shot", "fan", "Zimi sprays a puff of tiny bubbles.", { sh: "bubble" }],
      ["Splashdown", "burst", "Zimi belly-flops and the splash pushes everything near it away."],
      ["Spray Glob", "fan", "Zimin blows a spray out of its spout.", { sh: "drop" }],
      ["Spray Thump", "strike", "Zimin flops onto the target tail-first.", { d: "fall", sh: "drop" }],
      ["Surf Spout", "beam", "Zima squirts a jet of water through a line of enemies.", { bf: "jet" }],
      ["Drizzle Jump", "chain", "A school of fish darts from enemy to enemy.", { cf: "vine" }],
      ["Drizzle Trap", "mine", "Zima leaves a deep puddle that drags the next enemy under.", { ms: "puddle" }],
      ["Torrent Streak", "beam", "Zima slides on its belly through a line of enemies.", { bf: "fist" }],
      ["Brook Jet", "beam", "Zimor fires a high-pressure water jet through a long line.", { bf: "jet" }],
      ["Gush Hop", "chain", "A whole shoal swarms from enemy to enemy.", { cf: "vine" }],
      ["Gush Slick", "mine", "Zimor floods patches of ground that swallow enemies one after another.", { ms: "puddle" }],
      ["Spray Crash", "strike", "Zimor stamps and icy water bursts up under the target.", { d: "rise", sh: "drop" }]
    ],
    mell: [
      ["Gleam Spurt", "fan", "Brimi floats out a spray of glowing bubbles.", { sh: "bubble" }],
      ["Lumen Spray", "burst", "Brimi drifts down soft and pushes everything near it away."],
      ["Gold Dart", "fan", "Brimin puffs a spray of warm bubbles.", { sh: "bubble" }],
      ["Gold Line", "beam", "Brimin's surprising teeth chomp through a line of enemies.", { bf: "bite" }],
      ["Whirl Glob", "fan", "Mell inhales and spits a spray of air puffs.", { el: "wind", sh: "bubble" }],
      ["Glow Swingback", "boomerang", "Mell spreads its ears and glides out through enemies and back."],
      ["Bright Trap", "mine", "Mell leaves a little circle of light that bursts under the next enemy.", { ms: "mark" }],
      ["Halo Drop", "strike", "Mell dives at the target and bonks it.", { d: "fall" }],
      ["Bright Squash", "strike", "Melor calls a column of light down on the target.", { d: "fall", sh: "star" }],
      ["Pearl Return", "boomerang", "Melor hurls its staff; it spins out through enemies and back.", { of: "seal" }],
      ["Glow Dab", "mine", "Melor seals patches of ground with light that judge whoever crosses them.", { ms: "mark" }],
      ["Gold Pulse", "burst", "Melor opens its six wings in a flash that throws everything back."]
    ],
    marb: [
      ["Leaf Fling", "fan", "Slumi puffs a spray of pollen.", { sh: "leaf" }],
      ["Bark Pool", "mine", "Slumi drops a little bud that pops under the next enemy.", { ms: "bubble" }],
      ["Nettle Gob", "fan", "Marbin shakes a spray of seeds off its sprout.", { sh: "leaf" }],
      ["Bark Drop", "strike", "Marbin's roots wriggle up under the target.", { d: "rise" }],
      ["Thorn Lob", "fan", "Marb sprays sharp thorns from its fingertips.", { sh: "shard" }],
      ["Bramble Jump", "chain", "Marb's vines whip from enemy to enemy.", { cf: "vine" }],
      ["Bramble Dab", "mine", "Marb's flower leaves a smelly patch that bursts under the next enemy.", { ms: "puddle" }],
      ["Spore Pulse", "burst", "Marb twirls and its leaves throw everything near it back."],
      ["Petal Flop", "strike", "Marbum fires a cluster of needles high; they rain down on the target.", { d: "fall", sh: "shard" }],
      ["Bark Ray", "beam", "Marbum throws a flurry of punches through a line of enemies.", { bf: "fist" }],
      ["Pollen Trap", "mine", "Marbum plants cactus flowers that burst into needles under enemies.", { ms: "mark" }],
      ["Vine Pulse", "burst", "Marbum puffs out every spine and throws back everything near it."]
    ],
    belus: [
      ["Mud Dollop", "fan", "Beli puffs a spray of fluff.", { sh: "leaf" }],
      ["Quake Splash", "burst", "Beli swishes its tail and bops everything near it away."],
      ["Silt Plop", "fan", "Belel flicks a spray of tiny sparks off its tail.", { sh: "flame" }],
      ["Mud Drop", "strike", "Belel pounces on the target.", { d: "fall" }],
      ["Boulder Stomp", "strike", "Belus flings crystal shards up; they rain down on the target.", { d: "fall", sh: "shard" }],
      ["Quake Hose", "beam", "Belus blurs through a line of enemies with a kick.", { bf: "fist" }],
      ["Quake Puddle", "mine", "Belus leaves a paper charm on the ground that bursts under the next enemy.", { ms: "mark" }],
      ["Mirage", "boomerang", "A shimmering copy of Belus darts out through enemies and back."],
      ["Singe Smash", "strike", "Belor rains blue foxfire on the target.", { d: "fall", el: "fire", sh: "flame" }],
      ["Lava Ray", "beam", "Belor rolls into a wheel of blue fire through a line.", { bf: "jet", el: "fire" }],
      ["Cinder Smear", "mine", "Belor lays fox charms that burst into spirit fire under enemies.", { ms: "mark", el: "fire" }],
      ["Scorch Splash", "burst", "Belor fans its nine tails and blue flame throws everything near it back.", { el: "fire" }]
    ],
    fluma: [
      ["Gold Squirt", "fan", "Flumi sprays sparks of light.", { sh: "star" }],
      ["Glint Sputter", "burst", "Flumi rolls in its shell and bumps everything near it away."],
      ["Dawn Blob", "fan", "Flumin sprays sharp glints of light.", { sh: "star" }],
      ["Sun Return", "boomerang", "Flumin flings a tiny blade that cuts out through enemies and back.", { sh: "crescent" }],
      ["Glint Spurt", "fan", "Fluma's arm blades fling a fan of light edges.", { sh: "crescent" }],
      ["Shine Slam", "strike", "Fluma calls a blade of light up out of the ground under the target.", { d: "rise", sh: "crescent" }],
      ["Gleam Yo-yo", "boomerang", "Fluma throws both arm blades; they cross out through enemies and back.", { sh: "crescent" }],
      ["Star Spray", "burst", "Fluma braces and its will bursts out, throwing everything near it back."],
      ["Glow Flop", "strike", "Flumol calls a rain of blades down on the target.", { d: "fall", sh: "crescent" }],
      ["Star Drop", "strike", "Flumol's blade erupts out of the ground under the target.", { d: "rise", sh: "crescent" }],
      ["Shine Return", "boomerang", "Flumol's twin blades cross and cut out through a crowd and back.", { sh: "crescent" }],
      ["Dawn Gusher", "beam", "Flumol dashes through a line of enemies, blades out.", { bf: "fist" }]
    ],
    emb: [
      ["Rumble Blob", "fan", "Embi spits a spray of mud.", { sh: "blob" }],
      ["Loam Pop", "burst", "Embi bounces like a ball and bumps everything near it away."],
      ["Mud Blob", "fan", "Embin blows a spray of muddy bubbles.", { sh: "bubble" }],
      ["Pebble Smash", "strike", "Embin flops onto the target.", { d: "fall", sh: "blob" }],
      ["Burrow Dollop", "fan", "Emb kicks a spray of dirt and stones.", { sh: "blob" }],
      ["Grit Ray", "beam", "Emb rolls into a ball and charges through a line.", { bf: "fist" }],
      ["Stone Blot", "mine", "Emb digs a pit that collapses under the next enemy.", { ms: "mark" }],
      ["Silt Slam", "strike", "Emb burrows and pops up under the target.", { d: "rise", sh: "blob" }],
      ["Loam Drop", "strike", "Embar thumps the ground; rocks fly up and come down on the target.", { d: "fall", sh: "blob" }],
      ["Pebble Spout", "beam", "Embar rolls its armoured bulk through a line of enemies.", { bf: "fist" }],
      ["Sinkhole", "mine", "Embar opens pits that swallow enemies one by one.", { ms: "mark" }],
      ["Quake Sputter", "burst", "Embar slams down and its spikes send a shockwave out."]
    ],
    puma: [
      ["Glacier Squirt", "fan", "Pumi blows a spray of snowflakes.", { el: "ice", sh: "star" }],
      ["Gleam Splash", "burst", "Pumi drifts down and its fluff pushes everything near it away."],
      ["Bright Fling", "fan", "Pumin blows a spray of bubbles.", { sh: "bubble" }],
      ["Radiant Leap", "chain", "Pumin's whiskers twitch and a spark hops between enemies.", { cf: "zig" }],
      ["Aurora Spit", "fan", "Puma shakes a spray of sparkles off its fur.", { sh: "star" }],
      ["Bright Loop", "boomerang", "Puma flings a ring of light that spins out through enemies and back.", { of: "seal" }],
      ["Aurora Patch", "mine", "Puma leaves glowing pawprints that burst under the next enemy.", { ms: "mark" }],
      ["Glint Pound", "strike", "Puma pounces on the target.", { d: "fall" }],
      ["Starfall", "strike", "Pumor calls a falling star down on the target.", { d: "fall", sh: "star" }],
      ["Dawn Sling", "boomerang", "Pumor throws its holy ring; it slices a path out and back.", { of: "seal" }],
      ["Lumen Blot", "mine", "Pumor leaves pawprints that go off under enemy after enemy.", { ms: "mark" }],
      ["Gold Jet", "beam", "Pumor blurs through a line in a storm of scratches.", { bf: "fist" }]
    ],
    lull: [
      ["Jolt Plop", "fan", "Luli pops out a spray of green bubbles.", { sh: "bubble" }],
      ["Fizz Pulse", "burst", "Luli bounces on its ears and bumps everything near it away."],
      ["Zap Plop", "fan", "Lulin spits a spray of springy green blobs.", { sh: "blob" }],
      ["Volt Boomer", "boomerang", "Lulin flings its long ear out through enemies and back.", { sh: "crescent" }],
      ["Static Lob", "fan", "Lull puffs a spread of hard air pellets.", { sh: "bolt" }],
      ["Volt Hose", "beam", "Lull spins its ears and zooms through a line.", { bf: "fist" }],
      ["Charge Pool", "mine", "Lull leaves a cheeky bubble that bursts under the next enemy. Momentai!", { ms: "bubble" }],
      ["Surge Slam", "strike", "Lull hovers on its ears and drops on the target.", { d: "fall" }],
      ["Fizz Thump", "strike", "Lular lobs a shell that lands on the target and bursts.", { d: "fall", sh: "bolt" }],
      ["Charge Jet", "beam", "Lular barrels through a line of enemies, guns blazing.", { bf: "fist" }],
      ["Fizz Slick", "mine", "Lular drops a scatter of mines that burst under enemies.", { ms: "mark" }],
      ["Arc Pulse", "burst", "Lular spins on the spot and its guns throw everything back."]
    ]
  };
  var SIG_INFO = {}, SIG_LOOK = {};
  /* they all fire at once, so each hits softer than a lone signature: fully levelled, the whole set
   * comes to about 1.5x the partner's main shot at Baron and ~2.5x at Emperor (17z33 balance check) */
  var SIG_POWER = 0.55;
  (function () {
    var k, L, f, set, ids, i, s, R, id, col, glow, lv, j, cdK;
    for (k in SIG_SETS) {
      L = LINES[k]; set = SIG_SETS[k];
      if (!L || set.length !== SIG_ROLE.length) continue;
      f = FAM[L.family];
      col = L.look ? L.look.pal[L.look.shape === "orb" ? 2 : 1] : f.c; glow = L.look ? L.look.glow : f.g;
      ids = [];
      for (i = 0; i < set.length; i++) {
        s = set[i]; R = SIG_ROLE[i];
        id = moveId(s[0]);
        if (W[id]) id = k + id.charAt(0).toUpperCase() + id.slice(1);
        id = kit(id, s[0], s[1], col, glow, s[2], s[3] && s[3].d ? { drop: s[3].d } : null);
        ids.push(id);
        if (!id) continue;
        /* power by role: the growing move gets stronger at each step, the choices a little stronger than a keeper */
        cdK = 1 / (1 + (R.mul - 1) * 0.45);
        for (j = 0; j < W[id].levels.length; j++) {
          lv = W[id].levels[j];
          lv.damage = Math.max(1, Math.round(lv.damage * R.mul * SIG_POWER));
          lv.cooldown = Math.round(lv.cooldown * cdK * 100) / 100;
          if (lv.hops && R.mul >= 1.3) lv.hops += 1;
          if (lv.count && R.mul >= 1.3) lv.count += 1;
          if (lv.max && R.mul >= 1.3) lv.max += 1;
        }
        W[id].sig = true;
        if (s[3]) SIG_LOOK[id] = s[3];
        if (L.own) L.own.push(id);
      }
      for (i = 0; i < ids.length; i++) {
        if (!ids[i]) continue;
        R = SIG_ROLE[i];
        SIG_INFO[ids[i]] = { line: k, tier: R.t, role: i, up: R.up != null ? ids[R.up] : null, rival: R.br != null ? ids[R.br] : null, upTo: null,
          keeper: R.up == null && R.br == null && i !== 0 };
      }
      for (i = 0; i < ids.length; i++) if (ids[i] && SIG_INFO[ids[i]].up && SIG_INFO[SIG_INFO[ids[i]].up]) SIG_INFO[SIG_INFO[ids[i]].up].upTo = ids[i];
      L.sigs = ids.filter(function (x) { return !!x; });
    }
  })();
  /* ---- Signature sets, King and Emperor (17z33) ----
   * Each stage adds three more, in this order: [growing move, choice path A, choice path B, keeper].
   * The growing move grows from the stage before's; path A grows from the Knight choice's first side,
   * path B from its second, so only the side you took keeps growing; the keeper stays as it is.
   * A line with no King or Emperor simply stops (Porb's line ends at Porbar). */
  var SIG_HIGH_ROLE = { 4: [1.8, 1.7, 1.7, 1.35], 5: [2.1, 2.0, 2.0, 1.55] };
  var SIG_HIGH = {
    plub: {
      4: [["Cinder Stomp", "strike", "Pluboom's chest hatch fires a missile high; it comes down on the target.", { d: "fall", sh: "bolt" }],
        ["Lava Spout", "beam", "Pluboom drives its metal claw arm through a long line.", { bf: "fist" }],
        ["Scorch Smear", "mine", "Pluboom's missiles leave burning craters that blow under enemies.", { ms: "mark" }],
        ["Kindle Pop", "burst", "Pluboom beats its metal wings and blasts everything near it back."]],
      5: [["Blaze Plunge", "strike", "Plubomar hurls a ball of fire skyward; it crashes down on the target like a small sun.", { d: "fall", sh: "orb" }],
        ["Ash Ray", "beam", "Plubomar spins into a drill and bores through a line.", { bf: "fist" }],
        ["Blaze Slick", "mine", "Plubomar sets the ground ablaze in traps that erupt one after another.", { ms: "mark" }],
        ["Magma Pop", "burst", "Plubomar slams its shield down; the shockwave throws everything back."]]
    },
    nimb: {
      4: [["Flurry Stomp", "strike", "Nimbaro calls a frozen crescent down on the target.", { d: "fall", sh: "crescent" }],
        ["Slush Stream", "beam", "Nimbaro kicks through a line in one long dash.", { bf: "fist" }],
        ["Shiver Snare", "mine", "Nimbaro freezes the ground into slick traps that grip enemies.", { ms: "puddle" }],
        ["Shiver Skitter", "chain", "Nimbaro leaps from enemy to enemy, punching each.", { cf: "slash" }]],
      5: [["Snow Plunge", "strike", "Nimborus fires ice missiles skyward; they rain on the target.", { d: "fall", sh: "shard" }],
        ["Glacier Ray", "beam", "Nimborus charges through a line, jaws of frozen steel.", { bf: "bite" }],
        ["Chill Snare", "mine", "Nimborus freezes whole stretches of ground into traps.", { ms: "puddle" }],
        ["Frost Splat", "burst", "Every vent on Nimborus bursts frost at once, throwing back everything near."]]
    },
    morb: {
      4: [["Char Drop", "strike", "Morbaro's wings whip a sonic pillar up under the target.", { d: "rise" }],
        ["Scorch Gusher", "beam", "Morbaro dives through a long line at full speed.", { bf: "fist" }],
        ["Blaze Drop", "strike", "Morbaro drops out of the clouds on the target.", { d: "fall" }],
        ["Whisk Burst", "burst", "Morbaro's wingbeat throws everything near it back.", { el: "wind" }]],
      5: [["Flare Pound", "strike", "Morbazar slams down and blue fire erupts under the target.", { d: "rise" }],
        ["Ash Line", "beam", "Morbazar charges through a line like a falling star.", { bf: "fist" }],
        ["Molten Drop", "strike", "Morbazar drops from the sky on the target.", { d: "fall" }],
        ["Scorch Plop", "fan", "Morbazar's back cannon sprays scattered positron bolts.", { sh: "orb" }]]
    },
    pom: {
      4: [["Molten Ray", "beam", "Pomaro's chest vents pour fire through a long line.", { bf: "jet" }],
        ["Lava Crash", "strike", "Pomaro's plasma blades rise out of the ground under the target.", { d: "rise", sh: "crescent" }],
        ["Singe Jump", "chain", "The Hazard pulses through a crowd, enemy to enemy.", { cf: "zig" }],
        ["Scorch Stomp", "strike", "Pomaro fires a missile that drops on the target.", { d: "fall", sh: "bolt" }]],
      5: [["Cinder Lance", "beam", "Pomorus thrusts its lance and a ray of light runs through a line.", { bf: "laser" }],
        ["Ember Flop", "strike", "Pomorus's lance erupts out of the ground under the target.", { d: "rise", sh: "crescent" }],
        ["Ember Bounce", "chain", "Red light leaps from foe to foe across the whole field.", { cf: "slash" }],
        ["Ember Burst", "burst", "Pomorus swings its shield out and throws back everything near it."]]
    },
    gela: {
      4: [["Pollen Skip", "chain", "Zumbazar zips from enemy to enemy faster than the eye can follow.", { cf: "zig" }],
        ["Petal Dab", "mine", "Zumbazar seals the ground in sticky amber traps.", { ms: "web" }],
        ["Root Stream", "beam", "Zumbazar dives lance-first through a line.", { bf: "fist" }],
        ["Bluster Spray", "burst", "Zumbazar's wings roar and throw everything near it back.", { el: "wind" }]]
    },
    blima: {
      4: [["Crackle Plunge", "strike", "Blimoom fires a cluster of rockets that rain on the target.", { d: "fall", sh: "bolt" }],
        ["Crackle Spout", "beam", "Blimoom's spinning blade arm cuts through a line.", { bf: "fist" }],
        ["Volt Trap", "mine", "Blimoom lays a grid of mines that go off one after another.", { ms: "mark" }],
        ["Overclock", "burst", "Blimoom vents its reactor; the blast throws everything back."]],
      5: [["Flicker Slam", "strike", "Blimomar's arm cannons lob atomic shells onto the target.", { d: "fall", sh: "bolt" }],
        ["Arc Ray", "beam", "Blimomar fires a cutting laser through a line.", { bf: "laser" }],
        ["Charge Smear", "mine", "Blimomar scatters nano-mines that burst under enemies.", { ms: "mark" }],
        ["Charge Link", "chain", "Blimomar's jamming wave leaps from enemy to enemy.", { cf: "zig" }]]
    },
    lum: {
      4: [["Void Drop", "strike", "Bolboom lobs a rotten egg that splatters on the target.", { d: "fall", sh: "blob", el: "dark" }],
        ["Surge Stream", "beam", "Bolboom rolls its shell through a line.", { bf: "fist" }],
        ["Murk Puddle", "mine", "Bolboom leaves cracked eggs that burst under enemies.", { ms: "mark", el: "dark" }],
        ["Surge Splash", "burst", "Bolboom's shell cracks and a burst of yolk throws everything back."]],
      5: [["Charge Squash", "strike", "Old Glop bonks the sky with its staff and a rock falls on the target.", { d: "fall", sh: "blob" }],
        ["Static Hose", "beam", "Old Glop pokes its stick through a line with startling force.", { bf: "fist" }],
        ["Zap Smear", "mine", "Old Glop scolds the ground until it caves in under enemies.", { ms: "mark" }],
        ["Jolt Leap", "chain", "Old Glop's glare jumps from enemy to enemy, stopping each in its tracks.", { cf: "zig" }]]
    },
    mubus: {
      4: [["Hollow Thump", "strike", "Mubolm drops from above, legs first, on the target.", { d: "fall", sh: "orb" }],
        ["Eclipse Link", "chain", "Mubolm's legs skitter from enemy to enemy.", { cf: "vine" }],
        ["Hollow Pool", "mine", "Mubolm spins corrupted webs that snap shut under enemies.", { ms: "web" }],
        ["Murk Splash", "burst", "Mubolm curls into its shell, then bursts out and throws everything back."]],
      5: [["Night Flop", "strike", "Muborus rains tainted goo on the target.", { d: "fall", sh: "cube" }],
        ["Eclipse Bounce", "chain", "Muborus copies itself from enemy to enemy.", { cf: "zig" }],
        ["Hollow Blot", "mine", "Muborus crashes patches of ground that go off under enemy after enemy.", { ms: "mark" }],
        ["Shadow Hose", "beam", "Muborus's long arms thrust through a line.", { bf: "fist" }]]
    },
    bolb: {
      4: [["Molten Thump", "strike", "Porboom hurls a firebird that dives onto the target.", { d: "fall", el: "fire", sh: "flame" }],
        ["Gust Jet", "beam", "Porboom charges through a line, fists of flame first.", { bf: "fist" }],
        ["Ash Sling", "boomerang", "Porboom throws a wheel of fire that sears out through enemies and back.", { el: "fire", sh: "flame" }],
        ["Cyclone Burst", "burst", "Porboom spreads its wings and the wind throws everything near it back."]],
      5: [["Ash Squash", "strike", "Lomborus scatters burning feathers that come down on the target.", { d: "fall", el: "fire", sh: "flame" }],
        ["Smolder Spout", "beam", "Lomborus dives through a long line wreathed in flame.", { bf: "jet", el: "fire" }],
        ["Char Loop", "boomerang", "Lomborus throws a plume of undying fire that cuts out and back.", { el: "fire", sh: "flame" }],
        ["Smolder Hop", "chain", "Lomborus's flame leaps from enemy to enemy.", { el: "fire", cf: "vine" }]]
    },
    zumb: {
      4: [["Arc Drop", "strike", "Zumbolm calls a fork of lightning down on the target.", { d: "fall", el: "machine", sh: "bolt" }],
        ["Thorn Lance", "beam", "Zumbolm drives its huge horn through a line.", { bf: "fist" }],
        ["Volt Smear", "mine", "Zumbolm charges the ground into traps that zap enemy after enemy.", { el: "machine", ms: "mark" }],
        ["Root Sputter", "burst", "Zumbolm slams its shell down and throws everything back."]],
      5: [["Zap Smash", "strike", "Bolborus brings down a storm bolt on the target.", { d: "fall", el: "machine", sh: "bolt" }],
        ["Leaf Rush", "beam", "Bolborus charges through a line with its golden horn.", { bf: "fist" }],
        ["Surge Trap", "mine", "Bolborus turns the ground into a field of live traps.", { el: "machine", ms: "mark" }],
        ["Hum Hop", "chain", "Golden sparks swarm from enemy to enemy.", { el: "machine", cf: "zig" }]]
    },
    zima: {
      4: [["Spray Gusher", "beam", "Zimaro blasts a jet of seawater through a long line.", { bf: "jet" }],
        ["Brook Link", "chain", "A swarm of narwhals spears from enemy to enemy.", { cf: "vine" }],
        ["Surf Dab", "mine", "Zimaro floods patches of ground and freezes them round enemies.", { ms: "puddle" }],
        ["Mist Flop", "strike", "Zimaro smashes its hammer down and the ground bursts under the target.", { d: "rise", sh: "drop" }]],
      5: [["Torrent Lance", "beam", "Zimorus blows a freezing torrent through a line.", { bf: "jet" }],
        ["Ripple Hop", "chain", "A frenzied shoal tears from enemy to enemy.", { cf: "vine" }],
        ["Brine Trap", "mine", "Zimorus floods the field with icy pools that drag enemies under.", { ms: "puddle" }],
        ["Torrent Pop", "burst", "Zimorus swings its morning stars round and throws everything back."]]
    },
    mell: {
      4: [["Pearl Plunge", "strike", "Melolm brings a blade of light down on the target.", { d: "fall", sh: "star" }],
        ["Star Yo-yo", "boomerang", "Melolm throws a crescent of light that cuts out and back.", { sh: "crescent" }],
        ["Bright Dab", "mine", "Melolm draws gates of light on the ground that open under enemies.", { ms: "mark" }],
        ["Dawn Pop", "burst", "Melolm's eight wings beat once and throw everything back."]],
      5: [["Gold Crash", "strike", "Melomar calls a bolt from the heavens onto the target.", { d: "fall", sh: "star" }],
        ["Shine Rebound", "boomerang", "Melomar throws a disc of holy light out through enemies and back.", { of: "seal" }],
        ["Bright Blot", "mine", "Melomar draws circles of judgment that burst under enemies.", { ms: "mark" }],
        ["Gold Rush", "beam", "Melomar fires a lance of holy light through a line.", { bf: "laser" }]]
    },
    marb: {
      4: [["Bramble Stomp", "strike", "Marbaro sends a flurry of petals down on the target.", { d: "fall", sh: "leaf" }],
        ["Clover Spout", "beam", "Marbaro's flower fires a ray through a line.", { bf: "laser" }],
        ["Fern Blot", "mine", "Marbaro plants flowers that burst open under enemies.", { ms: "puddle" }],
        ["Clover Pulse", "burst", "Marbaro spins in a ring of petals that throws everything back."]],
      5: [["Fern Drop", "strike", "Embomar showers thorned roses onto the target.", { d: "fall", sh: "leaf" }],
        ["Clover Ray", "beam", "Embomar's thorn whip lashes through a long line.", { bf: "fist" }],
        ["Moss Slick", "mine", "Embomar grows thickets that snare and stab enemies.", { ms: "web" }],
        ["Nettle Hop", "chain", "Embomar's vines wind from enemy to enemy.", { cf: "vine" }]]
    },
    belus: {
      4: [["Stone Flop", "strike", "Pumaro throws talismans that fall on the target and burst.", { d: "fall", sh: "star" }],
        ["Dust Gusher", "beam", "Pumaro paints a stroke of ink fire through a line.", { bf: "jet" }],
        ["Gravel Patch", "mine", "Pumaro lays warding seals that burst under enemies.", { ms: "mark" }],
        ["Mud Sputter", "burst", "Pumaro's ward spins out and throws everything near it back."]],
      5: [["Dust Drop", "strike", "Shilorus's spirit foxes dive onto the target.", { d: "fall", sh: "flame" }],
        ["Burrow Ray", "beam", "Shilorus drives through a line with its staff of rings.", { bf: "fist" }],
        ["Burrow Blot", "mine", "Shilorus consecrates the ground; it bursts under enemies.", { ms: "mark" }],
        ["Rumble Bounce", "chain", "Shilorus's fox spirits leap from enemy to enemy.", { cf: "slash" }]]
    },
    fluma: {
      4: [["Sun Pound", "strike", "Flumolm calls a storm of blades down on the target.", { d: "fall", sh: "crescent" }],
        ["Star Plunge", "strike", "Flumolm's blade erupts out of the ground under the target.", { d: "rise", sh: "crescent" }],
        ["Lumen Rebound", "boomerang", "Flumolm throws itself as a spinning blade, out and back.", { sh: "crescent" }],
        ["Bright Ray", "beam", "Flumolm cuts through a line in one stroke.", { bf: "fist" }]],
      5: [["Glow Stomp", "strike", "Flumorus rains holy swords on the target.", { d: "fall", sh: "crescent" }],
        ["Dawn Smash", "strike", "A great sword of light bursts up under the target.", { d: "rise", sh: "crescent" }],
        ["Pearl Yo-yo", "boomerang", "Flumorus throws a wheel of blades that cuts out and back.", { sh: "crescent" }],
        ["Bright Spatter", "burst", "Flumorus plants its sword and a shockwave throws everything back."]]
    },
    emb: {
      4: [["Clay Plunge", "strike", "Lumoom calls meteors down on the target.", { d: "fall", sh: "blob" }],
        ["Dust Hose", "beam", "Lumoom rolls through a line like a comet.", { bf: "fist" }],
        ["Boulder Patch", "mine", "Lumoom leaves craters that cave in under enemies.", { ms: "mark" }],
        ["Stone Splash", "burst", "Lumoom's rocky body bursts with stardust and throws everything back."]]
    },
    puma: {
      4: [["Aurora Thump", "strike", "Pumoom fires an arrow skyward that comes down as a shaft of light.", { d: "fall", sh: "star" }],
        ["Dawn Boomer", "boomerang", "Pumoom casts a ribbon of light that loops out and back.", { of: "seal" }],
        ["Dawn Dab", "mine", "Pumoom draws charm circles that burst under enemies.", { ms: "mark" }],
        ["Aurora Link", "chain", "Pumoom blows a kiss that charms from enemy to enemy.", { cf: "zig" }]],
      5: [["Dawn Stomp", "strike", "Bolbomar calls stars down on the target.", { d: "fall", sh: "star" }],
        ["Glow Rebound", "boomerang", "Bolbomar's coiling light loops out through enemies and back.", { of: "seal" }],
        ["Gleam Puddle", "mine", "Bolbomar seals the ground with holy marks that burst under enemies.", { ms: "mark" }],
        ["Halo Jet", "beam", "Bolbomar breathes holy fire through a line.", { bf: "jet" }]]
    },
    lull: {
      4: [["Static Plunge", "strike", "Luloom fires a homing missile that drops on the target.", { d: "fall", sh: "bolt" }],
        ["Hum Spout", "beam", "Luloom dashes through a line in a green blur.", { bf: "fist" }],
        ["Hum Patch", "mine", "Luloom marks targets on the ground that blow under enemies.", { ms: "mark" }],
        ["Flicker Splash", "burst", "Luloom spins and the rings round its arms throw everything back."]],
      5: [["Surge Flop", "strike", "Lulorus drops a giant missile on the target.", { d: "fall", sh: "bolt" }],
        ["Static Lance", "beam", "Lulorus tramples through a line.", { bf: "fist" }],
        ["Surge Dab", "mine", "Lulorus carpets the ground with mines.", { ms: "mark" }],
        ["Surge Pound", "strike", "Lulorus punches the ground and it bursts under the target.", { d: "rise" }]]
    }
  };
  (function () {
    var k, L, f, col, glow, st, set, prev, i, s, id, mul, j, lv, cdK, out, rec;
    function addOne(k, L, s, mul, tier, upId, role) {
      var id = moveId(s[0]);
      if (W[id]) id = k + id.charAt(0).toUpperCase() + id.slice(1);
      id = kit(id, s[0], s[1], col, glow, s[2], s[3] && s[3].d ? { drop: s[3].d } : null);
      if (!id) return null;
      cdK = 1 / (1 + (mul - 1) * 0.45);
      for (j = 0; j < W[id].levels.length; j++) {
        lv = W[id].levels[j];
        lv.damage = Math.max(1, Math.round(lv.damage * mul * SIG_POWER));
        lv.cooldown = Math.max(0.8, Math.round(lv.cooldown * cdK * 100) / 100);
        if (lv.hops) lv.hops += mul >= 1.7 ? 2 : 1;
        if (lv.count) lv.count += mul >= 1.7 ? 2 : 1;
        if (lv.max) lv.max += mul >= 1.7 ? 2 : 1;
      }
      W[id].sig = true;
      if (s[3]) SIG_LOOK[id] = s[3];
      if (L.own) L.own.push(id);
      SIG_INFO[id] = { line: k, tier: tier, role: role, up: upId || null, rival: null, upTo: null, keeper: !upId };
      if (upId && SIG_INFO[upId]) SIG_INFO[upId].upTo = id;
      L.sigs.push(id);
      return id;
    }
    for (k in SIG_HIGH) {
      L = LINES[k];
      if (!L || !L.sigs || L.sigs.length !== 12) continue;
      f = FAM[L.family];
      col = L.look ? L.look.pal[L.look.shape === "orb" ? 2 : 1] : f.c; glow = L.look ? L.look.glow : f.g;
      prev = [L.sigs[8], L.sigs[9], L.sigs[10]];             /* Baron: growing move, path A, path B */
      for (st = 4; st <= 5; st++) {
        set = SIG_HIGH[k][st];
        if (!set || set.length !== 4) continue;
        out = [];
        for (i = 0; i < 4; i++) out.push(addOne(k, L, set[i], SIG_HIGH_ROLE[st][i], st, i < 3 ? prev[i] : null, (st === 4 ? "u" : "m") + i));
        prev = [out[0], out[1], out[2]];
      }
    }
  })();
  D.SIG_INFO = SIG_INFO;
  D.SIG_LOOK = SIG_LOOK;

  /* 17z33 big moves wind up: an Emperor's own beams, bursts, strikes and novas gather for a moment (0.3 s)
   * before they go off, so you see them coming, and their hits are the only ordinary hits that make the
   * fight hold still for an instant (hit-fx.js). The few moves that already gathered (Scorch Outburst,
   * Sizzle Ray...) keep their own wind-up and count as big too. Ordinary attacks stay instant. */
  var BIG_KINDS = { beam: 1, burst: 1, strike: 1, nova: 1 };
  Object.keys(SIG_INFO).forEach(function (id) {
    var w = W[id];
    if (w && SIG_INFO[id].tier >= 5 && BIG_KINDS[w.type] && !w.charge) w.charge = 0.3;
  });
  D.isBigMove = function (id) { var w = id && W[id]; return !!(w && w.charge); };

  var TYPE_FAMILY = [
    [/fire|flame|dragon|dinosaur|reptile|ceratopsian/i, "fire"],
    [/ice|snow/i, "ice"],
    [/slime|mollusk|mutant|mutation|lesser|unidentified/i, "slime"],
    [/aquatic|sea|amphibian|crustacean|fish/i, "water"],
    [/undead|ghost|dark|evil|demon|devil|wizard|mysterious/i, "dark"],
    [/angel|holy|god|deity|seraph|pixie|knight|sword/i, "holy"],
    [/machine|cyborg|weapon|warden|android|puppet|ore|mineral|rock|composite/i, "machine"],
    [/insect|vegetation|seed|bulb|larva|plant/i, "nature"],
    [/bird/i, "wind"],
    [/beast|mammal|animal|warrior|ancient/i, "beast"]
  ];
  var ATTR_FAMILY = { Pure: "holy", Feral: "beast", Plague: "dark", Free: "machine", Unknown: "slime", None: "slime" };

  var STAGE_IDX = { "Seedling I": 0, "Seedling II": 1, "Knight": 2, "Baron": 3, "Warden": 3, "Hybrid": 3, "King": 4, "Emperor": 5, "Emperor+": 5,
    "Seedling": 0, "Squire": 1, "Young": 2, "Grown": 3, "Full": 4 };

  function stageIdx(form) {
    var sp = D.SPECIES && D.SPECIES[form];
    if (!sp) return 2;
    if (sp.hatchTo) return -1; /* an egg knows no moves */
    var k = sp.stageKey != null ? sp.stageKey : sp.stage, v = STAGE_IDX[k];
    if (v == null && D.partnerStageIdx) { v = D.partnerStageIdx(form); if (v > 5) v = 5; }
    return v == null ? 2 : v;
  }

  function lineOf(form) {
    var k;
    for (k in LINES) if (LINES[k].match.test(form)) return LINES[k];
    return null;
  }

  function familyOf(form) {
    var ln = lineOf(form), sp = D.SPECIES && D.SPECIES[form], i, t;
    if (sp && sp.family) return sp.family;            /* Dec 2: a Molten slime is magma, whatever its name looks like (js/branches.js) */
    if (ln) return ln.family;
    /* enemy kinds are not always in SPECIES: read the tree / enemy table too */
    var nd = global.EVO_TREE && global.EVO_TREE.species && global.EVO_TREE.species[form], en = D.ENEMIES && D.ENEMIES[form];
    t = (sp && sp.type) || (nd && nd.type) || "";
    for (i = 0; i < TYPE_FAMILY.length; i++) if (TYPE_FAMILY[i][0].test(t)) return TYPE_FAMILY[i][1];
    return ATTR_FAMILY[(sp && sp.attribute) || (en && en.attribute) || (nd && nd.attribute) || "None"] || "beast";
  }

  /* The moves a form may hold, one per slot. */
  function movePool(form) {
    var s = stageIdx(form), ln = lineOf(form), f = FAM[familyOf(form)] || FAM.beast;
    var out = { family: familyOf(form), stage: s, primary: null, melee: null, aura: null, orbit: null };
    if (s < 0) return out;
    if (ln) {
      out.primary = ln.primary[s]; out.melee = ln.melee[s];
      out.aura = s >= 3 ? ln.aura : null; out.orbit = s >= 4 ? ln.orbit : null;
    } else {
      out.primary = s === 0 ? "plainSpurt" : f.ids[s - 1];
      out.melee = s === 0 ? null : (s === 1 ? "headbutt" : (s >= 4 ? f.ids[6] : f.ids[5]));
      out.aura = s >= 3 ? f.ids[7] : null;
      out.orbit = s >= 4 ? f.ids[8] : null;
    }
    ["primary", "melee", "aura", "orbit"].forEach(function (k) { if (out[k] && !W[out[k]]) out[k] = null; });
    return out;
  }

  /* Every move a form's line can ever learn, slot by slot, with the stage
   * (0 Seedling .. 5 Emperor) at which each first becomes available. The skill
   * tree is built from this. */
  function moveChain(form) {
    var ln = lineOf(form), f = FAM[familyOf(form)] || FAM.beast, out = { family: familyOf(form), stage: stageIdx(form), primary: [], melee: [], aura: [], orbit: [], special: [], tech: [] }, i, seen = {};
    function push(slot, id, tier) { if (id && W[id] && !seen[id]) { seen[id] = 1; out[slot].push({ id: id, tier: tier }); } }
    if (ln) {
      for (i = 0; i < 5; i++) push("primary", ln.primary[i], i);   /* the Emperor's own shot is its ultimate now (emperorUltimate, below) */
      for (i = 0; i < 6; i++) push("melee", ln.melee[i], i);
      push("aura", ln.aura, 3); push("orbit", ln.orbit, 4);
    } else {
      push("primary", "plainSpurt", 0);
      for (i = 0; i < 4; i++) push("primary", f.ids[i], i + 1);
      push("melee", "headbutt", 1); push("melee", f.ids[5], 2); push("melee", f.ids[6], 4);
      push("aura", f.ids[7], 3); push("orbit", f.ids[8], 4);
    }
    push("special", ln ? ln.special : f.special, 0);
    if (ln && ln.sigs) for (i = 0; i < ln.sigs.length; i++) push("special", ln.sigs[i], SIG_INFO[ln.sigs[i]].tier);
    for (i = 0; i < TECHS.length; i++) push("tech", TECHS[i], 0);
    return out;
  }
  D.moveChain = moveChain;

  /* ---- Emperor ultimates (Nov 18) ----
   * An Emperor has nothing to warp into, so R does something else for it: its
   * signature move, once, as big as the screen nearly. That move is no longer
   * in its skill tree; an Emperor fights with everything else and saves this.
   * Everything inside the radius is hit (ordinary enemies die; bosses, Emperors,
   * lords lose a share of their health), a band just outside it
   * is only marked, and anything further is untouched, so there are always
   * survivors at the edges. Each has its own shape (pat) and its own twist.
   *   pat     impact  out from the middle        rings   the same, in waves
   *           gale    a wind out from the middle  sweep   a beam swung right round
   *           spokes  six beams                   storm   strikes all over, in no order
   *           orbs    seven pillars               spiral  wound outward from the middle
   *           wall    a cut across the field
   *   status [name, seconds]   patch {kind, n, r, life}   knock (minus pulls in)
   *   heal / leech (share of health back)   shield (seconds unhurt)   boss (share of a boss's health)
   *   dmg (share of an ordinary enemy's health; left out = it dies)   after: its own shot fired outward */
  /*   shape   the ground it covers, so they are not all one circle:
   *           circle | ragged (an uneven sheet, some arms longer) | wedge (a cone ahead) | star (thin rays)
   *           lobes (petals, wings, a pinwheel) | beam (a lane ahead) | band (a wide lane) | discs (separate strikes)
   *   mark    what it leaves on the ground, and for how many seconds: ice, scorch, crater, glow, gash
   *   zone    [status, seconds]: for that long, enemies standing on the marked ground keep getting that status */
  var ULT = {
    scorchOutburst: { pat: "impact", windup: 1.1, spread: 0.35, knock: 260, shape: { k: "circle" }, mark: { k: "crater", time: 180 }, zone: ["burn", 25], patch: { kind: "fire", n: 7, r: 72, life: 12 }, pop: "erupt", say: "A sun comes down. The crater stays for minutes, and the ground round it burns whatever crosses it." },
    slushHunter: { pat: "gale", windup: 0.7, spread: 0.45, dmg: 0.6, status: ["freeze", 6], shape: { k: "wedge", half: 1.0, len: 1.6, rag: 0.16 }, mark: { k: "ice", time: 150 }, zone: ["chill", 150], pop: "spike", say: "A cone of absolute cold. Everything in it freezes solid for six seconds, and the ground stays frozen for minutes." },
    sizzleRay: { pat: "sweep", windup: 0.8, spread: 1.1, boss: 0.4, shape: { k: "circle", r: 1.08 }, mark: { k: "scorch", time: 120, ring: 1 }, say: "One beam, swung right round. It bites deep into bosses and burns a ring into the ground." },
    emberStream: { pat: "cannon", windup: 0.6, spread: 0.45, knock: 320, shield: 6, status: ["daze", 6], shape: { k: "wedge", half: 0.5, len: 1.8 }, mark: { k: "glow", time: 60 }, say: "The shield fires. A wall of light tears forward, and nothing can hurt your slime for six seconds." },
    sparkStream: { pat: "spokes", windup: 0.8, spread: 0.7, status: ["shock", 3], shape: { k: "star", n: 6, inner: 0.26, outer: 1.4 }, mark: { k: "scorch", time: 120 }, say: "Six rays at once, burnt into the ground like a star. Whatever survives is stunned." },
    joltSmash: { pat: "rings", windup: 0.7, spread: 0.7, knock: 420, status: ["stun", 2.5], shape: { k: "ragged", lo: 0.82, hi: 1.08 }, mark: { k: "rubble", time: 150 }, pop: "erupt", say: "The ground bursts in rings and throws everything outward, stunned. It stays broken." },
    shadowGusher: { pat: "cannon", windup: 0.9, spread: 0.4, status: ["curse", 8], dot: ["poison", 8], boss: 0.35, shape: { k: "beam", w: 0.34, len: 2.1 }, mark: { k: "gash", time: 150 }, zone: ["curse", 60], say: "A cannon blast straight ahead. It leaves a cursed scar: anything standing in it takes more damage." },
    draftRush: { pat: "gale", windup: 0.8, spread: 0.7, heal: 0.35, status: ["burn", 5], shape: { k: "lobes", n: 2, base: 0.42, depth: 1.0, off: 1.5708 }, mark: { k: "scorch", time: 120 }, zone: ["burn", 15], say: "Two wings of fire. Your slime rises from them with a third of its health back." },
    cloverEruption: { pat: "storm", windup: 0.5, spread: 1.4, status: ["shock", 2.5], shape: { k: "discs", n: 13, r: 0.27, within: 1.1 }, mark: { k: "scorch", time: 120 }, pop: "zap", say: "Lightning comes down all over the field. Where it lands is anyone's guess." },
    drizzleLance: { pat: "gale", windup: 0.8, spread: 1.2, status: ["freeze", 3.5], shape: { k: "ragged", lo: 0.72, hi: 1.45 }, mark: { k: "ice", time: 180 }, zone: ["chill", 180], pop: "spike", say: "The whole field freezes over, unevenly, and stays frozen for minutes. Enemies on the ice are slowed." },
    starChaser: { pat: "orbs", windup: 0.8, spread: 0.8, heal: 0.25, boss: 0.45, status: ["daze", 6], shape: { k: "discs", n: 7, r: 0.36, within: 0.64, hex: 1 }, mark: { k: "glow", time: 90 }, zone: ["daze", 30], say: "Seven pillars of light. They hit bosses hardest, heal your slime, and leave holy ground." },
    mossGusher: { pat: "gale", windup: 0.7, spread: 0.9, leech: 0.4, status: ["root", 5], shape: { k: "lobes", n: 5, base: 0.5, depth: 0.62, off: 0 }, mark: { k: "bloom", time: 120 }, zone: ["root", 20], say: "A flower of petals opens across the field. Survivors are rooted, and your slime drinks back health." },
    pebbleHunter: { pat: "spiral", windup: 0.6, spread: 1.2, knock: -260, status: ["curse", 6], style: "fire", shape: { k: "lobes", n: 4, base: 0.42, depth: 0.78, off: 0 }, mark: { k: "glow", time: 90 }, say: "Four fox spirits wind outward and drag everything they leave alive back toward you." },
    pearlFling: { pat: "wall", windup: 0.9, spread: 0.5, boss: 0.4, dot: ["bleed", 6], shape: { k: "band", w: 0.62, back: 0.3, len: 2.1 }, mark: { k: "gash", time: 180 }, say: "One cut, straight ahead, as wide as the field. The gash it leaves does not close." },
    glowLob: { pat: "spiral", windup: 0.7, spread: 1.1, knock: -160, status: ["burn", 5], after: 4, style: "tornado", shape: { k: "circle", r: 0.78 }, mark: { k: "scorch", time: 120 }, say: "The storm breaks into four tornadoes that keep going." },
    sparkHound: { pat: "storm", windup: 0.5, spread: 1.6, pop: "drop", boss: 0.35, shape: { k: "discs", n: 18, r: 0.22, within: 1.2 }, mark: { k: "crater", time: 150, small: 1 }, say: "Every missile it has. The field is left pocked with craters." }
  };
  var ULT_FAM = {
    fire: { pat: "impact", status: ["burn", 5], patch: { kind: "fire", n: 6, r: 64, life: 8 }, mark: { k: "scorch", time: 120 } }, ice: { pat: "gale", dmg: 0.7, status: ["freeze", 5], shape: { k: "ragged", lo: 0.72, hi: 1.4 }, mark: { k: "ice", time: 150 }, zone: ["chill", 150], pop: "spike" },
    water: { pat: "rings", knock: 380, status: ["wet", 8], patch: { kind: "wet", n: 8, r: 80, life: 10 } }, dark: { pat: "impact", status: ["curse", 8], mark: { k: "scorch", time: 120 } },
    holy: { pat: "orbs", heal: 0.25, status: ["daze", 6], shape: { k: "discs", n: 7, r: 0.36, within: 0.64, hex: 1 }, mark: { k: "glow", time: 60 } }, machine: { pat: "storm", status: ["shock", 2.5], pop: "zap", shape: { k: "discs", n: 13, r: 0.27, within: 1.1 }, mark: { k: "scorch", time: 120 } },
    nature: { pat: "gale", status: ["root", 5], shape: { k: "lobes", n: 5, base: 0.5, depth: 0.62, off: 0 }, mark: { k: "bloom", time: 120 } }, slime: { pat: "impact", dot: ["poison", 8], patch: { kind: "goo", n: 8, r: 72, life: 10 } },
    wind: { pat: "rings", knock: 420, status: ["stun", 2] }, beast: { pat: "rings", knock: 300, dot: ["bleed", 6], status: ["stun", 1.5], shape: { k: "ragged", lo: 0.82, hi: 1.08 }, mark: { k: "rubble", time: 120 } }
  };
  /* Dec 3 (Isaac: "make sure all the final moves are relative to the element of the slime, whatever branch you
   * pick... different for poison, fire, magma... look different and do something different, something special,
   * leaving lasting marks on the map... and new ones for the jelly, the gold and the metal"): one ultimate per
   * element, picked by what the Emperor actually is (so the branch you took decides it). Each has its own way of
   * going off (pat), its own ground (shape), its own effect, its own particles (pop) and its own lasting mark
   * (attack-fx.js bakeMark). el colours the show (attack-fx.js ULT_LOOK). */
  var ELEM_ULT = {
    fire:      { name: "Sunburst", pat: "impact", windup: 1.0, spread: 0.45, knock: 280, shape: { k: "circle" }, status: ["burn", 6], patch: { kind: "fire", n: 7, r: 72, life: 12 }, mark: { k: "crater", time: 180 }, pop: "erupt",
                 say: "It drops like a sun: a crater, and the ground round it keeps burning." },
    magma:     { name: "Magma Fissure", pat: "wall", windup: 0.9, spread: 0.6, knock: 300, boss: 0.4, shape: { k: "band", w: 0.5, back: 0.25, len: 2.3 }, status: ["burn", 8], zone: ["burn", 200], patch: { kind: "fire", n: 6, r: 58, life: 16, line: 1 }, mark: { k: "magma", time: 220 }, pop: "lava",
                 say: "The ground splits in a line ahead and lava wells up along it. It burns for minutes." },
    water:     { name: "Tidal Wave", pat: "rings", windup: 0.8, spread: 0.7, knock: 480, heal: 0.2, shape: { k: "ragged", lo: 0.86, hi: 1.14 }, status: ["wet", 10], patch: { kind: "wet", n: 8, r: 84, life: 14 }, mark: { k: "puddle", time: 160 }, pop: "splash",
                 say: "A wave rolls out and washes everything back, and the ground stays soaked. It heals you a little." },
    ice:       { name: "Glacier Fan", pat: "gale", windup: 0.7, spread: 0.5, dmg: 0.7, shape: { k: "wedge", half: 1.0, len: 1.6, rag: 0.16 }, status: ["freeze", 6], zone: ["chill", 180], mark: { k: "ice", time: 180 }, pop: "spike",
                 say: "A fan of ice spikes: everything in it freezes, and water in it turns to ice you can walk on." },
    earth:     { name: "Quake Ring", pat: "rings", windup: 0.8, spread: 0.7, knock: 420, boss: 0.35, shape: { k: "ragged", lo: 0.8, hi: 1.1 }, status: ["stun", 2.5], mark: { k: "rubble", time: 180 }, pop: "erupt",
                 say: "The ground heaves up in a ring of broken stone, and everything in it is stunned." },
    poison:    { name: "Toxic Bloom", pat: "spiral", windup: 0.7, spread: 1.0, shape: { k: "lobes", n: 6, base: 0.45, depth: 0.8, off: 0 }, dot: ["poison", 10], zone: ["poison", 200], patch: { kind: "goo", n: 6, r: 70, life: 12 }, mark: { k: "toxic", time: 220 }, pop: "bubble",
                 say: "A six-petalled pool of poison opens round it. Anything that walks in keeps choking." },
    wind:      { name: "Cyclone", pat: "spiral", windup: 0.6, spread: 1.0, knock: -340, shape: { k: "circle", r: 1.05 }, status: ["stun", 2], mark: { k: "swirl", time: 140 }, pop: "gust",
                 say: "A cyclone drags everything to the middle and spins it dizzy. The grass lies flat in a swirl." },
    lightning: { name: "Thunder Grid", pat: "storm", windup: 0.5, spread: 1.5, boss: 0.4, shape: { k: "discs", n: 15, r: 0.24, within: 1.2 }, status: ["shock", 3], mark: { k: "volt", time: 160 }, pop: "zap",
                 say: "Bolts strike all over at once, and burn glassy forks into the ground." },
    light:     { name: "Halo Judgment", pat: "orbs", windup: 0.8, spread: 0.8, heal: 0.35, boss: 0.45, shape: { k: "discs", n: 7, r: 0.36, within: 0.64, hex: 1 }, status: ["daze", 6], mark: { k: "holy", time: 150 }, pop: "beam",
                 say: "Seven pillars of light come down in a ring. It heals you, and leaves rings of light behind." },
    dark:      { name: "Void Rift", pat: "cannon", windup: 0.9, spread: 0.45, leech: 0.5, boss: 0.35, shape: { k: "beam", w: 0.36, len: 2.2 }, status: ["curse", 8], zone: ["curse", 180], mark: { k: "rift", time: 200 }, pop: "shade",
                 say: "A rift tears open straight ahead: cursed ground that drinks life back into you." },
    gummy:     { name: "Sugar Rain", pat: "storm", windup: 0.6, spread: 1.3, heal: 0.2, shape: { k: "discs", n: 12, r: 0.27, within: 1.15 }, status: ["root", 4], zone: ["root", 120], mark: { k: "gummy", time: 170 }, pop: "candy",
                 say: "Gummy blobs rain down and stick fast: everything caught is stuck, and the sweet bits heal you." },
    gold:      { name: "Jackpot", pat: "orbs", windup: 0.8, spread: 0.9, boss: 0.4, loot: 6, shape: { k: "discs", n: 9, r: 0.3, within: 0.9 }, status: ["daze", 5], mark: { k: "gold", time: 170 }, pop: "coin",
                 say: "It hits the jackpot: coins burst everywhere, and everything it knocks out pays extra Goo." },
    metal:     { name: "Steam Hammer", pat: "spokes", windup: 0.8, spread: 0.7, knock: 460, shield: 4, after: 12, shape: { k: "star", n: 8, inner: 0.3, outer: 1.35 }, status: ["stun", 2], mark: { k: "gears", time: 180 }, pop: "gear",
                 say: "Eight steam pistons slam out in a star, then rivets fly every way. It's armoured the whole time." }
  };
  /* what an Emperor really is: the element on its sheet (the branch it took), else its move family's */
  var FAM_EL = { fire: "fire", ice: "ice", water: "water", dark: "dark", holy: "light", machine: "lightning", nature: "earth", slime: "poison", wind: "wind", beast: "earth" };
  function ultElementOf(form) {
    if (D.ENEMIES && D.ENEMIES[form] && D.ENEMIES[form].dwarf) return null;     /* Night Siege's dwarves: no element */
    var I = (typeof global !== "undefined" && global.UP_ATLAS_INDEX) || (typeof UP_ATLAS_INDEX !== "undefined" ? UP_ATLAS_INDEX : null), r = I && I[form], e = r && r.slime && r.slime.element;
    if (e && ELEM_ULT[e]) return e;
    if (/_mg$/.test(form)) return "magma";
    return FAM_EL[familyOf(form)] || null;
  }
  /* an Emperor's ultimate: { id (the move it is), name, pat, ... } or null for anything that is not an Emperor */
  function emperorUltimate(form) {
    if (stageIdx(form) < 5) return null;
    var el = ultElementOf(form), pool = movePool(form), id = pool.primary, c = (el && ELEM_ULT[el]) || ULT[id] || ULT_FAM[familyOf(form)] || ULT_FAM.beast, o = {}, k;
    if (!id || !W[id]) return null;
    for (k in c) o[k] = c[k];
    o.id = id; o.name = c.name || W[id].name; o.el = el || null; o.r = o.r || 430; o.windup = o.windup || 0.8; o.spread = o.spread || 0.6;
    return o;
  }
  D.emperorUltimate = emperorUltimate;
  D.ELEM_ULT = ELEM_ULT;
  D.ultElementOf = ultElementOf;
  D.MOVE_ULT = ULT;

  /* slot + tier for every move, so an owned move can be compared with what
   * the new stage offers */
  var META = {};
  function note(id, slot, tier) { if (id && W[id] && (!META[id] || META[id].tier > tier)) META[id] = { slot: slot, tier: tier }; }
  note("plainSpurt", "primary", 0);
  note("headbutt", "melee", 1);
  for (fam in FAM) {
    for (i = 0; i < 5; i++) note(FAM[fam].ids[i], "primary", i + 1);
    note(FAM[fam].ids[5], "melee", 2); note(FAM[fam].ids[6], "melee", 4);
    note(FAM[fam].ids[7], "aura", 3); note(FAM[fam].ids[8], "orbit", 4);
  }
  var k2;
  for (k2 in LINES) {
    for (i = 0; i < 6; i++) { note(LINES[k2].primary[i], "primary", i); note(LINES[k2].melee[i], "melee", i); }
    note(LINES[k2].aura, "aura", 3); note(LINES[k2].orbit, "orbit", 4);
    note(LINES[k2].special, "special", 0);
    for (i = 0; i < (LINES[k2].sigs || []).length; i++) note(LINES[k2].sigs[i], "special", SIG_INFO[LINES[k2].sigs[i]].tier);
  }
  for (fam in FAM) note(FAM[fam].special, "special", 0);
  for (i = 0; i < TECHS.length; i++) note(TECHS[i], "tech", 0);
  /* older moves that sit outside the families */
  note("plainFling", "primary", 2);

  /* Partner attacks come a touch slower (gritty pace). */
  D.MOVE_PACE = { cooldownMul: 1.12 };

  /* Warp burst styles (data.js BURST): what a form does when it bursts.
   *   striker    darts from enemy to enemy with its claw, heavy criticals
   *   bombarder  plants itself and pours out its biggest shot, every one exploding
   *   guardian   holds by its keeper inside a pulsing ring that throws enemies back
   * By element, with a few body types that override it. */
  var STYLE_BY_FAMILY = { beast: "striker", nature: "striker", wind: "striker", fire: "bombarder", ice: "bombarder", water: "bombarder", slime: "bombarder", dark: "bombarder", holy: "guardian", machine: "guardian" };
  var STYLE_BY_TYPE = [
    [/fallen|devil|demon/i, "bombarder"],
    [/insect|beast man|warrior|holy knight|dragon man|weapon|holy sword|ninja/i, "striker"],
    [/angel|seraph|deity|machine|puppet|ore|mineral/i, "guardian"],
    [/dinosaur|dragon|reptile|sea|aquatic|bird|ghost|undead|demon|devil|wizard/i, "bombarder"]
  ];
  var STYLE_BY_ID = { pumor: "striker", halmor: "striker", belus: "striker" };
  function burstStyleOf(form) {
    if (STYLE_BY_ID[form]) return STYLE_BY_ID[form];
    var sp = D.SPECIES && D.SPECIES[form], nd = global.EVO_TREE && global.EVO_TREE.species && global.EVO_TREE.species[form], t = (sp && sp.type) || (nd && nd.type) || "", i;
    for (i = 0; i < STYLE_BY_TYPE.length; i++) if (STYLE_BY_TYPE[i][0].test(t)) return STYLE_BY_TYPE[i][1];
    return STYLE_BY_FAMILY[familyOf(form)] || "bombarder";
  }
  D.burstStyleOf = burstStyleOf;

  D.MOVE_FAMILIES = FAM;
  D.MOVE_LINES = LINES;
  D.MOVE_META = META;
  D.moveFamilyOf = familyOf;
  D.moveStageIdx = stageIdx;
  D.movePool = movePool;
  if (typeof module !== "undefined" && module.exports) module.exports = { movePool: movePool, familyOf: familyOf };
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));


/* Slime Time: every move's name and one-line description. Applied last, because some moves above are built from
 * templates as the game starts. To rename a move, change it here. */
(function (root) {
  var D = root.DBH; if (!D || !D.WEAPONS) return;
  var T = D.SLIME_MOVE_TEXT = {"emberLob":["Ember Lob","Spits a glob of burning gel at the nearest enemy. It bursts on landing."],"blazeCoat":["Blaze Coat","Coats itself in burning gel that wears down anything close. It leaves them burning."],"magmaPearls":["Magma Pearls","Beads of burning gel circle the slime and hit whatever they touch."],"moltenCuff":["Molten Cuff","Whips out a sweep of burning gel in the direction it faces."],"singeBlob":["Singe Blob","Spits a glob of burning gel at the nearest enemy. It slows what it hits. Slow but heavy."],"kindleHomer":["Kindle Homer","Launches a blob of burning gel that chases its target. It bursts on landing."],"scorchOutburst":["Scorch Outburst","Swells up and bursts in a huge blast of burning gel."],"plainFling":["Plain Fling","Spits a glob of gel at the nearest enemy. It slows what it hits. It holds them in place."],"hailJet":["Hail Jet","Squirts a jet of frozen gel through everything in a line."],"rimeJet":["Rime Jet","Squirts a jet of frozen gel through everything in a line. It leaves them burning. It passes through enemies."],"shiverSwipe":["Shiver Swipe","Whips out a sweep of frozen gel in the direction it faces. It slows what it hits."],"slushHunter":["Slush Hunter","Launches a blob of frozen gel that chases its target. It slows what it hits."],"plainSpurt":["Plain Spurt","Spits a glob of gel at the nearest enemy."],"scorchLob":["Scorch Lob","Spits a glob of burning gel at the nearest enemy."],"shiverSlug":["Shiver Slug","Spits a glob of frozen gel at the nearest enemy. It slows what it hits."],"lavaSquirt":["Lava Squirt","Spits a glob of burning gel at the nearest enemy."],"gushGlob":["Gush Glob","Spits a glob of water at the nearest enemy. It slows what it hits."],"umbraDollop":["Umbra Dollop","Spits a glob of shadow gel at the nearest enemy."],"ampShot":["Amp Shot","Spits a glob of crackling sparks at the nearest enemy."],"gloomGob":["Gloom Gob","Spits a glob of shadow gel at the nearest enemy."],"moltenFling":["Molten Fling","Spits a glob of burning gel at the nearest enemy."],"slushGlob":["Slush Glob","Spits a glob of frozen gel at the nearest enemy."],"umbraShot":["Umbra Shot","Spits a glob of shadow gel at the nearest enemy."],"surgeHunter":["Surge Hunter","Launches a blob of crackling sparks that chases its target."],"magmaBlowout":["Magma Blowout","Swells up and bursts in a huge blast of burning gel. It bursts on landing."],"headbutt":["Wobble Whip","Whips out a sweep of gel in the direction it faces."],"moltenStalker":["Molten Stalker","Launches a blob of burning gel that chases its target."],"kindleWhip":["Kindle Whip","Whips out a sweep of burning gel in the direction it faces. It knocks them back. Slow but heavy."],"rimeSpit":["Rime Spit","Spits a glob of frozen gel at the nearest enemy."],"sleetHunter":["Sleet Hunter","Launches a blob of frozen gel that chases its target."],"chillMeltdown":["Chill Meltdown","Swells up and bursts in a huge blast of frozen gel. It bursts on landing."],"icicleSweep":["Icicle Sweep","Whips out a sweep of frozen gel in the direction it faces. Quick to fire."],"chillCoat":["Chill Coat","Coats itself in frozen gel that wears down anything close."],"glacierMarbles":["Glacier Marbles","Beads of frozen gel circle the slime and hit whatever they touch."],"mistPlop":["Mist Plop","Spits a glob of water at the nearest enemy."],"rippleDart":["Ripple Dart","Spits a glob of water at the nearest enemy. It passes through enemies."],"tideSeeker":["Tide Seeker","Launches a blob of water that chases its target."],"maelstrom":["Torrent Meltdown","Swells up and bursts in a huge blast of water. It bursts on landing."],"surfSwat":["Surf Swat","Whips out a sweep of water in the direction it faces. Quick to fire."],"torrentSwat":["Torrent Swat","Whips out a sweep of water in the direction it faces. It knocks them back. Slow but heavy."],"brookSheen":["Brook Sheen","Coats itself in water that wears down anything close."],"surfBeads":["Surf Beads","Beads of water circle the slime and hit whatever they touch."],"gloomHomer":["Gloom Homer","Launches a blob of shadow gel that chases its target."],"eclipseDeluge":["Eclipse Deluge","Swells up and bursts in a huge blast of shadow gel. It bursts on landing."],"murkWhip":["Murk Whip","Whips out a sweep of shadow gel in the direction it faces. Quick to fire."],"grimSweep":["Grim Sweep","Whips out a sweep of shadow gel in the direction it faces. It knocks them back. Slow but heavy."],"hollowHaze":["Hollow Haze","Coats itself in shadow gel that wears down anything close."],"sootMarbles":["Soot Marbles","Beads of shadow gel circle the slime and hit whatever they touch."],"glimmer":["Glow Plop","Spits a glob of glowing gel at the nearest enemy."],"sunPellet":["Sun Pellet","Spits a glob of glowing gel at the nearest enemy."],"brightSpit":["Bright Spit","Spits a glob of glowing gel at the nearest enemy. It passes through enemies."],"radiantChaser":["Radiant Chaser","Launches a blob of glowing gel that chases its target."],"auroraOverflow":["Aurora Overflow","Swells up and bursts in a huge blast of glowing gel. It bursts on landing."],"brightCuff":["Bright Cuff","Whips out a sweep of glowing gel in the direction it faces. Quick to fire."],"pearlSwipe":["Pearl Swipe","Whips out a sweep of glowing gel in the direction it faces. It knocks them back. Slow but heavy."],"pearlSkin":["Pearl Skin","Coats itself in glowing gel that wears down anything close."],"gleamBeads":["Gleam Beads","Beads of glowing gel circle the slime and hit whatever they touch."],"spark":["Fizz Shot","Spits a glob of crackling sparks at the nearest enemy."],"joltSlug":["Jolt Slug","Spits a glob of crackling sparks at the nearest enemy. It passes through enemies."],"humOverflow":["Hum Overflow","Swells up and bursts in a huge blast of crackling sparks. It bursts on landing."],"chargeSmack":["Charge Smack","Whips out a sweep of crackling sparks in the direction it faces. Quick to fire."],"ampSlap":["Amp Slap","Whips out a sweep of crackling sparks in the direction it faces. It knocks them back. Slow but heavy."],"ampCloak":["Amp Cloak","Coats itself in crackling sparks that wears down anything close."],"fizzMoons":["Fizz Moons","Beads of crackling sparks circle the slime and hit whatever they touch."],"nettleShot":["Nettle Shot","Spits a glob of sticky sap at the nearest enemy."],"sporeSpit":["Spore Spit","Spits a glob of sticky sap at the nearest enemy."],"barkDart":["Bark Dart","Spits a glob of sticky sap at the nearest enemy. It passes through enemies."],"nettleChaser":["Nettle Chaser","Launches a blob of sticky sap that chases its target."],"fernEruption":["Fern Eruption","Swells up and bursts in a huge blast of sticky sap. It bursts on landing."],"petalWhip":["Petal Whip","Whips out a sweep of sticky sap in the direction it faces. Quick to fire."],"sporeSlap":["Spore Slap","Whips out a sweep of sticky sap in the direction it faces. It knocks them back. Slow but heavy."],"vineSheen":["Vine Sheen","Coats itself in sticky sap that wears down anything close."],"fernMarbles":["Fern Marbles","Beads of sticky sap circle the slime and hit whatever they touch."],"venomShot":["Venom Shot","Spits a glob of toxic goo at the nearest enemy."],"venomPellet":["Venom Pellet","Spits a glob of toxic goo at the nearest enemy."],"venomGlob":["Venom Glob","Spits a glob of toxic goo at the nearest enemy. It passes through enemies."],"venomSeeker":["Venom Seeker","Launches a blob of toxic goo that chases its target."],"gooEruption":["Goo Eruption","Swells up and bursts in a huge blast of toxic goo. It bursts on landing."],"slap":["Muck Lash","Whips out a sweep of toxic goo in the direction it faces. Quick to fire."],"venomCuff":["Venom Cuff","Whips out a sweep of toxic goo in the direction it faces. It knocks them back. Slow but heavy."],"scumCloak":["Scum Cloak","Coats itself in toxic goo that wears down anything close."],"slopBeads":["Slop Beads","Beads of toxic goo circle the slime and hit whatever they touch."],"blusterSlug":["Bluster Slug","Spits a glob of whirling air at the nearest enemy."],"draftShot":["Draft Shot","Spits a glob of whirling air at the nearest enemy."],"squallShot":["Squall Shot","Spits a glob of whirling air at the nearest enemy. It passes through enemies."],"puffHound":["Puff Hound","Launches a blob of whirling air that chases its target."],"zephyrMeltdown":["Zephyr Meltdown","Swells up and bursts in a huge blast of whirling air. It bursts on landing."],"draftSweep":["Draft Sweep","Whips out a sweep of whirling air in the direction it faces. Quick to fire."],"draftLash":["Draft Lash","Whips out a sweep of whirling air in the direction it faces. It knocks them back. Slow but heavy."],"whirlCloak":["Whirl Cloak","Coats itself in whirling air that wears down anything close."],"galeMoons":["Gale Moons","Beads of whirling air circle the slime and hit whatever they touch."],"yap":["Gravel Squirt","Spits a glob of mud at the nearest enemy."],"boulderGlob":["Boulder Glob","Spits a glob of mud at the nearest enemy."],"burrowShot":["Burrow Shot","Spits a glob of mud at the nearest enemy. It passes through enemies."],"gritTracker":["Grit Tracker","Launches a blob of mud that chases its target."],"pebbleMeltdown":["Pebble Meltdown","Swells up and bursts in a huge blast of mud. It bursts on landing."],"claySlap":["Clay Slap","Whips out a sweep of mud in the direction it faces. Quick to fire."],"quakeSwipe":["Quake Swipe","Whips out a sweep of mud in the direction it faces. It knocks them back. Slow but heavy."],"quakeHaze":["Quake Haze","Coats itself in mud that wears down anything close."],"dustOrbs":["Dust Orbs","Beads of mud circle the slime and hit whatever they touch."],"lavaSpit":["Lava Spit","Spits a glob of burning gel at the nearest enemy."],"blazeSquirt":["Blaze Squirt","Spits a glob of burning gel at the nearest enemy. It passes through enemies. Quick to fire."],"blazeLine":["Blaze Line","Squirts a jet of burning gel through everything in a line."],"charLine":["Char Line","Squirts a jet of burning gel through everything in a line."],"sizzleRay":["Sizzle Ray","Squirts a jet of burning gel through everything in a line. It passes through enemies. Slow but heavy."],"cinderSlap":["Cinder Slap","Whips out a sweep of burning gel in the direction it faces. Quick to fire."],"smolderSmack":["Smolder Smack","Whips out a sweep of burning gel in the direction it faces. It knocks them back. Slow but heavy."],"moltenMantle":["Molten Mantle","Coats itself in burning gel that wears down anything close."],"charMoons":["Char Moons","Beads of burning gel circle the slime and hit whatever they touch."],"magmaStreak":["Magma Streak","Squirts a jet of burning gel through everything in a line."],"charDollop":["Char Dollop","Spits a glob of burning gel at the nearest enemy. It bursts on landing."],"smolderRay":["Smolder Ray","Squirts a jet of burning gel through everything in a line."],"singeGusher":["Singe Gusher","Squirts a jet of burning gel through everything in a line."],"emberStream":["Ember Stream","Squirts a jet of burning gel through everything in a line."],"ashSlap":["Ash Slap","Whips out a sweep of burning gel in the direction it faces. Quick to fire."],"blazeSwat":["Blaze Swat","Whips out a sweep of burning gel in the direction it faces. It knocks them back. Slow but heavy."],"flareShell":["Flare Shell","Coats itself in burning gel that wears down anything close."],"blazeMoons":["Blaze Moons","Beads of burning gel circle the slime and hit whatever they touch."],"vineDart":["Vine Dart","Spits a glob of sticky sap at the nearest enemy. It bursts on landing."],"mossSlug":["Moss Slug","Spits a glob of sticky sap at the nearest enemy."],"petalSpurt":["Petal Spurt","Spits a glob of sticky sap at the nearest enemy. Quick to fire."],"thornBounce":["Thorn Bounce","A splash of sticky sap that skips from enemy to enemy. Quick to fire."],"nettleSlap":["Nettle Slap","Whips out a sweep of sticky sap in the direction it faces. Quick to fire."],"fernSwat":["Fern Swat","Whips out a sweep of sticky sap in the direction it faces. It knocks them back. Slow but heavy."],"barkRing":["Bark Ring","Coats itself in sticky sap that wears down anything close."],"pollenDroplets":["Pollen Droplets","Beads of sticky sap circle the slime and hit whatever they touch."],"zapHomer":["Zap Homer","Launches a blob of crackling sparks that chases its target."],"voltPellet":["Volt Pellet","Spits a glob of crackling sparks at the nearest enemy. It passes through enemies."],"arcHunter":["Arc Hunter","Launches a blob of crackling sparks that chases its target."],"sparkBlob":["Spark Blob","Spits a glob of crackling sparks at the nearest enemy."],"sparkStream":["Spark Stream","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"joltLash":["Jolt Lash","Whips out a sweep of crackling sparks in the direction it faces. Quick to fire."],"flickerLash":["Flicker Lash","Whips out a sweep of crackling sparks in the direction it faces. It knocks them back. Slow but heavy."],"surgeMantle":["Surge Mantle","Coats itself in crackling sparks that wears down anything close."],"humMoons":["Hum Moons","Beads of crackling sparks circle the slime and hit whatever they touch."],"zapGlob":["Zap Glob","Spits a glob of crackling sparks at the nearest enemy."],"ampFling":["Amp Fling","Spits a glob of crackling sparks at the nearest enemy."],"voltStomp":["Volt Stomp","Drops a slam of crackling sparks right on the target."],"chargeChaser":["Charge Chaser","Launches a blob of crackling sparks that chases its target."],"joltSmash":["Jolt Smash","Drops a slam of crackling sparks right on the target."],"crackleSwish":["Crackle Swish","Whips out a sweep of crackling sparks in the direction it faces. Quick to fire."],"chargeSwish":["Charge Swish","Whips out a sweep of crackling sparks in the direction it faces. It knocks them back. Slow but heavy."],"arcVeil":["Arc Veil","Coats itself in crackling sparks that wears down anything close."],"zapDroplets":["Zap Droplets","Beads of crackling sparks circle the slime and hit whatever they touch."],"voidSpout":["Void Spout","Squirts a jet of shadow gel through everything in a line. Quick to fire."],"eclipseSpit":["Eclipse Spit","Spits a glob of shadow gel at the nearest enemy. Quick to fire."],"voidBlob":["Void Blob","Spits a glob of shadow gel at the nearest enemy. It passes through enemies."],"hollowSpurt":["Hollow Spurt","Spits a glob of shadow gel at the nearest enemy."],"shadowGusher":["Shadow Gusher","Squirts a jet of shadow gel through everything in a line. It passes through enemies."],"duskSmack":["Dusk Smack","Whips out a sweep of shadow gel in the direction it faces. Quick to fire."],"duskSwipe":["Dusk Swipe","Whips out a sweep of shadow gel in the direction it faces. It knocks them back. Slow but heavy."],"murkSheen":["Murk Sheen","Coats itself in shadow gel that wears down anything close."],"shadeMarbles":["Shade Marbles","Beads of shadow gel circle the slime and hit whatever they touch."],"cycloneBlob":["Cyclone Blob","Spits a glob of whirling air at the nearest enemy. Quick to fire."],"galeSquirt":["Gale Squirt","Spits a glob of whirling air at the nearest enemy. It passes through enemies."],"puffSquash":["Puff Squash","Drops a slam of whirling air right on the target."],"galeLob":["Gale Lob","Spits a glob of whirling air at the nearest enemy. It passes through enemies."],"draftRush":["Draft Rush","Squirts a jet of whirling air through everything in a line. It leaves them burning."],"peck":["Zephyr Lash","Whips out a sweep of whirling air in the direction it faces. Quick to fire."],"cycloneSlap":["Cyclone Slap","Whips out a sweep of whirling air in the direction it faces. It knocks them back. Slow but heavy."],"swirlVeil":["Swirl Veil","Coats itself in whirling air that wears down anything close."],"puffOrbs":["Puff Orbs","Beads of whirling air circle the slime and hit whatever they touch."],"breezeFling":["Breeze Fling","Spits a glob of whirling air at the nearest enemy."],"cyclonePellet":["Cyclone Pellet","Spits a glob of whirling air at the nearest enemy. Quick to fire."],"gustPlop":["Gust Plop","Spits a glob of whirling air at the nearest enemy. It passes through enemies."],"gustSlap":["Gust Slap","Whips out a sweep of whirling air in the direction it faces. Quick to fire."],"squallSwat":["Squall Swat","Whips out a sweep of whirling air in the direction it faces. It knocks them back. Slow but heavy."],"whiskSkin":["Whisk Skin","Coats itself in whirling air that wears down anything close."],"cloverShot":["Clover Shot","Spits a glob of sticky sap at the nearest enemy."],"petalLeap":["Petal Leap","A splash of sticky sap that skips from enemy to enemy."],"cloverFling":["Clover Fling","Spits a glob of sticky sap at the nearest enemy. It slows what it hits. It can stun."],"petalPound":["Petal Pound","Drops a slam of sticky sap right on the target."],"cloverEruption":["Clover Eruption","Swells up and bursts in a huge blast of sticky sap."],"fernSwish":["Fern Swish","Whips out a sweep of sticky sap in the direction it faces. Quick to fire."],"vineSlap":["Vine Slap","Whips out a sweep of sticky sap in the direction it faces. It knocks them back. Slow but heavy."],"rootHaze":["Root Haze","Coats itself in sticky sap that wears down anything close."],"leafSpinners":["Leaf Spinners","Beads of sticky sap circle the slime and hit whatever they touch."],"brineGob":["Brine Gob","Spits a glob of water at the nearest enemy."],"torrentStalker":["Torrent Stalker","Launches a blob of water that chases its target."],"drizzleHunter":["Drizzle Hunter","Launches a blob of water that chases its target. It bursts on landing."],"mistMarch":["Mist March","Sends a row of water blobs marching ahead."],"drizzleLance":["Drizzle Lance","Squirts a jet of water through everything in a line. It slows what it hits."],"brineSlap":["Brine Slap","Whips out a sweep of water in the direction it faces. Quick to fire."],"surfSwish":["Surf Swish","Whips out a sweep of water in the direction it faces. It knocks them back. Slow but heavy."],"mistMantle":["Mist Mantle","Coats itself in water that wears down anything close."],"gushPearls":["Gush Pearls","Beads of water circle the slime and hit whatever they touch."],"lumenSpit":["Lumen Spit","Spits a glob of glowing gel at the nearest enemy."],"goldShot":["Gold Shot","Spits a glob of glowing gel at the nearest enemy. It knocks them back."],"goldSpout":["Gold Spout","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"glintFlop":["Glint Flop","Drops a slam of glowing gel right on the target."],"starChaser":["Star Chaser","Launches a blob of glowing gel that chases its target."],"glowWhip":["Glow Whip","Whips out a sweep of glowing gel in the direction it faces. Quick to fire."],"excalibur":["Bright Lash","Whips out a sweep of glowing gel in the direction it faces. It knocks them back. Slow but heavy."],"haloRing":["Halo Ring","Coats itself in glowing gel that wears down anything close."],"brightMotes":["Bright Motes","Beads of glowing gel circle the slime and hit whatever they touch."],"thornPellet":["Thorn Pellet","Spits a glob of sticky sap at the nearest enemy."],"petalJump":["Petal Jump","A splash of sticky sap that skips from enemy to enemy."],"pollenPellet":["Pollen Pellet","Spits a glob of sticky sap at the nearest enemy."],"brambleSlug":["Bramble Slug","Spits a glob of sticky sap at the nearest enemy."],"mossGusher":["Moss Gusher","Squirts a jet of sticky sap through everything in a line."],"brambleSweep":["Bramble Sweep","Whips out a sweep of sticky sap in the direction it faces. Quick to fire."],"marbCloverRay":["Bramble Cuff","Whips out a sweep of sticky sap in the direction it faces. It knocks them back. Slow but heavy."],"mossCoat":["Moss Coat","Coats itself in sticky sap that wears down anything close."],"sporeMotes":["Spore Motes","Beads of sticky sap circle the slime and hit whatever they touch."],"mudSquirt":["Mud Squirt","Spits a glob of mud at the nearest enemy. Quick to fire."],"loamBlob":["Loam Blob","Spits a glob of mud at the nearest enemy."],"clayHunter":["Clay Hunter","Launches a blob of mud that chases its target."],"stoneSlug":["Stone Slug","Spits a glob of mud at the nearest enemy."],"pebbleHunter":["Pebble Hunter","Launches a blob of mud that chases its target. It passes through enemies."],"loamSwipe":["Loam Swipe","Whips out a sweep of mud in the direction it faces. Quick to fire."],"stoneSwat":["Stone Swat","Whips out a sweep of mud in the direction it faces. It knocks them back. Slow but heavy."],"quakeVeil":["Quake Veil","Coats itself in mud that wears down anything close."],"clayDroplets":["Clay Droplets","Beads of mud circle the slime and hit whatever they touch."],"dawnPlop":["Dawn Plop","Spits a glob of glowing gel at the nearest enemy."],"pearlSquirt":["Pearl Squirt","Spits a glob of glowing gel at the nearest enemy."],"glintPellet":["Glint Pellet","Spits a glob of glowing gel at the nearest enemy."],"glintLoop":["Glint Loop","Flings a blob of glowing gel that swings out and comes back. It knocks them back."],"pearlFling":["Pearl Fling","Spits a glob of glowing gel at the nearest enemy."],"haloSmack":["Halo Smack","Whips out a sweep of glowing gel in the direction it faces. Quick to fire."],"gleamWhip":["Gleam Whip","Whips out a sweep of glowing gel in the direction it faces. It knocks them back. Slow but heavy."],"lumenCoat":["Lumen Coat","Coats itself in glowing gel that wears down anything close."],"shineDroplets":["Shine Droplets","Beads of glowing gel circle the slime and hit whatever they touch."],"rumbleSpit":["Rumble Spit","Spits a glob of mud at the nearest enemy."],"rumbleSquirt":["Rumble Squirt","Spits a glob of mud at the nearest enemy. It passes through enemies."],"gravelMarch":["Gravel March","Sends a row of mud blobs marching ahead."],"boulderPound":["Boulder Pound","Drops a slam of mud right on the target."],"loamWhip":["Loam Whip","Whips out a sweep of mud in the direction it faces. Quick to fire."],"stoneCuff":["Stone Cuff","Whips out a sweep of mud in the direction it faces. It knocks them back. Slow but heavy."],"quakeCloak":["Quake Cloak","Coats itself in mud that wears down anything close."],"loamMoons":["Loam Moons","Beads of mud circle the slime and hit whatever they touch."],"dawnSlug":["Dawn Slug","Spits a glob of glowing gel at the nearest enemy."],"glowHose":["Glow Hose","Squirts a jet of glowing gel through everything in a line."],"radiantStream":["Radiant Stream","Squirts a jet of glowing gel through everything in a line."],"lumenShot":["Lumen Shot","Spits a glob of glowing gel at the nearest enemy."],"glowLob":["Glow Lob","Spits a glob of glowing gel at the nearest enemy. It leaves them burning."],"pearlSweep":["Pearl Sweep","Whips out a sweep of glowing gel in the direction it faces. Quick to fire."],"goldSwipe":["Gold Swipe","Whips out a sweep of glowing gel in the direction it faces. It knocks them back. Slow but heavy."],"gleamShell":["Gleam Shell","Coats itself in glowing gel that wears down anything close."],"haloMotes":["Halo Motes","Beads of glowing gel circle the slime and hit whatever they touch."],"flickerGob":["Flicker Gob","Spits a glob of crackling sparks at the nearest enemy."],"fizzDart":["Fizz Dart","Spits a glob of crackling sparks at the nearest enemy. It passes through enemies."],"surgePlop":["Surge Plop","Spits a glob of crackling sparks at the nearest enemy."],"staticSeeker":["Static Seeker","Launches a blob of crackling sparks that chases its target. Quick to fire."],"sparkHound":["Spark Hound","Launches a blob of crackling sparks that chases its target."],"zapLash":["Zap Lash","Whips out a sweep of crackling sparks in the direction it faces. Quick to fire."],"voltSwish":["Volt Swish","Whips out a sweep of crackling sparks in the direction it faces. It knocks them back. Slow but heavy."],"voltCoat":["Volt Coat","Coats itself in crackling sparks that wears down anything close."],"arcMotes":["Arc Motes","Beads of crackling sparks circle the slime and hit whatever they touch."],"hailPellet":["Hail Pellet","Spits a glob of frozen gel at the nearest enemy."],"bouncySpatter":["Bouncy Spatter","Pops, throwing a ring of gel outward. It knocks them back."],"squishPuddle":["Squish Puddle","Leaves a puddle of gel that goes off when stepped in."],"jiggleSkip":["Jiggle Skip","A splash of gel that skips from enemy to enemy."],"plainFlop":["Plain Flop","Drops a slam of gel right on the target."],"blazeRay":["Blaze Ray","Squirts a jet of burning gel through everything in a line. It leaves them burning."],"sleetThump":["Sleet Thump","Drops a slam of frozen gel right on the target."],"lavaSquash":["Lava Squash","Drops a slam of burning gel right on the target. It can stun."],"emberDab":["Ember Dab","Leaves a puddle of burning gel that goes off when stepped in. It leaves them burning."],"vineSmear":["Vine Smear","Leaves a puddle of sticky sap that goes off when stepped in. It holds them in place."],"chargeSwingback":["Charge Swingback","Flings a blob of crackling sparks that swings out and comes back. It passes through enemies. It knocks them back."],"staticSlam":["Static Slam","Drops a slam of crackling sparks right on the target."],"hollowPulse":["Hollow Pulse","Pops, throwing a ring of shadow gel outward. It knocks them back."],"galeBlob":["Gale Blob","Spits a glob of whirling air at the nearest enemy. It leaves them burning."],"gustBoomer":["Gust Boomer","Flings a blob of whirling air that swings out and comes back. It passes through enemies. It knocks them back."],"mossLeap":["Moss Leap","A splash of sticky sap that skips from enemy to enemy."],"tideFlop":["Tide Flop","Drops a slam of water right on the target."],"dawnHose":["Dawn Hose","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"barkCrash":["Bark Crash","Drops a slam of sticky sap right on the target. It holds them in place."],"loamGlob":["Loam Glob","Spits a glob of mud at the nearest enemy."],"sunSplash":["Sun Splash","Pops, throwing a ring of glowing gel outward. It knocks them back."],"gravelSputter":["Gravel Sputter","Pops, throwing a ring of mud outward."],"glowJump":["Glow Jump","A splash of glowing gel that skips from enemy to enemy."],"flickerLine":["Flicker Line","Squirts a jet of crackling sparks through everything in a line. It leaves them burning."],"emberHose":["Ember Hose","Squirts a jet of burning gel through everything in a line. It leaves them burning."],"sleetDrop":["Sleet Drop","Drops a slam of frozen gel right on the target."],"geyser":["Torrent Thump","Drops a slam of water right on the target."],"eclipseSlick":["Eclipse Slick","Leaves a puddle of shadow gel that goes off when stepped in."],"auroraLine":["Aurora Line","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"humLoop":["Hum Loop","Flings a blob of crackling sparks that swings out and comes back. It passes through enemies. It knocks them back."],"sapGlob":["Sap Glob","Spits a glob of sticky sap at the nearest enemy."],"scumDab":["Scum Dab","Leaves a puddle of toxic goo that goes off when stepped in."],"breezeSputter":["Breeze Sputter","Pops, throwing a ring of whirling air outward. It knocks them back."],"pebbleSpray":["Pebble Spray","Pops, throwing a ring of mud outward. It knocks them back."],"sizzleSquirt":["Sizzle Squirt","Spits a glob of burning gel at the nearest enemy."],"ashSpatter":["Ash Spatter","Pops, throwing a ring of burning gel outward."],"ashSquirt":["Ash Squirt","Spits a glob of burning gel at the nearest enemy."],"charCrash":["Char Crash","Drops a slam of burning gel right on the target."],"sizzleDart":["Sizzle Dart","Spits a glob of burning gel at the nearest enemy."],"charRush":["Char Rush","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"blazePool":["Blaze Pool","Leaves a puddle of burning gel that goes off when stepped in. It leaves them burning."],"cinderFlop":["Cinder Flop","Drops a slam of burning gel right on the target."],"emberStomp":["Ember Stomp","Drops a slam of burning gel right on the target."],"cinderStreak":["Cinder Streak","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"scorchTrap":["Scorch Trap","Leaves a puddle of burning gel that goes off when stepped in. It leaves them burning. It holds them in place."],"charSplat":["Char Splat","Pops, throwing a ring of burning gel outward. It knocks them back."],"flurryPlop":["Flurry Plop","Spits a glob of frozen gel at the nearest enemy."],"glacierPulse":["Glacier Pulse","Pops, throwing a ring of frozen gel outward."],"frozenDollop":["Frozen Dollop","Spits a glob of frozen gel at the nearest enemy. It slows what it hits."],"slushSwingback":["Slush Swingback","Flings a blob of frozen gel that swings out and comes back. It passes through enemies."],"frozenRay":["Frozen Ray","Squirts a jet of frozen gel through everything in a line. It slows what it hits. It passes through enemies."],"chillJet":["Chill Jet","Squirts a jet of frozen gel through everything in a line. It passes through enemies."],"snowDab":["Snow Dab","Leaves a puddle of frozen gel that goes off when stepped in. It slows what it hits."],"chillPop":["Chill Pop","Pops, throwing a ring of frozen gel outward. It slows what it hits."],"slushSlam":["Slush Slam","Drops a slam of frozen gel right on the target."],"shiverStream":["Shiver Stream","Squirts a jet of frozen gel through everything in a line. It passes through enemies."],"permafrost":["Frost Pool","Leaves a puddle of frozen gel that goes off when stepped in. It slows what it hits."],"icicleLink":["Icicle Link","A splash of frozen gel that skips from enemy to enemy. It slows what it hits."],"emberFling":["Ember Fling","Spits a glob of burning gel at the nearest enemy."],"ashSpray":["Ash Spray","Pops, throwing a ring of burning gel outward."],"emberPellet":["Ember Pellet","Spits a glob of burning gel at the nearest enemy. Quick to fire."],"emberSmash":["Ember Smash","Drops a slam of burning gel right on the target."],"blazeDart":["Blaze Dart","Spits a glob of burning gel at the nearest enemy."],"magmaHose":["Magma Hose","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"magmaFlop":["Magma Flop","Drops a slam of burning gel right on the target."],"sizzleSpatter":["Sizzle Spatter","Pops, throwing a ring of burning gel outward. It knocks them back."],"xburst":["Magma Slam","Drops a slam of burning gel right on the target."],"kindleHose":["Kindle Hose","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"magmaPound":["Magma Pound","Drops a slam of burning gel right on the target."],"lavaRebound":["Lava Rebound","Flings a blob of burning gel that swings out and comes back. It passes through enemies. It knocks them back."],"flareSlug":["Flare Slug","Spits a glob of burning gel at the nearest enemy."],"blazeSpout":["Blaze Spout","Squirts a jet of burning gel through everything in a line."],"scorchBlob":["Scorch Blob","Spits a glob of burning gel at the nearest enemy."],"flarePop":["Flare Pop","Pops, throwing a ring of burning gel outward."],"smolderFling":["Smolder Fling","Spits a glob of burning gel at the nearest enemy."],"moltenCrash":["Molten Crash","Drops a slam of burning gel right on the target."],"cinderSkip":["Cinder Skip","A splash of burning gel that skips from enemy to enemy."],"moltenSquash":["Molten Squash","Drops a slam of burning gel right on the target."],"sizzleJet":["Sizzle Jet","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"cinderSmash":["Cinder Smash","Drops a slam of burning gel right on the target."],"magmaSkip":["Magma Skip","A splash of burning gel that skips from enemy to enemy. It leaves them burning."],"charPulse":["Char Pulse","Pops, throwing a ring of burning gel outward. Slow but heavy."],"vineSpit":["Vine Spit","Spits a glob of sticky sap at the nearest enemy."],"petalSlick":["Petal Slick","Leaves a puddle of sticky sap that goes off when stepped in. It holds them in place."],"rootPlop":["Root Plop","Spits a glob of sticky sap at the nearest enemy."],"fernSpray":["Fern Spray","Pops, throwing a ring of sticky sap outward. It knocks them back."],"brambleSkip":["Bramble Skip","A splash of sticky sap that skips from enemy to enemy."],"rootSmear":["Root Smear","Leaves a puddle of sticky sap that goes off when stepped in."],"thornHose":["Thorn Hose","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"nettlePulse":["Nettle Pulse","Pops, throwing a ring of sticky sap outward."],"rootLeap":["Root Leap","A splash of sticky sap that skips from enemy to enemy."],"sporePool":["Spore Pool","Leaves a puddle of sticky sap that goes off when stepped in. It holds them in place."],"leafJet":["Leaf Jet","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"swirlSputter":["Swirl Sputter","Pops, throwing a ring of whirling air outward. It knocks them back."],"sparkPellet":["Spark Pellet","Spits a glob of crackling sparks at the nearest enemy."],"crackleSpray":["Crackle Spray","Pops, throwing a ring of crackling sparks outward. It knocks them back."],"sparkPlop":["Spark Plop","Spits a glob of crackling sparks at the nearest enemy."],"flickerDrop":["Flicker Drop","Drops a slam of crackling sparks right on the target."],"sparkSlug":["Spark Slug","Spits a glob of crackling sparks at the nearest enemy."],"arcJet":["Arc Jet","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"ampPool":["Amp Pool","Leaves a puddle of crackling sparks that goes off when stepped in."],"buzzBounce":["Buzz Bounce","A splash of crackling sparks that skips from enemy to enemy."],"staticPound":["Static Pound","Drops a slam of crackling sparks right on the target."],"chargeSpout":["Charge Spout","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"minefield":["Jolt Slick","Leaves a puddle of crackling sparks that goes off when stepped in."],"humSpray":["Hum Spray","Pops, throwing a ring of crackling sparks outward. It knocks them back. It can stun."],"crackleSpit":["Crackle Spit","Spits a glob of crackling sparks at the nearest enemy."],"surgeBurst":["Surge Burst","Pops, throwing a ring of crackling sparks outward."],"voltSpurt":["Volt Spurt","Spits a glob of crackling sparks at the nearest enemy."],"joltStreak":["Jolt Streak","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"flickerCrash":["Flicker Crash","Drops a slam of crackling sparks right on the target."],"arcPlunge":["Arc Plunge","Drops a slam of crackling sparks right on the target."],"fizzBlot":["Fizz Blot","Leaves a puddle of crackling sparks that goes off when stepped in."],"flickerPulse":["Flicker Pulse","Pops, throwing a ring of crackling sparks outward. It knocks them back."],"zapStomp":["Zap Stomp","Drops a slam of crackling sparks right on the target."],"voltJet":["Volt Jet","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"landslide":["Crackle Trap","Leaves a puddle of crackling sparks that goes off when stepped in. It holds them in place."],"magmaLob":["Magma Lob","Spits a glob of burning gel at the nearest enemy."],"shadeDollop":["Shade Dollop","Spits a glob of shadow gel at the nearest enemy."],"umbraSkitter":["Umbra Skitter","A splash of shadow gel that skips from enemy to enemy."],"voidSpurt":["Void Spurt","Spits a glob of shadow gel at the nearest enemy."],"hexStreak":["Hex Streak","Squirts a jet of shadow gel through everything in a line. It passes through enemies."],"hollowPound":["Hollow Pound","Drops a slam of shadow gel right on the target."],"duskHop":["Dusk Hop","A splash of shadow gel that skips from enemy to enemy."],"murkSmear":["Murk Smear","Leaves a puddle of shadow gel that goes off when stepped in."],"voidSpatter":["Void Spatter","Pops, throwing a ring of shadow gel outward."],"hollowPlunge":["Hollow Plunge","Drops a slam of shadow gel right on the target."],"voidSkip":["Void Skip","A splash of shadow gel that skips from enemy to enemy."],"shadowSmear":["Shadow Smear","Leaves a puddle of shadow gel that goes off when stepped in."],"sootLance":["Soot Lance","Squirts a jet of shadow gel through everything in a line. It passes through enemies."],"galeDollop":["Gale Dollop","Spits a glob of whirling air at the nearest enemy."],"squallTrap":["Squall Trap","Leaves a puddle of whirling air that goes off when stepped in."],"gustDart":["Gust Dart","Spits a glob of whirling air at the nearest enemy."],"zephyrCrash":["Zephyr Crash","Drops a slam of whirling air right on the target. It holds them in place."],"puffDollop":["Puff Dollop","Spits a glob of whirling air at the nearest enemy."],"whiskRay":["Whisk Ray","Squirts a jet of whirling air through everything in a line. It passes through enemies."],"charReturn":["Char Return","Flings a blob of burning gel that swings out and comes back. It leaves them burning. It passes through enemies."],"squallSputter":["Squall Sputter","Pops, throwing a ring of whirling air outward."],"charThump":["Char Thump","Drops a slam of burning gel right on the target."],"draftLine":["Draft Line","Squirts a jet of whirling air through everything in a line."],"smolderReturn":["Smolder Return","Flings a blob of burning gel that swings out and comes back. It passes through enemies. It knocks them back."],"scorchPop":["Scorch Pop","Pops, throwing a ring of burning gel outward."],"zephyrPellet":["Zephyr Pellet","Spits a glob of whirling air at the nearest enemy."],"gustPulse":["Gust Pulse","Pops, throwing a ring of whirling air outward."],"breezeGob":["Breeze Gob","Spits a glob of whirling air at the nearest enemy."],"cycloneLance":["Cyclone Lance","Squirts a jet of whirling air through everything in a line. It passes through enemies."],"whirlPellet":["Whirl Pellet","Spits a glob of whirling air at the nearest enemy."],"whiskFlop":["Whisk Flop","Drops a slam of whirling air right on the target."],"zephyrSling":["Zephyr Sling","Flings a blob of whirling air that swings out and comes back."],"squallPop":["Squall Pop","Pops, throwing a ring of whirling air outward."],"gustFlop":["Gust Flop","Drops a slam of whirling air right on the target."],"whiskStomp":["Whisk Stomp","Drops a slam of whirling air right on the target."],"squallReturn":["Squall Return","Flings a blob of whirling air that swings out and comes back. It passes through enemies."],"galeStreak":["Gale Streak","Squirts a jet of whirling air through everything in a line. It passes through enemies."],"fernShot":["Fern Shot","Spits a glob of sticky sap at the nearest enemy. It holds them in place."],"barkSpray":["Bark Spray","Pops, throwing a ring of sticky sap outward."],"barkShot":["Bark Shot","Spits a glob of sticky sap at the nearest enemy."],"cloverLine":["Clover Line","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"zapPellet":["Zap Pellet","Spits a glob of crackling sparks at the nearest enemy."],"leafRay":["Leaf Ray","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"cracklePool":["Crackle Pool","Leaves a puddle of crackling sparks that goes off when stepped in."],"sporeSpatter":["Spore Spatter","Pops, throwing a ring of sticky sap outward. It knocks them back."],"voltPlunge":["Volt Plunge","Drops a slam of crackling sparks right on the target."],"mossLance":["Moss Lance","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"joltBlot":["Jolt Blot","Leaves a puddle of crackling sparks that goes off when stepped in. It holds them in place."],"staticLeap":["Static Leap","A splash of crackling sparks that skips from enemy to enemy."],"drizzleShot":["Drizzle Shot","Spits a glob of water at the nearest enemy."],"splashdown":["Tide Pulse","Pops, throwing a ring of water outward. It knocks them back. It bursts on landing."],"sprayGlob":["Spray Glob","Spits a glob of water at the nearest enemy."],"sprayThump":["Spray Thump","Drops a slam of water right on the target."],"surfSpout":["Surf Spout","Squirts a jet of water through everything in a line. It passes through enemies."],"drizzleJump":["Drizzle Jump","A splash of water that skips from enemy to enemy."],"drizzleTrap":["Drizzle Trap","Leaves a puddle of water that goes off when stepped in."],"torrentStreak":["Torrent Streak","Squirts a jet of water through everything in a line. It passes through enemies."],"brookJet":["Brook Jet","Squirts a jet of water through everything in a line."],"gushHop":["Gush Hop","A splash of water that skips from enemy to enemy."],"gushSlick":["Gush Slick","Leaves a puddle of water that goes off when stepped in."],"sprayCrash":["Spray Crash","Drops a slam of water right on the target."],"gleamSpurt":["Gleam Spurt","Spits a glob of glowing gel at the nearest enemy."],"lumenSpray":["Lumen Spray","Pops, throwing a ring of glowing gel outward. It knocks them back."],"goldDart":["Gold Dart","Spits a glob of glowing gel at the nearest enemy."],"goldLine":["Gold Line","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"whirlGlob":["Whirl Glob","Spits a glob of whirling air at the nearest enemy."],"glowSwingback":["Glow Swingback","Flings a blob of glowing gel that swings out and comes back. It passes through enemies."],"brightTrap":["Bright Trap","Leaves a puddle of glowing gel that goes off when stepped in."],"haloDrop":["Halo Drop","Drops a slam of glowing gel right on the target."],"brightSquash":["Bright Squash","Drops a slam of glowing gel right on the target."],"pearlReturn":["Pearl Return","Flings a blob of glowing gel that swings out and comes back. It passes through enemies."],"glowDab":["Glow Dab","Leaves a puddle of glowing gel that goes off when stepped in."],"goldPulse":["Gold Pulse","Pops, throwing a ring of glowing gel outward. It knocks them back."],"leafFling":["Leaf Fling","Spits a glob of sticky sap at the nearest enemy."],"barkPool":["Bark Pool","Leaves a puddle of sticky sap that goes off when stepped in."],"nettleGob":["Nettle Gob","Spits a glob of sticky sap at the nearest enemy."],"barkDrop":["Bark Drop","Drops a slam of sticky sap right on the target. It holds them in place."],"thornLob":["Thorn Lob","Spits a glob of sticky sap at the nearest enemy."],"brambleJump":["Bramble Jump","A splash of sticky sap that skips from enemy to enemy."],"brambleDab":["Bramble Dab","Leaves a puddle of sticky sap that goes off when stepped in."],"sporePulse":["Spore Pulse","Pops, throwing a ring of sticky sap outward. It knocks them back."],"petalFlop":["Petal Flop","Drops a slam of sticky sap right on the target."],"barkRay":["Bark Ray","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"pollenTrap":["Pollen Trap","Leaves a puddle of sticky sap that goes off when stepped in."],"vinePulse":["Vine Pulse","Pops, throwing a ring of sticky sap outward."],"mudDollop":["Mud Dollop","Spits a glob of mud at the nearest enemy."],"quakeSplash":["Quake Splash","Pops, throwing a ring of mud outward."],"siltPlop":["Silt Plop","Spits a glob of mud at the nearest enemy."],"mudDrop":["Mud Drop","Drops a slam of mud right on the target."],"boulderStomp":["Boulder Stomp","Drops a slam of mud right on the target."],"quakeHose":["Quake Hose","Squirts a jet of mud through everything in a line. It passes through enemies."],"quakePuddle":["Quake Puddle","Leaves a puddle of mud that goes off when stepped in."],"mirage":["Burrow Rebound","Flings a blob of mud that swings out and comes back. It passes through enemies."],"singeSmash":["Singe Smash","Drops a slam of burning gel right on the target."],"lavaRay":["Lava Ray","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"cinderSmear":["Cinder Smear","Leaves a puddle of burning gel that goes off when stepped in."],"scorchSplash":["Scorch Splash","Pops, throwing a ring of burning gel outward. It knocks them back."],"goldSquirt":["Gold Squirt","Spits a glob of glowing gel at the nearest enemy."],"glintSputter":["Glint Sputter","Pops, throwing a ring of glowing gel outward."],"dawnBlob":["Dawn Blob","Spits a glob of glowing gel at the nearest enemy."],"sunReturn":["Sun Return","Flings a blob of glowing gel that swings out and comes back. It passes through enemies."],"glintSpurt":["Glint Spurt","Spits a glob of glowing gel at the nearest enemy."],"shineSlam":["Shine Slam","Drops a slam of glowing gel right on the target."],"gleamYoyo":["Gleam Yo-yo","Flings a blob of glowing gel that swings out and comes back. It passes through enemies. It knocks them back."],"starSpray":["Star Spray","Pops, throwing a ring of glowing gel outward."],"glowFlop":["Glow Flop","Drops a slam of glowing gel right on the target."],"starDrop":["Star Drop","Drops a slam of glowing gel right on the target."],"shineReturn":["Shine Return","Flings a blob of glowing gel that swings out and comes back."],"dawnGusher":["Dawn Gusher","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"rumbleBlob":["Rumble Blob","Spits a glob of mud at the nearest enemy."],"loamPop":["Loam Pop","Pops, throwing a ring of mud outward."],"mudBlob":["Mud Blob","Spits a glob of mud at the nearest enemy."],"pebbleSmash":["Pebble Smash","Drops a slam of mud right on the target."],"burrowDollop":["Burrow Dollop","Spits a glob of mud at the nearest enemy."],"gritRay":["Grit Ray","Squirts a jet of mud through everything in a line. It passes through enemies."],"stoneBlot":["Stone Blot","Leaves a puddle of mud that goes off when stepped in."],"siltSlam":["Silt Slam","Drops a slam of mud right on the target."],"loamDrop":["Loam Drop","Drops a slam of mud right on the target."],"pebbleSpout":["Pebble Spout","Squirts a jet of mud through everything in a line. It passes through enemies."],"sinkhole":["Dust Blot","Leaves a puddle of mud that goes off when stepped in."],"quakeSputter":["Quake Sputter","Pops, throwing a ring of mud outward. It can stun."],"glacierSquirt":["Glacier Squirt","Spits a glob of frozen gel at the nearest enemy."],"gleamSplash":["Gleam Splash","Pops, throwing a ring of glowing gel outward. It knocks them back."],"brightFling":["Bright Fling","Spits a glob of glowing gel at the nearest enemy."],"radiantLeap":["Radiant Leap","A splash of glowing gel that skips from enemy to enemy."],"auroraSpit":["Aurora Spit","Spits a glob of glowing gel at the nearest enemy."],"brightLoop":["Bright Loop","Flings a blob of glowing gel that swings out and comes back. It passes through enemies."],"auroraPatch":["Aurora Patch","Leaves a puddle of glowing gel that goes off when stepped in."],"glintPound":["Glint Pound","Drops a slam of glowing gel right on the target."],"starfall":["Glow Slam","Drops a slam of glowing gel right on the target."],"dawnSling":["Dawn Sling","Flings a blob of glowing gel that swings out and comes back. It knocks them back."],"lumenBlot":["Lumen Blot","Leaves a puddle of glowing gel that goes off when stepped in."],"goldJet":["Gold Jet","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"joltPlop":["Jolt Plop","Spits a glob of crackling sparks at the nearest enemy."],"fizzPulse":["Fizz Pulse","Pops, throwing a ring of crackling sparks outward."],"zapPlop":["Zap Plop","Spits a glob of crackling sparks at the nearest enemy."],"voltBoomer":["Volt Boomer","Flings a blob of crackling sparks that swings out and comes back. It passes through enemies."],"staticLob":["Static Lob","Spits a glob of crackling sparks at the nearest enemy."],"voltHose":["Volt Hose","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"chargePool":["Charge Pool","Leaves a puddle of crackling sparks that goes off when stepped in."],"surgeSlam":["Surge Slam","Drops a slam of crackling sparks right on the target."],"fizzThump":["Fizz Thump","Drops a slam of crackling sparks right on the target."],"chargeJet":["Charge Jet","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"fizzSlick":["Fizz Slick","Leaves a puddle of crackling sparks that goes off when stepped in."],"arcPulse":["Arc Pulse","Pops, throwing a ring of crackling sparks outward. It knocks them back."],"cinderStomp":["Cinder Stomp","Drops a slam of burning gel right on the target."],"lavaSpout":["Lava Spout","Squirts a jet of burning gel through everything in a line."],"scorchSmear":["Scorch Smear","Leaves a puddle of burning gel that goes off when stepped in. It leaves them burning."],"kindlePop":["Kindle Pop","Pops, throwing a ring of burning gel outward."],"blazePlunge":["Blaze Plunge","Drops a slam of burning gel right on the target."],"ashRay":["Ash Ray","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"blazeSlick":["Blaze Slick","Leaves a puddle of burning gel that goes off when stepped in. It holds them in place."],"magmaPop":["Magma Pop","Pops, throwing a ring of burning gel outward. It knocks them back. It can stun."],"flurryStomp":["Flurry Stomp","Drops a slam of frozen gel right on the target."],"slushStream":["Slush Stream","Squirts a jet of frozen gel through everything in a line. It passes through enemies."],"shiverSnare":["Shiver Snare","Leaves a puddle of frozen gel that goes off when stepped in. It slows what it hits. It holds them in place."],"shiverSkitter":["Shiver Skitter","A splash of frozen gel that skips from enemy to enemy."],"snowPlunge":["Snow Plunge","Drops a slam of frozen gel right on the target."],"glacierRay":["Glacier Ray","Squirts a jet of frozen gel through everything in a line. It passes through enemies."],"chillSnare":["Chill Snare","Leaves a puddle of frozen gel that goes off when stepped in. It slows what it hits. It holds them in place."],"frostSplat":["Frost Splat","Pops, throwing a ring of frozen gel outward. It slows what it hits."],"charDrop":["Char Drop","Drops a slam of burning gel right on the target."],"scorchGusher":["Scorch Gusher","Squirts a jet of burning gel through everything in a line."],"blazeDrop":["Blaze Drop","Drops a slam of burning gel right on the target."],"whiskBurst":["Whisk Burst","Pops, throwing a ring of whirling air outward. It knocks them back."],"flarePound":["Flare Pound","Drops a slam of burning gel right on the target."],"ashLine":["Ash Line","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"moltenDrop":["Molten Drop","Drops a slam of burning gel right on the target."],"scorchPlop":["Scorch Plop","Spits a glob of burning gel at the nearest enemy."],"moltenRay":["Molten Ray","Squirts a jet of burning gel through everything in a line."],"lavaCrash":["Lava Crash","Drops a slam of burning gel right on the target."],"singeJump":["Singe Jump","A splash of burning gel that skips from enemy to enemy."],"scorchStomp":["Scorch Stomp","Drops a slam of burning gel right on the target."],"cinderLance":["Cinder Lance","Squirts a jet of burning gel through everything in a line. It passes through enemies."],"emberFlop":["Ember Flop","Drops a slam of burning gel right on the target."],"emberBounce":["Ember Bounce","A splash of burning gel that skips from enemy to enemy."],"emberBurst":["Ember Burst","Pops, throwing a ring of burning gel outward."],"pollenSkip":["Pollen Skip","A splash of sticky sap that skips from enemy to enemy. Quick to fire."],"petalDab":["Petal Dab","Leaves a puddle of sticky sap that goes off when stepped in. It holds them in place."],"rootStream":["Root Stream","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"blusterSpray":["Bluster Spray","Pops, throwing a ring of whirling air outward. It knocks them back."],"cracklePlunge":["Crackle Plunge","Drops a slam of crackling sparks right on the target."],"crackleSpout":["Crackle Spout","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"voltTrap":["Volt Trap","Leaves a puddle of crackling sparks that goes off when stepped in."],"overclock":["Buzz Burst","Pops, throwing a ring of crackling sparks outward. It knocks them back."],"flickerSlam":["Flicker Slam","Drops a slam of crackling sparks right on the target."],"arcRay":["Arc Ray","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"chargeSmear":["Charge Smear","Leaves a puddle of crackling sparks that goes off when stepped in."],"chargeLink":["Charge Link","A splash of crackling sparks that skips from enemy to enemy."],"voidDrop":["Void Drop","Drops a slam of shadow gel right on the target."],"surgeStream":["Surge Stream","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"murkPuddle":["Murk Puddle","Leaves a puddle of shadow gel that goes off when stepped in."],"surgeSplash":["Surge Splash","Pops, throwing a ring of crackling sparks outward. It knocks them back."],"chargeSquash":["Charge Squash","Drops a slam of crackling sparks right on the target."],"staticHose":["Static Hose","Squirts a jet of crackling sparks through everything in a line. It passes through enemies. It holds them in place."],"zapSmear":["Zap Smear","Leaves a puddle of crackling sparks that goes off when stepped in."],"joltLeap":["Jolt Leap","A splash of crackling sparks that skips from enemy to enemy."],"hollowThump":["Hollow Thump","Drops a slam of shadow gel right on the target."],"eclipseLink":["Eclipse Link","A splash of shadow gel that skips from enemy to enemy."],"hollowPool":["Hollow Pool","Leaves a puddle of shadow gel that goes off when stepped in. It holds them in place."],"murkSplash":["Murk Splash","Pops, throwing a ring of shadow gel outward. It knocks them back."],"nightFlop":["Night Flop","Drops a slam of shadow gel right on the target."],"eclipseBounce":["Eclipse Bounce","A splash of shadow gel that skips from enemy to enemy."],"hollowBlot":["Hollow Blot","Leaves a puddle of shadow gel that goes off when stepped in."],"shadowHose":["Shadow Hose","Squirts a jet of shadow gel through everything in a line. It passes through enemies."],"moltenThump":["Molten Thump","Drops a slam of burning gel right on the target."],"gustJet":["Gust Jet","Squirts a jet of whirling air through everything in a line. It passes through enemies."],"ashSling":["Ash Sling","Flings a blob of burning gel that swings out and comes back. It passes through enemies. It knocks them back."],"cycloneBurst":["Cyclone Burst","Pops, throwing a ring of whirling air outward. It knocks them back."],"ashSquash":["Ash Squash","Drops a slam of burning gel right on the target. It leaves them burning."],"smolderSpout":["Smolder Spout","Squirts a jet of burning gel through everything in a line."],"charLoop":["Char Loop","Flings a blob of burning gel that swings out and comes back. It knocks them back."],"smolderHop":["Smolder Hop","A splash of burning gel that skips from enemy to enemy."],"arcDrop":["Arc Drop","Drops a slam of crackling sparks right on the target."],"thornLance":["Thorn Lance","Squirts a jet of sticky sap through everything in a line. It passes through enemies. Slow but heavy."],"voltSmear":["Volt Smear","Leaves a puddle of crackling sparks that goes off when stepped in. It holds them in place."],"rootSputter":["Root Sputter","Pops, throwing a ring of sticky sap outward. It knocks them back."],"zapSmash":["Zap Smash","Drops a slam of crackling sparks right on the target."],"leafRush":["Leaf Rush","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"surgeTrap":["Surge Trap","Leaves a puddle of crackling sparks that goes off when stepped in. It holds them in place."],"humHop":["Hum Hop","A splash of crackling sparks that skips from enemy to enemy."],"sprayGusher":["Spray Gusher","Squirts a jet of water through everything in a line."],"brookLink":["Brook Link","A splash of water that skips from enemy to enemy."],"surfDab":["Surf Dab","Leaves a puddle of water that goes off when stepped in. It slows what it hits."],"mistFlop":["Mist Flop","Drops a slam of water right on the target."],"torrentLance":["Torrent Lance","Squirts a jet of water through everything in a line. It slows what it hits. It passes through enemies."],"rippleHop":["Ripple Hop","A splash of water that skips from enemy to enemy."],"brineTrap":["Brine Trap","Leaves a puddle of water that goes off when stepped in."],"torrentPop":["Torrent Pop","Pops, throwing a ring of water outward. It knocks them back."],"pearlPlunge":["Pearl Plunge","Drops a slam of glowing gel right on the target."],"starYoyo":["Star Yo-yo","Flings a blob of glowing gel that swings out and comes back. It knocks them back."],"brightDab":["Bright Dab","Leaves a puddle of glowing gel that goes off when stepped in."],"dawnPop":["Dawn Pop","Pops, throwing a ring of glowing gel outward. It knocks them back."],"goldCrash":["Gold Crash","Drops a slam of glowing gel right on the target."],"shineRebound":["Shine Rebound","Flings a blob of glowing gel that swings out and comes back. It passes through enemies. It knocks them back."],"brightBlot":["Bright Blot","Leaves a puddle of glowing gel that goes off when stepped in."],"goldRush":["Gold Rush","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"brambleStomp":["Bramble Stomp","Drops a slam of sticky sap right on the target."],"cloverSpout":["Clover Spout","Squirts a jet of sticky sap through everything in a line. It passes through enemies."],"fernBlot":["Fern Blot","Leaves a puddle of sticky sap that goes off when stepped in. It bursts on landing."],"cloverPulse":["Clover Pulse","Pops, throwing a ring of sticky sap outward. It knocks them back."],"fernDrop":["Fern Drop","Drops a slam of sticky sap right on the target."],"cloverRay":["Clover Ray","Squirts a jet of sticky sap through everything in a line."],"mossSlick":["Moss Slick","Leaves a puddle of sticky sap that goes off when stepped in. It holds them in place."],"nettleHop":["Nettle Hop","A splash of sticky sap that skips from enemy to enemy."],"stoneFlop":["Stone Flop","Drops a slam of mud right on the target."],"dustGusher":["Dust Gusher","Squirts a jet of mud through everything in a line. It passes through enemies."],"gravelPatch":["Gravel Patch","Leaves a puddle of mud that goes off when stepped in."],"mudSputter":["Mud Sputter","Pops, throwing a ring of mud outward. It knocks them back."],"dustDrop":["Dust Drop","Drops a slam of mud right on the target."],"burrowRay":["Burrow Ray","Squirts a jet of mud through everything in a line. It passes through enemies."],"burrowBlot":["Burrow Blot","Leaves a puddle of mud that goes off when stepped in."],"rumbleBounce":["Rumble Bounce","A splash of mud that skips from enemy to enemy."],"sunPound":["Sun Pound","Drops a slam of glowing gel right on the target."],"starPlunge":["Star Plunge","Drops a slam of glowing gel right on the target."],"lumenRebound":["Lumen Rebound","Flings a blob of glowing gel that swings out and comes back. It knocks them back."],"brightRay":["Bright Ray","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"glowStomp":["Glow Stomp","Drops a slam of glowing gel right on the target."],"dawnSmash":["Dawn Smash","Drops a slam of glowing gel right on the target."],"pearlYoyo":["Pearl Yo-yo","Flings a blob of glowing gel that swings out and comes back. It knocks them back."],"brightSpatter":["Bright Spatter","Pops, throwing a ring of glowing gel outward. It knocks them back. It can stun."],"clayPlunge":["Clay Plunge","Drops a slam of mud right on the target."],"dustHose":["Dust Hose","Squirts a jet of mud through everything in a line. It passes through enemies."],"boulderPatch":["Boulder Patch","Leaves a puddle of mud that goes off when stepped in."],"stoneSplash":["Stone Splash","Pops, throwing a ring of mud outward. It knocks them back."],"auroraThump":["Aurora Thump","Drops a slam of glowing gel right on the target."],"dawnBoomer":["Dawn Boomer","Flings a blob of glowing gel that swings out and comes back."],"dawnDab":["Dawn Dab","Leaves a puddle of glowing gel that goes off when stepped in."],"auroraLink":["Aurora Link","A splash of glowing gel that skips from enemy to enemy."],"dawnStomp":["Dawn Stomp","Drops a slam of glowing gel right on the target."],"glowRebound":["Glow Rebound","Flings a blob of glowing gel that swings out and comes back. It passes through enemies."],"gleamPuddle":["Gleam Puddle","Leaves a puddle of glowing gel that goes off when stepped in."],"haloJet":["Halo Jet","Squirts a jet of glowing gel through everything in a line. It passes through enemies."],"staticPlunge":["Static Plunge","Drops a slam of crackling sparks right on the target."],"humSpout":["Hum Spout","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"humPatch":["Hum Patch","Leaves a puddle of crackling sparks that goes off when stepped in."],"flickerSplash":["Flicker Splash","Pops, throwing a ring of crackling sparks outward. It knocks them back."],"surgeFlop":["Surge Flop","Drops a slam of crackling sparks right on the target."],"staticLance":["Static Lance","Squirts a jet of crackling sparks through everything in a line. It passes through enemies."],"surgeDab":["Surge Dab","Leaves a puddle of crackling sparks that goes off when stepped in."],"surgePound":["Surge Pound","Drops a slam of crackling sparks right on the target."]};
  /* lookName / lookText keep the words each move's effect art was designed from, so the visuals stay as they were */
  D.applyMoveText = function () { var k, w; for (k in T) { w = D.WEAPONS[k]; if (w) { if (w.lookName == null) { w.lookName = w.name; w.lookText = w.summary; } w.name = T[k][0]; w.summary = T[k][1]; } } };
  D.applyMoveText();
})(typeof window !== "undefined" ? window : globalThis);

/* ===== Element fans (Dec 1, Isaac) =====
 * Moves go by element now, not by creature. Every slime starts with Plain Spurt and one move of its own
 * element (FAN_STARTER), and learns from the fan of its element (its colour): 18 moves, 2 then 4 then 12.
 *   fork 1   pick 1 of 2
 *   fork 2   your pick opens its own 2: pick 1
 *   fork 3   that pick opens its own 3: pick 1 (2 with the Lab's Move Slot)
 * The side you leave closes, with everything under it. A fork opens every FAN_RULES.every Job levels (10, 20, 30).
 * Every move is one that element already had; poison had only nine, so ten were written for it below.
 * The old per-creature pools are still used for one thing: the moves a warp surge borrows (burstPool / burstChain). */
(function (root) {
  var D = root.DBH; if (!D || !D.WEAPONS || !D.MOVE_META) return;
  var W = D.WEAPONS, META = D.MOVE_META;
  var ART = { fire: "fire", ice: "ice", water: "water", nature: "earth", beast: "earth", wind: "wind", machine: "lightning", slime: "poison", dark: "dark", holy: "light", magma: "magma", metal: "metal", gummy: "gummy", gold: "gold" };
  var FAN_SAME = { magma: "fire" };      /* Dec 2: Magma learns fire's moves (js/branches.js); its own stats make them land differently */
  /* written for poison: [id, name, kind, what it does]; each takes its numbers from an existing move of the same kind */
  var NEW = [["bogBurst", "Bog Burst", "burst", "A ring of toxic sludge bursts out and throws everything near it back."], ["sludgeSlam", "Sludge Slam", "strike", "A heavy glob of sludge drops on the target from above."], ["venomLance", "Venom Lance", "beam", "A thin jet of venom that runs straight through a line of enemies."], ["mireTrap", "Mire Trap", "mine", "Leaves a patch of sticky mire that goes off under the first enemy to step in it."], ["oozeSkip", "Ooze Skip", "chain", "A splash of ooze that skips from enemy to enemy, weaker with every hop."], ["muckPop", "Muck Pop", "burst", "A bubble of muck swells and pops, spattering everything close by."], ["scumDrop", "Scum Drop", "strike", "A slab of scum falls on the target and bursts."], ["slopRebound", "Slop Rebound", "boomerang", "A spinning gob of slop that flies out and comes back, hitting both ways."], ["bogStream", "Bog Stream", "beam", "A steady stream of bog water that soaks a whole line of enemies."], ["mireGob", "Mire Gob", "projectile", "Spits a fat gob of mire that bursts on the first enemy it meets."]];
  var TPL = {"burst": ["magmaPop", "kindlePop", "charPulse"], "strike": ["blazeDrop", "charDrop", "charCrash"], "beam": ["ashLine", "lavaSpout", "blazeLine"], "mine": ["blazeSlick", "scorchSmear", "blazePool"], "chain": ["emberBounce", "singeJump", "cinderSkip"], "boomerang": ["lavaRebound", "ashSling", "charLoop"], "projectile": ["venomPellet", "venomShot"]};
  /* Dec 2: each of the ten its own colour (attack-fx.js POISON_LOOK draws them): acid green, venom violet, bog, scum, toxic teal */
  var POISON_COL = { bogBurst: ["#6a6a2a", "#a8a850"], sludgeSlam: ["#4a5a1a", "#8a9a3a"], venomLance: ["#9a40c0", "#d090f0"], mireTrap: ["#5a4a20", "#a89050"],
    oozeSkip: ["#7ac02a", "#c8f060"], muckPop: ["#b8c830", "#eef070"], scumDrop: ["#c8c040", "#f0e880"], slopRebound: ["#2aa080", "#80e0b0"],
    bogStream: ["#3a8a6a", "#7ad0a8"], mireGob: ["#8a3ab0", "#c890f0"] };
  NEW.forEach(function (n) {
    var t = (TPL[n[2]] || []).filter(function (id) { return W[id]; })[0], o;
    if (W[n[0]] || !t) return;
    o = JSON.parse(JSON.stringify(W[t]));
    o.id = n[0]; o.name = n[1]; o.color = (POISON_COL[n[0]] || ["#8a9a3a"])[0]; o.glow = (POISON_COL[n[0]] || [0, "#d8e08a"])[1]; o.summary = n[3]; o.lookName = n[1]; o.lookText = n[3]; delete o.sig;
    W[n[0]] = o;
  });
  /* element -> [ [fork-1 move, [ [fork-2 move, [three fork-3 moves]], [ ... ] ]], [ ... ] ] */
  var FAN = {"fire":[["ashSpatter",[["charPulse",["emberBurst","scorchPlop","blazeMoons"]],["blazeLine",["ashSquash","ashLine","charMoons"]]]],["ashSquirt",[["charThump",["blazeSlick","emberBounce","magmaBlowout"]],["cinderSkip",["kindlePop","ashSling","blazeSwat"]]]]],"water":[["splashdown",[["sprayCrash",["torrentPop","drizzleLance","gushPearls"]],["brookJet",["mistFlop","sprayGusher","surfBeads"]]]],["brineGob",[["drizzleTrap",["brineTrap","brookLink","maelstrom"]],["drizzleJump",["surfDab","tideSeeker","surfSwish"]]]]],"earth":[["barkSpray",[["nettlePulse",["cloverPulse","brambleSlug","clayDroplets"]],["barkRay",["boulderPound","marbCloverRay","dustOrbs"]]]],["barkShot",[["boulderStomp",["boulderPatch","nettleHop","cloverEruption"]],["brambleJump",["mudSputter","gritTracker","cloverRay"]]]]],"wind":[["breezeSputter",[["squallPop",["blusterSpray","galeLob","galeMoons"]],["draftLine",["cycloneBurst","draftRush","puffOrbs"]]]],["blusterSlug",[["gustFlop",["whiskBurst","puffHound","zephyrMeltdown"]],["squallReturn",["cycloneSlap","gustJet","draftLash"]]]]],"lightning":[["crackleSpray",[["arcPulse",["overclock","sparkBlob","arcMotes"]],["arcJet",["arcDrop","arcRay","fizzMoons"]]]],["crackleSpit",[["arcPlunge",["chargeSmear","chargeLink","humOverflow"]],["buzzBounce",["flickerSplash","chargeChaser","ampSlap"]]]]],"poison":[["scumDab",[["scumCloak",["gooEruption","venomSeeker","slopBeads"]],["venomGlob",["venomCuff","sludgeSlam","venomLance"]]]],["mireGob",[["venomPellet",["mireTrap","oozeSkip","muckPop"]],["bogBurst",["scumDrop","slopRebound","bogStream"]]]]],"ice":[["glacierPulse",[["chillPop",["frostSplat","hailPellet","glacierMarbles"]],["chillJet",["flurryStomp","glacierRay","chillMeltdown"]]]],["flurryPlop",[["slushSlam",["chillSnare","shiverSkitter","shiverSwipe"]],["icicleLink",["snowPlunge","sleetHunter","shiverSnare"]]]]],"light":[["gleamSplash",[["goldPulse",["brightSpatter","glowLob","brightMotes"]],["dawnGusher",["auroraThump","brightRay","gleamBeads"]]]],["brightFling",[["brightSquash",["brightBlot","auroraLink","auroraOverflow"]],["brightLoop",["dawnPop","dawnBoomer","excalibur"]]]]],"dark":[["hollowPulse",[["voidSpatter",["murkSplash","hollowSpurt","shadeMarbles"]],["sootLance",["hollowThump","shadowGusher","sootMarbles"]]]],["gloomGob",[["hollowPlunge",["hollowBlot","eclipseBounce","eclipseDeluge"]],["duskHop",["nightFlop","gloomHomer","duskSwipe"]]]]]};
  var INFO = {}, el, i, j, k, a, b, c;
  function put(id, o) { if (W[id]) { INFO[id] = o; META[id] = { slot: "special", tier: 0 }; } }
  for (el in FAN) {
    a = FAN[el];
    for (i = 0; i < a.length; i++) {
      put(a[i][0], { el: el, fork: 1, parent: null, sibs: a.map(function (x) { return x[0]; }) });
      b = a[i][1];
      for (j = 0; j < b.length; j++) {
        put(b[j][0], { el: el, fork: 2, parent: a[i][0], sibs: b.map(function (x) { return x[0]; }) });
        c = b[j][1];
        for (k = 0; k < c.length; k++) put(c[k], { el: el, fork: 3, parent: b[j][0], sibs: c.slice() });
      }
    }
  }
  META.plainSpurt = { slot: "primary", tier: 0 };
  /* Every slime also starts with one move of its own element. It is not a fork: you just have it. */
  var STARTER = { fire: "scorchLob", water: "mistPlop", earth: "nettleShot", wind: "cycloneBlob", lightning: "spark", poison: "venomShot", ice: "shiverSlug", light: "glimmer", dark: "shadeDollop" };
  for (el in STARTER) if (W[STARTER[el]]) META[STARTER[el]] = { slot: "special", tier: 0 };
  STARTER.magma = STARTER.fire; FAN.magma = FAN.fire;
  D.FAN_STARTER = STARTER;
  D.MOVE_FAN = FAN;
  D.FAN_INFO = INFO;
  /* every: Job levels between forks. lastPicks: how many of the three a slime with the Lab's Move Slot may take at fork 3 */
  D.FAN_RULES = { every: 10, lastPicks: 2 };
  function elementOfForm(form) {
    if (D.CLEAR && form === D.CLEAR.form) return "none";      /* the Clear Slime has no element yet (data.js CLEAR) */
    var E = D.ELEMENTS, f = (E && E.elementOf) ? E.elementOf(form) : (D.moveFamilyOf ? D.moveFamilyOf(form) : "beast");
    return ART[f] || "earth";
  }
  D.fanElementOf = elementOfForm;
  D.burstPool = D.movePool; D.burstChain = D.moveChain;
  D.movePool = function (form) {
    var s = D.moveStageIdx ? D.moveStageIdx(form) : 0;
    return { family: D.moveFamilyOf ? D.moveFamilyOf(form) : null, element: elementOfForm(form), stage: s, primary: s < 0 ? null : "plainSpurt", starter: s < 0 ? null : (STARTER[elementOfForm(form)] || null), melee: null, aura: null, orbit: null };
  };
  D.moveChain = function (form) {
    var e = elementOfForm(form), id, out = { family: D.moveFamilyOf ? D.moveFamilyOf(form) : null, element: e, stage: D.moveStageIdx ? D.moveStageIdx(form) : 0,
      primary: [{ id: "plainSpurt", tier: 0 }], melee: [], aura: [], orbit: [], special: [], tech: [] };
    if (STARTER[e] && W[STARTER[e]]) out.special.push({ id: STARTER[e], tier: 0, fork: 0 });
    for (id in INFO) if (INFO[id].el === e || INFO[id].el === FAN_SAME[e]) out.special.push({ id: id, tier: 0, fork: INFO[id].fork });
    out.special.sort(function (x, y) { return x.fork - y.fork; });
    return out;
  };
})(typeof window !== "undefined" ? window : globalThis);
