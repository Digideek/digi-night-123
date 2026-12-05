/* b173: Volmar, Flumum, Zumbor and Marbor lost their only way in with the miserable-slime routes (b170).
 * Each now has a plague-scarred route from its own line's Knight: 12 Plague knockouts, knocked out twice,
 * 8 s fighting on at low health. Checked through the whole morph stack the game uses. */
const path = require("path");
const root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["species-catalog", "rarity", "evo-stat-gates", "evo-hardmode"].forEach(function (f) { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
let failed = 0;
function check(name, fn) { try { fn(); console.log("  ok " + name); } catch (e) { failed++; console.log("  FAIL " + name + ": " + e.message); } }
function assert(c, m) { if (!c) throw new Error(m); }
const ROUTES = { volm: "volmar", fluma: "flumum", zumb: "zumbor", marb: "marbor" };
const scarred = { level: 20, hpRatio: 0.9, faints: 2, careMistakes: 2, desperationTime: 10, killsAttribute: { Plague: 12 }, formTime: 9999 };
function to(from, extra) { const p = D.pickEvolution(from, Object.assign({}, scarred, extra || {})); return p && p.to; }

check("each of the four can be reached again", function () {
  Object.keys(ROUTES).forEach(function (k) { assert(to(k) === ROUTES[k], k + " -> " + to(k)); });
});
check("not without the Plague knockouts", function () {
  Object.keys(ROUTES).forEach(function (k) { assert(to(k, { killsAttribute: { Plague: 11 } }) !== ROUTES[k], k + " opened with 11"); });
});
check("not without being knocked out twice", function () {
  Object.keys(ROUTES).forEach(function (k) { assert(to(k, { faints: 1, careMistakes: 1 }) !== ROUTES[k], k + " opened with 1 faint"); });
});
check("not without fighting on at low health", function () {
  Object.keys(ROUTES).forEach(function (k) { assert(to(k, { desperationTime: 0 }) !== ROUTES[k], k + " opened with no low-health time"); });
});
check("a clean run still takes the usual route", function () {
  Object.keys(ROUTES).forEach(function (k) { assert(to(k, { faints: 0, careMistakes: 0, desperationTime: 0, killsAttribute: {} }) !== ROUTES[k], k); });
});
check("nothing else routes into them", function () {
  const B = global.EVO_TREE.branches, into = {};
  Object.keys(B).forEach(function (f) { B[f].forEach(function (b) { if (Object.values(ROUTES).indexOf(b.to) >= 0) (into[b.to] = into[b.to] || []).push(f); }); });
  Object.keys(ROUTES).forEach(function (k) { assert((into[ROUTES[k]] || []).join() === k, ROUTES[k] + " from " + into[ROUTES[k]]); });
});
console.log(failed ? "plague-route-test: " + failed + " failed" : "plague-route-test: all passed");
process.exit(failed ? 1 : 0);
