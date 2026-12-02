/* Slime Time: playing on a phone (17z33, Isaac: "make it easier and simpler for cell phone users").
 * Everything here only happens on a phone: a touch screen whose short side is a phone's (not a tablet, not a
 * computer). It sets body.is-phone and adds:
 *
 *   Simple HUD      on by default: the HUD keeps only what you need in a fight; the rest is a tap away in
 *                   the run menu (≡). Switch it in the run menu.
 *   Battery saver   on by default: 30 frames a second and lighter effects, so the phone stays cool and the
 *                   battery lasts. Switch it in the run menu.
 *   Bigger buttons  the thumb buttons are bigger, and the run menu gains Slimepod, Emotes and War map, so the
 *                   HUD needs fewer buttons of its own.
 *   Landscape       held upright, a "turn your phone" card; a Full screen button there (and in the app
 *                   window) also locks it sideways where the phone allows.
 *   Touch tutorial  four quick cards the first time you play on a phone (the world waits).
 *   Get the app     a button on the main screen to add Slime Time to the home screen, so it opens full
 *                   screen like an app (Android: the install prompt; iPhone: how to do it from Share).
 * Kept in dbh_phone_v1. ?phone=1 forces phone mode (for testing on a computer). */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var KEY = "dbh_phone_v1", st = null, isPhone = false, installEvt = null, fxBefore = null;
  function $(id) { return document.getElementById(id); }
  function load() {
    if (st) return st;
    try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { st = null; }
    if (!st || typeof st !== "object") st = { simple: true, battery: true, tut: false };
    return st;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function detect() {
    try { if (/[?&]phone=1/.test(location.search)) return true; if (/[?&]phone=0/.test(location.search)) return false; } catch (e) {}
    var coarse = root.matchMedia && root.matchMedia("(pointer: coarse)").matches, touch = (navigator.maxTouchPoints || 0) > 0;
    var short = Math.min(screen.width || 9999, screen.height || 9999);
    return !!(coarse && touch && short <= 600);
  }
  function standalone() { try { return root.matchMedia("(display-mode: standalone)").matches || root.matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true; } catch (e) { return false; } }
  function isIos() { return /iPhone|iPad|iPod/.test(navigator.userAgent || ""); }

  /* ---------- the two switches ---------- */
  function apply() {
    var s = load(), b = document.body;
    b.classList.toggle("is-phone", isPhone);
    b.classList.toggle("phone-simple", isPhone && !!s.simple);
    if (!isPhone) { D.frameCap = 0; return; }
    D.frameCap = s.battery ? 30 : 0;
    if (s.battery) { if (fxBefore == null) fxBefore = !!D.reducedFx; D.reducedFx = true; }
    else if (fxBefore != null) { D.reducedFx = fxBefore; fxBefore = null; }
  }
  function set(k, v) { load()[k] = v; save(); apply(); }

  /* ---------- turn your phone ---------- */
  function fullscreen() {
    var el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    var p = null;
    try { if (rq && !document.fullscreenElement) p = rq.call(el, { navigationUI: "hide" }); } catch (e) {}
    function lock() { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {}); } catch (e) {} }
    if (p && p.then) p.then(lock, lock); else lock();
  }
  function buildRotate() {
    var r = document.createElement("div");
    r.id = "phone-rotate";
    r.innerHTML = "<div class='pr-card'><div class='pr-phone'><i></i></div><b>Turn your phone sideways</b><span>Slime Time is played in landscape.</span>" +
      (document.documentElement.requestFullscreen && !isIos() ? "<button type='button' class='btn' id='pr-full'>Full screen</button>" : "") + "</div>";
    document.body.appendChild(r);
    var f = $("pr-full"); if (f) f.addEventListener("click", fullscreen);
  }

  /* ---------- the run menu gets more ---------- */
  function extendSheet() {
    var grid = document.querySelector("#touch-sheet .ts-grid");
    if (!grid || $("ts-dv")) return !!grid;
    var add = [
      ["ts-dv", "Slimepod", function () { if (D.slimepod) D.slimepod.open(); }],
      ["ts-emote", "Emotes", function () { if (D.emotes) D.emotes.open(); }],
      ["ts-war", "War map", function () { if (D.warUi && D.warUi.toggle) D.warUi.toggle(); }],
      ["ts-bug", "Report a bug", function () { if (D.bugReport) D.bugReport.open(); }],
      ["ts-simple", "", function () { set("simple", !load().simple); paintSheet(); }, true],
      ["ts-battery", "", function () { set("battery", !load().battery); paintSheet(); }, true]
    ];
    add.forEach(function (a) {
      var b = document.createElement("button"); b.type = "button"; b.id = a[0]; b.className = "ts-phone" + (a[3] ? " ts-toggle" : ""); b.textContent = a[1];
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!a[3] && D.touchUi && D.touchUi.toggleSheet) D.touchUi.toggleSheet(false);
        a[2]();
      });
      grid.appendChild(b);
    });
    paintSheet();
    return true;
  }
  function paintSheet() {
    var s = load(), a = $("ts-simple"), b = $("ts-battery");
    if (a) { a.textContent = "Simple HUD: " + (s.simple ? "on" : "off"); a.classList.toggle("is-on", !!s.simple); }
    if (b) { b.textContent = "Battery saver: " + (s.battery ? "on" : "off"); b.classList.toggle("is-on", !!s.battery); }
  }

  /* ---------- the first time: a few cards ---------- */
  var TUT = [
    { at: "left", title: "Move", text: "Put your thumb anywhere on the left side and drag. Your keeper walks that way, and your partner follows." },
    { at: "center", title: "You are the slime", text: "You steer; your moves fire by themselves. Tap a wild slime to aim at that one." },
    { at: "#tp-burst", title: "Warp", text: "This fills up as you fight. When it glows, tap it: your partner warps up for a while. Feed and Ranch sit next to it." },
    { at: "#tp-menu", title: "Everything else", text: "Skills, Status, your Slimepod, emotes, the war map and the phone settings are in this menu. Pause is beside it." }
  ];
  var tutStep = -1, tutBox = null;
  function tutHold(on) { var A = D.getMissionAuth && D.getMissionAuth(); if (A && A.setLocalPause && !(D.online && D.online.active && D.online.active())) A.setLocalPause(on); }
  function tutShow() {
    var s = TUT[tutStep], r, el, x = 50, y = 50, ring = "";
    if (!tutBox) { tutBox = document.createElement("div"); tutBox.id = "phone-tut"; ($("app") || document.body).appendChild(tutBox); tutBox.addEventListener("click", tutNext); }
    if (s.at === "left") { x = 22; y = 70; ring = "is-wide"; }
    else if (s.at === "center") { x = 50; y = 45; }
    else if ((el = document.querySelector(s.at)) && el.getClientRects().length) { r = el.getBoundingClientRect(); x = (r.left + r.width / 2) / innerWidth * 100; y = (r.top + r.height / 2) / innerHeight * 100; }
    tutBox.innerHTML = "<i class='pt-ring " + ring + "' style='left:" + x + "%;top:" + y + "%'></i>" +
      "<div class='pt-card' style='" + (x > 55 ? "left:6%;" : "right:6%;") + (y > 55 ? "top:10%;" : "bottom:12%;") + "'><small>" + (tutStep + 1) + " / " + TUT.length + "</small><b>" + s.title + "</b><span>" + s.text + "</span><em>Tap to " + (tutStep === TUT.length - 1 ? "play" : "go on") + "</em></div>";
  }
  function tutNext(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    tutStep++;
    if (tutStep >= TUT.length) { if (tutBox) tutBox.remove(); tutBox = null; tutStep = -1; set("tut", true); tutHold(false); return; }
    tutShow();
  }
  function tutMaybe() {
    if (!isPhone || load().tut || tutStep >= 0) return;
    var run = D.getRun && D.getRun();
    if (!run || !D.getState || D.getState() !== "playing" || (run.time || 0) < 3) return;
    if (!document.body.classList.contains("touch-ui")) return;
    tutStep = 0; tutHold(true); tutShow();
  }

  /* ---------- get the app ---------- */
  root.addEventListener && root.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; paintInstall(); });
  root.addEventListener && root.addEventListener("appinstalled", function () { installEvt = null; paintInstall(); });
  function paintInstall() { var b = $("hub-install"); if (b) b.hidden = !isPhone || standalone(); }
  function openInstall() {
    if (installEvt) { var ev = installEvt; installEvt = null; try { ev.prompt(); } catch (e) {} paintInstall(); return; }
    var old = $("install-box"); if (old) old.remove();
    var box = document.createElement("div"); box.className = "profile-overlay"; box.id = "install-box";
    var steps = isIos() ? "<li>Tap the <b>Share</b> button (the square with an arrow) at the bottom of Safari.</li><li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Slime Time from its icon: it fills the screen like an app.</li>"
      : "<li>Tap the browser's <b>menu</b> (the three dots).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Open Slime Time from its icon: it fills the screen like an app, sideways.</li>";
    box.innerHTML = "<div class='profile-box install-card'><button type='button' class='profile-x' id='install-x' aria-label='Close'>&times;</button><h2>Slime Time on your home screen</h2>" +
      "<p class='profile-lead'>Add it to your home screen and it opens full screen like an app: no address bar, more room to play. Your account and progress stay the same.</p><ol class='dl-steps'>" + steps + "</ol>" +
      "<div class='row center'>" + (document.documentElement.requestFullscreen && !isIos() ? "<button type='button' class='btn ghost' id='install-full'>Just go full screen now</button>" : "") + "<button type='button' class='btn' id='install-ok'>Got it</button></div></div>";
    ($("app") || document.body).appendChild(box);
    function close() { box.remove(); }
    $("install-x").addEventListener("click", close); $("install-ok").addEventListener("click", close);
    var f = $("install-full"); if (f) f.addEventListener("click", function () { close(); fullscreen(); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
  }
  function addInstallChip() {
    var top = $("hub-top"); if (!top || $("hub-install")) return !!top;
    var b = document.createElement("button"); b.type = "button"; b.id = "hub-install"; b.className = "btn hub-chip is-install"; b.textContent = "Get the app"; b.hidden = true;
    b.addEventListener("click", function () { if (D.uiSfx) D.uiSfx("ui"); openInstall(); });
    top.insertBefore(b, top.firstChild);
    paintInstall();
    return true;
  }

  function init() {
    isPhone = detect();
    apply();
    if (!isPhone) return;
    buildRotate();
    try { if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(function () {}); } catch (e) {}
    var tries = 0, t = setInterval(function () { var a = addInstallChip(), b = extendSheet(); if ((a && b) || ++tries > 120) clearInterval(t); }, 500);
    /* game.js sets up its effects switch after this file: apply the battery saver again once it has */
    var fxDone = false;
    setInterval(function () { if (!fxDone && D.getState) { fxDone = true; fxBefore = null; apply(); } tutMaybe(); if (!$("hub-install")) addInstallChip(); if (!$("ts-dv")) extendSheet(); }, 700);
    /* the first tap anywhere: full screen and sideways, where the phone allows it (not over a page that's
       already an installed app) */
    if (!standalone() && !isIos()) document.addEventListener("pointerup", function first() { document.removeEventListener("pointerup", first); if (load().autoFull !== false) fullscreen(); }, { once: true });
  }
  if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init(); }
  D.phone = { isPhone: function () { return isPhone; }, settings: function () { return load(); }, set: set, fullscreen: fullscreen, openInstall: openInstall, _tut: function () { tutStep = 0; tutShow(); } };
})(typeof window !== "undefined" ? window : this);
