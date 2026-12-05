/* Slime Time: your home biome on screen (17z33, Isaac). The rules are in net/home-sim.js; data.js HOME.
 *   Setup     a row on the setup screen: your home biome (one of the eight), or Freelance.
 *   In a run  the home in the world (a den in your side's colours, its health over it when it's hurt, ruins when
 *             it falls), on the minimap, a box under the side meter with its health and the next raid, toasts for
 *             raids, hits, its fall, and the land your partner needs to grow. Dec 3: it grows from a slime hut to a
 *             castle, built of its biome's own stuff (drawWorld, THEME), with the walls and turrets you buy.
 *   Online    (17z33b) everyone picks their own home in the lobby; a chip by every name shows who picked what.
 * Kept: dbh_home_v1 { pick, guard }. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var KEY = "dbh_home_v1", pref = null;
  function H() { return D.HOME; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function bname(id) { var BD = D.biomes && D.biomes.DEFS; return (BD && BD[id] && BD[id].name) || id; }
  function bcol(id) { return (D.WAR && D.WAR.color && D.WAR.color[id]) || (id === "blight" ? "#9a40e0" : "#ffffff"); }
  function load() {
    if (pref) return pref;
    try { pref = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { pref = null; }
    if (!pref || typeof pref !== "object") pref = { pick: "plains", guard: true };
    return pref;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {} }
  function modeOk(mode) { return !!(H() && H().modes.indexOf(mode || "open") >= 0); }
  /* Dec 3: the Hatchery is gone, so no Hatchery slime stands guard at home (the home's own guards do: HOME.up.guard) */
  function guardSpec() { return null; }
  /* what a new run takes (game.js) */
  function forRun(mode, takingHatchery) {
    var p = load();
    if (!modeOk(mode)) return { home: null, guardian: null };
    return { home: p.pick || null, guardian: p.pick && p.pick !== "free" && p.guard ? guardSpec(takingHatchery) : null };
  }

  /* 17z33b: what goes on your profile card for an online room: your pick (and your stationed one) */
  function cardInfo() {
    var p = load(), g = p.pick && p.pick !== "free" && p.guard ? guardSpec(false) : null;
    return { p: p.pick || null, g: g };
  }
  function setPick(k) { load().pick = k; save(); if (D.onlineUi && D.onlineUi.sendProfile) D.onlineUi.sendProfile(); }
  /* the picks you can make, in order (the eight biomes, then Freelance) */
  function picks() {
    var BD = (D.biomes && D.biomes.DEFS) || {}, out = [], k;
    for (k in BD) if (D.WAR && D.WAR.color && D.WAR.color[k]) out.push(k);
    out.push("free");
    return out;
  }
  function pickName(k) { return k === "free" ? "Freelance" : bname(k); }
  /* a little chip with a biome's colour: the lobby puts one by every name */
  function chip(k) {
    if (!k) return "";
    return "<span class='hm-chip" + (k === "free" ? " is-free" : "") + "' style='--c:" + (k === "free" ? "#c8c8d0" : bcol(k)) + "'><i></i>" + esc(pickName(k)) + "</span>";
  }
  /* the snapshot's homes: yours (or Freelance) */
  function mine(all, id) {
    if (!all || !all.of) return null;
    var s = all.of[id], i;
    if (s === "free") return { free: 1 };
    if (!s) return null;
    for (i = 0; i < all.all.length; i++) if (all.all[i].side === s) return all.all[i];
    return null;
  }
  /* how your stationed one did, from the snapshot (works for a guest too) */
  function myReport(run, id) {
    var all = run && run.homes, i, j, h, g;
    if (!all || !all.all) return null;
    for (i = 0; i < all.all.length; i++) { h = all.all[i]; for (j = 0; j < (h.gs || []).length; j++) { g = h.gs[j]; if (g.o === id) return { form: g.f, kills: g.k || 0, fell: !!g.d, homeFell: !h.alive }; } }
    return null;
  }

  /* ---------- the setup screen ---------- */
  function paintSetup(box, mode, takingHatchery) {
    if (!box) return;
    var p = load(), BD = (D.biomes && D.biomes.DEFS) || {}, h = "", k, g;
    box.hidden = !modeOk(mode);
    if (box.hidden) return;
    h += "<div class='sh-row'><span class='sh-lab'>YOUR HOME</span>";
    for (k in BD) {
      if (!(H() && D.WAR && D.WAR.color && D.WAR.color[k])) continue;
      h += "<button type='button' class='sh-b" + (p.pick === k ? " is-on" : "") + "' data-home='" + k + "' style='--c:" + bcol(k) + "' title='Start in " + esc(BD[k].name) + "&#39;s land and fight for it'><i></i>" + esc(BD[k].name) + "</button>";
    }
    h += "<button type='button' class='sh-b is-free" + (p.pick === "free" ? " is-on" : "") + "' data-home='free' title='No home, no side: every biome is out for you'><i></i>Freelance</button></div>";
    g = guardSpec(takingHatchery);
    h += "<p class='sh-cap'>" + (p.pick === "free" ? "Freelance: no home and no side. Every biome is out for you, and every kill pays " + Math.round((H().free.xp - 1) * 100) + "% more XP and " + Math.round((H().free.bits - 1) * 100) + "% more Drops." :
      "You start at " + esc(bname(p.pick)) + "'s home. Defend it from raids (while it stands you can start over there) and take land to grow stronger.") + "</p>";
    if (p.pick !== "free" && g) h += "<label class='sh-guard'><input type='checkbox' id='sh-guard'" + (p.guard ? " checked" : "") + "> Station your Hatchery " + esc(g.name) + " at home to guard it</label>";
    box.innerHTML = h;
    Array.prototype.forEach.call(box.querySelectorAll("[data-home]"), function (b) { b.addEventListener("click", function () { setPick(b.getAttribute("data-home")); if (D.uiSfx) D.uiSfx("ui"); paintSetup(box, mode, takingHatchery); }); });
    var gc = $("sh-guard"); if (gc) gc.addEventListener("change", function () { load().guard = gc.checked; save(); if (D.onlineUi && D.onlineUi.sendProfile) D.onlineUi.sendProfile(); });
  }

  /* ---------- in a run ---------- */
  var seenSet = false, lastHit = 0, raidMark = 0;
  function view() { var r = D.getRun && D.getRun(); return r && r.homeView; }
  function toast(t, cls, sec) { if (D.noticeToast) D.noticeToast(t, cls || "is-season is-war"); }
  function onEvent(e, localId, run) {
    if (!e || !run) return;
    var hv = run.homeView, mySide = hv && !hv.free ? hv.side : null, theirs = e.side && e.side !== mySide;
    if (theirs && (e.type === "home.raid" || e.type === "home.hit" || e.type === "home.fall")) {   /* 17z33b: a friend's home */
      if (e.type === "home.raid" && e.soon == null) {
        toast(bname(e.from) + " is raiding the " + bname(e.side) + " home (a friend's)! It might need a hand.", "is-season");
        if (D.minimap && D.minimap.mark) { D.minimap.mark("home-raid2", { x: e.x, y: e.y, color: bcol(e.from), label: "Raid" }); setTimeout(function () { D.minimap.unmark("home-raid2"); }, 30000); }
      } else if (e.type === "home.fall") toast("The " + bname(e.side) + " home (a friend's) has fallen." + (D.getRun && D.getRun() && D.getRun().mode !== "open" ? " They're out, but the run goes on for you." : ""), "is-season is-war");
      return;
    }
    if (e.type === "home.shot") { shots.push({ side: e.side, x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: run.time || 0 }); if (shots.length > 40) shots.shift(); return; }
    if (e.type === "home.up" && !theirs) {
      var UPN = { wall: "a goo wall", turret: "a turret", guard: "another guard", heart: "sturdier", land: "more land" };
      toast("Your home got " + (UPN[e.kind] || e.kind) + " (level " + e.lv + ").", "is-ready");
      return;
    }
    if (e.type === "home.guardian" && e.o != null && e.o !== localId) return;   /* someone else's stationed one */
    if (e.type === "home.set" && (e.id === localId || e.id == null)) {
      if (e.free) toast("Freelance! No home and no side: every biome is out for you. Every kill pays more. Run amok.", "is-ready");
      else toast("Welcome home to " + bname(e.side) + ". Defend it: while it stands you can start over here. Hold land round it to grow stronger.", "is-ready");
      if (D.turf && D.turf.setHome) D.turf.setHome(e.free ? null : e.side, e.free, e.x, e.y);
    } else if (e.type === "home.raid") {
      if (e.soon != null) toast("Scouts report " + bname(e.from) + " gathering to raid your home in " + e.soon + " s!", "is-season is-war");
      else {
        toast(bname(e.from) + " is raiding your home: " + e.n + " slimes" + (e.capt ? " led by a captain" : "") + "! Get back and drive them off.", "is-season is-war");
        if (D.minimap && D.minimap.mark) { D.minimap.mark("home-raid", { x: e.x, y: e.y, color: bcol(e.from), label: "Raid" }); clearTimeout(raidMark); raidMark = setTimeout(function () { D.minimap.unmark("home-raid"); }, 30000); }
        if (D.audio && D.audio.sfx) D.audio.sfx("hurt");
      }
    } else if (e.type === "home.hit") {
      if (Date.now() - lastHit > 15000) { lastHit = Date.now(); toast("Your home is under attack! (" + e.hp + " / " + e.max + ")", "is-season is-war"); }
    } else if (e.type === "home.fall") {
      toast("Your home has fallen. No more starting over. Hold on!", "is-season is-war");
      if (D.audio && D.audio.sfx) D.audio.sfx("dead");
    } else if (e.type === "home.out" && e.id === localId) {
      toast("Your home has fallen, so your run is over. Your friends play on: you can watch them finish.", "is-season is-war");
    } else if (e.type === "home.respawn" && e.id === localId) {
      toast("Back home, as an egg. Your home took you in.", "is-ready");
    } else if (e.type === "evo.land" && e.id === localId) {
      toast("Your slime could grow stronger, but your side needs to hold more land round your home first (" + Math.round((e.need || 0) * 100) + "%, it holds " + Math.round((e.have || 0) * 100) + "%). Take some back!", "is-season is-war");
    }
  }
  function hookMeta() { if (D.meta && D.meta.on && !hookMeta.done) { hookMeta.done = true; D.meta.on(function (w, e, id, run) { if (w === "event") onEvent(e, id, run); }); } }

  /* the box under the side meter */
  function paintBox() {
    var run = D.getRun && D.getRun(), hv = run && run.homeView, b = $("hud-home"), st = D.getState ? D.getState() : "";
    if (!b) {
      var side = $("hud-side"); if (!side || !side.parentNode) return;
      b = document.createElement("div"); b.id = "hud-home"; b.className = "side-box home-box"; b.hidden = true;
      side.parentNode.insertBefore(b, side.nextSibling);
      b.addEventListener("click", function () { if (D.warUi) D.warUi.toggle(); });
    }
    if (!hv || st !== "playing") { b.hidden = true; return; }
    b.hidden = false;
    if (hv.free) { b.innerHTML = "<div class='side-head'>Freelance</div><small>No home, no side. Run amok.</small>"; b.classList.remove("is-hit"); return; }
    var pct = Math.round(100 * hv.hp / Math.max(1, hv.max)), sig = [pct, hv.alive, hv.raid, hv.raiding, Math.round(hv.share * 100), hv.gDown].join("|");
    b.classList.toggle("is-hit", !!hv.raiding);
    if (b._sig === sig) return; b._sig = sig;
    b.innerHTML = "<div class='side-head'>" + (hv.alive ? "Home" : (D.homeUi.isOut() ? "Home fallen · you're out" : "Home fallen")) + "</div>" +
      (hv.alive ? "<div class='side-row'><i style='background:" + bcol(hv.side) + "'></i><b>" + esc(bname(hv.side)) + "</b><u>" + pct + "%</u></div><span class='side-bar'><span style='width:" + pct + "%;background:" + (pct < 30 ? "#ff5a4a" : bcol(hv.side)) + "'></span></span>" +
        "<small>" + (hv.raiding ? hv.raiding + " raider" + (hv.raiding > 1 ? "s" : "") + " at the walls!" : (hv.raid > 0 && hv.raid < 60 ? "Next raid in about " + hv.raid + " s" : "Holding")) + "</small>" : "<small>No more starting over. No ranch.</small>");
  }
  /* Dec 3 (Isaac: "start out as kind of like a slime gooey hut, and then it'll grow into a house and then a fortress
   * and then a castle as your biome grows in strength"). Strength: every upgrade your home has (HOME.up) plus the
   * land your side holds round it. data.js HOME.looks. */
  var LOOK_NAME = ["slime hut", "house", "fortress", "castle"];
  function strength(hv) {
    var u = (hv && hv.up) || {}, k, s = 0;
    for (k in u) s += u[k] || 0;
    return s + Math.floor(((hv && hv.share) || 0) * 10);
  }
  function tierOf(hv) {
    var L = (D.HOME && D.HOME.looks) || { house: 4, fortress: 10, castle: 17 }, s = strength(hv);
    return s >= L.castle ? 3 : s >= L.fortress ? 2 : s >= L.house ? 1 : 0;
  }
  function hexRgb(h) { h = String(h || "#888").replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, k) { var A = hexRgb(a), B = hexRgb(b); return "rgb(" + Math.round(A[0] + (B[0] - A[0]) * k) + "," + Math.round(A[1] + (B[1] - A[1]) * k) + "," + Math.round(A[2] + (B[2] - A[2]) * k) + ")"; }
  var shots = [];     /* turret shots, for a moment (home.shot) */
  /* how wide and tall each look stands, for the walls, the health bar and the hit flash */
  var SIZE = [[50, 52], [56, 90], [86, 96], [96, 162]];
  /* Dec 3 (Isaac: "make every biome's castle reflect its element... the ice one could be made out of ice"). What each
   * biome's home is built of: stone (main, light, dark), the house walls, the windows' glow, how its edges drip
   * (goo, lava, icicle, vine, sludge, glitch, volt, water, none), its roof, its colour (accent) and its extra touches
   * (deco). Dec 3 (Isaac: "make the ice and the water guys have the same castle, but... watery. And then if you choose
   * the ice path, it'll be frozen... they should follow those pairs and then change at the branch"): a home is built
   * of its owner's slime's element (home-sim.js hv.el), one home a pair (data.js BRANCH.pairs), and it changes the
   * moment the slime takes the other side of its pair. A Clear Slime (no element yet) keeps the plain goo-and-stone home.
   * Gummy, Gold and Metal have one home each (no branch). Its flag stays its biome's colour. */
  var THEME = {
    /* water and ice: one home, watery; frozen once the slime has gone Ice */
    water:     { stone: ["#4a86b4", "#6aa6d4", "#386894"], wall: ["#8ac6e6", "#6aa6d4"], win: ["#d8f4ff", "#ffffff"], drip: "water", deco: "water", row: 9, accent: "#3a9ae0" },
    ice:       { stone: ["#a8d8f4", "#d8f2ff", "#86bce4"], wall: ["#d8f2ff", "#bfe4fa"], win: ["#e8fbff", "#ffffff"], drip: "icicle", deco: "ice", row: 10, out: "#2a4a6a", accent: "#a8dcff" },
    /* fire and magma: red brick and flames; dark basalt and lava once it has gone Magma */
    fire:      { stone: ["#8a3a2a", "#a8503a", "#6a2a1e"], wall: ["#c86a3a", "#a8503a"], win: ["#ffd060", "#fff0b0"], drip: "none", deco: "flame", row: 8, accent: "#ff7a2a" },
    magma:     { stone: ["#4a3430", "#5e443c", "#33221e"], wall: ["#5e443c", "#4a3430"], win: ["#ffb43a", "#ffe08a"], drip: "lava", deco: "fire", row: 8, accent: "#ff5a1a" },
    /* earth and poison: logs and leaves; mossy mud and sludge once it has gone Poison */
    earth:     { stone: ["#7a5430", "#9a6e40", "#5a3c20"], wall: ["#9a6e40", "#7a5430"], win: ["#ffe09a", "#fff2c8"], drip: "vine", deco: "leaf", row: 7, plank: true, accent: "#4aa83a" },
    poison:    { stone: ["#5a6438", "#707c48", "#454e2a"], wall: ["#707c48", "#5a6438"], win: ["#d8ff6a", "#f0ffb0"], drip: "sludge", deco: "bog", row: 8, accent: "#a8e83a" },
    /* wind and lightning: a windmill farmhouse; steel and tesla coils once it has gone Lightning */
    wind:      { stone: ["#9a7a52", "#b8946a", "#7a5c3c"], wall: ["#e2cc96", "#c8ae78"], win: ["#ffe7a0", "#fff6d0"], drip: "none", deco: "wind", row: 9, plank: true, roof: ["#d8b048", "#a8802a"], accent: "#8ad84a" },
    lightning: { stone: ["#3a4658", "#4e5c72", "#2a3444"], wall: ["#4e5c72", "#3a4658"], win: ["#7af0ff", "#d8fcff"], drip: "volt", deco: "volt", row: 10, accent: "#3ae0ff" },
    /* light and dark: white marble and gold; dark stone and glitching runes once it has gone Dark */
    light:     { stone: ["#e4e0d4", "#fbf8f0", "#c4beac"], wall: ["#fff8e8", "#ece4cc"], win: ["#fff6c8", "#ffffff"], drip: "none", deco: "holy", row: 10, out: "#5a4a2a", accent: "#ffd23a" },
    /* Dec 3 (Isaac: "just one for each of them... the jelly one should be like translucent jello... green or pink... Gold
     * one should obviously be made out of gold and pretty blingy, or maybe look kind of like a casino... the metal one
     * should be like steampunk metal with like gears and smokestacks"): the paid slimes, one home each, no branch */
    gummy:     { stone: ["rgba(255,120,170,0.45)", "rgba(255,170,205,0.42)", "rgba(230,70,130,0.5)"], wall: ["rgba(255,170,205,0.42)", "rgba(255,120,170,0.45)"], win: ["#fff0f6", "#ffffff"], drip: "goo", deco: "jello", row: 12, out: "rgba(150,20,80,0.5)", accent: "#ff6aa8", wobble: true, roof: ["rgba(255,90,150,0.75)", "rgba(200,40,100,0.8)"] },
    gold:      { stone: ["#e0a828", "#f4c848", "#b88018"], wall: ["#f4d070", "#e0b040"], win: ["#ff5a7a", "#ffd0dc"], drip: "none", deco: "casino", row: 8, out: "#5a3006", accent: "#ffd23a", roof: ["#c81e3a", "#8a1024"] },
    metal:     { stone: ["#6e5e4c", "#8e7a62", "#4e4236"], wall: ["#8e7a62", "#6e5e4c"], win: ["#ffb44a", "#ffe0a0"], drip: "none", deco: "steam", row: 10, out: "#241c16", accent: "#c08a3a", roof: ["#5a5e66", "#3e4248"], rivet: true },
    dark:      { stone: ["#2e2640", "#40355a", "#201a2e"], wall: ["#40355a", "#2e2640"], win: ["#e08aff", "#ffd0ff"], drip: "glitch", deco: "glitch", row: 8, accent: "#d070ff" }
  };
  function hash(n) { n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); }
  /* the home on the map */
  function drawWorld(ctx, hv, t) {
    if (!hv || hv.free) return;
    var TH = THEME[hv.el] || {}, SIDE = hv.flag || bcol(hv.side);
    var x = Math.round(hv.x), y = Math.round(hv.y), c = TH.accent || SIDE, i, tier = tierOf(hv), up = hv.up || {}, W2 = SIZE[tier][0], HT = SIZE[tier][1];
    var lite = mix(c, "#ffffff", 0.35), dark = mix(c, "#000000", 0.4), deep = mix(c, "#000000", 0.62), OUT = "#1a1622";
    var STONE = TH.stone ? TH.stone[0] : "#8a8690", STONE2 = TH.stone ? TH.stone[1] : "#a8a4b0", STONE3 = TH.stone ? TH.stone[2] : "#6a6670";
    var WALL = TH.wall ? TH.wall[0] : lite, WALL2 = TH.wall ? TH.wall[1] : mix(c, "#ffffff", 0.15), WIN = TH.win || ["#ffe7a0", "#fff6d0"], ROW = TH.row || 8;
    if (TH.out) OUT = TH.out;
    var RC = TH.roof ? TH.roof[0] : c, RD = TH.roof ? TH.roof[1] : dark;      /* the roof: your side's colour, or thatch */
    var TOPS = [], APEX = [];       /* where the tops are, for each biome's touches (deco) */
    function r(a, b, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x + a, y + b, w, h); }
    function poly(pts, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + pts[0], y + pts[1]); for (var k = 2; k < pts.length; k += 2) ctx.lineTo(x + pts[k], y + pts[k + 1]); ctx.closePath(); ctx.fill(); }
    function oval(a, b, rx, ry, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + a, y + b, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
    function dome(rx, ry, col, dy, ox) { ctx.fillStyle = col; ctx.beginPath(); for (var k = 0; k <= 16; k++) { var an = Math.PI + k / 16 * Math.PI; ctx.lineTo(x + (ox || 0) + Math.cos(an) * rx, y + (dy || 0) + Math.sin(an) * ry); } ctx.closePath(); ctx.fill(); }
    /* goo dripping off an edge: little hanging drops with round ends */
    function drips(x0, x1, yy, col, seed) {
      var st = TH.drip || "goo", k, L;
      if (st === "none") return;
      for (k = x0; k < x1; k += 9) {
        L = 3 + ((k * 7 + (seed || 0)) % 5) * 2 + Math.round(Math.sin(t * 1.5 + k) * 1.2);
        if (st === "icicle") {                                             /* ice: sharp icicles */
          L += 3; poly([k, yy, k + 6, yy, k + 3, yy + L + 3], "#e8fbff"); poly([k + 1, yy, k + 3, yy, k + 3, yy + L], "#ffffff");
        } else if (st === "vine") {                                        /* forest: hanging vines with leaves */
          L += 6; r(k + 2, yy, 2, L, "#2a7a30"); r(k, yy + Math.floor(L / 2), 3, 2, "#3cb868"); r(k + 3, yy + L - 3, 3, 2, "#5ad070");
        } else if (st === "water") {                                       /* water running off: drops that fall and fall again */
          L += 2; r(k + 1, yy, 3, L, "rgba(140,210,255,0.85)"); var fd = ((t * 1.6 + hash(k)) % 1); oval(k + 2.5, yy + L + fd * 14, 1.8, 2.4, "rgba(170,225,255," + (1 - fd) + ")");
        } else if (st === "volt") {                                        /* circuits: a glowing trace runs down, a node at its end */
          if ((k / 9 | 0) % 2) continue;
          L += 4; r(k + 2, yy, 1, L, "#3ae0ff"); r(k + 1, yy + L, 3, 3, (Math.floor(t * 4 + k) % 3) ? "#3ae0ff" : "#e8fdff");
        } else if (st === "glitch") {                                      /* gloom: dripping pixels that skip about */
          var gx = Math.floor(t * 8 + k) % 3 - 1;
          r(k + 1 + gx, yy, 4, L, col); r(k + 1 - gx, yy + L, 3, 3, hash(k + Math.floor(t * 6)) > 0.5 ? "#ffffff" : col);
        } else {                                                           /* goo, lava, sludge: round drops */
          r(k, yy, 5, L, col); oval(k + 2.5, yy + L, 2.8, 2.6, col);
          if (st === "lava") oval(k + 2.5, yy + L, 1.4, 1.3, "#ffe08a");
        }
      }
    }
    function flag(fx, fy, len, big) {
      var wave = Math.sin(t * 3 + fx) * (big ? 3 : 2), fw = big ? 34 : 22, fh = big ? 20 : 13;
      r(fx, fy, big ? 4 : 3, len, "#4a3a28"); r(fx - 2, fy - 4, big ? 8 : 7, 4, "#ffd23a");
      ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(x + fx + 3, y + fy + 1); ctx.lineTo(x + fx + fw + 4 + wave, y + fy + fh / 2); ctx.lineTo(x + fx + 3, y + fy + fh + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = SIDE; ctx.beginPath(); ctx.moveTo(x + fx + 4, y + fy + 3); ctx.lineTo(x + fx + fw + wave, y + fy + fh / 2); ctx.lineTo(x + fx + 4, y + fy + fh); ctx.closePath(); ctx.fill();
    }
    function bricks(x0, y0, w, h, row) {
      row = ROW;
      if (TH.plank) { ctx.fillStyle = "rgba(0,0,0,0.25)"; for (var py = y0 + row; py < y0 + h; py += row) ctx.fillRect(x + x0, y + py, w, 1); ctx.fillStyle = "rgba(255,255,255,0.12)"; for (py = y0 + 2; py < y0 + h; py += row) ctx.fillRect(x + x0, y + py, w, 1); return; }
      if (TH.drip === "icicle") { ctx.fillStyle = "rgba(255,255,255,0.35)"; for (var iy = y0 + 2; iy < y0 + h; iy += row) for (var ix = x0 + ((iy / row | 0) % 2 ? 9 : 2); ix < x0 + w - 4; ix += 18) ctx.fillRect(x + ix, y + iy, 6, 2); }
      if (TH.drip === "lava") { ctx.fillStyle = "rgba(255,120,40," + (0.35 + 0.25 * Math.sin(t * 2)) + ")"; for (var q = 0; q < w * h / 900; q++) { var lx = x0 + Math.floor(hash(x0 + q * 3.1) * (w - 10)), ly = y0 + Math.floor(hash(y0 + q * 7.7) * (h - 10)); ctx.fillRect(x + lx, y + ly, 6, 1); ctx.fillRect(x + lx + 5, y + ly, 1, 5); ctx.fillRect(x + lx + 5, y + ly + 4, 4, 1); } }
      if (TH.rivet) { ctx.fillStyle = "#c8a878"; for (var ry2 = y0 + 3; ry2 < y0 + h - 2; ry2 += row * 2) for (var rx2 = x0 + 3; rx2 < x0 + w - 2; rx2 += 9) ctx.fillRect(x + rx2, y + ry2, 2, 2); }
      if (TH.deco === "casino") { ctx.fillStyle = "rgba(255,250,220,0.55)"; for (var gy5 = y0 + 2; gy5 < y0 + h; gy5 += row) ctx.fillRect(x + x0, y + gy5, w, 1); }
      if (TH.wobble) { ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(x + x0 + 3, y + y0 + 3, 3, Math.max(2, h - 10)); ctx.fillRect(x + x0 + 7, y + y0 + 3, 2, Math.max(2, h * 0.4)); }
      if (TH.drip === "volt") { ctx.fillStyle = "rgba(58,224,255," + (0.35 + 0.2 * Math.sin(t * 3)) + ")"; for (var v2 = 0; v2 < w * h / 700; v2++) { var vx = x0 + Math.floor(hash(x0 + v2 * 4.3) * (w - 12)), vy = y0 + Math.floor(hash(y0 + v2 * 6.1) * (h - 10)); ctx.fillRect(x + vx, y + vy, 8, 1); ctx.fillRect(x + vx + 7, y + vy, 1, 6); ctx.fillRect(x + vx + 6, y + vy + 5, 3, 3); } }
      if (TH.drip === "glitch") { ctx.fillStyle = "rgba(208,112,255,0.5)"; for (var g2 = 0; g2 < w * h / 1100; g2++) { var gx2 = x0 + Math.floor(hash(x0 + g2 * 5.3) * (w - 8)), gy2 = y0 + Math.floor(hash(y0 + g2 * 2.9) * (h - 8)); ctx.fillRect(x + gx2, y + gy2, 2, 6); ctx.fillRect(x + gx2, y + gy2, 6, 2); } } ctx.fillStyle = "rgba(0,0,0,0.18)"; for (var yy = y0 + row; yy < y0 + h; yy += row) { ctx.fillRect(x + x0, y + yy, w, 1); for (var xx = x0 + ((yy / row) % 2 ? 6 : 0); xx < x0 + w; xx += 12) ctx.fillRect(x + xx, y + yy - row + 1, 1, row - 1); } }
    function crenels(x0, x1, yy, col) { for (var k = x0; k + 8 <= x1; k += 12) { r(k - 1, yy - 9, 10, 10, OUT); r(k, yy - 8, 8, 9, col); } }
    function gooTop(x0, w, yy) { TOPS.push([x0, w, yy]); r(x0, yy - 2, w, 6, c); r(x0, yy - 2, w, 2, lite); drips(x0 + 2, x0 + w - 4, yy + 3, c, x0); }
    function window_(a, b, w, h) { r(a - 1, b - 1, w + 2, h + 2, OUT); r(a, b, w, h, WIN[0]); r(a, b, w, 2, WIN[1]); r(a + Math.floor(w / 2), b, 1, h, OUT); }
    /* each biome's own touches on its home (THEME.deco) */
    function deco() {
      var d = TH.deco, k, j, tp, ap, f, by;
      if (!d) return;
      if (d === "fire") {                                                  /* flames on every peak, embers rising */
        for (k = 0; k < APEX.length; k++) {
          ap = APEX[k]; f = 1 + 0.25 * Math.sin(t * 9 + k * 2); var fs = ap[2] ? 9 : 6;
          poly([ap[0] - fs, ap[1] + 2, ap[0] + fs, ap[1] + 2, ap[0] + Math.sin(t * 7 + k) * 2, ap[1] - fs * 2.2 * f], "#ff6a2a");
          poly([ap[0] - fs / 2, ap[1] + 2, ap[0] + fs / 2, ap[1] + 2, ap[0], ap[1] - fs * 1.3 * f], "#ffd23a");
        }
        for (k = 0; k < 6; k++) { var eu = (t * 0.5 + k / 6) % 1; r(Math.round(-W2 + hash(k) * W2 * 2), Math.round(-HT * 0.4 - eu * HT), 2, 2, eu < 0.6 ? "#ffb43a" : "#ff6a2a"); }
      } else if (d === "ice") {                                            /* snow on every top and peak, a few sparkles */
        for (k = 0; k < TOPS.length; k++) { tp = TOPS[k]; r(tp[0] - 1, tp[2] - 11, tp[1] + 2, 4, "#ffffff"); for (j = tp[0]; j < tp[0] + tp[1]; j += 12) oval(j + 5, tp[2] - 11, 6, 3, "#ffffff"); }
        for (k = 0; k < APEX.length; k++) { ap = APEX[k]; poly([ap[0] - 7, ap[1] + 12, ap[0] + 7, ap[1] + 12, ap[0], ap[1] - 1], "#ffffff"); }
        for (k = 0; k < 5; k++) { if (Math.sin(t * 3 + k * 1.7) > 0.6) { var sx = Math.round(-W2 + hash(k + 9) * W2 * 2), sy = Math.round(-hash(k + 3) * HT); r(sx - 2, sy, 5, 1, "#ffffff"); r(sx, sy - 2, 1, 5, "#ffffff"); } }
      } else if (d === "leaf") {                                           /* leafy tufts on the tops, a few flowers at the foot */
        for (k = 0; k < TOPS.length; k++) { tp = TOPS[k]; for (j = tp[0]; j < tp[0] + tp[1]; j += 10) { oval(j + 5, tp[2] - 9, 6, 4, "#1c7a3a"); oval(j + 4, tp[2] - 10, 4, 3, "#3cb868"); } }
        for (k = 0; k < APEX.length; k++) { ap = APEX[k]; oval(ap[0], ap[1] + 2, 8, 6, "#1c7a3a"); oval(ap[0] - 1, ap[1], 5, 4, "#5ad070"); }
        for (k = 0; k < 7; k++) { var fx2 = Math.round(-W2 - 10 + hash(k + 20) * (W2 * 2 + 20)); r(fx2, 2, 1, 5, "#2a7a30"); r(fx2 - 1, 0, 3, 3, k % 2 ? "#ff8ab0" : "#ffe060"); }
      } else if (d === "bog") {                                            /* sludge bubbling up round the foot, reeds */
        for (k = 0; k < 5; k++) { var bu = (t * 0.6 + k / 5) % 1, bx = Math.round(-W2 + hash(k + 30) * W2 * 2); oval(bx, -4 - bu * 26, 3 - bu * 1.5, 3 - bu * 1.5, "#c8ff5a"); }
        for (k = 0; k < 6; k++) { var rx = Math.round(-W2 - 14 + hash(k + 40) * (W2 * 2 + 28)), rh = 12 + Math.round(hash(k + 50) * 10); r(rx, 4 - rh, 2, rh, "#4a5a20"); r(rx - 1, 4 - rh, 4, 5, "#6a4a28"); }
        oval(0, 3, W2 + 10, 6, "rgba(120,150,40,0.35)");
      } else if (d === "glitch") {                                         /* slices that skip sideways, shards floating over it */
        for (k = 0; k < 3; k++) { if (hash(Math.floor(t * 5) + k * 11) > 0.55) { by = Math.round(-hash(Math.floor(t * 5) + k) * HT); r(-W2 + Math.round((hash(k + Math.floor(t * 7)) - 0.5) * 12), by, W2 * 2, 2, k % 2 ? "rgba(208,112,255,0.6)" : "rgba(80,255,240,0.45)"); } }
        for (k = 0; k < 4; k++) { var sy2 = -HT - 14 + Math.sin(t * 1.5 + k) * 5, sx2 = -W2 / 2 + k * W2 / 3; poly([sx2, sy2 - 6, sx2 + 4, sy2, sx2, sy2 + 6, sx2 - 4, sy2], "#d070ff"); poly([sx2, sy2 - 3, sx2 + 2, sy2, sx2, sy2 + 3, sx2 - 2, sy2], "#ffd0ff"); }
      } else if (d === "wind") {                                           /* Jelly Plains: earth and wind. Grass on the tops, a windmill turning, gusts */
        for (k = 0; k < TOPS.length; k++) { tp = TOPS[k]; for (j = tp[0]; j < tp[0] + tp[1]; j += 6) { var sw = Math.round(Math.sin(t * 2.5 + j * 0.4) * 1.5); r(j + sw, tp[2] - 9, 2, 6, "#5aa83a"); r(j + 3 - sw, tp[2] - 7, 2, 4, "#7ccc4a"); } }
        for (k = 0; k < 9; k++) { var gx4 = Math.round(-W2 - 14 + hash(k + 70) * (W2 * 2 + 28)), sw2 = Math.round(Math.sin(t * 2.5 + k) * 1.5); r(gx4 + sw2, -6, 2, 8, "#5aa83a"); r(gx4 + 3, -4, 2, 6, "#7ccc4a"); }
        for (k = 0; k < 4; k++) {
          var gu = (t * 0.45 + k * 0.27) % 1, gy3 = Math.round(-HT * (0.2 + 0.22 * k)), gx3 = Math.round(-W2 - 50 + gu * (W2 * 2 + 100)), gl = 26 + k * 6;
          ctx.globalAlpha = Math.sin(gu * Math.PI) * 0.75;
          r(gx3, gy3, gl, 2, "#ffffff"); r(gx3 + gl - 4, gy3 - 3, 2, 3, "#ffffff"); r(gx3 + gl - 8, gy3 - 4, 5, 2, "#ffffff");
          r(gx3 + 6, gy3 + 5, 2, 2, "#c8e08a"); r(gx3 + 18, gy3 - 6, 2, 2, "#c8e08a");
          ctx.globalAlpha = 1;
        }
        ap = APEX.length ? APEX[0] : [0, -HT, 1];
        var pa = t * 2.2, pr = ap[2] ? 16 : 11, pcx = ap[0], pcy = ap[1] - pr - 4;
        r(pcx - 2, pcy, 4, pr * 0.6 + 4, "#6a4a2a");
        for (k = 0; k < 4; k++) { var aa = pa + k * Math.PI / 2; poly([pcx + Math.cos(aa) * 2, pcy + Math.sin(aa) * 2, pcx + Math.cos(aa) * pr, pcy + Math.sin(aa) * pr, pcx + Math.cos(aa + 0.32) * pr, pcy + Math.sin(aa + 0.32) * pr, pcx + Math.cos(aa + 0.5) * 3, pcy + Math.sin(aa + 0.5) * 3], "#f4ecd0"); ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + pcx, y + pcy); ctx.lineTo(x + pcx + Math.cos(aa) * pr, y + pcy + Math.sin(aa) * pr); ctx.stroke(); }
        r(pcx - 1, pcy - 1, 2, 2, "#ffd23a");
      } else if (d === "water") {                                          /* water: little falls off the tops, a pool at its foot, bubbles */
        for (k = 0; k < TOPS.length; k++) {
          tp = TOPS[k]; var fx5 = tp[0] + Math.round(tp[1] * 0.25), fl = Math.min(40, -tp[2] - 6);
          for (j = 0; j < 2; j++) { var wx = fx5 + j * Math.round(tp[1] * 0.5); r(wx, tp[2], 6, fl, "rgba(120,200,255,0.55)"); for (var q = 0; q < 3; q++) r(wx + 1 + q * 2, tp[2] + ((t * 40 + q * 11 + j * 7) % fl), 1, 5, "#e8fbff"); }
        }
        oval(0, 4, W2 + 26, 9, "rgba(70,150,220,0.55)"); oval(0, 3, W2 + 18, 5, "rgba(140,210,255,0.5)");
        for (k = 0; k < 3; k++) { var rr = ((t * 0.7 + k / 3) % 1); ctx.strokeStyle = "rgba(230,250,255," + (1 - rr) * 0.6 + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x + (k - 1) * W2 * 0.7, y + 4, 4 + rr * 14, 1 + rr * 4, 0, 0, Math.PI * 2); ctx.stroke(); }
        for (k = 0; k < 6; k++) { var bu2 = (t * 0.5 + k / 6) % 1; oval(Math.round(-W2 + hash(k + 80) * W2 * 2), -4 - bu2 * HT, 2 - bu2, 2 - bu2, "rgba(220,245,255,0.8)"); }
      } else if (d === "flame") {                                          /* fire: flames along every top and on every peak, smoke going up */
        for (k = 0; k < TOPS.length; k++) {
          tp = TOPS[k];
          for (j = tp[0] + 4; j < tp[0] + tp[1] - 2; j += 10) { var fh2 = 7 + 3 * Math.sin(t * 9 + j); poly([j - 4, tp[2] - 3, j + 4, tp[2] - 3, j + Math.sin(t * 7 + j) * 1.5, tp[2] - 3 - fh2], "#ff6a2a"); poly([j - 2, tp[2] - 3, j + 2, tp[2] - 3, j, tp[2] - 3 - fh2 * 0.55], "#ffd23a"); }
        }
        for (k = 0; k < APEX.length; k++) { ap = APEX[k]; f = 1 + 0.25 * Math.sin(t * 9 + k * 2); var fs2 = ap[2] ? 10 : 7; poly([ap[0] - fs2, ap[1] + 2, ap[0] + fs2, ap[1] + 2, ap[0] + Math.sin(t * 7 + k) * 2, ap[1] - fs2 * 2.4 * f], "#ff6a2a"); poly([ap[0] - fs2 / 2, ap[1] + 2, ap[0] + fs2 / 2, ap[1] + 2, ap[0], ap[1] - fs2 * 1.4 * f], "#ffd23a"); }
        for (k = 0; k < 4; k++) { var su = (t * 0.25 + k / 4) % 1; ctx.globalAlpha = 0.35 * (1 - su); oval(Math.round((k - 1.5) * W2 * 0.5 + Math.sin(t + k) * 6), -HT - 10 - su * 50, 5 + su * 10, 4 + su * 7, "#6a5a5a"); ctx.globalAlpha = 1; }
      } else if (d === "holy") {                                           /* light: gold trim on the tops, a halo over every peak, rays, motes of light */
        for (k = 0; k < TOPS.length; k++) { tp = TOPS[k]; r(tp[0], tp[2] - 3, tp[1], 3, "#ffd23a"); r(tp[0], tp[2] - 3, tp[1], 1, "#fff6c8"); }
        for (k = 0; k < APEX.length; k++) { ap = APEX[k]; var hr = ap[2] ? 9 : 6; ctx.strokeStyle = "rgba(255,226,120," + (0.6 + 0.3 * Math.sin(t * 2 + k)) + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + ap[0], y + ap[1] - hr - 6 + Math.sin(t * 2 + k) * 1.5, hr, hr * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = 0.12 + 0.06 * Math.sin(t * 1.5);
        for (k = 0; k < 5; k++) poly([-W2 * 0.3 + k * W2 * 0.15, -HT - 30, -W2 * 0.3 + k * W2 * 0.15 + 6, -HT - 30, -W2 + k * W2 * 0.5 + 14, 0, -W2 + k * W2 * 0.5, 0], "#fff6c8");
        ctx.globalAlpha = 1;
        for (k = 0; k < 6; k++) { var mu = (t * 0.3 + k / 6) % 1; ctx.globalAlpha = Math.sin(mu * Math.PI); r(Math.round(-W2 + hash(k + 90) * W2 * 2), Math.round(-mu * HT * 1.1), 2, 2, "#fff6c8"); ctx.globalAlpha = 1; }
      } else if (d === "jello") {                                          /* jello: see-through, gummy cores floating inside, sugar sparkles */
        for (k = 0; k < 7; k++) { var jy = -HT * (0.15 + 0.7 * hash(k + 110)) + Math.sin(t * 1.3 + k) * 3, jx = -W2 * 0.8 + hash(k + 120) * W2 * 1.6; oval(jx, jy, 3 + (k % 3), 3 + (k % 3), k % 2 ? "rgba(140,230,90,0.7)" : "rgba(255,255,255,0.45)"); }
        for (k = 0; k < TOPS.length; k++) { tp = TOPS[k]; for (j = tp[0] + 2; j < tp[0] + tp[1]; j += 7) if (Math.sin(t * 3 + j) > 0.2) r(j, tp[2] - 4 - (j % 3), 2, 2, "#ffffff"); }
        for (k = 0; k < APEX.length; k++) { ap = APEX[k]; oval(ap[0], ap[1] - 5, 5, 4, "#c81e3a"); oval(ap[0] - 1, ap[1] - 6, 1.5, 1.5, "#ffb0c0"); r(ap[0], ap[1] - 12, 1, 5, "#3a8a2a"); }   /* a cherry on top */
      } else if (d === "casino") {                                         /* gold casino: marquee bulbs chasing round the tops, a red carpet, coins, bling */
        for (k = 0; k < TOPS.length; k++) {
          tp = TOPS[k];
          for (j = 0; j < tp[1]; j += 6) { var on = (Math.floor(t * 8) + j / 6) % 3 === 0; r(tp[0] + j, tp[2] - 6, 3, 3, on ? "#fffbe0" : "#b87a18"); if (on) { ctx.globalAlpha = 0.35; oval(tp[0] + j + 1.5, tp[2] - 4.5, 4, 4, "#ffe080"); ctx.globalAlpha = 1; } }
        }
        r(-10, -2, 20, 8, "#c81e3a"); r(-14, 4, 28, 4, "#a01830");
        for (k = 0; k < APEX.length; k++) { ap = APEX[k]; var cw = Math.abs(Math.cos(t * 3 + k)) * 5 + 1; oval(ap[0], ap[1] - 8, cw, 5, "#ffe066"); oval(ap[0], ap[1] - 8, Math.max(0.5, cw - 2), 3, "#c88a10"); }   /* a coin spinning on every peak */
        for (k = 0; k < 3; k++) { var cxp = Math.round(-W2 + 8 + k * 9); for (j = 0; j < 3 - (k % 2); j++) { r(cxp, -3 - j * 3, 8, 3, "#e0a828"); r(cxp, -3 - j * 3, 8, 1, "#fff0a0"); } }
        r(W2 - 22, -10, 9, 9, "#fffbf0"); r(W2 - 20, -8, 2, 2, "#1a1622"); r(W2 - 16, -4, 2, 2, "#1a1622"); r(W2 - 10, -7, 8, 8, "#fffbf0"); r(W2 - 7, -4, 2, 2, "#c81e3a");   /* dice */
        for (k = 0; k < 6; k++) { var bl = Math.sin(t * 4 + k * 2.1); if (bl > 0.55) { var bx = Math.round(-W2 + hash(k + 130) * W2 * 2), by = Math.round(-hash(k + 140) * HT); r(bx - 3, by, 7, 1, "#ffffff"); r(bx, by - 3, 1, 7, "#ffffff"); } }
      } else if (d === "steam") {                                          /* steampunk: gears turning on the walls, smokestacks puffing, copper pipes */
        var gear = function (gx, gy, R, n, ang, col) {
          for (var q = 0; q < n; q++) { var a0 = ang + q * Math.PI * 2 / n, a1 = a0 + Math.PI / n * 0.8; poly([gx + Math.cos(a0) * R * 0.8, gy + Math.sin(a0) * R * 0.8, gx + Math.cos(a0) * R * 1.25, gy + Math.sin(a0) * R * 1.25, gx + Math.cos(a1) * R * 1.25, gy + Math.sin(a1) * R * 1.25, gx + Math.cos(a1) * R * 0.8, gy + Math.sin(a1) * R * 0.8], col); }
          oval(gx, gy, R, R, col); oval(gx, gy, R * 0.45, R * 0.45, "#3a3028"); oval(gx - R * 0.3, gy - R * 0.35, R * 0.2, R * 0.2, "rgba(255,240,200,0.5)");
        };
        var gR = 5 + tier * 2;
        gear(-W2 * 0.55, -HT * 0.45, gR, 8, t * 1.2, "#c8963c"); gear(-W2 * 0.55 + gR * 2.1, -HT * 0.45 + gR * 0.9, gR * 0.65, 6, -t * 1.85, "#a87a30");
        if (tier >= 2) gear(W2 * 0.5, -HT * 0.35, gR, 8, -t, "#c8963c");
        r(-W2 + 2, -Math.round(HT * 0.25), W2 * 2 - 4, 3, "#b8743a"); r(-W2 + 2, -Math.round(HT * 0.25), W2 * 2 - 4, 1, "#e0a060");   /* a copper pipe across */
        var stacks = APEX.length ? APEX : [[W2 * 0.5, -HT, 0]];
        for (k = 0; k < stacks.length; k++) {
          ap = stacks[k]; var sh2 = ap[2] ? 22 : 16, sx3 = ap[0] + (ap[2] ? 10 : 0);
          r(sx3 - 4, ap[1] - sh2, 8, sh2 + 4, "#3e4248"); r(sx3 - 5, ap[1] - sh2, 10, 3, "#5a5e66"); r(sx3 - 4, ap[1] - sh2 + 8, 8, 2, "#b8743a");
          for (j = 0; j < 3; j++) { var pu = (t * 0.45 + j / 3 + k * 0.17) % 1; ctx.globalAlpha = 0.5 * (1 - pu); oval(sx3 + pu * 14 + Math.sin(t + j) * 2, ap[1] - sh2 - 4 - pu * 36, 3 + pu * 8, 3 + pu * 6, "#d8d4cc"); ctx.globalAlpha = 1; }
        }
      } else if (d === "volt") {                                           /* Circuit City: lightning. Coils on the peaks, arcs crackling between them */
        for (k = 0; k < APEX.length; k++) {
          ap = APEX[k]; var orr = ap[2] ? 6 : 4, glw = 0.5 + 0.5 * Math.sin(t * 6 + k);
          r(ap[0] - 1, ap[1] - 6, 2, 8, "#8a96a8");
          oval(ap[0], ap[1] - 8, orr + 3, orr + 3, "rgba(58,224,255," + (0.25 + 0.25 * glw) + ")"); oval(ap[0], ap[1] - 8, orr, orr, "#bff8ff"); oval(ap[0] - 1, ap[1] - 9, orr / 2, orr / 2, "#ffffff");
        }
        var zap = Math.floor(t * 7), bolt = function (x0, y0, x1, y1, sd) {
          ctx.strokeStyle = "#e8fdff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + x0, y + y0);
          for (var q = 1; q < 6; q++) ctx.lineTo(x + x0 + (x1 - x0) * q / 6 + (hash(sd + q) - 0.5) * 10, y + y0 + (y1 - y0) * q / 6 + (hash(sd + q * 3) - 0.5) * 10);
          ctx.lineTo(x + x1, y + y1); ctx.stroke();
          ctx.strokeStyle = "rgba(58,224,255,0.6)"; ctx.lineWidth = 4; ctx.stroke();
        };
        if (APEX.length > 1 && hash(zap) > 0.45) { var a1 = APEX[zap % APEX.length], a2 = APEX[(zap + 1) % APEX.length]; bolt(a1[0], a1[1] - 8, a2[0], a2[1] - 8, zap); }
        if (APEX.length && hash(zap + 50) > 0.75) { var a3 = APEX[zap % APEX.length]; bolt(a3[0], a3[1] - 8, a3[0] + (hash(zap + 7) - 0.5) * W2 * 1.6, -2, zap + 99); }
        for (k = 0; k < 4; k++) if (hash(zap + k * 13) > 0.6) r(Math.round(-W2 + hash(zap + k) * W2 * 2), Math.round(-hash(zap + k * 5) * HT), 2, 2, "#bff8ff");
      }
    }
    /* the goo wall ring (HOME.up.wall): its back half behind the home, its front half in front */
    function wallRing(front) {
      var lv = up.wall || 0; if (!lv) return;
      var n = 10 + lv * 4, rx = W2 + 34, ry = 24 + tier * 4, hh = 5 + lv * 2.4, k, a, px, py;
      for (k = 0; k < n; k++) {
        a = k / n * Math.PI * 2; py = Math.sin(a) * ry; if ((py > 0) !== front) continue;
        px = Math.cos(a) * rx;
        oval(px, py + 2, 9, 5, "rgba(0,0,0,0.25)");
        oval(px, py - hh / 2, 8, hh / 2 + 3, OUT); oval(px, py - hh / 2, 7, hh / 2 + 2, c);
        oval(px - 2, py - hh + 1, 2.5, 2, lite);
      }
    }
    /* the turrets (HOME.up.turret), where the sim shoots from (home-sim.js _homeTurrets) */
    function turrets() {
      var n = up.turret || 0, k, a, px, py, bob;
      for (k = 0; k < n; k++) {
        a = Math.PI / 2 + (k - (n - 1) / 2) * 1.1; px = Math.round(Math.cos(a) * 96); py = Math.round(Math.sin(a) * 30 + 6);
        bob = Math.round(Math.sin(t * 2 + k) * 1.5);
        oval(px, py + 2, 11, 4, "rgba(0,0,0,0.3)");
        r(px - 8, py - 16, 16, 17, OUT); r(px - 7, py - 15, 14, 15, STONE); r(px - 7, py - 15, 14, 3, STONE2); bricks(px - 7, py - 15, 14, 15, 5);
        oval(px, py - 22 + bob, 9, 8, OUT); oval(px, py - 22 + bob, 8, 7, c); oval(px - 3, py - 25 + bob, 2.5, 2, lite);
        r(px - 1, py - 22 + bob, 3, 3, OUT);
      }
    }
    ctx.save();
    if (TH.wobble && hv.alive) { var wq = Math.sin(t * 3.2) * 0.025; ctx.translate(x, y); ctx.scale(1 + wq, 1 - wq); ctx.translate(-x, -y); }   /* jello: it wobbles */
    oval(0, 4, W2 + 40, 24 + tier * 3, "rgba(0,0,0,0.3)");
    if (!hv.alive) {
      /* ruins */
      r(-50, -8, 26, 12, "#5a5660"); r(-18, -14, 30, 18, "#6a6670"); r(16, -6, 32, 10, "#5a5660"); r(-30, -22, 12, 10, "#4a4650");
      r(30, -40, 4, 36, "#3a3020"); r(26, -42, 12, 4, "#3a3020");
      oval(-4, 2, 30, 6, dark);
      ctx.restore(); return;
    }
    wallRing(false);
    if (tier === 0) {
      /* the slime hut: a gooey dome with a round door, dripping at the foot, a bubble on top */
      oval(0, 0, 54, 10, dark);
      dome(50, 50, OUT, 0); dome(47, 47, c, 0); dome(47, 16, dark, 0);
      dome(36, 40, mix(c, "#ffffff", 0.12), -2, -4);
      oval(-22, -32, 8, 5, "rgba(255,255,255,0.45)"); oval(-30, -24, 3, 3, "rgba(255,255,255,0.4)");
      drips(-40, 40, -4, c, 3);
      oval(4, -14, 12, 15, OUT); oval(4, -14, 10, 13, deep); r(-8, -6, 24, 7, deep);
      oval(1, -18, 3, 4, "rgba(255,255,255,0.15)");
      if (TH.drip === "icicle") { ctx.fillStyle = "rgba(42,74,106,0.5)"; for (i = 1; i < 4; i++) ctx.fillRect(x - 46 + i * 2, y - i * 12, 92 - i * 4, 1); ctx.fillRect(x - 20, y - 36, 1, 12); ctx.fillRect(x + 22, y - 36, 1, 12); ctx.fillRect(x - 32, y - 12, 1, 12); ctx.fillRect(x + 30, y - 24, 1, 12); }   /* an igloo */
      if (TH.drip === "lava") { ctx.fillStyle = "rgba(255,180,58," + (0.5 + 0.3 * Math.sin(t * 2)) + ")"; ctx.fillRect(x - 30, y - 22, 10, 2); ctx.fillRect(x - 21, y - 22, 2, 8); ctx.fillRect(x + 18, y - 34, 2, 10); ctx.fillRect(x + 18, y - 26, 12, 2); }
      var bb = (t * 0.6) % 1;
      oval(14, -50 - bb * 16, 4 - bb * 2, 4 - bb * 2, lite);
      APEX.push([0, -48, 1]); TOPS.push([-30, 60, -42]);
      flag(36, -62, 60, false);
    } else if (tier === 1) {
      /* the house: goo-plastered walls, a gooey roof dripping over the eaves, lit windows, a bubbling chimney */
      oval(0, 0, 58, 10, dark);
      r(-46, -50, 92, 52, OUT); r(-44, -48, 88, 48, WALL); if (TH.stone) bricks(-44, -48, 88, 48); r(-44, -14, 88, 14, WALL2);
      drips(-42, 42, -14, WALL2, 1);
      window_(-34, -38, 14, 12); window_(20, -38, 14, 12);
      r(-11, -30, 22, 30, OUT); r(-9, -28, 18, 28, deep); r(-9, -28, 18, 3, dark); oval(5, -14, 2, 2, "#ffd23a");
      r(24, -94, 14, 30, OUT); r(26, -92, 10, 28, STONE); r(26, -92, 10, 3, STONE2);
      var cb = (t * 0.7) % 1; oval(31, -98 - cb * 18, 5 - cb * 3, 5 - cb * 3, lite);
      APEX.push([0, -98, 1]); TOPS.push([-55, 110, -48]);
      poly([-60, -46, 60, -46, 0, -98], OUT); poly([-55, -48, 55, -48, 0, -94], RD); poly([-40, -48, 0, -84, 0, -94, -55, -48], RC);
      drips(-56, 56, -46, RD, 5);
      oval(-14, -76, 6, 3, "rgba(255,255,255,0.3)");
      flag(52, -96, 96, false);
    } else if (tier === 2) {
      /* the fortress: stone walls coated in goo along the top, two squat towers, a gate with your emblem */
      oval(0, 0, 90, 12, dark);
      r(-70, -54, 140, 56, OUT); r(-68, -52, 136, 52, STONE); bricks(-68, -52, 136, 52, 8);
      crenels(-66, 66, -52, STONE2); gooTop(-68, 136, -50);
      [-1, 1].forEach(function (sd) {
        var tx = sd < 0 ? -88 : 60;
        r(tx, -82, 28, 84, OUT); r(tx + 2, -80, 24, 80, STONE3); bricks(tx + 2, -80, 24, 80, 8);
        crenels(tx + 3, tx + 26, -80, STONE2); gooTop(tx + 2, 24, -78);
        APEX.push([tx + 14, -90, 0]);
        window_(tx + 9, -56, 9, 12);
      });
      r(-17, -40, 34, 42, OUT); r(-15, -38, 30, 40, deep); oval(0, -38, 15, 10, deep);
      ctx.fillStyle = "rgba(200,190,170,0.45)"; for (i = -12; i <= 12; i += 6) ctx.fillRect(x + i, y - 44, 2, 46);
      oval(0, -64, 9, 9, OUT); oval(0, -64, 7, 7, c); oval(-2, -67, 2.5, 2, lite);
      flag(-77, -132, 52, true);
    } else {
      /* the castle: a tall keep with a goo roof, two towers with pointed roofs and banners, the gate, the walls */
      oval(0, 0, 100, 14, dark);
      r(-30, -122, 60, 80, OUT); r(-28, -120, 56, 78, STONE2); bricks(-28, -120, 56, 78, 8);
      window_(-18, -104, 10, 14); window_(8, -104, 10, 14); window_(-5, -80, 10, 14);
      APEX.push([0, -166, 1]);
      poly([-36, -120, 36, -120, 0, -166], OUT); poly([-32, -122, 32, -122, 0, -162], RD); poly([-32, -122, 0, -162, 0, -122], RC);
      drips(-32, 32, -121, RC, 2);
      r(-74, -50, 148, 52, OUT); r(-72, -48, 144, 48, STONE); bricks(-72, -48, 144, 48, 8);
      crenels(-70, 70, -48, STONE2); gooTop(-72, 144, -46);
      [-1, 1].forEach(function (sd) {
        var tx = sd < 0 ? -96 : 66;
        r(tx, -100, 30, 102, OUT); r(tx + 2, -98, 26, 98, STONE3); bricks(tx + 2, -98, 26, 98, 8);
        window_(tx + 10, -80, 9, 12); window_(tx + 10, -50, 9, 12);
        APEX.push([tx + 15, -140, 0]);
        poly([tx - 4, -98, tx + 34, -98, tx + 15, -140], OUT); poly([tx - 1, -100, tx + 31, -100, tx + 15, -136], RC); poly([tx + 15, -136, tx + 31, -100, tx + 15, -100], RD);
        drips(tx, tx + 30, -99, RC, tx);
        flag(tx + 14, -166, 30, true);
      });
      r(-18, -40, 36, 42, OUT); r(-16, -38, 32, 40, deep); oval(0, -38, 16, 11, deep);
      ctx.fillStyle = "rgba(200,190,170,0.45)"; for (i = -12; i <= 12; i += 6) ctx.fillRect(x + i, y - 46, 2, 48);
      oval(0, -66, 10, 10, OUT); oval(0, -66, 8, 8, c); oval(-2, -69, 3, 2, lite);
      r(-4, -184, 3, 24, "#4a3a28"); oval(-3, -186, 3, 3, "#ffd23a");
    }
    deco();
    wallRing(true);
    turrets();
    /* turret shots: a quick goo bolt */
    for (i = shots.length - 1; i >= 0; i--) {
      var sh = shots[i], age = t - sh.t;
      if (age > 0.25 || age < -1) { shots.splice(i, 1); continue; }
      if (sh.side !== hv.side) continue;
      ctx.globalAlpha = 1 - age / 0.25;
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.tx, sh.ty); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.tx, sh.ty); ctx.stroke();
      ctx.fillStyle = lite; ctx.beginPath(); ctx.ellipse(sh.tx, sh.ty, 7, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    /* hurt: its health over it, and a red flash while it's being hit */
    if (hv.hp < hv.max) {
      r(-46, -HT - 16, 92, 8, "rgba(0,0,0,0.7)"); r(-45, -HT - 15, Math.round(90 * hv.hp / hv.max), 6, hv.hp / hv.max < 0.3 ? "#ff4a3a" : "#7ce07a");
    }
    if (hv.raiding && Math.floor(t * 6) % 2) dome(W2 + 8, HT + 8, "rgba(255,60,60,0.3)");
    ctx.restore();
  }
  var markSig = "", markN = 1;
  function tick() {
    hookMeta();
    var run = D.getRun && D.getRun(), hv = run && run.homeView;
    paintBox();
    if (hv && !hv.free && hv.alive) {                                   /* Dec 3: it grew */
      var tr = tierOf(hv);
      if (tick.tier != null && tr > tick.tier && hv.side === tick.side) { toast("Your home has grown into a " + LOOK_NAME[tr] + "!", "is-ready"); if (D.audio && D.audio.sfx) D.audio.sfx("level"); }
      tick.tier = tr; tick.side = hv.side;
      /* Dec 3: it changes with your slime's branch (water to ice, fire to magma...) */
      var BP = (D.BRANCH && D.BRANCH.pairs) || {}, ELN = (D.CLEAR && D.CLEAR.names) || {};
      if (tick.el && hv.el && hv.el !== tick.el && BP[tick.el] === hv.el) toast("Your home changes with your slime: it's " + (ELN[hv.el] || hv.el) + " now.", "is-ready");
      tick.el = hv.el || null;
    } else tick.tier = null;
    if (D.minimap && D.minimap.mark) {
      var all = (run && run.homes && run.homes.all) || [], sig = all.map(function (q) { return q.side + q.x + "," + q.y + (q.alive ? "" : "x"); }).join(";") + "|" + (hv && hv.side), i, q, own;
      if (sig !== markSig) {
        for (i = 0; i < markN; i++) D.minimap.unmark(i ? "home" + i : "home");
        markSig = sig; markN = 0;
        all.slice().sort(function (a, b) { return (hv && a.side === hv.side ? 0 : 1) - (hv && b.side === hv.side ? 0 : 1); }).forEach(function (q2) {
          own = hv && q2.side === hv.side;
          D.minimap.mark(markN ? "home" + markN : "home", { x: q2.x, y: q2.y, color: q2.alive ? bcol(q2.side) : "#777777", label: own ? (q2.alive ? "Home" : "Ruins") : bname(q2.side) + (q2.alive ? " home" : " ruins") });
          markN++;
        });
      }
    }
  }
  if (typeof document !== "undefined") setInterval(tick, 250);

  function guardianHome() { return null; }
  D.homeUi = { themeOf: function (el) { return THEME[el] || null; }, forRun: forRun, paintSetup: paintSetup, drawWorld: drawWorld, tierOf: tierOf, strength: strength, guardianHome: guardianHome, pref: load, modeOk: modeOk,
    isOut: function () { var r = D.getRun && D.getRun(), o = r && r.homes && r.homes.out, id = D.localSimId ? D.localSimId() : null; return !!(o && id != null && o.indexOf(id) >= 0); },
    cardInfo: cardInfo, setPick: setPick, picks: picks, pickName: pickName, chip: chip, mine: mine, myReport: myReport };
})(typeof window !== "undefined" ? window : this);
