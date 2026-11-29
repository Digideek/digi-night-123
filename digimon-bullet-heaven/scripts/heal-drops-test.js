/* node scripts/heal-drops-test.js : 17z33 (Isaac). Left AFK for five minutes, he came back to about 30 heals round
 * him: the world dropped one every 9 s, 2-5 tiles away, and they never went. Now it's one every 30 s, 7-15 tiles
 * away, none while 2 are already lying near you, and a heal nobody takes fades after a minute. Kills drop one
 * less often (15%, elites 40%, bosses always). */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }); new auth.Authority({ sim: sim, seed: 3 });
sim.phase = "playing"; sim.time = 100;
if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
const p = sim.players[0];
Object.assign(p, { form: "agumon", level: 5, hp: 100, maxHp: 100, x: 0, y: 0, mx: 20, my: 0, hasTamer: true, kind: "human" });
sim._spawnsOpen = () => false;                        /* no wild Digimon: just the world's own heals */
const H = sim._heal();
/* five minutes standing still, nobody picking anything up */
p.away = true;
let most = 0, closest = 1e9, made = 0; const seen = new Set();
for (let t = 0; t < 300; t += 0.25) {
  sim.time += 0.25; sim._updateSpawns(0.25); sim._updateOrbs(0.25);
  const hs = sim.orbs.filter(o => o.kind === "heal");
  hs.forEach(o => { if (!seen.has(o.id)) { seen.add(o.id); made++; closest = Math.min(closest, Math.hypot(o.x - p.x, o.y - p.y)); } });
  most = Math.max(most, hs.length);
}
const left = sim.orbs.filter(o => o.kind === "heal").length;
console.log(`  5 minutes AFK: ${made} heals appeared (was about 33), at most ${most} at once, ${left} there at the end, the nearest ${Math.round(closest)} px away`);
ok(made <= 10 && most <= 2, "standing still for five minutes, the world drops a handful of heals, never more than 2 lying round at once");
ok(closest >= 300, "and never at your feet (7 tiles or more away)");
/* fade after a minute */
sim.orbs = []; sim._spawnOrb("heal", 500, 0, 1); sim.time += H.life - 1; sim._updateOrbs(0.1); const still = sim.orbs.length;
sim.time += 2; sim._updateOrbs(0.1);
ok(still === 1 && sim.orbs.length === 0, "a heal nobody takes fades after " + H.life + " s");
sim.orbs = []; sim._spawnOrb("bits", 500, 0, 3); sim.time += 500; sim._updateOrbs(0.1);
ok(sim.orbs.some(o => o.kind === "bits"), "Bits and other drops don't fade");
/* kill drops */
const T = Object.keys(sim._enemies()).find(k => { const d = sim._enemies()[k]; return !d.boss && !d.elite; });
let n = 0, N = 4000; for (let i = 0; i < N; i++) { sim.orbs = []; sim._dropLoot({ type: T, x: 3000, y: 0 }); if (sim.orbs.some(o => o.kind === "heal")) n++; }
ok(Math.abs(n / N - 0.15) < 0.03, "an ordinary kill drops a heal " + Math.round(n / N * 100) + "% of the time (was 30%)");
console.log(failed ? `\n${failed} FAILED` : "\nall ok"); process.exit(failed ? 1 : 0);
