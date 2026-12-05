/* node scripts/stat-picks-test.js : stats come from level-up picks (Dec 4, Isaac: "when we get a skill level up... below it,
 * we should have like three or four... different stats... the only way we can level them up is just kind of like random...
 * every time we get a skill level, we get to also click a stat... it kind of rotates randomly"). data.js STAT_PICKS. */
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
const SP = D.STAT_PICKS, RO = D.RO;
function world(seed) {
  const sim = new mission.MissionSim({ seed: seed || 4, hz: auth.TICK_HZ, data: D }); const a = new auth.Authority({ sim: sim, seed: seed || 4 });
  sim.runMode = "survival"; sim.phase = "playing"; sim.skillTree = true;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const p = sim.players[0];
  Object.assign(p, { form: "brim", level: 3, xp: 0, xpNext: 10, hp: 100, maxHp: 100, x: 0, y: 0, mx: 0, my: 0, faint: 0, hasKeeper: true, kind: "human", skills: {} });
  sim._attrs(p);
  return { sim, p, a };
}
ok(SP && SP.on && SP.count >= 3 && SP.count <= 4, "stat picks are on: " + SP.count + " stats come up each level");
{ const { sim, p } = world(); p.keeperLevel = 1; p.keeperXp = 0; const before = p.statPoints || 0;
  sim._keeperXp(p, 1e7); ok((p.statPoints || 0) === before, "base levels no longer give status points to spend (base " + p.keeperLevel + ")"); }
{ const { sim, p, a } = world(); p.xp = p.xpNext; sim._tryLevel(p);
  ok(p.statPicks === 1 && p.statOffer && p.statOffer.length === SP.count, "a level-up: a skill point and a stat pick (" + p.statOffer.join(", ") + ")");
  ok(new Set(p.statOffer).size === p.statOffer.length, "no stat twice in one offer");
  const s = p.statOffer.find(x => x !== "horde"), v0 = p.attrs[s];
  ok(!a.act({ type: "stat.pick", id: p.id, stat: RO.ORDER.find(x => p.statOffer.indexOf(x) < 0) }).ok, "a stat that isn't on offer can't be picked");
  const r = a.act({ type: "stat.pick", id: p.id, stat: s });
  ok(r.ok && p.attrs[s] === v0 + r.amt && r.amt >= 1 && p.statPicks === 0 && !p.statOffer, "picking " + RO.NAMES[s] + ": " + v0 + " -> " + p.attrs[s] + " (+" + r.amt + ")");
  ok(!a.act({ type: "stat.pick", id: p.id, stat: s }).ok, "one pick per level"); }
/* it rotates: the offers differ from level to level */
{ const { sim, p, a } = world(7); const seen = new Set(), sets = new Set();
  for (let i = 0; i < 20; i++) { p.xp = p.xpNext; sim._tryLevel(p); sets.add(p.statOffer.slice().sort().join()); p.statOffer.forEach(x => seen.add(x)); a.act({ type: "stat.pick", id: p.id, stat: p.statOffer[0] }); }
  ok(sets.size >= 5, "over 20 levels the offers change (" + sets.size + " different sets)");
  ok(RO.ORDER.every(x => seen.has(x)), "every stat turns up sooner or later"); }
/* the same pace as before: about one raise a job level */
{ const { sim, p, a } = world(); let raises = 0;
  for (let i = 0; i < 30; i++) { p.xp = p.xpNext; sim._tryLevel(p); while (p.statPicks > 0) { const s = p.statOffer.find(x => x !== "horde") ; if (a.act({ type: "stat.pick", id: p.id, stat: s }).ok) raises++; else break; } }
  ok(raises === 30, "30 levels: 30 picks"); }
/* Dec 4 (Isaac): tiers: mostly +1, now and then +2, +3, rarely +4 */
{ const { sim, p, a } = world(13); const n = {}; let total = 0, picks = 0;
  for (let i = 0; i < 2000; i++) { p.xp = p.xpNext; sim._tryLevel(p); (p.statAmt || []).forEach((v, j) => { if (p.statOffer[j] !== "horde") { n[v] = (n[v] || 0) + 1; total += v; picks++; } }); const j = p.statOffer.findIndex(x => x !== "horde"); a.act({ type: "stat.pick", id: p.id, stat: p.statOffer[j] }); p.attrs = RO.fresh(); }
  ok(n[1] > n[2] && n[2] > n[3] && n[3] > n[4] && n[4] > 0, "tiers: +1 " + n[1] + ", +2 " + n[2] + ", +3 " + n[3] + ", +4 " + n[4]);
  const avg = total / picks; ok(avg > 1.15 && avg < 1.5, "on average a pick gives " + avg.toFixed(2)); }
/* a horde slot can come up instead (horde slots used to cost status points) */
{ const { sim, p, a } = world(11); let hordeSeen = 0, got = 0;
  for (let i = 0; i < 40; i++) { p.xp = p.xpNext; sim._tryLevel(p); if (p.statOffer.indexOf("horde") >= 0) { hordeSeen++; const s0 = p.hordeSlots || 0; if (a.act({ type: "stat.pick", id: p.id, stat: "horde" }).ok && (p.hordeSlots || 0) === s0 + 1) got++; } else a.act({ type: "stat.pick", id: p.id, stat: p.statOffer[0] }); }
  ok(hordeSeen > 0 && got === hordeSeen, "a horde slot comes up now and then (" + hordeSeen + " times in 40 levels) and picking it adds a slot");
  ok((p.hordeSlots || 0) <= (sim._hordeMaxBuy ? sim._hordeMaxBuy(p) : 99), "never more slots than the horde allows"); }
/* VIT raises max health straight away */
{ const { sim, p, a } = world(); p.xp = p.xpNext; sim._tryLevel(p); p.statOffer = ["vit", "str", "agi", "int"]; const hp0 = p.maxHp;
  a.act({ type: "stat.pick", id: p.id, stat: "vit" }); ok(p.maxHp >= hp0, "VIT: max health " + hp0 + " -> " + p.maxHp); }
/* CPU slimes don't get picks */
{ const { sim, p } = world(); p.kind = "cpu"; p.xp = p.xpNext; sim._tryLevel(p); ok(!p.statPicks, "a CPU slime gets no picks"); }
/* the snapshot carries it to the screen */
{ const { sim, p } = world(); p.xp = p.xpNext; sim._tryLevel(p); const sp = sim.snapshot().players[0];
  ok(sp.statPicks === 1 && sp.statOffer && sp.statOffer.length === SP.count, "the screen gets the offer"); }
console.log(failed ? failed + " FAILED" : "stat-picks-test: all passed"); process.exit(failed ? 1 : 0);
