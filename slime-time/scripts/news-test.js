/* node scripts/news-test.js : every What's new entry can be shown (Dec 3: entries written as text: crashed the window) */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
global.window = global; global.document = { getElementById: () => null };
require(path.join(root, "js/news.js"));
const src = fs.readFileSync(path.join(root, "js/news.js"), "utf8");
const list = eval("(" + src.slice(src.indexOf("["), src.indexOf("];") + 1) + ")");
ok(list.length > 10, list.length + " entries");
ok(list.every(n => n.id && n.title && Array.isArray(n.items) && n.items.length), "every entry has an id, a title and a list of lines");
ok(new Set(list.map(n => n.id)).size === list.length, "no entry twice");
console.log(failed ? failed + " FAILED" : "news-test: all passed"); process.exit(failed ? 1 : 0);
