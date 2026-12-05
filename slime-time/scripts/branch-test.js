/* node scripts/branch-test.js : element branches (Dec 2, Isaac). A Clear Slime picks one of five base elements at
 * level 5; at the morph into a Baron it doubles down (stronger) or turns into its partner element:
 * fire/magma, water/ice, earth/poison, wind/lightning, light/dark. Magma is new (js/branches.js). Every element
 * leans your slime its own way (data.js ELEMENT_STATS). */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "up-atlas-index", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) { console.log("  (load " + f + ": " + e.message + ")"); } });
const mission = require(path.join(root, "js/net/mission-sim.js"));
const authMod = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const B = D.BRANCH, C = D.CLEAR, ES = D.ELEMENT_STATS;
ok(B && B.on && Object.keys(B.pairs).join() === "fire,water,earth,wind,light" && B.pairs.fire === "magma" && B.pairs.water === "ice" && B.pairs.earth === "poison" && B.pairs.wind === "lightning" && B.pairs.light === "dark", "rules: fire/magma, water/ice, earth/poison, wind/lightning, light/dark");
ok(C.elements.join() === "fire,water,earth,wind,light", "a Clear Slime is offered the five base elements (" + C.elements.join(", ") + ")");
/* magma */
const M = D.MOLTEN;
ok(M && M.list.length >= 20 && M.list.every(id => D.SPECIES[id] && D.ENEMIES[id] && D.fanElementOf(id) === "magma" && /^Molten /.test(D.SPECIES[id].name) && D.moveStageIdx(id) >= 3), M.list.length + " Molten slimes, Baron and up, all magma");
ok(M.list.every(id => global.UP_ATLAS_INDEX[id] && global.UP_ATLAS_INDEX[id].walk === 26), "each has its own picture sheet");
const mb = EVO_TREE.branches.plubar_mg || [];
ok(mb.length && mb.filter(b => D.SPECIES[b.to.replace(/_mg$/, "")] && D.fanElementOf(b.to.replace(/_mg$/, "")) === "fire").every(b => /_mg$/.test(b.to)), "a Molten slime grows into Molten versions of what fire grows into");
const mc = D.moveChain("plubar_mg");
ok(D.movePool("plubar_mg").starter === D.FAN_STARTER.fire && mc.special.filter(x => x.fork).length === 18, "magma learns fire's moves: the same starter, all 18 of the fan");
ok(D.ELEMENTS.elementMul("water", "magma") > 1 && D.ELEMENTS.elementMul("wind", "magma") > 1 && D.ELEMENTS.elementMul("magma", "ice") > 1 && D.ELEMENTS.elementMul("magma", "dark") > 1, "water and wind beat magma; magma beats ice and dark");
/* the stats lean */
ok(ES.fire.speed > 1.1 && ES.magma.speed < 0.85 && ES.magma.damage > 1.3 && ES.magma.area > 1.3 && ES.magma.hp > 1.2, "fire is fast; magma is slow, tough, hits hard and blasts wide");
ok(Object.keys(B.pairs).concat(Object.values(B.pairs)).every(e => ES[e] && ES[e].says), "all ten elements lean their own way");

function start(form, seed) {
  const sim = new mission.MissionSim({ seed: seed || 5, hz: 30, data: D });
  const A = new authMod.Authority({ sim: sim, hz: 30, seed: seed || 5, mission: true, data: D,
    account: { gooCoins: 0, unlocked: {}, legendaryDropped: false, settledPayouts: {}, discoveries: { species: {}, edges: {} }, speciesUnlocks: {}, settledDiscoveries: {} }, persist: function () {} });
  A.join({ id: "p0", kind: "host-client", hasKeeper: true, form: form, x: 3000, y: 3000, mx: 3000, my: 3000, hp: 70, maxHp: 70, fullness: 80, happiness: 90 });
  sim.phase = "playing"; sim.evoChoice = true;
  const p = sim.player("p0");
  return { sim, p, A, prog: A.progression };
}
function evs(s) { return (s.A.events || []).concat(s.sim.events || []); }
function tick(s, n) { for (let i = 0; i < n; i++) { s.sim.time += 1 / 30; s.prog.tickPlaying(s.p, 1 / 30); } }
/* clear -> water at 5 -> ready for a Baron */
function toKnight(el, seed) {
  const s = start(C.egg, seed); tick(s, 60); s.p.level = 5; tick(s, 90); s.p.elemCan = [el];   /* Dec 4: soaked up (soak-test.js) */
  const r = s.prog.act({ type: "element.pick", id: s.p.id, el: el });
  s.p.level = 14; s.p.foodEaten = 40; s.p.happiness = 90; s.p.hp = s.p.maxHp; s.p.evoLock = 0;
  return { s, r };
}
/* Dec 5: a player now splits at the level-up cards (split-cards-test.js); this old way is what CPU slimes still do.
 * Tested here as it was, with the cards off. */
D.BRANCH.atPick = false;
let { s, r } = toKnight("water");
ok(r.ok && D.fanElementOf(s.p.form) === "water" && D.moveStageIdx(s.p.form) === 2, "a Clear Slime takes Water once it has soaked it up: " + s.p.form);
let e = s.prog.act({ type: "evolve", id: s.p.id });
ok(e.ok && e.branch && s.p.branchOffer && s.p.form !== s.p.branchOffer.stay, "its next morph (into a Baron) stops at the split");
const o = s.p.branchOffer;
ok(o.from === "water" && o.to === "ice" && D.fanElementOf(o.stay) === "water" && D.fanElementOf(o.go) === "ice" && D.moveStageIdx(o.go) === 3, "the choice: stay Water (" + o.stay + ") or become Ice (" + o.go + ")");
ok(evs(s).some(x => x.type === "branch.offer") && s.sim.snapshot().players[0].branchOffer, "the screen is asked");
tick(s, 60);
ok(s.p.branchOffer && !s.p.evoOffer && D.moveStageIdx(s.p.form) === 2, "it waits for the answer (no other morph meanwhile)");
ok(!s.prog.act({ type: "branch.pick", id: s.p.id, choice: "sideways" }).ok, "a made-up answer is refused");
r = s.prog.act({ type: "branch.pick", id: s.p.id, choice: "go" });
ok(r.ok && s.p.form === o.go && D.fanElementOf(s.p.form) === "ice" && !s.p.devoted && s.p.branchDone, "Become Ice: it morphs into " + s.p.form + ", an ice slime");
ok(evs(s).some(x => x.type === "branch.picked" && x.choice === "go" && x.el === "ice"), "and the screen is told");
s.p.level = 30; s.p.evoLock = 0; s.p.branchOffer = null;
e = s.prog.act({ type: "evolve", id: s.p.id });
ok(!s.p.branchOffer, "the split comes once: later morphs are ordinary");
/* stay: doubling down */
({ s } = toKnight("water", 6)); s.prog.act({ type: "evolve", id: s.p.id });
const stayTo = s.p.branchOffer && s.p.branchOffer.stay;
r = s.prog.act({ type: "branch.pick", id: s.p.id, choice: "stay" });
const st1 = s.sim._stats(s.p);
ok(r.ok && s.p.form === stayTo && s.p.devoted, "Stay Water: it grows into " + stayTo + " and is devoted");
const plain = start(stayTo, 6); plain.p.form = stayTo; plain.prog._applyForm(plain.p, stayTo, "standard"); const st0 = plain.sim._stats(plain.p);
ok(s.p.maxHp > plain.p.maxHp * 1.08 && st1.damageMul > st0.damageMul * 1.08, "doubling down is stronger than the same slime without it (health " + s.p.maxHp + " vs " + plain.p.maxHp + ")");
/* fire / magma */
({ s } = toKnight("fire", 7)); s.prog.act({ type: "evolve", id: s.p.id });
const fo = s.p.branchOffer;
ok(fo && fo.to === "magma" && /_mg$/.test(fo.go) && D.SPECIES[fo.go].molten === fo.stay, "Fire's split: stay Fire (" + (fo && fo.stay) + ") or become its Molten self (" + (fo && fo.go) + ")");
const fire = start(fo.stay, 8); fire.prog._applyForm(fire.p, fo.stay, "standard"); const sf = fire.sim._stats(fire.p);
s.prog.act({ type: "branch.pick", id: s.p.id, choice: "go" });
const sm = s.sim._stats(s.p);
ok(sf.speedMul > sm.speedMul * 1.35, "fire runs much faster than magma (" + sf.speedMul.toFixed(2) + " vs " + sm.speedMul.toFixed(2) + ")");
ok(sm.damageMul > sf.damageMul * 1.4 && sm.cooldownMul > sf.cooldownMul, "magma hits much harder, and a little less often (damage " + sm.damageMul.toFixed(2) + " vs " + sf.damageMul.toFixed(2) + ")");
ok(sm.areaMul === ES.magma.area && s.p.maxHp > fire.p.maxHp * 1.25, "magma's blasts spread wider (x" + sm.areaMul + ") and it is tougher (" + s.p.maxHp + " vs " + fire.p.maxHp + ")");
/* wider blasts, for real */
const fx = start(fo.go, 9); fx.prog._applyForm(fx.p, fo.go, "standard"); fx.sim._stats(fx.p);
let seenR = null; const auraWas = fx.sim._auraHit; fx.sim._auraHit = function (x, y, lv) { seenR = lv.radius; };
const burstId = Object.keys(D.WEAPONS).find(id => D.WEAPONS[id].type === "aura" && D.WEAPONS[id].levels);
if (burstId) { fx.sim._fireFrom(fx.p, 0.1, 0, 0, null, { id: burstId, level: 1, cd: 0 }); ok(seenR && Math.abs(seenR - D.WEAPONS[burstId].levels[0].radius * ES.magma.area) < 0.01, "an aura move from a magma slime reaches " + ES.magma.area + "x as far (" + Math.round(seenR) + ")"); }
D.BRANCH.atPick = true;
/* a CPU decides by itself */
({ s } = toKnight("earth", 10)); s.p.kind = "cpu"; s.prog.act({ type: "evolve", id: s.p.id });
ok(!s.p.branchOffer && s.p.branchDone && ["earth", "poison"].indexOf(D.fanElementOf(s.p.form)) >= 0, "a CPU slime takes a side by itself (" + D.fanElementOf(s.p.form) + ")");
/* an ice egg is already the other side: no split */
const iceStart = D.EGGS.find(x => x.element === "ice");
const ie = start(iceStart.egg, 11); tick(ie, 60); ie.p.form = D.LINES[iceStart.id].knight; ie.p.level = 14; ie.p.foodEaten = 40; ie.p.happiness = 90; ie.p.evoLock = 0;
ie.prog.act({ type: "evolve", id: ie.p.id });
ok(!ie.p.branchOffer, "started from the Ice Egg: already ice, so no split");
/* Dec 2: the Magma and Poison Eggs */
for (const [id, el, egg] of [["magma", "magma", "Magma Egg"], ["poison", "poison", "Poison Egg"]]) {
  const L = D.LINES[id], E = D.EGGS.find(x => x.id === id);
  ok(E && E.name === egg && !E.variantOf && E.element === el && D.SPECIES[E.egg].hatchTo === L.seedling, "there is a " + egg + ": it hatches " + D.SPECIES[L.seedling].name);
  ok([L.seedling, L.training, L.knight].every((f, k) => D.fanElementOf(f) === el && D.moveStageIdx(f) === k && global.UP_ATLAS_INDEX[f]), "its line is " + el + " all the way up, with its own pictures: " + [L.seedling, L.training, L.knight].map(f => D.SPECIES[f].name).join(", "));
  ok((EVO_TREE.branches[L.knight] || []).every(b => D.fanElementOf(b.to) === el) && D.fanElementOf(L.baron) === el, "and it only ever grows into " + el + " slimes (" + L.baron + ")");
  const h = start(E.egg, 21); tick(h, 60);
  ok(h.p.form === L.seedling, "it hatches (" + h.p.form + ")");
  h.p.form = L.knight; h.p.level = 14; h.p.foodEaten = 40; h.p.happiness = 90; h.p.evoLock = 0;
  h.prog.act({ type: "evolve", id: h.p.id });
  ok(!h.p.branchOffer, "starting as " + el + ", there is no split: you are already the other side");
}
ok(D.EGGS.filter(e => !e.variantOf).length === 11, "the picker now has 11 eggs: Clear and one for each of the ten elements");
console.log(failed ? failed + " FAILED" : "branch-test: all passed");
process.exit(failed ? 1 : 0);
