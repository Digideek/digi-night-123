/* Slime Time — the Gummy element's moves (Dec 3, Isaac: "work on some diverse moves for both of the branches...
 * the sweet one where he has his slimes... some of your abilities should be able to heal, buff and bolster your slimes
 * that you have around you").
 *
 * Gummy is the crowd slime, and bought: different, never better. Its fan splits on its first fork:
 *   Sweet  the crowd's friend. Three of its moves look after your horde: they heal the followers near you and make
 *          them hit harder for a while (def.support, horde-sim.js _sweetSupport). Its attacks are soft and sticky:
 *          its marks make enemies STICKY (slowed, gummed to the spot).
 *   Sour   the attacker. Fizzing, puckering, acid. Its marks make enemies SOUR (they hit weaker and it stings).
 * Each move's numbers come from a free move of the same kind, so over time it deals the same; the three that look
 * after the horde hit softer, since half of what they do is for your followers. Drawn by gummy-fx.js. */
(function (root) {
  var D = root.DBH; if (!D || !D.WEAPONS || !D.MOVE_FAN || !D.FAN_INFO || !D.MOVE_META) return;
  var W = D.WEAPONS, META = D.MOVE_META;
  /* id, name, kind, side, template, [damage, cooldown, knockback], what it does, support */
  var MOVES = [
    ["gumDrop",         "Gum Drop",          "projectile", "gummy", "scorchLob",   [1, 1, 1],       "Flicks a bouncy gumdrop at the nearest enemy."],
    /* Sweet */
    ["sugarRush",       "Sugar Rush",        "burst",      "sweet", "charPulse",   [0.6, 1, 0.8],   "A burst of sugar: it knocks enemies back, and the followers round you heal and hit harder for a while.", { r: 190, heal: 0.12, buff: 1.35, time: 5 }],
    ["taffyLash",       "Taffy Lash",        "arc",        "sweet", "blazeSwat",   [1, 1, 1.2],     "Whips a long stretchy rope of taffy round the way it faces. Sticky."],
    ["honeyGlaze",      "Honey Glaze",       "burst",      "sweet", "charPulse",   [0.5, 1.2, 0.6], "Pours out warm honey: your followers nearby heal a lot and hit harder; enemies in it get stuck.", { r: 220, heal: 0.3, buff: 1.25, time: 6 }],
    ["pearlShot",       "Pearl Shot",        "missile",    "sweet", "slushHunter", [1, 1, 1],       "Pops out chewy boba pearls that chase their targets."],
    ["marshmallowMine", "Marshmallow Mine",  "mine",       "sweet", "blazePool",   [1, 1, 1],       "Leaves a soft marshmallow that puffs up into a sticky cloud when something steps on it."],
    ["cottonCandyCloud","Cotton Candy Cloud","aura",       "sweet", "moltenMantle",[0.6, 1, 1],     "A pink cloud of cotton candy round the slime: it gums up enemies, and followers inside it slowly heal and hit harder.", { aura: 1, heal: 0.012, buff: 1.2, time: 1.2 }],
    ["gumballRain",     "Gumball Rain",      "strike",     "sweet", "charThump",   [1, 1, 1],       "Gumballs of every colour rain down on the target and bounce everywhere."],
    ["lollipopSwirl",   "Lollipop Swirl",    "boomerang",  "sweet", "ashSling",    [1, 1, 1],       "Spins out a giant swirled lollipop that comes back round."],
    ["sprinkleStorm",   "Sprinkle Storm",    "orbit",      "sweet", "charMoons",   [1, 1, 1],       "A whirl of candy sprinkles circles the slime, nicking what it touches."],
    /* Sour */
    ["sourSpray",       "Sour Spray",        "beam",       "sour",  "blazeLine",   [1, 1, 1],       "Sprays a fizzing jet of sour candy through a line of enemies."],
    ["fizzPop",         "Fizz Pop",          "burst",      "sour",  "charPulse",   [1, 1, 1],       "Fizzes up and pops in a ring of sour bubbles."],
    ["puckerShot",      "Pucker Shot",       "projectile", "sour",  "scorchLob",   [1, 1, 1],       "Spits sharp shards of sour candy in a spread."],
    ["sodaGeyser",      "Soda Geyser",       "strike",     "sour",  "lavaSquash",  [1, 1, 1],       "A fizzing geyser of soda bursts up out of the ground under the target."],
    ["acidDrop",        "Acid Drop",         "mine",       "sour",  "blazePool",   [1, 1, 1],       "Leaves a drop of sour acid that bubbles into a stinging puddle when stepped in."],
    ["zestRing",        "Zest Ring",         "aura",       "sour",  "moltenMantle",[1, 1, 1],       "A ring of citrus zest spins round the slime, stinging anything close."],
    ["sourBelt",        "Sour Belt",         "chain",      "sour",  "emberBounce", [1, 1, 1],       "Lashes a sugar-crusted sour belt from enemy to enemy."],
    ["rockCandyMarch",  "Rock Candy March",  "march",      "sour",  "mistMarch",   [1, 1, 1],       "Sends a row of sharp rock-candy crystals bursting up ahead, one after another."],
    ["lemonBomb",       "Lemon Bomb",        "nova",       "sour",  "scorchOutburst",[1, 1, 1],     "Lobs a huge lemon that bursts in a sour, stinging blast."]
  ];
  var COL = { gummy: ["#ff9ab8", "#ffd0e0"], sweet: ["#ff8ac0", "#ffe0f0"], sour: ["#a8e030", "#f0ff90"] };
  var side = {}, ids = [];
  MOVES.forEach(function (m) {
    var t = W[m[4]], o, k = m[5];
    if (!t || W[m[0]]) return;
    o = JSON.parse(JSON.stringify(t));
    o.id = m[0]; o.name = m[1]; o.color = COL[m[3]][0]; o.glow = COL[m[3]][1]; o.summary = m[6]; o.lookName = m[1]; o.lookText = m[6];
    delete o.sig; delete o.was; o.gummy = m[3];
    if (m[7]) o.support = m[7];
    o.levels.forEach(function (lv) {
      if (lv.damage != null) lv.damage = Math.round(lv.damage * k[0] * 10) / 10;
      if (lv.cooldown != null) lv.cooldown = Math.round(lv.cooldown * k[1] * 100) / 100;
      if (lv.knockback != null) lv.knockback = Math.round(lv.knockback * k[2]);
    });
    W[m[0]] = o; side[m[0]] = m[3]; ids.push(m[0]);
    if (D.SLIME_MOVE_TEXT) D.SLIME_MOVE_TEXT[m[0]] = [m[1], m[6]];
  });
  var FAN = [
    ["sugarRush", [["taffyLash", ["pearlShot", "marshmallowMine", "cottonCandyCloud"]], ["honeyGlaze", ["gumballRain", "lollipopSwirl", "sprinkleStorm"]]]],
    ["sourSpray", [["fizzPop", ["sodaGeyser", "acidDrop", "zestRing"]], ["puckerShot", ["sourBelt", "rockCandyMarch", "lemonBomb"]]]]
  ];
  var INFO = D.FAN_INFO, i, j, k, b, c;
  function put(id, o) { if (W[id]) { INFO[id] = o; META[id] = { slot: "special", tier: 0 }; } }
  for (i = 0; i < FAN.length; i++) {
    put(FAN[i][0], { el: "gummy", fork: 1, parent: null, sibs: FAN.map(function (x) { return x[0]; }) });
    b = FAN[i][1];
    for (j = 0; j < b.length; j++) {
      put(b[j][0], { el: "gummy", fork: 2, parent: FAN[i][0], sibs: b.map(function (x) { return x[0]; }) });
      c = b[j][1];
      for (k = 0; k < c.length; k++) put(c[k], { el: "gummy", fork: 3, parent: b[j][0], sibs: c.slice() });
    }
  }
  D.MOVE_FAN.gummy = FAN;
  D.FAN_STARTER.gummy = "gumDrop"; META.gumDrop = { slot: "special", tier: 0 };
  D.GUMMY_MOVES = { ids: ids, side: side, fan: FAN };
})(typeof window !== "undefined" ? window : globalThis);
