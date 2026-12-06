/* Shop catalog, Drops economy, and capture chance helpers. Pure data + math. */
(function (global) {
  "use strict";
  var D = global.DBH || (global.DBH = {});

  var STAGE_BITS = {
    "Seedling I": 2,
    "Seedling II (Squire)": 3,
    "Young (Knight)": 5,
    "Grown (Baron)": 9,
    "Warden": 11,
    "Full (King)": 16,
    "King (Emperor)": 24,
    "King (Emperor+)": 32
  };

  var STAGE_INDEX = {
    "Seedling I": 0,
    "Seedling II (Squire)": 1,
    "Young (Knight)": 2,
    "Grown (Baron)": 3,
    "Warden": 3,
    "Full (King)": 4,
    "King (Emperor)": 5,
    "King (Emperor+)": 6,
    Egg: -1
  };

  D.BITS = {
    byStage: STAGE_BITS,
    jitter: 0.15,
    bossMul: 4,
    eliteMul: 2,
    magnet: true
  };

  D.SHOP = {
    firstAt: 38,
    every: 85,
    linger: 32,
    interactRadius: 72,
    /* Dec 5 (Isaac: "take the shop out and just make the castles the shops... castles in different areas might have
     * different items"): no Old Glop wherever there are castles. You shop at your own home/castle, at the Night Siege
     * castle, and at every lord's castle you've taken (its stock its own, seeded by the place). Stock turns over every
     * `restock` s. Old Glop still walks the modes with no castle (Story, freelance). castleReach: how near to shop. */
    atCastles: true, restock: 180, castleReach: 110,
    merchantId: "oldglop",
    /* Field Old Glop height as a fraction of the 56px keeper. */
    merchantHeightRatio: 5 / 6,
    priceGrowth: 1.5,
    /* 17z33: Old Glop's stall, reworked. Always on the shelf: Sprint Boots. The rest is his stock for this visit: a few picks from POOL,
     * different every time (shopStock), each one to a visit. Fixed prices; only the boots climb. */
    categories: [
      { id: "all", name: "All" }
    ],
    always: ["sprintBoots"],   /* Dec 4: no food any more (feeding is gone) */
    stockCount: 4,
    pool: [
      { pick: "lure", w: 2 }, { pick: "map", w: 2 }, { pick: "shellstone", w: 1 }, { pick: "sigil", w: 0.5 }
    ],
    /* Dec 3 (Isaac): for your home (data.js HOME.up, home-sim.js _homeUp). On the shelf whenever you have a home;
     * each one dearer every time you buy it (priceGrowth). The level is your home's, shared with your side. */
    home: ["homeWall", "homeTurret", "homeGuard", "homeHeart", "homeLand"],
    /* Dec 5 (Isaac): in Night Siege there are no wild slimes to recruit, so the castle sells followers for goo (the
     * walls' goo, `cur: "goo"`), into your open horde slots: tier is its stage (0 Seedling, 1 Squire, 2 Knight) */
    followers: ["folSmall", "folMid", "folBig"],
    catalog: [
      { id: "folSmall", name: "Seedling follower", desc: "A little slime of your element joins your horde (needs 1 open slot).", base: 8, kind: "follower", tier: 0, cur: "goo", icon: "homeGuard", category: "battle" },
      { id: "folMid", name: "Squire follower", desc: "A Squire of your element joins your horde (needs its slots open).", base: 18, kind: "follower", tier: 1, cur: "goo", icon: "homeGuard", category: "battle" },
      { id: "folBig", name: "Knight follower", desc: "A Knight of your element joins your horde (needs its slots open).", base: 34, kind: "follower", tier: 2, cur: "goo", icon: "homeGuard", category: "battle" },
      { id: "sprintBoots", name: "Sprint Boots", desc: "Your own run speed: +6% a level, up to level 5 (+30%). Lasts the run.", base: 30, kind: "upgrade", max: 5, icon: "sprintBoots", category: "battle" },
      { id: "lure", name: "Lure", desc: "Use it from the bag (I): a pack of the kind you've beaten most comes running.", base: 55, fixed: true, perVisit: 1, kind: "consumable", use: "world", icon: "lure", category: "battle", pickOf: "lure" },
      { id: "map", name: "Treasure Map", desc: "Use it from the bag (I): the three nearest unbroken gloom pylons show on your minimap for two minutes.", base: 35, fixed: true, perVisit: 1, kind: "consumable", use: "world", icon: "map", category: "battle", pickOf: "map" },
      { id: "warStandard", name: "War Standard", desc: "Your side's standard. Raise it from the bag (I) out in the world and two of your side's slimes come to fight beside you for 90 seconds. For Soldiers and above.", base: 70, fixed: true, perVisit: 1, kind: "consumable", use: "world", icon: "warStandard", category: "battle", side: true },
      { id: "homeWall", name: "Goo Wall", desc: "Thick goo round your home: raiders there do 12% less damage a level.", base: 35, kind: "home", up: "wall", icon: "homeWall", category: "home" },
      { id: "homeTurret", name: "Goo Turret", desc: "A turret at your home that shoots raiders and wild slimes nearby. One more a level.", base: 60, kind: "home", up: "turret", icon: "homeTurret", category: "home" },
      { id: "homeGuard", name: "Home Guard", desc: "One more of your side's slimes guards your home, and every guard gets tougher.", base: 45, kind: "home", up: "guard", icon: "homeGuard", category: "home" },
      { id: "homeHeart", name: "Sturdy Home", desc: "Your home gets 25% more health and mends faster.", base: 40, kind: "home", up: "heart", icon: "homeHeart", category: "home" },
      { id: "homeLand", name: "Biome Sprout", desc: "Your land spreads: a few neighbouring cells round home turn to your side.", base: 70, kind: "home", up: "land", icon: "homeLand", category: "home" },
      { id: "sigil", name: "Sigil of Ember", desc: "Enables a surge morph even without a boss.", base: 160, fixed: true, perVisit: 1, kind: "key", item: "sigil", icon: "sigil", category: "evo", pickOf: "sigil" }
    ]
  };

  D.CAPTURE = {
    hpThreshold: 0.25,
    range: 92,
    reserveMax: 3,
    bankMax: 12,
    /* Tunable KO charge needed to attempt a capture of that stage. Emperor/Emperor+ match Knight; rarity is in spawns. */
    /* Catching (Nov 16). Defeat this many of ONE kind of slimes in a run and
     * you may try to catch that kind: a flat `chance`, no item, no need to
     * weaken it first. Either way the count for that kind starts again. */
    /* 17z33 (Isaac: "make catching even harder, even more rare"): 6% (was 10%), half as many defeats again.
     * And you no longer throw at a living one: once a kind is ready, the next of it you defeat lies where it
     * fell for `waitSec`, for you alone. Walk up and press E: one try. Fail and it fades. (progression.js) */
    chance: 0.06,
    waitSec: 20,
    koByStage: {
      SeedlingI: 30, "Seedling I": 30, Seedling: 30,
      SeedlingII: 38, "Seedling II": 38, "Squire": 38,
      Knight: 45,
      Baron: 53,
      Warden: 53, Hybrid: 53,
      King: 60,
      Emperor: 68, EmperorPlus: 75, "Emperor+": 75
    },
    hudSteps: [
      { need: 15, label: "Sprout", toast: "Sprout captures ready!" },
      { need: 25, label: "Squire", toast: "Squire captures ready!" },
      { need: 40, label: "Knight/Emperor", toast: "Knight and Emperor captures ready!" },
      { need: 70, label: "Baron", toast: "Baron captures ready!" },
      { need: 90, label: "Warden", toast: "Warden captures ready!" },
      { need: 120, label: "King", toast: "King captures ready!" }
    ],
    allyDmg: 0.7,
    allyCd: 1.2,
    allyHpMul: 0.85,
    allyLeash: 70,
    allyComfort: 44,
    atkBoostTime: 20,
    atkBoostMul: 1.35,
    medicineHeal: 0.5,
    toyJoy: 30
  };

  /* 17z33: seed packets (pick the vegetable you want) and the Shell Stones (each opens one warden
   * morph; the tree's generic "Shell Stone" condition is narrowed to the right one by
   * applyShellstones) join the catalogue */
  /* Dec 3: the vegetable seeds were for the ranch garden, gone with the ranch */
  var SHELLSTONES = {
    ss_ember:   { name: "Shell Stone of Ember", to: ["morbard"], from: "Morb" },
    ss_gold:  { name: "Shell Stone of Gold", to: ["morbeld"], from: "Morb or Gold Blimor" },
    ss_glow:     { name: "Shell Stone of Glow", to: ["shilard"], from: "Pumor" },
    ss_spark: { name: "Shell Stone of Spark", to: ["embard"], from: "Emb" },
    ss_gale:      { name: "Shell Stone of Gale", to: ["porbard"], from: "Porb" },
    ss_dawn:      { name: "Shell Stone of Dawn", to: ["melard"], from: "Mell" }
  };
  Object.keys(SHELLSTONES).forEach(function (id) {
    var d = SHELLSTONES[id];
    D.SHOP.catalog.push({ id: id, name: d.name, desc: "Opens one shell morph for the run: " + d.from + " into " + d.to.map(function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }).join(" / ") + " (it still has to be ready for it).", base: 180, fixed: true, perVisit: 1, kind: "key", item: id, icon: id, category: "evo", pickOf: "shellstone" });
  });
  /* the tree's warden routes all ask for "Shell Stone": give each the one that opens it */
  function applyShellstones(tree) {
    var by = {}, k, f, i, b, list;
    if (!tree || !tree.branches || tree._dmApplied) return tree;
    for (k in SHELLSTONES) SHELLSTONES[k].to.forEach(function (t) { by[t] = k; });
    for (f in tree.branches) { list = tree.branches[f] || []; for (i = 0; i < list.length; i++) { b = list[i]; if (b && b.conditions && b.conditions.item === "shellstone" && by[b.to]) b.conditions.item = by[b.to]; } }
    tree._dmApplied = true;
    return tree;
  }
  if (typeof EVO_TREE !== "undefined") applyShellstones(EVO_TREE);
  if (D.EVO_TREE) applyShellstones(D.EVO_TREE);

  /* Dec 5: a castle's stock right now: its own key and the current restock */
  function shopKeyFor(shop, t) { return shop ? shop.key + ":" + Math.floor((t || 0) / (D.SHOP.restock || 180)) : "none"; }
  /* which visit this is: one of Old Glop's rounds out in the world */
  function shopKey(sim) {
    if (!sim) return "none";
    if (sim.merchant) return "m" + Math.round((sim.merchant.visit || 0) * 10);
    return "none";
  }
  function h32(str) { var h = 2166136261, i; str = String(str); for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  /* what Old Glop has this visit: the shelf, then stockCount picks from the pool (one of each kind),
   * seeded by the visit and the keeper, so everyone sees the same thing for the same visit */
  function shopStock(key, who) {
    var S = D.SHOP, out = (S.always || []).slice(), pool = (S.pool || []).slice(), n = S.stockCount || 4, k = 0, tot, r, i, p, opts, seed = h32(key + "|" + (who || ""));
    function rnd() { seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return seed / 4294967296; }
    while (k < n && pool.length) {
      tot = 0; for (i = 0; i < pool.length; i++) tot += pool[i].w;
      r = rnd() * tot; for (i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) break; }
      p = pool.splice(Math.min(i, pool.length - 1), 1)[0];
      opts = S.catalog.filter(function (c) { return c.pickOf === p.pick; });
      if (opts.length) { out.push(opts[Math.floor(rnd() * opts.length) % opts.length].id); k++; }
    }
    return out;
  }
  /* how many of it you can still buy this visit (null: no limit) */
  function shopLeft(item, visit, key) {
    if (!item || !item.perVisit) return null;
    var got = (visit && visit.key === key && visit.n && visit.n[item.id]) || 0;
    return Math.max(0, item.perVisit - got);
  }

  function shopItem(id) {
    var i, c = D.SHOP.catalog;
    for (i = 0; i < c.length; i++) if (c[i].id === id) return c[i];
    return null;
  }

  function shopPrice(id, timesBought) {
    var item = shopItem(id);
    if (!item) return 0;
    if (item.kind === "follower") return item.base + 4 * Math.max(0, timesBought || 0);   /* Dec 5: a little dearer each */
    if (item.fixed) return item.base;
    var n = Math.max(0, timesBought || 0);
    var grown = Math.round(item.base * Math.pow(D.SHOP.priceGrowth, n));
    return Math.max(item.base + n, grown);
  }

  function bitsForEnemy(def) {
    if (!def) return 1;
    var stage = def.stageDisplay || def.stage || "Young (Knight)";
    var base = STAGE_BITS[stage] || STAGE_BITS[def.stage] || 5;
    if (def.boss) base = Math.round(base * D.BITS.bossMul);
    else if (def.elite) base = Math.round(base * D.BITS.eliteMul);
    var j = D.BITS.jitter || 0;
    var amt = Math.round(base * (1 - j + Math.random() * j * 2));
    return Math.max(1, amt);
  }

  function stageIndexOf(id) {
    var sp = D.SPECIES && D.SPECIES[id];
    var key = (sp && (sp.stageDisplay || sp.stage)) || "";
    if (STAGE_INDEX[key] != null) return STAGE_INDEX[key];
    if (D.stageKeyOf) {
      var sk = D.stageKeyOf(id);
      if (STAGE_INDEX[sk] != null) return STAGE_INDEX[sk];
    }
    return 2;
  }


  var STAGE_ALIASES = {
    "Seedling I": "Seedling I", SeedlingI: "Seedling I", Seedling: "Seedling I",
    "Seedling II": "Seedling II", SeedlingII: "Seedling II", "Squire": "Seedling II", "Seedling II (Squire)": "Seedling II",
    Knight: "Knight", "Young (Knight)": "Knight",
    Baron: "Baron", "Grown (Baron)": "Baron",
    Warden: "Warden", Hybrid: "Warden",
    King: "King", "Full (King)": "King",
    Emperor: "Emperor", "King (Emperor)": "Emperor",
    "Emperor+": "Emperor+", EmperorPlus: "Emperor+", "King (Emperor+)": "Emperor+",
    Egg: "Seedling I"
  };

  function captureStageKey(idOrEnemy) {
    var id = idOrEnemy;
    if (idOrEnemy && typeof idOrEnemy === "object") id = idOrEnemy.type || idOrEnemy.id || idOrEnemy.form;
    if (!id) return "Knight";
    var sp = (D.SPECIES && D.SPECIES[id]) || {};
    var en = (D.ENEMIES && D.ENEMIES[id]) || {};
    var raw = sp.stageKey || (D.stageKeyOf && D.stageKeyOf(id)) || sp.stage || en.stageDisplay || en.stage || "";
    if (STAGE_ALIASES[raw]) return STAGE_ALIASES[raw];
    if (typeof raw === "string") {
      var low = raw.toLowerCase();
      if (low.indexOf("seedling ii") >= 0 || low.indexOf("squire") >= 0) return "Seedling II";
      if (low.indexOf("seedling") >= 0) return "Seedling I";
      if (low.indexOf("knight") >= 0) return "Knight";
      if (low.indexOf("baron") >= 0) return "Baron";
      if (low.indexOf("warden") >= 0 || low.indexOf("hybrid") >= 0) return "Warden";
      if (low.indexOf("emperor+") >= 0 || low.indexOf("emperor +") >= 0 || low.indexOf("emperor plus") >= 0) return "Emperor+";
      if (low.indexOf("emperor") >= 0) return "Emperor";
      if (low.indexOf("king") >= 0) return "King";
    }
    return "Knight";
  }

  function captureKoNeeded(idOrEnemy) {
    var key = captureStageKey(idOrEnemy);
    var table = D.CAPTURE.koByStage || {};
    if (table[key] != null) return table[key];
    var compact = String(key).replace(/\s+/g, "");
    if (table[compact] != null) return table[compact];
    return table.Knight || 40;
  }

  function captureHudText(kills) {
    kills = Math.max(0, kills || 0);
    var steps = D.CAPTURE.hudSteps || [];
    var parts = [];
    var i, s, next = null;
    for (i = 0; i < steps.length; i++) {
      s = steps[i];
      if (kills >= s.need) parts.push(s.label + " ✓");
      else { next = s; break; }
    }
    if (next) parts.push(next.label + " " + kills + "/" + next.need);
    else if (steps.length) parts.push("All ready");
    return "Capture " + kills + " KOs: " + parts.join(" ");
  }

  function captureThresholdCrossed(prev, now) {
    var steps = D.CAPTURE.hudSteps || [];
    var i, hit = null;
    for (i = 0; i < steps.length; i++) {
      if ((prev || 0) < steps[i].need && now >= steps[i].need) hit = steps[i];
    }
    return hit;
  }
  function captureChance(enemy, run) {
    if (!enemy || !run) return 0;
    var def = D.ENEMIES && D.ENEMIES[enemy.type];
    if (def && def.boss && !(enemy && enemy.emperor)) return 0;
    return D.CAPTURE.chance != null ? D.CAPTURE.chance : 0.1;
  }

  function hasItem(stats, id) {
    var list = (stats && stats.items) || [];
    var i;
    for (i = 0; i < list.length; i++) if (list[i] === id) return true;
    return false;
  }

  D.shopItem = shopItem;
  D.shopStock = shopStock;
  D.shopKey = shopKey;
  D.shopKeyFor = shopKeyFor;
  D.shopLeft = shopLeft;
  D.applyShellstones = applyShellstones;
  D.SHELLSTONES = SHELLSTONES;
  D.shopPrice = shopPrice;
  D.bitsForEnemy = bitsForEnemy;
  D.captureChance = captureChance;
  D.captureStageKey = captureStageKey;
  D.captureKoNeeded = captureKoNeeded;
  D.captureHudText = captureHudText;
  D.captureThresholdCrossed = captureThresholdCrossed;
  D.stageIndexOf = stageIndexOf;
  D.hasEvoItem = hasItem;
})(window);
