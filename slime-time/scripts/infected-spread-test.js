/* node scripts/infected-spread-test.js : an infected slime that grows big spreads it (Dec 4, Isaac: "an infected slime...
 * aggressive towards everything, and if it levels up and gets to a really big form, it can spread its disease around").
 * data.js PLAGUE.spreadFrom / spores; net/plague-sim.js _plagueSpores. And the rival is gone. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "dna", "skill-tree", "egg-lines", "branches", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
const auth = require(path.join(root, "js/net/authority.js"));
const fs = require("fs");
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const V = D.PLAGUE;
function world() {
  const sim = new mission.MissionSim({ seed: 31, hz: auth.TICK_HZ, data: D }); new auth.Authority({ sim: sim, seed: 31 });
  sim.runMode = "survival"; sim.phase = "playing"; sim.time = 200;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "brim", level: 20, hp: 1e6, maxHp: 1e6, x: 5000, y: 5000, mx: 5000, my: 5000, faint: 0, hasKeeper: true, kind: "human" });
  return sim;
}
const defs = D.ENEMIES; const S = { k: [], b: [] };
const sim0 = world(), E0 = sim0._enemies();
for (const k in E0) { const st = sim0._plagueStage(k); if (E0[k].boss) continue; if (st >= 4 && S.b.length < 3) S.b.push(k); if (st === 2 && S.k.length < 3) S.k.push(k); }
ok(V.spreadFrom >= 4, "it spreads once it's grown big (King and up)");
/* a small infected one doesn't spread by spores */
{ const sim = world(); const e = sim.spawnEnemy(S.k[0], { keepType: true, quiet: true, x: 0, y: 0 }); sim._infect(e, null);
  const w = sim.spawnEnemy(S.k[1] || S.k[0], { keepType: true, quiet: true, x: 60, y: 0 });
  for (let i = 0; i < 40; i++) sim._plagueSpores(1); ok(!w.plague, "a Knight-size infected slime puffs no spores"); }
/* a big one does */
{ const sim = world(); const e = sim.spawnEnemy(S.b[0], { keepType: true, quiet: true, x: 0, y: 0 }); sim._infect(e, null);
  const w = sim.spawnEnemy(S.k[0], { keepType: true, quiet: true, x: 70, y: 0 }); const far = sim.spawnEnemy(S.k[1] || S.k[0], { keepType: true, quiet: true, x: 900, y: 0 });
  for (let i = 0; i < 20; i++) sim._plagueSpores(1);
  ok(w.plague, "a King-size one infects the slime next to it with its spores");
  ok(!far.plague, "but not one far off");
  ok(sim.events.some(ev => ev.type === "fx" && ev.k === "spores") && sim.events.some(ev => ev.type === "plague.spread"), "the screen sees the spores and the spread"); }
/* the rival is gone */
ok(!fs.existsSync(path.join(root, "js/net/rival-sim.js")) && !D.RIVAL, "the rival is gone (Dec 4)");
{ const sim = world(); ok(!sim._updateRival && !sim._rivalNew, "no rival code in the game"); }
console.log(failed ? failed + " FAILED" : "infected-spread-test: all passed"); process.exit(failed ? 1 : 0);
