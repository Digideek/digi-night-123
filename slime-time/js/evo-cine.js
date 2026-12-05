/* Slime Time: the morph cinema (17z33, Isaac: "pause the screen and have a cool animation with your guy
 * morphing into its form"). Painted on its own full-screen canvas over the game while game.js holds the
 * "evolution" state. Timeline (secs = D.EVO_CINE.secs, flash at flashAt):
 *   0.0  the world fades out into a dark field of falling code and a slow hex grid; MORPH slides in
 *   0.5  the partner stands in a spotlight; "PLUB morph to..." ; rings of code rise round it
 *   1.6  it turns to light and its outline swaps back and forth with the new body's, faster and faster
 *   flashAt  a white flash
 *   then the new slimes in full colour, rays turning behind it, its name slammed in, sparks of data flying out
 * With reduced effects on: no flicker and no flash, the two outlines cross-fade instead.
 * game.js passes a `drawSprite(ctx, form, t)` that draws a partner at native size with its feet at 0,0. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var STAGES = ["SPROUT", "SQUIRE", "KNIGHT", "BARON", "KING", "EMPEROR"];
  var VERB = { warp: "surge morph to", warden: "shell morph to", fusion: "Merge morph to", dna: "Merge morph to", dark: "morph to", mode: "mode change to", neglect: "morph to", recover: "morph to" };
  var NOTE = { warp: "SURGE MORPHUTION", warden: "SHELL MORPHUTION", fusion: "Merge morphUTION", dna: "Merge morphUTION", dark: "DARK MORPH", mode: "MODE CHANGE", special: "A NEW PATH", neglect: "MORPH", recover: "MORPH" };
  var cv = null, cx = null, cur = null, offA = null, offB = null, cols = null;

  function cfg() { return D.EVO_CINE || { secs: 4.8, flashAt: 3.0, skipAfter: 0.8 }; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function hexRgb(h) { h = String(h || "#ffb020").replace("#", ""); return [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0, parseInt(h.substr(4, 2), 16) || 0]; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + clamp(a, 0, 1).toFixed(3) + ")"; }
  function colourOf(form, kind) {
    if (kind === "dark" || kind === "neglect") return "#a050ff";
    var E = D.ELEMENTS, el = E && E.elementOf ? E.elementOf(form) : null;
    return (E && E.COLORS && E.COLORS[el]) || "#ffb020";
  }
  function stageOf(form) { var i = D.partnerStageIdx ? D.partnerStageIdx(form) : -1; return i >= 0 && i < STAGES.length ? STAGES[i] : ""; }

  function ensure() {
    if (!cv) {
      cv = document.getElementById("evo-cine");
      if (!cv) { cv = document.createElement("canvas"); cv.id = "evo-cine"; document.body.appendChild(cv); }
      cx = cv.getContext("2d");
    }
    var dpr = Math.min(2, root.devicePixelRatio || 1), w = Math.round(root.innerWidth * dpr), h = Math.round(root.innerHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cols = null; }
    return dpr;
  }
  /* a sprite (and its white outline) painted once, big, on offscreen canvases */
  function bake(form, nativeH, target, drawSprite) {
    var s = Math.max(1, target / Math.max(12, nativeH || 32)), W = Math.ceil(nativeH * s * 2.2) + 40, H = Math.ceil(nativeH * s * 1.35) + 40;
    var a = document.createElement("canvas"); a.width = W; a.height = H;
    var g = a.getContext("2d"); g.imageSmoothingEnabled = false;
    g.save(); g.translate(Math.round(W / 2), H - 20); g.scale(s, s);
    try { drawSprite(g, form, 0); } catch (e) {}
    g.restore();
    var b = document.createElement("canvas"); b.width = W; b.height = H;
    var g2 = b.getContext("2d"); g2.drawImage(a, 0, 0); g2.globalCompositeOperation = "source-in"; g2.fillStyle = "#ffffff"; g2.fillRect(0, 0, W, H);
    return { img: a, white: b, w: W, h: H, foot: 20 };
  }

  function start(info, opts) {
    var C = cfg(), dpr = ensure(), H = cv.height;
    var target = H * 0.4;
    cur = {
      from: info.from, to: info.to, kind: info.kind || "standard",
      fromName: String(info.fromName || info.from || "").toUpperCase(), toName: String(info.toName || info.to || "").toUpperCase(),
      col: hexRgb(colourOf(info.to, info.kind)), stage: stageOf(info.to), reduced: !!(opts && opts.reduced), secs: C.secs, flashAt: C.flashAt,
      A: bake(info.from, opts.fromH, target * 0.85, opts.drawSprite), B: bake(info.to, opts.toH, target, opts.drawSprite),
      sparks: [], dpr: dpr, seed: Math.random() * 1000
    };
    /* Dec 5 (Isaac: morphing into Toxic Zimin showed a dark egg shape the whole scene, then he was the toxic slime): the
     * pictures are painted once, here, and a slime whose sheet hadn't loaded yet painted as the loading egg. Now each
     * side that wasn't ready is painted again the moment its sheet arrives (draw, below). */
    var rd = opts && opts.ready, tgt = target;
    cur.wait = [];
    if (rd && !rd(info.from)) cur.wait.push({ k: "A", form: info.from, h: function () { return opts.fromH; }, tg: tgt * 0.85 });
    if (rd && !rd(info.to)) cur.wait.push({ k: "B", form: info.to, h: function () { return (opts.height && opts.height(info.to)) || opts.toH; }, tg: tgt });
    cur.ready = rd; cur.drawSprite = opts && opts.drawSprite;
    for (var i = 0; i < 70; i++) cur.sparks.push({ a: Math.random() * Math.PI * 2, v: 0.25 + Math.random() * 0.9, s: 3 + Math.random() * 7, r: Math.random() });
    cv.classList.add("is-on");
  }
  function stop() { if (cv) cv.classList.remove("is-on"); cur = null; }
  function active() { return !!cur; }

  /* falling columns of 0s and 1s */
  function rain(g, W, H, t, a) {
    var fs = Math.round(14 * cur.dpr), n = Math.ceil(W / (fs * 1.4)), i, j, x, y, sp, len;
    if (!cols || cols.length !== n) { cols = []; for (i = 0; i < n; i++) cols.push({ o: Math.random() * H, sp: 40 + Math.random() * 120, len: 6 + Math.floor(Math.random() * 14), bits: Math.floor(Math.random() * 65535) }); }
    g.font = "700 " + fs + "px 'Courier New', monospace"; g.textAlign = "center";
    for (i = 0; i < n; i++) {
      x = (i + 0.5) * fs * 1.4; sp = cols[i].sp * cur.dpr; len = cols[i].len;
      y = (cols[i].o + t * sp) % (H + len * fs) - len * fs;
      for (j = 0; j < len; j++) {
        g.fillStyle = rgba(j === len - 1 ? [230, 255, 255] : cur.col, a * (j / len) * 0.55);
        g.fillText(((cols[i].bits >> ((j + Math.floor(t * 6)) % 16)) & 1) ? "1" : "0", x, y + j * fs);
      }
    }
  }
  function hexGrid(g, cxp, cyp, R, t, a) {
    var i, k, r, ang;
    g.lineWidth = 1.5 * cur.dpr;
    for (k = 1; k <= 5; k++) {
      r = R * k * 0.42; g.strokeStyle = rgba(cur.col, a * (0.28 - k * 0.04));
      g.beginPath();
      for (i = 0; i <= 6; i++) { ang = t * (k % 2 ? 0.12 : -0.09) + i * Math.PI / 3; if (i) g.lineTo(cxp + Math.cos(ang) * r, cyp + Math.sin(ang) * r); else g.moveTo(cxp + Math.cos(ang) * r, cyp + Math.sin(ang) * r); }
      g.stroke();
    }
  }
  /* a ring of code round the partner, seen from a little above */
  function codeRing(g, cxp, y, rx, t, a, dir) {
    var n = 28, i, ang, x, yy, z, fs = Math.round(13 * cur.dpr);
    g.font = "900 " + fs + "px 'Courier New', monospace"; g.textAlign = "center";
    g.strokeStyle = rgba(cur.col, a * 0.7); g.lineWidth = 2 * cur.dpr;
    g.beginPath(); g.ellipse(cxp, y, rx, rx * 0.22, 0, 0, Math.PI * 2); g.stroke();
    for (i = 0; i < n; i++) {
      ang = i / n * Math.PI * 2 + t * 1.6 * dir; x = cxp + Math.cos(ang) * rx; yy = y + Math.sin(ang) * rx * 0.22; z = (Math.sin(ang) + 1) / 2;
      g.fillStyle = rgba(z > 0.5 ? [255, 255, 255] : cur.col, a * (0.35 + z * 0.65));
      g.fillText((i * 7 + Math.floor(t * 9)) % 3 ? "1" : "0", x, yy + fs * 0.35);
    }
  }
  function drawBaked(g, S, cxp, footY, sc, alpha, white) {
    if (alpha <= 0) return;
    var w = S.w * sc, h = S.h * sc;
    g.globalAlpha = clamp(alpha, 0, 1); g.imageSmoothingEnabled = false;
    g.drawImage(white ? S.white : S.img, cxp - w / 2, footY - (S.h - S.foot) * sc, w, h);
    g.globalAlpha = 1;
  }
  function glowUnder(g, S, cxp, footY, sc, a) {
    if (a <= 0) return;
    var k, w = S.w * sc, h = S.h * sc;
    g.globalCompositeOperation = "lighter";
    for (k = 0; k < 4; k++) {
      var o = (k + 1) * 4 * cur.dpr;
      g.globalAlpha = a * 0.16;
      g.drawImage(S.white, cxp - w / 2 - o, footY - (S.h - S.foot) * sc - o, w + o * 2, h + o * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }
  function caption(g, W, y, text, size, a, col, spacing) {
    if (a <= 0) return;
    g.font = "900 " + Math.round(size) + "px system-ui, 'Segoe UI', sans-serif"; g.textAlign = "center";
    if (spacing && "letterSpacing" in g) g.letterSpacing = spacing + "px";
    g.lineJoin = "round"; g.lineWidth = Math.max(3, size * 0.16); g.strokeStyle = rgba([0, 0, 0], a * 0.9); g.strokeText(text, W / 2, y);
    g.fillStyle = col ? rgba(col, a) : rgba([255, 255, 255], a); g.fillText(text, W / 2, y);
    if ("letterSpacing" in g) g.letterSpacing = "0px";
  }

  function draw(elapsed, wallT) {
    if (!cur) return;
    ensure();
    if (cur.wait && cur.wait.length) cur.wait = cur.wait.filter(function (w) {
      if (!cur.ready(w.form)) { try { cur.drawSprite(document.createElement("canvas").getContext("2d"), w.form, 0); } catch (e) {} return true; }   /* (a draw asks for the sheet) */
      cur[w.k] = bake(w.form, w.h(), w.tg, cur.drawSprite); return false;
    });
    var g = cx, W = cv.width, H = cv.height, t = elapsed, d = cur.dpr, F = cur.flashAt, END = cur.secs;
    var cxp = W / 2, footY = H * 0.66, after = t >= F, u, k, a, sc, s, i, ang, r;
    var fade = clamp(t / 0.45, 0, 1) * clamp((END - t) / 0.35, 0, 1);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    /* the field */
    g.globalAlpha = fade;
    var bg = g.createRadialGradient(cxp, H * 0.5, 0, cxp, H * 0.5, Math.max(W, H) * 0.75);
    bg.addColorStop(0, rgba(cur.col.map(function (v) { return Math.round(v * 0.32); }), 1)); bg.addColorStop(0.55, "#060a18"); bg.addColorStop(1, "#010205");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    rain(g, W, H, wallT, fade * (after ? 0.6 : 1));
    hexGrid(g, cxp, footY - H * 0.16, H * 0.5, wallT, fade);
    /* scan lines */
    g.fillStyle = "rgba(0,0,0,0.18)"; for (i = 0; i < H; i += 4 * d) g.fillRect(0, i, W, d);

    /* the spotlight pillar */
    var pill = after ? clamp(1 - (t - F) / 1.2, 0, 1) * 0.6 + 0.25 : clamp((t - 0.5) / 1.4, 0, 1);
    if (pill > 0) {
      var pw = H * (0.16 + 0.08 * pill), pg = g.createLinearGradient(cxp - pw, 0, cxp + pw, 0);
      pg.addColorStop(0, rgba(cur.col, 0)); pg.addColorStop(0.5, rgba([255, 255, 255], 0.22 * pill * fade)); pg.addColorStop(1, rgba(cur.col, 0));
      g.fillStyle = pg; g.fillRect(cxp - pw, 0, pw * 2, footY + 10 * d);
      g.fillStyle = rgba(cur.col, 0.35 * pill * fade); g.beginPath(); g.ellipse(cxp, footY, pw * 0.9, pw * 0.2, 0, 0, Math.PI * 2); g.fill();
    }

    if (!after) {
      /* the old body, turning to light */
      var light = clamp((t - 0.9) / 0.8, 0, 1), swap = clamp((t - 1.6) / (F - 1.6), 0, 1), fromIn = ease(t / 0.55);
      sc = 1 + swap * 0.12 + Math.sin(wallT * 8) * 0.01 * swap;
      var showB = false, mix = 0;
      if (swap > 0) {
        if (cur.reduced) mix = swap;
        else { var hz = 1.6 + swap * swap * 4.4, ph = (t - 1.6) * hz; showB = (Math.floor(ph * 2) % 2) === 1; }
      }
      glowUnder(g, cur.A, cxp, footY, sc, light * 0.8 * fade);
      if (cur.reduced) {
        drawBaked(g, cur.A, cxp, footY, sc, fromIn * (1 - light) * fade, false);
        drawBaked(g, cur.A, cxp, footY, sc, light * (1 - mix) * fade, true);
        drawBaked(g, cur.B, cxp, footY, sc, light * mix * fade, true);
      } else if (showB) {
        drawBaked(g, cur.B, cxp, footY, sc, fade, true);
      } else {
        drawBaked(g, cur.A, cxp, footY, sc, fromIn * (1 - light) * fade, false);
        drawBaked(g, cur.A, cxp, footY, sc, light * fade, true);
      }
      /* rings of code rising up the body */
      var top = footY - cur.A.h * 0.75 * sc;
      for (k = 0; k < 3; k++) {
        u = clamp((t - 0.55 - k * 0.32) / 1.5, 0, 1);
        if (u <= 0 || u >= 1) continue;
        codeRing(g, cxp, footY - (footY - top) * ease(u), H * (0.17 + 0.03 * k), wallT, fade * Math.sin(u * Math.PI), k % 2 ? -1 : 1);
      }
      /* motes streaming up */
      if (swap > 0) for (i = 0; i < 40; i++) {
        r = cur.sparks[i]; s = (wallT * r.v * 0.9 + r.r) % 1;
        g.fillStyle = rgba(i % 3 ? cur.col : [255, 255, 255], swap * (1 - s) * fade);
        g.fillRect(cxp + Math.cos(r.a) * H * 0.2 * (0.3 + r.r), footY - s * H * 0.6, r.s * d * 0.6, r.s * d * 0.6);
      }
      /* words */
      var hd = ease((t - 0.1) / 0.5);
      caption(g, W, H * 0.13 - (1 - hd) * 30 * d, "MORPH", Math.min(W * 0.07, 44 * d), hd * fade, [140, 240, 255], 10 * d);
      var cap = ease((t - 0.55) / 0.4);
      caption(g, W, H * 0.84, cur.fromName, Math.min(W * 0.075, 46 * d), cap * fade, null, 2 * d);
      caption(g, W, H * 0.84 + 40 * d, (VERB[cur.kind] || "morph to") + "…", Math.min(W * 0.05, 30 * d), ease((t - 0.9) / 0.4) * fade, cur.col, 3 * d);
    } else {
      /* the new body */
      var v = t - F, pop = ease(v / 0.35);
      sc = 1.25 - 0.25 * pop;
      /* rays turning behind it */
      var rays = 14, cy = footY - cur.B.h * 0.38;
      g.save(); g.globalCompositeOperation = "lighter";
      for (i = 0; i < rays; i++) {
        ang = i / rays * Math.PI * 2 + wallT * 0.35;
        g.fillStyle = rgba(i % 2 ? cur.col : [255, 240, 200], 0.14 * fade * (0.6 + 0.4 * pop));
        g.beginPath(); g.moveTo(cxp, cy); g.lineTo(cxp + Math.cos(ang - 0.08) * W, cy + Math.sin(ang - 0.08) * W); g.lineTo(cxp + Math.cos(ang + 0.08) * W, cy + Math.sin(ang + 0.08) * W); g.closePath(); g.fill();
      }
      g.restore();
      glowUnder(g, cur.B, cxp, footY, sc, (1 - pop * 0.6) * fade);
      drawBaked(g, cur.B, cxp, footY, sc, fade, false);
      drawBaked(g, cur.B, cxp, footY, sc, (1 - pop) * fade, true);
      /* sparks of data flying out */
      for (i = 0; i < cur.sparks.length; i++) {
        r = cur.sparks[i]; s = ease(v / (1 + r.r * 0.6)) * H * 0.55 * r.v;
        a = clamp(1 - v / 1.5, 0, 1) * fade;
        g.fillStyle = rgba(i % 4 ? cur.col : [255, 255, 255], a);
        g.fillRect(cxp + Math.cos(r.a) * s - r.s * d / 2, cy + Math.sin(r.a) * s - r.s * d / 2, r.s * d, r.s * d);
      }
      /* the name, slammed in */
      var nm = clamp(v / 0.22, 0, 1), big = Math.min(W * 0.11, 78 * d) * (1 + (1 - ease(nm)) * 0.8);
      if (NOTE[cur.kind]) caption(g, W, H * 0.13, NOTE[cur.kind], Math.min(W * 0.045, 26 * d), ease((v - 0.15) / 0.4) * fade, cur.col, 8 * d);
      caption(g, W, H * 0.85, cur.toName + "!", big, nm * fade, [255, 236, 140], 3 * d);
      if (cur.stage) caption(g, W, H * 0.85 + 42 * d, cur.stage, Math.min(W * 0.04, 22 * d), ease((v - 0.3) / 0.4) * fade, [200, 220, 255], 10 * d);
    }
    /* the flash */
    if (!cur.reduced && t > F - 0.15 && t < F + 0.45) {
      a = t < F ? (t - (F - 0.15)) / 0.15 : 1 - (t - F) / 0.45;
      g.fillStyle = rgba([255, 255, 255], clamp(a, 0, 1) * 0.92); g.fillRect(0, 0, W, H);
    }
    /* how to skip */
    if (t > cfg().skipAfter && t < END - 0.4) {
      g.font = "700 " + Math.round(12 * d) + "px system-ui, sans-serif"; g.textAlign = "right"; g.fillStyle = "rgba(200,215,240,0.55)";
      g.fillText("Click or Space to skip", W - 16 * d, H - 14 * d);
    }
  }

  D.evoCine = { start: start, draw: draw, stop: stop, active: active };
})(typeof window !== "undefined" ? window : this);
