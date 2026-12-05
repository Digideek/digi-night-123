/* Slime Time — the biome lords (Dec 4, Isaac: "a unique biome boss that you can't play as... cool and scary"). Each
 * biome's lair holds its own lord, drawn by scripts/art/slimes/lords/lords_build.py. A lord still fights with the
 * numbers of a native of its land (mission-sim.js _updateLords picks one, by the year); it only LOOKS like its lord
 * (e.look). Never wild, never playable, never in an egg. Load after biomes.js. */
(function (root) {
  var D = root.DBH, T = root.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!D) return;
  var LOOKS = {
    plains:  { id: "lordplains",  name: "Gorgemaw",    color: "#2ea464" },
    forest:  { id: "lordforest",  name: "Rootwarden",  color: "#7ad23c" },
    desert:  { id: "lorddesert",  name: "Sunscour",    color: "#cfa060" },
    snow:    { id: "lordsnow",    name: "Rimefang",    color: "#8cc0ec" },
    swamp:   { id: "lordswamp",   name: "Bogmother",   color: "#62407e" },
    volcano: { id: "lordvolcano", name: "Cinderhorn",  color: "#ff7a2a" },
    circuit: { id: "lordcircuit", name: "Overclock",   color: "#e03040" },
    glitch:  { id: "lordgloom",   name: "Hollow King", color: "#6a3aa8" }
  };
  D.LORD_LOOKS = LOOKS;
  D.lordName = function (look) { var k; for (k in LOOKS) if (LOOKS[k].id === look) return LOOKS[k].name; return null; };
  if (!D.ENEMIES || !T || !T.species) return;
  var base = D.ENEMIES.muboom ? "muboom" : Object.keys(D.ENEMIES).filter(function (k) { return D.ENEMIES[k].stageDisplay === "Full (King)" && !D.ENEMIES[k].boss; })[0];
  if (!base) return;
  Object.keys(LOOKS).forEach(function (b) {
    var L = LOOKS[b], e;
    if (D.ENEMIES[L.id]) return;
    e = JSON.parse(JSON.stringify(D.ENEMIES[base]));
    e.id = L.id; e.name = L.name; e.color = L.color; e.noWild = true; e.wildAs = base; e.hidden = true; e.lordOf = b;
    D.ENEMIES[L.id] = e;
    if (T.species[base]) { var s = JSON.parse(JSON.stringify(T.species[base])); s.id = L.id; s.name = L.name; T.species[L.id] = s; }
    if (T.branches) T.branches[L.id] = [];
  });
})(typeof window !== "undefined" ? window : globalThis);
