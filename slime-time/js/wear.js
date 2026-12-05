/* Things your slime wears from the Shop (Dec 3, Isaac picked twelve: "throw them all in the game, put them behind a
 * paywall. Ninety nine cents each"). Drawings: scripts/art/wear/make_wear.py -> js/wear-data.js + assets/sprites/wear.
 *
 * Four places, one thing in each (store.js): head (hats, headphones, the headband, the sprout), face (shades, goggles,
 * the moustache), back (wings: drawn behind the body) and float (the halo, the rain cloud: over its head).
 * Every drawing was made on Plub, so it carries how wide Plub's head is on it (refW) and the point that goes on the
 * head (ax, ay: where sprites.js lastHatAnchor says the head is). On another slime it is scaled to that slime's head,
 * leans and squashes with it, and turns with it. Face things sit a share of the body's height below that point.
 * Moving parts, drawn here as it plays:
 *   flap      wings: a slow lazy flap standing still, quick hard flaps on the move (12 drawn angles)
 *   grow      the sprout grows with the slime: sprout, seedling, bud, flower, a big bloom at Emperor
 *   music     headphones: they thump on the beat and music notes pop off the cups
 *   halo      it bobs and its glow breathes
 *   rain      the cloud bobs and rains on its head
 * after(ctx, worn, key, anchor, t, o) draws the front things just after the slime, and keeps the anchor;
 * before(ctx, worn, key, t, o) draws the back things just before it, where the slime was a frame ago.
 * worn: { head, face, back, float } (drawing names). o: { moving, form }.
 */
(function (global) {
  "use strict";
  var D = global.DBH = global.DBH || {};
  var imgs = {}, last = {}, lastSweep = 0;
  var NOTE = ["..##", "..#.", "..#.", "..#.", "###.", "###.", ".#.."], NOTE2 = [".#####", ".#...#", ".#...#", ".#...#", "##..##", "##..##"];
  var NOTE_COL = ["#ff78aa", "#78d2ff", "#ffdc5a", "#aa8cff", "#82e696"];
  function data(art) { return D.WEAR_DATA && D.WEAR_DATA[art]; }
  function img(art) {
    var d = data(art), im;
    if (!d || typeof Image === "undefined") return null;
    im = imgs[art];
    if (!im) { im = imgs[art] = new Image(); im.src = d.src; }
    return im.complete && im.naturalWidth ? im : null;
  }
  function stageOf(form) {
    var i = D.moveStageIdx ? D.moveStageIdx(form) : 0;
    return [0, 1, 2, 3, 3, 4, 4][Math.max(0, Math.min(6, i | 0))] || 0;
  }
  function pixels(ctx, rows, x, y, s, col, alpha) {
    var r, c;
    ctx.globalAlpha = alpha; ctx.fillStyle = "#22142a";
    for (r = 0; r < rows.length; r++) for (c = 0; c < rows[r].length; c++) if (rows[r].charAt(c) === "#") ctx.fillRect(x + (c - 0.5) * s, y + (r - 0.5) * s, s * 2, s * 2);
    ctx.fillStyle = col;
    for (r = 0; r < rows.length; r++) for (c = 0; c < rows[r].length; c++) if (rows[r].charAt(c) === "#") ctx.fillRect(x + c * s, y + r * s, s, s);
    ctx.globalAlpha = 1;
  }
  /* Dec 3 (Isaac: the headphones on Rust Engine and Melon Medley were "way, way off"): headphones are drawn in three
   * pieces, so they fit any head: each cup on that side of the head, the band stretched across between them, and
   * the whole of it sized by the body's height (not its width: a wide flat slime made them huge) */
  /* Dec 3 (Isaac: headphones on the metal slimes should hug the round body and ignore the gears and smokestacks,
   * which are behind them): their round bodies, fitted by hand, as [width, shift forward] in head widths */
  var METAL = { steelo: [1.08, 0.13], ironhaul: [0.86, 0.05], rustking: [0.76, 0.09], quadex: [1.12, 0.02] };
  function drawPhones(ctx, d, im, a, t, form) {
    /* a metal slime: hug the round grey body, not the gears and smokestacks bolted onto it */
    var mf = form && METAL[form];
    if (mf) a = Object.assign({}, a, { w: a.w * mf[0], x: a.x + (a.face || 1) * a.w * mf[1], tilt: 0 });   /* level: a smokestack made it lean */
    var k = Math.min(a.w / d.refW, (a.bh || a.w) / (d.refH || d.refW)), half = a.w / 2, out = 12, cupI = 50, cut = 13, i,
      XL = -(half + out * k), XR = half + out * k, beat = (t % 0.5) / 0.5, hit = Math.exp(-beat * 7), dy = -d.ay * k, hh = d.h * k,
      lc = d.ax - cupI, rc = d.ax + cupI;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(a.x), Math.round(a.y));
    if (a.tilt && Math.abs(a.tilt) > 0.012) ctx.rotate(Math.max(-0.2, Math.min(0.2, a.tilt)));
    ctx.scale((a.sx || 1) * (1 + 0.04 * hit), (a.sy || 1) * (1 - 0.03 * hit));
    ctx.drawImage(im, lc + cut, 0, (rc - cut) - (lc + cut), d.h, XL + cut * k, dy, (XR - cut * k) - (XL + cut * k), hh);   /* the band */
    ctx.drawImage(im, 0, 0, lc + cut, d.h, XL - lc * k, dy, (lc + cut) * k, hh);                                        /* left cup */
    ctx.drawImage(im, rc - cut, 0, d.w - (rc - cut), d.h, XR - cut * k, dy, (d.w - (rc - cut)) * k, hh);               /* right cup */
    /* the notes, off each cup */
    var nb = Math.floor(t / 0.5), b2, b, age, s, u, nx, ny, al;
    for (b2 = 2 * (nb - 3); b2 < 2 * nb + 2; b2++) {
      b = Math.floor(b2 / 2); if (b < 0) continue;
      age = t - b * 0.5 - (b2 % 2) * 0.12; if (age < 0 || age > 1.6) continue;
      s = b2 % 2 === 0 ? -1 : 1; u = age / 1.6;
      nx = (s < 0 ? XL : XR) + s * (6 + 10 * u + 4 * Math.sin(age * 9)) * k; ny = (18 - 50 * u - 6 * Math.sin(u * Math.PI)) * k;
      al = Math.min(1, age * 8) * (1 - Math.max(0, (u - 0.6) / 0.4));
      if (al > 0) pixels(ctx, b2 % 3 === 2 ? NOTE2 : NOTE, nx - 4 * k, ny, 2 * k, NOTE_COL[((b2 % 5) + 5) % 5], al);
    }
    ctx.restore();
    return true;
  }
  /* Dec 3 (Isaac: on Melon Medley, Boba Cube and Clear Slime the headband only went over the middle): the cloth is
   * stretched to both edges of the slime, the steel plate stays its own size in the middle, the knot and tails at the back */
  function drawBand(ctx, d, im, a, k) {
    var P0 = 29, P1 = 54, B1 = 79, H = Math.max(a.w / 2 + 1.5 * k, (B1 - d.ax) * k), dy = -d.ay * k, hh = d.h * k,
      p0 = (P0 - d.ax) * k, p1 = (P1 - d.ax) * k;
    /* eyes right at the top of the head (Clear Slime): lift the band so its cloth ends just above them */
    if (a.eye != null) { var over = (14 - d.ay) * k - (a.eye - 2.5 * k); if (over > 0) dy -= Math.min(over, 10 * k); }
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(a.x), Math.round(a.y));
    ctx.scale((a.sx || 1) * (a.face || 1), a.sy || 1);
    ctx.drawImage(im, 0, 0, P0, d.h, -H, dy, p0 + H, hh);                     /* cloth, front side */
    ctx.drawImage(im, P0, 0, P1 - P0, d.h, p0, dy, p1 - p0, hh);              /* the plate */
    ctx.drawImage(im, P1, 0, B1 - P1, d.h, p1, dy, H - p1, hh);               /* cloth, back side */
    ctx.drawImage(im, B1, 0, d.w - B1, d.h, H - 1, dy, (d.w - B1) * k, hh);   /* knot and tails */
    ctx.restore();
    return true;
  }
  /* one thing on one slime */
  function drawOne(ctx, art, a, t, o) {
    var d = data(art), im = img(art), k, fi = 0, x, y, i, best, phi, bob = 0, beat, hit, face;
    if (!d || !im || !a || !a.w) return false;
    o = o || {};
    if (d.anim === "music") return drawPhones(ctx, d, im, a, t, o.form);
    k = a.w / d.refW;                                               /* screen px per drawing px: as big on this head as on Plub's */
    /* Dec 3 (Isaac): on a wide flat slime (Melon Medley, Rust Engine) glasses and the headband came out too big, an eye
     * peeking between the lenses and the band over the eyes. Things on the face, and the headband, go by its height too */
    var faceWear = d.slot === "face" || art === "ninja";
    if (faceWear) k = Math.min(k, (a.bh || a.w) / (d.refH || d.refW));
    if (art === "ninja") return drawBand(ctx, d, im, a, k);
    x = a.x; y = a.y;
    if (d.sit === "eyes") y += a.eye != null ? a.eye - (d.eyeDy || 0) * k : (d.eye || 0) * (a.bh || 0);   /* on its own eyes, found in its picture */
    if (d.anim === "flap") {
      phi = o.moving ? 10 + 26 * Math.sin(t * Math.PI * 2 * 2.6) : 4 + 11 * Math.sin(t * Math.PI * 2 * 0.6);
      best = 1e9; for (i = 0; i < d.flap.length; i++) if (Math.abs(d.flap[i] - phi) < best) { best = Math.abs(d.flap[i] - phi); fi = i; }
    } else if (d.anim === "grow") fi = Math.min(d.n - 1, stageOf(o.form));
    else if (d.anim === "halo") bob = Math.sin(t * 2) * 3;
    else if (d.anim === "rain") bob = Math.sin(t * 1.5) * 2.5;
    beat = (t % 0.5) / 0.5; hit = d.anim === "music" ? Math.exp(-beat * 7) : 0;
    face = a.face || 1;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    /* Dec 3 (Isaac: crooked on Nimborus and Midas Goldie): glasses and the headband stay level */
    if (!faceWear && a.tilt && Math.abs(a.tilt) > 0.012) ctx.rotate(Math.max(-0.2, Math.min(0.2, a.tilt)));
    ctx.scale(k * (a.sx || 1) * face * (1 + 0.04 * hit), k * (a.sy || 1) * (1 - 0.03 * hit));
    if (d.anim === "halo") {                                        /* its glow, breathing */
      ctx.globalAlpha = 0.16 + 0.08 * Math.sin(t * 2.4); ctx.fillStyle = "#ffeca0";
      ctx.beginPath(); ctx.ellipse(0, -12 + bob, 36, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.drawImage(im, fi * (d.w + 1), 0, d.w, d.h, -Math.round(d.ax), -Math.round(d.ay) + Math.round(bob), d.w, d.h);
    if (d.anim === "rain") {                                        /* drops falling from it onto the head */
      ctx.fillStyle = "#8cc8ff";
      for (i = 0; i < 6; i++) { var ry = -14 + ((t * 46 + i * 7.3) % 18); ctx.globalAlpha = 0.85; ctx.fillRect(-22 + i * 9, ry, 2, 5); }
      ctx.globalAlpha = 1;
    }
    if (d.anim === "music") {                                       /* a note pops off a cup on every beat, one each side */
      var nb = Math.floor(t / 0.5), b2, b, age, s, u, nx, ny, al;
      for (b2 = 2 * (nb - 3); b2 < 2 * nb + 2; b2++) {
        b = Math.floor(b2 / 2); if (b < 0) continue;
        age = t - b * 0.5 - (b2 % 2) * 0.12; if (age < 0 || age > 1.6) continue;
        s = b2 % 2 === 0 ? -1 : 1; u = age / 1.6;
        nx = s * (56 + 10 * u + 4 * Math.sin(age * 9)); ny = 18 - 50 * u - 6 * Math.sin(u * Math.PI);
        al = Math.min(1, age * 8) * (1 - Math.max(0, (u - 0.6) / 0.4));
        if (al > 0) pixels(ctx, b2 % 3 === 2 ? NOTE2 : NOTE, nx - 4, ny, 2, NOTE_COL[((b2 % 5) + 5) % 5], al);
      }
    }
    ctx.restore();
    return true;
  }
  var FRONT = ["face", "head", "float"];
  function after(ctx, worn, key, a, t, o) {
    var i, art, d, any = false;
    if (!worn || !a) return false;
    last[key] = { a: a, t: t };
    for (i = 0; i < FRONT.length; i++) { art = worn[FRONT[i]]; d = art && data(art); if (d && d.layer !== "back" && drawOne(ctx, art, a, t, o)) any = true; }
    if (t - lastSweep > 20) { lastSweep = t; for (i in last) if (t - last[i].t > 10 || last[i].t > t) delete last[i]; }
    return any;
  }
  function before(ctx, worn, key, t, o) {
    var L = last[key], art = worn && worn.back;
    if (!art || !L || t - L.t > 0.4 || t < L.t) return false;
    return drawOne(ctx, art, L.a, t, o);
  }
  D.wear = { after: after, before: before, drawOne: drawOne, has: function (art) { return !!data(art); }, ready: function (art) { return !!img(art); }, data: data };
})(typeof window !== "undefined" ? window : this);
