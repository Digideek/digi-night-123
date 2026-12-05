/* Slime Time — the Gummy slime line (Dec 3, Isaac: "Yes, I want it put in... a gummy egg... see through ish... a gummy
 * shine"). Paid, like Metal (premium.js): a silhouette marked PAID in the egg picker until it's bought; /gummyslime
 * tries it.
 *
 *   Gummy Egg -> Gel Drop -> Gel Bud -> Gel Cube -> then its side:
 *      Sweet: Boba Cube -> Lava Jelly -> Melon Medley
 *      Sour:  Lime Fizz -> Sour Galaxy -> Sour Snowstorm
 *
 * The side is the first fork of its move fan (gummy-moves.js), picked at Job Lv 10. A Gel Cube grows into the Boba
 * Cube; the moment a Gummy takes a Sour move, whatever stage it is turns into that stage of the Sour line (mission-sim.js
 * _gummyTurn), and it grows on up the Sour line from there. Its slimes are drawn by
 * scripts/art/slimes/gummy/gummy_line.py (24 resting frames, 40 a hop: it wobbles more than any other slime). It is
 * the crowd slime (data.js HORDE.crowd). Its slimes never turn up in the wild. The numbers each stage needs to morph
 * are the Fire Egg's (the Plub line's). Load after branches.js. */
(function (root) {
  var D = root.DBH, T = root.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!D || !D.SPECIES || !D.LINES || !D.EGGS || !T || !T.species || D.LINES.gummy) return;
  var SRC = ["eggform_plub", "plubi", "plubel", "plub", "plubar", "pluboom", "plubomar"];
  var SWEET = ["eggform_geldrop", "geldrop", "gelbud", "gelcube", "bobacube", "lavajelly", "melonmedley"];
  var SOUR = [null, null, null, null, "limefizz", "sourgalaxy", "sourstorm"];
  var NAMES = { eggform_geldrop: "Egg", geldrop: "Gel Drop", gelbud: "Gel Bud", gelcube: "Gel Cube", bobacube: "Boba Cube", lavajelly: "Lava Jelly", melonmedley: "Melon Medley",
    limefizz: "Lime Fizz", sourgalaxy: "Sour Galaxy", sourstorm: "Sour Snowstorm" };
  var COL = { sweet: ["#ff9ab8", "#ffd0dc"], sour: ["#7ae04a", "#d8ff90"] };
  var i;
  function cl(o) { return o ? JSON.parse(JSON.stringify(o)) : o; }
  for (i = 0; i < SRC.length; i++) if (!D.SPECIES[SRC[i]]) return;
  function make(s, id, nx, i, side) {
    var sp = cl(D.SPECIES[s]), c, br, std;
    sp.id = id; sp.name = NAMES[id]; sp.line = "gummy"; sp.family = "gummy"; sp.premium = "gummy"; sp.gummySide = side; sp.color = COL[side][0]; sp.belly = COL[side][1];
    delete sp.signatureWeapon; delete sp.starter; delete sp.unlock;
    if (sp.hatchTo) { sp.hatchTo = "geldrop"; sp.eggFrame = "egg_gummy"; }
    else sp.startWeapon = "plainSpurt";
    std = (D.SPECIES[s].evolutions || []).filter(function (e) { return e.kind === "standard"; })[0] || (D.SPECIES[s].evolutions || [])[0];
    sp.evolutions = nx && !sp.hatchTo ? [Object.assign(cl(std) || { kind: "standard", minLevel: 2 }, { to: nx, kind: "standard" })] : [];
    D.SPECIES[id] = sp;
    if (D.ENEMIES && D.ENEMIES[s]) { c = cl(D.ENEMIES[s]); c.id = id; c.name = NAMES[id]; c.color = COL[side][0]; c.accent = COL[side][1]; c.premium = "gummy"; c.noWild = true; c.wildAs = s; D.ENEMIES[id] = c; }
    if (T.species[s]) { c = cl(T.species[s]); c.id = id; c.name = NAMES[id]; T.species[id] = c; }
    if (T.branches && i > 0) {
      br = ((T.branches[s] || []).filter(function (b) { return b.kind === "standard"; })[0]) || null;
      T.branches[id] = nx && br ? [Object.assign(cl(br), { to: nx }), Object.assign(cl(br), { to: nx, kind: "fallback", priority: 20 })] : [];
    }
  }
  for (i = 0; i < SRC.length; i++) make(SRC[i], SWEET[i], SWEET[i + 1] || null, i, "sweet");
  for (i = 4; i < SRC.length; i++) make(SRC[i], SOUR[i], SOUR[i + 1] || null, i, "sour");
  /* each side's stage and its twin on the other side */
  var TWIN = {};
  for (i = 4; i < SRC.length; i++) { TWIN[SWEET[i]] = SOUR[i]; TWIN[SOUR[i]] = SWEET[i]; }
  D.LINES.gummy = { egg: SWEET[0], seedling: SWEET[1], training: SWEET[2], knight: SWEET[3], baron: SWEET[4], king: SWEET[5], emperor: SWEET[6] };
  D.EGGS.push({ id: "gummy", name: "Gummy Egg", egg: SWEET[0], hatch: SWEET[1], frame: "egg_gummy", element: "gummy", premium: "gummy", siblings: ["gummy"],
    seedCore: true, sortKey: 2001, blurb: "See-through gel. Hatches into Gel Drop and grows Sweet (it looks after its horde) or Sour (it fights). The crowd slime." });
  D.GUMMY_LINE = SWEET.concat(SOUR.slice(4));
  /* the form this Gummy should be for its side ("sweet" / "sour"): its own if it has no twin or is already on that side */
  D.gummyForm = function (form, side) { var sp = D.SPECIES[form]; return sp && sp.family === "gummy" && TWIN[form] && sp.gummySide !== side && (side === "sweet" || side === "sour") ? TWIN[form] : form; };
})(typeof window !== "undefined" ? window : globalThis);
