/* node scripts/fan-test.js : element fans (moves.js MOVE_FAN, skill-tree.js fanBlocked): moves by element, 2 then 4 then 12 */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const SK = D.SKILLS, W = D.WEAPONS, FAN = D.MOVE_FAN, INFO = D.FAN_INFO, R = D.FAN_RULES, EL = Object.keys(FAN).filter(k => k === "fire" || FAN[k] !== FAN.fire);   /* Dec 2: magma shares fire's fan (js/branches.js) */
ok(FAN.magma === FAN.fire && D.FAN_STARTER.magma === D.FAN_STARTER.fire, "magma learns fire's fan");
ok(EL.length === 9 && EL.join() === "fire,water,earth,wind,lightning,poison,ice,light,dark", "nine elements: " + EL.join(", "));
let all = [], shape = true;
EL.forEach(e => { const a = FAN[e]; if (a.length !== 2) shape = false; a.forEach(x => { all.push(x[0]); if (x[1].length !== 2) shape = false; x[1].forEach(y => { all.push(y[0]); if (y[1].length !== 3) shape = false; y[1].forEach(z => all.push(z)); }); }); });
ok(shape && all.length === 162, "each fan is 2, then 4, then 12: 18 moves an element, " + all.length + " in all");
ok(all.every(id => W[id] && INFO[id]) && new Set(all).size === all.length, "every one is a real move, and no move is in two places");
const E = D.ELEMENTS, ART = { fire: "fire", ice: "ice", water: "water", nature: "earth", beast: "earth", wind: "wind", machine: "lightning", slime: "poison", dark: "dark", holy: "light" };
const NEWP = { bogBurst: 1, sludgeSlam: 1, venomLance: 1, mireTrap: 1, oozeSkip: 1, muckPop: 1, scumDrop: 1, slopRebound: 1, bogStream: 1, mireGob: 1 };
const stray = all.filter(id => !NEWP[id] && ART[E.moveElement(id, null)] !== INFO[id].el);
ok(stray.length === 0, "no move was borrowed from another element" + (stray.length ? ": " + stray.slice(0, 6).join(", ") : ""));
ok(Object.keys(NEWP).every(id => W[id] && (INFO[id] ? INFO[id].el === "poison" : true)), "the ten new moves are poison's");
ok(EL.every(e => W[D.FAN_STARTER[e]] && !INFO[D.FAN_STARTER[e]]), "every element has a starter move of its own, outside the fan");

/* a fire slime */
const ch = D.moveChain("plub"), pool = D.movePool("plub");
ok(ch.element === "fire" && ch.primary.length === 1 && ch.primary[0].id === "plainSpurt" && ch.special.length === 19, "a Plub's tree: Plain Spurt, its fire starter and the 18 fire moves");
ok(pool.primary === "plainSpurt" && pool.starter === D.FAN_STARTER.fire, "it starts with Plain Spurt and " + W[pool.starter].name);
const f = FAN.fire, A = f[0][0], B = f[1][0], A1 = f[0][1][0][0], A2 = f[0][1][1][0], B1 = f[1][1][0][0], T = f[0][1][0][1];
let s = { plainSpurt: 1, "#lv": 1 }; s[pool.starter] = 1;
ok(/Job Lv 10/.test(SK.blocked(D, "plub", s, A)) && /Job Lv 10/.test(SK.blocked(D, "plub", s, B)), "fork 1 is shut before Job level 10");
ok(SK.blocked(D, "plub", s, pool.starter) === null, "the starter can be raised from the first level");
ok(SK.offer(D, "plub", s, () => 0.5, 3).every(id => !INFO[id]), "and no fan move is offered yet");
s["#lv"] = 10;
ok(!SK.blocked(D, "plub", s, A) && !SK.blocked(D, "plub", s, B), "at Job level 10 it opens: " + W[A].name + " or " + W[B].name);
ok(SK.offer(D, "plub", s, () => 0.5, 3).sort().join() === [A, B].sort().join(), "and the level-up cards are exactly those two");
ok(/first/.test(SK.blocked(D, "plub", s, A1)), "fork 2 needs a fork 1 pick first");
s[A] = 1;
ok(/Closed/.test(SK.blocked(D, "plub", s, B)) && /Closed/.test(SK.blocked(D, "plub", s, B1)), "take " + W[A].name + ": " + W[B].name + " closes, with everything under it");
ok(/Job Lv 20/.test(SK.blocked(D, "plub", s, A1)), "fork 2 waits for Job level 20");
ok(SK.blocked(D, "plub", s, A) === null, "the move you own can always be raised");
s["#lv"] = 20;
ok(SK.offer(D, "plub", s, () => 0.5, 3).sort().join() === [A1, A2].sort().join(), "at 20 the cards are its own two: " + W[A1].name + " or " + W[A2].name);
s[A1] = 1;
ok(/Closed/.test(SK.blocked(D, "plub", s, A2)) && /Job Lv 30/.test(SK.blocked(D, "plub", s, T[0])), "pick one, the other closes; fork 3 waits for Job level 30");
s["#lv"] = 30;
ok(SK.offer(D, "plub", s, () => 0.5, 3).sort().join() === T.slice().sort().join(), "at 30 the cards are its own three: " + T.map(id => W[id].name).join(", "));
s[T[0]] = 1;
ok(/Closed/.test(SK.blocked(D, "plub", s, T[1])) && /Closed/.test(SK.blocked(D, "plub", s, T[2])), "one final move: the other two close");
s["#x"] = 1;
ok(!SK.blocked(D, "plub", s, T[1]), "with the Lab's Move Slot, a second pick at the last fork");
s[T[1]] = 1;
ok(/Closed/.test(SK.blocked(D, "plub", s, T[2])), "but not a third");
const act = SK.active(D, s).map(a => a.id);
ok(act.length === 6 && act.indexOf("plainSpurt") >= 0, "it owns " + act.length + " moves: Plain Spurt, the starter, three picks and the extra one");
ok(SK.slotCount(5, 0) === 4 && SK.slotCount(5, 1) === 5, "and carries 4, or 5 with the Lab's slot");
/* elements differ */
ok(D.moveChain("nimb").element === "ice" && D.moveChain("nimb").special.every(e => e.id === D.FAN_STARTER.ice || INFO[e.id].el === "ice"), "a Nimb gets the ice fan, not the fire one");
let finals = new Set(); EL.forEach(e => FAN[e].forEach(x => x[1].forEach(y => y[1].forEach(z => finals.add(z)))));
ok(finals.size === 108, "12 different final moves an element (" + finals.size + " in all)");
console.log(failed ? "fan-test: " + failed + " failed" : "fan-test: all passed");
process.exit(failed ? 1 : 0);
