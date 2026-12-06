/* node scripts/goo-speed-test.js : sliding on your own goo trail (Dec 5, Isaac: "when you go over your own slime, you'll
 * go faster"). */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "up-atlas-index", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const sim = new mission.MissionSim({ seed: 2, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 2 });
sim.phase = "playing"; sim.time = 10;
A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "zima", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50 });
const p = sim.players[0], dt = 1 / 30;
sim._slide = (x, y, dx, dy) => ({ x: x + dx, y: y + dy });     /* open ground */
function walk(ix, secs) { const x0 = p.x, y0 = p.y; let n = Math.round(secs / dt), on = 0; for (let i = 0; i < n; i++) { sim.time += dt; sim._moveKeeper(p, { x: ix, y: 0 }, dt); if (p.onGoo) on++; } return { d: Math.hypot(p.x - x0, p.y - y0), on: on / n }; }
const fresh = walk(1, 1.5);
ok(fresh.on === 0, "on fresh ground: normal speed");
const back = walk(-1, 1.0);
ok(back.on > 0.6, "back along its own trail: on the goo (" + Math.round(back.on * 100) + "%)");
ok(back.d / 1.0 > fresh.d / 1.5 * 1.15, "and faster (" + D.GOO_SPEED.mul + "x once on the goo (" + Math.round(back.d) + " px in 1 s vs " + Math.round(fresh.d / 1.5) + ")");
sim.time += D.GOO_SPEED.maxAge + 1;
const old = walk(1, 0.5);
ok(old.on === 0, "the trail dries after " + D.GOO_SPEED.maxAge + " s: no boost");
const O = require("fs").readFileSync(path.join(root, "js/net/online.js"), "utf8");
ok(/GOO_SPEED/.test(O), "an online guest's own screen predicts the same boost");
console.log(failed ? "FAILED " + failed : "ALL OK"); process.exit(failed ? 1 : 0);
