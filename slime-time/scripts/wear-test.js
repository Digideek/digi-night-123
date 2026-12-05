/* node scripts/wear-test.js : the Shop's accessories (Dec 3; js/store-catalog.js, js/wear.js, js/wear-data.js). Isaac:
 * "throw them all in the game, put them behind a paywall. Ninety nine cents each." */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
global.window = global;
const C = require(path.join(root, "js/store-catalog.js")); require(path.join(root, "js/wear-data.js"));
const D = global.DBH, WD = D.WEAR_DATA;
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const acc = C.items.filter(it => it.kind === "accessory");
ok(acc.length === 12, "twelve accessories on sale: " + acc.map(it => it.name).join(", "));
ok(acc.every(it => it.cents === 99), "every one 99 cents");
ok(new Set(acc.map(it => it.id)).size === 12 && acc.every(it => C.byId[it.id] === it), "each its own id, found by id");
ok(acc.every(it => WD[it.art] && WD[it.art].slot === it.slot && C.slots[it.slot]), "each has its drawing, worn in the right place (head, face, back, over its head)");
ok(acc.every(it => fs.existsSync(path.join(root, WD[it.art].src))), "and its picture is there");
ok(WD.angelwings.n === 12 && WD.batwings.n === 12 && WD.angelwings.anim === "flap" && WD.angelwings.layer === "back", "the wings: 12 flap angles, drawn behind the slime");
ok(WD.sprout.n === 5 && WD.sprout.anim === "grow", "the sprout: five stages, growing with the slime");
ok(WD.headphones.anim === "music" && WD.halo.anim === "halo" && WD.raincloud.anim === "rain", "headphones play music, the halo glows, the cloud rains");
ok(["shades", "goggles", "gentleman"].every(a => WD[a].sit === "eyes" && WD[a].eyeDy > 0), "glasses and the moustache go on the eyes");
/* the server charges the catalog's price, never a browser's */
const srv = fs.readFileSync(path.join(root, "..", "shop-server.js"), "utf8");
ok(/require\("\.\/slime-time\/js\/store-catalog\.js"\)/.test(srv) && /unit_amount\]": it\.cents/.test(srv), "the shop server reads these prices from the same list");
const prem = fs.readFileSync(path.join(root, "js/premium.js"), "utf8"), st = fs.readFileSync(path.join(root, "js/store.js"), "utf8");
ok(/"\/dressup": "dressup"/.test(prem) && /tryAll/.test(st), "the test code /dressup lets you try them all (remove before launch)");
ok(/"head", "face", "back", "float", "skin"/.test(st), "friends see all four places");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
ok(html.indexOf("js/wear-data.js") > 0 && html.indexOf("js/wear.js") > html.indexOf("js/wear-data.js"), "the game loads them");
console.log(failed ? failed + " FAILED" : "wear-test: all passed"); process.exit(failed ? 1 : 0);
