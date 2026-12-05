/* node scripts/seeds-test.js : Element Seeds (Dec 3; Isaac: "use my goo coins to start out as a fire element").
 * Bought in the Lab for Goo Coins (data.js SEEDS); one lets you start a run from a locked element egg, and is used up. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
/* stand-ins for the save and the purse */
let coins = 300, lab = {}, saves = 0;
D.profile = { lab: () => lab, exists: () => true, save: () => { saves++; } };
D.cosmetics = { ready: () => true, bits: () => coins, grantBits: n => { coins += n; return coins; } };
D.pickerEggs = () => D.EGGS.filter(e => !e.variantOf);
require(path.join(root, "js/lab.js"));
const L = D.lab, S = D.SEEDS;
ok(S && S.price.base < S.price.other && S.max >= 3, "rules: base-element seeds " + S.price.base + " coins, the other sides " + S.price.other + ", up to " + S.max + " of a kind");
ok(L.seedPrice("fire") === S.price.base && L.seedPrice("water") === S.price.base && L.seedPrice("magma") === S.price.other && L.seedPrice("ice") === S.price.other, "fire and water seeds are cheap; magma and ice cost more (they skip the split too)");
let r = L.buySeed("fire");
ok(r.ok && L.seedCount("fire") === 1 && coins === 300 - S.price.base && saves, "buying a Fire Seed: one seed, " + S.price.base + " coins gone, saved");
ok(!L.buySeed("cheese").ok, "there is no seed for an element without an egg");
coins = 10; r = L.buySeed("ice");
ok(!r.ok && r.reason === "broke" && r.need === S.price.other - 10 && L.seedCount("ice") === 0, "not enough coins: nothing bought, and it says how many more");
coins = 99999; for (let i = 0; i < 20; i++) L.buySeed("wind");
ok(L.seedCount("wind") === S.max, "no more than " + S.max + " of one kind");
ok(L.useSeed("fire") && L.seedCount("fire") === 0 && !L.useSeed("fire"), "a seed is used up once, then there is none to use");
ok(lab.seeds && lab.seeds.wind === S.max && L.level("vital") === 0, "kept on the Lab's save, beside (not in the way of) its upgrades");
console.log(failed ? failed + " FAILED" : "seeds-test: all passed");
process.exit(failed ? 1 : 0);
