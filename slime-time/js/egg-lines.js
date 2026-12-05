/* Egg lines (Nov 16): an egg for every Seedling slimes in the game.
 *
 * The two hand-written lines in data.js (Plub via Plubi, Nimb via
 * Nimbi) stay as they are. Every other Sprout in the evolution tree gets
 * an egg here: an Egg species that hatches into it, and an entry in
 * DBH.EGGS for the picker. Five are open from the start; the others open
 * by defeating that Seedling in the wild (EGG_UNLOCK in data.js).
 *
 * Shell art is "egg_<seedling>" (ten patterns each, scripts/art/make_eggs.py).
 */
(function (root) {
  "use strict";
  var D = root.DBH;
  if (!D || !D.EGGS || !D.SPECIES) return;
  var TREE = D.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!TREE || !TREE.species) return;

  function nameOf(id) { return (D.SPECIES[id] && D.SPECIES[id].name) || (TREE.species[id] && TREE.species[id].name) || id; }
  function nextOf(id) {
    var list = (TREE.branches && TREE.branches[id]) || [], i;
    for (i = 0; i < list.length; i++) if (list[i].kind === "standard" && list[i].to) return list[i].to;
    return null;
  }

  var have = {}, i, ids = [], id, base = D.SPECIES.eggform_plub, next, after, blurb;
  for (i = 0; i < D.EGGS.length; i++) { have[D.EGGS[i].hatch] = 1; delete D.EGGS[i].unlockId; }   /* nothing is locked any more */
  for (id in TREE.species) if (TREE.species[id].stage === "Seedling I" && D.SPECIES[id] && !have[id]) ids.push(id);
  ids.sort(function (a, b) { return nameOf(a) < nameOf(b) ? -1 : 1; });

  for (i = 0; i < ids.length; i++) {
    id = ids[i];
    next = nextOf(id); after = next && nextOf(next);
    blurb = "Hatches into " + nameOf(id) + (next ? ", then " + nameOf(next) : "") + (after ? ", then " + nameOf(after) : "") + ".";
    D.SPECIES["eggform_" + id] = {
      id: "eggform_" + id, name: "Egg", stage: "Egg", line: id,
      color: D.SPECIES[id].color || "#c0c4d0", belly: "#f3ecd8", radius: 10,
      base: base ? JSON.parse(JSON.stringify(base.base)) : { maxHp: 70, speed: 42, magnet: 70, damage: 1 },
      startWeapon: null, eggFrame: "egg_" + id, hatchTo: id, evolutions: []
    };
    if (D.LINES) D.LINES[id] = { egg: "eggform_" + id, seedling: id, training: next || id, knight: after || next || id, baron: (after && nextOf(after)) || after || next || id };
    D.EGGS.push({ id: id, name: nameOf(id) + " Egg", egg: "eggform_" + id, hatch: id, frame: "egg_" + id, blurb: blurb });
  }
  /* five are open from the start; the rest are earned (see EGG_UNLOCK) */
  var starters = (D.EGG_UNLOCK && D.EGG_UNLOCK.starters) || ["plub", "nimb"];
  for (i = 0; i < D.EGGS.length; i++) D.EGGS[i].starter = starters.indexOf(D.EGGS[i].id) >= 0;
  D.EGGS.sort(function (a, b) { return (b.starter ? 1 : 0) - (a.starter ? 1 : 0); });
  D.EGG_LINE_COUNT = D.EGGS.length;

  /* ---- the Clear Slime (data.js CLEAR): what every run starts as, and what it can become ---- */
  var C = D.CLEAR, seedOf = D.SPECIES.plubel || D.SPECIES.plubi, pool = {}, e, s2, kn, elx, k;
  if (C && seedOf) {
    D.SPECIES[C.form] = {
      id: C.form, name: "Clear Slime", stage: "Seedling", line: C.line, color: "#dfe8f2", belly: "#ffffff", radius: seedOf.radius || 8,
      base: JSON.parse(JSON.stringify(seedOf.base)), startWeapon: "plainSpurt", evolutions: [],
      attribute: "None", type: "Slime", stageKey: "Seedling I", stageDisplay: "Seedling", clear: true
    };
    D.SPECIES[C.egg] = {
      id: C.egg, name: "Egg", stage: "Egg", line: C.line, color: "#dfe8f2", belly: "#ffffff", radius: 10,
      base: base ? JSON.parse(JSON.stringify(base.base)) : { maxHp: 70, speed: 42, magnet: 70, damage: 1 },
      startWeapon: null, eggFrame: "egg_clear", hatchTo: C.form, evolutions: []
    };
    if (D.LINES) D.LINES[C.line] = { egg: C.egg, seedling: C.form, training: C.form, knight: C.form, baron: C.form };
    /* Dec 2 (later, Isaac: "after you become an element, you unlock that egg and you can start out as that element"):
     * the Clear Egg is the one egg everybody has. The others open, for good, the first time your Clear Slime becomes
     * that line (game.js, on elem.picked). Starting from an element egg skips the clear levels; clear gets CLEAR.bonusPoints. */
    D.EGGS.unshift({ id: C.line, name: "Clear Egg", egg: C.egg, hatch: C.form, frame: "egg_clear", starter: true, clear: true,
      blurb: "Hatches into a Clear Slime. At level " + C.level + " you choose its element, get " + (C.bonusPoints || 0) + " bonus stat picks, and open that slime's egg for good." });
    D.EGG_LINE_COUNT = D.EGGS.length;
    for (i = 0; i < D.EGGS.length; i++) {
      e = D.EGGS[i]; if (e.clear) continue; s2 = nextOf(e.hatch); kn = s2 && nextOf(s2);
      if (!kn || !D.SPECIES[kn]) { k = D.LINES && D.LINES[e.id]; kn = k && k.knight; }
      if (!kn || !D.SPECIES[kn] || !D.fanElementOf) continue;
      elx = D.fanElementOf(kn);
      (pool[elx] = pool[elx] || []).push({ form: kn, egg: e.egg, line: e.id });
    }
    C.pool = pool;
    /* Dec 2 (Isaac: "just name them the elements instead of Plub or whatever"): an egg is called by its element.
     * Where an element has several eggs they are numbered: Earth Egg 1, Earth Egg 2, ... The slime inside keeps its name. */
    /* Later the same day (Isaac: "do them both"): an element's lines share ONE egg. The first of them stands for
     * the egg in the picker (siblings: every line it can hatch); the others are marked variantOf and kept out of
     * the picker, but stay real lines (the Hatchery, unlocks and saves still use them). Each gets a FLAVORS lean. */
    var FL = D.FLAVORS, eggOf = function (id) { for (var q = 0; q < D.EGGS.length; q++) if (D.EGGS[q].id === id) return D.EGGS[q]; return null; }, rep, ex;
    for (elx in pool) {
      rep = eggOf(pool[elx][0].line);
      for (k = 0; k < pool[elx].length; k++) {
        ex = eggOf(pool[elx][k].line); if (!ex) continue;
        ex.element = elx;
        ex.name = ((C.names && C.names[elx]) || elx) + " Egg";
        ex.sortKey = ["fire", "magma", "water", "ice", "earth", "poison", "wind", "lightning", "light", "dark"].indexOf(elx) * 100 + k + 1;   /* each base, then its other side */
        ex.flavor = pool[elx].length > 1 && FL ? FL.order[k % FL.order.length] : null;
        pool[elx][k].flavor = ex.flavor;
        if (k === 0) ex.siblings = pool[elx].map(function (x) { return x.line; });
        else ex.variantOf = rep.id;
      }
    }
    /* the picker lists them element by element, the Clear Egg first */
    D.EGGS.sort(function (x, y) { return (x.clear ? -1 : (x.sortKey || 9999)) - (y.clear ? -1 : (y.sortKey || 9999)); });
    C.elements = (C.order || []).filter(function (x) { return pool[x] && pool[x].length; });
  }
})(typeof window !== "undefined" ? window : globalThis);
