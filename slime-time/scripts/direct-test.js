/* node scripts/direct-test.js : you are the slime (Dec 1, Isaac: "no more hologram... we're going to be the main
 * slime"). Your stick moves the slime itself; nothing walks ahead of it and nothing trails behind. */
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
ok(D.DIRECT && D.DIRECT.on === true, "the game ships with direct control on");
function world(form) {
  const sim = new mission.MissionSim({ seed: 7, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim: sim, seed: 7 });
  sim.phase = "playing"; sim.time = 60; sim.runMode = "open";
  A.join({ id: "a", kind: "host-client", hasKeeper: true, form: form || "brim", x: 6000, y: 6000, mx: 6040, my: 6010, level: 12 });
  sim.enemies.length = 0;
  return { sim, A, a: sim.player("a") };
}
let seq = 0;
function run(w, secs, x, y, each) {
  for (let i = 0; i < secs * 30; i++) {
    w.A.onMessage({ type: "input", id: "a", inputs: [{ seq: ++seq, x: x, y: y, atk: false, aim: 0, interact: false }] });
    w.sim.step ? w.sim.step(1 / 30) : w.sim.tick(1 / 30);
    if (each) each();
  }
}
let w = world(), a = w.a;
run(w, 0.2, 0, 0);
ok(a.mx === a.x && a.my === a.y, "the slime is where you are, from the first moment");
const x0 = a.mx; let apart = 0;
run(w, 2, 1, 0, () => { apart = Math.max(apart, Math.hypot(a.mx - a.x, a.my - a.y)); });
ok(a.mx - x0 > 200, "push right: the slime itself goes right (" + Math.round(a.mx - x0) + " px in 2 s)");
ok(apart === 0, "and nothing ever walks ahead of it or trails behind (most apart: " + apart + " px)");
ok(a.budMoving === true && a.mfacing === 1, "it is the one walking, and it faces the way you push");
run(w, 0.3, 0, 0);
ok(a.budMoving === false, "let go: it stops");
run(w, 1, -1, 0);
ok(a.mfacing === -1, "push left: it turns");
/* a wild slime off to the side: it does not walk off after it; it stays put and fires from where it is */
run(w, 0.3, 0, 0);
const sx = a.mx, sy = a.my;
const foe = w.sim.spawnEnemy("plubi", { keepType: true, quiet: true, x: a.x + 150, y: a.y });
foe.maxHp = foe.hp = 99999; const hp0 = foe.hp;
a.maxHp = a.hp = 99999;
run(w, 4, 0, 0);
ok(Math.hypot(a.mx - sx, a.my - sy) < 30, "a wild slime 150 px off: it does not walk after it by itself (moved " + Math.round(Math.hypot(a.mx - sx, a.my - sy)) + " px)");
ok(foe.hp < hp0, "but its moves still fire on their own (" + Math.round(hp0 - foe.hp) + " damage done)");
/* clicking a slime no longer sends it anywhere */
const far = w.sim.spawnEnemy("plubi", { keepType: true, quiet: true, x: a.x - 260, y: a.y }); far.maxHp = far.hp = 99999;
a.focusId = far._id; const fx = a.mx;
run(w, 2, 0, 0);
ok(Math.abs(a.mx - fx) < 30, "clicking a slime does not send it walking: you walk it there");
/* down: you stay where you fell */
w = world(); a = w.a; run(w, 0.2, 0, 0);
a.hp = 0; a.faint = 5; const dx0 = a.x;
run(w, 1, 1, 0);
ok(a.x === dx0 && a.mx === dx0, "fainted: pushing the stick does not move you");
/* an egg is you too */
w = world("eggform_plub"); a = w.a; a.hatchLeft = 99;
const ex = a.x; run(w, 1, 1, 0);
ok(a.x > ex && a.mx === a.x && a.my === a.y, "before it hatches, the egg is you as well");
/* a CPU partner still thinks for itself */
ok(!w.sim._direct({ hasKeeper: false, kind: "cpu" }) && !w.sim._direct({ hasKeeper: true, kind: "cpu" }) && w.sim._direct(a), "CPU partners are not steered by anyone: they act as before");
console.log(failed ? failed + " FAILED" : "direct-test: all passed");
process.exit(failed ? 1 : 0);
