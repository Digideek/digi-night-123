/* node scripts/spawn-escape-test.js : 17z33 (Isaac). He spawned boxed in, water on one side and cliffs on the other,
 * with no way out. The start now always has a way out to open country: if cliffs and lakes close a ring round it,
 * a land bridge is laid across. Water stays unwalkable. Checked with the real collision (a keeper's foot, radius 9)
 * on many worlds, plus respawn spots. Uses the real world.js. */
const path = require("path"), root = path.join(__dirname, "..");
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes", "rarity"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world, T = 48, R = 46;
/* walk tile to tile from the start, the way a keeper would (foot radius 9, no crossing) */
function reach(sx, sy, r) {
  const seen = new Set([sx + "," + sy]), q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift();
    if (Math.max(Math.abs(x - sx), Math.abs(y - sy)) >= r) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + "," + ny;
      if (seen.has(k)) continue; seen.add(k);
      if (!W.isRaised((nx + 0.5) * T, (ny + 0.7) * T, 9, 0)) q.push([nx, ny]);
    }
  }
  return false;
}
const SEEDS = +(process.env.SEEDS || 300);
let sealed = 0, stuck = [], worst = 0, tot = 0;
for (let s = 1; s <= SEEDS; s++) {
  W.reset(s * 7919 + 13); W.setTime && W.setTime(100);
  const t0 = process.hrtime.bigint(); const n = W.startBridges; const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  worst = Math.max(worst, ms); tot += ms;
  if (n) sealed++;
  if (!reach(0, 0, R)) stuck.push(s);
}
console.log(`  ${sealed} of ${SEEDS} worlds had the start boxed in and got a land bridge; check took ${(tot / SEEDS).toFixed(1)} ms on average, ${worst.toFixed(0)} ms at worst`);
ok(stuck.length === 0, `from the start you can always walk out ${R} tiles (stuck on ${stuck.length} of ${SEEDS}${stuck.length ? ": seeds " + stuck.slice(0, 8).join(",") : ""})`);
/* a bridge is land: you can't walk on water anywhere else */
W.reset(7);
let wet = 0; for (let y = -120; y <= 120; y += 2) for (let x = -120; x <= 120; x += 2) if (W.openWaterAt && W.openWaterAt((x + 0.5) * T, (y + 0.5) * T) && !W.isRaised((x + 0.5) * T, (y + 0.5) * T, 0, 0)) wet++;
ok(wet === 0, "open water is still never walkable");
/* respawn spots: a sealed pocket says no, open ground says yes */
let pocket = null;
for (let s = 1; s <= 400 && !pocket; s++) { W.reset(s * 104729 + 3); for (let y = -60; y <= 60 && !pocket; y += 3) for (let x = -60; x <= 60 && !pocket; x += 3) { if (Math.hypot(x, y) < 50) continue; if (!W.isRaised((x + 0.5) * T, (y + 0.7) * T, 9, 0) && !reach(x, y, 20)) pocket = { s, x, y }; } }
if (pocket) { W.reset(pocket.s * 104729 + 3); ok(!W.hasWayOut((pocket.x + 0.5) * T, (pocket.y + 0.5) * T, 20), "a sealed pocket somewhere in the world is spotted as having no way out"); }
else console.log("  (no sealed pocket found to test against)");
W.reset(7); ok(W.hasWayOut(0, 0, 24), "the start has a way out");
/* respawns land 5-11 tiles from the start: on the worlds that used to box you in, every spot the game accepts is walkable out */
let tried = 0, lied = 0, refused = 0;
for (const s of [1, 2, 6, 11, 40, 93, 95, 160]) {
  W.reset(s * 7919 + 13);
  for (let i = 0; i < 40; i++) {
    const a = i * 2.39996, r = 250 + (i * 37 % 270), x = Math.cos(a) * r, y = Math.sin(a) * r;
    const sp = W.nearestWalkable(x, y, 300, 12, 0);
    if (!W.hasWayOut(sp.x, sp.y, 20)) { refused++; continue; }
    tried++; if (!reach(Math.floor(sp.x / T), Math.floor(sp.y / T), 20)) lied++;
  }
}
ok(tried > 100 && lied === 0, `respawn spots near the start that pass the check can all walk out (${tried} checked, ${refused} turned down, ${lied} wrong)`);
console.log(failed ? `\n${failed} FAILED` : "\nall ok"); process.exit(failed ? 1 : 0);
