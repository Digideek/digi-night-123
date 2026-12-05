/* node scripts/metal-line-test.js : the Metal slime line and its paywall (Dec 3; js/metal-line.js, js/premium.js). */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "metal-line"].forEach(f => require(path.join(root, "js/" + f + ".js")));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const L = D.METAL_LINE, T = global.EVO_TREE;
ok(L && L.length === 7, "the Metal line: an egg and six slimes");
ok(L.slice(1).map(id => D.moveStageIdx(id)).join() === "0,1,2,3,4,5", "one slime for each stage, Seedling I to Emperor");
ok(L.slice(1).every(id => D.fanElementOf(id) === "metal" && D.movePool(id).starter === "boltSpit"), "every one is Metal and starts with Bolt Spit");
ok(L.slice(1, 6).every((id, i) => D.SPECIES[id].evolutions.length === 1 && D.SPECIES[id].evolutions[0].to === L[i + 2] && (T.branches[id] || []).every(b => b.to === L[i + 2])), "each one morphs into the next, and only that");
ok(L.slice(2).every((id, i) => D.stageHeight(id) >= D.stageHeight(L[i + 1])), "they get bigger stage by stage");
ok(D.ELEMENTS.elementMul("machine", "metal") > 1 && D.ELEMENTS.elementMul("magma", "metal") > 1 && D.ELEMENTS.elementMul("metal", "ice") > 1, "lightning and magma get through Metal; Metal beats ice and earth");
const S = D.ELEMENT_STATS.metal, E = D.ELEMENT_STATS.earth;
ok(S && S.hp <= E.hp && S.speed <= E.speed && !S.damage && !S.cd, "Metal's stats are no better than earth's (tough and slow, no extra damage)");
const egg = D.EGGS.find(e => e.id === "metal");
ok(egg && egg.premium === "metal" && egg.hatch === "chromi" && D.SPECIES[egg.egg].hatchTo === "chromi", "the Metal Egg is a paid egg and hatches Chrome Drop");
ok(!D.BRANCH.pairs.metal && !(D.CLEAR.pool || {}).metal, "no split at the Baron, and a Clear Slime can't take Metal");
/* the art the game loads */
const idx = fs.readFileSync(path.join(root, "js/up-atlas-index.js"), "utf8");
ok(L.slice(1).every(id => idx.indexOf('"' + id + '":{') >= 0 && fs.existsSync(path.join(root, "assets/sprites/atlases-slimes/" + id + ".png"))), "every Metal slime has its sprite sheets");
ok(fs.existsSync(path.join(root, "assets/sprites/frames/eggs/egg_metal_p0.png")), "and the egg its picture");
/* the paywall (premium.js) */
const store = {}; global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
require(path.join(root, "js/premium.js"));
ok(D.premium.lockedEgg(egg) && !D.premium.owns("metal"), "not yours until bought");
D.premium.tryOut("metal");
ok(!D.premium.lockedEgg(egg) && !store.dbh_premium_v1, "the test code opens it for this session only (nothing saved)");
const lab = fs.readFileSync(path.join(root, "js/lab.js"), "utf8");
ok(/!e\.premium/.test(lab), "no Element Seed for a paid egg");
console.log(failed ? failed + " FAILED" : "metal-line-test: all passed");
process.exit(failed ? 1 : 0);
