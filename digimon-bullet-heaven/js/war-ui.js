/* Digi Night — the biome war, made visible (17z33, Isaac: "it feels empty, you don't know what's going on").
 *
 *   War map (M, the side meter under the minimap, or Pause > War map): who holds the land round you, the
 *   land that decides the war (the ring round the start), every live front with arrows for the pushes and
 *   how close each is to falling, the lords' lairs (beaten ones crossed out), you and your friends. Beside
 *   it: each biome's share of the land, and your side's own fronts (where it's pushing, where it's under
 *   attack). It doesn't pause the game.
 *
 *   War news (onEvent, from game.js): only what touches YOUR side. Isaac: "I don't want to see every single
 *   thing that's happening". Your side breaking into a neighbour, a neighbour breaking into yours, a border
 *   battle your side is in, your lord or an enemy lord falling. With no side picked (or "just survive"),
 *   no war news at all.
 *
 * Reads what every screen already has: the territory (world.js), the fronts and beaten lords the host sends
 * (game.js D.warHud), your side (turf.js).
 */
(function (global) {
  "use strict";
  var D = (global.DBH = global.DBH || {});
  function $(id) { return document.getElementById(id); }
  function H() { return D.warHud || null; }
  function bname(id) { var h = H(); return h && h.name ? h.name(id) : id; }
  function bcol(id) { var h = H(); return h && h.color ? h.color(id) : "#ffffff"; }
  function poss(id) { var n = bname(id); return n + (/s$/i.test(n) ? "'" : "'s"); }   /* "Ember Crags'", "Freezeland's" */
  function mySide() { var t = D.turf && D.turf.state ? D.turf.state() : null; return t && t.side && !t.free ? t.side : null; }
  function toast(text, cls) { var h = H(); if (h && h.toast) h.toast(text, "is-season is-war" + (cls ? " " + cls : "")); }
  function runTime() { var r = D.getRun ? D.getRun() : null; return r ? r.time || 0 : 0; }
  function span() { var T = (D.sprites && D.sprites.TILE) || 48; return (D.world && D.world.TERR ? D.world.TERR : 8) * T; }

  /* which biomes your side is fighting right now (from the live fronts) */
  function enemiesOf(side) {
    var out = {}, fr = H() ? H().fronts() : [], i, f, def;
    if (!side || !D.world || !D.world.cellOwner) return out;
    for (i = 0; fr && i < fr.length; i++) {
      f = fr[i]; def = D.world.cellOwner(f[0], f[1]);
      if (f[2] === side && def !== side) out[def] = 1;
      if (def === side && f[2] !== side) out[f[2]] = 1;
    }
    return out;
  }

  /* ---------------- war news: your side only ---------------- */
  var lastSaid = -99, lastPair = {}, marks = 0;
  function ping(x, y, col, secs) {
    if (!D.minimap || !D.minimap.mark) return;
    var id = "warui-" + (marks++ % 6);
    D.minimap.mark(id, { x: x, y: y, color: col });
    setTimeout(function () { if (D.minimap) D.minimap.unmark(id); }, (secs || 20) * 1000);
  }
  function say(key, text, cls, gap) {
    var t = runTime();
    if (t - lastSaid < 8) return false;                           /* never two war lines on top of each other */
    if (key && lastPair[key] != null && t - lastPair[key] < (gap || 25)) return false;
    lastSaid = t; if (key) lastPair[key] = t;
    toast(text, cls);
    return true;
  }
  function myId() { var r = D.getRun ? D.getRun() : null; return r ? (r.myId != null ? r.myId : "local") : null; }
  function mine(e) { var id = myId(); return e && e.id != null && id != null && String(e.id) === String(id); }
  var QNAME = { breakFront: "Break the front", hold: "Hold the line", captain: "Take out their captain", lord: "Topple the lord" };
  function questLine(q) {
    if (!q) return "";
    if (q.k === "breakFront") return "Beat " + q.need + " of " + poss(q.foe) + " Digimon at the marked front";
    if (q.k === "hold") return "Stand on the marked border while " + bname(q.foe) + " attacks it";
    if (q.k === "captain") return "A battle with " + bname(q.foe) + " broke out. Beat its captain";
    return "Beat " + poss(q.foe) + " lord at its lair";
  }
  function onEvent(e) {
    var me = mySide(), foes;
    if (!e) return;
    /* your own war: promotions and orders (warplay-sim.js) */
    if (e.type === "war.rank") {
      if (!mine(e)) return;
      lastSaid = -99; say(null, "Promoted: " + e.name + " of " + bname(e.side) + "! " + e.perk, "is-good");
      if (D.uiSfx) D.uiSfx("level");
      return;
    }
    if (e.type === "war.quest") {
      if (!mine(e)) return;
      if (e.st === "offer") { lastSaid = -99; say(null, "New orders from " + bname(me) + ": " + QNAME[e.k] + ". " + questLine(e) + ". Pays " + e.bits + " Bits", ""); if (D.minimap && D.minimap.mark) D.minimap.mark("warq", { x: e.x, y: e.y, color: "#ffd23a", label: "Orders" }); if (D.uiSfx) D.uiSfx("ui"); }
      else if (e.st === "done") { lastSaid = -99; say(null, "Orders done! +" + e.bits + " Bits, +" + e.merit + " war merit", "is-good"); if (D.minimap) D.minimap.unmark("warq"); if (D.uiSfx) D.uiSfx("level"); }
      else if (e.st === "fail") { if (D.minimap) D.minimap.unmark("warq"); if (e.why === "time") { lastSaid = -99; say(null, "The orders ran out of time. More will come", "is-bad"); } }
      else if (e.st === "progress" && e.k === "breakFront") say("qp", QNAME[e.k] + ": " + e.have + " / " + e.need, "", 4);
      return;
    }
    /* the whole world's business (warend-sim.js): who rules the land, and the Last Stand. Everyone hears these */
    if (e.type === "war.dom") {
      var FX = D.WAREND && D.WAREND.fx;
      if (e.side && e.tier) { lastSaid = -99; say(null, bname(e.side) + (e.tier >= 2 ? " rules the land outright! " : " rules the land! ") + ((FX && FX[e.side] && FX[e.side].text) || ""), e.side === me ? "is-good" : ""); }
      else if (e.was) { lastSaid = -99; say(null, bname(e.was) + " no longer rules the land", ""); }
      return;
    }
    if (e.type === "war.finale") {
      if (e.st === "start") {
        lastSaid = -99;
        say(null, "LAST STAND! " + poss(e.foe) + " Warlord rises to stop " + bname(e.side) + " winning everything. " +
          (me === e.side ? "Bring it down!" : me === e.foe ? "Defend your Warlord!" : "Join the fight: everyone who fights it shares the spoils"), me === e.foe ? "is-bad" : "is-good");
        if (D.minimap && D.minimap.mark) D.minimap.mark("finale", { x: e.x, y: e.y, color: "#ff3a6a", label: "Last Stand" });
        if (D.uiSfx) D.uiSfx("base");
      } else {
        if (D.minimap) D.minimap.unmark("finale");
        var gotMine = (e.got || []).some(function (id) { return String(id) === String(myId()); });
        lastSaid = -99;
        say(null, e.st === "won" ? poss(e.foe) + " Warlord is beaten! " + bname(e.foe) + " is caving in" + (gotMine ? ". +" + e.bits + " Bits" : "")
          : bname(e.foe) + " held! Its Warlord withdraws and it surges back" + (gotMine ? ". +" + e.bits + " Bits" : ""), (e.st === "won") === (me !== e.foe) ? "is-good" : "is-bad");
        if (D.uiSfx) D.uiSfx("level");
      }
      return;
    }
    if (!me) return;
    if (e.type === "war.flip") {
      if (e.to === me) { if (say("push:" + e.from, bname(me) + " is breaking into " + bname(e.from) + "!", "is-good")) ping(e.x, e.y, bcol(me), 20); }
      else if (e.from === me) { if (say("hit:" + e.to, bname(e.to) + " is breaking into " + bname(me) + "! Defend your border", "is-bad")) ping(e.x, e.y, bcol(e.to), 25); }
      return;
    }
    if (e.type === "war.skirmish") {
      if (e.a !== me && e.b !== me) return;
      var other = e.a === me ? e.b : e.a;
      if (say("battle:" + other, "Battle at the border: " + bname(me) + " vs " + bname(other) + "!", "", 40)) ping(e.x, e.y, "#ffb040", 40);
      return;
    }
    if (e.type === "war.lord") {
      if (e.side === me) { lastSaid = -99; say(null, "Your lord has fallen! " + poss(me) + " borders are caving in", "is-bad"); ping(e.x, e.y, bcol(me), 30); return; }
      foes = enemiesOf(me);
      if (foes[e.side]) { lastSaid = -99; say(null, poss(e.side) + " lord has fallen! Push into its land now", "is-good"); ping(e.x, e.y, bcol(e.side), 30); }
    }
  }

  /* ---------------- the war map ---------------- */
  var ui = { open: false, el: null, cv: null, side: null, acc: 0, sig: "" };
  function usable() {
    var st = D.getState ? D.getState() : "", r = D.getRun ? D.getRun() : null;
    return !!(r && !r.ended && (st === "playing" || st === "paused") && D.world && D.world.cellOwner);
  }
  function build() {
    if (ui.el) return;
    var el = document.createElement("div");
    el.id = "war-map"; el.hidden = true;
    el.innerHTML = '<div class="wm-card" role="dialog" aria-label="War map">' +
      '<div class="wm-head"><b>War map</b><span id="wm-sub"></span><button type="button" class="wm-x" id="wm-close" aria-label="Close">✕</button></div>' +
      '<div class="wm-body"><canvas id="wm-cv" width="560" height="560"></canvas><div class="wm-side" id="wm-side"></div></div>' +
      '<div class="wm-foot">M to close · the game keeps running · the dashed ring is the land that decides the war</div></div>';
    (document.getElementById("app") || document.body).appendChild(el);
    ui.el = el; ui.cv = $("wm-cv"); ui.side = $("wm-side");
    $("wm-close").addEventListener("click", function () { toggle(false); });
    el.addEventListener("mousedown", function (ev) { if (ev.target === el) toggle(false); });
  }
  function toggle(force) {
    build();
    ui.open = force != null ? !!force : !ui.open;
    if (!usable()) ui.open = false;
    ui.el.hidden = !ui.open;
    if (ui.open) { ui.acc = 99; paint(); if (D.uiSfx) D.uiSfx("ui"); }
  }
  /* the cells to show: the land that decides the war, and wherever any tamer is, with a margin */
  function region() {
    var R = (D.TURF && D.TURF.radius) || 12, sp = span(), r = D.getRun ? D.getRun() : null, x0 = -R - 2, x1 = R + 2, y0 = -R - 2, y1 = R + 2, pts = [], i, cx, cy, n, mid;
    if (r) { pts.push([r.x, r.y]); for (i = 0; i < (r.others || []).length; i++) if (r.others[i].hasTamer !== false) pts.push([r.others[i].x, r.others[i].y]); }
    for (i = 0; i < pts.length; i++) {
      cx = Math.floor(pts[i][0] / sp); cy = Math.floor(pts[i][1] / sp);
      x0 = Math.min(x0, cx - 6); x1 = Math.max(x1, cx + 6); y0 = Math.min(y0, cy - 6); y1 = Math.max(y1, cy + 6);
    }
    n = Math.max(x1 - x0, y1 - y0) + 1;
    if (n > 60) {                                                   /* friends far apart: centre on you */
      n = 60; mid = r ? [Math.floor(r.x / sp), Math.floor(r.y / sp)] : [0, 0];
      x0 = mid[0] - 30; y0 = mid[1] - 30;
    } else { x0 -= Math.floor((n - (x1 - x0 + 1)) / 2); y0 -= Math.floor((n - (y1 - y0 + 1)) / 2); }
    return { x0: x0, y0: y0, n: n };
  }
  function shade(hex, k) {
    var h = hex.replace("#", ""), r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return "rgb(" + Math.round(r * k) + "," + Math.round(g * k) + "," + Math.round(b * k) + ")";
  }
  function paint() {
    if (!ui.open || !ui.cv) return;
    var c = ui.cv.getContext("2d"), W = ui.cv.width, rg = region(), cs = W / rg.n, me = mySide(), w = D.world, sp = span();
    var fr = H() ? H().fronts() : [], down = {}, i, x, y, o, f, k, def, cx, cy, px, py, t = runTime(), r = D.getRun ? D.getRun() : null;
    (H() ? H().lordsDown() || [] : []).forEach(function (key) { down[key] = 1; });
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    c.fillStyle = "#0b0e18"; c.fillRect(0, 0, W, W);
    /* the land, cell by cell: your side bright, the rest dimmed */
    for (y = 0; y < rg.n; y++) for (x = 0; x < rg.n; x++) {
      o = w.cellOwner(rg.x0 + x, rg.y0 + y);
      c.fillStyle = o === me ? bcol(o) : shade(bcol(o), me ? 0.42 : 0.6);
      c.fillRect(Math.floor(x * cs), Math.floor(y * cs), Math.ceil(cs), Math.ceil(cs));
    }
    /* thin borders between different holders */
    c.fillStyle = "rgba(0,0,0,0.55)";
    for (y = 0; y < rg.n; y++) for (x = 0; x < rg.n; x++) {
      o = w.cellOwner(rg.x0 + x, rg.y0 + y);
      if (x + 1 < rg.n && w.cellOwner(rg.x0 + x + 1, rg.y0 + y) !== o) c.fillRect(Math.floor((x + 1) * cs) - 1, Math.floor(y * cs), 2, Math.ceil(cs));
      if (y + 1 < rg.n && w.cellOwner(rg.x0 + x, rg.y0 + y + 1) !== o) c.fillRect(Math.floor(x * cs), Math.floor((y + 1) * cs) - 1, Math.ceil(cs), 2);
    }
    /* the land that decides the war */
    var R = (D.TURF && D.TURF.radius) || 12, ox = (-rg.x0 + 0.5) * cs, oy = (-rg.y0 + 0.5) * cs;
    c.save(); c.setLineDash([6, 5]); c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 2; c.beginPath(); c.arc(ox, oy, (R + 0.5) * cs, 0, Math.PI * 2); c.stroke(); c.restore();
    /* fronts: the edge lit in the attacker's colour, an arrow for every real push, brighter as the cell is about to fall */
    var NB = [[1, 0], [-1, 0], [0, 1], [0, -1]], pulse = 0.65 + 0.35 * Math.sin(t * 5);
    for (i = 0; fr && i < fr.length; i++) {
      f = fr[i]; cx = f[0] - rg.x0; cy = f[1] - rg.y0;
      if (cx < -1 || cy < -1 || cx > rg.n || cy > rg.n) continue;
      def = w.cellOwner(f[0], f[1]);
      var p = f[3] / 100, mine = f[2] === me || def === me;
      for (k = 0; k < 4; k++) {
        if (w.cellOwner(f[0] + NB[k][0], f[1] + NB[k][1]) !== f[2]) continue;
        px = (cx + 0.5 + NB[k][0] * 0.5) * cs; py = (cy + 0.5 + NB[k][1] * 0.5) * cs;
        c.fillStyle = f[2] === me ? "#ffffff" : bcol(f[2]); c.globalAlpha = (mine ? 0.75 : 0.45) + 0.25 * pulse * p;
        if (NB[k][1]) c.fillRect(px - cs / 2, py - 2, cs, 4); else c.fillRect(px - 2, py - cs / 2, 4, cs);
        /* the push: an arrow from the attacker's cell into this one */
        if (p >= 0.2) {
          var ax = (cx + 0.5 + NB[k][0] * 0.62) * cs, ay = (cy + 0.5 + NB[k][1] * 0.62) * cs, dx = -NB[k][0], dy = -NB[k][1], L = cs * (0.35 + 0.45 * p);
          c.globalAlpha = mine ? 1 : 0.6;
          c.strokeStyle = "#000000"; c.lineWidth = 4; arrow(c, ax, ay, dx, dy, L, cs);
          c.strokeStyle = f[2] === me ? "#ffffff" : (def === me ? "#ff5a4a" : bcol(f[2])); c.lineWidth = 2; arrow(c, ax, ay, dx, dy, L, cs);
        }
      }
      c.globalAlpha = 1;
    }
    /* lords' lairs: a crown in the colour of whoever holds it now; crossed out once beaten */
    if (w.lairsNear) {
      var cxm = (rg.x0 + rg.n / 2) * sp, cym = (rg.y0 + rg.n / 2) * sp, lairs = w.lairsNear(cxm, cym, rg.n * sp * 0.75);
      for (i = 0; i < lairs.length; i++) {
        px = (lairs[i].x / sp - rg.x0) * cs; py = (lairs[i].y / sp - rg.y0) * cs;
        if (px < 0 || py < 0 || px > W || py > W) continue;
        crown(c, px, py, down[lairs[i].key] ? "#6a6f80" : bcol(lairs[i].biome), !!down[lairs[i].key]);
      }
    }
    /* the Last Stand */
    var fin = r && r.fin;
    if (fin) { px = (fin.x / sp - rg.x0) * cs; py = (fin.y / sp - rg.y0) * cs; c.fillStyle = "#ff3a6a"; c.globalAlpha = 0.35 + 0.35 * pulse; c.beginPath(); c.arc(px, py, cs * 1.4, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; crown(c, px, py, bcol(fin.foe), false); }
    /* your orders: a gold ring where they send you */
    var wq = r && r.war && r.war.q;
    if (wq) {
      px = (wq.x / sp - rg.x0) * cs; py = (wq.y / sp - rg.y0) * cs;
      c.strokeStyle = "#000000"; c.lineWidth = 5; c.beginPath(); c.arc(px, py, Math.max(8, cs * 0.6) + pulse * 3, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "#ffd23a"; c.lineWidth = 3; c.beginPath(); c.arc(px, py, Math.max(8, cs * 0.6) + pulse * 3, 0, Math.PI * 2); c.stroke();
    }
    /* the start, then everybody */
    c.fillStyle = "#ffffff"; c.fillRect(ox - 3, oy - 3, 6, 6); c.fillStyle = "#0b0e18"; c.fillRect(ox - 1, oy - 1, 2, 2);
    for (i = 0; r && i < (r.others || []).length; i++) {
      o = r.others[i]; if (o.hasTamer === false) continue;
      dot(c, (o.x / sp - rg.x0) * cs, (o.y / sp - rg.y0) * cs, "#7cf0c0", o.name || "Friend");
    }
    if (r) dot(c, (r.x / sp - rg.x0) * cs, (r.y / sp - rg.y0) * cs, "#ffe14a", "You");
    paintSide(fr, me);
  }
  function arrow(c, x, y, dx, dy, L, cs) {
    var ex = x + dx * L, ey = y + dy * L, hx = -dy, hy = dx, hs = Math.max(4, cs * 0.22);
    c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey);
    c.moveTo(ex, ey); c.lineTo(ex - dx * hs + hx * hs * 0.7, ey - dy * hs + hy * hs * 0.7);
    c.moveTo(ex, ey); c.lineTo(ex - dx * hs - hx * hs * 0.7, ey - dy * hs - hy * hs * 0.7);
    c.stroke();
  }
  function crown(c, x, y, col, dead) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = "#000000"; c.fillRect(x - 7, y - 6, 14, 11);
    c.fillStyle = col; c.fillRect(x - 6, y - 1, 12, 5); c.fillRect(x - 6, y - 5, 2, 4); c.fillRect(x - 1, y - 5, 2, 4); c.fillRect(x + 4, y - 5, 2, 4);
    if (dead) { c.strokeStyle = "#ff5a4a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 7, y - 6); c.lineTo(x + 7, y + 5); c.moveTo(x + 7, y - 6); c.lineTo(x - 7, y + 5); c.stroke(); }
  }
  function dot(c, x, y, col, label) {
    c.fillStyle = "#000000"; c.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 10);
    c.fillStyle = col; c.fillRect(Math.round(x) - 4, Math.round(y) - 4, 8, 8);
    c.font = "bold 11px system-ui, sans-serif"; c.textAlign = "center";
    c.lineWidth = 3; c.strokeStyle = "#000000"; c.strokeText(label, Math.round(x), Math.round(y) - 8);
    c.fillStyle = col; c.fillText(label, Math.round(x), Math.round(y) - 8);
  }
  /* the side panel: each biome's share of the land that decides the war, and your side's fronts */
  function paintSide(fr, me) {
    var cen = D.turf && D.turf.census ? D.turf.census() : null, list = [], k, html = "", win = (D.TURF && D.TURF.win) || 0.5, i, f, def, fronts = {}, sh, seas;
    if (cen) for (k in cen.by) list.push([k, cen.by[k] / cen.total]);
    list.sort(function (a, b) { return b[1] - a[1]; });
    html += '<div class="wm-h">The land that decides the war</div>';
    for (i = 0; i < list.length; i++) {
      sh = list[i][1];
      html += '<div class="wm-row' + (list[i][0] === me ? " is-me" : "") + '"><i style="background:' + bcol(list[i][0]) + '"></i><b>' + bname(list[i][0]) + (list[i][0] === me ? " <em>your side</em>" : "") + '</b><u>' + Math.round(sh * 100) + '%</u>' +
        '<span class="wm-bar"><span style="width:' + Math.min(100, Math.round(sh / win * 100)) + '%;background:' + bcol(list[i][0]) + '"></span></span></div>';
    }
    html += '<div class="wm-note">' + Math.round(win * 100) + '% of it wins the war</div>';
    if (me) {
      for (i = 0; fr && i < fr.length; i++) {
        f = fr[i]; def = D.world.cellOwner(f[0], f[1]);
        if (f[2] === me && def !== me) { k = "a:" + def; fronts[k] = fronts[k] || { att: true, foe: def, n: 0, p: 0 }; fronts[k].n++; fronts[k].p = Math.max(fronts[k].p, f[3]); }
        else if (def === me && f[2] !== me) { k = "d:" + f[2]; fronts[k] = fronts[k] || { att: false, foe: f[2], n: 0, p: 0 }; fronts[k].n++; fronts[k].p = Math.max(fronts[k].p, f[3]); }
      }
      var fl = Object.keys(fronts).map(function (q) { return fronts[q]; }).sort(function (a, b) { return b.p - a.p; });
      html += '<div class="wm-h">' + poss(me) + " fronts</div>";
      if (!fl.length) html += '<div class="wm-note">Quiet for now. Fronts flare up where your side meets another, near you or a friend.</div>';
      for (i = 0; i < Math.min(6, fl.length); i++) {
        f = fl[i];
        html += '<div class="wm-front ' + (f.att ? "is-att" : "is-def") + '"><i style="background:' + bcol(f.foe) + '"></i>' + "<span>" + (f.att ? "Pushing into " : "Under attack by ") + "<b>" + bname(f.foe) + "</b></span><u>" + f.p + "%</u></div>";
      }
    } else {
      html += '<div class="wm-note">' + (D.turf && D.turf.state && D.turf.state() && D.turf.state().free ? "You're a free agent: no side, no war news." : "No side yet. Pick one from the pause menu (Your side), or win a biome over by fighting its enemies.") + '</div>';
    }
    seas = D.seasons && D.seasons.info ? D.seasons.info(runTime()) : null;
    var rr = D.getRun ? D.getRun() : null, dom = rr && rr.dom, FXT = dom && D.WAREND && D.WAREND.fx[dom.side];
    $("wm-sub").textContent = (seas ? (seas.label || "") : "") + (dom ? "  ·  " + bname(dom.side) + (dom.tier >= 2 ? " rules outright: " : " rules: ") + ((FXT && FXT.text) || "") : "  ·  Nobody rules the land yet");
    if (html !== ui.sig) { ui.sig = html; ui.side.innerHTML = html; }
  }
  /* ---------------- rank and orders, under the side meter ---------------- */
  var box = null, boxSig = "", boxAcc = 0;
  var ARROWS = ["\u2192", "\u2198", "\u2193", "\u2199", "\u2190", "\u2196", "\u2191", "\u2197"];
  function clock(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + (t % 60 < 10 ? "0" : "") + (t % 60); }
  var finBox = null, finSig = "";
  function paintFinale() {
    var r = D.getRun ? D.getRun() : null, st = D.getState ? D.getState() : "", F = r && r.fin, me = mySide(), html, d, a;
    if (!finBox) {
      var side = $("hud-side"); if (!side || !side.parentNode) return;
      finBox = document.createElement("div"); finBox.id = "hud-finale"; finBox.className = "side-box fin-box"; finBox.hidden = true;
      side.parentNode.insertBefore(finBox, side);
    }
    if (!F || !r || (st !== "playing" && st !== "paused")) { if (!finBox.hidden) finBox.hidden = true; finSig = ""; return; }
    d = Math.sqrt((F.x - r.x) * (F.x - r.x) + (F.y - r.y) * (F.y - r.y)); a = Math.atan2(F.y - r.y, F.x - r.x);
    html = '<div class="fin-head">\u2694 Last Stand <u>' + clock(F.left) + '</u></div>' +
      '<small>' + poss(F.foe) + " Warlord vs " + bname(F.side) + (me === F.side ? ": bring it down" : me === F.foe ? ": defend it" : "") + '</small>' +
      '<span class="side-bar"><span style="width:' + F.hp + '%;background:' + bcol(F.foe) + '"></span></span>' +
      '<div class="warq-where">' + (d < 500 ? "It's here!" : ARROWS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8] + " " + Math.round(d / 48) + " tiles") + '</div>';
    if (html !== finSig) { finSig = html; finBox.innerHTML = html; }
    if (finBox.hidden) finBox.hidden = false;
  }
  function paintBox() {
    var r = D.getRun ? D.getRun() : null, st = D.getState ? D.getState() : "", w = r && r.war, me = mySide(), R = D.WARPLAY && D.WARPLAY.ranks, html, q, nx, pct, d, a, dir;
    if (!box) {
      var side = $("hud-side");
      if (!side || !side.parentNode) return;
      box = document.createElement("div"); box.id = "hud-warq"; box.className = "side-box warq-box"; box.hidden = true;
      side.parentNode.insertBefore(box, side.nextSibling);
      box.addEventListener("click", function () { toggle(); });
    }
    if (!r || !w || !me || !R || (st !== "playing" && st !== "paused")) { if (!box.hidden) box.hidden = true; boxSig = ""; return; }
    nx = R[w.r + 1]; pct = nx ? Math.max(0, Math.min(100, Math.round((w.m - R[w.r].at) / (nx.at - R[w.r].at) * 100))) : 100;
    html = '<div class="warq-rank"><b>' + R[w.r].name + '</b><span>' + w.m + ' merit' + (nx ? " · " + nx.name + " at " + nx.at : " · top rank") + '</span></div>' +
      '<span class="side-bar"><span style="width:' + pct + '%;background:#ffd23a"></span></span>';
    q = w.q;
    if (q) {
      d = Math.sqrt((q.x - r.x) * (q.x - r.x) + (q.y - r.y) * (q.y - r.y));
      a = Math.atan2(q.y - r.y, q.x - r.x); dir = ARROWS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8];
      html += '<div class="warq-order"><div class="warq-title">\u2691 ' + QNAME[q.k] + '<u>' + clock(q.left) + '</u></div>' +
        '<small>' + questLine(q) + '</small>' +
        (q.need ? '<div class="warq-prog"><span style="width:' + Math.round(q.have / q.need * 100) + '%"></span><i>' + q.have + " / " + q.need + (q.k === "hold" ? " s" : "") + '</i></div>' : "") +
        '<div class="warq-where">' + (d < 380 && q.k !== "lord" ? (q.k === "hold" ? (q.here ? "Holding! Stay here" : "You're here") : "You're here") : dir + " " + Math.round(d / 48) + " tiles") + '</div></div>';
    } else html += '<small class="warq-none">No orders right now. ' + bname(me) + ' will send some soon.</small>';
    if (html !== boxSig) { boxSig = html; box.innerHTML = html; }
    if (box.hidden) box.hidden = false;
  }
  /* the War Standard's icon, in your side's colour (shop and bag) */
  function stdIcon() {
    var c = document.createElement("canvas"), g, col = mySide() ? bcol(mySide()) : "#ffd23a", j, r;
    c.width = 28; c.height = 28; g = c.getContext("2d");
    g.fillStyle = "#1a120a"; g.fillRect(6, 2, 4, 25); g.fillStyle = "#7a5432"; g.fillRect(7, 3, 2, 23);
    g.fillStyle = "#ffd23a"; g.fillRect(5, 1, 6, 2);
    for (j = 0; j < 7; j++) for (r = 0; r < 4; r++) {
      if (j === 6 && (r === 1 || r === 2)) continue;
      var y = 5 + r * 2 + (j > 3 ? 1 : 0);
      g.fillStyle = "#1a120a"; g.fillRect(9 + j * 2 - 1, y - 1, 4, 4);
    }
    for (j = 0; j < 7; j++) for (r = 0; r < 4; r++) {
      if (j === 6 && (r === 1 || r === 2)) continue;
      g.fillStyle = r === 3 ? "rgba(0,0,0,0.35)" : col; g.fillRect(9 + j * 2, 5 + r * 2 + (j > 3 ? 1 : 0), 2, 2);
      if (r === 3) { g.globalAlpha = 0.6; g.fillStyle = col; g.fillRect(9 + j * 2, 5 + r * 2 + (j > 3 ? 1 : 0), 2, 2); g.globalAlpha = 1; }
    }
    g.fillStyle = "#ffffff"; g.fillRect(13, 7, 2, 2); g.fillRect(12, 9, 4, 1);
    return c;
  }
  if (D.sprites && D.sprites.getIcon) { var getIcon0 = D.sprites.getIcon; D.sprites.getIcon = function (n) { return n === "warStandard" ? stdIcon() : getIcon0(n); }; }

  /* every frame (game.js) */
  function tick(dt) {
    boxAcc += dt || 0;
    if (boxAcc >= 0.25) { boxAcc = 0; paintBox(); paintFinale(); }
    if (!ui.open) return;
    if (!usable()) { toggle(false); return; }
    ui.acc += dt || 0;
    if (ui.acc >= 0.25) { ui.acc = 0; paint(); }
  }
  window.addEventListener("keydown", function (ev) {
    if (ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName || "")) return;
    if (ev.key === "m" || (ev.key === "M" && !ev.shiftKey)) { if (!usable() && !ui.open) return; toggle(); ev.preventDefault(); }
    else if (ev.key === "Escape" && ui.open) { toggle(false); ev.preventDefault(); ev.stopImmediatePropagation(); }
  }, true);

  D.warUi = { onEvent: onEvent, toggle: toggle, tick: tick, isOpen: function () { return ui.open; }, enemiesOf: enemiesOf };
})(typeof window !== "undefined" ? window : this);
