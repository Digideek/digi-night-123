/* node scripts/split-cards-test.js : the element split as two level-up cards (Dec 5, Isaac: "at level five... two moves,
 * a water move or an ice move. If you pick the water move, you stay water... if you pick ice, you turn into the ice
 * slime... you can only pick ice moves"). All five pairs; it replaces the split at the Baron morph. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "up-atlas-index", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const B = D.BRANCH, C = D.CLEAR, SK = D.SKILLS;
ok(B.atPick === true && !D.branchDue({ form: "zima", level: 30 }, "nimbar"), "a player's slime no longer splits at the Baron morph");
ok(D.branchDue({ form: "zima", level: 30, kind: "cpu" }, "nimbar"), "(a CPU slime, with no cards, still does)");
function make(form, seed) {
  const sim = new mission.MissionSim({ seed: seed || 4, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: seed || 4 });
  sim.phase = "playing"; sim.time = 60; sim.skillTree = true;
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: form, x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50 });
  const p = sim.players.find(q => q.id === "local"); sim._seedSkills(p);
  return { sim, A, p };
}
function levelTo(o, n) { while (o.p.level < n) { o.p.xp = o.p.xpNext; o.sim._tryLevel(o.p); } }
/* not before level 5 */
let o = make("zima");
o.p.level = 3; o.p.xp = o.p.xpNext; o.sim._tryLevel(o.p);
ok(!o.p.splitOffer, "level 4: ordinary cards, no split yet");
levelTo(o, 5);
const so = o.p.splitOffer;
ok(so && so.from === "water" && so.to === "ice", "level 5: water or ice");
ok(o.p.skillOffer.length === 2 && o.p.skillOffer[0] === so.stay.move && o.p.skillOffer[1] === so.go.move, "two cards: " + so.stay.move + " (water) and " + so.go.move + " (ice)");
const waterM = D.splitMoves("zima", {}), iceM = D.splitMoves(so.go.form, {});
ok(waterM[so.stay.move] != null && iceM[so.stay.move] == null, "the first card is a water move");
ok(iceM[so.go.move] != null && waterM[so.go.move] == null, "the second card is an ice move");
/* turn */
const knownWater = Object.keys(o.p.skills).filter(k => waterM[k] != null && iceM[k] == null), pts0 = o.p.skillPoints;
let r = o.A.act({ type: "skill.add", id: "local", skill: so.go.move });
ok(r.ok && r.split === "go" && D.fanElementOf(o.p.form) === "ice" && o.p.form === so.go.form, "picking the ice move turns it into " + o.p.form + " (ice)");
ok(o.p.skills[so.go.move] === 1 && knownWater.every(k => !o.p.skills[k]), "it knows the ice move; its water moves are gone (" + knownWater.join(", ") + ")");
ok(o.p.branchDone && !o.p.devoted && !o.p.splitOffer, "the split is done for this run");
/* from now on only ice (and plain) moves */
for (let i = 0; i < 6; i++) { levelTo(o, o.p.level + 1); (o.p.skillOffer || []).forEach(id => ok(waterM[id] == null || iceM[id] != null, "  later card " + id + " is not a water move")); o.p.skillOffer && o.A.act({ type: "skill.add", id: "local", skill: o.p.skillOffer[0] }); }
ok(!o.p.splitOffer, "and the split never comes back");
/* stay */
let s = make("zima", 7); levelTo(s, 5);
const ss = s.p.splitOffer; r = s.A.act({ type: "skill.add", id: "local", skill: ss.stay.move });
ok(r.ok && r.split === "stay" && s.p.form === "zima" && s.p.devoted && s.p.skills[ss.stay.move] === 1, "picking the water move keeps it water, doubled down");
for (let i = 0; i < 6; i++) { levelTo(s, s.p.level + 1); (s.p.skillOffer || []).forEach(id => { const im = D.splitMoves("nimb", {}); ok(!(im[id] != null && waterM[id] == null), "  later card " + id + " is not an ice move"); }); s.p.skillOffer && s.A.act({ type: "skill.add", id: "local", skill: s.p.skillOffer[0] }); }
/* every pair */
const kn = { fire: "plub", water: "zima", earth: "belus", wind: "bolb", light: "mell" };
Object.keys(kn).forEach((el, i) => {
  const q = make(kn[el], 11 + i); levelTo(q, 5);
  const x = q.p.splitOffer;
  ok(x && x.from === el && x.to === B.pairs[el] && x.stay.move !== x.go.move && D.fanElementOf(x.go.form) === B.pairs[el], el + " or " + B.pairs[el] + ": " + (x ? x.stay.move + " / " + x.go.move + " -> " + x.go.form : "none"));
  const rr = q.A.act({ type: "skill.add", id: "local", skill: x.go.move });
  ok(rr.ok && D.fanElementOf(q.p.form) === B.pairs[el], "  and it turns " + B.pairs[el]);
});
/* a reroll deals a new split */
let t = make("zima", 21); levelTo(t, 5); t.p.rerolls = 3;
const before = t.p.skillOffer.join();
t.A.act({ type: "reroll", id: "local" });
ok(t.p.splitOffer && t.p.skillOffer.length === 2 && t.p.splitOffer.from === "water", "a reroll deals the split again (" + before + " -> " + t.p.skillOffer.join() + ")");
console.log(failed ? failed + " failed" : "split-cards-test: all passed");
process.exit(failed ? 1 : 0);
