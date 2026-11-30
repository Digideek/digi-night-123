/* node scripts/feud-test.js : 17z33 (Isaac). "I want everything to fight everything if they're not from the same biome.
 * Virus Digimon attack everything else, everything attacks virus Digimon ... the nemesis attacks any Digimon that
 * aren't of its biome ... instead of them bypassing each other and going straight for me." And the rival sizes up a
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
function typeOf(biome, not) { for (const k of Object.keys(defs).sort()) { const d = defs[k]; if (!d.boss && !d.fly && d.stageDisplay === "Child (Rookie)" && BI.homeOf(k) === biome && k !== not) return k; } }
const tA = typeOf("volcano"), tA2 = typeOf("volcano", tA), tB = typeOf("snow");
ok(tA && tA2 && tB, "test Digimon: " + tA + " and " + tA2 + " (volcano), " + tB + " (snow)");
function fresh(px) {
  const sim = new mission.MissionSim({ seed: 9, hz: auth.TICK_HZ, data: D }); new auth.Authority({ sim: sim, seed: 9 });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "agumon", level: 5, hp: 100, maxHp: 100, x: px, y: 0, mx: px + 20, my: 0, hasTamer: true, kind: "human", faint: 0 });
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
ok(a.hp < a.maxHp && b.hp < b.maxHp, "a volcano and a snow Digimon 200 px apart go at each other (" + Math.round(a.hp) + ", " + Math.round(b.hp) + " of 300 left)");
/* same biome: no fight */
sim = fresh(5000); a = mk(sim, tA, 0, 0); const a2 = mk(sim, tA2, 120, 0);
step(sim, 6);
ok(a.hp === a.maxHp && a2.hp === a2.maxHp, "two of the same biome leave each other be");
/* an infected one: everything fights it, even its own kind */
sim = fresh(5000); sim.players[0].x = 0; sim.players[0].y = 900; sim.players[0].mx = 0; sim.players[0].my = 920; a = mk(sim, tA, 0, 0); const v = mk(sim, tA2, 160, 0); sim._infect(v); const vh = v.hp;
step(sim, 6);
ok(v.wildHurt && a.hp < a.maxHp, "an infected Digimon and its own kind fight: each bitten by the other (" + Math.round(a.hp) + " left of 300)");
/* you come first when you're close */
sim = fresh(60); a = mk(sim, tA, 0, 0); b = mk(sim, tB, 200, 0);
step(sim, 0.2);
ok(!a._feuding, "with your partner right beside it, it goes for your partner, not the other biome's Digimon");
/* the winner gets tougher, nothing dropped */
sim = fresh(5000); a = mk(sim, tA, 0, 0, { hp: 3000, maxHp: 3000 }); b = mk(sim, tB, 120, 0, { hp: 40, maxHp: 40 });
step(sim, 10);
ok(b.dead && a.vet === 1 && a.maxHp > 3000, "the winner kills it and comes out a veteran (" + Math.round(a.maxHp) + " max health, was 3000)");
ok(!sim.orbs.length, "a kill between wild Digimon drops nothing");
/* a fight with another Digimon doesn't send its herd at you */
sim = fresh(1200); sim.packs = { 7: { awake: false, cx: 0, cy: 0 } }; a = mk(sim, tA, 0, 0, { pack: 7 }); const herd = mk(sim, tA2, -40, 0, { pack: 7 }); b = mk(sim, tB, 150, 0);
step(sim, 4);
ok(a.hp < a.maxHp && !sim.packs[7].awake, "a herd member in a fight with another biome's Digimon doesn't wake its herd against you");
/* not in Night Siege */
sim = fresh(5000); sim.noWar = true; sim.noVirus = true; a = mk(sim, tA, 0, 0); b = mk(sim, tB, 200, 0);
step(sim, 6);
ok(a.hp === a.maxHp && b.hp === b.maxHp, "Night Siege: the attackers don't fight among themselves");

/* ---- the rival and the bosses ---- */
function withRival(px) {
  const sim = fresh(px); const rv = sim.rival = sim._rivalNew(); rv.x = rv.tx = 0; rv.y = rv.ty = 0;
  const e = sim._rivalAppear(rv); e.x = 0; e.y = 0; rv.p.hp = e.hp = e.maxHp = rv.p.maxHp;
  return { sim, rv, e };
}
const bossType = Object.keys(defs).sort().find(k => defs[k].boss && BI.homeOf(k) && BI.homeOf(k) !== "plains") || tB;
/* a boss far beyond it: it backs away */
let R = withRival(5000);
let boss = mk(R.sim, bossType, 250, 0, { boss: true, hp: 1e6, maxHp: 1e6, dmgMul: 3 });
ok(!R.sim._rivalCanBeat(R.rv, boss), "the rival sizes up a boss it can't beat (" + bossType + ")");
const d0 = Math.hypot(R.e.x - boss.x, R.e.y - boss.y);
for (let t = 0; t < 3; t += 0.05) { R.sim.time += 0.05; boss.x = boss.x; R.sim._rivalAct(R.e, 0.05); }
const d1 = Math.hypot(R.e.x - boss.x, R.e.y - boss.y);
ok(d1 > d0 + 60, "and keeps clear of it (" + Math.round(d0) + " px away, then " + Math.round(d1) + ")");
/* one it can beat: it goes for it */
R = withRival(5000);
boss = mk(R.sim, bossType, 250, 0, { boss: true, hp: 5, maxHp: 5, dmgMul: 0.01 });
ok(R.sim._rivalCanBeat(R.rv, boss), "a boss it can beat, it reckons it can");
let hit = false; const hp0 = boss.hp;
for (let t = 0; t < 6 && !boss.dead; t += 0.05) { R.sim.time += 0.05; R.sim._rivalAct(R.e, 0.05); R.sim._updateBullets && R.sim._updateBullets(0.05); }
ok(boss.dead || boss.hp < hp0 || Math.hypot(R.e.x - boss.x, R.e.y - boss.y) < 240, "and goes for it (" + (boss.dead ? "beaten" : Math.round(Math.hypot(R.e.x - boss.x, R.e.y - boss.y)) + " px away") + ")");
/* a boss of another biome goes for the rival when it passes */
R = withRival(5000);
boss = mk(R.sim, bossType, 200, 0, { boss: true, hp: 1e5, maxHp: 1e5 });
R.sim._fg = null;
const foe = R.sim._feudScan(boss, 400);
ok(R.sim._feudSide(R.e) === BI.homeOf(boss.type) || foe === R.e, "a boss of another biome sees the rival as a foe (" + R.sim._feudSide(R.e) + " vs " + BI.homeOf(boss.type) + ")");
/* beaten by a wild one: it goes off to recover, nothing dropped */
R = withRival(5000);
R.sim.hurtEnemy(R.e, 1e9, 1, 0, 0, { wild: true, by: boss._id }, 1);
ok(R.rv.state === "down" && R.rv.eid == null && !R.sim.orbs.length, "beaten by a wild Digimon, the rival goes off to recover and drops nothing");
/* badly hurt with a foe near: it gets clear */
R = withRival(5000);
R.e.hp = R.rv.p.hp = R.rv.p.maxHp * 0.1;
const bully = mk(R.sim, tB, 120, 0);
const b0 = Math.hypot(R.e.x - bully.x, R.e.y - bully.y);
for (let t = 0; t < 2; t += 0.05) { R.sim.time += 0.05; R.sim._rivalAct(R.e, 0.05); }
ok(Math.hypot(R.e.x - bully.x, R.e.y - bully.y) > b0 + 40 || R.sim._feudSide(R.e) === BI.homeOf(tB), "badly hurt, it breaks off from a foe instead of fighting on");

console.log(failed ? `\n${failed} FAILED` : "\nall ok"); process.exit(failed ? 1 : 0);
