/* node scripts/belly-cap-test.js : how much debris a slime holds, by stage (Dec 5, Isaac: "the small one can only pick
 * up one, and then the bigger it gets, the more pieces it can pick up. But the first stage is the only one that can only
 * pick up one"). */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "up-atlas-index", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "ground-fx"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const G = D.groundFx;
ok(G && G.stageCap, "ground-fx loaded");
const byStage = {}, missing = [];
for (const id in D.SPECIES) { const sp = D.SPECIES[id]; if (sp.hatchTo) continue; const c = G.stageCap(id); if (!c) missing.push(id + ":" + sp.stage); const st = D.moveStageIdx(id); (byStage[st] = byStage[st] || new Set()).add(c); }
ok(!missing.length, "every slime has a stage it holds a number for" + (missing.length ? ": " + missing.slice(0, 6).join(", ") : ""));
ok([...byStage[0]].join() === "1", "the first stage (Seedling) holds one");
const order = [0, 1, 2, 3, 4, 5].map(s => [...(byStage[s] || [0])][0]);
ok(order.every((v, i) => i === 0 || v > order[i - 1]), "every later stage holds more: " + order.join(", "));
/* Dec 5: the size limit */
const F = (form, kind) => G.fits({ cap: G.stageCap(form) }, kind);
ok(F("zimi_tx", "pebble") && !F("zimi_tx", "leaf") && !F("zimi_tx", "twig"), "a Seedling takes small bits, not leaves or sticks");
ok(F("zimin", "leaf") && !F("zimin", "twig"), "a Squire takes leaves, not sticks");
ok(F("zima", "twig") && F("zima", "bone") && F("zimor", "reed"), "a Knight and up takes sticks, bones and reeds");
console.log(failed ? "FAILED " + failed : "ALL OK"); process.exit(failed ? 1 : 0);
