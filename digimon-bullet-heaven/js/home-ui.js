/* Digi Night: your home biome on screen (17z33, Isaac). The rules are in net/home-sim.js; data.js HOME.
 *   Setup     a row on the setup screen: your home biome (one of the eight), or Freelance; and, if the Digimon on
 *             your Hatchery stand is up to it, "station it at home" to guard the place.
 *   In a run  the home in the world (a den in your side's colours, its health over it when it's hurt, ruins when
 *             it falls), on the minimap, a box under the side meter with its health and the next raid, toasts for
 *             raids, hits, its fall, the guardian, and the land your partner needs to grow.
 *   After     how the stationed Digimon did goes back to the Hatchery (its mood, sometimes a stat point).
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
  function bcol(id) { return (D.WAR && D.WAR.color && D.WAR.color[id]) || "#ffffff"; }
  function load() {
    if (pref) return pref;
    try { pref = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { pref = null; }
    if (!pref || typeof pref !== "object") pref = { pick: "plains", guard: true };
    return pref;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {} }
  function modeOk(mode) { return !!(H() && H().modes.indexOf(mode || "open") >= 0); }
  /* the Hatchery Digimon that could stand guard: hatched to In-Training or more, and not the one going in */
  function guardSpec(takingHatchery) {
    var st = D.hatchery && D.hatchery.state ? D.hatchery.state() : null, e = st && st.egg, pers = null;
    if (!e || !(e.stage >= 2) || !e.form || takingHatchery) return null;
    pers = e.pers || (D.hatchLife && D.hatchLife.rules.persOf(e)) || null;
    return { form: e.form, stage: e.stage, pers: pers, name: (D.SPECIES[e.form] || {}).name || e.form };
  }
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
    h += "<p class='sh-cap'>" + (p.pick === "free" ? "Freelance: no home and no side. Every biome is out for you, and every kill pays " + Math.round((H().free.xp - 1) * 100) + "% more XP and " + Math.round((H().free.bits - 1) * 100) + "% more Bits." :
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
    if (e.type === "home.guardian" && e.o != null && e.o !== localId) return;   /* someone else's stationed one */
    if (e.type === "home.set" && (e.id === localId || e.id == null)) {
      if (e.free) toast("Freelance! No home and no side: every biome is out for you. Every kill pays more. Run amok.", "is-ready");
      else toast("Welcome home to " + bname(e.side) + ". Defend it: while it stands you can start over here. Hold land round it to grow stronger.", "is-ready");
      if (D.turf && D.turf.setHome) D.turf.setHome(e.free ? null : e.side, e.free, e.x, e.y);
    } else if (e.type === "home.raid") {
      if (e.soon != null) toast("Scouts report " + bname(e.from) + " gathering to raid your home in " + e.soon + " s!", "is-season is-war");
      else {
        toast(bname(e.from) + " is raiding your home: " + e.n + " Digimon" + (e.capt ? " led by a captain" : "") + "! Get back and drive them off.", "is-season is-war");
        if (D.minimap && D.minimap.mark) { D.minimap.mark("home-raid", { x: e.x, y: e.y, color: bcol(e.from), label: "Raid" }); clearTimeout(raidMark); raidMark = setTimeout(function () { D.minimap.unmark("home-raid"); }, 30000); }
        if (D.audio && D.audio.sfx) D.audio.sfx("hurt");
      }
    } else if (e.type === "home.hit") {
      if (Date.now() - lastHit > 15000) { lastHit = Date.now(); toast("Your home is under attack! (" + e.hp + " / " + e.max + ")", "is-season is-war"); }
    } else if (e.type === "home.fall") {
      toast("Your home has fallen. No more starting over, and the farm is gone. Hold on!", "is-season is-war");
      if (D.audio && D.audio.sfx) D.audio.sfx("dead");
    } else if (e.type === "home.guardian") {
      var nm = (D.SPECIES[e.form] || {}).name || e.form;
      toast(e.up ? "Your Hatchery " + nm + " stands guard at home." : "Your Hatchery " + nm + " was knocked out defending home. It will be fine, but it won't be happy.", e.up ? "is-ready" : "is-season is-war");
    } else if (e.type === "home.out" && e.id === localId) {
      toast("Your home has fallen, so your run is over. Your friends play on: you can watch them finish.", "is-season is-war");
    } else if (e.type === "home.respawn" && e.id === localId) {
      toast("Back home, as an egg. Your home took you in.", "is-ready");
    } else if (e.type === "evo.land" && e.id === localId) {
      toast("Your partner could grow stronger, but your side needs to hold more land round your home first (" + Math.round((e.need || 0) * 100) + "%, it holds " + Math.round((e.have || 0) * 100) + "%). Take some back!", "is-season is-war");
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
        "<small>" + (hv.raiding ? hv.raiding + " raider" + (hv.raiding > 1 ? "s" : "") + " at the walls!" : (hv.raid > 0 && hv.raid < 60 ? "Next raid in about " + hv.raid + " s" : "Holding")) + "</small>" : "<small>No more starting over. No farm.</small>");
  }
  /* the home on the map */
  function drawWorld(ctx, hv, t) {
    if (!hv || hv.free) return;
    var x = Math.round(hv.x), y = Math.round(hv.y), c = bcol(hv.side), i;
    function r(a, b, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x + a, y + b, w, h); }
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 92, 24, 0, 0, Math.PI * 2); ctx.fill();
    if (!hv.alive) {
      /* ruins */
      r(-50, -8, 26, 12, "#5a5660"); r(-18, -14, 30, 18, "#6a6670"); r(16, -6, 32, 10, "#5a5660"); r(-30, -22, 12, 10, "#4a4650");
      r(30, -40, 4, 36, "#3a3020"); r(26, -42, 12, 4, "#3a3020");
      ctx.restore(); return;
    }
    /* the stone ring */
    for (i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2; r(Math.round(Math.cos(a) * 80) - 7, Math.round(Math.sin(a) * 20) - 4, 14, 10, i % 2 ? "#8a8690" : "#a8a4b0"); }
    /* the den: a dome in your side's colours (drawn as a polygon: the GL canvas has no half-ellipses) */
    function dome(rx, ry, col, dy) { ctx.fillStyle = col; ctx.beginPath(); for (var k = 0; k <= 16; k++) { var an = Math.PI + k / 16 * Math.PI; var px = x + Math.cos(an) * rx, py = y - 6 + (dy || 0) + Math.sin(an) * ry; if (!k) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.closePath(); ctx.fill(); }
    dome(58, 54, "#1a1622"); dome(54, 50, c); dome(54, 50, "rgba(0,0,0,0.12)", 0);
    dome(40, 36, c, -2);
    ctx.fillStyle = "rgba(0,0,0,0.2)"; for (i = -2; i <= 2; i++) ctx.fillRect(x + i * 20 - 2, y - 50 + Math.abs(i) * 9, 4, 44 - Math.abs(i) * 9);
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(x - 30, y - 44, 18, 5); ctx.fillRect(x - 36, y - 38, 8, 4);
    r(-13, -32, 26, 26, "#1a1622"); r(-10, -29, 20, 23, "#2a2232"); r(-10, -29, 20, 4, "#3a3242");   /* the door */
    /* the egg emblem over the door */
    r(-6, -50, 12, 14, "#1a1622"); r(-5, -49, 10, 12, "#fff4d0"); r(-5, -44, 10, 3, c);
    /* the banner */
    r(56, -96, 5, 92, "#4a3a28"); r(54, -100, 9, 5, "#ffd23a");
    var wave = Math.sin(t * 3) * 3;
    ctx.fillStyle = "#1a1622"; ctx.beginPath(); ctx.moveTo(x + 60, y - 95); ctx.lineTo(x + 98 + wave, y - 86); ctx.lineTo(x + 60, y - 72); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + 61, y - 93); ctx.lineTo(x + 94 + wave, y - 86); ctx.lineTo(x + 61, y - 75); ctx.closePath(); ctx.fill();
    /* hurt: its health over it, and a red flash while it's being hit */
    if (hv.hp < hv.max) {
      r(-46, -78, 92, 8, "rgba(0,0,0,0.7)"); r(-45, -77, Math.round(90 * hv.hp / hv.max), 6, hv.hp / hv.max < 0.3 ? "#ff4a3a" : "#7ce07a");
    }
    if (hv.raiding && Math.floor(t * 6) % 2) dome(62, 58, "rgba(255,60,60,0.35)");
    ctx.restore();
  }
  var markSig = "", markN = 1;
  function tick() {
    hookMeta();
    var run = D.getRun && D.getRun(), hv = run && run.homeView;
    paintBox();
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

  /* ---------- after the run: the stationed one goes home ---------- */
  function guardianHome(rep) {
    if (!rep || !D.hatchery || !D.hatchLife || !D.profile || !D.profile.hatch) return null;
    var Hs = D.hatchery.rules.clean(D.profile.hatch()), e = Hs.egg, c, msg, s;
    if (!e || e.form !== rep.form) return null;
    c = D.hatchLife.rules.care(e);
    if (rep.fell) { c.mood = Math.max(0, c.mood - 20); c.energy = Math.max(0, c.energy - 30); msg = (D.SPECIES[e.form] || {}).name + " was knocked out guarding your home. It's back on the stand, worn out and sulking."; }
    else {
      c.mood = Math.min(100, c.mood + 10);
      if (rep.kills >= 4) { s = ["str", "vit", "agi"][rep.kills % 3]; c.train[s] = (c.train[s] || 0) + 1; }
      msg = (D.SPECIES[e.form] || {}).name + " guarded your home" + (rep.kills ? " and helped beat " + rep.kills + " raider" + (rep.kills > 1 ? "s" : "") : "") + (rep.kills >= 4 ? ": it learned from the fighting (+1 " + s.toUpperCase() + ")." : ". It's proud of itself.");
    }
    c.tally.guard = (c.tally.guard || 0) + 1;
    if (D.profile.save) D.profile.save();
    return msg;
  }
  D.homeUi = { forRun: forRun, paintSetup: paintSetup, drawWorld: drawWorld, guardianHome: guardianHome, pref: load, modeOk: modeOk,
    isOut: function () { var r = D.getRun && D.getRun(), o = r && r.homes && r.homes.out, id = D.localSimId ? D.localSimId() : null; return !!(o && id != null && o.indexOf(id) >= 0); },
    cardInfo: cardInfo, setPick: setPick, picks: picks, pickName: pickName, chip: chip, mine: mine, myReport: myReport };
})(typeof window !== "undefined" ? window : this);
