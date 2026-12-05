/* node scripts/lords-test.js : the biome lords (Dec 4, Isaac; js/lords.js). Each biome's lair holds its own lord, with its
 * own sprite, never wild or playable; it fights with a native's numbers and only looks like its lord. */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "skill-tree", "elements", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
require(path.join(root, "js/up-atlas-index.js"));
require(path.join(root, "js/lords.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const L = D.LORD_LOOKS, B = Object.keys(L);
ok(B.length === 8 && B.join() === "plains,forest,desert,snow,swamp,volcano,circuit,glitch", "one lord for each of the eight biomes");
ok(B.map(b => L[b].name).join(", ") === "Gorgemaw, Rootwarden, Sunscour, Rimefang, Bogmother, Cinderhorn, Overclock, Hollow King", "named " + B.map(b => L[b].name).join(", "));
const idx = global.UP_ATLAS_INDEX;
ok(B.every(b => idx[L[b].id] && fs.existsSync(path.join(root, idx[L[b].id].image))), "each has its own sprite sheet");
ok(B.every(b => idx[L[b].id].idle === 16 && idx[L[b].id].walk === 26), "each breathes and hops (16 + 26 frames)");
ok(B.every(b => D.ENEMIES[L[b].id] && D.ENEMIES[L[b].id].noWild && D.ENEMIES[L[b].id].hidden), "never wild, hidden from the lists");
ok(B.every(b => !(global.EVO_TREE.branches[L[b].id] || []).length), "no morphs into or out of a lord (never playable)");
ok(D.lordName("lordswamp") === "Bogmother" && D.lordName("nope") === null, "names by look");
const ms = fs.readFileSync(path.join(root, "js/net/mission-sim.js"), "utf8"), on = fs.readFileSync(path.join(root, "js/net/online.js"), "utf8"), game = fs.readFileSync(path.join(root, "js/game.js"), "utf8");
ok(/e\.look = this\.data\.LORD_LOOKS\[l\.biome\]\.id/.test(ms), "a lair's lord takes its biome's look");
ok(/look: e\.look \|\| null, x: e\.x/.test(ms) && /e\.look \|\| 0\]\)/.test(on) && /look: e\[23\]/.test(on), "the look goes to every player (solo and online)");
ok((game.match(/en\.look \|\| en\.type/g) || []).length === 2, "drawn as its lord");
/* in the sim: a lair's lord gets its look */
const mission = require(path.join(root, "js/net/mission-sim.js"));
D.world = D.world || {};
const sim = new mission.MissionSim({ seed: 4, hz: 20, data: D });
if (D.biomes && D.biomes.homeOf) {
  const keep = D.world.lairsNear;
  D.world.lairsNear = () => [{ key: "t1", x: 100, y: 0, biome: "volcano" }];
  sim.time = 10; sim._updateLords(2, { x: 0, y: 0 });
  const e = sim.enemies.find(q => q.lord);
  ok(e && e.look === "lordvolcano" && D.ENEMIES[e.type] && !D.ENEMIES[e.type].noWild, "a volcano lair's lord looks like Cinderhorn and fights as a native (" + (e && e.type) + ")");
  D.world.lairsNear = keep;
} else ok(true, "(no biomes in node: skipped the sim check)");
console.log(failed ? failed + " failed" : "lords-test: all passed");
process.exit(failed ? 1 : 0);
