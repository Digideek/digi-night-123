/* node scripts/siege-nocapture-test.js : no capturing in Night Siege (Dec 5, Isaac: "you can still click capture on the
 * dwarves. Take that out... it's just you and/or teammates"): a slime you beat there never lies waiting to be caught,
 * Survival still can. (Dec 5 later: stat picks do offer horde slots there now: followers are bought at the castle.) */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function make(mode) {
  const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 3 });
  sim.phase = "playing"; sim.time = 60; sim.runMode = mode;
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "plubar", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50, level: 15 });
  const p = sim.players.find(q => q.id === "local");
  return { sim, A, p };
}
const sv = make("survival"), sg = make("siege");
sv.p.hordeSlots = 2; sg.p.hordeSlots = 2;   /* room for one */
ok(sg.sim._mode() === "siege" && sv.sim._mode() !== "siege", "a Night Siege run and a Survival run (" + sv.sim._mode() + ")");
const foe = { type: "plubi", x: 20, y: 0, hp: 0, maxHp: 10 };
ok(sv.sim._hordeWhyNot(sv.p, foe) === "", "Survival: a beaten slime can be caught");
ok(sg.sim._hordeWhyNot(sg.p, foe) === "off", "Night Siege: never");
ok(!sg.sim._catchSpot(sg.p, foe) && !(sg.sim.catches || []).length, "nothing lies there waiting to be caught");
let horde = 0; D.STAT_PICKS.hordeChance = 1;
for (let i = 0; i < 40; i++) { sg.p.statOffer = null; sg.p.statPicks = 1; sg.sim._rollStatOffer(sg.p); if ((sg.p.statOffer || []).indexOf("horde") >= 0) horde++; }
ok(horde > 0, "Night Siege's stat picks offer horde slots (for followers bought at the castle)");
/* Dec 5: the screen's own CATCH mark, prompt and button (game.js captureEligible / captureTarget) */
const G = require("fs").readFileSync(path.join(root, "js/game.js"), "utf8");
ok(/run\.mode === "siege"\) \|\| \(def && def\.dwarf\)/.test(G) && /if \(!run \|\| run\.mode === "siege"\) return null;/.test(G), "no CATCH mark over a dwarf, and no catch prompt, in Night Siege");
console.log(failed ? failed + " failed" : "siege-nocapture-test: all passed");
process.exit(failed ? 1 : 0);
