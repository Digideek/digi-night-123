/* node scripts/foe-grow-test.js : enemies grow from their kills (Dec 4, Isaac: "I want them to level up as they kill
 * things, and I want them to also increase stats... some of them might... be stronger than you"). foe-grow-sim.js */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "weather", "seasons", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const G = D.FOE_GROW;
function world(mode) {
  const sim = new mission.MissionSim({ seed: 21, hz: auth.TICK_HZ, data: D }); new auth.Authority({ sim: sim, seed: 21 });
  sim.runMode = mode || "survival"; sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const p = sim.players[0];
  Object.assign(p, { form: "brim", level: 5, hp: 50, maxHp: 50, x: 0, y: 0, mx: 0, my: 0, faint: 0, hasKeeper: true, kind: "human", skills: {} });
  return { sim, p };
}
function anyType(sim) { return Object.keys(sim._enemies()).find(k => { const d = sim._enemies()[k]; return d && !d.boss && !d.dwarf && !d.premium && !d.noWild; }); }
ok(G && G.on, "enemies grow from their kills");
/* it knocks your slime out */
{ const { sim, p } = world(); const e = sim.spawnEnemy(anyType(sim), { keepType: true, quiet: true, x: 30, y: 0 }); const lv0 = e.lv, hp0 = e.maxHp, d0 = e.dmgMul || 1;
  p.hp = 1; sim.hurtBud(p, 999, e);
  ok(e.grew >= 1 && e.lv > lv0, "it knocked your slime out: level " + lv0 + " -> " + e.lv + " (" + JSON.stringify(e.fs) + ")");
  ok(e.maxHp > hp0 || (e.dmgMul || 1) > d0 || e.flee || e.hit || e.crit, "and a stat went up"); }
/* wild against wild */
{ const { sim } = world(); const t0 = anyType(sim); const k = sim.spawnEnemy(t0, { keepType: true, quiet: true, x: 300, y: 0 }); let kills = 0;
  for (let i = 0; i < 12; i++) { const v = sim.spawnEnemy(t0, { keepType: true, quiet: true, x: 320, y: 0 }); sim._killEnemy(v, { wild: true, by: k._id }); kills++; }
  ok(k.grew >= 3, "twelve wild kills: it grew " + k.grew + " levels (" + JSON.stringify(k.fs) + ")"); }
/* it levels slower and slower, and stops at the cap */
{ const { sim, p } = world(); const e = sim.spawnEnemy(anyType(sim), { keepType: true, quiet: true, x: 30, y: 0 });
  const at = []; for (let i = 0; i < 400; i++) { sim._foeGrow(e, "wild", null); if (i === 9 || i === 49) at.push(e.grew); }
  ok(at[0] < 10 && at[1] < 50, "slower as it grows (" + at.join(" levels, then ") + ")");
  ok(!G.max && e.grew > 15, "no cap: 400 kills and it has grown " + e.grew + " levels");
  ok((e.mvCdMul || 1) >= G.moveCdMin, "its moves come round faster, but not without limit (x" + e.mvCdMul.toFixed(2) + ")"); }
/* it leans to what suits it */
{ const { sim } = world("siege"); const e = sim.spawnEnemy("dw_xbow", { keepType: true, quiet: true, x: 30, y: 0, dwarf: true }); e.siege = 1; sim._dwarfStats(e, 1);
  for (let i = 0; i < 60; i++) sim._foeGrow(e, "wild", null);
  const best = Object.keys(e.fs).sort((a, b) => e.fs[b] - e.fs[a])[0];
  ok(best === "dex", "a Bolter grows its aim most (" + JSON.stringify(e.fs) + ")"); }
/* luck: a critical hit on you */
{ const { sim, p } = world(); const e = sim.spawnEnemy(anyType(sim), { keepType: true, quiet: true, x: 30, y: 0 }); e.crit = 100; p.hp = p.maxHp = 1000; p.budInvuln = 0;
  const before = p.hp; sim.hurtBud(p, 10, e); const crit = sim.events.some(ev => ev.k === "foecrit");
  ok(crit, "a lucky one lands critical hits on you (" + Math.round(before - p.hp) + " from a 10 hit)"); }
/* your own horde doesn't use this */
{ const { sim } = world(); const e = sim.spawnEnemy(anyType(sim), { keepType: true, quiet: true, x: 30, y: 0 }); e.horde = 1; sim._foeGrow(e, "player", null); ok(!e.grew, "your horde's slimes don't grow this way"); }
/* the screen gets it */
{ const { sim, p } = world(); const e = sim.spawnEnemy(anyType(sim), { keepType: true, quiet: true, x: 30, y: 0 }); p.hp = 1; sim.hurtBud(p, 999, e);
  const s = sim.snapshot().enemies.find(x => x._id === e._id); ok(s && s.grew >= 1, "its growth reaches the screen"); }
console.log(failed ? failed + " FAILED" : "foe-grow-test: all passed"); process.exit(failed ? 1 : 0);
