/* node scripts/one-level-test.js : one level (Dec 5, Isaac: "there doesn't need to be two bars and two XPs and two levels").
 * The Base level follows the slime's level, gems give one XP, and stat growth keeps about the old pace. */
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
const sim = new mission.MissionSim({ seed: 5, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 5 });
sim.phase = "playing"; sim.time = 60; sim.skillTree = true;
A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "zima", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50 });
const p = sim.players.find(q => q.id === "local"); sim._seedSkills && sim._seedSkills(p);
let kev = 0; const em = sim.emit.bind(sim); sim.emit = e => { if (e && e.type === "keeper.level") kev++; return em(e); };
ok(D.KEEPER_LEVEL.one, "one level is on");
for (let i = 0; i < 30; i++) sim._eatOrb(p, { kind: "xp", value: 40, x: 0, y: 0 });
ok(p.level > 5 && p.keeperLevel === p.level, "the Base level is the slime's level (" + p.level + ", " + p.keeperLevel + ")");
ok(kev === 0, "no separate base level-up");
ok(p.keeperXp === p.xp && p.keeperXpNext === p.xpNext, "one XP bar");
p.level = 21; p.keeperLevel = 21; sim._oneLevel(p);
ok(sim._statLevel(p) === 11, "stat growth: one point every 2 levels (level 21 counts as 11)");
console.log(failed ? "FAILED " + failed : "ALL OK"); process.exit(failed ? 1 : 0);
