/* node scripts/metal-moves-test.js : Metal's moves (Dec 3; js/metal-moves.js, drawn by js/metal-fx.js).
 * Isaac: heavy physical moves, an Exhaust side and a Rust side; bought elements play differently, never better. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "elements"].forEach(f => require(path.join(root, "js/" + f + ".js")));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const W = D.WEAPONS, M = D.METAL_MOVES, FAN = D.MOVE_FAN.metal, INFO = D.FAN_INFO;
ok(M && M.ids.length === 19, "19 Metal moves: the starter and a fan of 18");
const inFan = []; FAN.forEach(a => { inFan.push(a[0]); a[1].forEach(b => { inFan.push(b[0]); b[1].forEach(c => inFan.push(c)); }); });
ok(inFan.length === 18 && new Set(inFan).size === 18 && inFan.every(id => W[id] && INFO[id] && INFO[id].el === "metal"), "the fan: 2, then 4, then 12, all different, all real moves");
ok(D.FAN_STARTER.metal === "boltSpit" && W.boltSpit, "every Metal slime starts with Bolt Spit");
ok(M.side[FAN[0][0]] === "exhaust" && M.side[FAN[1][0]] === "rust", "the first fork is the side: Exhaust or Rust");
const sideOk = FAN.every(a => { const s = M.side[a[0]]; return a[1].every(b => M.side[b[0]] === s && b[1].every(c => M.side[c] === s)); });
ok(sideOk, "everything under a side is that side's");
/* never stronger: what a move deals per second is about what the move it was built from deals */
const TPL = { projectile: "scorchLob", burst: "charPulse", beam: "blazeLine", strike: "charThump", mine: "blazePool", chain: "emberBounce", boomerang: "ashSling", orbit: "charMoons", aura: "moltenMantle", arc: "blazeSwat" };
let worst = 0, worstId = "";
M.ids.forEach(id => { const w = W[id], t = W[TPL[w.type]]; w.levels.forEach((lv, i) => { const a = lv.damage / lv.cooldown, b = t.levels[i].damage / t.levels[i].cooldown, r = a / b; if (r > worst) { worst = r; worstId = id; } }); });
ok(worst < 1.02, "no Metal move deals more per second than the free move it was built from (worst " + worst.toFixed(3) + ", " + worstId + ")");
ok(M.ids.every(id => W[id].levels[2].damage > W[TPL[W[id].type]].levels[2].damage * 0.99), "but each hit lands at least as hard (heavy, slow)");
ok(D.ELEMENTS.moveElement("backfire") === "exhaust" && D.ELEMENTS.moveElement("anvilDrop") === "rust", "Exhaust moves smoke, Rust moves corrode (their element for marks)");
ok(D.ELEMENTS.elementMul("exhaust", "fire") === 1 && D.ELEMENTS.elementMul("fire", "rust") === 1, "no element is strong or weak against the two sides' marks");
const S = D.STATUS;
ok(S.exhaust.s === "smoke" && S.exhaust.dealt < 1 && S.rust.s === "corrode" && S.rust.taken > 1 && S.rust.dps > 0, "Smoked hits weaker; Corroded takes more and rots");
/* the sim: a corroded enemy takes more from the next hit */
const MS = require(path.join(root, "js/net/mission-sim.js")).MissionSim;
ok(!!MS, "the sim loads with the new marks");
if (MS) {
  const sim = new MS({ data: D, seed: 3, hz: 30 });
  const e = { _id: 1, x: 0, y: 0, hp: 1000, maxHp: 1000, radius: 10, st: {} };
  sim.rng = () => 0;                    /* every mark lands */
  sim._applyElement(e, "rust", 100, null, "anvilDrop");
  ok(e.st.corrode && e.st.corrode.t > 0 && e.st.corrode.dps > 0, "a Rust hit corrodes (time " + (e.st.corrode && e.st.corrode.t.toFixed(1)) + "s)");
  sim._applyElement(e, "exhaust", 100, null, "backfire");
  ok(e.st.smoke && e.st.smoke.t > 0, "an Exhaust hit smokes");
}
console.log(failed ? failed + " FAILED" : "metal-moves-test: all passed");
process.exit(failed ? 1 : 0);
