/* node scripts/warend-test.js : the biome war and what it changes (17z33; warend-sim.js). The biome holding
 * the land that decides the war rules, and bends the world (weather odds, night length, its strength in its
 * season); at 70% the biggest biome left makes a Last Stand (beat its Warlord and it caves in, fail and it
 * surges back; the spoils for everyone who fought); and turf decides where a rival player's partner starts
 * over. Uses the real world.js. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
D.sprites = Object.assign(D.sprites || {}, { colors: {}, SCALE: 3, TILE: 48 });
require(path.join(root, "js/world.js"));
const W = D.world, T = 48, span = W.TERR * T, E = D.WAREND;
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const R = 12, disc = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) disc.push([x, y]);
function world(players) {
  W.reset(7); W.setTime(100); if (D.dayClock) D.dayClock.domNight = null;
  const sim = new mission.MissionSim({ seed: 7, hz: 30, data: D }), A = new auth.Authority({ sim, seed: 7 });
  sim.phase = "playing"; sim.time = 300; sim.runMode = "open";
  (players || ["a"]).forEach((id, i) => { A.join({ id, kind: i ? "client" : "host-client", hasKeeper: true, form: "plub", x: 100 * i, y: 0, mx: 100 * i + 20, my: 0, level: 8 }); const p = sim.player(id); p.hatchLeft = 0; p.budInvuln = 1e9; p.keeperInvuln = 1e9; });
  sim._noSpawn = true; sim._spawnsOpen = () => true;
  return { sim, A };
}
/* give `side` this share of the disc (taking cells from whoever) */
function paint(side, share, other) {
  disc.forEach(([x, y], i) => { const want = (i / disc.length) < share ? side : (other || null); if (want && W.cellOwner(x, y) !== want) W.setOwner(x, y, want); });
}
const sides = ["snow", "volcano", "glitch", "swamp"];

/* ---- ruling ---- */
{
  const { sim } = world();
  const evs = []; const em = sim.emit.bind(sim); sim.emit = e => { evs.push(e); em(e); };
  disc.forEach(([x, y], i) => W.setOwner(x, y, i / disc.length < 0.4 ? "snow" : ["volcano", "swamp", "plains", "forest"][i % 4]));
  sim._endT = 0; sim._updateWarEnd(0.1);
  ok(sim.dom && sim.dom.side === "snow" && sim.dom.tier === 1 && evs.some(e => e.type === "war.dom" && e.side === "snow"), "holding 40% of the land (well ahead): Freezeland rules, and everyone is told");
  paint("snow", 0.55, "volcano"); sim._endT = 0; sim._updateWarEnd(0.1);
  ok(sim.dom.tier === 2, "holding over half: it rules outright");
  const b = sim._wxBias();
  ok(b && b.storm > 1, "Freezeland's rule tilts the weather (storms x" + b.storm.toFixed(2) + ")");
  const winterShare = () => { const s = D.dayClock.shapeOf("winter"); return s.share; };
  const base = (D.dayClock.domNight = null, winterShare()); D.dayClock.domNight = mission.MissionSim.domNight(D, sim.dom); const long = winterShare();
  ok(long > base + 0.1, "and winter nights run longer (" + Math.round(base * 100) + "% -> " + Math.round(long * 100) + "% of the day)");
  sim.time = 486 * 3 + 50;   /* winter */
  ok(sim._domStrength("snow") > 1.2 && sim._domStrength("volcano") === 1, "its soldiers fight harder in winter (x" + sim._domStrength("snow").toFixed(2) + ")");
  paint("volcano", 0.6, "snow"); sim._endT = 0; sim._updateWarEnd(0.1);
  ok(sim.dom.side === "volcano", "lose the land and the rule passes on (" + sim.dom.side + ")");
  D.dayClock.domNight = null;
}
/* weather odds really change */
{
  const { sim } = world();
  paint("circuit", 0.6, "plains"); sim._endT = 0; sim._updateWarEnd(0.1);
  ok(typeof sim._wxBias() === "object" && sim._wxBias().storm > 2, "Circuit City ruling outright makes storms " + sim._wxBias().storm.toFixed(1) + "x as likely");
}

/* ---- the Last Stand ---- */
function finaleWorld() {
  const w = world(["a", "b"]);
  const a = w.sim.player("a"), b = w.sim.player("b"); a.side = "snow"; b.side = "volcano";
  paint("snow", 0.75, "volcano"); w.sim._endT = 0; w.sim._updateWarEnd(0.1);
  return w;
}
{
  const { sim } = finaleWorld();
  const evs = []; const em = sim.emit.bind(sim); sim.emit = e => { evs.push(e); em(e); };
  sim._fin = null; sim._finDone = {}; sim._endT = 0; sim._updateWarEnd(0.1);
  const F = sim._fin, boss = F && sim.enemies.find(e => e._id === F.id);
  ok(F && F.leader === "snow" && F.foe === "volcano" && boss && boss.finale && boss.capt === 2, "Freezeland at 75%: Ember Crags makes its Last Stand with a Warlord (" + (boss && boss.type) + ")");
  ok(evs.some(e => e.type === "war.finale" && e.st === "start"), "everyone is told where");
  ok(sim.enemies.filter(e => e.war === "volcano" && e.capt === 1).length >= 1, "its army comes out too, with captains");
  const lordHp = (() => { const l = sim.spawnEnemy(boss.type, { x: 5000, y: 5000, boss: true, keepType: true, quiet: true }); const h = l.maxHp * D.LORD.hpMul; l.dead = true; return h; })();
  ok(boss.maxHp > lordHp * 2.5 && boss.maxHp < lordHp * 4, "the Warlord is a raid boss: about twice a lord, more with two keepers (" + boss.maxHp + " health; a lord ~" + Math.round(lordHp) + ")");
  const a = sim.player("a"), b = sim.player("b"), bitsA = a.bits || 0, bitsB = b.bits || 0, meritA = (a.war && a.war.m) || 0;
  sim._finaleHit(boss, { id: "a" }); b.x = 99999; b.y = 99999;
  boss.hp = 0; boss.dead = true; sim._finaleTick();
  const won = evs.find(e => e.type === "war.finale" && e.st === "won");
  ok(won && a.bits > bitsA && b.bits === bitsB, "beat it: the spoils (" + (won && won.bits) + " Drops) go to everyone who fought it (not the one far away)");
  ok(a.war && a.war.m > meritA, "and the leader's side earns merit");
  ok(sim._warDead.some(d => d.side === "volcano" && d.w >= E.finale.collapse), "Ember Crags caves in round there");
  sim._endT = 0; sim._updateWarEnd(0.1);
  ok(!sim._fin, "once a run for that leader");
}
{
  const { sim } = finaleWorld();
  const evs = []; const em = sim.emit.bind(sim); sim.emit = e => { evs.push(e); em(e); };
  sim._fin = null; sim._finDone = {}; sim._endT = 0; sim._updateWarEnd(0.1);
  const F = sim._fin, b = sim.player("b"), bitsB = b.bits || 0; b.x = F.x; b.y = F.y;
  sim.time = F.until + 1; sim._finaleTick();
  ok(evs.some(e => e.type === "war.finale" && e.st === "lost") && sim._surge && sim._surge.side === "volcano" && sim._domStrength("volcano") > 1.4, "run out of time: Ember Crags held, and surges back (x" + sim._domStrength("volcano").toFixed(1) + ")");
  ok(b.bits > bitsB, "the defenders who held it share the spoils");
}

/* ---- turf decides where rivals start over ---- */
{
  const { sim } = world(["a", "b"]);
  const a = sim.player("a"), b = sim.player("b"); a.side = "snow"; b.side = "volcano";
  disc.forEach(([x, y]) => W.setOwner(x, y, Math.abs(x) <= 2 && Math.abs(y) <= 2 ? "volcano" : (x > 4 ? "snow" : "plains")));
  const h = sim._spawnHome(a);
  const c = W.cellOf(h.x, h.y);
  ok(W.cellOwner(c.cx, c.cy) === "snow" && h.own, "the start is in a rival player's side's land: your partner starts over on your own side's land instead");
  const hb = sim._spawnHome(b);
  ok(hb.x === 0 && hb.y === 0, "the side holding the start still starts there");
  b.side = null; b.free = true;
  ok(sim._spawnHome(a).x === 0, "with no rival player on that side, everyone starts at the start as before");
  a.downed = true; a.downLeft = 1; b.side = "volcano"; b.free = false;
  sim._respawn(a);
  const c2 = W.cellOf(a.x, a.y);
  ok(Math.hypot(a.x - h.x, a.y - h.y) < 700, "and the respawn really puts it there");
}
console.log(failed ? failed + " FAILED" : "warend-test: all passed");
process.exit(failed ? 1 : 0);
