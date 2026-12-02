/* Slime Time: "Report a bug" (17z33, Isaac). Loaded first, so it hears every error from the start.
 *
 * Open it from the pause screen, the game-over screen, the What's new window, the phone's run menu, or F8.
 * The player writes what happened; the game adds what it was doing: build, screen, mode, partner, run time,
 * online or not, curses, the device and graphics chip, the frame rate, the last errors and the last things
 * that happened in the run. It goes to the server (bugs-server.js: POST api/bug). If the server can't be
 * reached (the game opened from a file, no internet), the player can copy the report instead. */
(function (root) {
  "use strict";
  /* data.js later replaces window.DBH with a new object, so always look it up fresh */
  var BUILD = "2026-11-17z33 build 55", D = {};
  function fresh() { D = root.DBH || D; return D; }
  var errors = [], events = [], box = null;

  /* ---------- listening from the start ---------- */
  function note(msg, where) { fresh();
    msg = String(msg || "").slice(0, 300);
    if (!msg) return;
    var last = errors[errors.length - 1];
    if (last && last.msg === msg) { last.n = (last.n || 1) + 1; return; }
    errors.push({ msg: msg, where: String(where || "").slice(0, 160), t: Math.round(performance.now() / 1000), st: D.getState ? D.getState() : "" });
    if (errors.length > 25) errors.shift();
  }
  root.addEventListener("error", function (e) { note(e.message || (e.error && e.error.message), (e.filename || "").split("/").pop() + ":" + (e.lineno || 0) + ":" + (e.colno || 0) + (e.error && e.error.stack ? " | " + String(e.error.stack).split("\n").slice(1, 3).join(" ").trim() : "")); });
  root.addEventListener("unhandledrejection", function (e) { var r = e.reason; note("Promise: " + (r && r.message ? r.message : r), r && r.stack ? String(r.stack).split("\n")[1] : ""); });
  var cerr = console.error;
  console.error = function () { try { note(Array.prototype.map.call(arguments, function (a) { return a && a.message ? a.message : (typeof a === "object" ? JSON.stringify(a) : String(a)); }).join(" "), "console"); } catch (e) {} return cerr.apply(console, arguments); };
  /* the last things that happened in a run (daily.js's D.meta bus) */
  var hooked = false;
  function hook() { fresh();
    if (hooked || !D.meta || !D.meta.on) return;
    hooked = true;
    D.meta.on(function (what, e) {
      if (what !== "event" || !e || !e.type || e.type === "kill" && events.length && events[events.length - 1].indexOf("kill") === 0) return;
      events.push(e.type + (e.to ? ">" + e.to : "") + (e.kind ? "(" + e.kind + ")" : ""));
      if (events.length > 20) events.shift();
    });
  }
  setTimeout(hook, 0); setTimeout(hook, 2000); setTimeout(hook, 6000);

  /* ---------- what the game was doing ---------- */
  function ctx() { fresh();
    var c = { build: BUILD, at: new Date().toISOString() }, run = D.getRun ? D.getRun() : null, st = D.getState ? D.getState() : "?";
    try {
      c.where = st + (run ? " (" + (run.mode || "open") + ")" : "");
      c.screen = innerWidth + "x" + innerHeight + " @" + (devicePixelRatio || 1);
      c.device = (D.phone && D.phone.isPhone && D.phone.isPhone() ? "phone, " : "") + (D.input && D.input.lastSource ? D.input.lastSource + ", " : "") + (navigator.userAgent || "").replace(/Mozilla\/5\.0 /, "").slice(0, 160);
      if (D.gpuHelp && D.gpuHelp.detect) { var g = D.gpuHelp.detect(); c.gpu = (g && (g.kind + ": " + (g.renderer || ""))) || ""; }
      if (D.perfHud && typeof D.perfHud.fps === "function") c.fps = D.perfHud.fps();
      c.online = D.online && D.online.role && D.online.role() ? D.online.role() + ", " + ((run && run.others) ? run.others.length + 1 : 1) + " players" : "solo";
      if (run) {
        c.run = { time: Math.round(run.time || 0), form: run.form, level: run.level, keeperLevel: run.keeperLevel, hp: Math.round(run.hp || 0) + "/" + Math.round(run.maxHp || 0), kills: run.kills,
          curses: run.curses || null, x: Math.round(run.x || 0), y: Math.round(run.y || 0), biome: D.world && D.world.biomeAt ? (D.world.biomeAt(run.x, run.y) || {}).id : null,
          season: run.season || null, gear: run.gear ? { dv: run.gear.dv, sigil: run.gear.sigil } : null };
        var A = D.getMissionAuth && D.getMissionAuth();
        if (A && A.sim) c.run.sim = { enemies: (A.sim.enemies || []).length, bullets: (A.sim.bullets || []).length, phase: A.sim.phase, t: Math.round(A.sim.time || 0) };
      }
      c.rank = D.profile && D.profile.rank ? D.profile.rank.now().rank : null;
      c.events = events.slice();
      c.errors = errors.slice();
    } catch (e) { c.ctxError = String(e && e.message); }
    return c;
  }

  /* ---------- the window ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function solo() { fresh(); return !(D.online && D.online.active && D.online.active()); }
  function hold(on) { fresh(); var A = D.getMissionAuth && D.getMissionAuth(), s = D.getState ? D.getState() : ""; if (A && A.setLocalPause && solo() && (s === "playing" || s === "paused")) A.setLocalPause(on || s === "paused"); }
  function close() { if (box && box.parentNode) { box.parentNode.removeChild(box); hold(false); } box = null; document.removeEventListener("keydown", key, true); }
  function key(e) { if (e.key === "Escape") { close(); e.preventDefault(); e.stopPropagation(); } else e.stopPropagation(); }
  function open() { fresh();
    if (box) return;
    var c = ctx(), name = "";
    try { name = (D.profile && D.profile.get && D.profile.get() && D.profile.get().name) || ""; } catch (e) {}
    box = document.createElement("div"); box.className = "profile-overlay"; box.id = "bug-box";
    box.innerHTML = "<div class='profile-box bug-card'><button type='button' class='profile-x' id='bug-x' aria-label='Close'>&times;</button>" +
      "<h2>Report a bug</h2><p class='profile-lead'>Something broke, looked wrong, or felt unfair? Say what happened and what you expected. The game adds what it was doing, so the more you say about <i>what you did</i>, the easier it is to fix.</p>" +
      "<label class='bug-l'>What happened?<textarea id='bug-text' maxlength='3000' rows='5' placeholder='e.g. I opened a pylon chest during the night and my partner froze in place. It happened twice.'></textarea></label>" +
      "<label class='bug-l bug-name'>Your name (so I know who to ask)<input type='text' id='bug-name' maxlength='24' value='" + esc(name) + "'></label>" +
      "<label class='bug-chk'><input type='checkbox' id='bug-ctx' checked> Include the game's details (no passwords, nothing personal)</label>" +
      "<details class='bug-det'><summary>What the game will send</summary><pre>" + esc(JSON.stringify(c, null, 1)) + "</pre></details>" +
      "<p class='bug-msg' id='bug-msg'></p>" +
      "<div class='row center'><button type='button' class='btn ghost' id='bug-copy'>Copy instead</button><button type='button' class='btn' id='bug-send'>Send report</button></div></div>";
    (document.getElementById("app") || document.body).appendChild(box);
    hold(true);
    document.addEventListener("keydown", key, true);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.querySelector("#bug-x").addEventListener("click", close);
    function report() { return { name: box.querySelector("#bug-name").value.trim(), text: box.querySelector("#bug-text").value.trim(), ctx: box.querySelector("#bug-ctx").checked ? c : { build: BUILD } }; }
    function msg(t, cls) { var m = box.querySelector("#bug-msg"); m.textContent = t; m.className = "bug-msg " + (cls || ""); }
    box.querySelector("#bug-send").addEventListener("click", function () {
      var r = report(), b = box.querySelector("#bug-send");
      if (!r.text) { msg("Write a line about what happened first.", "is-bad"); box.querySelector("#bug-text").focus(); return; }
      b.disabled = true; msg("Sending…");
      fetch("api/bug", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) })
        .then(function (res) { return res.json().catch(function () { return { ok: res.ok }; }); })
        .then(function (j) {
          if (j && j.ok) { msg("Sent. Thank you, that really helps!", "is-ok"); if (D.uiSfx) D.uiSfx("level"); setTimeout(close, 1600); }
          else { b.disabled = false; msg((j && j.reason) || "It didn't send. Try again, or press Copy instead and send it to Isaac.", "is-bad"); }
        })
        .catch(function () { b.disabled = false; msg("Couldn't reach the server. Press Copy instead and send it to Isaac.", "is-bad"); });
    });
    box.querySelector("#bug-copy").addEventListener("click", function () {
      var txt = JSON.stringify(report(), null, 1);
      function done() { msg("Copied. Paste it in a message to Isaac.", "is-ok"); }
      try { navigator.clipboard.writeText(txt).then(done, fallback); } catch (e) { fallback(); }
      function fallback() { var t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) { msg("Couldn't copy here.", "is-bad"); } t.remove(); }
    });
    setTimeout(function () { var t = box && box.querySelector("#bug-text"); if (t) t.focus(); }, 50);
  }
  root.addEventListener("keydown", function (e) { if (e.key === "F8" && !e.repeat) { e.preventDefault(); open(); } });
  var api = { open: open, close: close, ctx: ctx, errors: function () { return errors.slice(); }, build: BUILD };
  function attach() { if (root.DBH) { root.DBH.bugReport = api; root.DBH.BUILD = BUILD; } }
  attach();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attach); else setTimeout(attach, 0);
  setTimeout(attach, 1500);
})(typeof window !== "undefined" ? window : this);
