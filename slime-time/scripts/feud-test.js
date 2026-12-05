/* node scripts/feud-test.js : 17z33 (Isaac). "I want everything to fight everything if they're not from the same biome.
 * Blight slimes attack everything else, everything attacks blight slime ... the nemesis attacks any slimes that
 * aren't of its biome ... instead of them bypassing each other and going straight for me." (The rival's part went with the rival, Dec 4.) It sized up a
 * boss: takes it on if it can win, keeps clear if it can't; bosses go for it like for anything else. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const BI = D.biomes, defs = D.ENEMIES || {};
function typeOf(biome, not) { for (const k of Object.keys(defs).sort()) { const d = defs[k]; if (!d.boss && !d.fly && d.stageDisplay === "Young (Knight)" && BI.homeOf(k) === biome && k !== not) return k; } }
const tA = typeOf("volcano"), tA2 = typeOf("volcano", tA), tB = typeOf("snow");
ok(tA && tA2 && tB, "test slime: " + tA + " and " + tA2 + " (volcano), " + tB + " (snow)");
function fresh(px) {
  const sim = new mission.MissionSim({ seed: 9, hz: auth.TICK_HZ, data: D }); new auth.Authority({ sim: sim, seed: 9 });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "plub", level: 5, hp: 100, maxHp: 100, x: px, y: 0, mx: px + 20, my: 0, hasKeeper: true, kind: "human", faint: 0 });
  sim.cpus = []; sim.enemies = []; sim.bullets = []; sim.arcs = []; sim.packs = {};
  sim._spawnsOpen = () => false; sim._startZone = () => 3;
  return sim;
}
let nid = 1000;
function mk(sim, type, x, y, extra) { const e = Object.assign({ _id: nid++, type, x, y, hp: 300, maxHp: 300, radius: 12, flash: 0, hitCd: 0, hitCdM: 0, homeX: x, homeY: y, z0: 3 }, extra || {}); sim.enemies.push(e); return e; }
function step(sim, secs) { for (let t = 0; t < secs; t += 0.05) { sim.time += 0.05; sim._updateEnemies(0.05); } }

/* two biomes meet, far from you */
let sim = fresh(5000), a = mk(sim, tA, 0, 0), b = mk(sim, tB, 200, 0);
step(sim, 8);
ok(a.hp < a.maxHp && b.hp < b.maxHp, "a volcano and a snow slime 200 px apart go at each other (" + Math.round(a.hp) + ", " + Math.round(b.hp) + " of 300 left)");
/* same biome: no fight */
sim = fresh(5000); a = mk(sim, tA, 0, 0); const a2 = mk(sim, tA2, 120, 0);
step(sim, 6);
ok(a.hp === a.maxHp && a2.hp === a2.maxHp, "two of the same biome leave each other be");
/* an infected one: everything fights it, even its own kind */
sim = fresh(5000); sim.players[0].x = 0; sim.players[0].y = 900; sim.players[0].mx = 0; sim.players[0].my = 920; a = mk(sim, tA, 0, 0); const v = mk(sim, tA2, 160, 0); sim._infect(v); const vh = v.hp;
step(sim, 6);
ok(v.wildHurt && a.hp < a.maxHp, "an infected slime and its own kind fight: each bitten by the other (" + Math.round(a.hp) + " left of 300)");
/* you come first when you're close */
sim = fresh(60); a = mk(sim, tA, 0, 0); b = mk(sim, tB, 200, 0);
step(sim, 0.2);
ok(!a._feuding, "with your partner right beside it, it goes for your partner, not the other biome's slime");
/* the winner gets tougher, nothing dropped */
sim = fresh(5000); a = mk(sim, tA, 0, 0, { hp: 3000, maxHp: 3000 }); b = mk(sim, tB, 120, 0, { hp: 40, maxHp: 40 });
step(sim, 10);
ok(b.dead && a.vet === 1 && a.maxHp > 3000, "the winner kills it and comes out a veteran (" + Math.round(a.maxHp) + " max health, was 3000)");
ok(!sim.orbs.length, "a kill between wild slimes drops nothing");
/* a fight with another slime doesn't send its herd at you */
sim = fresh(1200); sim.packs = { 7: { awake: false, cx: 0, cy: 0 } }; a = mk(sim, tA, 0, 0, { pack: 7 }); const herd = mk(sim, tA2, -40, 0, { pack: 7 }); b = mk(sim, tB, 150, 0);
step(sim, 4);
ok(a.hp < a.maxHp && !sim.packs[7].awake, "a herd member in a fight with another biome's slime doesn't wake its herd against you");
/* not in Night Siege */
sim = fresh(5000); sim.noWar = true; sim.noPlague = true; a = mk(sim, tA, 0, 0); b = mk(sim, tB, 200, 0);
step(sim, 6);
ok(a.hp === a.maxHp && b.hp === b.maxHp, "Night Siege: the attackers don't fight among themselves");

/* Dec 4: the rival is gone (Isaac), and its tests with it */

console.log(failed ? `\n${failed} FAILED` : "\nall ok"); process.exit(failed ? 1 : 0);
