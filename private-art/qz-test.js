/* node scripts/qz-test.js : the hidden final form (Dec 4, Isaac; js/qz-line.js). A Clear Slime that never takes an
 * element turns at level 25 (no time wait) into one of 36 looks at random; never an egg, never wild;
 * learns Meteor Rain, Crystal Gleam and Shard Halo; can reflect elemental special attacks (Luck: chance, Intelligence:
 * how hard). Kept balanced: a little under an average final form. */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..", "slime-time");
global.window = global;
global.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), width: 0, height: 0 }) };
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "gummy-moves", "clear-moves", "gold-moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "day-clock", "seasons", "weather", "biomes", "rarity", "evo-stat-gates", "evo-hardmode", "branches", "metal-line", "gummy-line", "gold-line", "qz-line", "badges"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) { console.log("  (load " + f + ": " + e.message + ")"); } });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const Q = D.QZ, idx = fs.readFileSync(path.join(root, "js/up-atlas-index.js"), "utf8");

ok(Q && Q.ids.length === 36, "36 looks (6 forms x 6 colours)");
ok(Q.ids.every(id => idx.indexOf('"' + id + '":{') >= 0 && fs.existsSync(path.join(root, "assets/sprites/atlases-slimes/" + id + ".png"))), "each has its sheet");
ok(!D.EGGS.some(e => Q.ids.indexOf(e.hatch) >= 0 || /qz/.test(e.egg || "")), "no egg hatches one: it can't be picked");
ok(Q.ids.every(id => D.ENEMIES[id] && D.ENEMIES[id].noWild && D.ENEMIES[id].wildAs), "never wild (and stood in for if ever asked)");
ok(Q.ids.every(id => !Object.keys(global.EVO_TREE.branches).some(f => (global.EVO_TREE.branches[f] || []).some(b => b.to === id))), "no morph route leads to one: only the secret turn does");
ok(Q.ids.every(id => D.ELEMENTS.elementOf(id) === null), "no element");
const seen = {}; let s = 1; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < 3600; i++) seen[Q.pick(rnd)] = (seen[Q.pick(rnd)] || 0) + 1;
ok(Object.keys(seen).length === 36, "every look turns up when it's rolled (" + Object.keys(seen).length + " of 36)");
let n = 0, hp = 0; for (const k in D.SPECIES) { const sp = D.SPECIES[k]; if (sp.stage === "Emperor" && sp.base && !sp.premium && !sp.qz) { n++; hp += sp.base.maxHp; } }
ok(D.SPECIES.qza1.base.maxHp < hp / n, "a little under an average final form (" + D.SPECIES.qza1.base.maxHp + " health vs " + Math.round(hp / n) + ")");
ok(D.BADGES && D.BADGES.BY.facet && D.BADGES.BY.facet.secret, "its badge is secret");

function newRun(level, time) {
  const sim = new mission.MissionSim({ seed: 4, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: 4 });
  sim.phase = "playing"; sim.time = time; sim.skillTree = true; sim.runMode = "survival";
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "clear", x: 0, y: 0, mx: 0, my: 0, hp: 200, maxHp: 200, keeperHp: 50, keeperMaxHp: 50, level: level });
  const p = sim.player("local"); p.hatchLeft = 0;
  const evs = []; const e0 = sim.emit.bind(sim); sim.emit = ev => { evs.push(ev); return e0(ev); };
  for (let i = 0; i < 40; i++) A.step();
  return { sim, A, p, evs };
}
let r = newRun(25, 1801);
ok(Q.is(r.p.form), "a Clear Slime at level 25 turns (" + r.p.form + ")");
ok(D.QZ_MOVES.every(id => r.p.skills[id] >= 1), "and learns Meteor Rain, Crystal Gleam and Shard Halo at once");
ok(r.evs.some(e => e.type === "evolve" && e.to === r.p.form), "it plays as a morph");
ok(Q.is(newRun(25, 60).p.form), "no time wait: it turns even a minute into the run");
ok(!Q.is(newRun(24, 1801).p.form), "not before level 25");
ok(["meteorRain", "crystalGleam", "shardHalo"].every(id => !D.WEAPONS[id].phys && D.WEAPONS[id].type !== "arc"), "its three new moves are special (Intelligence), not physical");

/* reflection */
const p = r.p, sim = r.sim;
const fire = Object.keys(D.WEAPONS).find(id => D.WEAPONS[id].type === "projectile" && D.ELEMENTS.moveElement(id) === "fire");
const foe = sim.spawnEnemy(Object.keys(D.ENEMIES).find(k => !D.ENEMIES[k].boss && !D.ENEMIES[k].noWild), { x: 80, y: 0, keepType: true });
foe.maxHp = foe.hp = 1e9;
function trial(w, n) { let back = 0; for (let i = 0; i < n; i++) { p.hp = p.maxHp; p.budInvuln = 0; p.faint = 0; if (sim._qzReflect(p, 20, { type: "plub", w: w, eid: foe._id })) back++; } return back / n; }
const rate = trial(fire, 4000);
const a = sim._attrsEff(p), want = Math.min(Q.reflect.max, Q.reflect.base + Q.reflect.perLuk * (a.luk || 0));
ok(Math.abs(rate - want) < 0.03, "an elemental shot bounces back about " + Math.round(want * 100) + "% of the time (" + (rate * 100).toFixed(1) + "%)");
ok(trial("moltenCuff", 500) === 0, "a physical hit is never reflected");
ok(Q.reflect.max === 0.25 && Q.reflect.base + Q.reflect.perLuk * 99 <= 0.25 + 1e-9, "Luck raises it, never past 25%");
const foe2 = sim.spawnEnemy(foe.type, { x: 90, y: 10, keepType: true }); foe2.maxHp = foe2.hp = 99999;
const hp0 = foe2.hp; let tries = 0; while (foe2.hp === hp0 && tries++ < 400) { p.budInvuln = 0; sim._qzReflect(p, 20, { type: "plub", w: fire, eid: foe2._id }); }
ok(foe2.hp < hp0, "a reflected shot hurts whoever fired it");
console.log(failed ? "qz-test: " + failed + " failed" : "qz-test: all passed");
process.exit(failed ? 1 : 0);
