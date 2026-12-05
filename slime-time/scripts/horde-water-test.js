/* node scripts/horde-water-test.js : who crosses what (Dec 2, Isaac: "the air ones, the water ones, and the ice
 * ones can cross, but the other ones can't. However, if the ice one crosses and creates an ice bridge, then the ones
 * that couldn't cross otherwise can. And... fire and magma guys can cross lava"). data.js CROSSING; uses world.js. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "day-clock", "seasons", "weather", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world, T = 48;
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const C = D.CROSSING;
ok(C && C.horde.water === 1 && C.horde.wind === 1 && C.horde.ice === 1 && C.horde.fire === 3 && C.horde.magma === 3 && !C.horde.earth && !C.horde.dark, "rules: water, wind and ice followers cross water; fire and magma cross lava; the rest only land (and ice)");
W.reset(7); W.setTime(100);
/* a stretch of water: land, 3 to 6 tiles of water, land */
function bandAt() {
  for (let y = -150; y <= 150; y++) for (let x = -150; x <= 150; x++) {
    if (W.isRaised((x + 0.5) * T, (y + 0.5) * T, 12, 0) || W.isRaised((x - 1.5) * T, (y + 0.5) * T, 12, 0)) continue;
    let n = 0; while (n < 9 && W.openWaterAt((x + 1.5 + n) * T, (y + 0.5) * T)) n++;
    if (n < 3 || n > 6) continue;
    let dry = true; for (let k = 0; k < 4; k++) if (W.isRaised((x + 1.5 + n + k) * T, (y + 0.5) * T, 12, 0)) dry = false;
    /* the water must not be crossable round the ends within a short walk (a real barrier, not a puddle) */
    let wall = true; for (let dy = -3; dy <= 3; dy++) if (!W.openWaterAt((x + 1.5 + Math.floor(n / 2)) * T, (y + 0.5 + dy) * T)) wall = false;
    if (!dry || !wall) continue;
    return { x: (x + 0.5) * T, y: (y + 0.5) * T, n: n, far: (x + 1.5 + n) * T };
  }
  return null;
}
const B = bandAt();
ok(!!B, "found water to cross (" + (B ? B.n + " tiles wide" : "none") + ")");
if (!B) { console.log("1 FAILED"); process.exit(1); }
const byEl = {};
Object.keys(D.ENEMIES).forEach(k => { if (D.ENEMIES[k].boss || D.ENEMIES[k].fly) return; const el = D.fanElementOf(k), st = D.moveStageIdx(k); if (st < 1 || st > 3) return; if (!byEl[el]) byEl[el] = k; });
function world() {
  W.reset(7); W.setTime(100);
  const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }), A = new auth.Authority({ sim: sim, seed: 3 });
  sim.phase = "playing"; sim.time = 100; sim.runMode = "open"; sim._updateSpawns = function () {};
  A.join({ id: "a", kind: "host-client", hasKeeper: true, form: "plubar", x: B.far + 3 * T, y: B.y, mx: B.far + 3 * T, my: B.y, level: 20 });
  sim.enemies.length = 0; const p = sim.player("a"); p.hp = p.maxHp = 1e5;
  return { sim, A, p };
}
function follower(w, el, dy) {
  const e = w.sim.spawnEnemy(byEl[el], { keepType: true, quiet: true, x: B.x - T, y: B.y + (dy || 0), pocketOk: true });   /* placed on purpose */
  e.horde = "a"; e.rally = "a"; e.hordeCost = 1; e.hp = e.maxHp = 1e5; return e;
}
function run(w, sec) { for (let i = 0; i < sec * auth.TICK_HZ; i++) { w.A.pushInput({ id: "a", seq: i + 1 + (w.seq = (w.seq || 0) + 1), x: 0, y: 0 }); w.A.step(); } }
const across = e => e.x > B.far - 4;
let w = world();
const fl = { water: follower(w, "water", -20), wind: follower(w, "wind", 0), earth: follower(w, "earth", 20), dark: follower(w, "dark", 40) };
run(w, 10);
ok(across(fl.water) && across(fl.wind), "a water and a wind follower come across to you (" + byEl.water + ", " + byEl.wind + ")");
ok(!across(fl.earth) && !across(fl.dark), "an earth and a dark one wait on the far bank (" + Math.round(B.far - fl.earth.x) + " px short)");
/* now an ice one: it freezes its way over, and the others follow on the ice */
w = world();
const later = { earth: follower(w, "earth", 20), dark: follower(w, "dark", 40) }, iceF = follower(w, "ice", 0);
let froze = false;
for (let k = 0; k < 10; k++) { run(w, 1); if (!W.openWaterAt(B.x + T * 1.5, B.y) || !W.openWaterAt(B.x + T * 2.5, B.y)) froze = true; }
ok(across(iceF), "an ice follower crosses (" + byEl.ice + ")");
ok(froze, "and the water it went over is frozen behind it: a bridge");
ok(across(later.earth) && across(later.dark), "the earth and dark ones walk over on its ice (" + Math.round(later.earth.x - B.far) + ", " + Math.round(later.dark.x - B.far) + ")");
/* lava */
let lava = null;
for (let y = -300; y <= 300 && !lava; y += 2) for (let x = -300; x <= 300 && !lava; x += 2) { const px = (x + 0.5) * T, py = (y + 0.5) * T; if (W.hazardNear(px, py, 0) && W.isRaised(px, py, 0, 0) && W.isRaised(px, py, 0, 1)) lava = { x: px, y: py }; }
ok(!!lava, "found lava");
if (lava) {
  ok(!W.isRaised(lava.x, lava.y, 0, 3) && !W.isRaised(lava.x, lava.y, 0, 2) && W.isRaised(lava.x, lava.y, 0, 1) && W.isRaised(lava.x, lava.y, 0, 0), "lava: fire and magma (3) and fliers (2) go over it; swimmers (1) and walkers (0) do not");
  W.reset(7); W.setTime(100000);
  let wat = null; for (let y = -150; y <= 150 && !wat; y++) for (let x = -150; x <= 150 && !wat; x++) if (W.openWaterAt((x + 0.5) * T, (y + 0.5) * T)) wat = { x: (x + 0.5) * T, y: (y + 0.5) * T };
  ok(wat && W.isRaised(wat.x, wat.y, 0, 3) && !W.isRaised(wat.x, wat.y, 0, 1), "but fire and magma cannot go over water");
}
const w2 = world(), ef = w2.sim.spawnEnemy(byEl.fire, { keepType: true, quiet: true, x: 0, y: 0 }), mg = w2.sim.spawnEnemy(D.MOLTEN.list[0], { keepType: true, quiet: true, x: 0, y: 0 }), ee = w2.sim.spawnEnemy(byEl.earth, { keepType: true, quiet: true, x: 0, y: 0 });
ok(w2.sim._crossFor(ef) === 3 && w2.sim._crossFor(mg) === 3 && w2.sim._crossFor(ee) === 0, "wild fire and Molten slimes walk on lava too; earth ones do not");
ef.horde = "a"; ee.horde = "a";
const flyer = Object.keys(D.ENEMIES).find(k => D.ENEMIES[k].fly && D.fanElementOf(k) === "earth"), fy = flyer && w2.sim.spawnEnemy(flyer, { keepType: true, quiet: true, x: 0, y: 0 });
if (fy) { const wild = w2.sim._crossFor(fy); fy.horde = "a"; ok(wild === 2 && w2.sim._crossFor(fy) === 0, "in your horde only the element counts: a winged earth slime (" + flyer + ") waits at the water with the rest"); }
/* your own slime */
const w3 = world(); w3.p.form = "plubar"; w3.p.hp = 50; w3.p.maxHp = 100;
ok(w3.sim._waterWay(w3.p, 1, 0, 0.03).cross === 3, "your fire slime walks over lava");
if (lava) {
  w3.p.mx = w3.p.x = lava.x; w3.p.my = w3.p.y = lava.y; const h = w3.p.hp;
  for (let i = 0; i < 90; i++) w3.sim._updateLava(1 / 30);
  ok(w3.p.hp === h, "and is not scorched by it");
  w3.p.form = "nimbar"; for (let i = 0; i < 90; i++) w3.sim._updateLava(1 / 30);
  ok(w3.p.hp < h, "an ice slime by lava is");
}
/* Dec 2 (Isaac): fire or magma on an ice bridge melts it and falls in */
{
  const CC = D.CROSSING;
  ok(CC.melt > 0 && CC.dunk > 0 && CC.held > 0, "rules: fire and magma melt the bridge (" + CC.melt + " px round them) and fall in");
  const q = world(); q.sim.time = 200; W.setTime(200);
  const mid = { x: B.x + T * (1 + Math.ceil(B.n / 2)), y: B.y };
  q.sim._freezeWater(mid.x, mid.y, 120, q.sim.time + 14);
  ok(!W.openWaterAt(mid.x, mid.y), "an ice bridge over the water");
  /* your fire slime walks onto it */
  q.p.form = "plubar"; q.p.hp = 200; q.p.maxHp = 200; q.p.x = q.p.mx = mid.x; q.p.y = q.p.my = mid.y; q.sim.events = [];
  q.sim._meltBridges(0.2);
  ok(W.openWaterAt(mid.x, mid.y), "your fire slime on it: the ice melts under it");
  ok(q.p.hp < 200 && q.p.hp >= 1 && q.p.st && q.p.st.doused && q.p.stStun, "it falls in: loses some health (" + (200 - q.p.hp) + "), soaked and held a moment");
  ok(!W.isRaised(q.p.x, q.p.y, 8, 0) && !W.openWaterAt(q.p.x, q.p.y), "and climbs out on the bank");
  ok(q.sim.events.some(x => x.k === "dunk" && x.id === "a"), "the screen is told (a splash)");
  /* a magma follower does the same */
  q.sim._freezeWater(mid.x, mid.y, 120, q.sim.time + 14);
  const mf = q.sim.spawnEnemy(D.MOLTEN.list[0], { keepType: true, quiet: true, x: mid.x, y: mid.y }); mf.horde = "a"; mf.rally = "a"; mf.hp = mf.maxHp = 1000;
  q.p.form = "nimbar";
  q.sim._meltBridges(0.2);
  ok(W.openWaterAt(mid.x, mid.y) && mf.hp < 1000 && !W.openWaterAt(mf.x, mf.y), "a Molten follower melts it too, falls in and climbs out (" + (1000 - mf.hp) + " lost)");
  /* an ice slime, or an earth one, does not */
  q.sim._freezeWater(mid.x, mid.y, 120, q.sim.time + 14);
  const ef = q.sim.spawnEnemy(byEl.earth, { keepType: true, quiet: true, x: mid.x, y: mid.y });
  q.p.x = q.p.mx = mid.x + 10; q.p.y = q.p.my = mid.y; q.sim._meltBridges(0.2);
  ok(!W.openWaterAt(mid.x, mid.y), "an ice or earth slime on it: it holds");
}
console.log(failed ? failed + " FAILED" : "horde-water-test: all passed");
process.exit(failed ? 1 : 0);
