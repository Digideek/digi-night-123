/* Slime Time — how the Clear Slime's moves look (Dec 4, Isaac: "put them all in with their own animations, even though
 * obviously physical attack doesn't take much animations"). Moves: clear-moves.js.
 *   Body Slam   the clear jelly lunges out, squashes on impact, and a shockwave crescent and dust roll off it
 *   Flurry      little gel pokes jab out in a blur, each with a tiny pop and speed lines
 *   Quickstep   a line of fading afterimages, a white slash down the path and sparks where it cut
 *   Rebound     a jelly ball hops enemy to enemy in arcs, squashing with a ring on each one
 *   Weak Spot   a sure critical: a white-gold crack bursts from the spot that was hit
 * Hooks in front of sig-fx (event / update / draw) and the swing drawer, like metal-fx.js; every other move is drawn
 * as before. Cosmetic only: each screen draws it from the sim's fx events. */
(function (global) {
  "use strict";
  var D = global.DBH; if (!D) return;
  var TAU = Math.PI * 2, parts = [], anims = [], CAP = 600;
  var GEL = { o: "#2a3a5a", b: "#cfe8ff", m: "#9fd0ff", l: "#ffffff", s: "#e8f4ff" };
  var PRISM = ["#ff7aa8", "#ffb45a", "#ffe86a", "#7ae8a0", "#6ac8ff", "#a88aff", "#ffffff"];
  var QZC = { o: "#3a2a64", d: "#7a5ac8", m: "#b49aff", l: "#e8deff", w: "#ffffff" };
  function isQz(id) { return !!(id && D.WEAPONS && D.WEAPONS[id] && D.WEAPONS[id].qz); }
  var DUST = ["#8a8070", "#a89c88", "#c8bca6"], SPARK = ["#ffffff", "#e8f6ff", "#bfe2ff"], GOLDS = ["#ffffff", "#fff4c0", "#ffd860"];
  function mine(id) { return !!(id && D.CLEAR_MOVES && D.CLEAR_MOVES.is(id)); }
  function low() { return !!D.reducedFx; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function ease(u) { return u * u * (3 - 2 * u); }
  function add(p) { if (parts.length < CAP) { p.t = 0; parts.push(p); } }
  function px(x, y, vx, vy, max, size, col, o) { var p = { k: "px", x: x, y: y, vx: vx, vy: vy, max: max, size: size, col: col }; for (var k in (o || {})) p[k] = o[k]; add(p); }
  function ring(x, y, r0, r1, max, col, w, o) { add({ k: "ring", x: x, y: y, r0: r0, r1: r1, max: max, col: col, w: w || 2, sx: (o && o.sx) || 1, sy: (o && o.sy) || 1 }); }
  function flash(x, y, r, col, max) { add({ k: "flash", x: x, y: y, r: r, col: col, max: max || 0.1 }); }
  function line(x, y, vx, vy, max, len, col) { add({ k: "line", x: x, y: y, vx: vx, vy: vy, max: max, len: len, col: col }); }
  function dust(x, y, n, spread) {
    for (var i = 0; i < n; i++) px(x + rnd(-spread, spread), y + rnd(-3, 3), rnd(-70, 70), -rnd(10, 50), rnd(0.35, 0.7), rnd(3, 5), pick(DUST), { drag: 2.5, grow: 4, fade: 1 });
  }
  function stars(x, y, n, a, cone, s0, s1, cols) {
    for (var i = 0; i < n; i++) { var aa = a + rnd(-cone, cone), sp = rnd(s0, s1); px(x, y, Math.cos(aa) * sp, Math.sin(aa) * sp, rnd(0.18, 0.4), rnd(2, 3.5), pick(cols || SPARK), { drag: 4, add: 1 }); }
  }
  /* a soft clear-jelly blob, drawn as layered ellipses (the slime's own gel, see-through) */
  function jelly(ctx, x, y, rx, ry, rot, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.globalAlpha = alpha;
    ctx.fillStyle = GEL.o; ctx.beginPath(); ctx.ellipse(0, 0, rx + 1.5, ry + 1.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = GEL.m; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = GEL.b; ctx.beginPath(); ctx.ellipse(-rx * 0.12, -ry * 0.15, rx * 0.8, ry * 0.72, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = GEL.l; ctx.beginPath(); ctx.ellipse(-rx * 0.38, -ry * 0.42, rx * 0.22, ry * 0.14, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* a little faceted crystal (a long diamond), lit on one side */
  function gem(ctx, x, y, s, rot, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = QZC.o; ctx.beginPath(); ctx.moveTo(-s * 1.7, 0); ctx.lineTo(0, -s * 0.7); ctx.lineTo(s * 1.7, 0); ctx.lineTo(0, s * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = QZC.m; ctx.beginPath(); ctx.moveTo(-s * 1.45, 0); ctx.lineTo(0, -s * 0.5); ctx.lineTo(s * 1.45, 0); ctx.lineTo(0, s * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = QZC.l; ctx.beginPath(); ctx.moveTo(-s * 1.45, 0); ctx.lineTo(0, -s * 0.5); ctx.lineTo(s * 1.45, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = QZC.w; ctx.fillRect(-s * 0.5, -s * 0.25, s * 0.6, 1);
    ctx.restore();
  }
  function shatter(x, y, r) {
    var i, n = low() ? 6 : 16;
    flash(x, y, r * 0.9, "#f0e8ff", 0.12); ring(x, y + 2, 4, r * 1.1, 0.28, "#d8c8ff", 2, { sy: 0.55 });
    for (i = 0; i < n; i++) { var a = Math.random() * TAU, sp = rnd(80, 230); add({ k: "chip", x: x, y: y - 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 90, grav: 380, max: rnd(0.4, 0.7), s: rnd(1.5, 3), rot: a, spin: rnd(-12, 12), col: pick(PRISM) }); }
  }

  /* ---------- swings: Body Slam and Flurry ---------- */
  function drawSwing(ctx, x, y, ang, range, u, a) {
    if (!a._c) {
      a._c = 1;
      if (a.wid === "bodySlam") anims.push({ k: "slam", x: x, y: y, a: ang, r: Math.max(44, range), t: 0, max: 0.34 });
      else anims.push({ k: "jab", x: x, y: y, a: ang, r: Math.max(30, range), t: 0, max: 0.14, n: low() ? 2 : 3, seed: Math.random() * 9 });
    }
  }

  /* ---------- events ---------- */
  function qzEvent(e) {
    var w = e.w, i, c, s, n;
    if (w === "meteorRain" && e.k === "drop") { anims.push({ k: "meteor", x: e.x, y: e.y, t: 0, max: e.t || 0.5, r: e.r || 34, rot: rnd(-0.3, 0.3) - Math.PI / 2 }); return true; }
    if (w === "meteorRain" && e.k === "boom") { shatter(e.x, e.y, e.r || 34); return true; }
    if (w === "crystalGleam" && e.k === "beam") {
      anims.push({ k: "gleam", x: e.x, y: e.y, a: e.a || 0, len: e.len || 220, wd: e.wd || 16, t: 0, max: 0.42 });
      flash(e.x, e.y, 22, "#ffffff", 0.14);
      c = Math.cos(e.a || 0); s = Math.sin(e.a || 0); n = low() ? 6 : 18;
      for (i = 0; i < n; i++) { var d = rnd(10, e.len || 220); px(e.x + c * d, e.y + s * d, -s * rnd(-90, 90), c * rnd(-90, 90), rnd(0.25, 0.5), rnd(2, 3.5), pick(PRISM), { drag: 3, add: 1 }); }
      return true;
    }
    if (e.k === "hit" || e.k === "tick" || e.k === "slash") { flash(e.x, e.y, 10, "#f0e8ff", 0.08); stars(e.x, e.y, low() ? 1 : 3, 0, Math.PI, 50, 130, PRISM); return true; }
    return true;
  }
  /* reflect: a mirror flash, a prism streak back to whoever fired */
  function reflect(e) {
    flash(e.x, e.y + 14, 22, "#ffffff", 0.12);
    ring(e.x, e.y + 14, 6, 30, 0.25, "#e8d4ff", 2);
    add({ k: "mirror", x: e.x, y: e.y + 14, max: 0.3 });
    if (e.tx != null) anims.push({ k: "bounceback", x: e.x, y: e.y + 14, tx: e.tx, ty: e.ty, t: 0, max: 0.22 });
  }

  function event(e) {
    var i, c, s, n, w = e.w;
    if (isQz(w)) return qzEvent(e);
    if (e.k === "beam") {        /* Quickstep */
      var len = e.len || 140, wd = e.wd || 18; c = Math.cos(e.a || 0); s = Math.sin(e.a || 0);
      anims.push({ k: "step", x: e.x, y: e.y, a: e.a || 0, len: len, wd: wd, t: 0, max: 0.36 });
      n = low() ? 4 : 10;
      for (i = 0; i < n; i++) { var d = rnd(0, len); line(e.x + c * d - s * rnd(-wd, wd), e.y + s * d + c * rnd(-wd, wd), c * rnd(260, 420), s * rnd(260, 420), rnd(0.12, 0.22), rnd(8, 18), pick(SPARK)); }
      dust(e.x, e.y + 6, low() ? 2 : 5, 6);
      return true;
    }
    if (e.k === "chain") {       /* Rebound */
      if (!e.pts || e.pts.length < 4) return true;
      anims.push({ k: "bounce", pts: e.pts, t: 0, hop: 0.11, max: 0.11 * (e.pts.length / 2 - 1) + 0.15, done: 0 });
      return true;
    }
    if (e.k === "cast") return true;     /* the swing / dash / bounce is its own cast */
    if (e.k === "hit" || e.k === "slash" || e.k === "tick") {
      if (w === "flurry") { flash(e.x, e.y, 8, "#ffffff", 0.06); stars(e.x, e.y, low() ? 1 : 3, e.a || 0, 1.2, 60, 140); }
      else if (w === "bodySlam") { flash(e.x, e.y, 18, "#ffffff", 0.09); stars(e.x, e.y, low() ? 3 : 7, e.a || 0, 0.9, 90, 220); }
      else { flash(e.x, e.y, 12, "#e8f6ff", 0.08); stars(e.x, e.y, low() ? 2 : 4, e.a || 0, Math.PI, 60, 160); }
      return true;
    }
    return true;
  }
  /* Weak Spot: the sure critical cracks open with a white-gold burst */
  function weakSpot(e) {
    var i, n = low() ? 4 : 8, a0 = Math.random() * TAU;
    flash(e.x, e.y + 8, 20, "#fff4c0", 0.1);
    for (i = 0; i < n; i++) { var a = a0 + i / n * TAU; line(e.x, e.y + 8, Math.cos(a) * rnd(160, 260), Math.sin(a) * rnd(160, 260), 0.16, rnd(8, 14), pick(GOLDS)); }
    ring(e.x, e.y + 8, 4, 26, 0.22, "#ffe8a0", 2);
    add({ k: "crack", x: e.x, y: e.y + 8, max: 0.35, seed: Math.random() * 99 });
  }

  /* ---------- timed effects ---------- */
  function update(dt) {
    var i, p, A, u;
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.t += dt;
      if (p.t >= p.max) { parts.splice(i, 1); continue; }
      if (p.drag) { var k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
      if (p.grav) p.vy += p.grav * dt;
      if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    for (i = anims.length - 1; i >= 0; i--) {
      A = anims[i]; A.t += dt; u = A.t / A.max;
      if (A.k === "slam" && !A.hit && u >= 0.36) {
        A.hit = 1;
        var c = Math.cos(A.a), s = Math.sin(A.a), hx = A.x + c * A.r * 0.75, hy = A.y + s * A.r * 0.75;
        flash(hx, hy, 26, "#ffffff", 0.1);
        add({ k: "wave", x: A.x, y: A.y, a: A.a, r: A.r, max: 0.24 });
        ring(hx, hy + 6, 6, A.r * 0.9, 0.3, "#e8f4ff", 2, { sy: 0.45 });
        dust(hx, hy + 8, low() ? 4 : 10, 14);
        stars(hx, hy, low() ? 3 : 8, A.a, 0.8, 120, 260);
      }
      if (A.k === "jab" && !A.hit && u >= 0.4) { A.hit = 1; for (var j = 0; j < A.n; j++) { var aj = A.a + (j - (A.n - 1) / 2) * 0.35; flash(A.x + Math.cos(aj) * A.r, A.y + Math.sin(aj) * A.r, 7, "#ffffff", 0.05); } }
      if (A.k === "bounce") {
        var nh = A.pts.length / 2 - 1;
        while (A.done < nh && A.t >= (A.done + 1) * A.hop) {
          A.done++;
          var bx = A.pts[A.done * 2], by = A.pts[A.done * 2 + 1];
          ring(bx, by + 4, 3, 22, 0.22, "#e8f4ff", 2, { sy: 0.5 });
          flash(bx, by, 14, "#ffffff", 0.07);
          for (var q = 0; q < (low() ? 2 : 5); q++) px(bx, by, rnd(-90, 90), -rnd(40, 140), rnd(0.25, 0.45), rnd(2, 3.5), pick([GEL.b, GEL.m, GEL.l]), { grav: 420 });
        }
      }
      if (A.t >= A.max) anims.splice(i, 1);
    }
  }

  function draw(ctx) {
    var i, p, A, u, f, c, s, j;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (i = 0; i < anims.length; i++) {
      A = anims[i]; u = Math.min(1, A.t / A.max); c = Math.cos(A.a || 0); s = Math.sin(A.a || 0);
      if (A.k === "slam") {
        /* out fast, squash flat on impact, settle back */
        var out = u < 0.36 ? ease(u / 0.36) : 1 - ease((u - 0.36) / 0.64) * 0.85, d = 8 + (A.r * 0.75 - 8) * out;
        var sq = u < 0.36 ? 1 + 0.35 * (u / 0.36) : 1 - 0.45 * Math.max(0, 1 - (u - 0.36) / 0.3);
        for (j = 1; j <= 2; j++) jelly(ctx, A.x + c * d * (1 - j * 0.28), A.y + s * d * (1 - j * 0.28), 9 * sq, 9 / sq, A.a, 0.22 / j);
        jelly(ctx, A.x + c * d, A.y + s * d, 11 * sq, 11 / Math.max(0.6, sq), A.a, u < 0.85 ? 0.85 : 0.85 * (1 - u) / 0.15);
      } else if (A.k === "jab") {
        for (j = 0; j < A.n; j++) {
          var aj = A.a + (j - (A.n - 1) / 2) * 0.35 + Math.sin(A.seed + j) * 0.1, t0 = j * 0.18, uj = Math.max(0, Math.min(1, (u - t0) / 0.6));
          if (uj <= 0) continue;
          var dj = A.r * (uj < 0.5 ? ease(uj * 2) : 1 - ease((uj - 0.5) * 2) * 0.6), cj = Math.cos(aj), sj = Math.sin(aj);
          ctx.globalAlpha = 0.5 * (1 - uj); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(A.x + cj * dj * 0.3, A.y + sj * dj * 0.3); ctx.lineTo(A.x + cj * dj * 0.85, A.y + sj * dj * 0.85); ctx.stroke();
          jelly(ctx, A.x + cj * dj, A.y + sj * dj, 5, 3.5, aj, 0.9 * (1 - uj * 0.6));
        }
      } else if (A.k === "step") {
        /* afterimages strung along the dash, the far ones first to fade; a bright cut down the middle */
        var n = 5;
        for (j = 0; j < n; j++) {
          var dd = A.len * (j + 1) / (n + 1), al = Math.max(0, 0.55 - u * 1.4 + j * 0.06);
          if (al > 0) jelly(ctx, A.x + c * dd, A.y + s * dd, 9, 8, 0, al);
        }
        ctx.globalAlpha = Math.max(0, 1 - u * 1.6); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, 4 * (1 - u));
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(A.x + c * A.len * Math.min(1, u * 4), A.y + s * A.len * Math.min(1, u * 4)); ctx.stroke();
        ctx.strokeStyle = GEL.m; ctx.lineWidth = 1; ctx.globalAlpha = Math.max(0, 0.7 - u);
        ctx.beginPath(); ctx.moveTo(A.x - s * 5, A.y + c * 5); ctx.lineTo(A.x - s * 5 + c * A.len * Math.min(1, u * 4), A.y + c * 5 + s * A.len * Math.min(1, u * 4)); ctx.stroke();
      } else if (A.k === "meteor") {
        /* a crystal falling out of the sky, a prism trail behind it, its shadow growing under it */
        var fh = 220 * (1 - u * u), sh = 0.3 + 0.7 * u;
        ctx.globalAlpha = 0.3 * sh; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(A.x, A.y + 4, A.r * 0.4 * sh, A.r * 0.15 * sh, 0, 0, TAU); ctx.fill();
        for (j = 1; j <= 4; j++) { ctx.globalAlpha = 0.35 / j; ctx.fillStyle = PRISM[(j + Math.floor(A.t * 30)) % PRISM.length]; ctx.fillRect(Math.round(A.x - 2 + j * 1.5), Math.round(A.y - fh - 10 - j * 9), 3, 9); }
        gem(ctx, A.x, A.y - fh - 6, 6, A.rot, 1);
      } else if (A.k === "gleam") {
        /* a prismatic ray: rainbow bands running down a white core */
        var gw = A.wd * (u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8 * 0.85), sh2 = A.t * 14;
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(A.a); ctx.globalCompositeOperation = "lighter";
        for (j = 0; j < 6; j++) { ctx.globalAlpha = 0.5 * (1 - u); ctx.fillStyle = PRISM[(j + Math.floor(sh2)) % 6]; ctx.fillRect(0, -gw * 0.5 + j * gw / 6, A.len * Math.min(1, u * 5), Math.max(1, gw / 6)); }
        ctx.globalAlpha = 0.9 * (1 - u); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, -gw * 0.15, A.len * Math.min(1, u * 5), Math.max(1, gw * 0.3));
        ctx.restore();
      } else if (A.k === "bounceback") {
        var bx2 = A.x + (A.tx - A.x) * ease(u), by2 = A.y + (A.ty - A.y) * ease(u);
        ctx.globalAlpha = 1 - u * 0.5; ctx.strokeStyle = PRISM[Math.floor(A.t * 40) % 6]; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(bx2, by2); ctx.stroke();
        gem(ctx, bx2, by2, 4, Math.atan2(A.ty - A.y, A.tx - A.x), 1);
      } else if (A.k === "bounce") {
        /* the ball, hopping in arcs from one enemy to the next */
        var nh2 = A.pts.length / 2 - 1, k = Math.min(nh2 - 1, Math.floor(A.t / A.hop)), uh = Math.min(1, (A.t - k * A.hop) / A.hop);
        if (k >= 0 && k < nh2) {
          var x0 = A.pts[k * 2], y0 = A.pts[k * 2 + 1], x1 = A.pts[k * 2 + 2], y1 = A.pts[k * 2 + 3];
          var bx = x0 + (x1 - x0) * uh, by = y0 + (y1 - y0) * uh - Math.sin(uh * Math.PI) * (18 + Math.hypot(x1 - x0, y1 - y0) * 0.15);
          var st = uh < 0.15 || uh > 0.85 ? 1.25 : 0.9;
          ctx.globalAlpha = 0.25; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(x0 + (x1 - x0) * uh, y0 + (y1 - y0) * uh + 6, 6, 2, 0, 0, TAU); ctx.fill();
          jelly(ctx, bx, by, 6 * st, 6 / st, 0, u > 0.92 ? (1 - u) / 0.08 : 0.95);
        }
      }
    }
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; f = p.t / p.max;
      ctx.globalCompositeOperation = p.add ? "lighter" : "source-over";
      if (p.k === "px") {
        ctx.globalAlpha = p.fade ? 0.6 * (1 - f) : 1 - f * f; ctx.fillStyle = p.col;
        var sz = Math.max(1, Math.round(p.size + (p.grow || 0) * f));
        ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      } else if (p.k === "line") {
        var l = Math.hypot(p.vx, p.vy) || 1;
        ctx.globalAlpha = 1 - f; ctx.strokeStyle = p.col; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx / l * p.len, p.y - p.vy / l * p.len); ctx.stroke();
      } else if (p.k === "ring") {
        ctx.globalAlpha = 0.8 * (1 - f); ctx.strokeStyle = p.col; ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, (p.r0 + (p.r1 - p.r0) * ease(f)) * p.sx, (p.r0 + (p.r1 - p.r0) * ease(f)) * p.sy, 0, 0, TAU); ctx.stroke();
      } else if (p.k === "flash") {
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.8 * (1 - f); ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + 0.4 * f), 0, TAU); ctx.fill();
      } else if (p.k === "wave") {
        /* the shockwave crescent rolling off the slam */
        ctx.globalAlpha = 0.85 * (1 - f); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, 4 * (1 - f));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + 0.5 * ease(f)), p.a - 0.9, p.a + 0.9); ctx.stroke();
        ctx.strokeStyle = GEL.m; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + 0.5 * ease(f)), p.a - 0.7, p.a + 0.7); ctx.stroke();
      } else if (p.k === "chip") {
        ctx.globalAlpha = 1 - f; ctx.fillStyle = p.col;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + (p.spin || 0) * p.t); ctx.fillRect(-p.s, -p.s * 0.4, p.s * 2, p.s * 0.8); ctx.restore();
      } else if (p.k === "mirror") {
        /* a hexagon of light snapping shut round it */
        ctx.globalAlpha = 0.9 * (1 - f); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath();
        for (j = 0; j <= 6; j++) { var ha = j / 6 * TAU + Math.PI / 6, hr = 26 - 6 * f; if (j) ctx.lineTo(p.x + Math.cos(ha) * hr, p.y + Math.sin(ha) * hr * 0.8); else ctx.moveTo(p.x + Math.cos(ha) * hr, p.y + Math.sin(ha) * hr * 0.8); }
        ctx.stroke();
      } else if (p.k === "crack") {
        /* a jagged white-gold crack star, gone in a blink */
        ctx.globalAlpha = 1 - f; ctx.strokeStyle = "#fff4c0"; ctx.lineWidth = 2;
        for (j = 0; j < 5; j++) {
          var a = p.seed + j * TAU / 5, r1 = 6 + 10 * ease(Math.min(1, f * 3)), mx = p.x + Math.cos(a + 0.3) * r1 * 0.5, my = p.y + Math.sin(a + 0.3) * r1 * 0.5;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mx, my); ctx.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  /* ---------- hook in ---------- */
  function install() {
    var SF = D.sigFx, S = D.sprites, FX = D.attackFx;
    if (!SF || !SF.event || SF._clearMoves) return false;
    SF._clearMoves = 1;
    var oEvent = SF.event, oUpdate = SF.update, oDraw = SF.draw, oClear = SF.clear;
    SF.event = function (e, st) { if (e && e.w && mine(e.w)) return event(e); return oEvent ? oEvent(e, st) : false; };
    SF.update = function (dt) { update(dt); if (oUpdate) oUpdate(dt); };
    SF.draw = function (ctx) { if (oDraw) oDraw(ctx); draw(ctx); };
    SF.clear = function () { parts.length = 0; anims.length = 0; if (oClear) oClear(); };
    if (S && S.drawOrbitOrb) {
      var oOrb = S.drawOrbitOrb;
      S.drawOrbitOrb = function (ctx, x, y, size, color, t, def, cx, cy, ang, radius) {
        if (def && def.id === "shardHalo") { gem(ctx, x, y, Math.max(4, (size || 8) * 0.6), (ang || 0) + Math.PI / 2, 1); if (Math.sin((t || 0) * 9 + (ang || 0) * 3) > 0.85) px(x, y, 0, -20, 0.2, 2, "#ffffff", { add: 1 }); return; }
        return oOrb.apply(this, arguments);
      };
    }
    if (S && S.drawArc) {
      var oArc = S.drawArc;
      S.drawArc = function (ctx, x, y, angle, range, arc, color, lifeRatio, a) { if (a && mine(a.wid)) return drawSwing(ctx, x, y, angle, range, lifeRatio == null ? 0.5 : lifeRatio, a); return oArc.apply(this, arguments); };
    }
    return true;
  }
  if (!install() && global.addEventListener) global.addEventListener("DOMContentLoaded", install);
  D.clearFx = { install: install, weakSpot: function (e) { try { weakSpot(e); } catch (x) {} }, reflect: function (e) { try { reflect(e); } catch (x) {} }, count: function () { return parts.length + anims.length; } };
})(typeof window !== "undefined" ? window : this);
