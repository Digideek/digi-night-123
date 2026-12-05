/* Dec 4 (Isaac: "when something gets infected I don't want it to look exactly the same as it was before... a bunch of
 * different looking ones, so it's not uniform"; "the same size and same general appearance, but clearly infected"):
 * an infected slime's own frames, rotted one of six ways in the Brood Mother's purple. Made once per frame image and
 * kept. The concepts these follow: scripts/art/slimes/infected/infected_concepts.py.
 *   rotter    mouldy patches, chunks bitten out, one dead eye
 *   glowvein  darker, glowing purple veins, both eyes burning
 *   pustule   boils and weeping drips, dead clouded eyes
 *   split     torn open down the middle on a glowing core
 *   sprouted  glowing spore stalks pushing out of the top
 *   melting   the lower body sagging into a puddle
 * Which one, and where its marks go, comes from the slime's id: two infected slimes of one kind rarely match. */
(function (global) {
  "use strict";
  var STYLES = ["rotter", "glowvein", "pustule", "split", "sprouted", "melting"];
  var VIR = [230, 90, 255], HOT = [255, 200, 255], DEAD = [176, 182, 168];

  function rngOf(seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hashStr(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* the variant for one slime: its style and the seed for where the marks go */
  function variant(type, id) {
    var n = Math.abs(id | 0);
    return { style: STYLES[n % STYLES.length], seed: (hashStr(type || "") + ((n / STYLES.length) | 0) % 3 * 7919) >>> 0 };
  }

  function processFrame(src, style, seed) {
    var w = src.width, h = src.height, c, g, img, d, sc = Math.max(1, w / 64), rng = rngOf(seed), i, x, y;
    try {
      c = document.createElement("canvas"); c.width = w; c.height = h; g = c.getContext("2d");
      g.drawImage(src, 0, 0); img = g.getImageData(0, 0, w, h); d = img.data;
    } catch (e) { return src; }
    var N = w * h, m = new Uint8Array(N), L = new Float32Array(N), top = h, bot = -1, l = w, r = -1;
    for (i = 0; i < N; i++) {
      L[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
      if (d[i * 4 + 3] > 128) { m[i] = 1; y = (i / w) | 0; x = i - y * w; if (y < top) top = y; if (y > bot) bot = y; if (x < l) l = x; if (x > r) r = x; }
    }
    if (bot < 0) return src;
    var bw = r - l, bh = bot - top, cx = (l + r) / 2;
    function at(px, py) { return px >= 0 && py >= 0 && px < w && py < h ? py * w + px : -1; }
    function on(px, py) { var k = at(px, py); return k >= 0 && m[k] === 1; }
    function mix(k, col, a) { d[k * 4] += (col[0] - d[k * 4]) * a; d[k * 4 + 1] += (col[1] - d[k * 4 + 1]) * a; d[k * 4 + 2] += (col[2] - d[k * 4 + 2]) * a; }
    function put(px, py, col, a) { var k = at(Math.round(px), Math.round(py)); if (k < 0) return; if (!m[k]) { d[k * 4] = col[0]; d[k * 4 + 1] = col[1]; d[k * 4 + 2] = col[2]; d[k * 4 + 3] = 255; m[k] = 2; } else mix(k, col, a == null ? 1 : a); }
    function glow(px, py, rad, col, a) {
      var x0 = Math.floor(px - rad * 2.5), x1 = Math.ceil(px + rad * 2.5), y0 = Math.floor(py - rad * 2.5), y1 = Math.ceil(py + rad * 2.5), k, q;
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { k = at(x, y); if (k < 0 || !m[k]) continue; q = Math.exp(-((x - px) * (x - px) + (y - py) * (y - py)) / (2 * rad * rad)) * a; mix(k, col, q); }
    }
    /* value noise, for the rot patches */
    function noiseFn(cell) {
      var gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, gr = new Float32Array(gw * gh), k;
      for (k = 0; k < gr.length; k++) gr[k] = rng();
      return function (px, py) {
        var fx = px / cell, fy = py / cell, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
        var a = gr[iy * gw + ix], b = gr[iy * gw + ix + 1], c2 = gr[(iy + 1) * gw + ix], e = gr[(iy + 1) * gw + ix + 1];
        return (a * (1 - tx) + b * tx) * (1 - ty) + (c2 * (1 - tx) + e * tx) * ty;
      };
    }

    /* ---- its eyes: the best mirrored pair of small dark (or, on a dark slime, bright) spots in the upper body ---- */
    var eyes = (function () {
      var R = Math.max(2, Math.round(3 * sc)), S = new Float64Array((w + 1) * (h + 1)), C = new Float64Array((w + 1) * (h + 1));
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        var k = y * w + x, v = m[k] ? L[k] : 0, n = m[k] ? 1 : 0, o = (y + 1) * (w + 1) + x + 1;
        S[o] = v + S[o - 1] + S[o - w - 1] - S[o - w - 2]; C[o] = n + C[o - 1] + C[o - w - 1] - C[o - w - 2];
      }
      function box(T, px, py) {
        var x0 = Math.max(0, px - R), x1 = Math.min(w, px + R + 1), y0 = Math.max(0, py - R), y1 = Math.min(h, py + R + 1);
        return T[y1 * (w + 1) + x1] - T[y0 * (w + 1) + x1] - T[y1 * (w + 1) + x0] + T[y0 * (w + 1) + x0];
      }
      var yA = top + bh * 0.12, yB = top + bh * 0.72, cands = [], mark = new Int8Array(N), pass, k;
      for (pass = 0; pass < 2; pass++) {
        for (y = Math.ceil(yA); y < yB; y++) for (x = l + 1; x < r; x++) {
          k = y * w + x; if (!m[k] || mark[k]) continue;
          if (!(on(x - 2, y) && on(x + 2, y) && on(x, y - 2) && on(x, y + 2))) continue;
          var mean = box(S, x, y) / Math.max(1, box(C, x, y));
          if (pass === 0 ? L[k] < mean - 40 : L[k] > mean + 55) mark[k] = pass + 1;
        }
        for (y = Math.ceil(yA); y < yB; y++) for (x = l; x <= r; x++) {
          k = y * w + x; if (mark[k] !== pass + 1) continue;
          var stack = [k], pts = [], sx = 0, sy = 0; mark[k] = -1;
          while (stack.length) {
            var q = stack.pop(), qy = (q / w) | 0, qx = q - qy * w, nb = [q - 1, q + 1, q - w, q + w], z;
            pts.push(q); sx += qx; sy += qy;
            for (z = 0; z < 4; z++) if (nb[z] >= 0 && nb[z] < N && mark[nb[z]] === pass + 1) { mark[nb[z]] = -1; stack.push(nb[z]); }
          }
          if (pts.length >= 3 * sc * sc && pts.length <= 90 * sc * sc) cands.push({ n: pts.length, x: sx / pts.length, y: sy / pts.length, pts: pts });
        }
      }
      var best = null, bs = 1e9, a, b, i2, j2, score;
      for (i2 = 0; i2 < cands.length; i2++) for (j2 = i2 + 1; j2 < cands.length; j2++) {
        a = cands[i2]; b = cands[j2];
        if (Math.abs(a.y - b.y) > 3 * sc || Math.abs(a.x - b.x) < 4 * sc) continue;
        score = Math.abs((a.x + b.x) / 2 - cx) + 10 * sc * Math.abs(a.n - b.n) / Math.max(a.n, b.n) + Math.abs(a.y - b.y) - (a.n + b.n) * 0.02 / sc;
        if (score < bs) { bs = score; best = [a, b]; }
      }
      if (!best) return [];
      best.sort(function (p, q2) { return p.x - q2.x; });
      /* grow each a pixel or so, so its rim goes with it */
      return best.map(function (e) {
        var set = {}, out = [], it, z, q;
        e.pts.forEach(function (p) { set[p] = 1; });
        for (it = 0; it < Math.max(1, Math.round(sc)); it++) {
          var add = [];
          for (q in set) { q = +q; [q - 1, q + 1, q - w, q + w].forEach(function (n2) { if (n2 >= 0 && n2 < N && m[n2] && !set[n2]) add.push(n2); }); }
          for (z = 0; z < add.length; z++) set[add[z]] = 1;
        }
        for (q in set) out.push(+q);
        return { x: e.x, y: e.y, pts: out, set: set };
      });
    })();

    function sicken(amt, tint) {
      for (var k = 0; k < N; k++) {
        if (!m[k]) continue;
        var Lk = L[k], s = 0.55 + 0.45 * Math.min(1, Lk / 200), j;
        for (j = 0; j < 3; j++) d[k * 4 + j] = d[k * 4 + j] * (1 - amt) + (Lk * 0.78 + tint[j] * 0.42) * s * amt;
      }
    }
    function deadEye(e) {
      e.pts.forEach(function (k) { var ky = (k / w) | 0, kx = k - ky * w, edge = !e.set[k - 1] || !e.set[k + 1] || !e.set[k - w] || !e.set[k + w]; mix(k, edge ? [90, 92, 84] : DEAD, edge ? 0.8 : 1); });
      put(e.x, e.y, [120, 40, 60]);
    }
    function glowEye(e, rad) {
      e.pts.forEach(function (k) { var edge = !e.set[k - 1] || !e.set[k + 1] || !e.set[k - w] || !e.set[k + w]; mix(k, edge ? [120, 20, 150] : VIR, edge ? 0.8 : 1); });
      put(e.x, e.y, HOT); glow(e.x, e.y, rad * sc, VIR, 0.45);
      e.pts.forEach(function (k) { if (!(!e.set[k - 1] || !e.set[k + 1] || !e.set[k - w] || !e.set[k + w])) mix(k, VIR, 0.6); });
      put(e.x, e.y, HOT);
    }
    function patches(cell, thr, col, a) { var nz = noiseFn(cell); for (var k = 0; k < N; k++) if (m[k]) { var ky = (k / w) | 0; if (nz(k - ky * w, ky) > thr) mix(k, col, a); } }
    function drips(n, col, lo, hi) {
      var j, k2, x0, y0, len, colBot, yy2;
      for (j = 0; j < n; j++) {
        x0 = Math.round(l + 2 + rng() * (bw - 4)); colBot = -1;
        for (yy2 = h - 1; yy2 >= 0; yy2--) if (on(x0, yy2)) { colBot = yy2; break; }
        if (colBot < 0) continue;
        y0 = Math.round(top + bh * 0.3 + rng() * bh * 0.6); len = Math.round((lo + rng() * (hi - lo)) * sc);
        for (k2 = 0; k2 <= len; k2++) {
          put(x0, y0 + k2, k2 === len ? col : [col[0] * 0.85, col[1] * 0.85, col[2] * 0.85], 1);
          if (sc > 1.5) put(x0 + 1, y0 + k2, [col[0] * 0.75, col[1] * 0.75, col[2] * 0.75], 1);
        }
      }
    }
    function veins(n) {
      var j, k2, px, py, a;
      for (j = 0; j < n; j++) {
        px = l + rng() * bw; py = top + 2 + rng() * (bh - 3); a = rng() * 6.28;
        for (k2 = 0; k2 < (5 + rng() * 6) * sc; k2++) {
          var kk = at(Math.round(px), Math.round(py)); if (kk >= 0 && m[kk] === 1) mix(kk, VIR, 0.65);
          if (sc > 1.5) { kk = at(Math.round(px) + 1, Math.round(py)); if (kk >= 0 && m[kk] === 1) mix(kk, VIR, 0.65); }
          a += (rng() - 0.5) * 1.2; px += Math.cos(a); py += Math.sin(a);
        }
      }
    }
    function boils(n) {
      var j, px, py, rr, xx, yy2;
      for (j = 0; j < n; j++) {
        px = l + 2 + rng() * (bw - 4); py = top + 1 + rng() * (bh - 3); rr = (1 + rng() * 1.2) * sc;
        if (!on(Math.round(px), Math.round(py))) continue;
        for (yy2 = Math.floor(py - rr); yy2 <= py + rr; yy2++) for (xx = Math.floor(px - rr); xx <= px + rr; xx++)
          if ((xx - px) * (xx - px) + (yy2 - py) * (yy2 - py) <= rr * rr) put(xx, yy2, [170, 70, 190], 1);
        put(px - rr * 0.3, py - rr * 0.4, HOT);
      }
    }
    function bites(n) {
      var j, a, px, py, rr, xx, yy2, k;
      for (j = 0; j < n; j++) {
        a = rng() < 0.7 ? -2.6 + rng() * 2.1 : 0.2 + rng() * 0.4;
        px = cx + Math.cos(a) * bw / 2; py = (top + bot) / 2 + Math.sin(a) * bh / 2; rr = (1.5 + rng() * 1.7) * sc;
        for (yy2 = Math.floor(py - rr); yy2 <= py + rr; yy2++) for (xx = Math.floor(px - rr); xx <= px + rr; xx++) {
          k = at(xx, yy2); if (k >= 0 && m[k] && (xx - px) * (xx - px) + (yy2 - py) * (yy2 - py) <= rr * rr) { d[k * 4 + 3] = 0; m[k] = 0; }
        }
      }
      for (k = 0; k < N; k++) if (m[k] === 1) { y = (k / w) | 0; x = k - y * w; if ((x > 0 && !m[k - 1] && d[(k - 1) * 4 + 3] === 0) || (x < w - 1 && !m[k + 1] && d[(k + 1) * 4 + 3] === 0) || (k >= w && !m[k - w]) || (k + w < N && !m[k + w])) mix(k, [60, 30, 70], 0.8); }
    }
    function crack() {
      var px = cx + (rng() - 0.5) * 6 * sc, py, wd, j, sx2 = 0, sy2 = 0, n = 0, list = [];
      for (py = top + 1; py < bot - 1; py++) {
        wd = sc * (1 + 1.2 * Math.sin((py - top) / bh * Math.PI));
        for (j = -wd; j <= wd; j += 0.5) { var k = at(Math.round(px + j), py); if (k >= 0 && m[k]) list.push(k); }
        if (rng() < 1 / sc) px += [-1, 0, 0, 1][(rng() * 4) | 0];
      }
      var inC = {}; list.forEach(function (k) { inC[k] = 1; });
      list.forEach(function (k) {
        var ky = (k / w) | 0, kx = k - ky * w, inner = inC[k - 1] && inC[k + 1] && inC[k - w] && inC[k + w];
        mix(k, VIR, 1); if (inner) mix(k, HOT, 0.7); sx2 += kx; sy2 += ky; n++;
        [k - 1, k + 1].forEach(function (q) { if (q >= 0 && q < N && m[q] && !inC[q]) mix(q, [40, 16, 46], 0.9); });
      });
      if (n) glow(sx2 / n, sy2 / n, 5 * sc, VIR, 0.3);
    }
    function sprouts(n) {
      var j, k2, px, py, hgt, lean, R2, dx, dy, colTop;
      for (j = 0; j < n; j++) {
        px = Math.round(l + 3 + rng() * (bw - 6)); colTop = -1;
        for (py = 0; py < h; py++) if (on(px, py)) { colTop = py; break; }
        if (colTop < 0) continue;
        hgt = Math.round((3 + rng() * 4) * sc); lean = (rng() < 0.5 ? -1 : 1) * rng() * 0.4;
        for (k2 = 0; k2 < hgt; k2++) { put(px + lean * k2, colTop - k2, [90, 60, 100], 1); if (sc > 1.5) put(px + lean * k2 + 1, colTop - k2, [70, 46, 80], 1); }
        R2 = Math.max(1, Math.round(1.3 * sc)); var tx = Math.round(px + lean * hgt), ty = colTop - hgt;
        for (dy = -R2; dy <= R2; dy++) for (dx = -R2; dx <= R2; dx++) if (dx * dx + dy * dy <= R2 * R2 + 0.5) put(tx + dx, ty + dy, [207, 81, 230], 1);
        put(tx - (R2 >> 1), ty - (R2 >> 1), HOT);
      }
    }
    function melt() {
      var cp = new Uint8ClampedArray(d), cm = new Uint8Array(m), yy2, xx, s, sx3, k, k0, j;
      for (yy2 = top; yy2 <= bot; yy2++) {
        var t2 = (yy2 - top) / Math.max(1, bh); if (t2 < 0.35) continue;
        s = 1 + (t2 - 0.35) * 0.9;
        for (xx = 0; xx < w; xx++) {
          sx3 = Math.round(cx + (xx - cx) / s); k = yy2 * w + xx; k0 = yy2 * w + sx3;
          if (sx3 < 0 || sx3 >= w) { d[k * 4 + 3] = 0; m[k] = 0; continue; }
          for (j = 0; j < 4; j++) d[k * 4 + j] = cp[k0 * 4 + j]; m[k] = cm[k0];
        }
      }
      var pw = bw * 0.62, ph = 1.6 * sc;
      for (yy2 = Math.floor(bot - ph); yy2 <= Math.min(h - 1, bot + ph); yy2++) for (xx = 0; xx < w; xx++)
        if (Math.pow((xx - cx) / pw, 2) + Math.pow((yy2 - bot - 0.5) / ph, 2) <= 1) { k = at(xx, yy2); if (k >= 0 && !m[k]) { d[k * 4] = 79; d[k * 4 + 1] = 67; d[k * 4 + 2] = 86; d[k * 4 + 3] = 255; m[k] = 2; } if (k >= 0) mix(k, [110, 60, 120], 0.6); }
    }
    function outline() {
      var add = [], k;
      for (k = 0; k < N; k++) {
        if (m[k]) continue;
        y = (k / w) | 0; x = k - y * w;
        if ((x > 0 && m[k - 1] === 2) || (x < w - 1 && m[k + 1] === 2) || (k >= w && m[k - w] === 2) || (k + w < N && m[k + w] === 2)) add.push(k);
      }
      add.forEach(function (q) { d[q * 4] = 18; d[q * 4 + 1] = 8; d[q * 4 + 2] = 22; d[q * 4 + 3] = 255; });
    }

    if (style === "rotter") {
      sicken(0.75, [88, 74, 96]); patches(Math.round(4 * sc), 0.62, [52, 56, 44], 0.45); bites(4);
      if (eyes[0]) deadEye(eyes[0]); if (eyes[1]) glowEye(eyes[1], 1.6);
      drips(2, [120, 70, 130], 2, 4);
    } else if (style === "glowvein") {
      sicken(0.55, [70, 40, 90]); for (i = 0; i < N; i++) if (m[i]) { d[i * 4] *= 0.72; d[i * 4 + 1] *= 0.72; d[i * 4 + 2] *= 0.72; }
      veins(9); eyes.forEach(function (e) { glowEye(e, 2.4); });
    } else if (style === "pustule") {
      sicken(0.65, [80, 100, 70]); boils(7); eyes.forEach(deadEye); drips(3, VIR, 2, 6);
    } else if (style === "split") {
      sicken(0.7, [88, 74, 96]); crack(); if (eyes[0]) glowEye(eyes[0], 2.0); if (eyes[1]) deadEye(eyes[1]);
    } else if (style === "sprouted") {
      sicken(0.6, [90, 60, 110]); patches(Math.round(3 * sc), 0.7, [130, 70, 150], 0.5); sprouts(4); eyes.forEach(deadEye);
    } else {
      sicken(0.7, [88, 74, 96]); melt(); eyes.forEach(function (e) { glowEye(e, 1.8); }); drips(4, [150, 80, 170], 2, 5);
    }
    outline();
    g.putImageData(img, 0, 0);
    return c;
  }

  var cache = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  /* the infected version of one frame image, for one variant (made the first time, then kept) */
  function frame(src, v) {
    if (!src || !src.width || !cache || typeof document === "undefined") return src;
    var per = cache.get(src), key = v.style + ":" + v.seed;
    if (!per) { per = {}; cache.set(src, per); }
    if (!per[key]) per[key] = processFrame(src, v.style, v.seed);
    return per[key];
  }

  var API = { STYLES: STYLES, variant: variant, frame: frame, _process: processFrame };
  global.DBH = global.DBH || {};
  global.DBH.infectedLook = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
