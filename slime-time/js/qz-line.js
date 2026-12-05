/* Slime Time — qz forms (Dec 4). Design notes are kept outside the game folder (private-art/NOTES.md). Load after gold-line.js. */
(function (root) {
  var D = root.DBH, T = root.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!D || !D.SPECIES || !T || !T.species || D.QZ) return;
  var FORMS = [["a", "Pure"], ["b", "Rising"], ["c", "Veined"], ["d", "Crowned"], ["e", "Spired"], ["f", "Starlit"]];
  var COLS = [["Amethyst", "#b98ae8", "#e2c8ff"], ["Clear Quartz", "#d8ecff", "#f4fbff"], ["Rose Quartz", "#f2b9c8", "#ffe2ea"],
              ["Citrine", "#f0bf3c", "#ffe7a0"], ["Emerald", "#3fcf86", "#9cf2c3"], ["Sapphire", "#4f8be8", "#9cc6ff"]];
  var ref = "plubomar";
  if (!D.SPECIES[ref]) return;
  /* an average final form's numbers, 5% lower for health and damage */
  var n = 0, hp = 0, dmg = 0, spd = 0, mag = 0, k, sp;
  for (k in D.SPECIES) { sp = D.SPECIES[k]; if (sp && sp.stage === "Emperor" && sp.base && !sp.premium) { n++; hp += sp.base.maxHp || 0; dmg += sp.base.damage || 1; spd += sp.base.speed || 150; mag += sp.base.magnet || 100; } }
  var base = n ? { maxHp: Math.round(hp / n * 0.95), damage: Math.round(dmg / n * 0.95 * 100) / 100, speed: Math.round(spd / n), magnet: Math.round(mag / n) } : JSON.parse(JSON.stringify(D.SPECIES[ref].base));
  function cl(o) { return o ? JSON.parse(JSON.stringify(o)) : o; }
  var ids = [];
  FORMS.forEach(function (f) {
    COLS.forEach(function (c, ci) {
      var id = "qz" + f[0] + (ci + 1), name = f[1] + " " + c[0], e;
      D.SPECIES[id] = { id: id, name: name, stage: "Emperor", color: c[1], belly: c[2], radius: 26, base: cl(base), evolutions: [],
        line: "qz", family: "qz", qz: f[0] + (ci + 1), clear: true, hidden: true, noWild: true };
      if (T.species[ref]) { e = cl(T.species[ref]); e.id = id; e.name = name; e.attribute = "Pure"; e.type = "Slime"; T.species[id] = e; }
      if (T.branches) T.branches[id] = [];
      if (D.ENEMIES && D.ENEMIES[ref]) { e = cl(D.ENEMIES[ref]); e.id = id; e.name = name; e.color = c[1]; e.accent = c[2]; e.noWild = true; e.wildAs = ref; e.hidden = true; D.ENEMIES[id] = e; }
      ids.push(id);
    });
  });
  D.QZ = {
    ids: ids,
    level: 25, runTime: 0,          /* Dec 4 (Isaac): no time wait, it turns the moment it reaches level 25 */
    reflect: { base: 0.08, perLuk: 0.0017, max: 0.25, dmgBase: 0.5, perInt: 0.005, dmgMax: 1.0 },
    is: function (id) { return !!(id && D.SPECIES[id] && D.SPECIES[id].qz); },
    /* each of the 36 looks equally likely */
    pick: function (rnd) { return ids[Math.floor((rnd || Math.random)() * ids.length) % ids.length]; }
  };
})(typeof window !== "undefined" ? window : globalThis);
