/* Slime Time — a Gummy hatching (Dec 3, Isaac: "when you look at the egg and you see the little guy next to it, I want it
 * to just be that centerpiece, the core... when it hatches... jelly to come up around it through the ground... not an
 * animation that stops the game... it all happens really quickly").
 *
 * The Gel Drop's frames are drawn two other ways (sprites.js frameFilter), using its core-only sheet
 * (geldrop_core.png, drawn by scripts/art/slimes/gummy/gummy_line.py: the same frames with only the core):
 *   in the egg picker   its bare core, sitting on the ground, no gel
 *   just hatched        for HATCH seconds: the bare core on the ground, a pink puddle spreading under it, then the gel
 *                       wells up out of the ground round it, wobbling, and lifts the core into its place
 * The game never stops for it: you can run from the first frame. Cosmetic only. */
(function (global) {
  "use strict";
  var D = global.DBH; if (!D) return;
  var ID = "geldrop", HATCH = 0.75, GEL = "#ff9ab8", armed = 0, t0 = 0, out = null, img = null, frames = {}, gels = {};
  function now() { return (global.performance && global.performance.now ? global.performance.now() : Date.now()) / 1000; }
  function ease(u) { return 1 - Math.pow(1 - u, 3); }
  function rec() { return (global.UP_ATLAS_INDEX || {})[ID] || null; }
  function load() {
    if (img) return; var r = rec(); if (!r) return;
    img = new Image(); img.onload = function () { if (D.eggGrid && D.eggGrid.refresh) try { D.eggGrid.refresh(); } catch (e) {} };
    img.src = r.image.replace(/\.png$/, "_core.png");
  }
  /* the core frame for this frame of the sheet, cut from the core sheet (same layout: idle frames, then walk) */
  function coreFrame(anim, fi) {
    var r = rec(); if (!r || !img || !img.complete || !img.naturalWidth) { load(); return null; }
    var k = (anim === "walk" ? r.idle : 0) + (fi || 0), key = k;
    if (frames[key]) return frames[key];
    var gap = r.gap == null ? 1 : r.gap, c = document.createElement("canvas"); c.width = r.w; c.height = r.h;
    var g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    g.drawImage(img, (k % r.cols) * (r.w + gap), Math.floor(k / r.cols) * (r.h + gap), r.w, r.h, 0, 0, r.w, r.h);
    var d = g.getImageData(0, 0, r.w, r.h).data, x, y, bot = 0;
    for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++) if (d[(y * r.w + x) * 4 + 3] > 8) bot = y;
    c.__bot = bot;
    return (frames[key] = c);
  }
  /* the gel alone: the frame with the core cut out and the hole filled with plain gel */
  function gelOf(sheet, core, key) {
    var g0 = gels[key]; if (g0) return g0;
    var c = document.createElement("canvas"); c.width = sheet.width; c.height = sheet.height;
    var m = document.createElement("canvas"); m.width = core.width; m.height = core.height;
    var mg = m.getContext("2d"); mg.drawImage(core, 0, 0); mg.globalCompositeOperation = "source-in"; mg.fillStyle = GEL; mg.globalAlpha = 0.55; mg.fillRect(0, 0, m.width, m.height);
    var g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(sheet, 0, 0);
    g.globalCompositeOperation = "destination-out"; g.drawImage(core, 0, 0); g.globalCompositeOperation = "source-over"; g.drawImage(m, 0, 0);
    var d = g.getImageData(0, 0, c.width, c.height).data, x, y, top = c.height, bot = 0;
    for (y = 0; y < c.height; y++) for (x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) { if (y < top) top = y; bot = y; }
    c.__top = top; c.__bot = bot;
    if (bot > 0) gels[key] = c;           /* the game may hand over a canvas it reuses: keyed by frame, and only once it has drawn */
    return c;
  }
  /* a canvas of its own for each frame and each step of the hatch: the game remembers things about a frame canvas (where
   * its head is, its outline), so one canvas must never be drawn over with something else */
  var made = {};
  function canvasFor(key, w, h) {
    if (made[key]) return null;
    out = document.createElement("canvas"); out.width = w; out.height = h; made[key] = out;
    var g = out.getContext("2d"); g.imageSmoothingEnabled = false; return g;
  }
  function filter(sheet, den, anim, fi) {
    var u, H = D.gummyHatch;
    if (H.coreOnly) u = 0;
    else if (H.debugU != null) u = H.debugU;
    else if (armed) {
      if (!t0) t0 = now();
      u = (now() - t0) / HATCH;
      if (u >= 1) { armed = 0; t0 = 0; return null; }
    } else return null;
    var R = rec(); if (R) { var n = anim === "walk" ? R.walk : R.idle; fi = (((fi || 0) % n) + n) % n; }    /* as the game counts its frames */
    var core = coreFrame(anim, fi); if (!core) return H.coreOnly ? null : null;
    var gel = gelOf(sheet, core, anim + ":" + fi), W = sheet.width, Hh = sheet.height, ground = gel.__bot;
    var step = H.coreOnly ? "c" : Math.min(23, Math.floor(u * 24)), key = anim + ":" + fi + ":" + step;
    if (made[key]) return made[key];
    u = H.coreOnly ? 0 : (step + 0.5) / 24;
    var g = canvasFor(key, W, Hh);
    var fill = H.coreOnly ? 0 : ease(Math.min(1, Math.max(0, (u - 0.2) / 0.6)));    /* a beat as the bare core, then the gel wells up */
    var lift = Math.round((ground - core.__bot) * (1 - fill));                        /* the core starts on the ground; the gel lifts it */
    if (!H.coreOnly) {
      /* a puddle of gel spreading at its foot */
      var pw = Math.round(W * 0.42 * Math.min(1, u * 3.5));
      if (fill < 1 && pw > 0) { g.globalAlpha = 0.75 * (1 - fill * 0.8); g.fillStyle = GEL; g.fillRect(Math.round(W / 2 - pw / 2), ground - den, pw, den + 1); g.fillStyle = "#ffffff"; g.fillRect(Math.round(W / 2 - pw / 4), ground - den, den, den); g.globalAlpha = 1; }
      /* the gel rising: rows below a wobbling line, the line climbing to the top of the body */
      if (fill > 0) {
        var line = ground + 1 - (ground - gel.__top + 3 * den) * fill, wob = 2.5 * den * (1 - fill), x, yy;
        for (x = 0; x < W; x += den) {
          yy = Math.max(0, Math.round(line + Math.sin(x * 0.45 / den + u * 20) * wob));
          if (yy < Hh) g.drawImage(gel, x, yy, den, Hh - yy, x, yy, den, Hh - yy);
        }
      }
    }
    g.drawImage(core, 0, lift);
    if (!gels[anim + ":" + fi]) delete made[key];      /* drawn before its frame had loaded: draw it again next time */
    return out;
  }
  function install() {
    var S = D.sprites; if (!S || !S.frameFilter) return false;
    S.frameFilter[ID] = filter; load(); return true;
  }
  D.gummyHatch = {
    coreOnly: 0, debugU: null,
    start: function (to) { if (to === ID) { armed = 1; t0 = 0; } },
    active: function () { return !!armed; }
  };
  if (!install() && global.addEventListener) global.addEventListener("DOMContentLoaded", install);
})(typeof window !== "undefined" ? window : this);
