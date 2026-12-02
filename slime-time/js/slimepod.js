/* Slime Time: the Slimepod (17z33, Isaac: "an actual Slimepod you equip in your character screen, with pieces
 * you can add and exchange to make it better, giving you game buffs").
 *
 *   Models   Slimepod (Adventure), Pod Mk II (02), Pod Mk III and Pod Mk IV (Keepers): more sockets the better the model,
 *            each with a small buff of its own. The first is yours; the others come with Keeper Rank 5, 12, 25.
 *   Sockets  Sigil (the Sigil Pieces), Screen, Antenna, Battery, Card Slot. The Lab's Slimepod Port adds a sigil
 *            socket to any model.
 *   Parts    found like the other items (bosses, lords, big slimes, pylon chests, the rival). A part you
 *            already own turns into Goo Coins. Each fits one kind of socket; swap them whenever you like.
 *
 * Open it from the main screen (SLIMEPOD), the Items window, or in a run from the Status screen [T] (changes
 * there take effect at once: progression "gear.dv"). What's kept is in the stash (items.js: s.dv, s.eq.sigil);
 * the buffs are worked out in net/mission-sim.js _gear. Colours follow the Slimepod colour you wear (Cabinet). */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var RCOL = { common: "#9ab0d8", rare: "#3ae0ff", prismatic: "#ff7ae0" };
  var DEF_SHELL = { dv01: ["#f4f4f8", "#a8acb8"], d3: ["#dfe8ff", "#4a6ad0"], dpower: ["#ffffff", "#b8bcc8"], dark: ["#4a4a58", "#14141c"] };
  var sel = null, box = null;

  function I() { return D.items; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function slotName(k) { return ((D.SLIMEPOD && D.SLIMEPOD.slotNames) || {})[k] || k; }
  function inRun() { var s = D.getState ? D.getState() : ""; return (s === "playing" || s === "paused" || s === "farm") && D.getRun && D.getRun(); }
  function shell(m) {
    var eq = D.cosmetics && D.cosmetics.equipped ? D.cosmetics.equipped("slimepod") : null, it = eq && D.cosmetics.item ? D.cosmetics.item(eq) : null;
    return (it && it.col) || DEF_SHELL[m.id] || DEF_SHELL.dv01;
  }

  /* ---------- the buffs, in words ---------- */
  function fxOf(ids, m) {
    var t = { dmg: 1, cd: 1, mspd: 1, hp: 1, xp: 1, magnet: 1, burst: 1, guard: 1, crit: 0, regen: 0, burstTime: 0 }, L = [], i, it;
    for (i = 0; i < ids.length; i++) { it = I().byId(ids[i]); if (it && it.fx) L.push(it.fx); }
    if (m && m.fx) L.push(m.fx);
    L.forEach(function (fx) { for (var k in t) if (fx[k] != null) { if (k === "crit" || k === "regen" || k === "burstTime") t[k] += fx[k]; else t[k] *= fx[k]; } });
    return t;
  }
  function pct(v) { return Math.round((v - 1) * 100); }
  function fxLines(t) {
    var o = [];
    if (t.dmg !== 1) o.push("+" + pct(t.dmg) + "% damage");
    if (t.cd !== 1) o.push("moves recharge " + Math.round((1 - t.cd) * 100) + "% faster");
    if (t.crit) o.push("+" + t.crit + "% critical chance");
    if (t.hp !== 1) o.push("+" + pct(t.hp) + "% partner health");
    if (t.guard !== 1) o.push(Math.round((1 - t.guard) * 100) + "% less damage taken");
    if (t.regen) o.push("heals " + Math.round(t.regen * 1000) / 10 + "% a second");
    if (t.mspd !== 1) o.push("partner runs " + pct(t.mspd) + "% faster");
    if (t.xp !== 1) o.push("+" + pct(t.xp) + "% job XP");
    if (t.magnet !== 1) o.push("+" + pct(t.magnet) + "% pickup range");
    if (t.burst !== 1) o.push("warp meter " + pct(t.burst) + "% faster");
    if (t.burstTime) o.push("warp bursts +" + t.burstTime + " s");
    return o;
  }

  /* ---------- drawing ---------- */
  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }
    return "rgb(" + f(r) + "," + f(gg) + "," + f(b) + ")";
  }
  /* the device itself, on a 100 x 100 grid; returns where each socket sits (grid units) */
  function drawDevice(cv, m, t) {
    var g = cv.getContext("2d"), S = cv.width / 100, col = shell(m), a = col[0], b = col[1], spots = {};
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false;
    var glow = 0.5 + Math.sin((t || 0) * 2) * 0.12;
    function body(x, y, w, h, r) {
      g.fillStyle = "#000"; rr(x - 1.2, y - 1.2, w + 2.4, h + 2.4, r + 1); g.fill();
      var gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; rr(x, y, w, h, r); g.fill();
      g.fillStyle = "rgba(255,255,255,0.35)"; rr(x + 2, y + 2, w * 0.45, 3, 1.5); g.fill();
    }
    function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function screen(x, y, w, h) {
      g.fillStyle = "#111"; rr(x - 2, y - 2, w + 4, h + 4, 2); g.fill();
      g.fillStyle = "rgba(124,240,192," + (0.75 * glow + 0.2) + ")"; g.fillRect(x, y, w, h);
      g.fillStyle = "rgba(0,0,0,0.18)"; for (var yy = y; yy < y + h; yy += 2) g.fillRect(x, yy, w, 0.7);
    }
    function btn(x, y, r, c) { g.fillStyle = "#000"; g.beginPath(); g.arc(x, y, r + 0.8, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill(); }
    if (m.id === "dv01") {
      g.strokeStyle = "#333"; g.lineWidth = 2; g.beginPath(); g.arc(24, 20, 7, 0, 7); g.stroke();             /* the strap */
      body(26, 22, 50, 56, 12); screen(36, 32, 26, 24); btn(69, 38, 3, b); btn(69, 48, 3, b); btn(49, 68, 4, shade(b, -0.3));
      spots = { screen0: [49, 44], battery0: [49, 70], sigil0: [69, 43], sigil1: [24, 20] };
    } else if (m.id === "d3") {
      body(28, 20, 44, 62, 16); screen(36, 30, 28, 24);
      px(g, 64, 10, 4, 12, "#222"); px(g, 65, 10, 2, 11, shade(b, 0.2));                                       /* the antenna */
      btn(40, 66, 3.5, b); btn(50, 70, 3.5, b); btn(60, 66, 3.5, b);
      spots = { screen0: [50, 42], antenna0: [66, 12], battery0: [64, 70], sigil0: [36, 70], sigil1: [50, 88] };
    } else if (m.id === "dpower") {
      body(32, 10, 36, 80, 14); screen(38, 18, 24, 22);
      g.strokeStyle = shade(b, -0.2); g.lineWidth = 3; g.beginPath(); g.arc(50, 58, 10, 0, 7); g.stroke();
      px(g, 66, 46, 6, 26, "#222"); px(g, 67, 47, 3, 24, "#555");                                                /* the card slot */
      px(g, 40, 6, 3, 6, "#222");
      btn(50, 58, 5, shade(a, -0.1)); btn(42, 80, 3, b); btn(58, 80, 3, b);
      spots = { screen0: [50, 29], antenna0: [41, 7], battery0: [50, 58], chip0: [69, 58], sigil0: [42, 80], sigil1: [58, 80] };
    } else {
      body(26, 14, 48, 74, 14); screen(34, 22, 32, 24);
      g.strokeStyle = "#ff9a2a"; g.lineWidth = 2.5; g.beginPath(); g.arc(50, 62, 12, 0, 7); g.stroke();
      px(g, 72, 40, 6, 32, "#111"); px(g, 73, 41, 3, 30, "#444"); px(g, 22, 40, 6, 32, "#111"); px(g, 24, 41, 3, 30, "#444");
      px(g, 60, 4, 3, 12, "#111");
      btn(50, 62, 5, "#ff9a2a"); btn(40, 82, 3, "#ff9a2a"); btn(60, 82, 3, "#ff9a2a");
      spots = { screen0: [50, 34], antenna0: [61, 6], battery0: [50, 62], chip0: [75, 56], chip1: [25, 56], sigil0: [40, 82], sigil1: [60, 82] };
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    return spots;
  }
  /* a part's little picture */
  function drawPart(cv, it, kind) {
    var g = cv.getContext("2d"), W = cv.width, s = W / 16, c = it ? (RCOL[it.rarity] || "#9ab0d8") : "#3a3550";
    g.clearRect(0, 0, W, W); g.imageSmoothingEnabled = false;
    if (kind === "sigil" && it && D.iconArt && D.iconArt.item) { try { D.iconArt.item(cv, it.id, { rarity: it.rarity }); return; } catch (e) {} }
    function r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x * s), Math.round(y * s), Math.ceil(w * s), Math.ceil(h * s)); }
    var dim = it ? 1 : 0.35; g.globalAlpha = dim;
    if (kind === "screen") { r(2, 3, 12, 10, "#111"); r(3, 4, 10, 8, it && it.id === "p_mono" ? "#9ac07a" : c); r(3, 4, 10, 1, "rgba(255,255,255,0.5)"); }
    else if (kind === "antenna") { r(7, 2, 2, 11, "#ccc"); r(6, 1, 4, 3, c); r(4, 12, 8, 3, "#444"); }
    else if (kind === "battery") { r(4, 3, 8, 11, "#222"); r(5, 4, 6, 9, c); r(6, 1, 4, 2, "#999"); r(5, 8, 6, 1, "#111"); }
    else if (kind === "chip") { r(3, 2, 10, 12, "#1a2a1a"); r(4, 3, 8, 10, "#2a5a3a"); r(6, 5, 4, 4, c); for (var i = 0; i < 4; i++) { r(1, 4 + i * 2.4, 2, 1, "#c8a040"); r(13, 4 + i * 2.4, 2, 1, "#c8a040"); } }
    else { r(4, 3, 8, 10, c); r(6, 5, 4, 6, "#fff"); }
    g.globalAlpha = 1;
  }

  /* ---------- the window ---------- */
  function cur() { var l = I().loadout(), sigil = l.sigil.slice(), parts = {}, st = I().stash(), m = I().curModel(); I().sockets(m).forEach(function (q) { if (q.kind !== "sigil") parts[q.key] = st.dv.parts[q.key] || null; }); return { m: m, l: l, sigil: sigil, parts: parts }; }
  function pushToRun() {
    var r = inRun(); if (!r) return;
    var l = I().loadout();
    r.gear = r.gear || {}; r.gear.dv = l.dv; r.gear.sigil = l.sigil;
    if (D.simAct) D.simAct({ type: "gear.dv", gear: { dv: l.dv, sigil: l.sigil } });
    if (D.profile && D.profile.card && D.online && D.online.setProfile && D.online.role && D.online.role()) { try { D.online.setProfile(D.profile.card()); } catch (e) {} }
  }
  function render() {
    if (!box) return;
    var C = cur(), m = C.m, socks = I().sockets(m), st = I().stash(), L = (D.ITEMS && D.ITEMS.list) || [], h, i, q, it, ids = [];
    socks.forEach(function (q2) { var id = q2.kind === "sigil" ? C.sigil[q2.n] : C.parts[q2.key]; if (id) ids.push(id); });
    if (!sel || !socks.some(function (x) { return x.key === sel; })) sel = socks[0].key;
    h = "<div class='profile-box dv-card'><button type='button' class='profile-x' id='dv-x' aria-label='Close'>&times;</button>" +
      "<h2>Slimepod</h2><p class='profile-lead'>Pick a socket, then a part for it. Parts and Sigil Pieces come from bosses, biome lords, big slimes, pylon chests and rivals, and one you already have turns into Goo Coins." + (inRun() ? " <b>Changes take effect right away" + (solo() ? " (the world waits while this is open)." : ". Careful: online the world keeps going.") + "</b>" : "") + "</p><div class='dv-models'>";
    I().models().forEach(function (mm) {
      var open = I().modelOpen(mm);
      h += "<button type='button' class='dv-model" + (mm.id === m.id ? " is-on" : "") + (open ? "" : " is-locked") + "' data-model='" + mm.id + "'" + (open ? "" : " aria-disabled='true'") + "><b>" + esc(mm.name) + "</b><small>" + (open ? esc(mm.from) + "  ·  " + mm.slots.length + " sockets" : "🔒 Keeper Rank " + mm.rank) + "</small></button>";
    });
    h += "</div><div class='dv-main'><div class='dv-stage'><canvas id='dv-cv' width='300' height='300'></canvas><div class='dv-socks' id='dv-socks'></div><p class='dv-mtext'>" + esc(m.text) + "</p></div><div class='dv-side'>";
    q = socks.filter(function (x) { return x.key === sel; })[0];
    var inId = q.kind === "sigil" ? C.sigil[q.n] : C.parts[q.key];
    h += "<h3>" + esc(slotName(q.kind)) + " socket" + (socks.filter(function (x) { return x.kind === q.kind; }).length > 1 ? " " + (q.n + 1) : "") + "</h3><div class='dv-list'>";
    h += "<button type='button' class='dv-part is-empty" + (!inId ? " is-on" : "") + "' data-put=''><canvas width='40' height='40' data-kind='" + q.kind + "'></canvas><span><b>Empty</b><small>Leave this socket empty</small></span></button>";
    for (i = 0; i < L.length; i++) {
      it = L[i];
      if (q.kind === "sigil" ? it.kind !== "sigil" : (it.kind !== "part" || it.slot !== q.kind)) continue;
      var own = !!st.gear[it.id], on = inId === it.id, elsewhere = !on && ids.indexOf(it.id) >= 0;
      h += "<button type='button' class='dv-part is-" + it.rarity + (on ? " is-on" : "") + (own ? "" : " is-locked") + "' data-put='" + it.id + "'" + (own ? "" : " disabled") + "><canvas width='40' height='40' data-kind='" + q.kind + "' data-id='" + it.id + "'></canvas><span><b>" + esc(own ? it.name : "???") + "</b><small>" + esc(own ? it.text : "Not found yet (" + it.rarity + ")") + (elsewhere ? " <em>(in another socket: moves here)</em>" : "") + "</small></span>" + (on ? "<i>IN</i>" : "") + "</button>";
    }
    var tot = fxLines(fxOf(ids.filter(function (x) { var t = I().byId(x); return t && t.kind === "part"; }), m));
    h += "</div><h3>What your Slimepod gives</h3><ul class='dv-tot'>" + (tot.length ? tot.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") : "<li class='is-none'>Nothing yet: put a part in a socket.</li>") + "</ul>";
    var sigilNames = C.sigil.map(function (x) { return I().byId(x).name; });
    if (sigilNames.length) h += "<p class='dv-sigils'>Sigil Pieces in: " + esc(sigilNames.join(", ")) + " (their effects are in their descriptions)</p>";
    h += "</div></div></div>";
    box.innerHTML = h;
    /* the device and its sockets */
    var cv = box.querySelector("#dv-cv"), spots = drawDevice(cv, m, 0), sb = box.querySelector("#dv-socks"), sh = "";
    socks.forEach(function (q2, k) {
      var id = q2.kind === "sigil" ? C.sigil[q2.n] : C.parts[q2.key], pit = id ? I().byId(id) : null, sp = spots[q2.key] || [8 + k * 14, 96];
      sh += "<button type='button' class='dv-sock" + (q2.key === sel ? " is-sel" : "") + (pit ? " is-full is-" + pit.rarity : "") + "' data-sock='" + q2.key + "' style='left:" + sp[0] + "%;top:" + sp[1] + "%' title='" + esc(slotName(q2.kind) + ": " + (pit ? pit.name : "empty")) + "'><canvas width='32' height='32' data-kind='" + q2.kind + "'" + (pit ? " data-id='" + pit.id + "'" : "") + "></canvas><small>" + esc(slotName(q2.kind)) + "</small></button>";
    });
    sb.innerHTML = sh;
    Array.prototype.forEach.call(box.querySelectorAll("canvas[data-kind]"), function (c) { drawPart(c, c.getAttribute("data-id") ? I().byId(c.getAttribute("data-id")) : null, c.getAttribute("data-kind")); });
    box.querySelector("#dv-x").addEventListener("click", close);
    Array.prototype.forEach.call(box.querySelectorAll(".dv-model"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-model"), mm = I().model(id);
        if (!I().modelOpen(mm)) { if (D.uiSfx) D.uiSfx("hurt"); var s2 = b.querySelector("small"); if (s2) s2.textContent = "Reach Keeper Rank " + mm.rank + " (you're " + I().rankNow() + ")"; return; }
        I().setModel(id); sel = null; if (D.uiSfx) D.uiSfx("level"); pushToRun(); render(); focusSel();
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll(".dv-sock"), function (b) { b.addEventListener("click", function () { sel = b.getAttribute("data-sock"); if (D.uiSfx) D.uiSfx("ui"); render(); var f = box.querySelector(".dv-part.is-on") || box.querySelector(".dv-part"); if (f) f.focus(); }); });
    Array.prototype.forEach.call(box.querySelectorAll(".dv-part"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-put") || null, q3 = I().sockets().filter(function (x) { return x.key === sel; })[0];
        if (!q3) return;
        if (q3.kind === "sigil") I().setSigil(q3.n, id); else I().setPart(sel, id);
        if (D.uiSfx) D.uiSfx(id ? "level" : "ui");
        pushToRun(); render(); focusSel();
      });
    });
  }
  function focusSel() { var f = box && box.querySelector(".dv-sock.is-sel"); if (f) f.focus(); }
  var anim = 0;
  function tick() {
    if (!box || !box.parentNode) { anim = 0; return; }
    var cv = box.querySelector("#dv-cv"); if (cv) drawDevice(cv, I().curModel(), performance.now() / 1000);
    anim = requestAnimationFrame(tick);
  }
  function key(e) { if (e.key === "Escape") { close(); e.preventDefault(); e.stopPropagation(); } }
  /* solo, the world waits while you fiddle with it; online it doesn't */
  function solo() { return !(D.online && D.online.active && D.online.active()); }
  function hold(on) { var A = D.getMissionAuth && D.getMissionAuth(); if (A && A.setLocalPause && inRun() && solo()) A.setLocalPause(on || (D.getState && D.getState() === "paused")); }
  function close() {
    if (box && box.parentNode) { box.parentNode.removeChild(box); hold(false); }
    box = null; document.removeEventListener("keydown", key, true);
    if (D.hub && D.hub.refresh) D.hub.refresh(); if (D.hub && D.hub.setupRefresh) D.hub.setupRefresh();
  }
  function open() {
    if (!I() || typeof document === "undefined") return;
    var old = document.getElementById("dv-box"); if (old) old.parentNode.removeChild(old);
    box = document.createElement("div"); box.className = "profile-overlay"; box.id = "dv-box";
    (document.getElementById("app") || document.body).appendChild(box);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", key, true);
    hold(true);
    render(); focusSel();
    if (!anim) anim = requestAnimationFrame(tick);
  }
  /* a small picture of your Slimepod (the Status screen, the hub) */
  function paintMini(cv) { if (!cv || !I()) return; drawDevice(cv, I().curModel(), 0); }
  D.slimepod = { open: open, close: close, isOpen: function () { return !!(box && box.parentNode); }, paintMini: paintMini, fxOf: fxOf, fxLines: fxLines,
    summary: function () { var l = I().loadout(), m = I().curModel(); return { name: m.name, lines: fxLines(fxOf(l.dv ? l.dv.parts : [], m)), parts: l.dv ? l.dv.parts.length : 0, sockets: I().sockets(m).length }; } };
})(typeof window !== "undefined" ? window : this);
