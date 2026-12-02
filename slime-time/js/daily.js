/* Slime Time: daily gifts and daily quests (17z33, Isaac: "a reason to hop on each day").
 *
 *   Gift    once a day on the main screen: Goo Coins, more for each day in a row (data.js DAILY.gift), back to
 *           day 1 after a missed day. Day 7 is the big one, then the week starts over.
 *   Quests  three small goals a day, the same three for everyone that day (picked from the date), each paying
 *           Goo Coins when you claim it on the main screen. One free swap a day for a quest you don't fancy.
 *
 * Progress comes from the game's events (game.js hands every event here, as it does to profile.js), counting
 * only what's yours. Nothing counts or pays in tester mode. Kept in dbh_daily_v1 (it travels with the account).
 *
 * Also here: D.meta, a small bus other meta features listen on (slimepedia.js): D.meta.on(fn) gets every event
 * game.js passes through D.meta.onEvent(e, localId, run), and D.meta.tick(run, state) every frame. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var KEY = "dbh_daily_v1", st = null, subs = [], timeT = 0;

  /* ---------- the bus ---------- */
  D.meta = {
    on: function (fn) { subs.push(fn); },
    onEvent: function (e, localId, run) { for (var i = 0; i < subs.length; i++) { try { subs[i]("event", e, localId, run); } catch (err) {} } },
    tick: function (run, state, dt) { for (var i = 0; i < subs.length; i++) { try { subs[i]("tick", run, state, dt); } catch (err) {} } },
    note: function (kind, data) { for (var i = 0; i < subs.length; i++) { try { subs[i]("note", kind, data); } catch (err) {} } }
  };

  function cfg() { return D.DAILY || {}; }
  function testing() { return !!(D.tester && D.tester.isOn && D.tester.isOn()); }
  function dayNum(t) { var d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); return (n ^ (n >>> 15)) >>> 0; }
  function load() {
    if (st) return st;
    try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { st = null; }
    if (!st || typeof st !== "object") st = { gift: { last: -1, streak: 0 }, day: -1, quests: [], swapped: false };
    return st;
  }
  function save() { if (testing()) return; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function coins(n, why) { if (!testing() && n > 0 && D.cosmetics && D.cosmetics.grantBits) D.cosmetics.grantBits(n, why || "daily"); }

  /* ---------- today's quests ---------- */
  var BIOMES = ["plains", "forest", "swamp", "desert", "snow", "volcano", "circuit", "glitch"];
  var BNAME = { plains: "the plains", forest: "the forest", swamp: "the swamp", desert: "the desert", snow: "the snow", volcano: "the volcano", circuit: "the circuit lands", glitch: "the glitch lands" };
  function questDef(kind, seed) {
    var Q = (cfg().quests || {})[kind] || {}, b;
    if (kind === "biome") { b = BIOMES[seed % BIOMES.length]; return { kind: kind, biome: b, goal: Q.goal || 12, pay: Q.pay || 25, text: "Beat " + (Q.goal || 12) + " slimes from " + BNAME[b] }; }
    var T = {
      kos: "Beat " + (Q.goal || 30) + " wild slimes",
      boss: "Beat " + (Q.goal || 1) + " boss, lord or Emperor",
      evolve: "Morph " + (Q.goal || 2) + " times",
      chest: "Open " + (Q.goal || 3) + " chests",
      levels: "Gain " + (Q.goal || 10) + " job levels",
      minutes: "Play " + (Q.goal || 15) + " minutes in one run",
      catch: "Recruit " + (Q.goal || 1) + " slimes into your horde",
      plague: "Beat " + (Q.goal || 3) + " infected slimes",
      spire: "Break " + (Q.goal || 2) + " spires",
      captain: "Beat " + (Q.goal || 3) + " captains at the border war"
    };
    return { kind: kind, goal: Q.goal || 1, pay: Q.pay || 20, text: T[kind] || kind };
  }
  function roll(day, skip) {
    var kinds = Object.keys(cfg().quests || {}), out = [], h = hash(day * 7919 + 13), k, i = 0, taken = {};
    if (!kinds.length) return out;
    (skip || []).forEach(function (s) { taken[s] = 1; });
    while (out.length < 3 && i < 60) {
      k = kinds[hash(h + i * 104729) % kinds.length]; i++;
      if (taken[k]) continue;
      taken[k] = 1;
      var q = questDef(k, hash(h + i)); q.n = 0; q.done = false; q.paid = false;
      out.push(q);
    }
    return out;
  }
  function today() {
    var s = load(), d = dayNum();
    if (s.day !== d) { s.day = d; s.quests = roll(d); s.swapped = false; save(); }
    return s;
  }
  /* swap one quest for another (once a day) */
  function swap(i) {
    var s = today(), q = s.quests[i], nq;
    if (!q || s.swapped || q.paid) return false;
    nq = roll(s.day + 1000 + i, s.quests.map(function (x) { return x.kind; }))[0];
    if (!nq) return false;
    s.quests[i] = nq; s.swapped = true; save(); return true;
  }
  function bump(kind, n, test) {
    if (testing()) return;
    var s = today(), i, q, changed = false;
    for (i = 0; i < s.quests.length; i++) {
      q = s.quests[i];
      if (q.kind !== kind || q.done || (test && !test(q))) continue;
      q.n = Math.min(q.goal, (kind === "minutes" ? Math.max(q.n, n) : q.n + n));
      if (q.n >= q.goal) { q.done = true; if (D.noticeToast) D.noticeToast("Daily quest done: " + q.text + "!  Claim " + q.pay + " Goo Coins on the main screen.", "is-ready"); if (D.audio && D.audio.sfx) D.audio.sfx("level"); }
      changed = true;
    }
    if (changed) { save(); paintChip(); }
  }
  function claim(i) {
    var s = today(), q = s.quests[i];
    if (!q || !q.done || q.paid) return 0;
    q.paid = true; save(); coins(q.pay, "daily-quest"); paintChip();
    return q.pay;
  }

  /* ---------- the gift ---------- */
  function giftDue() { var s = load(); return s.gift.last !== dayNum(); }
  function giftNext() {
    var s = load(), d = dayNum(), streak = s.gift.last === d - 1 ? s.gift.streak : 0, G = cfg().gift || [10, 15, 20, 25, 30, 40, 75];
    return { day: (streak % G.length) + 1, coins: G[streak % G.length], streak: streak };
  }
  function claimGift() {
    if (!giftDue()) return 0;
    var s = load(), n = giftNext();
    s.gift.streak = n.streak + 1; s.gift.last = dayNum(); save(); coins(n.coins, "daily-gift"); paintChip();
    return n.coins;
  }

  /* ---------- the game's events ---------- */
  D.meta.on(function (what, e, localId, run) {
    if (what === "tick") {
      var r = e, state = localId;
      if (!r || state !== "playing" || r.ended) return;
      timeT += 1 / 60;
      if (timeT > 5) { timeT = 0; bump("minutes", Math.floor((r.time || 0) / 60)); }
      return;
    }
    if (what !== "event" || !e) return;
    var mine = e.id === localId || e.id == null;
    if (e.type === "kill") {
      if (e.killer !== localId) return;
      bump("kos", 1);
      if (e.boss || e.lord || e.emperor) bump("boss", 1);
      if (e.plague) bump("plague", 1);
      if (e.capt) bump("captain", 1);
      var home = D.biomes && D.biomes.homeOf ? D.biomes.homeOf(e.enemyType) : null;
      if (home) bump("biome", 1, function (q) { return q.biome === home; });
    } else if (e.type === "lord.down") bump("boss", 1);
    else if (!mine) return;
    else if (e.type === "evolve" && e.kind !== "dna.revert" && e.kind !== "hatch") bump("evolve", 1);
    else if (e.type === "chest.open") bump("chest", 1);
    else if (e.type === "level" && e.skillPoints != null) bump("levels", 1);
    else if (e.type === "capture" && (e.ok || (e.res && e.res.ok))) bump("catch", 1);
    else if (e.type === "prop.used" && e.kind === "spire") bump("spire", 1);
  });

  /* ---------- on the main screen ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function waiting() { var s = today(), n = giftDue() ? 1 : 0; s.quests.forEach(function (q) { if (q.done && !q.paid) n++; }); return n; }
  function paintChip() {
    if (typeof document === "undefined") return;
    var b = document.getElementById("hub-daily-dot"); if (!b) return;
    var n = waiting(); b.hidden = !n; b.textContent = n;
  }
  function untilReset() { var now = new Date(), m = new Date(now); m.setHours(24, 0, 0, 0); var s = Math.max(0, (m - now) / 1000); return Math.floor(s / 3600) + "h " + Math.floor((s % 3600) / 60) + "m"; }
  function open() {
    if (typeof document === "undefined") return;
    var old = document.getElementById("daily-box"); if (old) old.parentNode.removeChild(old);
    var s = today(), G = cfg().gift || [10, 15, 20, 25, 30, 40, 75], nx = giftNext(), due = giftDue(), i, h, q, k;
    h = "<div class='profile-box daily-card'><button type='button' class='profile-x' id='daily-x' aria-label='Close'>&times;</button>" +
      "<h2>Daily</h2><p class='profile-lead'>A gift every day you play, more each day in a row, and three quests that change at midnight (" + untilReset() + " left).</p>" +
      "<div class='daily-week'>";
    for (k = 0; k < G.length; k++) {
      var got = due ? k < nx.day - 1 : k < ((s.gift.streak - 1) % G.length) + 1, now = due && k === nx.day - 1;
      h += "<div class='daily-day" + (got ? " is-got" : "") + (now ? " is-now" : "") + (k === G.length - 1 ? " is-big" : "") + "'><b>Day " + (k + 1) + "</b><span>" + G[k] + "</span><i>" + (got ? "✔" : (now ? "TODAY" : "")) + "</i></div>";
    }
    h += "</div><div class='row center'>" + (due ? "<button type='button' class='btn' id='daily-gift'>Claim today's gift: " + nx.coins + " Goo Coins</button>" : "<span class='daily-note'>Today's gift is claimed. Come back tomorrow for day " + (((s.gift.streak) % G.length) + 1) + ".</span>") + "</div>" +
      "<h3 class='daily-h'>Today's quests</h3><div class='daily-qs'>";
    for (i = 0; i < s.quests.length; i++) {
      q = s.quests[i];
      h += "<div class='daily-q" + (q.done ? " is-done" : "") + (q.paid ? " is-paid" : "") + "'><div class='daily-qt'><b>" + esc(q.text) + "</b><span>" + q.pay + " Goo Coins</span></div>" +
        "<div class='daily-bar'><i style='width:" + Math.round(q.n / q.goal * 100) + "%'></i><em>" + q.n + " / " + q.goal + "</em></div>" +
        "<div class='daily-qa'>" + (q.paid ? "<span class='daily-note'>Claimed</span>" : (q.done ? "<button type='button' class='btn daily-claim' data-i='" + i + "'>Claim</button>" : (!s.swapped ? "<button type='button' class='btn ghost daily-swap' data-i='" + i + "' title='Swap this quest for another (once a day)'>Swap</button>" : ""))) + "</div></div>";
    }
    h += "</div>" + (testing() ? "<p class='daily-note'>Tester mode: daily rewards are off.</p>" : "") + "</div>";
    var box = document.createElement("div"); box.className = "profile-overlay"; box.id = "daily-box"; box.innerHTML = h;
    (document.getElementById("app") || document.body).appendChild(box);
    function close() { if (box.parentNode) box.parentNode.removeChild(box); document.removeEventListener("keydown", key, true); paintChip(); }
    function key(ev) { if (ev.key === "Escape") { close(); ev.preventDefault(); ev.stopPropagation(); } }
    document.addEventListener("keydown", key, true);
    box.querySelector("#daily-x").addEventListener("click", close);
    box.addEventListener("click", function (ev) { if (ev.target === box) close(); });
    var g = box.querySelector("#daily-gift");
    if (g) g.addEventListener("click", function () { var n = claimGift(); if (D.uiSfx) D.uiSfx("level"); close(); open(); if (n && D.hubToast) D.hubToast("+" + n + " Goo Coins"); });
    Array.prototype.forEach.call(box.querySelectorAll(".daily-claim"), function (b) { b.addEventListener("click", function () { claim(+b.getAttribute("data-i")); if (D.uiSfx) D.uiSfx("level"); close(); open(); }); });
    Array.prototype.forEach.call(box.querySelectorAll(".daily-swap"), function (b) { b.addEventListener("click", function () { swap(+b.getAttribute("data-i")); if (D.uiSfx) D.uiSfx("ui"); close(); open(); }); });
    var f = box.querySelector("button"); if (f) f.focus();
  }
  /* the first time the main screen comes up on a new day with the gift waiting, open it */
  var shownDay = -1;
  function onHub() {
    paintChip();
    if (testing() || !giftDue() || shownDay === dayNum()) return;
    /* not over automated test runs (the dot on the chip still shows) */
    try { if (localStorage.getItem("dbh_daily_auto_off") || (typeof navigator !== "undefined" && navigator.webdriver)) return; } catch (e) {}
    if (D.tour && D.tour.active && D.tour.active()) return;
    if (document.getElementById("gpu-help") && document.getElementById("gpu-help").style.display === "flex") return;
    shownDay = dayNum();
    setTimeout(function () { if (D.getState && D.getState() === "title") open(); }, 600);
  }

  D.daily = { open: open, onHub: onHub, paint: paintChip, today: today, claim: claim, claimGift: claimGift, giftDue: giftDue, giftNext: giftNext, swap: swap, bump: bump, waiting: waiting, _dayNum: dayNum, _reset: function () { st = null; } };
})(typeof window !== "undefined" ? window : this);
