/* Digi Night: the Digidex (17z33, Isaac). A collection book of every Digimon, one page per stage.
 *
 * Each Digimon has four marks, earned by you (never by a friend or the rival):
 *   SEEN    it came on screen near you, wild or not
 *   BEATEN  you knocked one out (counted)
 *   CAUGHT  you caught one
 *   RAISED  you raised your partner into it (also read from the Digivolution Log, so old saves count)
 * Unseen ones are black silhouettes with "???". Like the Digivolution Log, the Dex never says how to raise
 * anything: no requirements, no routes, no hints.
 *
 * Each page pays DigiCoins as its marks fill (data.js DEX.steps), claimed on the Dex itself, and seeing half /
 * all of the Digimon in the world earns two titles. Kept in dbh_dex_v1 (travels with the account); off in
 * tester mode. Listens on D.meta (daily.js). */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var KEY = "dbh_dex_v1", st = null, seenT = 0, dirty = false, saveT = 0;
  var PAGES = [
    { id: "baby", name: "Baby", stages: ["Baby I", "Baby II"], scale: 2 },
    { id: "rookie", name: "Rookie", stages: ["Rookie"], scale: 1.25 },
    { id: "champion", name: "Champion", stages: ["Champion", "Armor"], scale: 0.62 },
    { id: "ultimate", name: "Ultimate", stages: ["Ultimate"], scale: 0.5 },
    { id: "mega", name: "Mega", stages: ["Mega", "Mega+"], scale: 0.42 }
  ];
  var MARKS = [["s", "Seen", "#3ae0ff"], ["b", "Beaten", "#ff6a5a"], ["c", "Caught", "#ffd23a"], ["r", "Raised", "#7ce07a"]];

  function testing() { return !!(D.tester && D.tester.isOn && D.tester.isOn()); }
  function cfg() { return D.DEX || { steps: [[0.25, 40], [0.5, 80], [0.75, 140], [1, 300]], titles: [] }; }
  function tree() { return D.EVO_TREE || root.EVO_TREE || null; }
  function load() {
    if (st) return st;
    try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { st = null; }
    if (!st || typeof st !== "object") st = {};
    st.s = st.s || {}; st.b = st.b || {}; st.c = st.c || {}; st.r = st.r || {}; st.paid = st.paid || {};
    return st;
  }
  function save() { dirty = false; if (testing()) return; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function soon() { dirty = true; }
  function known(id) { var T = tree(); return !!(T && T.species && T.species[id]); }
  /* the Digivolution Log already knows what you've raised */
  function syncLog() {
    var s = load(), log = D.evoLog && D.evoLog.data ? D.evoLog.data() : null, k, ch = false;
    if (!log) return;
    for (k in (log.forms || {})) if (known(k) && !s.r[k]) { s.r[k] = 1; s.s[k] = 1; ch = true; }
    if (ch) save();
  }
  function mark(kind, id, n) {
    if (testing() || !id || !known(id)) return;
    var s = load(), first = !s[kind][id];
    if (kind === "b") s.b[id] = (s.b[id] || 0) + (n || 1); else s[kind][id] = 1;
    if (kind !== "s" && !s.s[id]) { s.s[id] = 1; first = true; }
    soon();
    if (first) paintChip();
  }

  /* ---------- the game ---------- */
  if (D.meta) D.meta.on(function (what, a, b, c) {
    if (what === "tick") {
      var run = a, state = b, list = c, i, e, dx, dy;
      if (dirty && (saveT += 1 / 60) > 3) { saveT = 0; save(); }
      if (!run || state !== "playing" || !list || run.x == null) return;
      if ((seenT += 1 / 60) < 0.5) return;
      seenT = 0;
      for (i = 0; i < list.length; i++) {
        e = list[i]; if (!e || !e.type) continue;
        dx = e.x - run.x; dy = e.y - run.y;
        if (dx * dx + dy * dy < 560 * 560) mark("s", e.type);
      }
      if (run.form) mark("s", run.form);
      return;
    }
    if (what !== "event" || !a) return;
    var ev = a, me = b;
    if (ev.type === "kill") { if (ev.killer === me) mark("b", ev.enemyType); return; }
    if (ev.id !== me && ev.id != null) return;
    if (ev.type === "capture" && (ev.ok || (ev.res && ev.res.ok))) mark("c", ev.form || (ev.res && ev.res.form));
    else if ((ev.type === "evolve" || ev.type === "hatch") && ev.to) mark("r", ev.to);
  });

  /* ---------- pages and rewards ---------- */
  function pageList(pg) {
    var T = tree(), out = [], k;
    if (!T) return out;
    for (k in T.species) if (pg.stages.indexOf(T.species[k].stage) >= 0) out.push(k);
    out.sort(function (x, y) { var a = T.species[x], b = T.species[y]; return pg.stages.indexOf(a.stage) - pg.stages.indexOf(b.stage) || (a.name < b.name ? -1 : 1); });
    return out;
  }
  function pageStats(pg) {
    var s = load(), ids = pageList(pg), pts = 0, seen = 0, i, id;
    for (i = 0; i < ids.length; i++) {
      id = ids[i];
      if (s.s[id]) { seen++; pts++; }
      if (s.b[id]) pts++;
      if (s.c[id]) pts++;
      if (s.r[id]) pts++;
    }
    return { ids: ids, pts: pts, max: ids.length * 4, seen: seen, n: ids.length };
  }
  function steps(pg) {
    var ps = pageStats(pg), S = cfg().steps, s = load();
    return S.map(function (r, i) {
      var need = Math.ceil(ps.max * r[0]), key = pg.id + ":" + i, pay = Math.round(r[1] * ps.n / 40);
      return { i: i, need: need, pay: pay, ready: ps.pts >= need && !s.paid[key], paid: !!s.paid[key], key: key, frac: r[0] };
    });
  }
  function totals() {
    var s = load(), T = tree(), n = 0, seen = 0, k;
    if (T) for (k in T.species) { n++; if (s.s[k]) seen++; }
    return { n: n, seen: seen };
  }
  function claim(pgId, i) {
    var pg = PAGES.filter(function (p) { return p.id === pgId; })[0], s = load(), r;
    if (!pg || testing()) return 0;
    r = steps(pg)[i];
    if (!r || !r.ready) return 0;
    s.paid[r.key] = 1; save();
    if (D.cosmetics && D.cosmetics.grantBits) D.cosmetics.grantBits(r.pay, "dex");
    titles();
    paintChip();
    return r.pay;
  }
  /* seen half the world, seen all of it: titles (cosmetics.js, earned only) */
  function titles() {
    var t = totals(), out = [];
    (cfg().titles || []).forEach(function (x) {
      if (t.n && t.seen / t.n >= x.frac && D.cosmetics && D.cosmetics.unlock) { var r = D.cosmetics.unlock(x.id, { earned: true }); if (r && r.ok && !r.already) out.push(r.item.name); }
    });
    return out;
  }
  function waiting() { var n = 0; PAGES.forEach(function (pg) { steps(pg).forEach(function (r) { if (r.ready) n++; }); }); return n; }
  function paintChip() {
    if (typeof document === "undefined") return;
    var d = document.getElementById("hub-dex-dot"); if (!d) return;
    var n = testing() ? 0 : waiting(); d.hidden = !n; d.textContent = n;
  }

  /* ---------- the book ---------- */
  var page = 0, pick = null;
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function drawMon(cv, id, sc, dark) {
    var c = cv.getContext("2d"), w = cv.width, h = cv.height;
    c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = false;
    c.fillStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.ellipse(w / 2, h - 8, w * 0.3, 4, 0, 0, 7); c.fill();
    try { D.sprites.drawPartner(c, id, w / 2, h - 8, 1, sc * (w / 72), 0); } catch (e) {}
    if (dark) { c.globalCompositeOperation = "source-atop"; c.fillStyle = "#2a2642"; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over"; }
  }
  function open() {
    if (typeof document === "undefined") return;
    syncLog(); titles();
    var old = document.getElementById("dex-box"); if (old) old.parentNode.removeChild(old);
    var box = document.createElement("div"); box.className = "profile-overlay"; box.id = "dex-box";
    (document.getElementById("app") || document.body).appendChild(box);
    function close() { if (box.parentNode) box.parentNode.removeChild(box); document.removeEventListener("keydown", key, true); paintChip(); }
    function key(ev) {
      if (ev.key === "Escape") { if (pick) { pick = null; render(); } else close(); ev.preventDefault(); ev.stopPropagation(); }
      else if (ev.key === "q" || ev.key === "Q" || ev.key === "PageUp") { page = (page + PAGES.length - 1) % PAGES.length; pick = null; render(); ev.preventDefault(); }
      else if (ev.key === "e" || ev.key === "E" || ev.key === "PageDown") { page = (page + 1) % PAGES.length; pick = null; render(); ev.preventDefault(); }
    }
    document.addEventListener("keydown", key, true);
    box.addEventListener("click", function (ev) { if (ev.target === box) close(); });
    function render() {
      var s = load(), pg = PAGES[page], ps = pageStats(pg), tt = totals(), h, i, id, sp, T = tree();
      h = "<div class='profile-box dex-card'><button type='button' class='profile-x' id='dex-x' aria-label='Close'>&times;</button>" +
        "<h2>Digidex</h2><p class='profile-lead'>Every Digimon you have seen, beaten, caught and raised. " + tt.seen + " of " + tt.n + " seen.</p>" +
        "<div class='dex-tabs'>";
      PAGES.forEach(function (p, k) {
        var q = pageStats(p), rd = steps(p).some(function (r) { return r.ready; });
        h += "<button type='button' class='btn ghost dex-tab" + (k === page ? " is-on" : "") + "' data-p='" + k + "'>" + p.name + " <small>" + q.seen + "/" + q.n + "</small>" + (rd ? "<i class='hub-dot'>!</i>" : "") + "</button>";
      });
      h += "</div><div class='dex-legend'>" + MARKS.map(function (m) { return "<span><i style='background:" + m[2] + "'></i>" + m[1] + "</span>"; }).join("") + "</div>" +
        "<div class='dex-main'><div class='dex-grid' id='dex-grid'>";
      for (i = 0; i < ps.ids.length; i++) {
        id = ps.ids[i]; sp = T.species[id];
        h += "<button type='button' class='dex-cell" + (s.s[id] ? "" : " is-dark") + (pick === id ? " is-pick" : "") + "' data-id='" + esc(id) + "' title='" + esc(s.s[id] ? sp.name : "???") + "'>" +
          "<canvas width='72' height='64'></canvas><b>" + esc(s.s[id] ? sp.name : "???") + "</b><span class='dex-pips'>" +
          MARKS.map(function (m) { return "<i class='" + (s[m[0]][id] ? "is-on" : "") + "' style='--c:" + m[2] + "'></i>"; }).join("") + "</span></button>";
      }
      h += "</div><div class='dex-side'>";
      if (pick && T.species[pick]) {
        sp = T.species[pick];
        var seen = !!s.s[pick];
        h += "<div class='dex-pick'><canvas width='144' height='128' id='dex-big'></canvas><h3>" + esc(seen ? sp.name : "???") + "</h3>" +
          (seen ? "<p>" + esc(sp.stageDisplay || sp.stage) + "<br>" + esc(sp.attribute || "") + (sp.type ? "  ·  " + esc(sp.type) : "") + "</p>" : "<p>Not seen yet.</p>") +
          "<ul class='dex-marks'>" + MARKS.map(function (m) {
            var v = s[m[0]][pick];
            return "<li class='" + (v ? "is-on" : "") + "' style='--c:" + m[2] + "'><i></i>" + m[1] + (m[0] === "b" && v ? " ×" + v : "") + "</li>";
          }).join("") + "</ul></div>";
      } else h += "<p class='dex-hint'>Pick a Digimon to look closer.</p>";
      h += "<h3 class='dex-h'>" + pg.name + " page: " + ps.pts + " / " + ps.max + " marks</h3><div class='daily-bar'><i style='width:" + Math.round(100 * ps.pts / Math.max(1, ps.max)) + "%'></i><em>" + Math.round(100 * ps.pts / Math.max(1, ps.max)) + "%</em></div><ul class='dex-steps'>";
      steps(pg).forEach(function (r) {
        h += "<li class='" + (r.paid ? "is-paid" : "") + "'><span>" + Math.round(r.frac * 100) + "% of marks</span><b>" + r.pay + " DigiCoins</b>" +
          (r.paid ? "<em>Claimed</em>" : (r.ready ? "<button type='button' class='btn dex-claim' data-i='" + r.i + "'>Claim</button>" : "<em>" + Math.max(0, r.need - ps.pts) + " to go</em>")) + "</li>";
      });
      h += "</ul>" + (testing() ? "<p class='daily-note'>Tester mode: the Dex doesn't fill or pay.</p>" : "") + "</div></div>" +
        "<p class='dex-keys'>Q / E: turn the page</p></div>";
      box.innerHTML = h;
      var sc = pg.scale, cells = box.querySelectorAll(".dex-cell");
      for (i = 0; i < cells.length; i++) drawMon(cells[i].querySelector("canvas"), cells[i].getAttribute("data-id"), sc, !s.s[cells[i].getAttribute("data-id")]);
      var big = box.querySelector("#dex-big"); if (big) drawMon(big, pick, sc, !s.s[pick]);
      box.querySelector("#dex-x").addEventListener("click", close);
      Array.prototype.forEach.call(box.querySelectorAll(".dex-tab"), function (b) { b.addEventListener("click", function () { page = +b.getAttribute("data-p"); pick = null; if (D.uiSfx) D.uiSfx("ui"); render(); }); });
      Array.prototype.forEach.call(cells, function (b) { b.addEventListener("click", function () { pick = b.getAttribute("data-id"); if (D.uiSfx) D.uiSfx("ui"); var y = box.querySelector("#dex-grid").scrollTop; render(); box.querySelector("#dex-grid").scrollTop = y; var me = box.querySelector(".dex-cell.is-pick"); if (me) me.focus(); }); });
      Array.prototype.forEach.call(box.querySelectorAll(".dex-claim"), function (b) { b.addEventListener("click", function () { var n = claim(pg.id, +b.getAttribute("data-i")); if (D.uiSfx) D.uiSfx("level"); render(); if (n && D.hubToast) D.hubToast("+" + n + " DigiCoins"); }); });
    }
    render();
    /* sprites can still be loading the first time: paint again once they're in */
    setTimeout(function () { if (box.parentNode) render(); }, 900);
    var f = box.querySelector(".dex-tab.is-on"); if (f) f.focus();
  }

  D.digidex = { open: open, paint: paintChip, mark: mark, claim: claim, steps: steps, pageStats: pageStats, totals: totals, PAGES: PAGES, waiting: waiting, syncLog: syncLog, _reset: function () { st = null; }, _flush: save };
})(typeof window !== "undefined" ? window : this);
