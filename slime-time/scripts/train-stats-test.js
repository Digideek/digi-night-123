/* node scripts/train-stats-test.js : what ranch training does, and the three speeds (17z33).
 * The punching bag makes physical hits stronger, the chalkboard special hits, the track the partner faster, and
 * playing adds a little max health, luck and slower-dropping happiness; all small and capped. Sprint Boots speed
 * the keeper up; the partner stays ahead. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes", "shop"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js")); D.world.reset(3);
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function mk() {
  const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 3 });
  sim.phase = "playing"; sim.time = 300; sim.localId = "local"; sim.players.length = 0;
  sim.players.push({ id: "local", form: "plub", level: 5, keeperLevel: 5, hp: 200, maxHp: 200, x: 0, y: 0, mx: 20, my: 0, hasKeeper: true, kind: "host-client", fullness: 100, happiness: 50, bag: {}, bits: 9999 });
  return { sim, A, p: sim.players[0] };
}
/* 17z33 (Isaac): each station does one thing, a little at a time: the bag physical hits, the chalkboard special
 * hits, the track run speed, playing a little max health, luck (crits) and slower-dropping happiness */
let w = mk();
const t0 = Object.assign({}, w.sim._stats(w.p)), bonus0 = Object.assign({}, w.sim._jobBonus(w.p));
w.p.trainStats = { offense: 40, intelligence: 0, agility: 0 }; w.p._statsKey = null;
let t1 = w.sim._stats(w.p);
ok(Math.abs(t1.train.phys - 0.08) < 1e-9 && t1.train.spec === 0 && t1.physMul > t0.physMul * 1.08, "40 at the punching bag: physical hits +8% on their own (more with its STR), special untouched");
w.p.trainStats = { offense: 0, intelligence: 40, agility: 0 }; w.p._statsKey = null; t1 = w.sim._stats(w.p);
ok(Math.abs(t1.train.spec - 0.08) < 1e-9 && t1.train.phys === 0 && t1.specMul > t0.specMul * 1.08, "40 at the chalkboard: special hits +8% on their own (more with its INT), physical untouched");
w.p.trainStats = { offense: 1000, intelligence: 1000, agility: 0 }; w.p._statsKey = null; t1 = w.sim._stats(w.p);
ok(t1.train.phys === 0.15 && t1.train.spec === 0.15, "  both capped at +15%");
w.p.trainStats = { offense: 0, intelligence: 0, agility: 0 }; w.p.bondTrain = 40; w.p._statsKey = null; t1 = w.sim._stats(w.p);
ok(Math.abs(t1.allyMaxHp / t0.allyMaxHp - 1.06) < 1e-9 && Math.abs(t1.allyCrit - t0.allyCrit - 1.6) < 1e-9, "40 Bond from playing: +6% max health and +1.6% crit chance");
w.p.bondTrain = 1000; w.p._statsKey = null; t1 = w.sim._stats(w.p);
ok(Math.abs(t1.allyMaxHp / t0.allyMaxHp - 1.10) < 1e-9 && Math.abs(t1.allyCrit - t0.allyCrit - 3) < 1e-9, "  capped at +10% health and +3% crits");
w.p.trainStats = { offense: 50, intelligence: 50, agility: 50 }; w.p.bondTrain = 50; w.p._statsKey = null;
const bonus1 = w.sim._jobBonus(w.p), dd = k => bonus1[k] - bonus0[k];
ok(["str", "dex", "int", "luk", "agi", "vit"].every(k => dd(k) === 5), "and every 10 points still give status points: 50 of each = +5 STR, DEX, INT, LUK, AGI and VIT");
/* happiness drops slower with Bond */
function joyAfter(bond) { const q = mk(); q.p.bondTrain = bond; q.p.fullness = 0; q.p.happiness = 80; for (let i = 0; i < 100; i++) q.sim._updateCare(q.p, 0.1); return 80 - q.p.happiness; }
const lost0 = joyAfter(0), lost50 = joyAfter(50);
ok(lost0 > 0 && Math.abs(lost50 / lost0 - 0.85) < 0.02, "starving for 10 s: happiness drops " + lost0.toFixed(1) + " with no Bond, " + lost50.toFixed(1) + " with 50 Bond (15% slower)");
/* partner run speed from the track */
w = mk(); const m0 = w.sim._stats(w.p).budSpeedMul;
w.p.trainStats = { offense: 0, intelligence: 0, agility: 60 }; w.p._statsKey = null;
const m1 = w.sim._stats(w.p).budSpeedMul;
ok(Math.abs(m1 / m0 - (1 + 60 * D.SPEEDS.trackPer)) < 1e-9, "60 track Agility: partner runs " + Math.round((m1 / m0 - 1) * 100) + "% faster");
w.p.trainStats.agility = 1000; w.p._statsKey = null;
ok(Math.abs(w.sim._stats(w.p).budSpeedMul / m0 - (1 + D.SPEEDS.trackMax)) < 1e-9, "  capped at +" + D.SPEEDS.trackMax * 100 + "%");
ok(w.sim._stats(w.p).speedMul === mk().sim._stats(mk().p).speedMul, "  and it doesn't make the keeper faster");
/* Sprint Boots */
w = mk(); w.sim.farm = { active: true }; const s0 = w.sim._stats(w.p).speedMul;
for (let i = 0; i < 5; i++) ok(w.A.act({ type: "shop.buy", id: "local", item: "sprintBoots" }).ok, "Sprint Boots level " + (i + 1) + " bought");
const r6 = w.A.act({ type: "shop.buy", id: "local", item: "sprintBoots" });
ok(!r6.ok && r6.reason === "Maxed out", "a sixth: " + r6.reason);
w.p._statsKey = null; const s5 = w.sim._stats(w.p).speedMul;
ok(Math.abs(s5 / s0 - 1.3) < 1e-9 && w.sim._stats(w.p).budSpeedMul === mk().sim._stats(mk().p).budSpeedMul, "level 5 boots: keeper +30%, the partner's own speed untouched");
/* the partner keeps ahead of a fast keeper */
const c0 = w.sim._snap ? w.sim._snap(0, 0, 10, 600) : { x: 0, y: 0 };
w.p.x = c0.x; w.p.y = c0.y; w.p.mx = c0.x - 120; w.p.my = c0.y; w.p.faint = 0; w.p.budInvuln = 0; w.p.facing = 1; w.p.moving = true;
const keeperSpd = (D.KEEPER && D.KEEPER.speed || 168) * s5, mx0 = w.p.mx;
const fn = Object.keys(mission.MissionSim.prototype).find(k => /^_move(Partner|Bud)/.test(k));
w.sim[fn](w.p, 0.1);
ok((w.p.mx - mx0) / 0.1 > keeperSpd, "with fast boots the partner still outruns the keeper (" + Math.round((w.p.mx - mx0) / 0.1) + " vs " + Math.round(keeperSpd) + " px/s)");
console.log(failed ? "train-stats-test: " + failed + " failed" : "train-stats-test: all passed"); process.exit(failed ? 1 : 0);
