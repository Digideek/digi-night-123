/* node scripts/castle-shop-test.js : the castles are the shops (Dec 5, Isaac: "take the shop out and just make the castles
 * the shops... castles in different areas might have different items"; gummy can't get followers in Night Siege, so
 * "he can purchase them at the shop with goo"). */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "shop", "branches"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const sim = new mission.MissionSim({ seed: 5, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 5 });
sim.phase = "playing"; sim.time = 300; sim.runMode = "siege";
A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "gummy", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50, level: 10 });
const p = sim.players[0];
sim.siege = sim.siege || {}; sim.siege.nights = 1; sim.siege.nest = { x: 0, y: 300, eggs: [], fences: [], wood: { local: 50 } };
sim._updateMerchant();
ok(sim._castleMode() && !sim.merchant, "Night Siege: no walking Old Glop, the castle is the shop");
const list = sim._castleShops();
ok(list.length === 1 && list[0].siege, "one shop: your castle");
p.x = 600; p.y = 600;
ok(!A.act({ type: "shop.buy", id: "local", item: "folSmall" }).ok, "away from the castle you can't shop");
p.x = list[0].x; p.y = list[0].y + 40; p.hordeSlots = 0;
const r0 = A.act({ type: "shop.buy", id: "local", item: "folSmall" });
ok(!r0.ok && /horde slot/.test(r0.reason), "no horde slots, no follower (" + r0.reason + ")");
p.hordeSlots = 2;
const r1 = A.act({ type: "shop.buy", id: "local", item: "folSmall" });
ok(r1.ok && sim._hordeList(p).length === 1 && sim.siege.nest.wood.local === 50 - D.shopItem("folSmall").base, "a gummy buys a follower for goo (" + (r1.form || r1.reason) + ")");
ok(D.shopPrice("folSmall", 1) > D.shopPrice("folSmall", 0), "the next one costs a little more");
sim.runMode = "survival"; sim.siege = null; sim._homeOn = true; sim.freelance = false;
sim.homes = [{ side: p.side || "plains", x: 2000, y: 2000 }]; p.side = sim.homes[0].side;
sim.lairs = { a: "dead", b: 1 }; sim.lairPos = { a: { x: -900, y: 400, biome: "desert" }, b: { x: 50, y: 50, biome: "ice" } };
const L2 = sim._castleShops().map(s => s.id);
ok(L2.indexOf("home:" + p.side) >= 0 && L2.indexOf("lair:a") >= 0 && L2.indexOf("lair:b") < 0, "Survival: your castle plus every lord's castle you've taken (" + L2.join(",") + ")");
const kA = D.shopKeyFor({ key: "lair:a" }, 300), kH = D.shopKeyFor({ key: "home:x" }, 300);
ok(kA !== kH && JSON.stringify(D.shopStock(kA, "local")) !== JSON.stringify(D.shopStock(kH, "local")), "a different castle has different stock");
p.x = -900; p.y = 420;
ok(sim._shopAt(p) && sim._shopAt(p).id === "lair:a", "standing at a taken castle, you can shop there");
const rf = A.act({ type: "shop.buy", id: "local", item: "folSmall" });
ok(!rf.ok, "followers are only at the Night Siege castle");
sim._homeOn = false; sim.homes = []; sim.lairs = {}; sim.runMode = "story"; sim.freelance = true;
ok(!sim._castleMode(), "Story / freelancing: Old Glop still walks");
console.log(failed ? failed + " failed" : "castle-shop-test: all passed"); process.exit(failed ? 1 : 0);
