/* node scripts/clear-moves-test.js : the Clear Slime's own physical moves (Dec 4, Isaac): Body Slam, Quickstep,
 * Rebound, Flurry and the Weak Spot passive. Offered to a Clear Slime only, all physical (Strength), no element,
 * and Weak Spot makes every few hits a sure critical. */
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
const SK = D.SKILLS, W = D.WEAPONS, IDS = ["bodySlam", "quickstep", "rebound", "flurry"];

ok(IDS.every(id => W[id] && W[id].phys && W[id].clear), "Body Slam, Quickstep, Rebound and Flurry are in, all physical");
const ch = D.moveChain("clear").special.map(x => x.id);
ok(IDS.every(id => ch.indexOf(id) >= 0), "a Clear Slime is offered all four (" + ch.join(", ") + ")");
ok(IDS.every(id => D.moveChain("plub").special.every(x => x.id !== id)), "a slime with an element is not");
ok(IDS.every(id => !SK.blocked(D, "clear", { "#lv": 1, "#cl": 1 }, id)), "open from the start: no fork, no level gate");
ok(IDS.every(id => !(D.ELEMENTS.moveElement && D.ELEMENTS.moveElement(id))), "no element on them (no weak / resist)");
ok(SK.blocked(D, "clear", { "#lv": 5, "#cl": 1 }, "ws") === null && /Clear/.test(SK.blocked(D, "plub", { "#lv": 5 }, "ws")), "Weak Spot: a Clear Slime can learn it, nobody else");
let seen = 0; for (let i = 0; i < 200; i++) if (SK.offer(D, "clear", { "#lv": 5, "#cl": 1 }, Math.random, 3).indexOf("ws") >= 0) seen++;
let seenP = 0; for (let i = 0; i < 200; i++) if (SK.offer(D, "plub", { "#lv": 5 }, Math.random, 3).indexOf("ws") >= 0) seenP++;
ok(seen > 0 && seenP === 0, "its card turns up for a Clear Slime (" + seen + "/200) and never for others");
ok([1, 10].map(l => D.CLEAR_MOVES.weakSpotEvery(l)).join() === "8,3", "every 8th hit at level 1, every 3rd at level 10");
ok(W.flurry.levels[4].cooldown < W.flurry.levels[0].cooldown * 0.5, "Flurry gets much quicker as it levels");

/* in the sim */
const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 3 });
sim.phase = "playing"; sim.time = 60; sim.skillTree = true;
A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "clear", x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50, level: 8 });
const p = sim.player("local"); p.hatchLeft = 0;
sim._stampSkills(p);
ok(p.skills["#cl"] === 1, "the sim marks a Clear Slime for its passive");
p.skills.ws = 1;
const e = { x: 40, y: 0, radius: 10, flee: 0 };
const evs = []; const e0 = sim.emit.bind(sim); sim.emit = ev => { evs.push(ev); return e0(ev); };
let crits = 0; for (let i = 0; i < 16; i++) { const r = sim._roll(e, "local"); if (r > 1) crits++; }
const ws = evs.filter(v => v.k === "crit" && v.ws).length;
ok(ws === 2, "at level 1, 16 hits give exactly 2 sure Weak Spot criticals (" + ws + "), shown as such");
p.form = "plub"; sim._stampSkills(p);
ok(!p.skills["#cl"], "once it takes an element it is no longer offered Weak Spot (what it learned it keeps)");
console.log(failed ? "clear-moves-test: " + failed + " failed" : "clear-moves-test: all passed");
process.exit(failed ? 1 : 0);
