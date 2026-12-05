/* node scripts/soak-test.js : a Clear Slime becomes what it soaks up (Dec 4, Isaac: "kill X amount of slimes of that kind
 * ... it'll give you a chance whether you want to be fire... yes or no... a button like Z, it opens up the ones you can be") */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "dna", "skill-tree", "egg-lines", "branches", "gummy-line", "gold-line", "metal-line", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const C = D.CLEAR; const N = C.soak.need;
function world() {
  const sim = new mission.MissionSim({ seed: 5, hz: auth.TICK_HZ, data: D }); const a = new auth.Authority({ sim: sim, seed: 5 });
  sim.phase = "playing"; sim.time = 60;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const p = sim.players[0];
  Object.assign(p, { form: C.form, level: 3, hp: 50, maxHp: 100, x: 0, y: 0, mx: 0, my: 0, faint: 0, hasKeeper: true, kind: "human", skills: {} });
  return { sim, p, a };
}
/* a wild slime of an element */
function ofEl(el) { return Object.keys(D.ENEMIES).find(k => !D.ENEMIES[k].boss && !D.ENEMIES[k].premium && D.ultElementOf(k) === el); }
function knock(sim, p, type, n) { for (let i = 0; i < n; i++) { const e = sim.spawnEnemy(type, { x: 50, y: 0, keepType: true, quiet: true }); sim._killEnemy(e, { id: p.id }); } const ev = []; while (sim.events.length) ev.push(sim.events.shift()); return ev; }
{ const { sim, p, a } = world(); const fire = ofEl("fire"), water = ofEl("water"), ice = ofEl("ice"), gold = Object.keys(D.ENEMIES).find(k => D.ENEMIES[k].premium === "gold");
  let ev = knock(sim, p, fire, N - 1);
  ok(p.soak && p.soak.fire === N - 1 && !p.elemOffer && ev.some(e => e.type === "elem.soak"), "nine fire slimes: soaking, no offer yet");
  ok(!a.act({ type: "element.pick", id: p.id, el: "fire" }).ok, "it can't take fire before it has soaked up enough");
  ev = knock(sim, p, fire, 1);
  ok(p.elemOffer && p.elemOffer.els.join() === "fire" && ev.some(e => e.type === "elem.offer"), "the tenth: it's offered fire, and only fire");
  ok(a.act({ type: "element.decline", id: p.id }).ok && !p.elemOffer && p.elemCan.indexOf("fire") >= 0 && p.form === C.form, "not now: the offer closes, fire stays earned");
  knock(sim, p, ice, N);
  ok(p.soak.water === N && p.elemOffer && p.elemOffer.els.join() === "fire,water", "ten ice slimes count for water: now fire or water");
  a.act({ type: "element.decline", id: p.id });
  knock(sim, p, gold, N + 2);
  ok(!p.soak.gold, "gold (a paid line) isn't on offer");
  const m = a.act({ type: "element.menu", id: p.id });
  ok(m.ok && p.elemOffer && p.elemOffer.els.join() === "fire,water", "Z: the choice comes back with both");
  const r = a.act({ type: "element.pick", id: p.id, el: "water" });
  ok(r.ok && p.form !== C.form && p.element === "water", "it becomes water (" + p.form + ")"); }
/* the fallback: nobody stays Clear */
{ const { sim, p, a } = world(); knock(sim, p, ofEl("earth"), 4); knock(sim, p, ofEl("wind"), 2);
  p.level = C.soak.fallback; const pr = a.progression || a.prog || a._prog || Object.values(a).find(v => v && typeof v.tickPlaying === "function");
  pr.tickPlaying(p, 0.1);
  ok(p.elemOffer && p.elemOffer.els.indexOf("earth") >= 0 && p.elemOffer.late, "still Clear at level " + C.soak.fallback + ": it's offered what it soaked most of (earth)"); }
/* Night Siege: pick right away, from all of them, no "not now", no soaking (Dec 4) */
{ const { sim, p, a } = world(); sim.runMode = "siege"; p.level = 1;
  const pr = Object.values(a).find(v => v && typeof v.tickPlaying === "function"); pr.tickPlaying(p, 0.1);
  ok(p.elemOffer && p.elemOffer.siege && p.elemOffer.els.length === (C.order || C.elements).length, "Night Siege: every element is offered at the start");
  ok(!a.act({ type: "element.decline", id: p.id }).ok && p.elemOffer, "Night Siege: no 'not now'");
  sim._killEnemy(sim.spawnEnemy("dw_axe", { x: 50, y: 0, keepType: true, quiet: true, dwarf: true }), { id: p.id }); ok(!(p.soak && Object.keys(p.soak).length), "Night Siege: nothing soaks");
  ok(a.act({ type: "element.pick", id: p.id, el: "earth" }).ok && p.element === "earth", "Night Siege: it takes earth at level 1 (" + p.form + ")"); }
console.log(failed ? failed + " FAILED" : "soak-test: all passed"); process.exit(failed ? 1 : 0);
