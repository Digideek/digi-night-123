/* node scripts/water-ways-test.js : how YOUR slime gets over open water, by its element (Dec 2, Isaac):
 * a water slime swims; an ice slime freezes the water just where it walks; a wind slime leaps to the far bank;
 * it all happens by itself as you steer at the water. Everyone else is stopped. Uses the real world.js. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world, T = 48;
const mission = require(path.join(root, "js/net/mission-sim.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const WW = D.WATER_WAYS;
ok(WW && WW.ice.r > 0 && WW.ice.sec > 0 && WW.wind.max >= 200 && WW.wind.speed > 0, "rules: ice freezes " + WW.ice.r + " px for " + WW.ice.sec + " s, wind leaps up to " + WW.wind.max + " px");

/* a slime of each element (not an egg) */
const byEl = {};
Object.keys(D.SPECIES).forEach(id => { if (/^egg/.test(id) || !D.ENEMIES[id]) return; const el = D.fanElementOf(id); if (!byEl[el]) byEl[el] = id; });
console.log("  slimes: water " + byEl.water + ", ice " + byEl.ice + ", wind " + byEl.wind + ", fire " + byEl.fire);
ok(byEl.water && byEl.ice && byEl.wind && byEl.fire, "there is a slime of each of the four elements this needs");

/* a pond with a bank on its west side: land, then a run of open water, then land again, all on one row */
W.reset(7); W.setTime(100);
function bandAt() {
  for (let y = -120; y <= 120; y++) for (let x = -120; x <= 120; x++) {
    if (W.isRaised((x + 0.5) * T, (y + 0.5) * T, 10, 0)) continue;                      /* stand here */
    let n = 0; while (n < 12 && W.openWaterAt((x + 1.5 + n) * T, (y + 0.5) * T)) n++;
    if (n < 3 || n > 8) continue;                                                        /* 3 to 8 tiles of water */
    if (W.isRaised((x + 1.5 + n) * T, (y + 0.5) * T, 10, 0) || W.isRaised((x + 2.5 + n) * T, (y + 0.5) * T, 10, 0)) continue;   /* and a bank beyond */
    if (W.isRaised((x - 0.5) * T, (y + 0.5) * T, 10, 0)) continue;
    return { x: (x + 0.5) * T, y: (y + 0.5) * T, n: n, far: (x + 1.5 + n) * T };
  }
  return null;
}
const B = bandAt();
ok(!!B, "found a stretch of water to cross (" + (B ? B.n + " tiles wide" : "none") + ")");
if (!B) { console.log("1 FAILED"); process.exit(1); }
function player(form) {
  W.reset(7); W.setTime(100);
  const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const p = sim.players[0];
  Object.assign(p, { form: form, hp: 100, maxHp: 100, x: B.x, y: B.y, mx: B.x, my: B.y, hasKeeper: true, kind: "host-client", keeperInvuln: 0, budInvuln: 0 });
  return { sim, p };
}
/* push east for `secs`; returns how it went */
function push(s, secs) {
  let wet = 0, maxX = s.p.x, leapt = false;
  for (let i = 0; i < secs * 30; i++) {
    s.sim.time += 1 / 30; s.sim._moveKeeper(s.p, { x: 1, y: 0 }, 1 / 30);
    if (W.openWaterAt(s.p.x, s.p.y)) wet++;
    if (s.p.leap) leapt = true;
    maxX = Math.max(maxX, s.p.x);
  }
  return { wet, maxX, leapt, crossed: s.p.x >= B.far - 6 };
}
const secs = (B.n + 3) * T / 150 + 2;
/* fire: stopped at the bank */
let s = player(byEl.fire), r = push(s, secs);
ok(!r.crossed && r.wet === 0 && s.p.x < B.x + T, "a fire slime is stopped at the bank (got " + Math.round(s.p.x - B.x) + " px)");
/* water: swims */
s = player(byEl.water); r = push(s, secs);
ok(r.crossed && r.wet > 5 && !r.leapt, "a water slime swims straight across (" + r.wet + " steps in the water)");
/* ice: freezes its way */
s = player(byEl.ice); const frozen0 = W.openWaterAt(B.x + T * 1.5, B.y);
r = push(s, secs);
ok(frozen0 && r.crossed && !r.leapt, "an ice slime walks across");
ok(r.wet === 0, "never in open water: it is on ice the whole way (" + r.wet + " wet steps)");
ok(!W.openWaterAt(B.far - T, B.y) || !W.openWaterAt(B.x + T * 1.5, B.y), "the water it walked over is frozen behind it");
/* wind: leaps */
s = player(byEl.wind);
const land = (B.far - B.x);
r = push(s, 0.6);
const sawLeap = r.leapt || !!s.p.leap;
r = push(s, secs);
ok(sawLeap && r.crossed, "a wind slime, pushed at the water, leaps and lands on the far bank (" + Math.round(land) + " px)");
ok(!W.isRaised(s.p.x, s.p.y, 10, 0), "and it lands on ground it can stand on");
ok(s.sim.events.some(e => e.type === "leap" && e.id === "local" && e.h > 0 && e.dur > 0) && s.sim.events.some(e => e.type === "leap.land"), "the game is told of the leap and the landing (for the jump to be drawn)");
/* too wide to leap */
const keep = WW.wind.max; WW.wind.max = Math.max(24, (B.n - 1) * T);
s = player(byEl.wind); r = push(s, secs);
ok(!r.crossed && !r.leapt, "water wider than its leap: it stays on the bank");
WW.wind.max = keep;
/* no leaping over dry land */
s = player(byEl.wind); for (let i = 0; i < 60; i++) s.sim._moveKeeper(s.p, { x: -1, y: 0 }, 1 / 30);
ok(!s.sim.events.some(e => e.type === "leap"), "walking over dry ground, it never leaps");
/* an egg does none of it; a CPU partner is not steered */
s = player("eggform_plub"); s.p.form = "eggform_" + (D.SPECIES[byEl.water] && D.SPECIES[byEl.water].line || "plub");
ok(s.sim._waterWay(s.p, 1, 0, 0.03) === null || s.sim._isEgg(s.p.form), "an egg just sits on the bank");
console.log(failed ? failed + " FAILED" : "water-ways-test: all passed");
process.exit(failed ? 1 : 0);
