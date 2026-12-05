/* node scripts/pocket-path-test.js : enemies never spawn shut in, and find their way round (Dec 5, Isaac: "some enemies
 * can spawn in areas that they can't get out of... between cliffs and water. Make sure that no one can spawn in an area
 * that they can't get out of. And... smart enough to go around things to make their way to me"). On a made-up map. */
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

/* the map: open ground, tiles of 32; a few shut-in pockets near the player; a 60-tile wall with one gap at its far end */
const T = 32, solid = new Set();
function wall(x0, y0, x1, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) solid.add(x + "," + y); }
function ring(cx, cy, r) { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r) solid.add(x + "," + y); }
const pockets = [[18, 0], [-18, 0], [0, 13], [0, -13], [16, 11], [-16, -11], [16, -11], [-16, 11]];
pockets.forEach(([x, y]) => ring(x, y, 3));               /* 5x5 open inside each: shut in */
wall(-30, 40, 30, 41);                                     /* the long wall, open past x = 30 */
const isS = (tx, ty) => solid.has(tx + "," + ty);
function raised(x, y, rad) { rad = rad || 0; const pts = [[0, 0], [rad, 0], [-rad, 0], [0, rad], [0, -rad]]; return pts.some(([a, b]) => isS(Math.floor((x + a) / T), Math.floor((y + b) / T))); }
D.world = {
  TILE: () => T, getSeed: () => 1, iceVersion: () => 0,
  isRaised: (x, y, rad) => raised(x, y, rad),
  nearestWalkable: (x, y, maxR, rad) => { if (!raised(x, y, rad)) return { x, y }; for (let r = 4; r <= maxR; r += 4) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a / 16 * 6.283) * r, py = y + Math.sin(a / 16 * 6.283) * r; if (!raised(px, py, rad)) return { x: px, y: py }; } return { x, y }; },
  moveSlide: (x, y, dx, dy, rad) => { if (!raised(x + dx, y + dy, rad)) return { x: x + dx, y: y + dy }; if (!raised(x + dx, y, rad)) return { x: x + dx, y }; if (!raised(x, y + dy, rad)) return { x, y: y + dy }; return { x, y }; }
};
function make() {
  const sim = new mission.MissionSim({ seed: 2, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 2 });
  sim.phase = "playing"; sim.time = 60; sim.runMode = "survival";
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "plub", x: 16, y: 16, mx: 16, my: 16, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50 });
  return { sim, A, p: sim.players.find(q => q.id === "local") };
}
const o = make(), S = o.sim;
const inPocket = (x, y) => pockets.some(([px, py]) => Math.abs(Math.floor(x / T) - px) <= 2 && Math.abs(Math.floor(y / T) - py) <= 2);
ok(S._pocket((18 + 0.5) * T, 0.5 * T, 0) === true, "a spot inside a walled-in pocket is shut in");
ok(S._pocket(5 * T, 5 * T, 0) === false, "open ground is not");
ok(S._pocket((18 + 0.5) * T, 0.5 * T, 1) === true && S._unpocket((18 + 0.5) * T, 0.5 * T, 1, 0, 0).moved === false, "(a swimmer may stay: it can get out over water)");
/* asked to spawn right inside a pocket: it comes in outside */
const e1 = S.spawnEnemy("plubi", { keepType: true, x: (18 + 0.5) * T, y: 0.5 * T, cx: 16, cy: 16 });
ok(e1 && !inPocket(e1.x, e1.y) && !S._pocket(e1.x, e1.y, 0), "a spawn asked for inside a pocket comes in outside it (" + Math.round(e1.x) + ", " + Math.round(e1.y) + ")");
/* a few hundred ordinary spawns round the player: none shut in */
S.viewW = 1100; S.viewH = 760; let shut = 0, n = 0;
for (let i = 0; i < 300; i++) { const e = S.spawnEnemy("plubi", { keepType: true }); if (!e) continue; n++; if (inPocket(e.x, e.y)) shut++; }
ok(n > 200 && shut === 0, n + " spawns round the player, none shut in");
/* going round: an enemy behind the long wall walks round its far end to the player */
S.enemies.length = 0;
const foe = S.spawnEnemy("plubi", { keepType: true, x: 0, y: 46 * T, pocketOk: true });
o.p.x = o.p.mx = 0; o.p.y = o.p.my = 30 * T;
let t = 0, best = 1e9;
for (; t < 120; t += 0.05) {
  const d = S._steer(foe, o.p.mx, o.p.my, "p:local", 0.05), r = S._slide(foe.x, foe.y, d.x * 90 * 0.05, d.y * 90 * 0.05, S._navRad(foe), 0);
  foe.x = r.x; foe.y = r.y; S._ffBudget = 4;
  best = Math.min(best, Math.hypot(foe.x - o.p.mx, foe.y - o.p.my));
  if (best < 60) break;
}
ok(best < 60, "an enemy behind a 60-tile wall goes round its end and reaches the player (" + t.toFixed(1) + " s)");
console.log(failed ? failed + " failed" : "pocket-path-test: all passed");
process.exit(failed ? 1 : 0);
