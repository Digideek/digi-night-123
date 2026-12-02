/* node scripts/shoreline-test.js : 17z33 (Isaac). Nemeses, infected slimes and other hunters that pick their own
 * target used to walk straight at it and pile up against water. They now path-find round it, follow the shore when
 * there's no known way, and back off from a dead end instead of bunching. A fight up close is never mistaken for
 * being stuck. Uses the real world.js. */
const path = require("path"), root = path.join(__dirname, "..");
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const R = {};
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes", "rarity"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world, T = 48;
const mission = require(path.join(root, "js/net/mission-sim.js"));
W.reset(7); W.setTime(100);
const walk = (x, y) => !W.isRaised(x, y, 9, 0);
/* water bodies: runs of open water along a row, with walkable ground on both ends */
function findCrossing(minW, maxW) {
  const out = [];
  for (let y = -150; y <= 150; y += 3) for (let x = -150; x <= 150; x++) {
    if (!W.openWaterAt((x + 0.5) * T, (y + 0.5) * T) || W.openWaterAt((x - 0.5) * T, (y + 0.5) * T)) continue;
    let k = 0; while (k < 40 && W.openWaterAt((x + k + 0.5) * T, (y + 0.5) * T)) k++;
    if (k >= minW && k <= maxW && walk((x - 2.5) * T, (y + 0.5) * T) && walk((x + k + 2.5) * T, (y + 0.5) * T) && Math.hypot(x, y) > 40) out.push({ x0: (x - 2.5) * T, x1: (x + k + 2.5) * T, y: (y + 0.5) * T, w: k });
  }
  return out;
}
const sets = { "narrow water (3-6 tiles)": findCrossing(3, 6).slice(0, 6), "wide water (8-20 tiles)": findCrossing(8, 20).slice(0, 6) };
const kind = Object.keys(D.ENEMIES).find(k => D.ENEMIES[k].stageDisplay === "Young (Knight)" && !D.ENEMIES[k].boss && !(D.biomes.crossOf && D.biomes.crossOf(k)));
for (const [label, list] of Object.entries(sets)) {
  let reached = 0, pressed = 0, frames = 0, n = 0, clump = 0;
  for (const c of list) {
    const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D });
    sim.phase = "playing"; sim.time = 900; sim.runMode = "open";
    if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
    Object.assign(sim.players[0], { name: "I", form: "plub", level: 12, hp: 200, maxHp: 200, x: c.x1, y: c.y, mx: c.x1 + 30, my: c.y, faint: 0, downed: false, hasKeeper: true, kind: "human", keeperHp: 100, keeperMaxHp: 100, budInvuln: 999, keeperInvuln: 999 });
    sim._keeper = () => ({ invulnerable: true, radius: 10 });
    sim.enemies.length = 0; sim._noSpawn = true; sim.spawnAcc = {};
    const hs = [];
    for (let i = 0; i < 6; i++) { const e = sim.spawnEnemy(kind, { x: c.x0 - (i % 3) * 30, y: c.y + (i - 2.5) * 26, keepType: true }); e.nemesis = true; e.nemTitle = "x"; e.lv = 30; hs.push(e); }
    sim._nemesisAct = function (e) { return { x: c.x1, y: c.y }; };     /* the hunt: a spot on the far shore */
    const last = hs.map(e => [e.x, e.y]);
    for (let t = 0; t < 30 * 30; t++) {
      sim.time += 1 / 30; sim._updateEnemies(1 / 30);
      for (const e of sim.enemies) if (e.spawnId == null || true) { }
      hs.forEach((e, i) => { if (e.dead) return; const mv = Math.hypot(e.x - last[i][0], e.y - last[i][1]); if (t > 30 && mv < 0.3) pressed++; frames++; last[i] = [e.x, e.y]; });
    }
    hs.forEach(e => { n++; if (!e.dead && Math.hypot(e.x - c.x1, e.y - c.y) < 120) reached++; });
    /* still bunched on the near shore at the end? */
    hs.forEach(e => { if (!e.dead && Math.abs(e.x - c.x0) < 3 * T && Math.abs(e.y - c.y) < 3 * T) clump++; });
  }
  R[label] = { reached, n, clump, list: list.length };
}
const nw = R["narrow water (3-6 tiles)"], ww = R["wide water (8-20 tiles)"];
ok(nw.list >= 3 && ww.list >= 3, "found places to test (" + nw.list + " narrow, " + ww.list + " wide)");
ok(nw.reached >= nw.n * 0.55 && ww.reached >= ww.n * 0.55, "most hunters got round the water to their target in 30 s (narrow " + nw.reached + "/" + nw.n + ", wide " + ww.reached + "/" + ww.n + "; before the fix 4/36 and 0/36)");
ok(nw.clump <= nw.n * 0.1 && ww.clump <= ww.n * 0.1, "hardly any left bunched on the near shore (" + nw.clump + " and " + ww.clump + "; before 18/36 and 32/36)");
/* a brawl on open ground: pressed against your partner is not "stuck" */
{
  const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D });
  sim.phase = "playing"; sim.time = 900; sim.runMode = "open";
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const spot = W.nearestWalkable(4000, 4000, 600, 30, 0);
  Object.assign(sim.players[0], { name: "I", form: "plubar", level: 30, hp: 9e9, maxHp: 9e9, x: spot.x - 60, y: spot.y, mx: spot.x, my: spot.y, faint: 0, downed: false, hasKeeper: true, kind: "human", keeperHp: 9e9, keeperMaxHp: 9e9, budInvuln: 999, keeperInvuln: 999 });
  sim._keeper = () => ({ invulnerable: true, radius: 10 });
  sim.enemies.length = 0; sim._noSpawn = true;
  const fs = []; for (let i = 0; i < 4; i++) { const e = sim.spawnEnemy(kind, { x: spot.x + 40 * Math.cos(i * 1.6), y: spot.y + 40 * Math.sin(i * 1.6), keepType: true }); e.nemesis = true; e.lv = 30; fs.push(e); }
  sim._nemesisAct = function () { return null; };
  let backed = 0;
  for (let t = 0; t < 30 * 12; t++) { sim.time += 1 / 30; sim._updateEnemies(1 / 30); fs.forEach(e => { if (e.unT > 0) backed++; }); }
  ok(backed === 0, "enemies crowding your partner in a fight never back off as if stuck");
}
console.log(failed ? failed + " FAILED" : "shoreline-test: all passed"); process.exit(failed ? 1 : 0);
