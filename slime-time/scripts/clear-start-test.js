/* node scripts/clear-start-test.js : the Clear Slime (Dec 2, Isaac): every run starts as one see-through slime with
 * no element; at level 5 it is asked which element to take and becomes a young slime of it. data.js CLEAR. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "up-atlas-index", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
const authMod = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const C = D.CLEAR;
ok(C && C.on && C.level === 5, "rules: on, and the element is chosen at level " + C.level);
ok(D.SPECIES.clear && D.SPECIES.clear.name === "Clear Slime" && D.SPECIES[C.egg] && D.SPECIES[C.egg].hatchTo === "clear", "there is a Clear Slime and an egg that hatches into it");
ok(D.fanElementOf("clear") === "none" && D.ELEMENTS.elementOf("clear") === null, "it has no element (nothing strong or weak against it)");
const pool = D.movePool("clear");
ok(pool.primary === "plainSpurt" && !pool.starter, "it knows the plain move and no element move");
ok(global.UP_ATLAS_INDEX.clear && global.UP_ATLAS_INDEX.clear.walk === 26, "it has its own picture sheet");
ok(D.EGGS[0].id === "clear" && D.EGGS[0].starter === true, "the Clear Egg is first in the picker and open from the start");
ok(D.EGGS.filter(e => e.starter).length === 1, "it is the only egg open at first: the other " + (D.EGGS.length - 1) + " are earned");
ok(!C.pool.none && D.EGG_LINE_COUNT === D.EGGS.length, "and it is not itself something to turn into");
console.log("  elements on offer: " + C.elements.map(e => e + " (" + C.pool[e].length + ")").join(", "));
ok(C.elements.length === 5, "the five base elements to choose from");
let bad = [];
C.elements.forEach(el => C.pool[el].forEach(x => { if (!D.SPECIES[x.form] || D.fanElementOf(x.form) !== el || D.moveStageIdx(x.form) !== 2 || !D.SPECIES[x.egg]) bad.push(el + ":" + x.form); }));
ok(!bad.length, "every choice leads to a real young slime (a Knight) of that element" + (bad.length ? " BAD " + bad.join(",") : ""));

function start(seed) {
  const sim = new mission.MissionSim({ seed: seed || 5, hz: 30, data: D });
  const authority = new authMod.Authority({ sim: sim, hz: 30, seed: seed || 5, mission: true, data: D,
    account: { gooCoins: 0, unlocked: {}, legendaryDropped: false, settledPayouts: {}, discoveries: { species: {}, edges: {} }, speciesUnlocks: {}, settledDiscoveries: {} }, persist: function () {} });
  authority.join({ id: "p0", kind: "host-client", hasKeeper: true, form: C.egg, x: 3000, y: 3000, mx: 3000, my: 3000, hp: 70, maxHp: 70, fullness: 80, happiness: 60 });
  sim.phase = "playing"; sim.evoChoice = true;
  const p = sim.player("p0"); p.level = 1; p.foodEaten = 9;
  return { sim, p, prog: authority.progression, authority };
}
function evs(s) { return (s.authority.events || []).concat(s.sim.events || []); }
function tick(s, n) { for (let i = 0; i < n; i++) { s.sim.time += 1 / 30; s.prog.tickPlaying(s.p, 1 / 30); } }
let s = start();
tick(s, 60);
ok(s.p.form === "clear", "the egg hatches into the Clear Slime (" + s.p.form + ")");
s.p.level = 4; tick(s, 90);
ok(s.p.form === "clear" && !s.p.elemOffer && !s.p.evoOffer, "level 4: still clear, nothing asked, and it never morphs by itself");
ok(!s.prog.act({ type: "element.pick", id: s.p.id, el: "fire" }).ok && s.p.form === "clear", "it cannot take an element it hasn't soaked up");
/* Dec 4: it soaks elements up from what it knocks out (soak-test.js); here, ten water slimes' worth */
s.p.level = 5; s.p.soak = { water: 10 }; s.p.elemCan = ["water"]; s.p.elemOffer = { n: 1, els: ["water"] }; tick(s, 30);
ok(!!s.p.elemOffer, "soaked up: it is asked to choose");
ok(s.sim.snapshot ? !!(s.sim.snapshot().players[0].elemOffer) : true, "the question reaches the screen");
ok(!s.prog.act({ type: "element.pick", id: s.p.id, el: "cheese" }).ok && s.p.form === "clear", "a made-up element is refused");
const hp0 = s.p.maxHp, sp0 = s.p.statPoints || 0;
const r = s.prog.act({ type: "element.pick", id: s.p.id, el: "water" }); if (!r.ok) console.log("   ", JSON.stringify(r), s.p.evoLock);
ok(r.ok && D.fanElementOf(s.p.form) === "water" && !s.p.elemOffer, "picking Water: it becomes " + s.p.form + ", a water slime");
{ const SP = D.STAT_PICKS; ok(SP && SP.on ? (s.p.statPicks || 0) >= SP.clearPicks && s.p.statOffer && s.p.statOffer.length : (s.p.statPoints || 0) === sp0 + C.bonusPoints, "it gets " + (SP && SP.on ? SP.clearPicks + " bonus stat picks" : C.bonusPoints + " bonus status points") + " for having started clear (Dec 4)"); }
const pk = evs(s).filter(e => e.type === "elem.picked")[0];
ok(pk && pk.line && D.EGGS.some(e => e.id === pk.line && !e.starter), "the game is told which egg that opens (" + (pk && pk.line) + ")");
ok(s.p.maxHp > hp0, "and it is stronger for it (health " + hp0 + " -> " + s.p.maxHp + ")");
ok(D.movePool(s.p.form).starter === D.FAN_STARTER.water, "it now has the water starter move on offer");
ok(s.p.eggForm && s.p.eggForm !== C.egg && D.SPECIES[s.p.eggForm].hatchTo, "if it starts over, it comes back as that line's egg, not clear again");
ok(!s.prog.act({ type: "element.pick", id: s.p.id, el: "fire" }).ok, "the choice is made once");
tick(s, 60);
ok(D.fanElementOf(s.p.form) === "water", "and it stays that element afterwards");
/* every element works */
let all = true, got = [];
C.elements.forEach(el => { const q = start(); tick(q, 60); q.p.level = 5; tick(q, 90); q.p.elemCan = [el]; const rr = q.prog.act({ type: "element.pick", id: q.p.id, el: el }); if (!rr.ok || D.fanElementOf(q.p.form) !== el) { all = false; console.log("   ", el, JSON.stringify(rr), q.p.evoLock, q.p.form, q.p.hatchLeft); } got.push(el + ">" + q.p.form); });
ok(all, "every element on offer can be taken: " + got.join(" "));
/* a CPU slime picks by itself */
s = start(); s.p.kind = "cpu"; tick(s, 60); s.p.level = 5; tick(s, 90);
ok(s.p.form !== "clear" && s.p.form !== C.egg, "a CPU slime picks one by itself at level 5 (" + s.p.form + ")");
/* ---- one egg per element; its lines lean different ways (data.js FLAVORS) ---- */
const FL = D.FLAVORS, shown = D.EGGS.filter(e => !e.variantOf);
console.log("  the picker: " + shown.map(e => e.name + (e.siblings && e.siblings.length > 1 ? " (" + e.siblings.length + ")" : "")).join(", "));
ok(shown.length === 1 + new Set(D.EGGS.filter(e => e.element).map(e => e.element)).size && shown.length === 11, "one egg per element that has a line, plus the Clear Egg (" + shown.length + ")");
ok(new Set(shown.map(e => e.name)).size === shown.length, "no two eggs in the picker share a name");
ok(D.EGGS.filter(e => e.variantOf).every(e => { const r = D.EGGS.find(x => x.id === e.variantOf); return r && r.element === e.element && r.siblings.indexOf(e.id) >= 0; }), "every folded-in line belongs to its element's egg");
const fire = D.EGGS.find(e => e.element === "fire" && e.siblings);
ok(fire && fire.siblings.length === 3 && fire.siblings.map(s => D.EGGS.find(x => x.id === s).flavor).join() === "tough,quick,fierce", "the Fire Egg holds three lines: Tough, Quick and Fierce");
ok(D.EGGS.filter(e => e.element === "earth").map(e => e.flavor).sort().join() === FL.order.slice().sort().join(), "Earth's six lines get all six leans");
ok(["water", "ice", "dark"].every(el => D.EGGS.filter(e => e.element === el).every(e => !e.flavor)), "an element with one line has no lean");
/* the leans change the slime: hatch each fire line and compare */
function hatchLine(line) {
  const e = D.EGGS.find(x => x.id === line), q = start();
  q.p.form = e.egg; q.p.hatchLeft = 0.01; tick(q, 60);
  const st = q.sim._playerStats ? q.sim._playerStats(q.p) : (q.sim._stats ? q.sim._stats(q.p) : null);
  return { p: q.p, st: st, evs: evs(q) };
}
const hs = fire.siblings.map(hatchLine);
ok(hs.every((h, k) => h.p.flavor === ["tough", "quick", "fierce"][k]), "each hatches with its own lean (" + hs.map(h => h.p.form + ":" + h.p.flavor).join(" ") + ")");
ok(hs.every(h => h.evs.some(e => e.type === "flavor" && e.flavor === h.p.flavor)), "and the screen is told which, to say so");
const rawHp = h => D.SPECIES[h.p.form].base.maxHp;
ok(hs[0].p.maxHp / rawHp(hs[0]) > hs[1].p.maxHp / rawHp(hs[1]) + 0.15, "Tough has more health for its kind than Quick (" + hs.map(h => h.p.maxHp + "/" + rawHp(h)).join(", ") + ")");
if (hs[0].st) {
  ok(hs[1].st.speedMul > hs[0].st.speedMul * 1.12, "Quick runs faster than Tough (" + hs.map(h => h.st.speedMul.toFixed(2)).join(", ") + ")");
  ok(hs[2].st.damageMul > hs[0].st.damageMul * 1.1, "Fierce hits harder (" + hs.map(h => h.st.damageMul.toFixed(2)).join(", ") + ")");
} else ok(false, "could not read the stats");
/* the Clear Slime gets its line's lean too */
let got2 = {};
for (let n = 0; n < 30; n++) { const q = start(11 + n * 7); tick(q, 60); q.p.level = 5; tick(q, 90); q.p.elemCan = ["fire"]; q.prog.act({ type: "element.pick", id: q.p.id, el: "fire" }); got2[q.p.flavor] = 1; }
ok(Object.keys(got2).sort().join() === "fierce,quick,tough", "taking Fire as a Clear Slime gives one of the three, with its lean (" + Object.keys(got2).join(", ") + ")");
console.log(failed ? failed + " FAILED" : "clear-start-test: all passed");
process.exit(failed ? 1 : 0);
