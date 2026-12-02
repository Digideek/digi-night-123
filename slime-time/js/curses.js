/* Slime Time: curses, the run modifiers (17z33, Isaac). On the setup screen, pick any of the curses in data.js
 * CURSES to make the run harder; each adds its bonus to the rank XP and Goo Coins the run pays (profile.js
 * rankPay). The world rules are in js/net/curse-sim.js. Online, the host's curses are the room's curses.
 * Your picks are remembered (dbh_curses_v1). */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var KEY = "dbh_curses_v1", picked = null;
  function all() { return D.CURSES || []; }
  function byId(id) { var L = all(), i; for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function load() {
    if (picked) return picked;
    try { picked = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { picked = []; }
    if (!Array.isArray(picked)) picked = [];
    picked = picked.filter(byId);
    return picked;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(picked)); } catch (e) {} }
  function bonus(list) { var b = 0; (list || []).forEach(function (id) { var c = byId(id); if (c) b += c.bonus || 0; }); return b; }
  function names(list) { return (list || []).map(function (id) { var c = byId(id); return c ? c.name : id; }); }
  /* the curses a new run starts with (none in Versus or a Duel) */
  function forRun(mode) { if (mode === "versus" || mode === "duel") return null; var l = load().slice(); return l.length ? l : null; }
  function label() { var l = load(); return l.length ? "CURSES +" + Math.round(bonus(l) * 100) + "%" : "CURSES: OFF"; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function open(onDone) {
    if (typeof document === "undefined") return;
    var old = document.getElementById("curse-box"); if (old) old.parentNode.removeChild(old);
    var box = document.createElement("div"); box.className = "profile-overlay"; box.id = "curse-box";
    (document.getElementById("app") || document.body).appendChild(box);
    function close() { if (box.parentNode) box.parentNode.removeChild(box); document.removeEventListener("keydown", key, true); if (onDone) onDone(); }
    function key(ev) { if (ev.key === "Escape") { close(); ev.preventDefault(); ev.stopPropagation(); } }
    document.addEventListener("keydown", key, true);
    box.addEventListener("click", function (ev) { if (ev.target === box) close(); });
    function render(focusId) {
      var l = load(), h = "<div class='profile-box curse-card'><button type='button' class='profile-x' id='curse-x' aria-label='Close'>&times;</button>" +
        "<h2>Curses</h2><p class='profile-lead'>Make the run harder on purpose. Every curse you take adds to the rank XP and Goo Coins the run pays at the end. Online, the host's curses count for everyone. Not in Versus or a Duel.</p><div class='curse-list'>";
      all().forEach(function (c) {
        var on = l.indexOf(c.id) >= 0;
        h += "<button type='button' class='curse-opt" + (on ? " is-on" : "") + "' data-c='" + c.id + "' aria-pressed='" + on + "'><i class='curse-box'>" + (on ? "✔" : "") + "</i><span><b>" + esc(c.name) + "</b><small>" + esc(c.text) + "</small></span><em>+" + Math.round((c.bonus || 0) * 100) + "%</em></button>";
      });
      h += "</div><div class='curse-total'>Bonus at the end: <b>+" + Math.round(bonus(l) * 100) + "%</b> rank XP and Goo Coins</div>" +
        "<div class='row center'><button type='button' class='btn ghost' id='curse-none'>No curses</button><button type='button' class='btn' id='curse-ok'>Done</button></div></div>";
      box.innerHTML = h;
      box.querySelector("#curse-x").addEventListener("click", close);
      box.querySelector("#curse-ok").addEventListener("click", close);
      box.querySelector("#curse-none").addEventListener("click", function () { picked = []; save(); if (D.uiSfx) D.uiSfx("ui"); render("curse-none"); });
      Array.prototype.forEach.call(box.querySelectorAll(".curse-opt"), function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-c"), l2 = load(), i = l2.indexOf(id);
          if (i >= 0) l2.splice(i, 1); else l2.push(id);
          save(); if (D.uiSfx) D.uiSfx(i >= 0 ? "ui" : "hurt"); render(id);
        });
      });
      var f = focusId ? (box.querySelector("[data-c='" + focusId + "']") || box.querySelector("#" + focusId)) : box.querySelector(".curse-opt");
      if (f) f.focus();
    }
    render();
  }
  D.curses = { all: all, byId: byId, picked: function () { return load().slice(); }, set: function (l) { picked = (l || []).filter(byId); save(); }, bonus: bonus, names: names, forRun: forRun, label: label, open: open };
})(typeof window !== "undefined" ? window : this);
