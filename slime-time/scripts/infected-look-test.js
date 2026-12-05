/* node scripts/infected-look-test.js : infected slimes look like themselves, rotted one of six ways (Dec 4, Isaac;
 * js/infected-look.js). Picks a look per slime, the same every time, spread over all six; the game asks for it. */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const IL = require(path.join(root, "js/infected-look.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
ok(IL.STYLES.join() === "rotter,glowvein,pustule,split,sprouted,melting", "six looks: " + IL.STYLES.join(", "));
const seen = {}, seeds = {};
for (let id = 1; id <= 60; id++) { const v = IL.variant("plub", id); seen[v.style] = (seen[v.style] || 0) + 1; seeds[v.style + v.seed] = 1; }
ok(Object.keys(seen).length === 6, "sixty infected Plubs use all six looks");
ok(Object.keys(seeds).length >= 12, "and more than one way of placing the marks (" + Object.keys(seeds).length + " different)");
ok(JSON.stringify(IL.variant("zima", 17)) === JSON.stringify(IL.variant("zima", 17)), "a slime keeps its look (same id, same look)");
ok(IL.variant("zima", 17).seed !== IL.variant("plub", 17).seed, "two kinds with the same id are marked differently");
const game = fs.readFileSync(path.join(root, "js/game.js"), "utf8"), spr = fs.readFileSync(path.join(root, "js/sprites.js"), "utf8"), html = fs.readFileSync(path.join(root, "index.html"), "utf8");
ok(/"plague:" \+ en\.type \+ ":"/.test(game) && /broodmother/.test(game.slice(game.indexOf("function plagueTint"), game.indexOf("function plagueTint") + 400)), "the game asks for each slime's own look (the Brood Mother keeps her sprite)");
ok(/name\.indexOf\("plague:"\) === 0/.test(spr), "the sprite drawer uses it");
ok(/js\/infected-look\.js/.test(html), "the page loads it");
ok(/function drawPlagueGlow/.test(game) && /drawPlagueGlow\(en, bigMul\)/.test(game), "a purple glow round each one, sized to it");
ok(IL.frame(null, IL.variant("plub", 1)) === null, "nothing to draw: nothing happens");
console.log(failed ? failed + " failed" : "infected-look-test: all passed");
process.exit(failed ? 1 : 0);
