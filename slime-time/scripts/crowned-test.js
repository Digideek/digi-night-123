/* node scripts/crowned-test.js : Crowned slimes (data.js CROWNED, mission-sim.js _updateCrowned): a really big
 * slime with a crown that roams the land as a mini boss */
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
const C = D.CROWNED;
function world() {
  const sim = new mission.MissionSim({ seed: 5, hz: auth.TICK_HZ, data: D }); new auth.Authority({ sim: sim, seed: 5 });
  sim.phase = "playing"; sim.time = C.firstAt + 1;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const p = sim.players[0];
  Object.assign(p, { form: "plubar", level: 20, hp: 5000, maxHp: 5000, x: 3000, y: 3000, mx: 3000, my: 3000, facing: 1, faint: 0, downed: false, hasKeeper: true, kind: "human", moving: false, skills: {}, burst: 0, budInvuln: 0 });
  sim._startZone = null;
  return { sim, p };
}
const take = sim => { const ev = []; while (sim.events.length) ev.push(sim.events.shift()); return ev; };

ok(C && C.hpMul > 1 && C.size > 1.3 && C.look >= 1.5 && C.maxAlive >= 1, "the numbers are in data.js CROWNED (x" + C.hpMul + " health, drawn x" + C.look + ")");

/* one of the wild slimes that are about turns up crowned */
let w = world(), sim = w.sim;
const plain = sim.spawnEnemy("plubar", { keepType: true, x: 3300, y: 3000 });
ok(plain && !plain.crown, "an ordinary wild slime has no crown");
sim._updateCrowned(1); ok(!sim.enemies.some(e => e.crown), "nothing before the timer comes round");
let tries = 0; while (!sim.enemies.some(e => e.crown) && tries++ < 60) { sim.time += C.cooldown; sim._updateCrowned(C.every); }
const k = sim.enemies.find(e => e.crown);
ok(k && k.type === plain.type, "then one appears, of a kind that is on the map (" + (k && k.type) + ")");
ok(k && k.maxHp > plain.maxHp * (C.hpMul * 0.6) && k.radius > plain.radius * 1.5, "really big and much tougher (" + Math.round(k.maxHp) + " HP against " + Math.round(plain.maxHp) + ", body x" + (k.radius / plain.radius).toFixed(2) + ")");
ok(take(sim).some(e => e.type === "crown.spawn" && e.enemyId === k._id), "and everybody is told");
for (let i = 0; i < 40; i++) { sim.time += C.cooldown; sim._updateCrowned(C.every); }
ok(sim.enemies.filter(e => e.crown && !e.dead).length <= C.maxAlive, "never more than " + C.maxAlive + " at a time");

/* it roams until somebody comes close */
w = world(); sim = w.sim;
let r = sim.spawnEnemy("plubar", { crown: true, keepType: true, x: 3000 + C.forget + 300, y: 3000 });
const x0 = r.x, y0 = r.y; let far = 0;
for (let i = 0; i < 25 * 20; i++) { sim._updateEnemies(0.04); sim.time += 0.04; far = Math.max(far, Math.hypot(r.x - x0, r.y - y0)); }
ok(!r.crownUp && far > 20, "left alone it strolls about (" + Math.round(far) + " px in 20 s) and does not come for you");
/* it moves in surges: gathers up (slow), then pushes forward (fast) */
{ const steps = []; let px = r.x, py = r.y; for (let i = 0; i < 25 * 6; i++) { sim._updateEnemies(0.04); sim.time += 0.04; steps.push(Math.hypot(r.x - px, r.y - py)); px = r.x; py = r.y; }
  const hi = Math.max.apply(null, steps), lo = Math.min.apply(null, steps);
  ok(hi > lo * 2.5 && hi > 0, "it lurches rather than glides (fastest step " + hi.toFixed(2) + " px, slowest " + lo.toFixed(2) + ")"); }
r.x = 3000 + C.aggro * 0.5; r.y = 3000;
for (let i = 0; i < 5; i++) sim._updateEnemies(0.04);
ok(r.crownUp === 1, "walk up to it and it turns on you");
r.x = 3000 + C.forget + 200;
for (let i = 0; i < 5; i++) sim._updateEnemies(0.04);
ok(!r.crownUp, "get far enough away and it goes back to roaming");
r.hp -= 10; for (let i = 0; i < 3; i++) sim._updateEnemies(0.04);
ok(r.crownUp === 1, "hit it from range and it comes for you");
r.x = 3000 + C.leave + 400; for (let i = 0; i < 40 && !r.dead; i++) sim._updateEnemies(0.04);
ok(r.dead, "one that ends up a very long way from everybody is gone, so another can turn up");

/* what it pays */
w = world(); sim = w.sim;
r = sim.spawnEnemy("plubar", { crown: true, keepType: true, x: 3100, y: 3000 }); take(sim);
const orbs0 = sim.orbs ? sim.orbs.length : 0;
sim.hurtEnemy ? sim.hurtEnemy(r, r.maxHp * 3, w.p) : null;
const ev = take(sim);
ok(r.dead && ev.some(e => e.type === "crown.down"), "beaten: the crown.down event goes out");
ok(sim.orbs && sim.orbs.length - orbs0 >= C.xpOrbs + 1, "and it bursts into a ring of XP orbs and a pile of Drops (" + (sim.orbs.length - orbs0) + " pickups)");

console.log(failed ? "crowned-test: " + failed + " failed" : "crowned-test: all passed");
process.exit(failed ? 1 : 0);
