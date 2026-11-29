/* node scripts/warplay-test.js : the biome war, played (17z33; warplay-sim.js). War merit and ranks with their
 * perks, captains leading border battles, orders from your side (break a front, hold the line, a captain,
 * a lord), your land paying extra, the War Standard. Uses the real world.js. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes", "shop"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world, T = 48, span = W.TERR * T, WP = D.WARPLAY;
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
W.reset(7); W.setTime(100);

/* a border near the start: side A holds (cx, cy), side B holds (cx+1, cy) */
function findBorder() {
  for (let r = 5; r < 60; r++) for (let cy = -r; cy <= r; cy++) for (let cx = -r; cx <= r; cx++) {
    if (Math.max(Math.abs(cx), Math.abs(cy)) !== r) continue;
    const a = W.cellOwner(cx, cy), b = W.cellOwner(cx + 1, cy);
    if (a !== b && W.cellOwner(cx - 1, cy) === a && W.cellOwner(cx, cy - 1) === a && W.cellOwner(cx, cy + 1) === a) return { cx, cy, a, b };
  }
  return null;
}
const f = findBorder();
ok(!!f, "found a border (" + f.a + " | " + f.b + ")");
function world() {
  W.reset(7); W.setTime(100);
  const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D }), A = new auth.Authority({ sim, seed: 7 });
  sim.phase = "playing"; sim.time = 300; sim.runMode = "open";
  A.join({ id: "a", kind: "host-client", hasTamer: true, form: "agumon", x: (f.cx + 0.5) * span, y: (f.cy + 0.5) * span, mx: (f.cx + 0.5) * span + 20, my: (f.cy + 0.5) * span, level: 8 });
  const p = sim.player("a"); p.hatchLeft = 0; p.form = "agumon"; p.level = 8; p.side = f.a; p.free = false; p.monInvuln = 1e9; p.tamerInvuln = 1e9;
  sim._noSpawn = true; sim._spawnsOpen = () => true;
  return { sim, A, p };
}
const rookieOf = side => Object.keys(D.ENEMIES).find(k => !D.ENEMIES[k].boss && D.ENEMIES[k].stageDisplay === "Child (Rookie)" && D.biomes.homeOf(k) === side);
const foeType = rookieOf(f.b), ownType = rookieOf(f.a);
ok(!!foeType && !!ownType, "natives of each side: " + ownType + " (" + f.a + "), " + foeType + " (" + f.b + ")");

/* ---- merit and ranks ---- */
{
  const { sim, p } = world();
  const kill = (type, x, y, extra) => { const e = sim.spawnEnemy(type, Object.assign({ x, y, keepType: true, quiet: true }, extra || {})); Object.assign(e, extra || {}); sim._killEnemy(e, { id: "a" }); return e; };
  kill(foeType, p.x + span, p.y);
  ok(p.war && p.war.m > 0 && p.war.side === f.a, "beating " + f.b + "'s Digimon next to your side's land earns war merit (" + p.war.m + ")");
  const m0 = p.war.m; kill(ownType, p.x, p.y);
  ok(p.war.m === m0, "beating your own side's Digimon earns none");
  const ranks = [];
  sim.emit = (ev) => { if (ev.type === "war.rank") ranks.push(ev.name); };
  for (let i = 0; i < 400 && p.war.r < 2; i++) kill(foeType, p.x + span * 0.6, p.y + (i % 5) * 20);
  ok(p.war.r >= 2 && ranks.indexOf("Soldier") >= 0 && ranks.indexOf("Sergeant") >= 0, "merit raises your rank: " + ranks.join(" -> ") + " (" + p.war.m + " merit)");
  ok(sim._warRally(p) === 1, "a Sergeant rallies one more ally");
  p.war.m = WP.ranks[3].at; p.war.r = 3;
  const e1 = sim.spawnEnemy(foeType, { x: p.x + 300, y: p.y, keepType: true, quiet: true }), e2 = sim.spawnEnemy(ownType, { x: p.x + 300, y: p.y, keepType: true, quiet: true });
  ok(Math.abs(sim._warDmgMul({ id: "a" }, e1) - 1.1) < 1e-9 && sim._warDmgMul({ id: "a" }, e2) === 1, "a Captain hits its side's enemies 10% harder (and its own side no harder)");
  p.war.r = 4;
  ok(sim._warWeight({ id: "a" }, e1) === WP.generalWar, "a General's kills count double at the front");
  /* changing sides starts the merit over */
  p.side = f.b; sim._warRec(p);
  ok(p.war.m === 0 && p.war.r === 0 && p.war.side === f.b, "switching sides: back to Recruit");
}

/* ---- your side is at peace with you the moment you pick it (17z33, Isaac) ---- */
{
  const { sim, A, p } = world();
  p.side = null; p.trust = {}; A.act({ type: "side.pick", id: "a", side: f.a });
  const own = sim.spawnEnemy(ownType, { x: p.x + 60, y: p.y, keepType: true, quiet: true }), hp0 = own.hp;
  ok(p.side === f.a && sim._trustOf(p, f.a) === 0 && sim._trusts(p, f.a), "picked " + f.a + " with no trust yet: its Digimon are already passive to you");
  ok(sim.hurtEnemy(own, 50, 1, 0, 0, { id: "a" }, 1) === false && own.hp === hp0, "your attacks pass through them");
  p.focusId = own._id;
  ok(sim.hurtEnemy(own, 50, 1, 0, 0, { id: "a" }, 1) === false && own.hp === hp0, "even if you click one");
  p.focusId = null;
  sim._actor = p; ok(sim._nearestEnemy(p.mx, p.my) !== own, "your partner doesn't go for them"); sim._actor = null;
}

/* ---- your land pays ---- */
{
  const { sim, p } = world();
  const bitsOn = (x, y) => { const n0 = sim.orbs.filter(o => o.kind === "bits").length; const e = sim.spawnEnemy(foeType, { x, y, keepType: true, quiet: true }); sim._killEnemy(e, { id: "a" }); return sim.orbs.filter(o => o.kind === "bits").reduce((s, o) => s + (o.value || o.v || o.amount || 0), 0); };
  sim.orbs.length = 0; let own = 0, other = 0;
  for (let i = 0; i < 20; i++) { sim.orbs.length = 0; own += bitsOn((f.cx + 0.5) * span - 30, (f.cy + 0.5) * span + i); }
  for (let i = 0; i < 20; i++) { sim.orbs.length = 0; other += bitsOn((f.cx + 1.5) * span + 30, (f.cy + 0.5) * span + i); }
  ok(own > other, "kills on your side's land drop more Bits (" + own + " vs " + other + " on the enemy's)");
}

/* ---- captains ---- */
{
  const { sim, p } = world();
  sim._warWave = null;
  const b = sim._warBattle({ cx: f.cx, cy: f.cy, a: f.a, b: f.b, dx: 1, dy: 0 }, null, false);
  const caps = sim.enemies.filter(e => e.capt);
  ok(b && caps.length === 2 && caps.every(c => c.war), "a border battle: each side's squad is led by a captain (" + caps.map(c => c.type + "/" + c.war).join(", ") + ")");
  const plain = sim.enemies.find(e => e.war && !e.capt && e.war === caps[0].war);
  ok(caps[0].maxHp > plain.maxHp * 2 && caps[0].radius > plain.radius, "captains are tougher and bigger than their soldiers");
  sim._warDead = [];
  sim._killEnemy(caps.find(c => c.war === f.b), { id: "a" });
  ok(sim._warDead.length && sim._warDead[sim._warDead.length - 1].w >= WP.captain.warWeight, "a fallen captain is a heavy loss for its side at that front");
  const snap = sim.snapshot();
  ok(snap.enemies.some(e => e.capt), "captains go out in the snapshot (so screens can draw their standard)");
}

/* ---- orders ---- */
{
  const { sim, p } = world();
  const evs = []; const emit0 = sim.emit.bind(sim); sim.emit = (ev) => { evs.push(ev); emit0(ev); };
  /* a live front between the two sides, next to the player */
  sim._front = {}; sim._front[f.cx + "," + f.cy] = { att: f.b, p: 0.5 };
  sim._warRec(p); p.war.next = 0; sim._wpT = 0;
  sim.rng = (() => { let s = 3; return () => { s = (s * 16807) % 2147483647; return (s % 1000) / 1000; }; })();
  let kinds = {};
  for (let k = 0; k < 40; k++) { p.war.q = null; p.war.next = 0; sim._wpT = 0; sim._updateWarplay(0.6); if (p.war.q) kinds[p.war.q.k] = (kinds[p.war.q.k] || 0) + 1; sim.enemies.length = 0; }
  ok(kinds.breakFront && kinds.hold && kinds.captain, "your side gives orders of different kinds (" + Object.keys(kinds).map(k => k + " " + kinds[k]).join(", ") + ")");
  /* break the front */
  p.war.q = null; p.war.next = 0; let tries = 0;
  while ((!p.war.q || p.war.q.k !== "breakFront") && tries++ < 60) { p.war.q = null; p.war.next = 0; sim._wpT = 0; sim._updateWarplay(0.6); sim.enemies.length = 0; }
  const q = p.war.q, bits0 = p.bits || 0;
  for (let i = 0; i < q.need; i++) { const e = sim.spawnEnemy(foeType, { x: q.x + 40, y: q.y + i * 8, keepType: true, quiet: true }); sim._killEnemy(e, { id: "a" }); }
  const done = evs.filter(e => e.type === "war.quest" && e.st === "done").pop();
  ok(!p.war.q && done && p.bits >= bits0 + done.bits && done.bits > 0, "break the front: beat " + q.need + " of " + f.b + " there and it pays " + (done && done.bits) + " Bits and " + (done && done.merit) + " merit");
  /* hold the line: standing there slows the push, a squad comes for you, and it completes */
  tries = 0; p.war.next = 0;
  while ((!p.war.q || p.war.q.k !== "hold") && tries++ < 80) { p.war.q = null; p.war.next = 0; sim._wpT = 0; sim._updateWarplay(0.6); sim.enemies.length = 0; }
  const h = p.war.q;
  ok(h && h.k === "hold", "hold the line was offered");
  p.x = h.x; p.y = h.y;
  sim._wpT = 0; sim._updateWarplay(0.6);
  ok(h.here && sim._warHeld(h.cx, h.cy, f.a), "standing on the border: the line is held");
  ok(sim.enemies.some(e => e.war === f.b && e.warAngry && e.capt), f.b + " sends a squad (with a captain) straight at you");
  for (let i = 0; i < 120 && p.war.q; i++) { sim._wpT = 0; sim._updateWarplay(0.5); }
  ok(!p.war.q && evs.some(e => e.type === "war.quest" && e.st === "done" && e.k === "hold"), "held for " + h.need + " s: done");
  /* run out of time */
  tries = 0; p.war.next = 0;
  while (!p.war.q && tries++ < 20) { sim._wpT = 0; sim._updateWarplay(0.6); }
  sim.time = p.war.q.until + 1; sim._wpT = 0; sim._updateWarplay(0.6);
  ok(!p.war.q && evs.some(e => e.type === "war.quest" && e.st === "fail" && e.why === "time"), "orders that run out of time just lapse");
  /* a lord */
  const lair = W.lairsNear(p.x, p.y, WP.quests.kinds.lord.reach).find(l => l.biome !== p.side);
  if (lair) {
    p.war.q = { k: "lord", foe: lair.biome, x: lair.x, y: lair.y, lair: lair.key, until: sim.time + 100 };
    const lord = sim.spawnEnemy(rookieOf(lair.biome) || foeType, { x: lair.x, y: lair.y, keepType: true, quiet: true, boss: true }); lord.lord = true; lord.lairKey = lair.key; lord.lairBiome = lair.biome;
    sim._killEnemy(lord, { id: "a" });
    ok(!p.war.q && evs.some(e => e.type === "war.quest" && e.st === "done" && e.k === "lord"), "topple the lord: done when its lord falls");
  }
  const snap = sim.snapshot();
  ok(snap.players[0].war && snap.players[0].war.r >= 0, "your rank and orders go out in the snapshot");
}

/* ---- the War Standard ---- */
{
  const { sim, A, p } = world();
  p.bits = 500; sim.merchant = { open: true, visit: 1 };
  let r = A.act({ type: "shop.buy", id: "a", item: "warStandard" });
  ok(r && !r.ok, "a Recruit can't buy the War Standard (" + (r && r.reason) + ")");
  sim._warMerit(p, WP.ranks[1].at, "test");
  r = A.act({ type: "shop.buy", id: "a", item: "warStandard" });
  ok(r && r.ok && p.bag.warStandard === 1, "a Soldier can, whatever else is in stock");
  r = A.act({ type: "bag.use", id: "a", item: "warStandard" });
  const helpers = sim.enemies.filter(e => e.rally === "a" && e.stdUntil);
  ok(r && r.ok && helpers.length === WP.standard.allies && helpers.every(e => sim._factionOf(e) === f.a), "raising it brings " + helpers.length + " of " + f.a + "'s Digimon to your side");
  ok(helpers.every(e => sim._spares("a", e)), "your attacks pass over them");
  sim.time += WP.standard.sec + 2; sim._facT = 0; sim._updateFactions(1);
  ok(helpers.every(e => e.dead), "they go home when the standard's time is up");
}
console.log(failed ? failed + " FAILED" : "warplay-test: all passed");
process.exit(failed ? 1 : 0);
