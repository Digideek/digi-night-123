/* node scripts/rally-test.js : making the multiplayer feel real (Dec 4, Isaac; js/net/rally-sim.js, event-sim.js blight).
 * Blight Fall spreads fast and can end the run for everyone; wipe it out together and everyone is paid. A truce while a
 * world event is on. Most Wanted on the leader, with a growing price on their head. A Sky Cache between the keepers.
 * Turf news to everyone, with names. Uses the real world.js. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes", "broodmother"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world;
const mission = require(path.join(root, "js/net/mission-sim.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const C = D.WORLD_EVENTS, B = C.blight, R = D.RALLY;

function newSim(seed, players) {
  W.reset(seed || 7); W.setTime(1000);
  const sim = new mission.MissionSim({ seed: seed || 7, hz: 30, data: D });
  sim.phase = "playing"; sim.time = 1000; sim.localId = "local"; sim.runMode = "survival";
  sim.players.length = 0;
  (players || ["local", "g1"]).forEach((id, i) => sim.players.push({ id, name: id === "local" ? "Isaac" : "Mike", form: "plub", level: 20, xp: 0, bits: 0, kills: 0, hp: 500, maxHp: 500, x: 6000 + i * 600, y: 6000, mx: 6000 + i * 600, my: 6000, faint: 0, downed: false, hasKeeper: true, kind: "human", keeperHp: 100 }));
  return sim;
}
function step(sim, sec, fn) { for (let i = 0; i < sec; i++) { sim.time += 1; (fn || (s => s._updateWev(1)))(sim); } }
function evs(sim, type) { return sim.events.filter(e => e.type === type); }

/* never on the solo roll */
const probe = new mission.MissionSim({ seed: 1, hz: 30, data: D });
let solo = 0; for (let s = 1; s <= 2000; s++) probe._wevPlanFor(s * 7919).forEach(p => { if (p.kind === "blight") solo++; });
ok(solo === 0 && C.kinds.indexOf("blight") >= 0, "Blight Fall comes only with company (never on the solo roll)");

/* it lands */
let sim = newSim(7);
sim.wevForce("blight");
ok(evs(sim, "wev.warn").length === 1 && sim.wev.kind === "blight", "it's announced to everyone first");
step(sim, C.warn + 1);
let ev = sim.wev, mom = ev && ev.boss;
const blight = () => sim.enemies.filter(e => !e.dead && e.blight === ev.n && e.plague);
ok(mom && mom.type === "broodmother" && mom.plague && blight().length >= B.pack + 1, "the Brood Mother lands, infected, with her brood of " + B.pack);
ok(D.ENEMIES.broodmother.noWild && D.biomes.homeOf("broodmother") === null, "she is never a wild slime");
/* it spreads */
for (let i = 0; i < 20; i++) { const e = sim.spawnEnemy("plub", { keepType: true, quiet: true, x: mom.x + 60 + (i % 5) * 30, y: mom.y + 90 + Math.floor(i / 5) * 30 }); if (e) { e.plague = null; e.blight = null; } }
const n0 = blight().length; step(sim, 30); const n30 = blight().length;
ok(n30 > n0 && n30 <= n0 + 20, "and spreads fast (spores, and the land itself), but not instantly: " + n0 + " to " + n30 + " in 30 seconds");
ok(evs(sim, "wev.state").some(e => e.blight && e.blight.n > 0), "everyone sees how many are left to wipe out");
ok(sim.wev.land > 0 && W.cellOwner(W.cellOf(mom.x, mom.y).cx, W.cellOf(mom.x, mom.y).cy) === "blight", "the land it crosses turns to the Blight (" + sim.wev.land + " areas)");
const landWas = Object.assign({}, sim.wev.cells);
/* wipe it out: everyone paid, more than usual */
sim.events.length = 0;
mom = ev.boss;
blight().forEach(e => { if (e !== mom) sim._killEnemy(e, sim.players[0]); });
ok(sim.wev && sim.wev.kind === "blight", "killing the brood isn't enough while the Mother lives");
sim._killEnemy(mom, sim.players[0]);
step(sim, 1);
let end = evs(sim, "wev.end")[0];
ok(end && end.won && end.pay.local && end.pay.g1, "wipe out every last one: won, and both players are paid");
ok(Object.keys(landWas).every(k => { const c = k.split(",").map(Number); return W.cellOwner(c[0], c[1]) !== "blight"; }), "and the land goes back to whoever held it");

/* no limit, no clock: however far it gets, it never ends the run by itself */
sim = newSim(9); sim.wevForce("blight"); step(sim, C.warn + 1); ev = sim.wev;
for (let i = 0; i < 80; i++) { const e = sim.spawnEnemy("plub", { keepType: true, quiet: true, x: ev.x + 300 + (i % 10) * 40, y: ev.y + Math.floor(i / 10) * 40 }); if (e && sim._infect(e, ev.boss)) e.blight = ev.n; }
sim.events.length = 0; step(sim, 600);
ok(sim.wev && sim.wev.kind === "blight" && !sim.runOver && !evs(sim, "runOver").length, "80 infected and ten minutes on: still going, and the run isn't over (only everyone being down ends it)");
/* never before 7 minutes */
let early = 0;
for (let sd = 1; sd <= 40; sd++) {
  const sm = newSim(30 + sd); sm.time = 0; sm._updateWev(0); sm._wevSched.length = 0;
  for (let t = 0; t < B.minTime - C.warn - 1; t++) { sm.time += 1; sm._updateWev(1); if (sm.wev && sm.wev.kind === "blight") early++; }
}
ok(early === 0, "never in the first " + B.minTime / 60 + " minutes of a run");

/* late in a run too (the Mother is an Emperor if one can be had, a King if not) */
sim = newSim(23); sim.time = 1800; sim.wevForce("blight"); step(sim, C.warn + 1);
ok(sim.wev && sim.wev.boss && sim.wev.boss.plague, "it lands late in a run too");

/* truce */
sim = newSim(11); sim.players.forEach(p => { p.pvpFlag = true; });
ok(sim._pvpFoes(sim.players[0], sim.players[1]), "two players with their PvP flags up can fight");
sim.wevForce("rampage"); step(sim, C.warn + 1); sim._updateRally(0.1);
ok(sim.truce && !sim._pvpFoes(sim.players[0], sim.players[1]) && evs(sim, "rally.truce").some(e => e.on), "while a world event is on: TRUCE, they can't");
sim._killEnemy(sim.wev.boss, sim.players[0]); sim._updateRally(0.1);
ok(!sim.truce && sim._pvpFoes(sim.players[0], sim.players[1]), "when it's over they can again");

/* Most Wanted */
sim = newSim(13); sim.players[0].level = 30; sim.players[1].level = 22;
const rally = s => s._updateRally(1);
step(sim, 25, rally);
ok(sim.players[0].wanted && !sim.players[1].wanted && evs(sim, "rally.wanted").some(e => e.id === "local" && e.name === "Isaac"), "the leader is Most Wanted, and everyone's told who");
const price0 = sim._rallyBounty(sim.players[0]); step(sim, 300, rally); const price1 = sim._rallyBounty(sim.players[0]);
ok(price1 > price0 && price1 <= R.wanted.max, "the price on their head grows while they stay on top (" + price0 + " to " + price1 + ")");
const bits0 = sim.players[1].bits; sim._bountyOnKo(sim.players[1], sim.players[0]);
ok(sim.players[1].bits - bits0 >= price1 && !sim.players[0].wanted && evs(sim, "rally.wanted.claimed").length === 1, "beat them in PvP and it's yours");
let s1 = newSim(15, ["local"]); step(s1, 60, rally);
ok(!s1.players[0].wanted, "never alone: it needs company");

/* Sky Cache */
sim = newSim(17); sim.spireChests = [];
step(sim, R.cache.first[1] + 2, rally);
const warn = evs(sim, "rally.cache.warn")[0];
ok(warn && Math.abs(warn.x - 6300) < 300, "a Sky Cache is called between the players, with a warning");
step(sim, R.cache.warn + 1, rally);
const sky = sim.spireChests.find(c => c.sky);
ok(sky && evs(sim, "rally.cache.land").length === 1, "it lands");
const p2 = sim.players[1]; p2.x = p2.mx = sky.x; p2.y = p2.my = sky.y; const pb = p2.bits;
sim._takeChest(p2, null);
ok(p2.bits - pb >= R.cache.bits[0] && evs(sim, "rally.cache.won").some(e => e.id === "g1"), "first to open it takes it, and everyone hears who");

/* turf news */
sim = newSim(19); sim.players[0].side = "snow"; sim.players[1].side = "volcano";
let census = { total: 100, by: { snow: 20, volcano: 40, plains: 40 } }; sim._domCensus = () => census;
step(sim, 11, rally); sim.events.length = 0;
census = { total: 100, by: { snow: 55, volcano: 45, plains: 0 } }; step(sim, 11, rally);
const tn = evs(sim, "rally.turf");
ok(tn.some(e => e.side === "snow" && e.mark === 50 && e.names[0] === "Isaac") && tn.some(e => e.side === "plains" && e.gone), "everyone hears when a side passes half the land (with its players' names) or is wiped out");

console.log(failed ? "rally-test: " + failed + " failed" : "rally-test: all passed");
process.exit(failed ? 1 : 0);
