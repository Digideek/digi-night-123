/* The Shop on the front screen: accessories and skins for real money (Dec 1, Isaac).
 *
 * What is for sale: js/store-catalog.js (empty until Isaac says what goes in). Who owns what: the server
 * (shop-server.js), in the account's file, written only when Stripe says a payment went through. This file never
 * grants anything: it shows the list in two tabs, sends a signed-in player to Stripe's payment page, asks the server
 * what they own, and remembers what they chose to wear (dbh_wear, part of the save):
 *   one accessory per slot (head, face...), and one skin.
 * wear.js draws what you wear (head, face, back, float; hats.js the old hats); profile.js tells friends what you wear.
 * NOT DRAWN YET: skins. The shop can sell and equip them; the drawing comes with the first one.
 * Dec 3: the test code /dressup (premium.js) lets you wear everything for this session. REMOVE BEFORE LAUNCH.
 */
(function (global) {
  "use strict";
  var D = global.DBH = global.DBH || {};
  var KEY = "dbh_wear";
  var S = { live: false, signedIn: false, owned: {}, prices: {}, loaded: false, busy: false, note: "", tab: "accessory", debug: {}, trial: false };
  var PLACES = ["head", "face", "back", "float", "skin"];
  function has(it) { return !!(it && (S.owned[it.id] || S.trial)); }
  var box = null, raf = 0, t0 = 0;
  function ls() { try { return global.localStorage; } catch (e) { return null; } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function data() { return D.STORE || { items: [], byId: {}, kinds: [], slots: {} }; }
  function token() { return D.account && D.account.on && D.account.on() && D.account.token ? D.account.token() : ""; }
  function money(c) { return "$" + (c / 100).toFixed(2); }
  function post(what, body) {
    return fetch("api/shop/" + what, { method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); });
  }
  /* where an item is worn: an accessory's slot, or "skin" */
  function placeOf(it) { return it ? (it.kind === "skin" ? "skin" : (it.slot || "head")) : null; }
  function chosen() { var s = ls(), o = null; try { o = JSON.parse((s && s.getItem(KEY)) || "{}"); } catch (e) {} return (o && typeof o === "object") ? o : {}; }
  /* what you wear in a place ("head", "face", "skin"): its drawing, if the server says the item is yours */
  function wearing(place) {
    var id, it;
    place = place || "head";
    if (S.debug[place]) return S.debug[place];
    id = chosen()[place]; it = id && data().byId[id];
    return it && placeOf(it) === place && has(it) ? it.art : null;
  }
  /* everything you wear, for your friends' screens: { head: art, face: art, skin: art } */
  function worn() { var o = {}, any = false, i; for (i = 0; i < PLACES.length; i++) if (wearing(PLACES[i])) { o[PLACES[i]] = wearing(PLACES[i]); any = true; } return any ? o : null; }
  /* a friend's: { head, face, back, float } of drawings the shop sells in those places */
  function validAll(wr) { var o = {}, any = false, i, v; if (!wr) return null; for (i = 0; i < PLACES.length; i++) { v = valid(PLACES[i], wr[PLACES[i]]); if (v) { o[PLACES[i]] = v; any = true; } } return any ? o : null; }
  /* a friend says they wear this drawing in this place: is that a thing the shop sells there? */
  function valid(place, art) {
    var L = data().items, i;
    if (!art) return null;
    for (i = 0; i < L.length; i++) if (L[i].art === art && placeOf(L[i]) === place) return art;
    return null;
  }
  function wear(id, on) {
    var s = ls(), o = chosen(), it = data().byId[id], place = placeOf(it);
    if (!place) return;
    if (on === false || o[place] === id) delete o[place]; else o[place] = id;
    try { s.setItem(KEY, JSON.stringify(o)); } catch (e) {}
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
    if (!token()) { S.note = "Sign in with an account to buy. What you buy is kept with your account."; return paint(); }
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
    box = document.createElement("div"); box.id = "store"; box.hidden = true;
    box.innerHTML = '<div class="hs-panel"><button type="button" class="hs-x" id="hs-x" aria-label="Close">✕</button>' +
      '<h2>SHOP</h2><p class="hs-sub" id="hs-sub"></p><div class="hs-tabs" id="hs-tabs"></div><div class="hs-grid" id="hs-grid"></div><p class="hs-note" id="hs-note"></p>' +
      '<p class="hs-small">Accessories and skins are looks only: they change nothing about how your slime fights. Payments are taken by Stripe on its own page; this game never sees your card.</p></div>';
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
    var C = data(), L, h = "", i, it, own, on, price, why, k, kind = null, tabs = "";
    if (!box || box.hidden) return;
    for (i = 0; i < C.kinds.length; i++) {
      k = C.kinds[i]; if (k.id === S.tab) kind = k;
      tabs += '<button type="button" class="hs-tab' + (k.id === S.tab ? " is-on" : "") + '" data-tab="' + esc(k.id) + '">' + esc(k.name) + ' <small>' + C.items.filter(function (x) { return x.kind === k.id; }).length + '</small></button>';
    }
    $("hs-tabs").innerHTML = tabs;
    $("hs-sub").textContent = kind ? kind.blurb : "";
    L = C.items.filter(function (x) { return x.kind === S.tab; });
    for (i = 0; i < L.length; i++) {
      it = L[i]; own = has(it); on = own && chosen()[placeOf(it)] === it.id; price = S.prices[it.id] != null ? S.prices[it.id] : it.cents;
      why = !token() ? "Sign in to buy" : (!S.live ? "Coming soon" : "");
      h += '<div class="hs-card' + (own ? " is-own" : "") + (on ? " is-on" : "") + '"><canvas width="168" height="150" data-item="' + esc(it.id) + '"></canvas>' +
        '<b>' + esc(it.name) + '</b><span>' + esc(it.blurb || "") + (it.kind === "accessory" && C.slots[it.slot] ? ' <em>' + esc(C.slots[it.slot]) + '</em>' : "") + '</span>' +
        (own ? '<button type="button" class="hs-btn is-wear" data-wear="' + esc(it.id) + '">' + (on ? "Take off" : (it.kind === "skin" ? "Use" : "Wear")) + '</button><i class="hs-owned">Owned</i>'
          : '<button type="button" class="hs-btn is-buy" data-buy="' + esc(it.id) + '"' + (why || S.busy ? " disabled" : "") + '>' + (why ? esc(why) + " · " : "Buy · ") + money(price) + '</button>') + '</div>';
    }
    if (!L.length) h = '<p class="hs-empty">Nothing here yet. Check back soon.</p>';
    $("hs-grid").innerHTML = h;
    $("hs-note").textContent = S.note || (L.length && !token() ? "Sign in with an account to buy. What you buy is kept with your account." : "");
    Array.prototype.forEach.call(box.querySelectorAll("[data-tab]"), function (b) { b.addEventListener("click", function () { S.tab = this.getAttribute("data-tab"); S.note = ""; if (D.uiSfx) D.uiSfx("ui"); paint(); }); });
    Array.prototype.forEach.call(box.querySelectorAll("[data-buy]"), function (b) { b.addEventListener("click", function () { buy(this.getAttribute("data-buy")); }); });
    Array.prototype.forEach.call(box.querySelectorAll("[data-wear]"), function (b) { b.addEventListener("click", function () { wear(this.getAttribute("data-wear")); if (D.uiSfx) D.uiSfx("pick"); }); });
  }
  function frame(now) {
    var cvs, i, c, t, form, a, it;
    if (!box || box.hidden) { raf = 0; return; }
    raf = global.requestAnimationFrame(frame);
    t = ((now || 0) - t0) / 1000; form = previewForm();
    cvs = box.querySelectorAll("canvas[data-item]");
    for (i = 0; i < cvs.length; i++) {
      it = data().byId[cvs[i].getAttribute("data-item")];
      c = cvs[i].getContext("2d"); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 168, 150);
      c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(84, 128, 44, 9, 0, 0, Math.PI * 2); c.fill();
      try {
        if (D.sprites.preloadSpecies) D.sprites.preloadSpecies(form, true);
        if (D.sprites.clearLastDraw) D.sprites.clearLastDraw();
        D.sprites.drawPartner(c, form, 84, 126, 1, 2, t + i * 0.4, false, false, false);
        a = D.sprites.lastHatAnchor ? D.sprites.lastHatAnchor(84, 126) : null;
        if (it && a && D.wear && D.wear.has(it.art)) {
          if (placeOf(it) === "back") {                         /* wings go behind: draw them, then the slime again over them */
            c.clearRect(0, 0, 168, 150); c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(84, 128, 44, 9, 0, 0, Math.PI * 2); c.fill();
            D.wear.drawOne(c, it.art, a, t, { form: form }); D.sprites.drawPartner(c, form, 84, 126, 1, 2, t + i * 0.4, false, false, false);
          } else D.wear.drawOne(c, it.art, a, t, { form: form });
        } else if (it && placeOf(it) === "head" && a && D.hats) D.hats.draw(c, it.art, "shop" + i, a, t);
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
    open("Thank you! Finding what you bought...");
    was = Object.keys(S.owned).length;
    (function again() {
      refresh().then(function () {
        if (Object.keys(S.owned).length > was) { S.note = "Thank you! It is yours."; if (D.uiSfx) D.uiSfx("level"); return paint(); }
        if (++n < 12) return setTimeout(again, 2500);
        S.note = "Your payment is still being confirmed. It will be here shortly: open the shop again in a minute."; paint();
      });
    })();
  }
  D.store = { open: open, close: close, refresh: refresh, wearing: wearing, worn: worn, valid: valid, validAll: validAll, wear: wear, owned: function () { return Object.keys(S.owned); }, state: S,
    tryAll: function () { S.trial = true; paint(); } };
  /* the tester: wear any hat drawing, this session only, nothing owned. DBH.debugHat("tophat"), DBH.debugHat() to take it off */
  D.debugHat = function (art) { S.debug.head = art && D.HATS_DATA && D.HATS_DATA[art] ? art : null; return S.debug.head; };
  if (typeof document === "undefined") return;
  document.addEventListener("DOMContentLoaded", function () { setTimeout(function () { refresh(); landed(); }, 1200); });
})(typeof window !== "undefined" ? window : this);
