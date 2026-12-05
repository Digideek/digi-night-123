/* node scripts/gummy-line-test.js : the Gummy slime line, its two sides and its paywall (Dec 3; js/gummy-line.js). */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "gummy-moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "metal-line", "gummy-line"].forEach(f => require(path.join(root, "js/" + f + ".js")));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const L = D.GUMMY_LINE, T = global.EVO_TREE;
const sweet = ["geldrop", "gelbud", "gelcube", "bobacube", "lavajelly", "melonmedley"], sour = ["geldrop", "gelbud", "gelcube", "limefizz", "sourgalaxy", "sourstorm"];
ok(L && L.length === 10, "the Gummy line: an egg, three shared slimes, and three on each side");
ok(sweet.map(id => D.moveStageIdx(id)).join() === "0,1,2,3,4,5" && sour.map(id => D.moveStageIdx(id)).join() === "0,1,2,3,4,5", "each side has one slime for each stage, Seedling I to Emperor");
ok(L.slice(1).every(id => D.fanElementOf(id) === "gummy" && D.movePool(id).starter === "gumDrop"), "every one is Gummy and starts with Gum Drop");
ok([sweet, sour].every(l => l.slice(3, 5).every((id, i) => D.SPECIES[id].evolutions.length === 1 && D.SPECIES[id].evolutions[0].to === l[i + 4])), "each side morphs on up its own line");
ok(D.SPECIES.gelcube.evolutions[0].to === "bobacube", "a Gel Cube grows into a Boba Cube, unless it has gone Sour");
ok(D.gummyForm("bobacube", "sour") === "limefizz" && D.gummyForm("sourgalaxy", "sweet") === "lavajelly" && D.gummyForm("gelcube", "sour") === "gelcube" && D.gummyForm("plub", "sour") === "plub", "each stage has its twin on the other side; the shared ones and other slimes don't");
ok([sweet, sour].every(l => l.slice(1).every((id, i) => D.stageHeight(id) >= D.stageHeight(l[i]))), "they get bigger stage by stage");
const egg = D.EGGS.find(e => e.id === "gummy");
ok(egg && egg.premium === "gummy" && egg.hatch === "geldrop" && D.SPECIES[egg.egg].hatchTo === "geldrop", "the Gummy Egg is a paid egg and hatches Gel Drop");
/* turning: a Boba Cube that takes a Sour move becomes a Lime Fizz */
const MS = require(path.join(root, "js/net/mission-sim.js")).MissionSim;
const sim = new MS({ data: D, seed: 3, hz: 30 }), evs = []; sim.emit = e => evs.push(e);
const p = { id: 1, form: "bobacube", weapons: [{ id: "gumDrop" }], skills: {}, x: 0, y: 0 };
ok(!sim._gummyTurn(p) && p.form === "bobacube", "no side yet: it stays a Boba Cube");
p.weapons.push({ id: "sourSpray" });
ok(sim._gummyTurn(p) && p.form === "limefizz" && evs.some(e => e.k === "gummyTurn" && e.side === "sour"), "it takes a Sour move: it turns into a Lime Fizz, with a pop");
ok(!sim._gummyTurn(p) && D.SPECIES[p.form].evolutions[0].to === "sourgalaxy", "and grows on up the Sour line");
const q = { id: 2, form: "lavajelly", weapons: [{ id: "sugarRush" }], skills: {} };
ok(!sim._gummyTurn(q) && q.form === "lavajelly", "a Sweet one stays Sweet");
/* the art the game loads */
const idx = fs.readFileSync(path.join(root, "js/up-atlas-index.js"), "utf8");
ok(L.slice(1).every(id => idx.indexOf('"' + id + '":{') >= 0 && fs.existsSync(path.join(root, "assets/sprites/atlases-slimes/" + id + ".png"))), "every Gummy slime has its sprite sheets");
ok(/"geldrop":\{[^}]*"idle":24,"walk":40/.test(idx), "with more frames than any other slime: 24 resting, 40 a hop");
ok(fs.existsSync(path.join(root, "assets/sprites/frames/eggs/egg_gummy_p0.png")), "and the egg its picture");
ok(fs.existsSync(path.join(root, "assets/sprites/atlases-slimes/geldrop_core.png")) && egg.seedCore, "the Gel Drop has a core-only sheet: the egg picker shows its bare core, and it hatches as that core with its gel welling up round it");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8"), spr = fs.readFileSync(path.join(root, "js/sprites.js"), "utf8");
ok(html.indexOf("js/gummy-hatch.js") > html.indexOf("js/sprites.js") && /frameFilter: FRAME_FILTER/.test(spr), "the hatch is drawn in place of its frames (sprites.js frameFilter), so the game never stops for it");
/* the paywall */
const store = {}; global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
require(path.join(root, "js/premium.js"));
ok(D.premium.lockedEgg(egg) && !D.premium.owns("gummy"), "not yours until bought");
D.premium.tryOut("gummy");
ok(!D.premium.lockedEgg(egg) && !store.dbh_premium_v1, "the test code opens it for this session only");
ok(/"\/gummyslime": "gummy"/.test(fs.readFileSync(path.join(root, "js/premium.js"), "utf8")), "the test code is /gummyslime");
console.log(failed ? failed + " FAILED" : "gummy-line-test: all passed");
process.exit(failed ? 1 : 0);
