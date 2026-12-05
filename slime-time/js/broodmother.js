/* Slime Time — the Brood Mother (Dec 4, Isaac): the Blight Fall's own boss (net/event-sim.js), drawn by
 * scripts/art/slimes/lords/broodmother.py. Built on a swamp King's numbers (the event makes her far tougher); never
 * wild, never playable, never in an egg. Load after biomes.js. */
(function (root) {
  var D = root.DBH, T = root.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!D || !D.ENEMIES || !T || !T.species || D.ENEMIES.broodmother) return;
  var base = "muboom";
  if (!D.ENEMIES[base]) base = Object.keys(D.ENEMIES).filter(function (k) { return D.ENEMIES[k].stageDisplay === "Full (King)" && !D.ENEMIES[k].boss; })[0];
  if (!base) return;
  var e = JSON.parse(JSON.stringify(D.ENEMIES[base]));
  e.id = "broodmother"; e.name = "Brood Mother"; e.color = "#5a2a7a"; e.accent = "#b4f43c"; e.noWild = true; e.wildAs = base; e.hidden = true;
  e.attribute = "Plague";
  D.ENEMIES.broodmother = e;
  if (T.species[base]) { var s = JSON.parse(JSON.stringify(T.species[base])); s.id = "broodmother"; s.name = "Brood Mother"; s.attribute = "Plague"; T.species.broodmother = s; }
  if (T.branches) T.branches.broodmother = [];
})(typeof window !== "undefined" ? window : globalThis);
