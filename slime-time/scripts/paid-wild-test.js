/* node scripts/paid-wild-test.js : the paid lines (gold, gummy, metal) never turn up in the wild (Dec 4, Isaac) */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "egg-lines", "branches", "gummy-line", "gold-line", "metal-line", "biomes", "weather", "seasons", "stage-waves"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
try { require(path.join(root, "js/net/nest-sim.js")); } catch (e) {}
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const paid = Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].premium);
ok(paid.length >= 24, paid.length + " paid slimes known");
ok(paid.every(k => !D.biomes.homeOf(k)), "none of them is a native of any land");
const sim = new mission.MissionSim({ seed: 4, hz: 20, data: D }); sim.phase = "playing";
const e1 = sim.spawnEnemy("steelo", { x: 0, y: 0, keepType: true }), e2 = sim.spawnEnemy("goldenmajesty", { x: 0, y: 0, boss: true }), e3 = sim.spawnEnemy("gelcube", { x: 0, y: 0 });
ok([e1, e2, e3].every(e => e && !D.ENEMIES[e.type].premium), "asked for as wild ones (even a boss), they come as the plain slime they were made from: " + [e1, e2, e3].map(e => e && e.type).join(", "));
if (sim._nestType) {
  sim._startZone = () => 0;
  const wave = { rates: {} }; for (const k in D.ENEMIES) if (!D.ENEMIES[k].boss) wave.rates[k] = 1;
  let bad = 0; for (const b of ["desert", "plains", "forest", "snow", "volcano", "swamp", "circuit", "glitch"]) for (let i = 0; i < 300; i++) { const t = sim._nestType(b, "herd", wave, b + i, 0, 0); if (t && D.ENEMIES[t] && D.ENEMIES[t].premium) bad++; }
  ok(bad === 0, "2,400 nest picks across every land: no paid slime (" + bad + ")");
}
console.log(failed ? failed + " FAILED" : "paid-wild-test: all passed"); process.exit(failed ? 1 : 0);
