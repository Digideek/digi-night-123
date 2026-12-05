/* node scripts/home-shop-test.js : Dec 3 (Isaac). Your home grows: goo walls, turrets, guards, a sturdier home, land,
 * bought from Old Glop or found in chests (home-sim.js _homeUp). */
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

function world(choice, mode, guardian) {
  W.reset(7); W.setTime(100);
  const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D }), A = new auth.Authority({ sim, seed: 7 });
  sim.phase = "playing"; sim.time = 10; sim.runMode = mode || "open";
  A.join({ id: "a", kind: "host-client", hasKeeper: true, form: "plub", x: 0, y: 0, mx: 20, my: 0, level: 8 });
  const p = sim.player("a"); p.hatchLeft = 0; p.form = "plub"; p.level = 8; p.budInvuln = 1e9; p.keeperInvuln = 1e9;
  sim.setHomeChoice(choice, guardian);
  sim._updateHome(0.1);
  return { sim, A, p };
}

const sides = Object.keys(D.biomes.DEFS);
const pick = sides.find(s => D.WAR && D.WAR.color && D.WAR.color[s]) || sides[0];
const { sim, A, p } = world(pick, "open");
const h = sim.home, HU = D.HOME.up;
ok(h && h.up && h.up.wall === 0 && h.up.turret === 0, "a new home starts bare");
/* buying from Old Glop: the home items are always on his shelf while you have a home */
sim.merchant = { open: true, visit: 1 }; p.bits = 1000;
let r = A.progression.act({ type: "shop.buy", id: "a", item: "homeWall" });
ok(r.ok && h.up.wall === 1 && p.bits === 1000 - 35, "bought a Goo Wall: level 1, 35 Drops");
r = A.progression.act({ type: "shop.buy", id: "a", item: "homeWall" });
ok(r.ok && h.up.wall === 2 && r.price > 35, "the next one costs more (" + r.price + ")");
/* walls cut raid damage */
const raider = sim.spawnEnemy(Object.keys(D.ENEMIES)[0], { x: h.x + 10, y: h.y, keepType: true });
raider.homeRaid = 1; raider.raidOn = h.side; raider.war = "zzz";
const hp0 = h.hp; h.raidAt = 999; sim._updateOneHome(h, 1);
const want = D.HOME.raid.dmg * (1 - 2 * HU.wall.cut);
ok(Math.abs((hp0 - h.hp) - want) < 0.6, "raiders at goo walls (2) do " + (1 - 2 * HU.wall.cut) * 100 + "% damage (" + (hp0 - h.hp).toFixed(2) + ")");
/* sturdier */
const m0 = h.max; r = A.progression.act({ type: "shop.buy", id: "a", item: "homeHeart" });
ok(r.ok && h.max === m0 + D.HOME.home.hp * HU.heart.hp, "Sturdy Home: +" + D.HOME.home.hp * HU.heart.hp + " health");
/* turret shoots the raider */
r = A.progression.act({ type: "shop.buy", id: "a", item: "homeTurret" });
const evs = []; const em = sim.emit.bind(sim); sim.emit = e => { evs.push(e); em(e); };
const rh = raider.hp; h.turT = 0; sim._homeTurrets(h, 0.1);
ok(r.ok && h.up.turret === 1 && evs.some(e => e.type === "home.shot") && raider.hp < rh, "a turret shoots the raider (" + Math.round(rh - raider.hp) + " damage)");
/* guards */
let g0 = sim.enemies.filter(e => !e.dead && e.homeGuard && e.guardOf === h.side).length;
r = A.progression.act({ type: "shop.buy", id: "a", item: "homeGuard" }); sim._homeGuards(h);
let g1 = sim.enemies.filter(e => !e.dead && e.homeGuard && e.guardOf === h.side).length;
ok(r.ok && g1 === D.HOME.guards.n + 1, "Home Guard: " + g1 + " guards (was " + g0 + ")");
/* land */
const before = []; for (let y = h.cy - 12; y <= h.cy + 12; y++) for (let x = h.cx - 12; x <= h.cx + 12; x++) if (W.cellOwner(x, y) === h.side) before.push(1);
r = A.progression.act({ type: "shop.buy", id: "a", item: "homeLand" });
let after = 0; for (let y = h.cy - 12; y <= h.cy + 12; y++) for (let x = h.cx - 12; x <= h.cx + 12; x++) if (W.cellOwner(x, y) === h.side) after++;
ok(r.ok && after > before.length && after <= before.length + HU.land.cells, "Biome Sprout: your land spreads (" + before.length + " -> " + after + " cells)");
/* the cap */
h.up.wall = HU.wall.max; r = A.progression.act({ type: "shop.buy", id: "a", item: "homeWall" });
ok(!r.ok, "a full upgrade can't be bought again (" + r.reason + ")");
/* chests: home pickups only fit a home that can take them */
const fits = []; for (let i = 0; i < 400; i++) fits.push(sim._lootRoll(p).id);
ok(fits.indexOf("l_brick") < 0 && fits.some(id => D.LOOT.list.find(x => x.id === id).home), "a chest never offers a goo wall your home can't take, but other home pickups turn up");
const fp = { id: "z", free: true }; const fr = []; for (let i = 0; i < 300; i++) fr.push(sim._lootRoll(fp));
ok(fr.every(it => !it.home), "a freelancer never gets home pickups");
/* the look grows */
global.DBH.getRun = () => null;
try { require(path.join(root, "js/home-ui.js")); } catch (e) {}
const T2 = D.homeUi && D.homeUi.tierOf;
ok(T2 && T2({ up: {}, share: 0 }) === 0 && T2({ up: { wall: 2, turret: 2 }, share: 0 }) === 1 && T2({ up: { wall: 5, turret: 4 }, share: 0.1 }) === 2 && T2({ up: { wall: 5, turret: 4, heart: 5, guard: 3 } }) === 3, "the home looks like a hut, then a house, a fortress, a castle as it grows");
/* Dec 3: a home is built of its owner's slime's element, and changes at the branch */
if (!D.fanElementOf) { ["ro-stats", "species-catalog", "moves"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} }); }
const waterForm = Object.keys(D.SPECIES).find(id => !D.SPECIES[id].hatchTo && D.fanElementOf(id) === "water");
const iceForm = Object.keys(D.SPECIES).find(id => !D.SPECIES[id].hatchTo && D.fanElementOf(id) === "ice");
p.form = waterForm; const elW = sim._homeEl(h); p.form = iceForm; const elI = sim._homeEl(h);
ok(elW === "water" && elI === "ice" && sim._homeView().all[0].el === "ice", "the home is built of its slime's element, and turns from water to ice at the branch");
/* Dec 3: the paid slimes have one home each */
["metal-moves", "gummy-moves", "gold-moves", "elements", "egg-lines", "branches", "metal-line", "gummy-line", "gold-line"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const paid = ["goldie", "gelcube", Object.keys(D.SPECIES).find(id => D.SPECIES[id].family === "metal" && !D.SPECIES[id].hatchTo)].map(f => { p.form = f; return sim._homeEl(h); });
ok(paid.join() === "gold,gummy,metal", "Gold, Gummy and Metal each get their own home (" + paid.join(", ") + ")");
console.log(failed ? "FAILED " + failed : "home-shop: all ok"); process.exit(failed ? 1 : 0);
