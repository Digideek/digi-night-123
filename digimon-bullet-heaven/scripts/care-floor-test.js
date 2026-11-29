/* node scripts/care-floor-test.js : 17z33 (Isaac). Hunger and misery never hurt or kill the partner. They slow it
 * and weaken its attacks a little at a time (data.js carePenalty) and stop at a floor: an empty belly and zero
 * happiness are as bad as it gets. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const sim = new mission.MissionSim({ seed: 7, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 7 });
sim.phase = "playing"; sim.time = 60; sim.coop = false; sim.runMode = "open"; sim._noSpawn = true;
A.join({ id: "a", kind: "host-client", hasTamer: true, form: "agumon", x: 0, y: 0, mx: 20, my: 0, level: 6 });
const p = sim.player("a"); p.hatchLeft = 0; p.form = "agumon"; p.level = 8;
const st = (f, h) => { p.fullness = f; p.happiness = h; p._statsKey = null; const s = sim._stats(p); return { spd: s.monSpeedMul, dmg: s.damageMul, cd: s.cooldownMul }; };
const full = st(100, 100), hungry = st(20, 60), empty = st(0, 60), sad = st(80, 20), miserable = st(80, 0), worst = st(0, 0), beyond = st(-40, -40);
ok(st(35, 60).spd === full.spd && st(35, 60).dmg === full.dmg, "fed and content: no penalty");
ok(hungry.spd < full.spd && empty.spd < hungry.spd && empty.dmg < hungry.dmg && empty.cd > hungry.cd, "hunger slows it and weakens its attacks, more as the belly empties");
ok(sad.spd < full.spd && miserable.spd < sad.spd && miserable.dmg < sad.dmg && miserable.cd > sad.cd, "misery does the same as happiness falls");
ok(worst.spd < empty.spd && worst.spd < miserable.spd, "both at once stack");
ok(beyond.spd === worst.spd && beyond.dmg === worst.dmg && beyond.cd === worst.cd, "and stop at a floor: it can't get worse than starving and miserable");
ok(worst.spd > 0.65 && worst.dmg > 0.7, "the floor still leaves a fighting partner (speed x" + worst.spd.toFixed(2) + ", damage x" + worst.dmg.toFixed(2) + ")");
p.fullness = 0; p.happiness = 0; const hp0 = p.hp; let seq = 1, minHp = p.hp, fell = false;
for (let t = 0; t < 10 * 60 * auth.TICK_HZ; t++) {
  A.onMessage({ type: "input", id: "a", inputs: [{ seq: seq++, x: 0, y: 0, atk: false, aim: 0 }] });
  sim.enemies.length = 0; sim.spawnAcc = {}; A.step(); minHp = Math.min(minHp, p.hp);
  if (sim.runOver || p.faint > 0) { fell = true; break; }
}
ok(!fell && minHp >= hp0 && p.fullness === 0 && p.happiness === 0, "ten minutes starving and miserable with nothing around: no health lost, never falls");
console.log(failed ? failed + " FAILED" : "care-floor-test: all passed");
process.exit(failed ? 1 : 0);
