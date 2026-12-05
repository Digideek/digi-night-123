/* node scripts/reroll-test.js : level-up rerolls (Dec 4, Isaac; data.js REROLL). One reroll deals new skill cards and new
 * stat picks together; with the skill already taken only the stats are dealt again; none left, nothing happens; the
 * Lab's Lucky Dice adds more at the start; every few job levels adds one. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "gummy-moves", "clear-moves", "gold-moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function make(lab) {
  const sim = new mission.MissionSim({ seed: 5, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 5 }); sim.phase = "playing"; sim.time = 60; sim.skillTree = true;
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "plub", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50, level: 3, lab: lab || {} });
  return { sim, A, p: sim.players.find(q => q.id === "local") };
}
function levelUp(o) { o.p.xp = o.p.xpNext; o.sim._tryLevel(o.p); }

const R = D.REROLL;
ok(R && R.on && R.start === 2 && R.every === 5, "REROLL: 2 to start, one more every 5 levels");
const lab = D.LAB.list.find(u => u.id === "dice");
ok(lab && lab.max === 5 && lab.stat === "reroll", "the Lab sells Lucky Dice, up to +5");

let o = make();
ok(o.sim._rerolls(o.p) === 2, "a run starts with 2");
levelUp(o);
ok(o.p.skillOffer && o.p.skillOffer.length && o.p.statOffer && o.p.statOffer.length, "a level-up deals skill cards and stat picks");
let res, sameBoth = 0, tries = 0;
const s0 = o.p.skillOffer.join(), t0 = o.p.statOffer.join() + o.p.statAmt.join();
res = o.A.act({ type: "reroll", id: "local" });
ok(res.ok && res.skills && res.stats && res.left === 1, "a reroll deals both again and uses one (" + res.left + " left)");
ok(o.p.skillOffer.length && o.p.statOffer.length, "both still on offer after it");
ok(o.p.skillOffer.join() !== s0 || o.p.statOffer.join() + o.p.statAmt.join() !== t0, "something changed");
/* take the skill, then reroll: only the stats */
const sk = o.p.skillOffer[0];
o.A.act({ type: "skill.add", id: "local", skill: sk });
ok(!(o.p.skillPoints > 0), "the skill is taken");
res = o.A.act({ type: "reroll", id: "local" });
ok(res.ok && !res.skills && res.stats && res.left === 0, "after taking the skill, a reroll deals only the stats");
ok(o.p.statOffer && o.p.statOffer.length && (o.p.statPicks || 0) > 0, "the stat pick still waits");
res = o.A.act({ type: "reroll", id: "local" });
ok(!res.ok && /No rerolls/.test(res.reason), "none left: nothing happens");
/* stat first, then the reroll redeals only the cards */
let o2 = make(); levelUp(o2);
o2.A.act({ type: "stat.pick", id: "local", stat: o2.p.statOffer[0] });
res = o2.A.act({ type: "reroll", id: "local" });
ok(res.ok && res.skills && !res.stats, "after taking the stat, a reroll deals only the skill cards");
/* nothing waiting */
let o3 = make();
res = o3.A.act({ type: "reroll", id: "local" });
ok(!res.ok && o3.p.rerolls === 2, "nothing waiting: no reroll spent");
/* Lab and levels */
let o4 = make({ dice: 3 });
ok(o4.sim._rerolls(o4.p) === 5, "Lucky Dice 3: starts with 5");
let o5 = make(); o5.sim._rerolls(o5.p);
const before = o5.p.rerolls; while (o5.p.level < 10) levelUp(o5);
ok(o5.p.rerolls === before + 2, "levels 5 and 10 each add one (" + before + " -> " + o5.p.rerolls + ")");
const snap = JSON.stringify(o5.sim.snapshot ? o5.sim.snapshot() : {});
ok(/"rerolls":/.test(snap), "the count goes out in the snapshot");

console.log(failed ? failed + " failed" : "reroll-test: all passed");
process.exit(failed ? 1 : 0);
