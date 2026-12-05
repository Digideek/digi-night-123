/* Slime Time — the Gold slime line (Dec 3, Isaac: "Put the gold slime in"). Paid, like Metal and Gummy (premium.js): a
 * silhouette marked PAID in the egg picker until it's bought; /goldslime tries it.
 *
 *   Gold Egg -> Gold Drip -> Goldie -> Goldbub -> then its side:
 *      Midas:   Gilded Goldie -> Midas Goldie -> Golden Majesty     (its drops gather into a floating crown)
 *      Jackpot: Lucky Goldie -> Jackpot Goldie -> Treasure Goldie   (coins and gems float over it instead)
 *
 * The side is the first fork of its move fan (gold-moves.js), picked at Job Lv 10. A Goldbub grows into a Gilded Goldie;
 * the moment a Gold takes a Jackpot move, whatever stage it is turns into that stage of the Jackpot line (mission-sim.js
 * _goldTurn), and it grows on up the Jackpot line from there. Drawn by scripts/art/slimes/gold/gold_line.py (16 resting
 * frames, 26 a hop). Its slimes never turn up in the wild. The numbers each stage needs to morph are the Fire Egg's
 * (the Plub line's), like the Gummy. Load after branches.js. */
(function (root) {
  var D = root.DBH, T = root.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!D || !D.SPECIES || !D.LINES || !D.EGGS || !T || !T.species || D.LINES.gold) return;
  var SRC = ["eggform_plub", "plubi", "plubel", "plub", "plubar", "pluboom", "plubomar"];
  var MIDAS = ["eggform_golddrip", "golddrip", "goldie", "goldbub", "gildedgoldie", "midasgoldie", "goldenmajesty"];
  var JACKPOT = [null, null, null, null, "luckygoldie", "jackpotgoldie", "treasuregoldie"];
  var NAMES = { eggform_golddrip: "Egg", golddrip: "Gold Drip", goldie: "Goldie", goldbub: "Goldbub", gildedgoldie: "Gilded Goldie", midasgoldie: "Midas Goldie",
    goldenmajesty: "Golden Majesty", luckygoldie: "Lucky Goldie", jackpotgoldie: "Jackpot Goldie", treasuregoldie: "Treasure Goldie" };
  var COL = { midas: ["#f4ba2e", "#fff0aa"], jackpot: ["#f0b02a", "#ffd85c"] };
  var i;
  function cl(o) { return o ? JSON.parse(JSON.stringify(o)) : o; }
  for (i = 0; i < SRC.length; i++) if (!D.SPECIES[SRC[i]]) return;
  function make(s, id, nx, i, side) {
    var sp = cl(D.SPECIES[s]), c, br, std;
    sp.id = id; sp.name = NAMES[id]; sp.line = "gold"; sp.family = "gold"; sp.premium = "gold"; sp.goldSide = side; sp.color = COL[side][0]; sp.belly = COL[side][1];
    delete sp.signatureWeapon; delete sp.starter; delete sp.unlock;
    if (sp.hatchTo) { sp.hatchTo = "golddrip"; sp.eggFrame = "egg_gold"; }
    else sp.startWeapon = "plainSpurt";
    std = (D.SPECIES[s].evolutions || []).filter(function (e) { return e.kind === "standard"; })[0] || (D.SPECIES[s].evolutions || [])[0];
    sp.evolutions = nx && !sp.hatchTo ? [Object.assign(cl(std) || { kind: "standard", minLevel: 2 }, { to: nx, kind: "standard" })] : [];
    D.SPECIES[id] = sp;
    if (D.ENEMIES && D.ENEMIES[s]) { c = cl(D.ENEMIES[s]); c.id = id; c.name = NAMES[id]; c.color = COL[side][0]; c.accent = COL[side][1]; c.premium = "gold"; c.noWild = true; c.wildAs = s; D.ENEMIES[id] = c; }
    if (T.species[s]) { c = cl(T.species[s]); c.id = id; c.name = NAMES[id]; T.species[id] = c; }
    if (T.branches && i > 0) {
      br = ((T.branches[s] || []).filter(function (b) { return b.kind === "standard"; })[0]) || null;
      T.branches[id] = nx && br ? [Object.assign(cl(br), { to: nx }), Object.assign(cl(br), { to: nx, kind: "fallback", priority: 20 })] : [];
    }
  }
  for (i = 0; i < SRC.length; i++) make(SRC[i], MIDAS[i], MIDAS[i + 1] || null, i, "midas");
  for (i = 4; i < SRC.length; i++) make(SRC[i], JACKPOT[i], JACKPOT[i + 1] || null, i, "jackpot");
  var TWIN = {};
  for (i = 4; i < SRC.length; i++) { TWIN[MIDAS[i]] = JACKPOT[i]; TWIN[JACKPOT[i]] = MIDAS[i]; }
  D.LINES.gold = { egg: MIDAS[0], seedling: MIDAS[1], training: MIDAS[2], knight: MIDAS[3], baron: MIDAS[4], king: MIDAS[5], emperor: MIDAS[6] };
  D.EGGS.push({ id: "gold", name: "Gold Egg", egg: MIDAS[0], hatch: MIDAS[1], frame: "egg_gold", element: "gold", premium: "gold", siblings: ["gold"],
    sortKey: 2002, blurb: "Polished gold with a ruby set in it. Hatches into Gold Drip and grows Midas (it gilds what it hits) or Jackpot (it plays with your Drops)." });
  D.GOLD_LINE = MIDAS.concat(JACKPOT.slice(4));
  /* the form this Gold should be for its side ("midas" / "jackpot"): its own if it has no twin or is already on that side */
  D.goldForm = function (form, side) { var sp = D.SPECIES[form]; return sp && sp.family === "gold" && TWIN[form] && sp.goldSide !== side && (side === "midas" || side === "jackpot") ? TWIN[form] : form; };
})(typeof window !== "undefined" ? window : globalThis);
