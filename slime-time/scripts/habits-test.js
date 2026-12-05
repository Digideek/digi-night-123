/* node scripts/habits-test.js : wild herds play, and scatter from something big (Dec 4, Isaac: "wild slimes with
 * habits: they nap at night, gather around puddles, play in groups and scatter when something big shows up") */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "egg-lines", "branches"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function world() {
  const sim = new mission.MissionSim({ seed: 9, hz: 20, data: D });
  sim.phase = "playing"; sim.time = 50;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "plub", x: 5000, y: 5000, mx: 5000, my: 5000, hp: 100, maxHp: 100, faint: 0, hasKeeper: true, kind: "human" });
  sim.packs = { h1: { awake: false, x: 0, y: 0 } };
  const ids = Object.keys(D.ENEMIES).filter(k => !D.ENEMIES[k].boss).slice(0, 3), herd = [];
  for (let i = 0; i < 5; i++) { const e = sim.spawnEnemy(ids[i % ids.length], { x: Math.cos(i) * 30, y: Math.sin(i) * 30, keepType: true, quiet: true }); e.pack = "h1"; e.ox = Math.cos(i) * 30; e.oy = Math.sin(i) * 30; herd.push(e); }
  return { sim, PK: sim.packs.h1, herd };
}
/* play */
{ const { sim, PK } = world(); let rr = [0.9, 0.05, 0.5, 0.5]; sim.rng = () => rr.length ? rr.shift() : 0.5; PK.cx = PK.hx = PK.tx = 0; PK.cy = PK.hy = PK.ty = 0; PK.task = "graze"; PK.tT = 0;
  sim._packRoutine(PK, 0.1);
  ok(PK.task === "play" && PK.tT > 5, "on a bright day a herd sometimes stops to play"); }
/* scatter from a boss */
{ const { sim, PK, herd } = world(); PK.cx = PK.hx = PK.tx = 0; PK.cy = PK.hy = PK.ty = 0; PK.task = "graze"; PK.tT = 10;
  const boss = sim.spawnEnemy(Object.keys(D.ENEMIES)[0], { x: -200, y: 0, keepType: true, quiet: true, boss: true }); boss.boss = true;
  sim._frightT = 0; sim._packFright(0.1);
  ok(PK.task === "flee" && PK.tx > 200, "a boss coming within 300 px sends the herd running the other way (to x " + Math.round(PK.tx) + ")");
  const x0 = PK.cx; for (let i = 0; i < 20; i++) sim._packRoutine(PK, 0.1);
  ok(PK.cx > x0 + 50, "and it runs fast (" + Math.round(PK.cx - x0) + " px in 2 s)");
  for (let i = 0; i < 30; i++) sim._packRoutine(PK, 0.1);
  ok(PK.task === "graze" && Math.abs(PK.hx - PK.cx) < 1, "then settles where it ended up"); }
/* scatter from a big player's slime, not from a small one */
{ const { sim, PK } = world(); PK.cx = PK.hx = PK.tx = 0; PK.cy = PK.hy = PK.ty = 0; PK.task = "graze"; PK.tT = 10;
  Object.assign(sim.players[0], { form: "plub", mx: -150, my: 0 }); sim._frightT = 0; sim._packFright(0.1);
  ok(PK.task === "graze", "a baby slime walking up doesn't frighten them");
  sim.players[0].form = "plubomar"; sim._frightT = 0; sim._packFright(0.1);
  ok(PK.task === "flee", "an Emperor does"); }
/* asleep they stay asleep */
{ const { sim, PK } = world(); PK.cx = 0; PK.cy = 0; PK.task = "sleep"; const boss = sim.spawnEnemy(Object.keys(D.ENEMIES)[0], { x: -100, y: 0, keepType: true, quiet: true }); boss.boss = true;
  sim._frightT = 0; sim._packFright(0.1);
  ok(PK.task === "sleep", "a sleeping herd sleeps through it"); }
console.log(failed ? failed + " FAILED" : "habits-test: all passed"); process.exit(failed ? 1 : 0);
