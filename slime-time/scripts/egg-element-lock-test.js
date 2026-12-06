/* node scripts/egg-element-lock-test.js : an element egg keeps to its element (Dec 5, Isaac: "if I choose a water egg, it
 * should be just water, only water. Choose ice, just ice"; he had gone water egg -> a nature slime -> a toxic one).
 * Every element egg, random runs: no morph ever leaves the egg's element, and no split cards. A Clear start still splits. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "up-atlas-index", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const fe = D.fanElementOf;
function make(egg, seed) {
  const sim = new mission.MissionSim({ seed: seed, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim, seed: seed });
  sim.phase = "playing"; sim.time = 60; sim.skillTree = true;
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: egg, x: 0, y: 0, mx: 0, my: 0, hp: 80, maxHp: 80, keeperHp: 50, keeperMaxHp: 50 });
  const p = sim.players.find(q => q.id === "local"); p.hatchLeft = 0;
  A.progression.allowDebugIntents = true;
  const r = A.progression.act({ type: "hatch", id: p.id });
  return { sim, p, r, Pg: A.progression };
}
let rnd = 7; function R() { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; }
const eggs = D.EGGS.filter(e => !e.clear && D.SPECIES[e.egg] && fe(e.hatch) && fe(e.hatch) !== "none");
let onlyWay = {}, crossed = [], runs = 0, morphs = 0, splits = 0;
eggs.forEach((e, ei) => {
  for (let run = 0; run < 12; run++) {
    const o = make(e.egg, 3 + ei * 31 + run), p = o.p, Pg = o.Pg; let el = fe(p.form);
    if (!o.r || o.r.ok === false) continue;
    runs++;
    for (let step = 0; step < 6; step++) {
      p.level = 5 + step * 10 + Math.floor(R() * 8);
      const st = Pg._evoStats(p);
      st.hpRatio = R(); st.careMistakes = Math.floor(R() * 12); st.bossesBeaten = Math.floor(R() * 4); st.faints = Math.floor(R() * 4);
      st.killsAttribute = {}; ["Vaccine", "Data", "Virus", "Free"].forEach(k => st.killsAttribute[k] = Math.floor(R() * 200));
      const pick = Pg._pickEvo(p, st);
      if (D.splitDue && D.splitDue(p)) splits++;
      if (!pick || !pick.to || pick.to === p.form) continue;
      const own = (global.EVO_TREE.branches[p.form] || []).some(b => b.to && D.SPECIES[b.to] && fe(b.to) === el);
      if (fe(pick.to) !== el && !own) { onlyWay[p.form + " -> " + pick.to] = 1; el = fe(pick.to); }   /* no route in its element at all: the only way on */
      else if (fe(pick.to) !== el) crossed.push(e.id + ": " + p.form + " -> " + pick.to + " (" + fe(pick.to) + ")");
      p.form = pick.to; morphs++;
    }
  }
});
ok(runs > 50 && morphs > 100, "ran " + runs + " slimes from " + eggs.length + " element eggs through " + morphs + " morphs");
ok(!crossed.length, "no morph left its egg's element" + (crossed.length ? ": " + crossed.slice(0, 6).join("; ") : ""));
console.log("  (only way on, from a form with no route in its element: " + Object.keys(onlyWay).join(", ") + ")");
ok(splits === 0, "no split cards for an element egg");
/* the water egg, his case */
const w = make("eggform_zimi", 11); w.p.level = 30;
ok(fe(w.p.form) === "water" && !D.splitDue(w.p), "water egg: hatches water, no water/ice cards at level 30");
/* a Clear start still splits */
const c = make("eggform_clear", 12);
const cl = c.Pg;
ok(!cl._eggLocked(c.p), "a Clear start isn't locked");
const pool = D.CLEAR.pool.water[0]; c.p.form = pool.form; c.p.level = 6;
ok(D.splitDue(c.p), "a Clear start that turned water still gets the water/ice cards");
/* after the split it keeps to its new element */
c.p.branchDone = true;
let cr = 0; for (let k = 0; k < 40; k++) { c.p.level = 10 + k; const pk = cl._pickEvo(c.p, cl._evoStats(c.p)); if (pk && pk.to && pk.to !== c.p.form) { if (fe(pk.to) !== fe(c.p.form)) cr++; c.p.form = pk.to; } }
ok(cr === 0, "after the split it morphs within its element");
/* every element egg can grow to an Emperor of its own element (branches.js own routes) */
const short = [];
D.EGGS.filter(e => !e.clear && D.SPECIES[e.hatch]).forEach(e => {
  const el = fe(e.hatch), seen = new Set([e.hatch]), q = [e.hatch]; let top = D.moveStageIdx(e.hatch);
  while (q.length) { const f = q.shift(); (global.EVO_TREE.branches[f] || []).forEach(b => { if (b.to && D.SPECIES[b.to] && fe(b.to) === el && !seen.has(b.to)) { seen.add(b.to); q.push(b.to); top = Math.max(top, D.moveStageIdx(b.to)); } }); }
  if (top < 5) short.push(e.id + " tops out at stage " + top);
});
ok(!short.length, "every element egg can grow to an Emperor of its element" + (short.length ? ": " + short.join("; ") : ""));
ok(!Object.keys(onlyWay).length, "no egg slime ever left its element, not even at a dead end");
/* Dec 5: the twelve new Emperors (branches.js NEW_EMP): each is its King's own-element top, with a sheet */
const fs = require("fs"), IDX = fs.readFileSync(path.join(root, "js/up-atlas-index.js"), "utf8");
const bad = (D.NEW_EMPERORS || []).filter(id => { const sp = D.SPECIES[id], k = sp && sp.newEmperor; return !sp || D.moveStageIdx(id) !== 5 || fe(id) !== fe(k) || !(global.EVO_TREE.branches[k] || []).some(b => b.to === id) || IDX.indexOf('"' + id + '"') < 0 || !fs.existsSync(path.join(root, "assets/sprites/atlases-slimes/" + id + ".png")); });
ok((D.NEW_EMPERORS || []).length === 12 && !bad.length, "12 new Emperors, each its King's own-element top with its sheet" + (bad.length ? ": " + bad.join(", ") : ""));
console.log(failed ? "FAILED " + failed : "ALL OK"); process.exit(failed ? 1 : 0);
