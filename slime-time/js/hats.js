/* Hats (Dec 1, Isaac: cosmetics that "move with them and stay right where they should on their head").
 *
 * A hat is pinned to the slime's head in every frame, not laid over the top of the picture:
 *   - sprites.js headAnchor reads each frame of a slime: where the top of its head is, how wide the head is
 *     there, and which way it leans. drawCrowned (and anything else that wants a hat) hands that on.
 *   - the hat is drawn on the slime's own pixel grid: one drawing per head width and per sheet density
 *     (scripts/art/hats/make_hats.py), never stretched to fit, so its pixels are the slime's pixels.
 *   - it takes the body's squash and lean, and it has a little weight: it follows the head on a spring,
 *     a beat behind, and tips back as the slime surges forward.
 * hats-data.js (made by the art tool) lists the drawings. DBH.hats.draw(ctx, hat, key, anchor, t).
 */
(function (global) {
  "use strict";
  var D = global.DBH = global.DBH || {};
  var CFG = { cover: 0.5, sink: 0.7, stiff: 210, damp: 15, maxLag: 3.2, sway: 0.0045, maxTilt: 0.2, tiltFollow: 14 };
  var imgs = {}, state = {}, lastSweep = 0;
  function sheetOf(hat) {
    var rec = D.HATS_DATA && D.HATS_DATA[hat], im;
    if (!rec || typeof Image === "undefined") return null;
    im = imgs[hat];
    if (!im) { im = imgs[hat] = new Image(); im.src = rec.src; }
    return im.complete && im.naturalWidth ? im : null;
  }
  /* the drawing for a head `headPx` slime-pixels wide, at this sheet density */
  function pick(hat, headPx, den) {
    /* headPx: the head's width in slime units. The drawings are sized in fine pixels, two to the unit. */
    var rec = D.HATS_DATA && D.HATS_DATA[hat], want = headPx * 2 * CFG.cover, best = null, i, t;
    if (!rec) return null;
    for (i = 0; i < rec.tiles.length; i++) {
      t = rec.tiles[i];
      if (t.den !== (den >= 4 ? 4 : 2)) continue;
      if (!best || Math.abs(t.fit - want) < Math.abs(best.fit - want)) best = t;
    }
    return best;
  }
  /* how tall the hat stands above the top of the head on screen (for a name or a health bar over it) */
  function heightOf(hat, a) {
    var t = a ? pick(hat, a.head || a.w / (a.px * (a.den || 1)), a.den || 1) : null;
    return t ? (t.ay - CFG.sink * t.den) * a.px * ((a.den || 1) / t.den) * (a.sy || 1) : 0;
  }
  /* a: { x, y: the top of the head on screen, w: head width on screen, tilt, px: screen px per sheet px,
   *      den: sheet density, sx, sy: the body's squash }. key: whose hat (its spring is remembered). */
  function draw(ctx, hat, key, a, t) {
    var im = sheetOf(hat), den = (a && a.den) || 1, tile, s, dt, k, lim, tx, ty, tr;
    if (!a || !im) return false;
    /* its size is chosen once, from the head as drawn (not as squashed this instant), and kept: a hat never changes size on a head */
    s = state[key];
    tile = s && s.tile && s.hat === hat && s.den === den && t >= s.t && t - s.t <= 0.5 ? s.tile : pick(hat, a.head || a.w / (a.px * den), den);
    if (!tile) return false;
    tx = a.x; ty = a.y + CFG.sink * den * a.px * (a.sy || 1); tr = Math.max(-CFG.maxTilt, Math.min(CFG.maxTilt, a.tilt || 0));
    if (!s || t < s.t || t - s.t > 0.5 || s.tile !== tile) s = state[key] = { t: t, y: ty, vy: 0, x: tx, r: tr, tile: tile, hat: hat, den: den };
    dt = Math.min(0.05, Math.max(0, t - s.t));
    if (dt > 0) {
      /* the hat has weight: it chases the head on a spring (up and down), and tips against the way it is carried */
      for (k = 0; k < 2; k++) { s.vy += ((ty - s.y) * CFG.stiff - s.vy * CFG.damp) * dt / 2; s.y += s.vy * dt / 2; }
      lim = CFG.maxLag * a.px * den;
      if (s.y > ty + lim) { s.y = ty + lim; s.vy = 0; } else if (s.y < ty - lim) { s.y = ty - lim; s.vy = 0; }
      tr += Math.max(-0.12, Math.min(0.12, -(tx - s.x) / dt * CFG.sway / Math.max(1, a.px)));
      tr = Math.max(-CFG.maxTilt, Math.min(CFG.maxTilt, tr));
      s.r += (tr - s.r) * Math.min(1, dt * CFG.tiltFollow);
      s.x = tx; s.t = t;
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(tx), Math.round(s.y));
    if (Math.abs(s.r) > 0.012) ctx.rotate(s.r);
    k = a.px * (den / tile.den);                                    /* a hat pixel is a sheet pixel (a coarser sheet than the hat: drawn down to match) */
    ctx.scale(k * (a.sx || 1), k * (a.sy || 1));
    ctx.drawImage(im, tile.x, tile.y, tile.w, tile.h, -Math.round(tile.ax), -Math.round(tile.ay), tile.w, tile.h);
    ctx.restore();
    /* forget the springs of things long gone */
    if (t - lastSweep > 20) { lastSweep = t; for (k in state) if (t - state[k].t > 10 || state[k].t > t) delete state[k]; }
    return true;
  }
  D.hats = { CFG: CFG, draw: draw, heightOf: heightOf, pick: pick, ready: function (hat) { return !!sheetOf(hat); } };
})(typeof window !== "undefined" ? window : this);
