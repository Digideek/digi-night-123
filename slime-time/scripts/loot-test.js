/* node scripts/loot-test.js : chests (Dec 3; js/net/loot-sim.js). A cache costs Drops, each one dearer; its item stacks. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const MS = require(path.join(root, "js/net/mission-sim.js")).MissionSim;
const sim = new MS({ data: D, seed: 5, hz: 30 }); let s = 11; sim.rng = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const evs = []; sim.emit = e => evs.push(e);
const p = { id: 1, bits: 0, hp: 100, maxHp: 100 }; sim.player = id => (id === 1 ? p : null); sim.players = [p];
const L = D.LOOT;
ok(L && L.list.length >= 12 && new Set(L.list.map(x => x.id)).size === L.list.length, L.list.length + " chest items, all different");
const costs = []; for (let n = 0; n < 8; n++) { p.chestN = n; costs.push(sim._chestCost(p)); } p.chestN = 0;
ok(costs[0] === 15 && costs.every((c, i) => i === 0 || c > costs[i - 1]) && costs.every(c => c % 5 === 0), "each chest costs more than the last: " + costs.join(", "));
let r = sim._chestOpen(p, 0, 0);
ok(!r.ok && /15 Drops/.test(r.reason) && !p.loot, "too poor: it stays shut and says what it costs");
p.bits = 100; r = sim._chestOpen(p, 0, 0);
ok(r.ok && p.bits === 85 && p.chestN === 1 && p.loot[r.item] === 1 && sim._chestCost(p) === 20, "paid 15: an item, 85 Drops left, the next costs 20");
ok(evs.some(e => e.type === "loot.get" && e.item === r.item && e.next === 20), "it says what you got and the next price");
/* stacking through _gear */
p.loot = { l_glove: 3, l_boots: 1, l_snack: 2 }; p._gearMods = null;
const g = sim._gear(p);
ok(Math.abs(g.dmg - Math.pow(1.06, 3)) < 1e-9 && Math.abs(g.mspd - 1.06) < 1e-9 && Math.abs(g.horde - 1.08 * 1.08) < 1e-9, "three Sticky Gloves stack (x" + g.dmg.toFixed(3) + " damage), boots and horde treats too");
/* rarity odds */
const cnt = { common: 0, rare: 0, epic: 0 }; for (let i = 0; i < 6000; i++) cnt[sim._lootRoll().rarity]++;
ok(cnt.epic > 200 && cnt.epic < 560 && cnt.common > cnt.rare && cnt.rare > cnt.epic, "rarity odds: " + JSON.stringify(cnt));
/* E on a cache charges, not free Drops */
const src = require("fs").readFileSync(path.join(root, "js/net/progression.js"), "utf8");
ok(/_chestOpen\(p, px, py\)/.test(src) && D.TERRAIN.cache.bits[1] === 0, "pressing E on a cache goes through the chest, and it spills no free Drops");
console.log(failed ? "FAILED " + failed : "all ok"); process.exit(failed ? 1 : 0);
