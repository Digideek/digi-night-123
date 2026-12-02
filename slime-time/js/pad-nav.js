/* Slime Time: controller-friendly menus everywhere (17z33, Isaac).
 *
 * With a controller, every menu and window is driven the same way:
 *   D-pad / left stick   move to the nearest button in that direction (grids work as grids)
 *   A                    press it
 *   B                    close the window, or go back
 *   LB / RB              turn pages where a window has them (the Slimepedia)
 * A yellow ring shows where you are. It works on whatever is on top: a window (Daily, Slimepedia, Curses, the
 * Cabinet, Graphics help...) before the screen under it. The windows inside a run (skills, stats, feeding,
 * morph) keep their own controller handling in game.js; this steps in for everything else.
 * It listens through input.js gates (addGate), so the old one-step-at-a-time menu moves don't also fire. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var cur = null, layerEl = null;
  var SEL = "button, [role='button'], a[href], input[type='checkbox'], input[type='range'], select, .card, .keeper-card, .egg-card, .dex-cell, [tabindex='0']";
  /* the states game.js already drives itself with a controller */
  var OWN = { playing: 1, farm: 1, brawl: 1, keeper: 1, egg: 1 };

  function st() { return D.getState ? D.getState() : ""; }
  function pad() { return D.input && D.input.lastSource === "gamepad"; }
  function shown(n) {
    if (!n || n.disabled || !n.getClientRects().length) return false;
    var cs = getComputedStyle(n);
    if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return false;
    for (var p = n; p && p !== document.body; p = p.parentElement) if (p.hidden) return false;
    return true;
  }
  /* what's on top: the last open window, else the screen */
  function layer() {
    var wins = document.querySelectorAll(".profile-overlay, #gpu-help, .egg-drop, .modal-overlay"), i, w;
    for (i = wins.length - 1; i >= 0; i--) { w = wins[i]; if (shown(w) && getComputedStyle(w).display !== "none") return { el: w, win: true }; }
    if (OWN[st()]) return null;
    w = document.querySelector(".screen.is-on");
    return w ? { el: w, win: false } : null;
  }
  function items(el) {
    return Array.prototype.filter.call(el.querySelectorAll(SEL), function (n) { return shown(n) && !n.closest(".is-locked-nav"); });
  }
  function center(n) { var r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r }; }
  function mark(n) {
    Array.prototype.forEach.call(document.querySelectorAll(".pad-focus"), function (q) { if (q !== n) q.classList.remove("pad-focus"); });
    Array.prototype.forEach.call(document.querySelectorAll("button.is-selected"), function (q) { if (q !== n) q.classList.remove("is-selected"); });
    cur = n;
    if (!n) return;
    n.classList.add("pad-focus");
    try { n.focus({ preventScroll: true }); } catch (e) {}
    try { n.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
    if (n.matches && n.matches(".dex-cell, .ew-opt") === false && n.dispatchEvent) { /* hover styles for cards that use them */ }
  }
  function startOn(L, list) {
    var a = document.activeElement;
    if (a && L.el.contains(a) && list.indexOf(a) >= 0) return a;
    var pre = L.el.querySelector(".is-selected, .is-on.dex-tab, .px-primary, .setup-go, #btn-resume, .btn:not(.ghost)");
    if (pre && list.indexOf(pre) >= 0) return pre;
    return list[0];
  }
  function ensure() {
    var L = layer();
    if (!L) { if (cur) mark(null); layerEl = null; return null; }
    var list = items(L.el);
    if (!list.length) return { L: L, list: list };
    if (layerEl !== L.el || !cur || list.indexOf(cur) < 0) { layerEl = L.el; mark(startOn(L, list)); }
    return { L: L, list: list };
  }
  function move(dx, dy) {
    var E = ensure(); if (!E || !E.list.length) return false;
    var c = center(cur), best = null, bs = 1e9, wrap = null, ws = -1e9, i, n, p, vx, vy, along, perp, score;
    for (i = 0; i < E.list.length; i++) {
      n = E.list[i]; if (n === cur) continue;
      p = center(n); vx = p.x - c.x; vy = p.y - c.y;
      along = vx * dx + vy * dy; perp = Math.abs(vx * dy - vy * dx);
      /* a button straight across beats a nearer one far off to the side */
      if (along > 4) { score = along + perp * 2.2; if (score < bs) { bs = score; best = n; } }
      else if (perp < Math.max(c.r.width, c.r.height)) { score = -along - perp * 2; if (score > ws) { ws = score; wrap = n; } }
    }
    n = best || wrap;
    if (n) { mark(n); if (D.uiSfx) D.uiSfx("ui"); }
    return true;
  }
  function press() {
    var E = ensure(); if (!E || !cur) return false;
    var n = cur;
    if (n.tagName === "INPUT" && n.type === "checkbox") { n.click(); }
    else n.click();
    /* the window may have re-drawn itself: find our place again next time */
    setTimeout(function () { if (cur && !document.body.contains(cur)) { cur = null; ensure(); } }, 60);
    return true;
  }
  function key(k) { var ev = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }); (document.activeElement || document).dispatchEvent(ev); }
  function back() {
    var L = layer(); if (!L) return false;
    if (L.win) {
      var x = L.el.querySelector(".profile-x, [id$='-x'], .gh-close, #gh-ok, [data-close]");
      if (x && shown(x)) x.click(); else key("Escape");
      cur = null; layerEl = null;
      setTimeout(ensure, 60);
      return true;
    }
    /* a screen: game.js knows how to go back from some; for the rest, its Back button */
    if ({ paused: 1, shop: 1, bank: 1, lobby: 1, join: 1, gameover: 1, title: 1 }[st()]) return false;
    var b = L.el.querySelector("[id$='-back'], .setup-back, #btn-cos-back, #btn-lab-back, #btn-help-back");
    if (b && shown(b)) { b.click(); cur = null; layerEl = null; setTimeout(ensure, 80); return true; }
    return false;
  }

  function gate(name, d) {
    if (name === "navDir") {
      if (D.emotes && D.emotes.isOpen && D.emotes.isOpen()) return false;
      if (!layer()) return false;
      if (D.input.setSource) D.input.setSource("gamepad"); else D.input.lastSource = "gamepad";
      return move(d.dx, d.dy);
    }
    if (D.emotes && D.emotes.isOpen && D.emotes.isOpen()) return false;
    if (!pad()) return false;
    var L = layer();
    if (!L) return false;
    if (name === "nav") return true;                        /* navDir already moved us */
    if (name === "confirm") return press();
    if (name === "back") return back();
    if (name === "padButton" && L.win && (d === "lb" || d === "rb")) { key(d === "lb" ? "q" : "e"); setTimeout(function () { cur = null; ensure(); }, 60); return true; }
    if (name === "pause" && L.win) return back();
    return false;
  }
  var hooked = false;
  function hook() {
    if (hooked || !D.input || !D.input.addGate) return;
    hooked = true;
    D.input.addGate(gate);
  }
  if (typeof document !== "undefined") {
    var tries = setInterval(function () { hook(); if (hooked) clearInterval(tries); }, 200);
    /* keep the ring honest: a window closed, the screen changed, or the mouse took over */
    setInterval(function () {
      if (!pad()) { if (cur) mark(null); layerEl = null; return; }
      var L = layer();
      if (!L) { if (cur) mark(null); layerEl = null; return; }
      if (L.el !== layerEl || !cur || !document.body.contains(cur) || !shown(cur)) ensure();
    }, 150);
  }
  D.padNav = { move: move, press: press, back: back, current: function () { return cur; }, layer: function () { var L = layer(); return L && L.el; } };
})(typeof window !== "undefined" ? window : this);
