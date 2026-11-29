/* node scripts/warfront-test.js : things to do at the front (17z33; warfront-sim.js): raids on your land, outposts
 * to take, supply caravans to see through or stop. Uses the real world.js. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes", "shop"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world, T = 48, span = W.TERR * T, WP = D.WARPLAY;
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
W.reset(7); W.setTime(100);

/* a border near the start: side A holds (cx, cy), side B holds (cx+1, cy) */
function findBorder() {
  for (let r = 5; r < 60; r++) for (let cy = -r; cy <= r; cy++) for (let cx = -r; cx <= r; cx++) {
    if (Math.max(Math.abs(cx), Math.abs(cy)) !== r) continue;
    const a = W.cellOwner(cx, cy), b = W.cellOwner(cx + 1, cy);
    if (a !== b && W.cellOwner(cx - 1, cy) === a && W.cellOwner(cx, cy - 1) === a && W.cellOwner(cx, cy + 1) === a) return { cx, cy, a, b };
  }
  return null;
}
const f = findBorder();
ok(!!f, "found a border (" + f.a + " | " + f.b + ")");
function world() {
  W.reset(7); W.setTime(100);
  const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D }), A = new auth.Authority({ sim, seed: 7 });
  sim.phase = "playing"; sim.time = 300; sim.runMode = "open";
  A.join({ id: "a", kind: "host-client", hasTamer: true, form: "agumon", x: (f.cx + 0.5) * span, y: (f.cy + 0.5) * span, mx: (f.cx + 0.5) * span + 20, my: (f.cy + 0.5) * span, level: 8 });
  const p = sim.player("a"); p.hatchLeft = 0; p.form = "agumon"; p.level = 8; p.side = f.a; p.free = false; p.monInvuln = 1e9; p.tamerInvuln = 1e9;
  sim._noSpawn = true; sim._spawnsOpen = () => true;
  return { sim, A, p };
}
const rookieOf = side => Object.keys(D.ENEMIES).find(k => !D.ENEMIES[k].boss && D.ENEMIES[k].stageDisplay === "Child (Rookie)" && D.biomes.homeOf(k) === side);
const foeType = rookieOf(f.b), ownType = rookieOf(f.a);
ok(!!foeType && !!ownType, "natives of each side: " + ownType + " (" + f.a + "), " + foeType + " (" + f.b + ")");


const C = D.WARFRONT;
function ev(sim) { const out = []; const e0 = sim.emit.bind(sim); sim.emit = e => { out.push(e); return e0(e); }; return out; }
function tick(sim, secs) { for (let t = 0; t < secs; t += 0.5) { sim.time += 0.5; sim._wfT = 0; sim._updateWarfront(0.5); } }

/* ---- raids ---- */
let { sim, p } = world(); let E = ev(sim);
sim._updateWarfront(0.6);
ok(!!sim._wf, "the front's state is set up");
const bits0 = p.bits || 0, merit0 = (p.war && p.war.m) || 0;
ok(sim._wfRaidStart(p), "a raid starts on your land");
let R = sim._wf.raids[0], raiders = sim.enemies.filter(e => e.raid === R.id);
ok(R && R.side === f.a && R.from && R.from !== f.a && raiders.length >= C.raid.size[0], "a squad of " + raiders.length + " " + R.from + " Digimon lands on " + R.side + " land");
ok(W.cellOwner(R.cx, R.cy) === f.a && [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]].every(d => W.cellOwner(R.cx + d[0], R.cy + d[1]) === f.a), "  deep in it: every cell round the spot is yours");
ok(raiders.some(e => e.capt), "  led by a captain");
ok(E.some(e => e.type === "war.raid" && e.st === "start" && e.side === f.a), "  and your side is told (war.raid)");
const a0 = sim._warAct(raiders[1], 1e9, 0.1);
ok(a0 && Math.hypot(a0.x - R.x, a0.y - R.y) < 80, "  raiders head for the spot");
p.x = R.x + 100; p.y = R.y; raiders.forEach(e => { e.dead = true; });
tick(sim, 1);
ok(!sim._wf.raids.length && E.some(e => e.type === "war.raid" && e.st === "won"), "beat them all: the raid is driven off");
ok((p.bits || 0) - bits0 === C.raid.pay.bits && p.war.m > merit0, "  and you're paid " + C.raid.pay.bits + " Bits and merit");
({ sim, p } = world()); E = ev(sim); sim._updateWarfront(0.6); sim._wfRaidStart(p); R = sim._wf.raids[0];
sim.enemies.filter(e => e.raid === R.id).forEach(e => { e.x = R.x + 10; e.y = R.y; });
sim.time = R.until + 1; sim._wfT = 0; sim._updateWarfront(0.5);
ok(W.cellOwner(R.cx, R.cy) === R.from && E.some(e => e.type === "war.raid" && e.st === "lost" && e.cells >= 1), "left alone till time runs out: the spot goes over to " + R.from + " (" + E.find(e => e.st === "lost").cells + " cells)");
ok(E.some(e => e.type === "war.flip" && e.to === R.from), "  (flips everyone sees)");

/* ---- outposts ---- */
({ sim, p } = world()); E = ev(sim); sim._updateWarfront(0.6);
p.x = (f.cx - 4 + 0.5) * span; p.y = (f.cy + 0.5) * span;
sim._front = {}; sim._front[(f.cx + 1) + "," + f.cy] = { att: f.a, p: 0.5 };
ok(sim._wfPostMake(p), "an outpost goes up on the border near you");
let P = sim._wf.posts[0], guards = sim.enemies.filter(e => e.post === P.id);
ok(P.side === f.b && guards.length === C.post.guards, "  held by " + P.side + " with " + guards.length + " guards");
const g0 = sim._warAct(guards[0], 1e9, 0.1);
ok(g0 && Math.hypot(g0.x - P.x, g0.y - P.y) < 70, "  guards keep to their camp");
p.x = P.x; p.y = P.y; tick(sim, 3);
ok(P.prog === 0 && W.cellOwner(P.cx, P.cy) === f.b, "with its guards standing, standing in it does nothing");
guards.forEach(e => { e.dead = true; }); const b1 = p.bits || 0;
tick(sim, C.post.secs + 1);
ok(W.cellOwner(P.cx, P.cy) === f.a && P.side === f.a, "guards beaten, " + C.post.secs + " s in the camp: it and its ground go over to your side");
ok(E.some(e => e.type === "war.post" && e.st === "taken" && e.side === f.a) && (p.bits || 0) - b1 === C.post.pay.bits, "  you're paid, and everyone hears");
ok(sim.enemies.filter(e => e.post === P.id && !e.dead && e.war === f.a).length === C.post.newGuards, "  and " + C.post.newGuards + " of your side move in to guard it");
const near = (P.cx + 1.5) * span;
ok(sim._warStrength(f.a, P.x, P.y) > 0, "  an outpost makes its side push harder near it");

/* ---- caravans ---- */
({ sim, p } = world()); E = ev(sim); sim._updateWarfront(0.6);
p.x = (f.cx - 4 + 0.5) * span; p.y = (f.cy + 0.5) * span;
C.caravan.enemyShare = 0;
let started = false; for (let i = 0; i < 6 && !started; i++) started = sim._wfCarStart(p);
ok(started, "a caravan of your side sets out past you");
let K = sim._wf.cars[0], cart = sim.enemies.find(e => e.cart === K.id), esc = sim.enemies.filter(e => e.esc === K.id);
ok(cart && cart.maxHp >= (D.ENEMIES[cart.type].hp || D.ENEMIES[cart.type].maxHp || 1) * 2 && cart.spdMul < 1 && esc.length === C.caravan.escorts, "  a slow, tough cart and " + esc.length + " escorts");
const c0 = sim._warAct(cart, 0, 0.1);
ok(c0 && c0.x === K.tx && c0.wander, "  the cart never fights, it keeps going");
const s0 = sim._warStrength(K.side, K.tx, K.ty);
p.x = cart.x; p.y = cart.y; tick(sim, 2);
cart.x = K.tx; cart.y = K.ty; p.x = cart.x; p.y = cart.y; const b2 = p.bits || 0; tick(sim, 1);
ok(E.some(e => e.type === "war.caravan" && e.st === "in") && Math.abs(sim._warStrength(K.side, K.tx, K.ty) / s0 - C.caravan.bonusMul) < 0.01, "it gets through: its side pushes " + C.caravan.bonusMul + "x harder for " + C.caravan.bonusSecs + " s");
ok((p.bits || 0) - b2 === C.caravan.escortPay.bits, "  and you, who saw it through, are paid");
({ sim, p } = world()); E = ev(sim); sim._updateWarfront(0.6); p.x = (f.cx - 4 + 0.5) * span; p.y = (f.cy + 0.5) * span;
C.caravan.enemyShare = 1; started = false; for (let i = 0; i < 8 && !started; i++) started = sim._wfCarStart(p);
if (started) {
  K = sim._wf.cars[0]; cart = sim.enemies.find(e => e.cart === K.id);
  ok(K.side !== f.a, "an enemy caravan (" + K.side + ") passes near you");
  p.x = cart.x; p.y = cart.y; const b3 = p.bits || 0; cart.dead = true; tick(sim, 1);
  ok(E.some(e => e.type === "war.caravan" && e.st === "lost") && (p.bits || 0) - b3 === C.caravan.raidPay.bits, "  stop it: you're paid " + C.caravan.raidPay.bits + " Bits");
} else console.log("  (no enemy land placed for a caravan here; skipped)");
const out = sim._wfOut();
ok(out && Array.isArray(out.r) && Array.isArray(out.o) && Array.isArray(out.c), "the screens get raids, outposts and caravans in the snapshot");
/* ---- the rival takes a side ---- */
({ sim, p } = world()); E = ev(sim); sim._updateWarfront(0.6);
sim._rivalStart = 0; sim._combatReady = () => true; sim._updateRival(0.1);
if (sim.rival && !sim.rival.none) {
  sim._rivalPickSide();
  ok(sim.rival.side && sim.rival.side !== f.a && E.some(e => e.type === "rival.side" && e.vs === f.a), "the rival joins " + sim.rival.side + ", the enemy pressing your side, and you're told");
  ok(sim._rivalView().side === sim.rival.side, "  its side shows on its name tag");
  const rv = sim.rival, x0 = rv.x + 10, y0 = rv.y, s1 = sim._warStrength(rv.side, x0, y0);
  rv.eid = 12345; rv.state = "roam"; const s2 = sim._warStrength(rv.side, x0, y0); rv.eid = null;
  ok(Math.abs(s2 / s1 - D.WARFRONT.rival.pushMul) < 0.01, "  where it's out on the field, its side pushes " + D.WARFRONT.rival.pushMul + "x harder");
  const m0 = p.war ? p.war.m : 0; sim._rivalDown({ x: rv.x, y: rv.y, type: rv.p.form }, { id: p.id });
  ok(p.war.m - m0 >= D.WARFRONT.rival.merit, "  and beating it pays war merit");
  p.side = sim.rival.side; sim._rivalPickSide();
  ok(sim.rival.side !== p.side, "come over to its side and it picks another enemy");
} else console.log("  (no rival on this map; skipped)");
/* ---- the war chronicle ---- */
({ sim, p } = world()); sim._updateWarfront(0.6); sim._wfRaidStart(p); R = sim._wf.raids[0];
sim.enemies.filter(e => e.raid === R.id).forEach(e => { e.dead = true; }); tick(sim, 1);
sim.emit({ type: "war.flip", cx: 1, cy: 1, from: f.b, to: f.a, x: 0, y: 0 }); sim.emit({ type: "war.flip", cx: 2, cy: 1, from: f.b, to: f.a, x: 0, y: 0 });
const ch = sim._chronOut(true);
ok(ch && ch.g[f.a] >= 2 && ch.l[f.b] >= 2, "the chronicle counts land won and lost per side");
ok(ch.ev.some(e => e[1] === "war.raid" && e[2] === "won"), "  and writes down the raid you drove off");
ok(sim._chronOut(false) === undefined, "  it's only sent again when something changes (or every few seconds)");
/* off in Night Siege */
({ sim, p } = world()); sim.noWar = true; sim.time = 5000; sim._updateWarfront(1);
ok(!sim._wf, "none of it in Night Siege (no war there)");
console.log(failed ? `\n${failed} FAILED` : "\nall ok"); process.exit(failed ? 1 : 0);
