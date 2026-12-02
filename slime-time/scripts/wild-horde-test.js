/* node scripts/wild-horde-test.js : wild hordes (Dec 1, Isaac: "random hordes of slimes roaming around").
 * A band gathers out of sight, roams as one, comes for you all together when one notices you, and
 * gathers up again once shaken off. The last one beaten pays out. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes", "shop"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const W = D.WILD_HORDE;
ok(W && W.size[0] >= 5 && W.size[1] >= W.size[0] && W.maxAlive >= 1 && W.aggro < W.forget && W.forget < W.leave, "rules: a band of " + W.size[0] + " to " + W.size[1] + ", up to " + W.maxAlive + " about");
function world() {
  const sim = new mission.MissionSim({ seed: 7, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim: sim, seed: 7 });
  sim.phase = "playing"; sim.time = 300; sim.runMode = "open";
  A.join({ id: "a", kind: "host-client", hasKeeper: true, form: "brim", x: 6000, y: 6000, mx: 6020, my: 6000, level: 12 });
  sim.enemies.length = 0;
  const a = sim.player("a"); a.x = 6000; a.y = 6000; a.mx = 6020; a.my = 6000; a.maxHp = a.hp = 99999; a.weapons = [];
  return { sim, A, a };
}
const tick = (sim, s) => { for (let i = 0; i < s * 30; i++) sim.step ? sim.step(1 / 30) : sim.tick(1 / 30); };
const members = (sim, H) => sim.enemies.filter(e => !e.dead && e.wh === H.id);
const mid = L => ({ x: L.reduce((s, e) => s + e.x, 0) / L.length, y: L.reduce((s, e) => s + e.y, 0) / L.length });

/* a band, placed by hand far from the keeper */
let w = world(), sim = w.sim, a = w.a;
const rng0 = sim.rng, seq = []; for (let i = 0; i < 5; i++) seq.push(rng0.call(sim));
w = world(); sim = w.sim; a = w.a;
let H = sim._spawnWildHorde({ x: a.x + 1900, y: a.y }, ["plubi", "brim"], 8);
const after = []; for (let i = 0; i < 5; i++) after.push(sim.rng());
ok(H && members(sim, H).length === 8 && sim.events.some(e => e.type === "whorde.spawn" && e.n === 8), "a band of 8 gathers");
ok(JSON.stringify(seq) === JSON.stringify(after), "it is made with its own dice: the run's other rolls are untouched");
ok(members(sim, H).some(e => e.type === "plubi") && members(sim, H).some(e => e.type === "brim"), "two kinds in it");
let snap = sim.snapshot(true);
ok(snap.enemies.filter(e => e.wh).length === 8, "its members are marked in the snapshot");
/* it roams as one */
const m0 = mid(members(sim, H));
tick(sim, 25);
let L = members(sim, H), m1 = mid(L);
const spread = Math.max.apply(null, L.map(e => Math.hypot(e.x - m1.x, e.y - m1.y)));
ok(L.length === 8 && !H.awake, "left alone, nobody peels off (" + L.length + " of 8, asleep to you)");
ok(Math.hypot(m1.x - m0.x, m1.y - m0.y) > 60, "it has moved on (" + Math.round(Math.hypot(m1.x - m0.x, m1.y - m0.y)) + " px in 25 s)");
ok(spread < 220, "and kept together (widest " + Math.round(spread) + " px from the middle)");
/* come close: all of it comes */
a.x = m1.x + 150; a.y = m1.y; a.mx = a.x + 20; a.my = a.y;
tick(sim, 1);
ok(H.awake && sim.events.some(e => e.type === "whorde.wake"), "walk up to it: the whole band wakes");
const dBefore = members(sim, H).map(e => Math.hypot(e.x - a.mx, e.y - a.my)).reduce((s, v) => s + v, 0);
tick(sim, 2);
const dAfter = members(sim, H).map(e => Math.hypot(e.x - a.mx, e.y - a.my)).reduce((s, v) => s + v, 0);
ok(dAfter < dBefore, "and closes in on you");
/* shake it off: it gathers up and roams again */
a.x += 3000; a.mx = a.x + 20; a.my = a.y;
sim.wildHordes[H.id] && (sim.data.WILD_HORDE.leave = 99999);
tick(sim, W.calm + 2);
ok(!H.awake, "out of sight for " + W.calm + " s: it gives up and roams on");
sim.data.WILD_HORDE.leave = W.leave;
/* hit one from afar: it wakes too */
w = world(); sim = w.sim; a = w.a;
H = sim._spawnWildHorde({ x: a.x + 500, y: a.y }, ["plubi"], 6);
tick(sim, 0.5);
ok(!H.awake, "500 px away: not noticed yet");
const one = members(sim, H)[0]; sim.hurtEnemy(one, 1, 1, 0, 0, { id: "a" }, 1);
tick(sim, 0.3);
ok(H.awake, "hit one of them: the band comes");
/* the last one pays out */
sim.events.length = 0; const orbs0 = sim.orbs.length;
members(sim, H).forEach(e => sim._killEnemy(e, { id: "a" }));
tick(sim, 0.2);
ok(!sim.wildHordes[H.id] && sim.events.some(e => e.type === "whorde.down" && e.id === "a" && e.size === 6) && sim.orbs.length > orbs0, "beat the last one: the horde is broken, and it pays out");
/* left far behind: gone */
w = world(); sim = w.sim; a = w.a;
H = sim._spawnWildHorde({ x: a.x + W.leave + 600, y: a.y }, ["plubi"], 6);
tick(sim, 1);
ok(!sim.wildHordes[H.id] && !sim.enemies.some(e => !e.dead && e.wh === H.id), "left far behind: it is gone, no payout");
/* they turn up on their own, out of sight, and no more than maxAlive */
w = world(); sim = w.sim; a = w.a;
for (let i = 0; i < 6; i++) sim.spawnEnemy(i % 2 ? "plubi" : "brim", { keepType: true, quiet: true, x: a.x + 1500 + i * 40, y: a.y + 1500 });
let most = 0, closest = Infinity, born = 0;
for (let s = 0; s < 900; s++) {
  tick(sim, 1);
  sim.events.forEach(e => { if (e.type === "whorde.spawn") { born++; closest = Math.min(closest, Math.hypot(e.x - a.x, e.y - a.y)); } }); sim.events.length = 0;
  most = Math.max(most, Object.keys(sim.wildHordes || {}).length);
  if (sim.enemies.filter(e => !e.dead && e.wh == null).length < 4) for (let i = 0; i < 4; i++) sim.spawnEnemy("plubi", { keepType: true, quiet: true, x: a.x + 1500 + i * 40, y: a.y + 1500 });
}
ok(born >= 1, "over 15 minutes, hordes turn up by themselves (" + born + ")");
ok(most <= W.maxAlive, "never more than " + W.maxAlive + " at once (most: " + most + ")");
ok(born === 0 || closest > W.spawnAt * 0.7, "and never in plain sight (nearest gathered " + Math.round(closest) + " px off)");
/* a recruited one leaves the band */
console.log(failed ? failed + " FAILED" : "wild-horde-test: all passed");
process.exit(failed ? 1 : 0);
