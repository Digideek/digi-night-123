/* node scripts/sky-test.js : the weather and the season power up their elements (Dec 4, Isaac: "lightning affects
 * lightning, rain affects water, winter helps ice, summer helps fire") */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "egg-lines", "branches", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const B = D.weather.elementBoost;
ok(B("lightning", "storm", "spring").mul === 1.3, "a thunderstorm: lightning slimes +30%");
ok(B("water", "rain", "spring").mul === 1.25 && B("water", "storm", "spring").mul === 1.25, "rain (and the storm's rain): water slimes +25%");
ok(B("ice", "clear", "winter").mul === 1.25, "winter: ice slimes +25%");
ok(B("fire", "clear", "summer").mul === 1.25 && B("magma", "clear", "summer").mul === 1.25, "summer: fire and magma slimes +25%");
ok(B("fire", "rain", "spring").mul === 1 && B("earth", "storm", "winter").mul === 1, "nothing for anyone else");
ok(Math.abs(B("water", "rain", "summer").mul - 1.25) < 1e-9 && B("fire", "storm", "summer").why === "summer", "it says why");
/* in the fight: a water slime's hit in the rain is a quarter harder */
const sim = new mission.MissionSim({ seed: 3, hz: 20, data: D });
sim.time = 10; const own = { id: "x", form: "zimar" };
sim.weather = { id: "clear" }; const m0 = sim._skyMul(own);
own._sky = null; sim.weather = { id: "rain" }; const m1 = sim._skyMul(own);
ok(m0 === 1 && m1 === 1.25, "in the fight: a water slime hits 25% harder once it rains (" + m0 + " then " + m1 + ")");
console.log(failed ? failed + " FAILED" : "sky-test: all passed"); process.exit(failed ? 1 : 0);
