/* node scripts/agi-speed-test.js : AGI adds a little movement speed; Fleet Foot is the movement-speed card (Dec 5, Isaac) */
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
sim.phase = "playing"; sim.time = 10; sim.skillTree = true;
A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "zima", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50 });
const p = sim.players[0];
const base = sim._stats(p).speedMul;
sim._attrs(p); p.attrs.agi = 21; p._statsKey = null;
const fast = sim._stats(p).speedMul;
ok(Math.abs(fast / base - (1 + 20 * D.STAT_PICKS.agiSpeed)) < 0.001, "20 more AGI: +" + Math.round((fast / base - 1) * 100) + "% movement speed");
p.attrs.agi = 200; p._statsKey = null;
ok(Math.abs(sim._stats(p).speedMul / base - (1 + D.STAT_PICKS.agiSpeedMax)) < 0.001, "capped at +" + D.STAT_PICKS.agiSpeedMax * 100 + "%");
const SK = D.SKILLS;
ok(SK.PASSIVE_BY.fl && /movement speed/.test(SK.PASSIVE_BY.fl.text), "Fleet Foot, a card for movement speed: " + SK.PASSIVE_BY.fl.text);
p.attrs.agi = 1; p._statsKey = null; p.skills = p.skills || {}; p.skills.fl = 3; p._statsKey = null;
ok(Math.abs(sim._stats(p).speedMul / base - (1 + 3 * SK.PASSIVE_BY.fl.per)) < 0.01, "Fleet Foot at 3: +" + Math.round(3 * SK.PASSIVE_BY.fl.per * 100) + "%");
console.log(failed ? "FAILED " + failed : "ALL OK"); process.exit(failed ? 1 : 0);
