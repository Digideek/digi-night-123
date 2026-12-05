/* node scripts/burst-pause-test.js : the warp's timer waits while you pick a level-up (Dec 5, Isaac: "make sure that
 * the timer pauses while I'm in a level up screen"), alone or online, and runs on once you've picked. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "gummy-moves", "clear-moves", "gold-moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function make(coop) {
  const sim = new mission.MissionSim({ seed: 9, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 9 });
  sim.phase = "playing"; sim.time = 60; sim.skillTree = true; if (coop) sim.coop = true;
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "plub", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50, level: 3 });
  const p = sim.players.find(q => q.id === "local"); p.burst = 100;
  return { sim, A, p };
}
[false, true].forEach(coop => {
  const o = make(coop), tag = coop ? "online" : "alone";
  const r = o.A.act({ type: "burst", id: "local" });
  ok(r && r.ok !== false && o.p.burstLeft > 0, tag + ": the warp goes off (" + (o.p.burstLeft || 0).toFixed(1) + " s)");
  const t0 = o.p.burstLeft;
  o.p.xp = o.p.xpNext; o.sim._tryLevel(o.p);
  ok(o.p.choosing > 0, tag + ": a level-up opens the pick");
  for (let i = 0; i < 60; i++) o.sim._updateBurst(o.p, 0.1);
  ok(Math.abs(o.p.burstLeft - t0) < 1e-6, tag + ": six seconds on the pick and the warp still has " + o.p.burstLeft.toFixed(1) + " s");
  o.A.act({ type: "breather.end", id: "local" });
  ok(!(o.p.choosing > 0), tag + ": picked, the pick closes");
  o.sim._updateBurst(o.p, 1);
  ok(Math.abs(o.p.burstLeft - (t0 - 1)) < 1e-6, tag + ": then it runs on (" + o.p.burstLeft.toFixed(1) + " s)");
});
console.log(failed ? failed + " failed" : "burst-pause-test: all passed");
process.exit(failed ? 1 : 0);
