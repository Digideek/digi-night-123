/* Slime Time — the Metal slime line (Dec 3, Isaac: "implement that metal slime, but put it behind a paywall...
 * silhouette it... if I press enter slash metal slime, I can try it").
 *
 *   Metal Egg -> Chrome Drop -> Plated Drop -> Steel Slime -> Iron Hauler -> Rust Engine -> Quad Exhaust
 *
 * Metal is the first element you buy (premium.js). Its six slimes are drawn by scripts/art/slimes/metal_line.py,
 * its moves are metal-moves.js (Exhaust or Rust at the first fork), its stats data.js ELEMENT_STATS.metal (the
 * toughest, and slow). It plays differently, never better. Its slimes never turn up in the wild, and there is no
 * split at the Baron (the fan's first fork is its split).
 * The numbers each stage needs to morph are the Fire Egg's (the Plub line's). Load after branches.js. */
(function (root) {
  var D = root.DBH, T = root.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!D || !D.SPECIES || !D.LINES || !D.EGGS || !T || !T.species || D.LINES.metal) return;
  var SRC = ["eggform_plub", "plubi", "plubel", "plub", "plubar", "pluboom", "plubomar"];
  var IDS = ["eggform_chromi", "chromi", "platel", "steelo", "ironhaul", "rustking", "quadex"];
  var NAMES = ["Egg", "Chrome Drop", "Plated Drop", "Steel Slime", "Iron Hauler", "Rust Engine", "Quad Exhaust"];
  var i, s, id, sp, c, br, std, nx;
  function cl(o) { return o ? JSON.parse(JSON.stringify(o)) : o; }
  for (i = 0; i < SRC.length; i++) if (!D.SPECIES[SRC[i]]) return;
  for (i = 0; i < IDS.length; i++) {
    s = SRC[i]; id = IDS[i]; nx = IDS[i + 1] || null;
    sp = cl(D.SPECIES[s]);
    sp.id = id; sp.name = NAMES[i]; sp.line = "metal"; sp.family = "metal"; sp.premium = "metal"; sp.color = "#68728a"; sp.belly = "#a6b0c2";
    delete sp.signatureWeapon; delete sp.starter; delete sp.unlock;
    if (sp.hatchTo) { sp.hatchTo = "chromi"; sp.eggFrame = "egg_metal"; }
    else sp.startWeapon = "plainSpurt";
    /* one way on: the next of its own line, when the Fire Egg's would morph */
    std = (D.SPECIES[s].evolutions || []).filter(function (e) { return e.kind === "standard"; })[0] || (D.SPECIES[s].evolutions || [])[0];
    sp.evolutions = nx && !sp.hatchTo ? [Object.assign(cl(std) || { kind: "standard", minLevel: 2 }, { to: nx, kind: "standard" })] : [];
    D.SPECIES[id] = sp;
    if (D.ENEMIES && D.ENEMIES[s]) { c = cl(D.ENEMIES[s]); c.id = id; c.name = NAMES[i]; c.color = "#68728a"; c.accent = "#a6b0c2"; c.premium = "metal"; c.noWild = true; c.wildAs = s; D.ENEMIES[id] = c; }
    if (T.species[s]) { c = cl(T.species[s]); c.id = id; c.name = NAMES[i]; T.species[id] = c; }
    if (T.branches && i > 0) {
      br = ((T.branches[s] || []).filter(function (b) { return b.kind === "standard"; })[0]) || null;
      T.branches[id] = nx && br ? [Object.assign(cl(br), { to: nx }), Object.assign(cl(br), { to: nx, kind: "fallback", priority: 20 })] : [];
    }
  }
  D.LINES.metal = { egg: IDS[0], seedling: IDS[1], training: IDS[2], knight: IDS[3], baron: IDS[4], king: IDS[5], emperor: IDS[6] };
  D.EGGS.push({ id: "metal", name: "Metal Egg", egg: IDS[0], hatch: IDS[1], frame: "egg_metal", element: "metal", premium: "metal", siblings: ["metal"],
    sortKey: 2000, blurb: "Riveted steel. Hatches into Chrome Drop, then Plated Drop, then Steel Slime, and grows into Quad Exhaust." });
  D.METAL_LINE = IDS;
})(typeof window !== "undefined" ? window : globalThis);
