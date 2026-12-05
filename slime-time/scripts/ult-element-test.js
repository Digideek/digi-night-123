/* node scripts/ult-element-test.js : every Emperor's ultimate is its element's own (Dec 3, Isaac: "different for poison,
 * fire, magma... look different, do something different, leave lasting marks... new ones for jelly, gold and metal") */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "egg-lines", "branches", "gummy-line", "gold-line", "metal-line"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const E = D.ELEM_ULT, els = Object.keys(E);
ok(els.length === 13 && ["fire", "magma", "water", "ice", "earth", "poison", "wind", "lightning", "light", "dark", "gummy", "gold", "metal"].every(k => E[k]), "13 element ultimates, gummy, gold and metal included");
ok(new Set(els.map(k => E[k].name)).size === 13, "each has its own name");
ok(new Set(els.map(k => E[k].mark && E[k].mark.k)).size === 13, "each leaves its own mark on the map");
ok(new Set(els.map(k => E[k].pat + "|" + E[k].shape.k + "|" + E[k].pop)).size === 13, "each goes off its own way (pattern, ground and particles)");
const emps = Object.keys(D.SPECIES).filter(id => D.SPECIES[id].stage === "Emperor");
const bad = emps.filter(id => { const U = D.emperorUltimate(id); return !U || !U.el || !E[U.el] || U.name !== E[U.el].name; });
ok(!bad.length, emps.length + " Emperors each fire their element's ultimate" + (bad.length ? " (not: " + bad.join(", ") + ")" : ""));
/* every one goes off in the sim without trouble, and leaves its zone / patches / loot */
const ids = Object.keys(D.ENEMIES).filter(k => !D.ENEMIES[k].boss).slice(0, 4);
for (const el of els) {
  const form = emps.find(id => { const U = D.emperorUltimate(id); return U && U.el === el; });
  if (!form) { ok(false, el + ": an Emperor to test it on"); continue; }
  const sim = new mission.MissionSim({ seed: 7, hz: 20, data: D });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const p = sim.players[0];
  Object.assign(p, { form: form, hp: 900, maxHp: 900, x: 0, y: 0, mx: 0, my: 0, faint: 0, downed: false, hasKeeper: true, kind: "human", weapons: [{ id: D.movePool(form).primary, level: 1, cd: 0 }], burst: 100 });
  for (let i = 0; i < 12; i++) sim.spawnEnemy(ids[i % ids.length], { x: Math.cos(i) * 120, y: Math.sin(i) * 120, keepType: true });
  let err = null, r;
  try { r = sim.startBurst(p); for (let i = 0; i < 80; i++) sim._updateUlts(0.05); } catch (e) { err = e.message; }
  const killed = sim.enemies.filter(e => e.dead || !(e.hp > 0) || (e.st && e.st.freeze && e.st.freeze.t > 0)).length;
  ok(!err && r && r.ok && killed > 0, el + ": " + E[el].name + " goes off and hits (" + killed + " down or frozen)" + (err ? " ERR " + err : ""));
}
console.log(failed ? failed + " FAILED" : "ult-element-test: all passed"); process.exit(failed ? 1 : 0);
