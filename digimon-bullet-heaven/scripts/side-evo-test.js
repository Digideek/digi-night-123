/* node scripts/side-evo-test.js : 17z33 (Isaac): your side shapes your partner. Among digivolution routes a partner
 * already qualifies for at the same rank, one leading to a Digimon at home in your side's biome wins, once you
 * have WARFRONT.evoMerit war merit for that side. Rarer routes and hidden conditions still come first. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes", "rarity", "evo-stat-gates"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const T = global.EVO_TREE, BI = D.biomes;
/* a form with two routes at the same rank, to Digimon from different biomes */
let pick = null;
for (const from of Object.keys(T.branches)) {
  const L = T.branches[from].filter(b => b.to && T.species[b.to]);
  for (let i = 0; i < L.length && !pick; i++) for (let j = i + 1; j < L.length && !pick; j++)
    if (L[i].priority === L[j].priority && BI.homeOf(L[i].to) !== BI.homeOf(L[j].to)) pick = { from, a: L[i], b: L[j] };
  if (pick) break;
}
ok(!!pick, "a form with two equal routes to different biomes: " + (pick && pick.from + " -> " + pick.a.to + " (" + BI.homeOf(pick.a.to) + ") / " + pick.b.to + " (" + BI.homeOf(pick.b.to) + ")"));
const cm0 = T.conditionsMet; T.conditionsMet = (c) => true;           /* both routes open, for the test */
const sim = new mission.MissionSim({ seed: 3, hz: auth.TICK_HZ, data: D }), A = new auth.Authority({ sim, seed: 3 });
sim.phase = "playing"; sim.localId = "local"; sim.players.length = 0;
sim.players.push({ id: "local", form: pick.from, level: 30, hp: 100, maxHp: 100, x: 0, y: 0, mx: 0, my: 0, hasTamer: true, kind: "host-client" });
const p = sim.players[0], P = A.progression || A.prog || Object.values(A).find(v => v && v._pickEvo);
const st = P._evoStats(p);
const plain = P._pickEvo(p, st);
const other = plain.to === pick.a.to ? pick.b : pick.a, otherSide = BI.homeOf(other.to);
ok(plain && plain.to, "with no side: it goes to " + plain.to + " as always");
p.side = otherSide; p.war = { side: otherSide, m: 10 };
ok(P._pickEvo(p, st).to === plain.to, "on " + otherSide + "'s side but barely fought for it (10 merit): unchanged");
p.war.m = D.WARFRONT.evoMerit;
ok(P._pickEvo(p, st).to === other.to, "with " + D.WARFRONT.evoMerit + " merit for " + otherSide + ": it goes to " + other.to + " (at home in " + otherSide + ") instead");
T.conditionsMet = (c, s) => c !== other.conditions;                   /* the side's route not open: no change */
ok(P._pickEvo(p, st).to === plain.to, "but only if it qualifies for that route anyway");
T.conditionsMet = cm0;
console.log(failed ? `\n${failed} FAILED` : "\nall ok"); process.exit(failed ? 1 : 0);
