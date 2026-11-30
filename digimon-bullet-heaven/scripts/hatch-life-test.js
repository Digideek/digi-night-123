/* node scripts/hatch-life-test.js : 17z33 (Isaac). The Hatchery as a game of its own: care, personality,
 * training, care steering digivolution (and Hatchery-only paths), biome treats, land, visitors, the Hall of Fame. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.localStorage = { getItem() { return null; }, setItem() {} };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
require(path.join(root, "js/hatch-life.js"));
require(path.join(root, "js/hatchery.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const R = D.hatchery.rules, L = D.hatchLife.rules, HL = D.HATCH_LIFE;
const MIN = 60000; let T0 = Date.UTC(2026, 10, 30, 12);
function seq(a) { let i = 0; return () => a[i++ % a.length]; }
const H = R.clean(null); R.newEgg(H, seq([0.1]));
const e = H.egg;
ok(L.act(H, e, "feed", null, T0).ok === false, "an egg has no needs: nothing to feed yet");
/* hatch it */
H.data.fire = 9999; R.feed(H, "fire", 9999, null, seq([0.3]));
ok(e.stage === 1 && e.care, "it hatched, and has needs");
const c = L.care(e); c.t = T0; c.hunger = 60; c.mood = 70; c.energy = 70;
L.tick(e, T0 + 60 * MIN);
ok(c.hunger < 60 && c.mood < 70 && c.energy < 70, "needs drift while you're away (an hour: hunger " + c.hunger.toFixed(0) + ", mood " + c.mood.toFixed(0) + ", energy " + c.energy.toFixed(0) + ")");
ok(c.poop >= 1, "and it makes a mess");
L.tick(e, T0 + 60 * MIN + 3 * 24 * 60 * MIN);
ok(c.mist >= 2 && c.mist <= 4, "days away, awake: needs bottom out, at most one care mistake per need (" + c.mist + "), nothing dies");
const T1 = T0 + 4 * 24 * 60 * MIN;
ok(L.act(H, e, "clean", null, T1).ok && c.poop === 0, "clean up");
let r = L.act(H, e, "feed", null, T1); ok(r.ok && c.hunger >= 35, "feed");
ok(!L.act(H, e, "play", null, T1).ok, "too tired to play");
c.energy = 50; ok(!L.act(H, e, "sleep", null, T1).ok || c.asleep, "sleep when tired");
c.asleep = false; c.energy = 10; r = L.act(H, e, "sleep", null, T1); ok(r.ok && c.asleep, "lights out");
ok(!L.act(H, e, "play", null, T1).ok, "can't play while it's asleep");
c.hunger = 95; const m0 = c.mist; L.tick(e, T1 + 9 * 60 * MIN); ok(c.asleep && c.energy >= 99 && c.mist === m0 && c.mood > 0, "tucked in overnight: it sleeps through, no care mistakes");
L.tick(e, T1 + 20 * 60 * MIN); ok(!c.asleep && c.hunger < 15, "it wakes up when it gets hungry");
/* training */
const T2 = T1 + 20 * 60 * MIN + MIN;
c.hunger = 90; c.mood = 100; c.energy = 100;
r = L.act(H, e, "train", "str", T2, () => 0); ok(r.ok && c.train.str === 1, "train: +1 STR");
r = L.act(H, e, "train", "str", T2, () => 0); r = L.act(H, e, "train", "str", T2, () => 0);
ok(L.trainTotal(e) === HL.train.cap[0], "a Baby learns at most " + HL.train.cap[0]);
ok(/learned all/.test(r.msg), "then it says so");
/* personality */
const e2 = { stage: 2, care: null }; const c2 = L.care(e2); c2.tally = { t_int: 4, t_dex: 3 };
ok(L.persOf(e2) === "smart", "puzzles and target practice: Smart");
c2.tally = { play: 6, treat: 2 }; c2.moodSum = 80 * 50; c2.moodN = 50; ok(L.persOf(e2) === "cheerful", "lots of play and treats: Cheerful");
c2.tally = {}; c2.mistAll = 4; ok(L.persOf(e2) === "grumpy", "neglect: Grumpy");
/* steering */
const opts = [{ to: "greymon", kind: "standard", w: 50 }, { to: "numemon", kind: "neglect", w: 2 }];
const ctx = { fam: D.moveFamilyOf, tree: () => D.EVO_TREE || global.EVO_TREE, stageOf: D.moveStageIdx, standard: 50 };
const eN = { stage: 3, form: "agumon", care: { mist: 3, mistAll: 3, tally: {}, train: {}, moodSum: 0, moodN: 0, mood: 40 } };
const sN = L.steer(eN, JSON.parse(JSON.stringify(opts)), ctx);
ok(sN[1].w / sN[0].w > (2 / 50) * 5, "care mistakes pull toward the neglect forms");
const eG = { stage: 3, form: "agumon", pers: "brave", care: { mist: 0, mistAll: 0, tally: {}, train: {}, moodSum: 90 * 100, moodN: 100, mood: 90 } };
const sG = L.steer(eG, JSON.parse(JSON.stringify(opts)), ctx), ho = sG.find(o => o.kind === "hatchery");
ok(!!ho && D.SPECIES[ho.to] && ho.to !== "greymon", "a clean stage in good spirits opens a Hatchery-only path (" + (ho && ho.to) + ")");
ok(L.hatchOnly("agumon", "brave", 3, opts, ctx) === (ho && ho.to), "the same one every time");
const eB = { stage: 3, form: "agumon", care: { mist: 1, mistAll: 1, tally: {}, train: {}, moodSum: 90 * 100, moodN: 100, mood: 90 } };
ok(!L.steer(eB, JSON.parse(JSON.stringify(opts)), ctx).some(o => o.kind === "hatchery"), "one care mistake and it stays closed");
/* biomes */
const tr = L.treatsFrom({ snow: 13 * 60, volcano: 60, circuit: 40 * 60 }, "forest", 0.4);
ok(tr.snow === 3 && !tr.volcano && tr.circuit === 3 && tr.forest === 1, "treats: a few minutes in a biome, capped; your side's land adds one");
ok(L.landMul(0.5) > 1.25 && L.landMul(0) === 1, "more land held: more data");
H.treats = { snow: 1 }; e.now = {}; c.asleep = false; c.hunger = 30;
r = L.act(H, e, "treat", "snow", T2 + MIN); ok(r.ok && !H.treats.snow && e.now.ice === HL.treats.pull, "a Snow Berry pulls its next digivolution toward Ice");
/* visitors */
H.data = { fire: 500 }; H.visitor = null;
const v = L.visitorFor(H, ["snow"], seq([0, 0, 0.3, 0.3]));
ok(v && v.biome === "snow" && D.SPECIES[v.form], "a visitor from a biome you were in (" + (v && v.kind) + ", " + (v && v.form) + ")");
ok(L.visitorFor(H, ["snow"], () => 0) === null, "one at a time");
H.visitor.kind = "trade"; H.visitor.offer = { give: "fire", giveN: 80, data: 140, el: "ice", treats: 1 };
r = L.answer(H, true, 0); ok(r.ok && H.data.fire === 420 && H.data.ice === 140 && !H.visitor, "a trade");
/* Hall of Fame */
const H2 = R.clean(null); R.newEgg(H2, seq([0.1])); H2.data.fire = 99999;
for (let i = 0; i < 6 && H2.egg.stage < 4; i++) R.feed(H2, "fire", 99999, null, seq([0.3]));
ok(H2.egg.stage === 4, "raised to Champion");
r = L.retire(H2, H2.egg, R, seq([0.2]));
ok(r.ok && H2.hall.length === 1 && !H2.egg, "retired to the Hall of Fame");
ok(L.hallMul(H2) > 1, "the Hall makes runs pay more data");
ok(R.bloodOf(H2).tree.some(t => t.fate === "retired"), "it's in the family tree");
/* into a run */
const H3 = R.clean(null); R.newEgg(H3, seq([0.1])); H3.data.fire = 99999; R.feed(H3, "fire", 99999, null, seq([0.3]));
L.care(H3.egg).train = { str: 2 }; H3.egg.pers = "brave";
const spec = R.use(H3); ok(spec.pers === "brave" && spec.train.str === 2, "its personality and training go into the run");
console.log(failed ? failed + " FAILED" : "hatch-life-test: all ok");
process.exit(failed ? 1 : 0);
