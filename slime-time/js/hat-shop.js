/* The hat shop on the front screen (Dec 1, Isaac: "a shop... that we will use for real money").
 *
 * What is for sale: js/hat-shop-data.js. Who owns what: the server (shop-server.js), in the account's file,
 * written only when Stripe says a payment went through. This file never grants anything: it shows the hats,
 * sends a signed-in player to Stripe's payment page, asks the server what they own, and remembers which owned
 * hat they chose to wear (dbh_hat, part of the save). hats.js draws it; profile.js tells friends.
 *
 * No account, or the shop not switched on (HOSTING.md): the hats are shown with their prices and Buy says why not.
 */
(function (global) {
  "use strict";
  var D = global.DBH = global.DBH || {};
  var KEY = "dbh_hat";
  var S = { live: false, signedIn: false, owned: {}, prices: {}, loaded: false, busy: false, note: "", debug: null };
  var box = null, raf = 0, t0 = 0;
  function ls() { try { return global.localStorage; } catch (e) { return null; } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function data() { return D.HAT_SHOP || { items: [], byId: {} }; }
  function token() { return D.account && D.account.on && D.account.on() && D.account.token ? D.account.token() : ""; }
  function money(c) { return "$" + (c / 100).toFixed(2); }
  function post(what, body) {
    return fetch("api/shop/" + what, { method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); });
  }
  /* a hat drawing that exists and is on the list (or the tester's) */
  function valid(hat) {
    var L = data().items, i;
    if (!hat || !D.HATS_DATA || !D.HATS_DATA[hat]) return null;
    for (i = 0; i < L.length; i++) if (L[i].hat === hat) return hat;
    return null;
  }
  function itemOfHat(hat) { var L = data().items, i; for (i = 0; i < L.length; i++) if (L[i].hat === hat) return L[i]; return null; }
  function chosen() { var s = ls(); try { return (s && s.getItem(KEY)) || ""; } catch (e) { return ""; } }
  /* the hat on your slime right now: the one you chose, if the server says it is yours */
  function wearing() {
    var h, it;
    if (S.debug) return S.debug;
    h = valid(chosen()); it = h && itemOfHat(h);
    return it && S.owned[it.id] ? h : null;
  }
  function wear(hat) {
    var s = ls();
    try { if (hat) s.setItem(KEY, hat); else s.removeItem(KEY); } catch (e) {}
    if (D.account && D.account.sync) D.account.sync();
    paint();
  }
  function refresh() {
    /* no accounts here (a game run at home with start-online.bat): there is no shop to ask */
    if (typeof fetch === "undefined" || !/^https?:$/.test(global.location.protocol) || !(D.account && D.account.enabled)) { S.loaded = true; S.live = false; paint(); return Promise.resolve(S); }
    return post("catalog", { token: token() }).then(function (j) {
      var i;
      S.loaded = true;
      if (!j || !j.ok) { S.live = false; return S; }
      S.live = !!j.live; S.signedIn = !!j.signedIn; S.owned = {}; S.prices = {};
      for (i = 0; i < (j.owned || []).length; i++) S.owned[j.owned[i]] = true;
      for (i = 0; i < (j.items || []).length; i++) S.prices[j.items[i].id] = j.items[i].cents;
      return S;
    }, function () { S.loaded = true; S.live = false; return S; }).then(function (s) { paint(); return s; });
  }
  function buy(id) {
    var it = data().byId[id];
    if (!it || S.busy) return;
    if (!token()) { S.note = "Sign in with an account to buy a hat. Hats are kept with your account."; return paint(); }
    if (!S.live) { S.note = "The shop is not open yet."; return paint(); }
    S.busy = true; S.note = "Opening the payment page..."; paint();
    post("checkout", { token: token(), item: id }).then(function (j) {
      S.busy = false;
      if (j && j.ok && /^https:\/\/[a-z0-9.-]*stripe\.com\//i.test(j.url || "")) { global.location.href = j.url; return; }   /* only ever to Stripe */
      S.note = (j && j.reason) || "That did not work. Try again in a moment."; paint();
    }, function () { S.busy = false; S.note = "That did not work. Try again in a moment."; paint(); });
  }
  /* ---- the screen ---- */
  function build() {
    if (box) return;
    box = document.createElement("div"); box.id = "hat-shop"; box.hidden = true;
    box.innerHTML = '<div class="hs-panel"><button type="button" class="hs-x" id="hs-x" aria-label="Close">✕</button>' +
      '<h2>HAT SHOP</h2><p class="hs-sub" id="hs-sub"></p><div class="hs-grid" id="hs-grid"></div><p class="hs-note" id="hs-note"></p>' +
      '<p class="hs-small">Hats are looks only: they change nothing about how your slime fights. Payments are taken by Stripe on its own page; this game never sees your card.</p></div>';
    document.body.appendChild(box);
    $("hs-x").addEventListener("click", close);
    box.addEventListener("click", function (ev) { if (ev.target === box) close(); });
    document.addEventListener("keydown", function (ev) { if (!box.hidden && ev.key === "Escape") { close(); ev.stopPropagation(); ev.preventDefault(); } }, true);
  }
  function previewForm() {
    var f = null;
    try { f = D.profile && D.profile.card ? (D.profile.card() || {}).pic : null; } catch (e) {}
    return (f && D.SPECIES && D.SPECIES[f] && !/^egg/.test(f)) ? f : "plub";
  }
  function paint() {
    var L = data().items, h = "", i, it, own, on, price, why;
    if (!box || box.hidden) return;
    $("hs-sub").textContent = !S.loaded ? "Loading..." : (!token() ? "Sign in with an account to buy. Hats are kept with your account." : (S.live ? "Pick a hat for your slime." : "The shop is not open yet. Here is what is coming."));
    for (i = 0; i < L.length; i++) {
      it = L[i]; own = !!S.owned[it.id]; on = own && wearing() === it.hat; price = S.prices[it.id] != null ? S.prices[it.id] : it.cents;
      why = !token() ? "Sign in to buy" : (!S.live ? "Coming soon" : "");
      h += '<div class="hs-card' + (own ? " is-own" : "") + (on ? " is-on" : "") + '"><canvas width="168" height="150" data-hat="' + esc(it.hat) + '"></canvas>' +
        '<b>' + esc(it.name) + '</b><span>' + esc(it.blurb) + '</span>' +
        (own ? '<button type="button" class="hs-btn is-wear" data-wear="' + esc(on ? "" : it.hat) + '">' + (on ? "Take off" : "Wear") + '</button><i class="hs-owned">Owned</i>'
          : '<button type="button" class="hs-btn is-buy" data-buy="' + esc(it.id) + '"' + (why || S.busy ? " disabled" : "") + '>' + (why ? esc(why) + " · " : "Buy · ") + money(price) + '</button>') + '</div>';
    }
    $("hs-grid").innerHTML = h;
    $("hs-note").textContent = S.note || "";
    Array.prototype.forEach.call(box.querySelectorAll("[data-buy]"), function (b) { b.addEventListener("click", function () { buy(this.getAttribute("data-buy")); }); });
    Array.prototype.forEach.call(box.querySelectorAll("[data-wear]"), function (b) { b.addEventListener("click", function () { wear(this.getAttribute("data-wear")); if (D.uiSfx) D.uiSfx("pick"); }); });
  }
  function frame(now) {
    var cvs, i, c, t, form, a;
    if (!box || box.hidden) { raf = 0; return; }
    raf = global.requestAnimationFrame(frame);
    t = ((now || 0) - t0) / 1000; form = previewForm();
    cvs = box.querySelectorAll("canvas[data-hat]");
    for (i = 0; i < cvs.length; i++) {
      c = cvs[i].getContext("2d"); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 168, 150);
      c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(84, 128, 44, 9, 0, 0, Math.PI * 2); c.fill();
      try {
        if (D.sprites.preloadSpecies) D.sprites.preloadSpecies(form, true);
        if (D.sprites.clearLastDraw) D.sprites.clearLastDraw();
        D.sprites.drawPartner(c, form, 84, 126, 1, 2, t + i * 0.4, false, false, false);
        a = D.sprites.lastHatAnchor ? D.sprites.lastHatAnchor(84, 126) : null;
        if (a && D.hats) D.hats.draw(c, cvs[i].getAttribute("data-hat"), "shop" + i, a, t);
      } catch (e) {}
    }
  }
  function open(note) {
    build();
    box.hidden = false; S.note = note || "";
    if (D.sprites && D.sprites.preloadSpecies) { try { D.sprites.preloadSpecies(previewForm(), true); } catch (e) {} }
    paint(); refresh();
    if (!raf) { t0 = (global.performance && performance.now()) || 0; raf = global.requestAnimationFrame(frame); }
  }
  function close() { if (box) box.hidden = true; if (D.uiSfx) D.uiSfx("ui"); }
  /* back from Stripe: ?shop=thanks (paid: Stripe's message to the server can be a few seconds behind) or ?shop=back */
  function landed() {
    var m = /[?&]shop=(thanks|back)\b/.exec(global.location.search || ""), was, n = 0;
    if (!m) return;
    try { global.history.replaceState(null, "", global.location.pathname); } catch (e) {}
    if (m[1] === "back") return open("No payment was taken.");
    open("Thank you! Finding your new hat...");
    was = Object.keys(S.owned).length;
    (function again() {
      refresh().then(function () {
        if (Object.keys(S.owned).length > was) { S.note = "Thank you! It is yours: press Wear."; if (D.uiSfx) D.uiSfx("level"); return paint(); }
        if (++n < 12) return setTimeout(again, 2500);
        S.note = "Your payment is still being confirmed. Your hat will be here shortly: open the shop again in a minute."; paint();
      });
    })();
  }
  D.hatShop = { open: open, close: close, refresh: refresh, wearing: wearing, valid: valid, wear: wear, owned: function () { return Object.keys(S.owned); }, state: S };
  /* the tester: any hat, this session only, nothing owned */
  D.debugHat = function (hat) { S.debug = hat && D.HATS_DATA && D.HATS_DATA[hat] ? hat : null; return S.debug; };
  if (typeof document === "undefined") return;
  document.addEventListener("DOMContentLoaded", function () { setTimeout(function () { refresh(); landed(); }, 1200); });
})(typeof window !== "undefined" ? window : this);
