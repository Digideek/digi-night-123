/* node scripts/day-seasons-test.js : 17z33 (Isaac). Days and nights are longer and follow the seasons: one day a
 * season (486 s), winter's night longer than its day, summer's day longer than its night, spring and autumn
 * about even. The sky (seasons.js dayInfo) and the evolution clock (day-clock.js periodAt) agree. Night Siege
 * keeps its own short fixed day. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global; require(path.join(root, "js/data.js")); const D = global.DBH;
require(path.join(root, "js/day-clock.js")); require(path.join(root, "js/seasons.js"));
const S = D.seasons, C = D.dayClock;
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const len = S.DAY.lengthSec, seasonLen = S.info(0).left;
ok(len === 486 && Math.abs(seasonLen - len) < 1e-9, "a day lasts a whole season (" + len + " s, was 243)");
const parts = {}; let mism = 0;
for (let s = 0; s < 4; s++) {
  const id = C.SEASON_ORDER[s], r = { night: 0, day: 0 }; const n = 2430;
  for (let k = 0; k < n; k++) { const t = 486 * 4 + s * 486 + (k + 0.5) * 486 / n, d = S.dayInfo(t); if (d.id === "night") r.night++; if (d.id === "day") r.day++; if ((d.id === "night") !== (C.periodAt(t) === "night")) mism++; }
  r.night *= 486 / n; r.day *= 486 / n; parts[id] = r;
}
ok(parts.winter.night > parts.winter.day, "winter: night longer than day (" + parts.winter.night.toFixed(0) + " s vs " + parts.winter.day.toFixed(0) + " s)");
ok(parts.summer.day > parts.summer.night, "summer: day longer than night (" + parts.summer.day.toFixed(0) + " s vs " + parts.summer.night.toFixed(0) + " s)");
ok(Math.abs(parts.spring.day - parts.spring.night) < 40 && Math.abs(parts.fall.day - parts.fall.night) < 40, "spring and autumn: about even");
ok(parts.winter.night > parts.fall.night && parts.fall.night > parts.spring.night && parts.spring.night > parts.summer.night, "nights grow from summer through autumn to winter");
ok(parts.summer.night > 243 * 0.2 && parts.winter.day > 243 * 0.2, "even the shortest night and shortest day are longer than an old night");
ok(mism === 0, "the sky and the evolution clock agree on when it's night, every season");
let jump = 0; for (let s = 1; s < 8; s++) jump = Math.max(jump, Math.abs(S.dayInfo(s * 486 - 0.05).dark - S.dayInfo(s * 486 + 0.05).dark)); ok(jump < 0.01, "no sudden change in the light where one season meets the next");
S.useMode("siege");
ok(S.DAY.lengthSec === D.SIEGE.dayLen && S.dayInfo(0.5 * D.SIEGE.dayLen).id === "day" && S.dayInfo(0.8 * D.SIEGE.dayLen).id === "night", "Night Siege keeps its own short, fixed day");
S.useMode("open");
ok(S.DAY.lengthSec === 486 && !S.DAY.fixed, "and back in Survival the seasonal day returns");
console.log(failed ? failed + " FAILED" : "day-seasons-test: all passed"); process.exit(failed ? 1 : 0);
