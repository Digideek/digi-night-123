/* node scripts/slimepod-test.js : 17z33 (Isaac). The Slimepod: models with sockets, parts that give buffs,
 * swapped before or during a run. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
/* the stash, as game.js keeps it */
let ST = {}; D.stash = { get: () => ST, write: () => {} };
let rank = 1; D.profile = { rank: { now: () => ({ rank }) } };
require(path.join(root, "js/items.js"));
const IT = D.items;
const s0 = IT.stash();
ok(s0.gear.p_mono && s0.gear.p_aa, "every keeper starts with two parts");
ok(IT.curModel().id === "dv01" && IT.sockets().length === 3, "the first Slimepod: three sockets");
let l = IT.loadout(); ok(l.dv.model === "dv01" && l.dv.parts.length === 2, "the starter parts are in");
ok(!IT.setModel("d3"), "the Pod Mk II needs Keeper Rank 5");
rank = 5; ok(IT.setModel("d3") && IT.sockets().length === 4, "at rank 5: Pod Mk II, four sockets");
ok(!IT.setPart("antenna0", "p_long"), "can't fit a part you don't have");
IT.give(IT.byId("p_long")); l = IT.loadout();
ok(l.dv.parts.indexOf("p_long") >= 0, "a found part goes straight into an empty socket");
ok(!IT.setPart("screen0", "p_long"), "an antenna won't go in the screen socket");
IT.give(IT.byId("p_holo")); ok(IT.setPart("screen0", "p_holo") && IT.loadout().dv.parts.indexOf("p_mono") < 0, "swapping a part");
rank = 12; IT.setModel("dpower"); IT.give(IT.byId("p_power"));
ok(IT.loadout().dv.parts.indexOf("p_power") >= 0, "Pod Mk III: the card slot");
rank = 1; ok(IT.curModel().id === "dv01", "a model you haven't earned falls back to the first");
rank = 12;
/* the buffs in the sim */
function fresh(gear) {
  const sim = new mission.MissionSim({ seed: 9, hz: auth.TICK_HZ, data: D }); const a = new auth.Authority({ sim: sim, seed: 9 });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "plub", level: 5, hp: 100, maxHp: 100, x: 0, y: 0, mx: 20, my: 0, hasKeeper: true, kind: "human", faint: 0, gear: gear });
  return { sim, a, p: sim.players[0] };
}
const A = fresh(null), B = fresh(IT.loadout());
const sa = A.sim._stats(A.p), sb = B.sim._stats(B.p);
ok(sb.damageMul > sa.damageMul * 1.17, "Holo Screen + Power Chip + Pod Mk III: more damage (" + (sb.damageMul / sa.damageMul).toFixed(3) + "x)");
ok(sb.magnetMul > sa.magnetMul * 1.25, "Long Antenna: pickup range");
ok(B.sim._gear(B.p).burst > 1.09 && B.sim._gear(B.p).xp > 1.07, "warp meter and XP");
/* changing it mid-run */
const r = B.a.progression.act({ type: "gear.dv", id: "local", gear: { dv: { model: "dv01", parts: ["p_aa", "x_fake", "u_str"] }, sigil: ["c_weather", "m_fire"] } });
const sc = B.sim._stats(B.p);
ok(r.ok && B.p.gear.dv.parts.join() === "p_aa", "mid-run change: only real parts are kept");
ok(B.p.gear.sigil.join() === "c_weather", "and only Sigil Pieces in sigil sockets");
ok(sc.damageMul < sb.damageMul && sc.allyMaxHp > sa.allyMaxHp, "the stats follow the change");
ok(!B.a.progression.act({ type: "gear.dv", id: "local", gear: { dv: { model: "nope" } } }).ok, "an unknown model is refused");
console.log(failed ? failed + " FAILED" : "slimepod-test: all ok");
process.exit(failed ? 1 : 0);
