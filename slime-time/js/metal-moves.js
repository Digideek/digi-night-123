/* Slime Time — the Metal element's moves (Dec 3, Isaac: "a lot of it should be heavy physical attacks... one should be
 * exhaust and one should be rust... with exhaust make sure it shoots like smoke... make it look as good, if not better,
 * than the other ones").
 *
 * Metal is a bought element: it plays differently, never better. Its moves hit harder and throw enemies further, but
 * fire more slowly, so what they deal over time is the same as the free elements' moves they are built from.
 *
 * The fan (moves.js MOVE_FAN) splits on its first fork, and the two halves are Metal's two sides:
 *   Exhaust  fast and loud: backfires, rams, smoke. Its marks SMOKE an enemy (it hits weaker while it chokes).
 *   Rust     slow and grinding: slams, shrapnel, chains. Its marks CORRODE an enemy (it takes more, and rots a little).
 * Every move is drawn by metal-fx.js. Until a Metal slime is in the game these show only in moves-gallery.html (#Metal).
 */
(function (root) {
  var D = root.DBH; if (!D || !D.WEAPONS || !D.MOVE_FAN || !D.FAN_INFO || !D.MOVE_META) return;
  var W = D.WEAPONS, META = D.MOVE_META;
  /* id, name, kind, side, template, [damage, cooldown, knockback] multipliers, what it does */
  var MOVES = [
    ["boltSpit",      "Bolt Spit",      "projectile", "metal",   "scorchLob",   [1.25, 1.25, 1.6], "Spits a spinning iron nut at the nearest enemy. It rings off whatever it hits."],
    /* Exhaust */
    ["backfire",      "Backfire",       "burst",      "exhaust", "charPulse",   [1.1, 1.1, 1.3], "The engine backfires: a bang of flame, then a cloud of black smoke rolls out round the slime."],
    ["pistonPunch",   "Piston Punch",   "arc",        "exhaust", "blazeSwat",   [1.15, 1.15, 1.4], "A piston slams out the way it faces with a blast of exhaust behind it."],
    ["smokeBomb",     "Smoke Bomb",     "mine",       "exhaust", "blazePool",   [1.1, 1.1, 1.0], "Drops a ticking canister. When something comes close it bursts into a thick cloud of smoke."],
    ["turboRam",      "Turbo Ram",      "beam",       "exhaust", "blazeLine",   [1.2, 1.2, 1.6], "Floors it: smoke pours out behind and a wall of air slams through everything ahead."],
    ["nitroBlast",    "Nitro Blast",    "burst",      "exhaust", "charPulse",   [1.3, 1.3, 1.4], "Dumps the nitro: a blue-white blast, a ring of fire, and smoke everywhere."],
    ["afterburner",   "Afterburner",    "aura",       "exhaust", "moltenMantle",[1.1, 1.1, 1.0], "Its exhausts roar. A ring of blue flame and smoke burns anything close."],
    ["mufflerMortar", "Muffler Mortar", "strike",     "exhaust", "charThump",   [1.25, 1.25, 1.3], "Lobs an old muffler high. It comes down smoking and goes off in a black blast."],
    ["sootSpray",     "Soot Spray",     "beam",       "exhaust", "blazeLine",   [1.0, 1.0, 0.8], "Blows a choking jet of soot and embers through a line of enemies."],
    ["sparkPlugs",    "Spark Plugs",    "orbit",      "exhaust", "charMoons",   [1.1, 1.1, 1.2], "Spark plugs whirl round the slime, snapping sparks into whatever they touch."],
    /* Rust */
    ["rustSlam",      "Rust Slam",      "strike",     "rust",    "charThump",   [1.3, 1.3, 1.5], "A slab of rusted iron drops on the target and bursts into flakes of rust."],
    ["scrapShrapnel", "Scrap Shrapnel", "projectile", "rust",    "scorchLob",   [1.2, 1.2, 1.4], "Flings jagged shards of rusted scrap at the nearest enemy."],
    ["anvilDrop",     "Anvil Drop",     "strike",     "rust",    "charThump",   [1.4, 1.4, 1.8], "An anvil falls out of nowhere. The ground cracks where it lands."],
    ["corrodeRay",    "Corrode Ray",    "beam",       "rust",    "blazeLine",   [1.15, 1.15, 1.0], "Spews a bubbling jet of rust through a line of enemies, staining the ground orange."],
    ["rustChain",     "Rust Chain",     "chain",      "rust",    "emberBounce", [1.2, 1.2, 1.5], "Whips out a rusty iron chain that lashes from enemy to enemy."],
    ["scrapStorm",    "Scrap Storm",    "orbit",      "rust",    "charMoons",   [1.15, 1.15, 1.3], "Rusted gears and scrap grind round and round the slime."],
    ["ironQuake",     "Iron Quake",     "burst",      "rust",    "charPulse",   [1.3, 1.3, 1.6], "Pounds the ground so hard it splits, and rust bursts up out of the cracks."],
    ["bearTrap",      "Bear Trap",      "mine",       "rust",    "blazePool",   [1.3, 1.3, 1.0], "Sets a rusty bear trap. It snaps shut on the first thing that steps in."],
    ["wreckingBall",  "Wrecking Ball",  "boomerang",  "rust",    "ashSling",    [1.35, 1.35, 1.8], "Swings a wrecking ball out on its chain, and back again through anything in the way."]
  ];
  var COL = { metal: ["#8a94a6", "#e6ecf4"], exhaust: ["#4a4c54", "#ff9a3a"], rust: ["#a8501e", "#e8904a"] };
  var side = {}, ids = [];
  MOVES.forEach(function (m) {
    var t = W[m[4]], o, k = m[5];
    if (!t || W[m[0]]) return;
    o = JSON.parse(JSON.stringify(t));
    o.id = m[0]; o.name = m[1]; o.color = COL[m[3]][0]; o.glow = COL[m[3]][1]; o.summary = m[6]; o.lookName = m[1]; o.lookText = m[6];
    delete o.sig; delete o.was; o.metal = m[3];
    o.levels.forEach(function (lv) {
      if (lv.damage != null) lv.damage = Math.round(lv.damage * k[0] * 10) / 10;
      if (lv.cooldown != null) lv.cooldown = Math.round(lv.cooldown * k[1] * 100) / 100;
      if (lv.knockback != null) lv.knockback = Math.round(lv.knockback * k[2]);
    });
    W[m[0]] = o; side[m[0]] = m[3]; ids.push(m[0]);
    if (D.SLIME_MOVE_TEXT) D.SLIME_MOVE_TEXT[m[0]] = [m[1], m[6]];
  });
  /* the fan: fork 1 is the side; each side opens two, and each of those its own three */
  var FAN = [
    ["backfire", [["pistonPunch", ["turboRam", "nitroBlast", "afterburner"]], ["smokeBomb", ["mufflerMortar", "sootSpray", "sparkPlugs"]]]],
    ["rustSlam", [["scrapShrapnel", ["corrodeRay", "rustChain", "scrapStorm"]], ["anvilDrop", ["ironQuake", "bearTrap", "wreckingBall"]]]]
  ];
  var INFO = D.FAN_INFO, i, j, k, a, b, c;
  function put(id, o) { if (W[id]) { INFO[id] = o; META[id] = { slot: "special", tier: 0 }; } }
  for (i = 0; i < FAN.length; i++) {
    put(FAN[i][0], { el: "metal", fork: 1, parent: null, sibs: FAN.map(function (x) { return x[0]; }) });
    b = FAN[i][1];
    for (j = 0; j < b.length; j++) {
      put(b[j][0], { el: "metal", fork: 2, parent: FAN[i][0], sibs: b.map(function (x) { return x[0]; }) });
      c = b[j][1];
      for (k = 0; k < c.length; k++) put(c[k], { el: "metal", fork: 3, parent: b[j][0], sibs: c.slice() });
    }
  }
  D.MOVE_FAN.metal = FAN;
  D.FAN_STARTER.metal = "boltSpit"; META.boltSpit = { slot: "special", tier: 0 };
  /* side: which side each move is on, for its marks (elements.js moveElement: "exhaust" / "rust") and its looks */
  D.METAL_MOVES = { ids: ids, side: side, fan: FAN };
})(typeof window !== "undefined" ? window : globalThis);
