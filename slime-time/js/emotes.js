/* Slime Time: emotes and pings (17z33, Isaac). Talk to friends in co-op without typing.
 *
 *   Keyboard   tap C: "Look here!" where the mouse is.  Hold C: the emote wheel; point at one, let go.
 *              Middle mouse button: "Look here!" too.
 *   Controller hold View (Back/Select) for the wheel, pick with a stick, let go. (A quick tap still opens Skills.)
 *   Touch      the speech-bubble button on the HUD opens the wheel; tap one.
 *
 * Everyone sees a bubble over the keeper who sent it; "Look here", "Danger" and "Help" also drop a marker on the
 * ground and on the minimap for a few seconds. Sent through the host like chat (net/online.js sendPing). Solo,
 * they just show for you. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var EMOTES = [
    { k: "help", text: "Help!", col: "#ff5a5a", mark: "self", icon: "!" },
    { k: "here", text: "Look here!", col: "#3ae0ff", mark: "spot", icon: "◎" },
    { k: "go", text: "Let's go!", col: "#7ce07a", icon: "»" },
    { k: "danger", text: "Danger!", col: "#ff9a2a", mark: "spot", icon: "⚠" },
    { k: "wait", text: "Wait!", col: "#ffd23a", icon: "✋" },
    { k: "regroup", text: "Regroup!", col: "#c07aff", mark: "self", icon: "⊕" },
    { k: "thanks", text: "Thanks!", col: "#ff9ad8", icon: "♥" },
    { k: "nice", text: "Nice!", col: "#fff4a0", icon: "★" }
  ];
  var BY = {}; EMOTES.forEach(function (e) { BY[e.k] = e; });
  var live = [], wheel = null, sel = -1, hold = null, HOLD_MS = 220;

  function st() { return D.getState ? D.getState() : ""; }
  function run() { return D.getRun ? D.getRun() : null; }
  function N() { return D.online || null; }
  function online() { var n = N(); return !!(n && n.role && n.role()); }
  function typing(ev) { var t = ev && ev.target; return t && /INPUT|TEXTAREA|SELECT/.test(t.tagName || ""); }
  function now() { return Date.now(); }

  /* ---------- sending and showing ---------- */
  function aimSpot() {
    var r = run(); if (!r) return null;
    var w = D.cursorWorld ? D.cursorWorld() : null;
    if (w && D.input && D.input.lastSource !== "gamepad") return w;
    var a = typeof r.aim === "number" ? r.aim : (r.facing < 0 ? Math.PI : 0);
    return { x: r.x + Math.cos(a) * 220, y: r.y + Math.sin(a) * 220 };
  }
  function send(k) {
    var r = run(), e = BY[k]; if (!r || !e) return false;
    var spot = e.mark === "spot" ? aimSpot() : { x: r.x, y: r.y };
    if (!spot) return false;
    var d = { k: k, x: spot.x, y: spot.y, sid: D.localSimId ? D.localSimId() : "local" };
    if (online() && N().sendPing) N().sendPing(d);
    else show({ k: k, x: d.x, y: d.y, sid: d.sid, name: "You", at: now() });
    if (D.uiSfx) D.uiSfx("ui");
    return true;
  }
  function show(m) {
    var e = BY[m.k]; if (!e) return;
    var me = D.localSimId && String(m.sid) === String(D.localSimId());
    /* a keeper's newer bubble replaces the old one (drawWorld); markers stay till they fade */
    if (live.length > 16) live.shift();
    live.push({ k: m.k, x: m.x, y: m.y, sid: m.sid, name: me ? "You" : (m.name || "Keeper"), col: m.col, t0: now(), me: me });
    if (e.mark && D.minimap && D.minimap.mark) {
      var id = "emote-" + m.sid;
      D.minimap.mark(id, { x: m.x, y: m.y, color: e.col, label: (me ? "You" : m.name) + ": " + e.text });
      setTimeout(function () { if (D.minimap.unmark) D.minimap.unmark(id); }, 8000);
    }
    if (!me && D.audio && D.audio.sfx) D.audio.sfx(m.k === "help" || m.k === "danger" ? "hurt" : "ui");
    /* a line in the chat log too, so it's not missed */
    if (!me && D.chat && D.chat.note) D.chat.note((m.name || "Keeper") + ": " + e.text);
  }
  if (typeof document !== "undefined") {
    var hooked = false;
    setInterval(function () { var n = N(); if (!hooked && n && n.on) { hooked = true; n.on("ping", show); } }, 500);
  }

  /* drawn in world space, over the night (game.js) */
  function drawWorld(ctx, r, t) {
    if (!live.length || !r) return;
    var T = now(), i, q, e, a, k, px, py, o, mk, bob, w;
    live = live.filter(function (q2) { return T - q2.t0 < (BY[q2.k].mark ? 8000 : 3500); });
    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var newest = {};
    for (i = 0; i < live.length; i++) newest[live[i].sid] = live[i];
    for (i = 0; i < live.length; i++) {
      q = live[i]; e = BY[q.k]; a = (T - q.t0) / 1000;
      /* the marker on the ground */
      if (e.mark === "spot" || e.mark === "self") {
        mk = e.mark === "spot" ? { x: q.x, y: q.y } : null;
        if (!mk) { o = whereIs(q, r); mk = o || { x: q.x, y: q.y }; }
        var fade = Math.min(1, (8 - a) / 1.5);
        ctx.globalAlpha = Math.max(0, fade);
        for (k = 0; k < 2; k++) {
          var rr = 14 + ((a * 1.6 + k * 0.5) % 1) * 30;
          ctx.strokeStyle = e.col; ctx.lineWidth = 3; ctx.globalAlpha = Math.max(0, fade) * (1 - ((a * 1.6 + k * 0.5) % 1));
          ctx.beginPath(); ctx.ellipse(mk.x, mk.y, rr, rr * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
        }
        if (e.mark === "spot") {
          ctx.globalAlpha = Math.max(0, fade);
          bob = Math.sin(a * 5) * 4;
          ctx.fillStyle = e.col; ctx.strokeStyle = "#000"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(mk.x, mk.y - 18 + bob); ctx.lineTo(mk.x - 10, mk.y - 36 + bob); ctx.lineTo(mk.x + 10, mk.y - 36 + bob); ctx.closePath(); ctx.stroke(); ctx.fill();
          ctx.font = "bold 12px system-ui, sans-serif"; ctx.lineWidth = 3; ctx.strokeText(q.name, mk.x, mk.y - 46 + bob); ctx.fillStyle = "#fff"; ctx.fillText(q.name, mk.x, mk.y - 46 + bob);
        }
      }
      /* the bubble over the sender */
      if (a < 3.5 && newest[q.sid] === q) {
        o = whereIs(q, r);
        if (!o) continue;
        px = o.x; py = o.y - 92;
        var pop = Math.min(1, a / 0.12), out = a > 3.1 ? Math.max(0, (3.5 - a) / 0.4) : 1;
        ctx.globalAlpha = out;
        ctx.font = "bold 14px system-ui, sans-serif";
        var label = e.icon + " " + e.text; w = ctx.measureText(label).width + 18;
        ctx.save(); ctx.translate(px, py); ctx.scale(pop, pop);
        ctx.fillStyle = "rgba(10,12,28,0.92)"; ctx.strokeStyle = e.col; ctx.lineWidth = 2.5;
        roundRect(ctx, -w / 2, -14, w, 28, 9); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-6, 13); ctx.lineTo(0, 22); ctx.lineTo(6, 13); ctx.closePath(); ctx.fillStyle = "rgba(10,12,28,0.92)"; ctx.fill(); ctx.stroke();
        ctx.fillStyle = e.col; ctx.fillText(label, 0, 1);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function whereIs(q, r) {
    if (q.me || (D.localSimId && String(q.sid) === String(D.localSimId()))) return { x: r.x, y: r.y };
    var l = r.others || [], i;
    for (i = 0; i < l.length; i++) if (String(l[i].id) === String(q.sid)) return { x: l[i].x, y: l[i].y };
    return null;
  }
  /* a box with cut corners (the GL canvas has no arcTo) */
  function roundRect(c, x, y, w, h, rad) { rad = Math.min(rad, 5); c.beginPath(); c.moveTo(x + rad, y); c.lineTo(x + w - rad, y); c.lineTo(x + w, y + rad); c.lineTo(x + w, y + h - rad); c.lineTo(x + w - rad, y + h); c.lineTo(x + rad, y + h); c.lineTo(x, y + h - rad); c.lineTo(x, y + rad); c.closePath(); }

  /* ---------- the wheel ---------- */
  function buildWheel() {
    if (wheel) return wheel;
    wheel = document.createElement("div"); wheel.id = "emote-wheel"; wheel.hidden = true;
    var h = "<div class='ew-ring'>", i, ang;
    for (i = 0; i < EMOTES.length; i++) {
      ang = -Math.PI / 2 + i * Math.PI * 2 / EMOTES.length;
      h += "<button type='button' class='ew-opt' data-i='" + i + "' style='--c:" + EMOTES[i].col + ";left:" + (50 + Math.cos(ang) * 38).toFixed(1) + "%;top:" + (50 + Math.sin(ang) * 38).toFixed(1) + "%'><b>" + EMOTES[i].icon + "</b><span>" + EMOTES[i].text + "</span></button>";
    }
    h += "<div class='ew-mid'><span id='ew-hint'>Point, then let go</span></div></div>";
    wheel.innerHTML = h;
    (document.getElementById("app") || document.body).appendChild(wheel);
    Array.prototype.forEach.call(wheel.querySelectorAll(".ew-opt"), function (b) {
      b.addEventListener("pointerenter", function () { pick(+b.getAttribute("data-i")); });
      b.addEventListener("click", function () { pick(+b.getAttribute("data-i")); closeWheel(true); });
    });
    wheel.addEventListener("click", function (ev) { if (ev.target === wheel) closeWheel(false); });
    return wheel;
  }
  function pick(i) {
    sel = i;
    if (!wheel) return;
    Array.prototype.forEach.call(wheel.querySelectorAll(".ew-opt"), function (b, k) { b.classList.toggle("is-on", k === i); });
    var hn = wheel.querySelector("#ew-hint"); if (hn) hn.textContent = i >= 0 ? EMOTES[i].text : "Point, then let go";
  }
  function canEmote() { var s = st(); return (s === "playing") && !!run(); }
  function openWheel(how) {
    if (!canEmote()) return false;
    buildWheel(); wheel.hidden = false; wheel.setAttribute("data-how", how || "key"); pick(-1);
    wheel._cx = innerWidth / 2; wheel._cy = innerHeight / 2;
    return true;
  }
  function closeWheel(sendIt) {
    if (!wheel || wheel.hidden) return;
    wheel.hidden = true;
    if (sendIt && sel >= 0) send(EMOTES[sel].k);
    sel = -1;
  }
  function wheelOpen() { return !!(wheel && !wheel.hidden); }
  function pickAt(dx, dy, dead) {
    if (dx * dx + dy * dy < dead * dead) { pick(-1); return; }
    var a = Math.atan2(dy, dx) + Math.PI / 2, n = EMOTES.length;
    pick(((Math.round(a / (Math.PI * 2 / n)) % n) + n) % n);
  }

  /* ---------- keyboard and mouse ---------- */
  if (typeof window !== "undefined") {
    window.addEventListener("keydown", function (ev) {
      if (ev.key !== "c" && ev.key !== "C") return;
      if (ev.repeat || typing(ev) || !canEmote() || ev.ctrlKey || ev.metaKey) return;
      hold = { t: now(), timer: setTimeout(function () { if (hold) { hold.wheel = openWheel("key"); } }, HOLD_MS) };
    });
    window.addEventListener("keyup", function (ev) {
      if (ev.key !== "c" && ev.key !== "C") return;
      if (!hold) return;
      clearTimeout(hold.timer);
      if (hold.wheel) closeWheel(true); else if (canEmote()) send("here");
      hold = null;
    });
    window.addEventListener("mousemove", function (ev) {
      if (!wheelOpen() || wheel.getAttribute("data-how") !== "key") return;
      pickAt(ev.clientX - wheel._cx, ev.clientY - wheel._cy, 40);
    });
    window.addEventListener("mousedown", function (ev) {
      if (ev.button !== 1 || !canEmote()) return;
      var c = document.getElementById("game"); if (!c || ev.target !== c) return;
      ev.preventDefault(); send("here");
    });
  }

  /* ---------- controller (input.js emits emoteWheel on a held View) ---------- */
  var padOn = false;
  function padTick() {
    if (!wheelOpen() || wheel.getAttribute("data-how") !== "pad") return;
    var pads = navigator.getGamepads ? navigator.getGamepads() : [], p = null, i;
    for (i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected) { p = pads[i]; break; }
    if (!p) return;
    var lx = p.axes[0] || 0, ly = p.axes[1] || 0, rx = p.axes[2] || 0, ry = p.axes[3] || 0;
    var x = Math.abs(rx) + Math.abs(ry) > Math.abs(lx) + Math.abs(ly) ? rx : lx, y = Math.abs(rx) + Math.abs(ry) > Math.abs(lx) + Math.abs(ly) ? ry : ly;
    if (x * x + y * y > 0.35 * 0.35) pickAt(x, y, 0.35);
  }
  if (typeof setInterval !== "undefined" && typeof document !== "undefined") setInterval(padTick, 40);
  function onPadWheel(down) {
    if (down) { padOn = openWheel("pad"); }
    else if (padOn) { padOn = false; closeWheel(true); }
  }
  var padHooked = false;
  if (typeof document !== "undefined") setInterval(function () { if (!padHooked && D.input && D.input.on) { padHooked = true; D.input.on("emoteWheel", onPadWheel); } }, 300);

  D.emotes = { EMOTES: EMOTES, send: send, show: show, drawWorld: drawWorld, open: function () { if (openWheel("tap")) pick(-1); }, close: closeWheel, isOpen: wheelOpen, _live: function () { return live; } };
})(typeof window !== "undefined" ? window : this);
