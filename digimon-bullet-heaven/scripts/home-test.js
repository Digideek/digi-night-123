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
/* node scripts/home-test.js : 17z33 (Isaac). Your home biome: start there, its raids, respawns, the farm, land power,
 * the digivolution gate, land-minutes; and freelance. */
function world(choice, mode, guardian) {
  W.reset(7); W.setTime(100);
  const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D }), A = new auth.Authority({ sim, seed: 7 });
  sim.phase = "playing"; sim.time = 10; sim.runMode = mode || "open";
  A.join({ id: "a", kind: "host-client", hasTamer: true, form: "agumon", x: 0, y: 0, mx: 20, my: 0, level: 8 });
  const p = sim.player("a"); p.hatchLeft = 0; p.form = "agumon"; p.level = 8; p.monInvuln = 1e9; p.tamerInvuln = 1e9;
  sim.setHomeChoice(choice, guardian);
  sim._updateHome(0.1);
  return { sim, A, p };
}
const sides = Object.keys(D.biomes.DEFS);
const near = {}; for (let r = 0; r <= 30; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue; const o = W.cellOwner(x, y); if (o && near[o] == null) near[o] = r; }
const pick = sides.filter(s => near[s] != null && near[s] >= 2).sort((a, b) => near[a] - near[b])[0];
ok(!!pick, "a biome to call home that isn't the start's own (" + pick + ", " + near[pick] + " cells out)");
const { sim, A, p } = world(pick, "open");
ok(sim.home && W.cellOwner(sim.home.cx, sim.home.cy) === pick, "the home stands in its land");
ok(p.side === pick && !p.free && Math.hypot(p.x - sim.home.x, p.y - sim.home.y) < 260, "you start at home, on its side");
ok(sim._startZone(sim.home.x + 50, sim.home.y) >= 2, "the land round home stays gentle for a fresh egg");
ok(!A.progression.act({ type: "side.pick", id: "a", side: sides.find(s => s !== pick) }).ok, "can't change sides with a home");
/* land power */
p.mx = sim.home.x; p.my = sim.home.y; ok(sim._landTag(p) === "own" && sim._landDmg(p) > 1 && sim._landXp(p) > 1, "on your own land: harder hits, more XP");
let deep = null; for (let r = 4; r < 30 && !deep; r++) for (let y = -r; y <= r && !deep; y++) for (let x = -r; x <= r; x++) { const cx = sim.home.cx + x, cy = sim.home.cy + y; let mine = false; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (W.cellOwner(cx + k, cy + j) === pick) mine = true; if (!mine) { deep = { cx, cy }; break; } }
p.mx = (deep.cx + 0.5) * span; p.my = (deep.cy + 0.5) * span; ok(sim._landTag(p) === "deep" && sim._landDmg(p) < 1, "deep in enemy land: weaker");
/* the gate */
const ult = Object.keys(D.SPECIES).find(k => D.SPECIES[k].stage === "Ultimate");
ok(sim.home.start > 0, "it knows how much land your side held at the start (" + Math.round(sim.home.start * 100) + "%)");
sim.home.share = sim.home.start; sim.home.shareT = sim.time; ok(!sim._homeGate(p, ult), "no more land than at the start: no Ultimate yet");
sim.home.share = Math.min(0.9, sim.home.start * 1.5 + 0.01); sim.home.shareT = sim.time; ok(sim._homeGate(p, ult), "take more land: it can");
/* raids */
sim.home.raidAt = 0.05; sim.time = 400; sim._updateHome(0.1);
const raiders = sim.enemies.filter(e => e.homeRaid && !e.dead);
ok(raiders.length >= 3 && raiders.every(e => e.war && e.war !== pick), "a raid comes for your home (" + raiders.length + ", from " + (raiders[0] && raiders[0].war) + ")");
const t0 = raiders[0], tgt = sim._warAct(t0, 1e12, 0.1);
ok(tgt && Math.hypot(tgt.x - sim.home.x, tgt.y - sim.home.y) < 60, "raiders march on it");
raiders.forEach(e => { e.x = sim.home.x + 20; e.y = sim.home.y; });
const hp0 = sim.home.hp; sim._updateHome(1); ok(sim.home.hp < hp0, "raiders at the walls wear it down");
/* respawn at home, alone in Open World */
p.mx = sim.home.x; p.x = 5000; p.y = 5000; ok(sim._fall(p) && Math.hypot(p.x - sim.home.x, p.y - sim.home.y) < 700, "fall alone in Open World: start over at home");
/* it falls */
sim.home.hp = 0; sim._updateHome(0.1);
ok(!sim.home.alive, "it falls");
ok(!A.progression.act({ type: "farm.enter", id: "a" }).ok, "and the farm with it");
ok(!sim._fall(p), "no more respawns");
/* one life: losing home ends the run */
const B = world(pick, "survival"); B.sim.home.hp = 0; B.sim._updateHome(0.1); ok(B.sim.runOver, "one life: losing your home ends the run");
/* guards and the stationed Hatchery Digimon */
const G = world(pick, "open", { form: "gabumon", stage: 3, pers: "brave", name: "Gabu" });
G.sim.home.guardT = 0; G.sim._updateHome(0.1);
const gd = G.sim.enemies.filter(e => e.homeGuard && !e.dead), hg = gd.find(e => e.hatchGuard);
ok(gd.length >= 2 && hg && hg.type === "gabumon" && hg.war === pick, "guards at home, and your Hatchery Gabumon with them");
ok(G.sim._spares("a", hg), "your guardian is on your side");
/* land-minutes and the score */
G.sim.home.share = 0.5; G.sim.home.shareT = G.sim.time; G.sim._updateHome(60);
const rec = G.sim._runRecord(G.p); ok(rec.landMin > 0.4 && rec.home === pick, "land-minutes go on the record (" + rec.landMin + ")");
/* freelance */
const F = world("free", "open");
ok(F.p.free && !F.p.side && !F.sim.home, "freelance: no home, no side");
ok(!F.A.progression.act({ type: "side.pick", id: "a", side: pick }).ok, "and none will have you");
ok(F.sim._landXp(F.p) > 1, "a freelancer earns more XP");
ok(F.sim._homeGate(F.p, ult), "no land gate for a freelancer");
/* 17z33b (Isaac): online, everyone picks their own home */
const other = sides.filter(s => s !== pick && near[s] != null).sort((a, b) => near[a] - near[b])[0];
const M = world(pick, "open", { form: "gabumon", stage: 3, name: "Gabu" });
M.A.join({ id: "b", kind: "client", hasTamer: true, form: "agumon", x: 0, y: 0, mx: 20, my: 0, homePick: other, homeGuard: { form: "veemon", stage: 2, name: "Vee" } });
M.A.join({ id: "c", kind: "client", hasTamer: true, form: "agumon", x: 0, y: 0, mx: 20, my: 0, homePick: pick });
M.A.join({ id: "d", kind: "client", hasTamer: true, form: "agumon", x: 0, y: 0, mx: 20, my: 0 });
M.A.join({ id: "e", kind: "client", hasTamer: true, form: "agumon", x: 0, y: 0, mx: 20, my: 0, homePick: "free" });
M.sim._updateHome(0.1);
const pb = M.sim.player("b"), pc = M.sim.player("c"), pd = M.sim.player("d"), pe = M.sim.player("e");
const hB = M.sim._homeBySide(other);
ok(M.sim.homes.length === 2 && hB && pb.side === other && M.p.side === pick, "a friend who picks another biome gets their own home and side (" + other + ")");
ok(Math.hypot(pb.x - hB.x, pb.y - hB.y) < 260, "and starts at it");
ok(pc.side === pick && M.sim._homeOf(pc) === M.sim.home, "a friend who picks the same biome shares your home");
ok(pd.side === pick, "a friend whose game sent no pick takes the host's");
ok(pe.free && !pe.side, "a friend can go Freelance while you have a home");
ok(M.sim._landXp(pe) > 1 && M.sim._landXp(M.p) >= 1, "the freelancer gets the freelance pay");
hB.guardT = 0; M.sim.home.guardT = 0; M.sim._updateHome(0.1);
const gB = M.sim.enemies.filter(e => e.homeGuard && !e.dead && e.guardOf === other), vee = gB.find(e => e.hatchGuard);
ok(gB.length >= 2 && vee && vee.type === "veemon", "their home has its own guards, and their stationed Veemon");
ok(M.sim._spares("a", vee) && M.sim._spares("b", M.sim.enemies.find(e => e.hatchGuard && e.guardOf === pick)), "everyone's guards are the team's: nobody hits them");
ok(M.sim._homeFoe(M.sim.home) !== other && M.sim._homeFoe(hB) !== pick, "the team's biomes don't raid each other's homes");
hB.raidAt = 0.05; M.sim.time = 400; M.sim._updateHome(0.1);
const rB = M.sim.enemies.filter(e => e.homeRaid && !e.dead && e.raidOn === other);
ok(rB.length >= 3, "raids come for their home too");
const tg = M.sim._warAct(rB[0], 1e12, 0.1); ok(tg && Math.hypot(tg.x - hB.x, tg.y - hB.y) < 60, "and march on that home, not yours");
const hpA = M.sim.home.hp; rB.forEach(e => { e.x = hB.x + 10; e.y = hB.y; }); M.sim._updateHome(1);
ok(hB.hp < hB.max && M.sim.home.hp === hpA, "raiders wear down only the home they came for");
const v = M.sim._homeView(); ok(v.all.length === 2 && v.of.b === other && v.of.a === pick && v.of.e === "free", "the snapshot has every home and whose is whose");
hB.hp = 0; M.sim._updateHome(0.1);
ok(!hB.alive && M.sim.home.alive, "their home can fall while yours stands");
ok(!M.A.progression.act({ type: "farm.enter", id: "b" }).ok, "their farm is gone");
ok(M.sim._homeReport("b") && M.sim._homeReport("b").homeFell, "their stationed one reports its home fell");
const M2 = world(pick, "survival"); M2.A.join({ id: "b", kind: "client", hasTamer: true, form: "agumon", x: 0, y: 0, mx: 20, my: 0, homePick: other }); M2.sim._updateHome(0.1);
M2.sim.coop = true; M2.sim._homeBySide(other).hp = 0; M2.sim._updateHome(0.1);
const m2b = M2.sim.player("b");
ok(!M2.sim.runOver && m2b.homeOut && m2b.downed && !M2.p.downed, "one life with friends: only the players of the fallen home are out; the run goes on");
ok(M2.sim._homeView().out.indexOf("b") >= 0, "the snapshot says who's out");
const PR = require(path.join(root, "js/party-rules.js")); ok(!PR || !PR.isDownedUnit || !PR.isDownedUnit({ hp: 0, ref: m2b }), "and nobody can revive them");
M2.sim.home.hp = 0; M2.sim._updateHome(0.1); ok(M2.sim.runOver, "when your own home falls too, nobody's left: the run ends");
/* not in Night Siege */
const S = world(pick, "siege"); ok(!S.sim.home && !S.sim.homeChoice, "Night Siege leaves the biomes out");
console.log(failed ? failed + " FAILED" : "home-test: all ok");
process.exit(failed ? 1 : 0);
