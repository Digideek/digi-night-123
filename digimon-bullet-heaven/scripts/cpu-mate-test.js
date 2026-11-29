/* node scripts/cpu-mate-test.js : 17z33 (Isaac). A CPU teammate in Night Siege shot fireballs at nothing all the time,
 * ran up against water after enemies far away and fired at things out of its reach. Now it only fires at something
 * in reach, only notices enemies near it or near you, gives up on one it can't get to, and stays close to you. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function fresh() {
  const sim = new mission.MissionSim({ seed: 5, hz: auth.TICK_HZ, data: D }); new auth.Authority({ sim: sim, seed: 5 });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "agumon", level: 5, hp: 100, maxHp: 100, x: 0, y: 0, mx: 20, my: 0, hasTamer: true, kind: "human" });
  sim.cpus = []; sim.addCpu({ form: "agumon", x: 60, y: 0, weapon: { id: "pepperBreath", level: 1, cd: 0 } });
  sim.enemies = []; sim.bullets = []; sim.arcs = [];
  return sim;
}
function mk(sim, x, y) { const e = { _id: Math.random(), type: "numemon", x, y, hp: 1e6, maxHp: 1e6, radius: 12, flash: 0, hitCd: 0, hitCdM: 0 }; sim.enemies.push(e); return e; }
const shots = sim => sim.bullets.filter(b => String(b.ownerId).startsWith("cpu")).length + sim.arcs.filter(a => String(a.ownerId).startsWith("cpu")).length;
function run(sim, secs, fn) { let fired = 0; for (let t = 0; t < secs; t += 0.05) { sim.time += 0.05; sim.bullets = []; sim.arcs = []; sim._moveCpu(sim.cpus[0], 0.05); fired += shots(sim); if (fn) fn(); } return fired; }

/* nothing around */
let sim = fresh();
ok(run(sim, 10) === 0, "with nothing around it doesn't attack at all (10 s, no shots)");
/* something far off, out of reach */
sim = fresh(); const far = mk(sim, 900, 0);
const firedFar = run(sim, 8);
const c = sim.cpus[0];
ok(firedFar === 0, "an enemy 900 px away: no shots at it");
ok(Math.hypot(c.x - 20, c.y) < 200, "and it stays with you instead of running off after it (" + Math.round(Math.hypot(c.x - 20, c.y)) + " px from you)");
/* something in reach */
sim = fresh(); mk(sim, 200, 0);
ok(run(sim, 4) > 0, "an enemy 140 px from it: it attacks");
/* coming closer from just out of reach: walks up, then fires */
sim = fresh(); mk(sim, 380, 0);
let firstShotAt = null, t0 = 0; run(sim, 8, () => { t0 += 0.05; if (firstShotAt == null && shots(sim)) firstShotAt = Math.round(Math.hypot(sim.cpus[0].x - 380, sim.cpus[0].y)); });
ok(firstShotAt != null && firstShotAt <= 260 + 12, "an enemy just in sight but out of reach: it closes in and only fires once in reach (" + firstShotAt + " px)");
/* can't get to it: water in the way */
sim = fresh(); const across = mk(sim, 395, 0);
sim._slide = (x, y, dx, dy) => ({ x: Math.min(x + dx, 100), y: y + dy });   /* a river at x = 100: from the bank it's still 295 px off */
const firedAcross = run(sim, 5);
ok(firedAcross === 0, "an enemy across water out of its reach: no shots at it");
ok((sim.cpus[0].skip || {})[across._id] > sim.time - 1, "and after a moment pushing at the bank it gives up on that one for a while");
const backX = sim.cpus[0].x; run(sim, 3);
ok(sim.cpus[0].x <= backX + 1, "instead of standing against the water it goes back toward you");
console.log(failed ? `\n${failed} FAILED` : "\nall ok"); process.exit(failed ? 1 : 0);
