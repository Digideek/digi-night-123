/* Slime Time — the biome war, made visible (17z33, Isaac: "it feels empty, you don't know what's going on").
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
  /* 17z33: a war sound, now or a moment from now; always true so it can sit in a condition */
  function sfxw(name, later) { try { if (D.audio && D.audio.sfx) { if (later) setTimeout(function () { D.audio.sfx(name); }, later * 1000); else D.audio.sfx(name); } } catch (e) {} return true; }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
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
    if (q.k === "breakFront") return "Beat " + q.need + " of " + poss(q.foe) + " slimes at the marked front";
    if (q.k === "hold") return "Stand on the marked border while " + bname(q.foe) + " attacks it";
    if (q.k === "captain") return "A battle with " + bname(q.foe) + " broke out. Beat its captain";
    return "Beat " + poss(q.foe) + " lord at its lair";
  }
  function onEvent(e) {
    if (D.biomeInfoOff && D.biomeInfoOff()) return true;      /* 17z33: no war news in Night Siege */
    var me = mySide(), foes;
    if (!e) return;
    /* 17z33: raids, outposts and caravans (warfront-sim.js): your side's only */
    if (e.type === "war.raid" && me && (e.side === me || e.from === me)) {
      var mine2 = e.side === me;
      if (e.st === "start") { toast(mine2 ? "RAID! " + bname(e.from) + " has landed deep in your land. Drive them out within " + e.secs + " s or the land is theirs!" : bname(me) + " is raiding " + poss(e.side) + " land!", mine2 ? "is-bad" : "is-good"); ping(e.x, e.y, mine2 ? "#ff4a3a" : bcol(me), e.secs || 50); if (mine2 && D.audio && D.audio.sfx) D.audio.sfx("alarm"); }
      else if (e.st === "won") toast(mine2 ? "Raid driven off! " + poss(me) + " land holds." : poss(me) + " raid was beaten back.", mine2 ? "is-good" : "is-bad");
      else if (e.st === "lost") toast(mine2 ? "The raiders held on: " + bname(e.from) + " took " + e.cells + " patch" + (e.cells === 1 ? "" : "es") + " of your land." : poss(me) + " raiders took " + e.cells + " patch" + (e.cells === 1 ? "" : "es") + " of " + poss(e.side) + " land!", mine2 ? "is-bad" : "is-good");
      return;
    }
    if (e.type === "war.post" && me) {
      if (e.st === "new" && e.side !== me) { say("post", "An enemy outpost: " + bname(e.side) + " has a camp on the border near you. Beat its guards and stand in it to take it.", "", 40); ping(e.x, e.y, bcol(e.side), 25); }
      else if (e.st === "taken" && e.side === me && sfxw("roll") && sfxw("horn", 0.45)) toast("Outpost taken! The ground round it is " + poss(me) + " now, and your side pushes harder from it.", "is-good");
      else if (e.st === "taken" && e.from === me) toast(bname(e.side) + " took one of " + poss(me) + " outposts!", "is-bad");
      return;
    }
    if (e.type === "war.caravan" && me) {
      if (e.st === "go") { if (e.side === me) say("car", "A " + bname(me) + " supply caravan is setting out near you. See it through: your side pushes harder if it gets there.", "is-good", 30); else say("car", "A " + bname(e.side) + " supply caravan is passing near you. Stop it!", "", 30); ping(e.x, e.y, bcol(e.side), 30); }
      else if (e.st === "in") { if (e.side === me && sfxw("horn")) toast("Supplies in! " + bname(me) + " pushes harder for " + Math.round((e.secs || 120) / 60) + " minutes.", "is-good"); else say("carin", bname(e.side) + " got its supplies through: it pushes harder for a while.", "is-bad", 30); }
      else if (e.st === "lost") { if (e.side === me) toast("Your side's caravan was stopped.", "is-bad"); else toast(bname(e.side) + " caravan stopped!", "is-good"); }
      return;
    }
    /* your own war: promotions and orders (warplay-sim.js) */
    if (e.type === "war.rank") {
      if (!mine(e)) return;
      lastSaid = -99; say(null, "Promoted: " + e.name + " of " + bname(e.side) + "! " + e.perk, "is-good");
      if (D.uiSfx) D.uiSfx("level");
      return;
    }
    if (e.type === "war.quest") {
      if (!mine(e)) return;
      if (e.st === "offer") { lastSaid = -99; say(null, "New orders from " + bname(me) + ": " + QNAME[e.k] + ". " + questLine(e) + ". Pays " + e.bits + " Drops", ""); if (D.minimap && D.minimap.mark) D.minimap.mark("warq", { x: e.x, y: e.y, color: "#ffd23a", label: "Orders" }); if (D.uiSfx) D.uiSfx("ui"); }
      else if (e.st === "done") { lastSaid = -99; say(null, "Orders done! +" + e.bits + " Drops, +" + e.merit + " war merit", "is-good"); if (D.minimap) D.minimap.unmark("warq"); if (D.uiSfx) D.uiSfx("level"); }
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
        say(null, e.st === "won" ? poss(e.foe) + " Warlord is beaten! " + bname(e.foe) + " is caving in" + (gotMine ? ". +" + e.bits + " Drops" : "")
          : bname(e.foe) + " held! Its Warlord withdraws and it surges back" + (gotMine ? ". +" + e.bits + " Drops" : ""), (e.st === "won") === (me !== e.foe) ? "is-good" : "is-bad");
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
    return !!(r && !r.ended && (st === "playing" || st === "paused") && D.world && D.world.cellOwner && !(D.biomeInfoOff && D.biomeInfoOff()));
  }
  function build() {
    if (ui.el) return;
    var el = document.createElement("div");
    el.id = "war-map"; el.hidden = true;
    el.innerHTML = '<div class="wm-card" role="dialog" aria-label="War map">' +
      '<div class="wm-head"><b>War map</b><span id="wm-sub"></span><button type="button" class="wm-x" id="wm-close" aria-label="Close">✕</button></div>' +
      '<div class="wm-body"><div class="wm-frame"><canvas id="wm-cv" width="720" height="720"></canvas></div><div class="wm-side" id="wm-side"></div></div>' +
      '<div class="wm-foot"><span class="wm-key"><i class="k-you"></i>You</span><span class="wm-key"><i class="k-friend"></i>Friends</span><span class="wm-key"><i class="k-start"></i>Start</span>' +
      '<span class="wm-key"><i class="k-lord"></i>Lord\'s lair</span><span class="wm-key"><i class="k-ring"></i>Land that decides the war</span><span class="wm-key"><i class="k-push"></i>A push</span><span class="wm-key"><i class="k-post"></i>Outpost</span><span class="wm-key"><i class="k-car"></i>Caravan</span><span class="wm-key"><i class="k-raid">\u2716</i>Raid</span>' +
      '<span class="wm-keys-r">M to close · the game keeps running</span></div></div>';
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
  /* the cells to show: the land that decides the war, and wherever any keeper is, with a margin */
  function region() {
    var R = (D.TURF && D.TURF.radius) || 12, sp = span(), r = D.getRun ? D.getRun() : null, x0 = -R - 2, x1 = R + 2, y0 = -R - 2, y1 = R + 2, pts = [], i, cx, cy, n, mid;
    if (r) { pts.push([r.x, r.y]); for (i = 0; i < (r.others || []).length; i++) if (r.others[i].hasKeeper !== false) pts.push([r.others[i].x, r.others[i].y]); }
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
    /* 17z33: the real land (rivers, lakes, cliffs, paths, lava, ice), tinted by whoever holds it */
    var owners = [], cnt = {};
    for (y = 0; y < rg.n; y++) for (x = 0; x < rg.n; x++) { o = w.cellOwner(rg.x0 + x, rg.y0 + y); owners.push(o); cnt[o] = (cnt[o] || 0) + 1; }
    var lay = terrainLayer(rg, owners, me);
    if (lay) c.drawImage(lay, 0, 0, W, W);
    /* borders between holders: a dark line with a light edge on your side */
    for (y = 0; y < rg.n; y++) for (x = 0; x < rg.n; x++) {
      o = owners[y * rg.n + x];
      if (x + 1 < rg.n && owners[y * rg.n + x + 1] !== o) { c.fillStyle = "rgba(0,0,0,0.7)"; c.fillRect(Math.round((x + 1) * cs) - 1, Math.floor(y * cs), 3, Math.ceil(cs)); }
      if (y + 1 < rg.n && owners[(y + 1) * rg.n + x] !== o) { c.fillStyle = "rgba(0,0,0,0.7)"; c.fillRect(Math.floor(x * cs), Math.round((y + 1) * cs) - 1, Math.ceil(cs), 3); }
    }
    /* a soft dark edge round the map */
    var vg = c.createRadialGradient(W / 2, W / 2, W * 0.36, W / 2, W / 2, W * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)");
    c.fillStyle = vg; c.fillRect(0, 0, W, W);
    /* each biome's name across its land */
    var keep = [], RR = (D.TURF && D.TURF.radius) || 12, sx0 = (-rg.x0 + 0.5) * cs, sy0 = (-rg.y0 + 0.5) * cs;
    keep.push([sx0 - 22, sy0 - 24, sx0 + 22, sy0 + 20]);                                    /* the start flag */
    if (r) { var yx = (r.x / sp - rg.x0) * cs, yy = (r.y / sp - rg.y0) * cs; keep.push([yx - 24, yy - 44, yx + 24, yy + 16]); }   /* your pin */
    labels(c, rg, owners, cnt, cs, me, keep);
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
        crown(c, px, py, down[lairs[i].key] ? "#6a6f80" : bcol(lairs[i].biome), !!down[lairs[i].key], 1.7);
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
    /* 17z33: outposts, caravans and raids (warfront-sim.js) */
    var WF = r && r.wf;
    if (WF) {
      (WF.o || []).forEach(function (o) { var px2 = (o[0] / sp - rg.x0) * cs, py2 = (o[1] / sp - rg.y0) * cs; fort(c, px2, py2, bcol(o[2]), o[2] === me); });
      (WF.c || []).forEach(function (k) {
        var px2 = (k[0] / sp - rg.x0) * cs, py2 = (k[1] / sp - rg.y0) * cs, tx2 = (k[3] / sp - rg.x0) * cs, ty2 = (k[4] / sp - rg.y0) * cs;
        c.save(); c.setLineDash([4, 4]); c.strokeStyle = bcol(k[2]); c.lineWidth = 2; c.beginPath(); c.moveTo(px2, py2); c.lineTo(tx2, ty2); c.stroke(); c.restore();
        c.fillStyle = "#000"; c.fillRect(px2 - 7, py2 - 6, 14, 11); c.fillStyle = "#b8844a"; c.fillRect(px2 - 6, py2 - 5, 12, 7); c.fillStyle = bcol(k[2]); c.fillRect(px2 - 6, py2 - 5, 12, 2);
        c.fillStyle = "#000"; c.beginPath(); c.arc(px2 - 3, py2 + 4, 2.5, 0, 7); c.arc(px2 + 3, py2 + 4, 2.5, 0, 7); c.fill();
      });
      (WF.r || []).forEach(function (q) {
        var px2 = (q[0] / sp - rg.x0) * cs, py2 = (q[1] / sp - rg.y0) * cs;
        c.save(); c.globalAlpha = 0.5 + 0.5 * pulse; c.strokeStyle = "#000"; c.lineWidth = 6; c.beginPath(); c.moveTo(px2 - 8, py2 - 8); c.lineTo(px2 + 8, py2 + 8); c.moveTo(px2 + 8, py2 - 8); c.lineTo(px2 - 8, py2 + 8); c.stroke();
        c.strokeStyle = q[2] === me ? "#ff4a3a" : bcol(q[3]); c.lineWidth = 3; c.stroke(); c.restore();
      });
    }
    /* 17z33: the rival, once it has taken a side */
    var RV = r && r.rival;
    if (RV && RV.side && RV.x != null) { var rx = (RV.x / sp - rg.x0) * cs, ry = (RV.y / sp - rg.y0) * cs; if (rx > 0 && ry > 0 && rx < W && ry < W) dot(c, rx, ry, "#ff9ad0", RV.name + " (rival)"); }
    /* the start, then everybody */
    flag(c, ox, oy);
    for (i = 0; r && i < (r.others || []).length; i++) {
      o = r.others[i]; if (o.hasKeeper === false) continue;
      dot(c, (o.x / sp - rg.x0) * cs, (o.y / sp - rg.y0) * cs, "#7cf0c0", o.name || "Friend");
    }
    if (r) pin(c, (r.x / sp - rg.x0) * cs, (r.y / sp - rg.y0) * cs, "#ffe14a", "You", pulse);
    compass(c, W - 34, 34);
    paintSide(fr, me);
  }
  function arrow(c, x, y, dx, dy, L, cs) {
    var ex = x + dx * L, ey = y + dy * L, hx = -dy, hy = dx, hs = Math.max(4, cs * 0.22);
    c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey);
    c.moveTo(ex, ey); c.lineTo(ex - dx * hs + hx * hs * 0.7, ey - dy * hs + hy * hs * 0.7);
    c.moveTo(ex, ey); c.lineTo(ex - dx * hs - hx * hs * 0.7, ey - dy * hs - hy * hs * 0.7);
    c.stroke();
  }
  function crown(c, x, y, col, dead, sc) {
    x = Math.round(x); y = Math.round(y);
    if (sc && sc !== 1) { c.save(); c.translate(x, y); c.scale(sc, sc); crown(c, 0, 0, col, dead, 1); c.restore(); return; }
    c.fillStyle = "#000000"; c.fillRect(x - 7, y - 6, 14, 11);
    c.fillStyle = col; c.fillRect(x - 6, y - 1, 12, 5); c.fillRect(x - 6, y - 5, 2, 4); c.fillRect(x - 1, y - 5, 2, 4); c.fillRect(x + 4, y - 5, 2, 4);
    if (dead) { c.strokeStyle = "#ff5a4a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 7, y - 6); c.lineTo(x + 7, y + 5); c.moveTo(x + 7, y - 6); c.lineTo(x - 7, y + 5); c.stroke(); }
  }
  /* ---- 17z33: the map's land and markings ---- */
  var rgbMemo = {};
  function rgbOf(hex) {
    var v = rgbMemo[hex]; if (v) return v;
    var h = String(hex || "#888888").replace("#", ""); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    v = rgbMemo[hex] = [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0, parseInt(h.substr(4, 2), 16) || 0];
    return v;
  }
  /* what each tile is, read once per view (and again when the ice changes): 0 grass 1 path 2 water 3 cliff 4 lava 5 ice */
  function readLand(rg) {
    var w = D.world, T = w.TERR || 8, step = rg.n > 36 ? 2 : 1, N = Math.floor(rg.n * T / step), key = rg.x0 + "," + rg.y0 + "," + rg.n + "," + (w.getSeed ? w.getSeed() : 0) + "," + (w.iceVersion ? w.iceVersion() : 0);
    if (ui.land && ui.land.key === key) return ui.land;
    var m = new Uint8Array(N * N), M = w.MAT || { GRASS: 0, PATH: 1, WATER: 2, CLIFF: 3 }, TL = w.TILE ? w.TILE() : 48, x, y, tx, ty, v, b;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      tx = rg.x0 * T + x * step; ty = rg.y0 * T + y * step;
      v = w.materialAt(tx, ty);
      if (v === M.WATER) {
        b = w.biomeAt ? w.biomeAt((tx + 0.5) * TL, (ty + 0.5) * TL) : null;
        v = b && b.solidWater ? 4 : (w.isFrozenTile && w.isFrozenTile(tx, ty) ? 5 : 2);
      } else v = v === M.PATH ? 1 : (v === M.CLIFF ? 3 : 0);
      m[y * N + x] = v;
    }
    ui.land = { key: key, N: N, m: m, step: step, T: T };
    return ui.land;
  }
  function terrainLayer(rg, owners, me) {
    var w = D.world;
    if (!w || !w.materialAt) return null;
    var L = readLand(rg), N = L.N, per = L.T / L.step, cv = ui.tcv, g, img, d, x, y, i, j, o, oc, k, v, r, gg, bb, up, dn, sh, hsh, shore;
    if (!cv) { cv = ui.tcv = document.createElement("canvas"); }
    var tsig = L.key + "|" + me + "|" + owners.join(",");          /* only re-tinted when a border moves */
    if (ui.tsig === tsig && cv.width === N) return cv;
    ui.tsig = tsig;
    if (cv.width !== N) { cv.width = N; cv.height = N; }
    g = cv.getContext("2d"); img = g.createImageData(N, N); d = img.data;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      i = y * N + x; v = L.m[i];
      o = owners[Math.floor(y / per) * rg.n + Math.floor(x / per)];
      oc = rgbOf(bcol(o)); k = o === me ? 1 : (me ? 0.58 : 0.74);
      hsh = ((x * 73856093) ^ (y * 19349663)) >>> 0; sh = 0.94 + ((hsh >>> 5) % 7) * 0.016;      /* a little grain */
      if (v === 2 || v === 4 || v === 5) {
        shore = (x > 0 && L.m[i - 1] < 2) || (x < N - 1 && L.m[i + 1] < 2) || (y > 0 && L.m[i - N] < 2) || (y < N - 1 && L.m[i + N] < 2) || (x > 0 && L.m[i - 1] === 3) || (y > 0 && L.m[i - N] === 3);
        if (v === 4) { r = shore ? 255 : 226; gg = shore ? 140 : 84; bb = 40; }
        else if (v === 5) { r = shore ? 236 : 200; gg = shore ? 246 : 226; bb = 255; }
        else { r = shore ? 92 : 38; gg = shore ? 156 : 92; bb = shore ? 214 : 168; r = r * 0.82 + oc[0] * 0.18; gg = gg * 0.82 + oc[1] * 0.18; bb = bb * 0.82 + oc[2] * 0.18; }
        if (o !== me && me) { r *= 0.8; gg *= 0.8; bb *= 0.8; }
      } else if (v === 3) {
        up = y > 0 ? L.m[i - N] : 3; dn = y < N - 1 ? L.m[i + N] : 3;
        j = up !== 3 ? 1.05 : (dn !== 3 ? 0.32 : 0.55);                 /* lit ridge on top, deep shadow on the south face */
        r = oc[0] * k * j + 18; gg = oc[1] * k * j + 14; bb = oc[2] * k * j + 10;
      } else if (v === 1) {
        r = (oc[0] * 0.5 + 226 * 0.5) * k; gg = (oc[1] * 0.5 + 200 * 0.5) * k; bb = (oc[2] * 0.5 + 150 * 0.5) * k;
      } else { r = oc[0] * k * sh; gg = oc[1] * k * sh; bb = oc[2] * k * sh; }
      j = i * 4; d[j] = r > 255 ? 255 : r; d[j + 1] = gg > 255 ? 255 : gg; d[j + 2] = bb > 255 ? 255 : bb; d[j + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return cv;
  }
  /* each biome's name, in the middle of its biggest unbroken block of land here, never on top of another name */
  function labels(c, rg, owners, cnt, cs, me, keep) {
    var n = rg.n, seen = new Uint8Array(n * n), blobs = {}, i, k, q, x, y, cur, nb, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (i = 0; i < n * n; i++) {
      k = owners[i]; if (seen[i] || !k || k === "null") continue;
      cur = []; q = [i]; seen[i] = 1;
      while (q.length) { var j = q.pop(); cur.push(j); x = j % n; y = (j / n) | 0;
        for (nb = 0; nb < 4; nb++) { var nx = x + D4[nb][0], ny = y + D4[nb][1], t = ny * n + nx; if (nx < 0 || ny < 0 || nx >= n || ny >= n || seen[t] || owners[t] !== k) continue; seen[t] = 1; q.push(t); } }
      if (!blobs[k] || blobs[k].length < cur.length) blobs[k] = cur;
    }
    var ids = Object.keys(blobs).sort(function (a2, b2) { return (b2 === me) - (a2 === me) || blobs[b2].length - blobs[a2].length; }), boxes = (keep || []).slice();
    for (i = 0; i < ids.length; i++) {
      k = ids[i]; var bl = blobs[k]; if (bl.length < 5) continue;
      var nm = String(bname(k)).toUpperCase(), fs = Math.max(11, Math.min(19, Math.round(cs * 0.6 + Math.sqrt(bl.length) * 0.9)));
      c.save(); c.font = "900 " + fs + "px system-ui, sans-serif"; if (c.letterSpacing !== undefined) c.letterSpacing = "2px";
      var tw = c.measureText(nm).width + 8, th = fs * (k === me ? 2.1 : 1.2);
      var sx = 0, sy = 0; bl.forEach(function (j2) { sx += j2 % n; sy += (j2 / n) | 0; }); sx /= bl.length; sy /= bl.length;
      /* how deep each cell sits in the block (same holder all round), then nearest its middle */
      var cand = bl.map(function (j2) { var cx = j2 % n, cy = (j2 / n) | 0, dp = 0, a3, b3; for (a3 = -2; a3 <= 2; a3++) for (b3 = -2; b3 <= 2; b3++) { var xx = cx + a3, yy = cy + b3; if (xx >= 0 && yy >= 0 && xx < n && yy < n && owners[yy * n + xx] === k) dp++; } return [cx, cy, dp * 3 - Math.hypot(cx - sx, cy - sy)]; });
      cand.sort(function (u, v) { return v[2] - u[2]; });
      var put = null, ci;
      for (ci = 0; ci < cand.length && ci < 60 && !put; ci++) {
        var px = (cand[ci][0] + 0.5) * cs, py = (cand[ci][1] + 0.5) * cs, bx = [px - tw / 2, py - fs * 0.6, px + tw / 2, py - fs * 0.6 + th];
        if (bx[0] < 4 || bx[2] > n * cs - 4 || bx[1] < 4 || bx[3] > n * cs - 4) continue;
        if (boxes.some(function (o2) { return !(bx[2] < o2[0] || bx[0] > o2[2] || bx[3] < o2[1] || bx[1] > o2[3]); })) continue;
        put = [px, py]; boxes.push(bx);
      }
      if (put) {
        c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
        c.lineWidth = 5; c.strokeStyle = "rgba(0,0,0,0.85)"; c.strokeText(nm, put[0], put[1]);
        c.fillStyle = k === me ? "#ffffff" : bcol(k); c.fillText(nm, put[0], put[1]);
        if (k === me) { c.font = "800 " + Math.max(9, fs - 7) + "px system-ui, sans-serif"; c.fillStyle = "#ffd23a"; c.lineWidth = 4; c.strokeText("YOUR SIDE", put[0], put[1] + fs * 0.95); c.fillText("YOUR SIDE", put[0], put[1] + fs * 0.95); }
      }
      c.restore();
    }
  }
  /* an outpost: a little fort with its side's flag (17z33) */
  function fort(c, x, y, col, mine) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = "#000"; c.fillRect(x - 8, y - 5, 16, 11);
    c.fillStyle = mine ? "#e8d0a0" : "#9a7a52"; c.fillRect(x - 7, y - 4, 14, 9);
    c.fillStyle = "#000"; c.fillRect(x - 7, y - 4, 2, 2); c.fillRect(x - 3, y - 4, 2, 2); c.fillRect(x + 1, y - 4, 2, 2); c.fillRect(x + 5, y - 4, 2, 2);
    c.fillRect(x - 1, y - 13, 2, 9); c.fillStyle = col; c.fillRect(x + 1, y - 13, 7, 5);
  }
  function flag(c, x, y) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = "#000000"; c.fillRect(x - 2, y - 18, 4, 20); c.fillRect(x - 6, y, 12, 4);
    c.fillStyle = "#ffffff"; c.fillRect(x - 1, y - 17, 2, 18); c.fillRect(x - 5, y + 1, 10, 2);
    c.fillStyle = "#000000"; c.fillRect(x + 1, y - 18, 13, 10);
    c.fillStyle = "#ffd23a"; c.fillRect(x + 2, y - 17, 11, 8);
    c.font = "bold 10px system-ui, sans-serif"; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "#000"; c.strokeText("START", x, y + 14); c.fillStyle = "#fff"; c.fillText("START", x, y + 14);
  }
  function pin(c, x, y, col, label, pulse) {
    x = Math.round(x); y = Math.round(y);
    c.save();
    c.globalAlpha = 0.35 + 0.25 * (pulse || 0); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 12 + 4 * (pulse || 0), 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = "#000"; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x - 8, y - 12); c.arc(x, y - 15, 9, Math.PI * 0.85, Math.PI * 2.15); c.closePath(); c.fill();
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y - 12); c.arc(x, y - 15, 7, Math.PI * 0.85, Math.PI * 2.15); c.closePath(); c.fill();
    c.fillStyle = "#000"; c.fillRect(x - 2, y - 17, 4, 4);
    c.font = "800 12px system-ui, sans-serif"; c.textAlign = "center"; c.lineWidth = 4; c.strokeStyle = "#000"; c.strokeText(label, x, y - 28); c.fillStyle = col; c.fillText(label, x, y - 28);
    c.restore();
  }
  function compass(c, x, y) {
    c.save(); c.translate(x, y);
    c.fillStyle = "rgba(8,12,24,0.75)"; c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(255,210,58,0.7)"; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#ffd23a"; c.beginPath(); c.moveTo(0, -15); c.lineTo(5, 0); c.lineTo(-5, 0); c.closePath(); c.fill();
    c.fillStyle = "#8a93b8"; c.beginPath(); c.moveTo(0, 15); c.lineTo(5, 0); c.lineTo(-5, 0); c.closePath(); c.fill();
    c.font = "900 9px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText("N", 0, -6);
    c.restore();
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
    html += frontLines(r, me);
    if (html !== boxSig) { boxSig = html; box.innerHTML = html; }
    if (box.hidden) box.hidden = false;
  }
  /* 17z33: a raid on your land, the caravan near you, an outpost you're standing in (warfront-sim.js) */
  function where(r, x, y, close) {
    var d = Math.sqrt((x - r.x) * (x - r.x) + (y - r.y) * (y - r.y)), a = Math.atan2(y - r.y, x - r.x);
    return d < (close || 300) ? "You're here" : ARROWS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8] + " " + Math.round(d / 48) + " tiles";
  }
  function frontLines(r, me) {
    var F = r.wf, h = "", i, x, best = null, bd = 1e18, d;
    if (!F) return "";
    for (i = 0; i < (F.r || []).length; i++) {
      x = F.r[i];
      if (x[2] === me) h += '<div class="warq-order is-raid"><div class="warq-title">\u2694 RAID: ' + esc(bname(x[3])) + '<u>' + clock(x[4]) + '</u></div><small>' + x[5] + ' raider' + (x[5] === 1 ? '' : 's') + ' left. Drive them out or lose the land.</small><div class="warq-where">' + where(r, x[0], x[1]) + '</div></div>';
    }
    for (i = 0; i < (F.c || []).length; i++) {
      x = F.c[i]; d = (x[0] - r.x) * (x[0] - r.x) + (x[1] - r.y) * (x[1] - r.y);
      if (d < bd) { bd = d; best = x; }
    }
    if (best && bd < 2600 * 2600) h += '<div class="warq-order is-car"><div class="warq-title">\u26DF ' + (best[2] === me ? 'Escort our caravan' : 'Stop the ' + esc(bname(best[2])) + ' caravan') + '<u>' + best[5] + '%</u></div><div class="warq-where">' + where(r, best[0], best[1], 200) + '</div></div>';
    for (i = 0; i < (F.o || []).length; i++) {
      x = F.o[i];
      if (x[2] !== me && (x[0] - r.x) * (x[0] - r.x) + (x[1] - r.y) * (x[1] - r.y) < 520 * 520)
        h += '<div class="warq-order is-post"><div class="warq-title">\u26FA ' + esc(bname(x[2])) + ' outpost</div><small>' + (x[4] ? x[4] + ' guard' + (x[4] === 1 ? '' : 's') + ' left' : (x[3] ? 'Taking it\u2026 ' + x[3] + '%' : 'Unguarded! Stand in it to take it')) + '</small>' + (x[3] ? '<div class="warq-prog"><span style="width:' + x[3] + '%"></span></div>' : '') + '</div>';
    }
    return h;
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
    if (boxAcc >= 0.25) {
      boxAcc = 0;
      if (D.biomeInfoOff && D.biomeInfoOff()) { if (box) box.hidden = true; if (finBox) finBox.hidden = true; }   /* 17z33: Night Siege */
      else { paintBox(); paintFinale(); }
    }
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

  /* 17z33: the war chronicle for the end of a run (from the snapshot's `chron`, warfront-sim.js) */
  function chronicle(r) {
    var C = r && r.chron, me = mySide() || (r && r.war && r.war.side) || null, out = [], i, e, k, t, s, txt, mine, rk, R = D.WARPLAY && D.WARPLAY.ranks, id = myId(), top = null, tn = 0;
    if (!C || !C.ev || (!C.ev.length && !Object.keys(C.g || {}).length)) return null;
    for (k in C.g) if (C.g[k] > tn) { tn = C.g[k]; top = k; }
    if (me) {
      rk = r.war && R ? R[r.war.r || 0] : null;
      s = "You fought for " + bname(me) + (rk ? ", reaching " + rk.name + " (" + (r.war.m || 0) + " merit)" : "") + ". " + bname(me) + " won " + (C.g[me] || 0) + " patch" + ((C.g[me] || 0) === 1 ? "" : "es") + " of land and lost " + (C.l[me] || 0) + ".";
    } else s = "You kept out of the war and just survived.";
    if (top && top !== me) s += " " + bname(top) + " gained the most (" + tn + ").";
    out.push({ head: s });
    for (i = 0; i < C.ev.length; i++) {
      e = C.ev[i]; t = e[1]; txt = null; mine = e[3] === me || e[4] === me;
      if (t === "war.raid" && mine) txt = e[3] === me ? (e[2] === "won" ? "Drove off a " + bname(e[4]) + " raid on our land" : "A " + bname(e[4]) + " raid took " + (e[6] || 1) + " patch" + (e[6] === 1 ? "" : "es") + " of our land") : (e[2] === "won" ? "Our raid on " + bname(e[3]) + " was beaten back" : "Our raiders took " + (e[6] || 1) + " patch" + (e[6] === 1 ? "" : "es") + " of " + poss(e[3]) + " land");
      else if (t === "war.post" && mine) txt = e[3] === me ? "Took a " + bname(e[4]) + " outpost" : "Lost an outpost to " + bname(e[3]);
      else if (t === "war.caravan" && me) txt = e[3] === me ? (e[2] === "in" ? "Our supply caravan got through" : "Our supply caravan was stopped") : (e[2] === "in" ? "A " + bname(e[3]) + " caravan got its supplies through" : "Stopped a " + bname(e[3]) + " caravan");
      else if (t === "war.rank" && String(e[5]) === String(id)) txt = "Promoted to " + e[6];
      else if (t === "lord.down") txt = poss(e[3]) + " lord fell" + (String(e[5]) === String(id) ? " (to you!)" : "");
      else if (t === "war.dom") txt = e[3] ? bname(e[3]) + (e[6] === 2 ? " ruled the land outright" : " came to rule the land") : (e[4] ? bname(e[4]) + " lost its rule" : null);
      else if (t === "war.finale") txt = e[2] === "start" ? poss(e[4]) + " Last Stand began" : (e[2] === "won" ? poss(e[4]) + " Warlord was brought down" : poss(e[4]) + " Last Stand held");
      else if (t === "rival.side") txt = "Your rival joined " + bname(e[3]);
      else if (t === "rival.down" && String(e[5]) === String(id)) txt = "You beat your rival" + (e[3] ? "" : "");
      if (txt) out.push({ t: e[0], text: txt });
    }
    /* the notable ones, not a wall: at most 12, keeping the latest */
    if (out.length > 13) out = [out[0]].concat(out.slice(out.length - 12));
    return out;
  }
  D.warUi = { onEvent: onEvent, chronicle: chronicle, toggle: toggle, tick: tick, isOpen: function () { return ui.open; }, enemiesOf: enemiesOf };
})(typeof window !== "undefined" ? window : this);
