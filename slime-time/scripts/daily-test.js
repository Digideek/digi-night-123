/* daily gifts and quests (js/daily.js): rolling, counting, paying, streaks */
"use strict";
var assert = require("assert"), path = require("path");
var store = {};
global.window = global; global.localStorage = { getItem: function (k) { return store[k] == null ? null : store[k]; }, setItem: function (k, v) { store[k] = String(v); } };
var paid = [];
global.DBH = { cosmetics: { grantBits: function (n, why) { paid.push([n, why]); } } };
require(path.join(__dirname, "../js/data.js"));
var D = global.DBH;
D.cosmetics = { grantBits: function (n, why) { paid.push([n, why]); } };
D.biomes = { homeOf: function () { return "forest"; } };
require(path.join(__dirname, "../js/daily.js"));
var dl = D.daily, s = dl.today();
assert.strictEqual(s.quests.length, 3, "three quests a day");
var kinds = s.quests.map(function (q) { return q.kind; });
assert.strictEqual(new Set(kinds).size, 3, "no repeats");
/* the same day rolls the same quests */
dl._reset(); store = {}; var again = dl.today().quests.map(function (q) { return q.kind; });
assert.deepStrictEqual(again, kinds, "date-seeded");
/* counting: only our kills count */
var q0 = dl.today().quests[0];
dl.bump(q0.kind, q0.goal, q0.kind === "biome" ? null : null);
if (q0.kind === "minutes") dl.bump("minutes", q0.goal);
assert.ok(dl.today().quests[0].done, "quest completes");
assert.strictEqual(dl.claim(0), q0.pay); assert.strictEqual(dl.claim(0), 0, "paid once");
/* events: someone else's kill doesn't count */
D.meta.onEvent({ type: "kill", killer: "p2", enemyType: "x" }, "me", {});
var kq = dl.today().quests.filter(function (q) { return q.kind === "kos"; })[0];
if (kq) { var before = kq.n; D.meta.onEvent({ type: "kill", killer: "p2", enemyType: "x" }, "me", {}); assert.strictEqual(kq.n, before); D.meta.onEvent({ type: "kill", killer: "me", enemyType: "x" }, "me", {}); assert.strictEqual(kq.n, before + 1); }
/* swap once */
var sw = dl.today().quests.findIndex(function (q) { return !q.paid; });
assert.ok(dl.swap(sw)); assert.ok(!dl.swap(sw === 1 ? 2 : 1), "one swap a day");
/* gift: claim once a day, streak grows across days */
assert.ok(dl.giftDue()); var g1 = dl.claimGift(); assert.strictEqual(g1, D.DAILY.gift[0]); assert.ok(!dl.giftDue()); assert.strictEqual(dl.claimGift(), 0);
var st = JSON.parse(store.dbh_daily_v1); st.gift.last -= 1; store.dbh_daily_v1 = JSON.stringify(st); dl._reset();
assert.strictEqual(dl.claimGift(), D.DAILY.gift[1], "day 2 in a row");
st = JSON.parse(store.dbh_daily_v1); st.gift.last -= 3; store.dbh_daily_v1 = JSON.stringify(st); dl._reset();
assert.strictEqual(dl.claimGift(), D.DAILY.gift[0], "missed a day: back to day 1");
/* tester mode: nothing counts or pays */
D.tester = { isOn: function () { return true; } }; var n = paid.length; st = JSON.parse(store.dbh_daily_v1); st.gift.last -= 1; store.dbh_daily_v1 = JSON.stringify(st); dl._reset();
dl.claimGift(); assert.strictEqual(paid.length, n, "tester: no coins");
console.log("daily-test ok");
