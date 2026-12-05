/* Slime Time — paid things (Dec 3, Isaac: "implement that metal slime, but put it behind a paywall... just silhouette
 * it... if I press enter slash metal slime, I can try it").
 *
 * The first paid thing is the Metal Egg (metal-line.js). Until it is bought its egg sits in the egg picker as a
 * silhouette ("Paid egg"), and it can't be had any other way: no Element Seed, no Hatchery, no random egg.
 *
 * Buying is not built yet: before launch this needs real payments and the purchase checked on the server, since
 * anything kept only in the browser can be faked. For now:
 *   owns(key)   true if bought (kept on this device, D.premium.grant) or being tried this session
 *   the test code: type  /metalslime  on any menu (the egg picker included) and press Enter, or just finish typing
 *   it. Metal opens for this session only (until the page reloads) and the Metal Egg is picked.
 *   REMOVE OR MOVE THE TEST CODE BEFORE LAUNCH: anyone who reads this file can type it.
 */
(function (global) {
  "use strict";
  var D = global.DBH = global.DBH || {};
  var KEY = "dbh_premium_v1", trial = {}, buf = "", swallow = 0;
  var CODES = { "/metalslime": "metal", "/gummyslime": "gummy", "/goldslime": "gold", "/dressup": "dressup" };       /* Dec 3: test codes. Remove before launch */
  function store() { try { return JSON.parse(global.localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function owns(k) { return !!(k && (trial[k] || store()[k])); }
  function grant(k) { var s = store(); s[k] = Date.now(); try { global.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function tryOut(k) { trial[k] = true; }
  var ITEMS = { metal: { name: "Metal Slime", egg: "metal", says: "Paid egg. It will be in the shop." }, gummy: { name: "Gummy Slime", egg: "gummy", says: "Paid egg. It will be in the shop." }, gold: { name: "Gold Slime", egg: "gold", says: "Paid egg. It will be in the shop." } };

  function banner(text) {
    var d = document.createElement("div");
    d.className = "premium-banner"; d.textContent = text;
    d.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99999;background:#14161c;color:#e6ecf4;border:2px solid #a6b0c2;" +
      "border-radius:8px;padding:10px 16px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5);pointer-events:none;transition:opacity .5s";
    document.body.appendChild(d);
    setTimeout(function () { d.style.opacity = "0"; }, 2600);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
  }
  function unlockByCode(k) {
    if (k === "dressup") {                                  /* Dec 3: every Shop accessory, worn free for this session */
      trial[k] = true;
      if (D.store && D.store.tryAll) D.store.tryAll();
      if (D.store && D.store.open) D.store.open("Test code: every accessory is yours to try until you reload. Pick Wear.");
      banner("Shop accessories unlocked to try (until you reload).");
      return;
    }
    tryOut(k);
    var it = ITEMS[k] || { name: k };
    if (D.menu && D.menu.setEgg && it.egg) D.menu.setEgg(it.egg);
    if (D.eggGrid && D.eggGrid.refresh) D.eggGrid.refresh();
    if (D.menu && D.menu.refresh) D.menu.refresh();
    banner(it.name + " unlocked to try (until you reload). Pick its egg and start.");
  }
  function typing(t) { return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable); }
  if (global.addEventListener) global.addEventListener("keydown", function (ev) {
    var st = D.getState ? D.getState() : "menu", code, k;
    if (typing(ev.target) || st === "playing") { buf = ""; return; }
    if (ev.key === "Enter" && Date.now() < swallow) { swallow = 0; ev.preventDefault(); ev.stopPropagation(); return; }   /* the Enter after the code */
    if (ev.key && ev.key.length === 1) buf = (buf + ev.key.toLowerCase()).replace(/\s+/g, "").slice(-24);
    else if (ev.key === "Backspace") buf = buf.slice(0, -1);
    for (code in CODES) {
      if (buf.slice(-code.length) === code) {
        k = CODES[code]; buf = "";
        if (!trial[k]) unlockByCode(k);
        swallow = Date.now() + 4000;
        if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); }
        return;
      }
    }
    if (ev.key === "Enter" && buf.indexOf("/") >= 0 && CODES[buf.slice(buf.lastIndexOf("/"))] == null) buf = "";
  }, true);

  D.premium = { owns: owns, grant: grant, tryOut: tryOut, ITEMS: ITEMS,
    /* is this egg (a D.EGGS entry) a paid one you don't have? */
    lockedEgg: function (def) { return !!(def && def.premium && !owns(def.premium)); } };
})(typeof window !== "undefined" ? window : this);
