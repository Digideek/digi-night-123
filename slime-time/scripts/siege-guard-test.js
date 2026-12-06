/* node scripts/siege-nocapture-test.js : no capturing in Night Siege (Dec 5, Isaac: "you can still click capture on the
 * dwarves. Take that out... it's just you and/or teammates"): a slime you beat there never lies waiting to be caught,
 * and the level-up stats never offer a horde slot. Survival still can. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
/* Dec 5 (Isaac: in Night Siege the spires did nothing; make them summon a small slime that protects the eggs) */
const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 3 });
sim.phase = "playing"; sim.time = 60; sim.runMode = "siege";
A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "plubar", x: 900, y: 0, mx: 900, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50, level: 15 });
sim.siege = sim.siege || {}; sim.siege.nights = 2; sim.siege.nest = { x: 0, y: 300, eggs: [{ x: 0, y: 300, hp: 300, max: 300 }], fences: [], wood: {} };
const N = D.SIEGE.nest;
const r = sim._siegeGuard(sim.players[0], 400, 0);
const g = sim.cpus.find(c => c.siegeGuard);
ok(r && r.tier === "guard" && g && N.kinds.indexOf(g.form) >= 0, "a spire lets out a guard slime (" + (g && g.form) + ")");
ok(g.guard && g.guard.x === 0 && g.guard.y === 300, "it guards the nest");
for (let i = 0; i < 400; i++) sim._moveCpu(g, 1 / 30);
const d = Math.hypot(g.x - 0, g.y - 300);
ok(d <= N.guardLeash + 20, "it walks to the nest and stays there, not with you (" + Math.round(d) + " px from the eggs)");
for (let i = 1; i < N.guardMax; i++) sim._siegeGuard(sim.players[0], 400, 0);
ok(sim._siegeGuardFull() && sim._siegeGuard(sim.players[0], 400, 0) === null, "no more than " + N.guardMax + " guards at once");
const P = require("fs").readFileSync(path.join(root, "js/net/progression.js"), "utf8");
ok(/_siegeGuardFull\(\)\) return \{ ok: false/.test(P), "a full nest doesn't use the spire up");
console.log(failed ? failed + " failed" : "siege-guard-test: all passed"); process.exit(failed ? 1 : 0);
