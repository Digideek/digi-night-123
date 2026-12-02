/* node scripts/curse-test.js : 17z33 (Isaac). Curses: optional run modifiers that only make the run harder,
 * for a bigger rank-XP and Goo Coin pay. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.localStorage = { _s: {}, getItem(k) { return this._s[k] == null ? null : this._s[k]; }, setItem(k, v) { this._s[k] = String(v); } };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
require(path.join(root, "js/curses.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function fresh(curses) {
  const sim = new mission.MissionSim({ seed: 9, hz: auth.TICK_HZ, data: D }); const a = new auth.Authority({ sim: sim, seed: 9 });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "plub", level: 5, hp: 100, maxHp: 100, x: 0, y: 0, mx: 20, my: 0, hasKeeper: true, kind: "human", faint: 0, fullness: 80 });
  sim.setCurses(curses);
  return { sim, a };
}
const type = Object.keys(D.ENEMIES).find(k => !D.ENEMIES[k].boss && D.ENEMIES[k].stageDisplay === "Young (Knight)");
const A = fresh(null), B = fresh(["swift", "tough", "fierce", "glass", "hungry", "nofarm", "closed", "bogus"]);
ok(A.sim.curses === null, "no curses by default");
ok(B.sim.curses.length === 7 && B.sim.curses.indexOf("bogus") < 0, "unknown curses are dropped");
const ea = A.sim.spawnEnemy(type, { x: 300, y: 0, keepType: true }), eb = B.sim.spawnEnemy(type, { x: 300, y: 0, keepType: true });
ok(eb.maxHp > ea.maxHp * 1.35, "Thick Hides: more health (" + Math.round(ea.maxHp) + " -> " + Math.round(eb.maxHp) + ")");
ok(eb.spdMul >= ea.spdMul * 1.24, "Swift Foes: faster");
ok(eb.dmgMul >= ea.dmgMul * 1.29, "Sharp Fangs: harder hits");
const sa = A.sim._stats(A.sim.players[0]), sb = B.sim._stats(B.sim.players[0]);
ok(sa && sb && sb.allyMaxHp < sa.allyMaxHp * 0.75, "Glass Partner: less max health");
const s2 = B.sim._stats(B.sim.players[0]); ok(s2.allyMaxHp === sb.allyMaxHp, "Glass applies once (cached stats)");
A.sim._updateCare(A.sim.players[0], 10); B.sim._updateCare(B.sim.players[0], 10);
ok(80 - B.sim.players[0].fullness > (80 - A.sim.players[0].fullness) * 1.9, "Bottomless Belly: hunger twice as fast");
const fr = B.a.progression ? B.a.progression.act({ type: "farm.enter", id: "local" }) : null;
ok(fr && !fr.ok && /closed/.test(fr.reason), "No Ranch: the ranch says no");
B.sim.time = 1000; B.sim._updateMerchant(); ok(!B.sim.merchant, "Closed Shop: no merchant");
ok(B.sim.snapshot(true).curses.length === 7 && A.sim.snapshot(true).curses === null, "curses ride in the snapshot");
/* the pay */
ok(Math.abs(D.curses.bonus(["swift", "nofarm"]) - 0.4) < 1e-9, "bonus adds up");
ok(D.curses.forRun("versus") === null && D.curses.forRun("duel") === null, "never in Versus or a Duel");
D.curses.set(["glass"]); ok(D.curses.forRun("open")[0] === "glass", "picks are remembered for the next run");
console.log(failed ? failed + " FAILED" : "curse-test: all ok");
process.exit(failed ? 1 : 0);
