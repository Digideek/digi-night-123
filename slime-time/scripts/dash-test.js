/* node scripts/dash-test.js : a small dash (Dec 5, Isaac: "make a small dash, shift on PC") */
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
const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 3 });
sim.phase = "playing"; sim.time = 60;
A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "plubar", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50, level: 5 });
const p = sim.players[0], dt = 1 / 30;
function walk(n, inp) { for (let i = 0; i < n; i++) sim._moveKeeper(p, inp, dt); }
const x0 = p.x; walk(6, { x: 1, y: 0 }); const plain = p.x - x0;
const x1 = p.x; const r = A.act({ type: "dash", id: "local", dx: 1, dy: 0 }); walk(6, { x: 1, y: 0 }); const dashed = p.x - x1;
ok(r.ok && dashed > plain * 1.8, "a dash goes much further (" + Math.round(dashed) + " vs " + Math.round(plain) + " px in 0.2 s)");
ok(dashed - plain < 110, "but only a small one (" + Math.round(dashed - plain) + " px extra)");
ok(!A.act({ type: "dash", id: "local", dx: 1, dy: 0 }).ok, "not again right away");
walk(Math.ceil(D.DASH.cd / dt) + 1, null);
const y0 = p.y; ok(A.act({ type: "dash", id: "local", dx: 0, dy: 0 }).ok, "ready again after the cooldown"); p.aim = Math.PI / 2;
const I = require("fs").readFileSync(path.join(root, "js/input.js"), "utf8");
ok(/dash: 1/.test(require("fs").readFileSync(path.join(root, "js/net/online.js"), "utf8")), "a guest online can dash too");
ok(/k === "Shift" && !e\.repeat\) emit\("dash"\)/.test(I), "Shift dashes on PC");
console.log(failed ? failed + " failed" : "dash-test: all passed"); process.exit(failed ? 1 : 0);
