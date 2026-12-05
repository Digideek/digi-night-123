/* node scripts/wild-moves-test.js : wild slimes use their element's moves (Dec 2, Isaac). A wild slime coming for
 * your slime fires a move from its element's fan every few seconds: a shot you can sidestep, or a ring or drop with
 * a warning mark you can step out of. Its element against yours counts. data.js WILD_MOVES; js/net/wild-moves-sim.js. */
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
const W = D.WILD_MOVES;
ok(W && W.on && W.chance.length === 6 && W.chance[5] === 1 && W.perSec > 0, "rules: on, more grown slimes more likely to carry a move, a cap on moves a second");

/* a kind of each element and stage */
const kinds = {};
Object.keys(D.ENEMIES).forEach(k => { if (D.ENEMIES[k].boss) return; const el = D.fanElementOf(k), st = D.moveStageIdx(k); if (st < 0) return; const key = el + st; if (!kinds[key]) kinds[key] = k; });
function world(form) {
  const sim = new mission.MissionSim({ seed: 9, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim: sim, seed: 9 });
  sim.phase = "playing"; sim.time = 60; sim.runMode = "open";
  A.join({ id: "a", kind: "host-client", hasKeeper: true, form: form, x: 6000, y: 6000, mx: 6000, my: 6000, level: 12 });
  sim.enemies.length = 0;
  const p = sim.player("a"); p.hp = p.maxHp = 5000;
  return { sim, A, p };
}
function evs(w) { return (w.A.events || []).concat(w.sim.events || []); }
function runFor(w, sec, each) {
  const all = [];
  for (let i = 0; i < sec * auth.TICK_HZ; i++) { w.sim.events = []; w.sim.step(); all.push(...w.sim.events); if (each) each(i); }
  return all;
}
function foe(w, kind, dx) { const e = w.sim.spawnEnemy(kind, { keepType: true, quiet: true, x: w.p.mx + (dx || 150), y: w.p.my }); e.mvT = null; return e; }
const fireTough = kinds.fire3 || kinds.fire4, plainKind = Object.keys(D.ENEMIES).find(k => D.fanElementOf(k) === "earth" && D.moveStageIdx(k) === 5);
console.log("  kinds: fire baron " + fireTough + ", fire seedling " + kinds.fire0 + ", ice " + (kinds.ice3 || kinds.ice2));

/* which move a slime carries goes by its stage */
let w = world("nimb");
let picks = {}, none = 0;
for (let i = 0; i < 200; i++) { const m = w.sim._wildMoveFor({ type: kinds.fire0 }); if (m) picks[m] = 1; else none++; }
ok(Object.keys(picks).join() === D.FAN_STARTER.fire && none > 100 && none < 180, "a fire Seedling carries Scorch Lob, or nothing (" + none + " of 200 carry nothing)");
picks = {};
for (let i = 0; i < 200; i++) { const m = w.sim._wildMoveFor({ type: fireTough }); if (m) picks[m] = D.FAN_INFO[m] && D.FAN_INFO[m].fork; }
ok(Object.keys(picks).length >= 3 && Object.values(picks).every(f => f === (D.moveStageIdx(fireTough) === 3 ? 2 : 3)) && Object.keys(picks).every(m => D.FAN_INFO[m].el === "fire"), "a grown fire slime carries one of fire's later moves (" + Object.keys(picks).length + " seen)");
const emp = Object.keys(D.ENEMIES).find(k => D.moveStageIdx(k) === 5);
ok(emp && Array.from({ length: 50 }, () => w.sim._wildMoveFor({ type: emp })).every(Boolean), "an Emperor always carries one (" + emp + ")");

/* it uses it */
w = world("nimb");
let e = foe(w, fireTough, 150); e.mv = "scorchLob"; e.mvT = 0.1;
let hp0 = w.p.hp, all = runFor(w, 1.2);
const shot = all.find(x => x.type === "fx" && x.k === "fshot");
ok(!!shot && shot.w === "scorchLob" && shot.col, "coming for you: it fires its move, and the screen is told (shot from " + (shot ? shot.x + "," + shot.y : "-") + ")");
ok(all.some(x => x.type === "fx" && x.k === "fhit") && w.p.hp < hp0, "standing still, the shot hits (" + Math.round(hp0 - w.p.hp) + " damage, bites included)");
/* sidestep it */
w = world("nimb"); e = foe(w, fireTough, 200); e.mv = "scorchLob"; e.mvT = 0.05; e.stStun = 1;   /* stunned: it cannot walk or bite, only... */
e.stStun = 0; e.slow = 0.0001; e.slowTime = 99;
let fired = false; hp0 = w.p.hp;
all = runFor(w, 1.6, () => { if (!fired && w.sim._foeShots && w.sim._foeShots.length) { fired = true; w.p.my += 60; w.p.y = w.p.my; } });
ok(fired && !all.some(x => x.type === "fx" && x.k === "fhit") && w.p.hp === hp0, "step aside as it flies and it misses");
/* a ring: warning, then the hit */
w = world("nimb"); e = foe(w, fireTough, 40); e.mv = "charPulse"; e.mvT = 0.05;
all = runFor(w, 0.3);
const warn = all.find(x => x.type === "fx" && x.k === "fwarn");
ok(warn && warn.ring === 1 && warn.r === W.ring.r && warn.t === W.ring.warn, "a burst move: a warning ring round the slime first");
w.p.mx += 200; w.p.x = w.p.mx; hp0 = w.p.hp;
all = runFor(w, 1.0);
ok(all.some(x => x.k === "fland") && w.p.hp === hp0, "step out of the ring before it lands: no damage");
/* a drop lands where you were */
w = world("nimb"); e = foe(w, fireTough, 180); e.mv = "blazeDrop" in D.WEAPONS && D.WEAPONS.blazeDrop.type === "strike" ? "blazeDrop" : Object.keys(D.FAN_INFO).find(m => D.WEAPONS[m].type === "strike"); e.mvT = 0.05;
all = runFor(w, 0.2);
const drop = all.find(x => x.k === "fwarn");
ok(drop && !drop.ring && Math.abs(drop.x - w.p.mx) < 3 && drop.r === W.drop.r, "a strike move: a mark appears under you (" + e.mv + ")");
hp0 = w.p.hp; e.dead = true; all = runFor(w, 1.2);
ok(w.p.hp < hp0, "stay on it and it comes down on you, even if its slime has gone");
/* element against element */
function dmgFrom(kind, form) {
  const q = world(form), x = foe(q, kind, 400); x.dead = true;
  q.sim._foeShots = [{ n: 1, kind: "drop", x: q.p.mx, y: q.p.my, r: 40, t: 0, dmg: 100, type: kind, hit: 999, el: D.fanElementOf(kind) }];
  q.p.budInvuln = 0; const h = q.p.hp; runFor(q, 0.1); return h - q.p.hp;
}
const iceForm = Object.keys(D.SPECIES).find(k => !/^egg/.test(k) && D.ENEMIES[k] && D.fanElementOf(k) === "ice" && D.moveStageIdx(k) === 2);
const fireForm = Object.keys(D.SPECIES).find(k => !/^egg/.test(k) && D.ENEMIES[k] && D.fanElementOf(k) === "fire" && D.moveStageIdx(k) === 2);
const onIce = dmgFrom(fireTough, iceForm), onFire = dmgFrom(fireTough, fireForm);
ok(onIce > onFire * 1.2, "fire hurts an ice slime more than a fire one (" + Math.round(onIce) + " vs " + Math.round(onFire) + ")");
/* who does not */
w = world("nimb");
e = foe(w, fireTough, 150); e.mv = "scorchLob"; e.mvT = 0.05; e.horde = "a"; e.rally = "a";
all = runFor(w, 1.5);
ok(!all.some(x => x.k === "fshot" || x.k === "fwarn"), "your own horde never fires at you");
w = world("eggform_plub");
e = foe(w, fireTough, 150); e.mv = "scorchLob"; e.mvT = 0.05;
all = runFor(w, 1.5);
ok(!all.some(x => x.k === "fshot" || x.k === "fwarn"), "an egg is not aimed at");
w = world("nimb"); w.p.atFarm = true; e = foe(w, fireTough, 150); e.mv = "scorchLob"; e.mvT = 0.05;
all = runFor(w, 1.5);
ok(!all.some(x => x.k === "fshot" || x.k === "fwarn"), "nor a slime at the ranch");
/* the cap */
w = world("nimb"); w.p.hp = w.p.maxHp = 1e7;
for (let i = 0; i < 30; i++) { const x = foe(w, fireTough, 120 + (i % 6) * 12); x.y += (i - 15) * 8; x.mv = "scorchLob"; x.mvT = 0.01; }
all = runFor(w, 3);
const n = all.filter(x => x.k === "fshot" || x.k === "fwarn").length;
ok(n > 3 && n <= W.perSec * 3 + W.perSec, "thirty at once: no more than about " + W.perSec + " moves a second (" + n + " in 3 s)");
/* off */
w = world("nimb"); W.on = false; e = foe(w, fireTough, 150); e.mv = "scorchLob"; e.mvT = 0.05;
all = runFor(w, 1.5); W.on = true;
ok(!all.some(x => x.k === "fshot" || x.k === "fwarn"), "WILD_MOVES.on = false: they only bite, as before");
console.log(failed ? failed + " FAILED" : "wild-moves-test: all passed");
process.exit(failed ? 1 : 0);
