/* Slime Time — the Gold element's moves (Dec 3, Isaac: "work on the branching moves and what they might do").
 *
 * Gold is bought: different, never better. Its fan splits on its first fork:
 *   Midas    the golden touch. Royal and heavy: a torrent of coins (Coin Torrent), molten gold, a falling gold statue, a crown thrown like a
 *            boomerang. Its marks GILD enemies: their skin stiffens to gold and they slow right down.
 *   Jackpot  luck. Slot reels, dice, roulette, a piggy bank, a fountain of coins. Every Jackpot move rolls when it
 *            fires (data.js GOLD.roll): most times a small hit, sometimes a normal one, now and then JACKPOT, three
 *            times as hard. On average exactly what any move of its kind deals. Its marks DAZZLE enemies: blinded by
 *            the glitter, they take a little more from everything.
 * Each move's numbers come from a free move of the same kind, so over time it deals the same. Drawn by gold-fx.js. */
(function (root) {
  var D = root.DBH; if (!D || !D.WEAPONS || !D.MOVE_FAN || !D.FAN_INFO || !D.MOVE_META) return;
  var W = D.WEAPONS, META = D.MOVE_META;
  /* id, name, kind, side, template, [damage, cooldown, knockback], what it does */
  var MOVES = [
    ["coinFlick",     "Coin Flick",      "projectile", "gold",    "scorchLob",     [1, 1, 1], "Flicks a spinning gold coin at the nearest enemy."],
    /* Midas */
    ["midasTouch",    "Midas Touch",     "arc",        "midas",   "blazeSwat",     [1, 1, 1], "A golden swipe: whatever it touches starts turning to gold."],
    ["coinRush",      "Coin Torrent",       "beam",       "midas",   "blazeLine",     [1, 1, 1], "Blasts out a roaring stream of gold coins that pours through a line of enemies and gilds them."],
    ["moltenPour",    "Molten Pour",     "mine",       "midas",   "blazePool",     [1, 1, 1], "Pours a puddle of molten gold that sets hard round whatever steps in it."],
    ["crownToss",     "Crown Toss",      "boomerang",  "midas",   "ashSling",      [1, 1, 1], "Throws a spinning gold crown that comes back round."],
    ["goldLeaf",      "Gold Leaf",       "orbit",      "midas",   "charMoons",     [1, 1, 1], "Flakes of gold leaf flutter round the slime, gilding what they brush."],
    ["statueDrop",    "Statue Drop",     "strike",     "midas",   "charThump",     [1, 1, 1], "A solid gold statue of the slime falls on the target."],
    ["royalDecree",   "Royal Decree",    "burst",      "midas",   "charPulse",     [1, 1, 1], "A ring of golden light bursts out: everything round it is gilded."],
    ["gildedHalo",    "Gilded Halo",     "aura",       "midas",   "moltenMantle",  [1, 1, 1], "A halo of gold dust hangs round the slime, slowly gilding anything close."],
    ["scepterBolts",  "Scepter Bolts",   "missile",    "midas",   "slushHunter",   [1, 1, 1], "Golden bolts that seek out their targets."],
    /* Jackpot */
    ["slotSpin",      "Slot Spin",       "projectile", "jackpot", "scorchLob",     [1, 1, 1], "Fires off a spinning slot reel. Every Jackpot move rolls: small, normal, or JACKPOT."],
    ["luckyDice",     "Lucky Dice",      "chain",      "jackpot", "emberBounce",   [1, 1, 1], "Rolls a pair of dice that bounce from enemy to enemy."],
    ["piggyBank",     "Piggy Bank",      "mine",       "jackpot", "blazePool",     [1, 1, 1], "Leaves a gold piggy bank that bursts into coins when something steps on it."],
    ["coinFountain",  "Coin Fountain",   "nova",       "jackpot", "scorchOutburst",[1, 1, 1], "Lobs a sack of coins that bursts in a fountain of gold."],
    ["dominoRun",     "Domino Run",      "march",      "jackpot", "mistMarch",     [1, 1, 1], "Gold dominoes topple ahead in a line, one after another."],
    ["rouletteSpin",  "Roulette",        "orbit",      "jackpot", "charMoons",     [1, 1, 1], "A roulette ball spins round the slime, clacking into what it hits."],
    ["slotMachine",   "Slot Machine",    "burst",      "jackpot", "charPulse",     [1, 1, 1], "Pulls a slot machine (10 Drops a pull). Mixed reels: a normal burst. Three 7s: a sure critical. Three cherries: heals you. Three bells: dazzles everything round you. Three coins: pays out 75 Drops. Three skulls: it hurts you, and hits every enemy on screen."],
    ["bigInvestment", "Big Investment",  "strike",     "jackpot", "lavaSquash",    [1, 1, 1], "Sinks a quarter of your Drops into one huge hit on the target. The more it sinks, the harder it hits and the likelier it crits and showers coins on everything nearby. Save up and it is devastating."],
    ["luckyCharm",    "Lucky Charm",     "aura",       "jackpot", "moltenMantle",  [1, 1, 1], "Horseshoes, clovers and coins circle the slime, dazzling anything close."]
  ];
  var COL = { gold: ["#ffd24a", "#fff2b0"], midas: ["#ffc020", "#fff0a0"], jackpot: ["#ffb030", "#a8e8ff"] };
  var side = {}, ids = [];
  MOVES.forEach(function (m) {
    var t = W[m[4]], o, k = m[5];
    if (!t || W[m[0]]) return;
    o = JSON.parse(JSON.stringify(t));
    o.id = m[0]; o.name = m[1]; o.color = COL[m[3]][0]; o.glow = COL[m[3]][1]; o.summary = m[6]; o.lookName = m[1]; o.lookText = m[6];
    delete o.sig; delete o.was; o.gold = m[3];
    if (m[3] === "jackpot") o.roll = 1;
    o.levels.forEach(function (lv) {
      if (lv.damage != null) lv.damage = Math.round(lv.damage * k[0] * 10) / 10;
      if (lv.cooldown != null) lv.cooldown = Math.round(lv.cooldown * k[1] * 100) / 100;
      if (lv.knockback != null) lv.knockback = Math.round(lv.knockback * k[2]);
    });
    W[m[0]] = o; side[m[0]] = m[3]; ids.push(m[0]);
    if (D.SLIME_MOVE_TEXT) D.SLIME_MOVE_TEXT[m[0]] = [m[1], m[6]];
  });
  var FAN = [
    ["midasTouch", [["coinRush", ["crownToss", "goldLeaf", "statueDrop"]], ["moltenPour", ["royalDecree", "gildedHalo", "scepterBolts"]]]],
    ["slotSpin", [["luckyDice", ["coinFountain", "dominoRun", "rouletteSpin"]], ["piggyBank", ["slotMachine", "bigInvestment", "luckyCharm"]]]]
  ];
  var INFO = D.FAN_INFO, i, j, k, b, c;
  function put(id, o) { if (W[id]) { INFO[id] = o; META[id] = { slot: "special", tier: 0 }; } }
  for (i = 0; i < FAN.length; i++) {
    put(FAN[i][0], { el: "gold", fork: 1, parent: null, sibs: FAN.map(function (x) { return x[0]; }) });
    b = FAN[i][1];
    for (j = 0; j < b.length; j++) {
      put(b[j][0], { el: "gold", fork: 2, parent: FAN[i][0], sibs: b.map(function (x) { return x[0]; }) });
      c = b[j][1];
      for (k = 0; k < c.length; k++) put(c[k], { el: "gold", fork: 3, parent: b[j][0], sibs: c.slice() });
    }
  }
  D.MOVE_FAN.gold = FAN;
  D.FAN_STARTER.gold = "coinFlick"; META.coinFlick = { slot: "special", tier: 0 };
  /* Jackpot's luck: [times as hard, chance]. 0.5 x 0.6 + 1 x 0.25 + 3 x 0.15 = exactly 1 on average */
  var ROLL = [[0.5, 0.6], [1, 0.25], [3, 0.15]];
  /* Dec 3 (Isaac: "make some of the gold dude's moves revolve around spending money... make it fair... it really comes
   * down to how you play"). Jackpot plays with Drops, the money picked up in a run:
   *   earn    a Jackpot Gold picks up a quarter more Drops (earn)
   *   cost    each Jackpot shot costs 2 Drops (cost). Paid, it rolls its luck as above (on average a normal hit).
   *           Broke, it still fires, weaker (broke) and with no roll.
   *   Slot Machine   10 Drops a pull (slot): the reels below. A reel copies the first one now and then (stick), so about
   *                  a third of pulls land three of a kind.
   *   Big Investment sinks a quarter of your Drops (invest.share) into one hit: x(base + per * sqrt(Drops sunk)), and a
   *                  chance to crit and to shower coins on everything nearby that grows with what it sank.
   * Fair because Drops are also what the shop takes: every Drop Jackpot burns on its moves is one it can't spend
   * there, and the quarter more it earns is what pays for it. */
  var MONEY = {
    /* Dec 3 (Isaac: "that doesn't cost much"): an enemy drops about 3 Drops, so a shot costs 2 and a pull 10 */
    earn: 1.25, cost: 2, broke: 0.7,
    slot: { cost: 10, stick: 0.45, symbols: ["seven", "cherry", "bell", "coin", "skull"],
            seven: { mul: 3 }, cherry: { heal: 0.2 }, bell: { r: 420, time: 4 }, coin: { pay: 75 }, skull: { hurt: 0.1, r: 760, mul: 2 } },
    invest: { share: 0.25, base: 0.6, per: 0.25, critPer: 1 / 200, critMax: 0.5, crit: 2, showerPer: 1 / 100, showerMax: 0.5, showerR: 220, shower: 0.5 }
  };
  if (W.slotMachine) W.slotMachine.slots = 1; if (W.bigInvestment) W.bigInvestment.invest = 1;
  D.GOLD_MOVES = { ids: ids, side: side, fan: FAN, roll: ROLL, money: MONEY };
})(typeof window !== "undefined" ? window : globalThis);
