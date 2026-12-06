/* Slime Time: the ground reacts (Dec 4, Isaac: "make the environment more reactive and more dynamic with the angle
 * of the slime world... all those, go ahead and start").
 *
 *  - goo trails: every slime that's someone's partner leaves a short-lived smear of its own element behind it:
 *    a fire slime scorches the grass, an ice slime frosts it, a poison slime leaves green ooze, a gold slime glitter...
 *  - squishy ground: grass, tufts and flowers flatten under anything that walks over them and spring back up with a
 *    wobble once it has gone (game.js asks squash() for each grass prop it draws)
 *  - puddles: a slime moving through a puddle or the shallows throws ripples and droplets
 *
 * Drawing only, nothing here changes the game, and it is light: trails are capped, the flattening is one small
 * map of cells, and reduced-motion players get the trails without the sparkle. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};

  /* each element's goo: the smear, the longer mark it leaves (scorch, frost...), and its sparkle */
  var GOO = {
    fire:      { c: ["#ff7a2a", "#ffb040"], mark: "#2a140c", markA: 0.42, spark: ["#ffd060", "#ff6a10"], life: 2.4, markLife: 6 },
    magma:     { c: ["#ff5a10", "#ffa020"], mark: "#1a0a06", markA: 0.5, spark: ["#ffe080", "#ff4a10"], life: 2.8, markLife: 7 },
    water:     { c: ["#5ab8ff", "#a8e0ff"], mark: "#2a5a9a", markA: 0.28, spark: ["#e8f8ff"], life: 2.6, markLife: 4 },
    ice:       { c: ["#e0f6ff", "#ffffff"], mark: "#c8ecff", markA: 0.5, spark: ["#ffffff", "#bfe8ff"], life: 3, markLife: 7 },
    earth:     { c: ["#8a6a3a", "#a8844a"], mark: "#4a3a20", markA: 0.4, spark: ["#c8a060"], life: 2.4, markLife: 5 },
    poison:    { c: ["#7ad020", "#b0ff40"], mark: "#2a4a10", markA: 0.4, spark: ["#efffc0", "#b0ff40"], life: 3, markLife: 6 },
    wind:      { c: ["#c8fff0", "#ffffff"], mark: null, spark: ["#9af0d8", "#ffffff"], life: 1.4, markLife: 0 },
    lightning: { c: ["#fff060", "#ffffff"], mark: "#20202c", markA: 0.35, spark: ["#ffffff", "#a0c8ff", "#fff060"], life: 1.6, markLife: 4 },
    light:     { c: ["#fff4c0", "#ffffff"], mark: "#fff0a0", markA: 0.25, spark: ["#ffffff", "#ffe890"], life: 2.2, markLife: 4 },
    dark:      { c: ["#4a1a78", "#7a3ab0"], mark: "#12061e", markA: 0.45, spark: ["#c070ff"], life: 2.8, markLife: 6 },
    gummy:     { c: ["#ff5ab8", "#7ae0a0", "#ffe060", "#8ad0ff"], mark: "#ff9ad8", markA: 0.25, spark: ["#ffffff"], life: 3, markLife: 5 },
    gold:      { c: ["#ffc020", "#fff080"], mark: "#c89a20", markA: 0.3, spark: ["#ffffff", "#fff080"], life: 2.6, markLife: 5 },
    metal:     { c: ["#5a6470", "#8a98a8"], mark: "#1a1c22", markA: 0.42, spark: ["#ff9a40", "#d0d8e0"], life: 2.6, markLife: 6 },
    clear:     { c: ["#b8f0ff", "#e8fbff"], mark: null, spark: ["#ffffff"], life: 2, markLife: 0 }
  };
  var MAX_DOTS = 520, dots = [], sparks = [], ripples = [], last = {};
  var flat = new Map(), CELL = 18, now = 0;

  function elementOf(form) {
    if (!form) return "clear";
    var e = (D.ultElementOf && D.ultElementOf(form)) || (D.ELEMENTS && D.ELEMENTS.elementOf && D.ELEMENTS.elementOf(form)) || null;
    if (form === "clear" || /^eggform_/.test(form)) return "clear";
    return GOO[e] ? e : "clear";
  }
  /* Dec 5 (Isaac: "I want the trail to get progressively bigger as your slime morphs... now that I'm a big slime, my trail
   * looks tiny"): the trail's width by stage, growing with the body (sprites.js STAGE_H runs 20 to 104) */
  var TRAIL_R = [9, 13, 19, 27, 36, 46];
  function sizeOf(form) { var s = D.moveStageIdx ? D.moveStageIdx(form) : 2; return TRAIL_R[Math.min(5, Math.max(0, s))]; }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function cellKey(x, y) { return (Math.floor(x / CELL) + 50000) * 100000 + (Math.floor(y / CELL) + 50000); }

  /* a slime goes by: id (to know how far it moved), where its feet are, what it is, whether it is moving */
  function slime(id, x, y, form, moving, inWater) {
    var L = last[id], dx, dy, d, el, g, r;
    cur[id] = { x: x, y: y, t: now, r: sizeOf(form) * 1.3, el: elementOf(form), form: form, cap: stageCap(form) || (cur[id] && cur[id].cap) || 1, a: cur[id] && cur[id].a };   /* (Dec 5: kept from frame to frame, so the pick-up check sees it) */
    if (!L) { last[id] = { x: x, y: y, sp: 0 }; return; }
    dx = x - L.x; dy = y - L.y; d = dx * dx + dy * dy;
    r = sizeOf(form);
    press(x, y); if (r > 20) { press(x - r * 0.5, y); press(x + r * 0.5, y); }     /* a big one flattens a wider path */
    if (!moving || d < Math.max(160, r * r * 0.8)) return;         /* a splat every 13 px or so (further apart for a big one) */
    L.x = x; L.y = y;
    el = elementOf(form); g = GOO[el]; r = sizeOf(form);
    if (inWater) {                                                 /* in a puddle: ripples and drops, no smear */
      ripples.push({ x: x, y: y + 2, t: now, r: r });
      for (var i = 0; i < 2; i++) sparks.push({ x: x + (Math.random() - 0.5) * r, y: y, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, t: now, life: 0.5, c: "#d8f2ff", g: 160 });
      return;
    }
    /* a splat: a small wet core and a scatter of droplets round it, each its own (seeded, so it holds still) */
    var sp = [], n = 4 + ((Math.random() * 4) | 0), j, aa, rr;
    var big = Math.max(1, r / 14);
    n += Math.round((big - 1) * 3);                                 /* more droplets round a big one, and bigger */
    for (j = 0; j < n; j++) { aa = Math.random() * Math.PI * 2; rr = r * (0.35 + Math.random() * 0.85); sp.push(Math.cos(aa) * rr, Math.sin(aa) * rr * 0.6, 1 + Math.random() * 1.8 * big, (Math.random() * g.c.length) | 0); }
    var dot = { x: x + (Math.random() - 0.5) * r * 0.3, y: y + 1 + (Math.random() - 0.5) * 2, t: now, r: r * (0.6 + Math.random() * 0.3), c: g.c[0], el: el, sp: sp, prev: null };
    /* joined to the splat before it, so the goo reads as one wet ribbon (a snail's trail), not a row of dots */
    if (L.dot && now - L.dot.t < 0.6 && Math.abs(L.dot.x - dot.x) < Math.max(40, r * 2.2) && Math.abs(L.dot.y - dot.y) < Math.max(40, r * 2.2)) dot.prev = L.dot;
    L.dot = dot;
    dots.push(dot);
    if (dots.length > MAX_DOTS) dots.splice(0, dots.length - MAX_DOTS);
    if (!D.reducedFx && Math.random() < 0.45) {
      sparks.push({ x: x + (Math.random() - 0.5) * r * 1.6, y: y - Math.random() * 3, vx: (Math.random() - 0.5) * 18, vy: -10 - Math.random() * 26, t: now, life: 0.45 + Math.random() * 0.4, c: pick(g.spark), g: el === "fire" || el === "magma" || el === "light" ? -10 : 40 });
    }
  }
  /* something stands on this spot: the grass under it goes flat */
  function press(x, y) { flat.set(cellKey(x, y), now); flat.set(cellKey(x, y + 8), now); }
  /* how squashed a bit of grass at (x, y) is right now: 1 standing, ~0.4 trodden flat, springing back with a wobble */
  function squash(x, y) {
    var t0 = flat.get(cellKey(x, y)), s;
    if (t0 == null) return 1;
    s = now - t0;
    if (s > 2.2) { flat.delete(cellKey(x, y)); return 1; }
    if (s < 0.15) return 0.42;
    s -= 0.15;
    return 1 - 0.58 * Math.exp(-s * 2.6) * Math.cos(s * 8.5);
  }

  function update(dt, t) {
    now = t;
    var i, k = 0, s;
    for (i = 0; i < sparks.length; i++) { s = sparks[i]; if (now - s.t < s.life) { s.vy += (s.g || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt; sparks[k++] = s; } }
    sparks.length = k;
    if (sparks.length > 300) sparks.splice(0, sparks.length - 300);
    k = 0; for (i = 0; i < ripples.length; i++) if (now - ripples[i].t < 0.9) ripples[k++] = ripples[i];
    ripples.length = k;
    k = 0; for (i = 0; i < dots.length; i++) { s = dots[i]; var g = GOO[s.el]; if (now - s.t < Math.max(g.life, g.markLife)) dots[k++] = s; }
    dots.length = k;
    if (flat.size > 6000) flat.clear();
  }

  /* a blob of whole pixels (stays crisp like the rest of the world) */
  function blob(ctx, x, y, rx, ry, col, a) {
    if (a <= 0.01 || rx < 0.6) return;
    ctx.globalAlpha = a; ctx.fillStyle = col;
    var yy, w, Rx = Math.max(1, Math.round(rx)), Ry = Math.max(1, Math.round(ry));
    for (yy = -Ry; yy <= Ry; yy++) {
      w = Math.round(Rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / (Ry * Ry + 0.01))));
      if (w > 0) ctx.fillRect(Math.round(x) - w, Math.round(y) + yy, w * 2, 1);
    }
  }
  function specks(ctx, s, col, a, k, cols) {
    if (a <= 0.01) return;
    ctx.globalAlpha = Math.min(1, a);
    for (var j = 0; j < s.sp.length; j += 4) {
      var w = Math.max(1, Math.round(s.sp[j + 2] * k));
      ctx.fillStyle = col || cols[s.sp[j + 3] % cols.length];
      ctx.fillRect(Math.round(s.x + s.sp[j]), Math.round(s.y + s.sp[j + 1]), w, Math.max(1, w - 1));
    }
  }
  /* on the ground, under everything that stands on it */
  function drawUnder(ctx, camX, camY, vw, vh) {
    var i, s, g, age, f, x0 = camX - vw / 2 - 30, x1 = camX + vw / 2 + 30, y0 = camY - vh / 2 - 30, y1 = camY + vh / 2 + 30;
    ctx.save();
    /* the longer marks first (scorch, frost, mud, oil...), then the fresh goo over them */
    for (i = 0; i < dots.length; i++) {
      s = dots[i]; if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
      g = GOO[s.el]; age = now - s.t;
      /* the mark it leaves a while longer: its droplets, in the mark's colour (scorch, frost, mud, oil...) */
      if (g.mark && age < g.markLife) { f = 1 - age / g.markLife; specks(ctx, s, g.mark, g.markA * f * 1.4, 1, null); }
    }
    /* the ribbon: each splat joined to the one before by a band of goo that thins as it dries */
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (i = 0; i < dots.length; i++) {
      s = dots[i]; if (!s.prev || s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
      g = GOO[s.el]; age = now - s.t;
      if (g.mark && age < g.markLife) {
        f = 1 - age / g.markLife;
        ctx.globalAlpha = g.markA * f; ctx.strokeStyle = g.mark; ctx.lineWidth = Math.max(1, s.r * 0.9);
        ctx.beginPath(); ctx.moveTo(Math.round(s.prev.x), Math.round(s.prev.y + 1)); ctx.lineTo(Math.round(s.x), Math.round(s.y + 1)); ctx.stroke();
      }
      if (age < g.life) {
        f = 1 - age / g.life;
        ctx.globalAlpha = 0.4 * f; ctx.strokeStyle = s.c; ctx.lineWidth = Math.max(1, s.r * (0.3 + 0.55 * f));
        ctx.beginPath(); ctx.moveTo(Math.round(s.prev.x), Math.round(s.prev.y)); ctx.lineTo(Math.round(s.x), Math.round(s.y)); ctx.stroke();
        if (f > 0.4) {                                                   /* a glossy streak along the wet goo */
          ctx.globalAlpha = 0.35 * (f - 0.4) / 0.6; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(Math.round(s.prev.x), Math.round(s.prev.y - s.r * 0.2)); ctx.lineTo(Math.round(s.x), Math.round(s.y - s.r * 0.2)); ctx.stroke();
        }
      }
    }
    for (i = 0; i < dots.length; i++) {
      s = dots[i]; if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
      g = GOO[s.el]; age = now - s.t;
      if (age < g.life) {
        f = 1 - age / g.life;
        if (!s.prev) blob(ctx, s.x, s.y, s.r * (0.45 + 0.4 * f), s.r * 0.5 * (0.45 + 0.4 * f), s.c, 0.5 * f);   /* a lone splat's wet core */
        specks(ctx, s, null, 0.75 * f, 0.5 + 0.5 * f, g.c);                                            /* its droplets */
        if (f > 0.55) { ctx.globalAlpha = (f - 0.55) * 1.6; ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(s.x - s.r * 0.3), Math.round(s.y - s.r * 0.15), 1, 1); }  /* its shine */
      }
    }
    /* ripples in the water */
    ctx.globalAlpha = 1; ctx.lineWidth = 1;
    for (i = 0; i < ripples.length; i++) {
      s = ripples[i]; age = (now - s.t) / 0.9;
      ctx.globalAlpha = 0.75 * (1 - age); ctx.strokeStyle = "#e0f4ff";
      ctx.beginPath(); ctx.ellipse(Math.round(s.x), Math.round(s.y), 2 + s.r * 1.6 * age + 2, (2 + s.r * 1.6 * age) * 0.45 + 1, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  /* sparkles float over the ground, so they are drawn after the actors */
  function drawOver(ctx) {
    if (!sparks.length) return;
    ctx.save();
    for (var i = 0; i < sparks.length; i++) {
      var s = sparks[i], f = 1 - (now - s.t) / s.life;
      ctx.globalAlpha = Math.max(0, f); ctx.fillStyle = s.c;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), f > 0.5 ? 2 : 1, f > 0.5 ? 2 : 1);
    }
    ctx.restore();
  }
  /* ------------------------------------------------------------------------------------------------------- */
  /* living land: round every home, the ground turns to its element, and spreads as the home grows            */
  /* ------------------------------------------------------------------------------------------------------- */
  var LAND = {
    fire:      { tint: "#5a2a14", a: 0.32, deco: "ember" },   magma: { tint: "#2a120a", a: 0.42, deco: "crust" },
    water:     { tint: "#2a6ab0", a: 0.22, deco: "puddle" },  ice:   { tint: "#d8f0ff", a: 0.42, deco: "frost" },
    earth:     { tint: "#5a4a24", a: 0.3, deco: "moss" },     poison: { tint: "#3a6a14", a: 0.34, deco: "ooze" },
    wind:      { tint: "#bfeedd", a: 0.2, deco: "swirl" },    lightning: { tint: "#3a3a4a", a: 0.25, deco: "shard" },
    light:     { tint: "#fff0b0", a: 0.24, deco: "bloom" },   dark:  { tint: "#1a0a2a", a: 0.38, deco: "shade" },
    gummy:     { tint: "#ff9ad8", a: 0.22, deco: "candy" },   gold:  { tint: "#c89a20", a: 0.26, deco: "coin" },
    metal:     { tint: "#2a2e38", a: 0.34, deco: "gear" }
  };
  var landCache = {};
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var q = Math.imul(seed ^ (seed >>> 15), 1 | seed); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function deco(g, kind, x, y, R) {
    var i, a;
    switch (kind) {
      case "ember":  px(g, x, y, 3, 1, "#2a120a"); px(g, x + 1, y, 1, 1, "#ff6a10"); if (R() < 0.4) px(g, x + 3, y - 1, 1, 1, "#ffb040"); break;
      case "crust":  px(g, x, y, 5, 3, "#1a0a06"); px(g, x + 1, y + 1, 3, 1, "#ff5a10"); px(g, x + 2, y + 1, 1, 1, "#ffd060"); break;
      case "puddle": px(g, x - 1, y, 6, 2, "#3a80d0"); px(g, x, y - 1, 4, 1, "#3a80d0"); px(g, x, y, 2, 1, "#c8ecff"); break;
      case "frost":  px(g, x, y, 1, 1, "#ffffff"); px(g, x - 1, y + 1, 3, 1, "#e8f8ff"); px(g, x, y + 2, 1, 1, "#ffffff"); if (R() < 0.3) { px(g, x + 3, y - 3, 1, 4, "#bfe8ff"); px(g, x + 3, y - 3, 1, 1, "#ffffff"); } break;
      case "moss":   px(g, x, y, 3, 2, "#4a7a2a"); px(g, x + 1, y - 1, 1, 1, "#7aaa4a"); if (R() < 0.35) { px(g, x + 4, y, 3, 2, "#8a8478"); px(g, x + 4, y, 2, 1, "#b8b0a0"); } break;
      case "ooze":   px(g, x - 1, y, 5, 2, "#4a9a14"); px(g, x, y - 1, 3, 1, "#6ad018"); if (R() < 0.5) { px(g, x + 1, y - 3, 1, 1, "#b0ff40"); } break;
      case "swirl":  for (i = 0; i < 5; i++) { a = i * 0.9; px(g, Math.round(x + Math.cos(a) * i), Math.round(y + Math.sin(a) * i * 0.6), 1, 1, i % 2 ? "#c8fff0" : "#8ad0b0"); } break;
      case "shard":  px(g, x, y - 4, 1, 5, "#fff060"); px(g, x + 1, y - 2, 1, 3, "#fff8a0"); px(g, x - 1, y - 1, 1, 2, "#c8b020"); px(g, x, y - 4, 1, 1, "#ffffff"); break;
      case "bloom":  px(g, x, y - 1, 1, 1, "#ffffff"); px(g, x - 1, y, 3, 1, "#fff4c0"); px(g, x, y + 1, 1, 1, "#ffffff"); px(g, x, y, 1, 1, "#ffd860"); px(g, x, y + 2, 1, 2, "#6a9a3a"); break;
      case "shade":  px(g, x - 1, y, 5, 2, "#12061e"); if (R() < 0.4) { px(g, x + 1, y - 3, 1, 3, "#a050e0"); px(g, x + 1, y - 3, 1, 1, "#e0b0ff"); } break;
      case "candy":  px(g, x, y, 3, 2, ["#ff5ab8", "#7ae0a0", "#ffe060", "#8ad0ff", "#c890ff"][(R() * 5) | 0]); px(g, x, y, 1, 1, "#ffffff"); break;
      case "coin":   px(g, x, y + 1, 3, 1, "#8a6a10"); px(g, x, y, 3, 1, "#ffc020"); px(g, x + 1, y, 1, 1, "#fff080"); break;
      case "gear":   for (i = 0; i < 6; i++) { a = i * 1.047; px(g, Math.round(x + Math.cos(a) * 2), Math.round(y + Math.sin(a) * 2), 1, 1, "#8a98a8"); } px(g, x - 1, y - 1, 2, 2, "#5a6470"); if (R() < 0.4) px(g, x + 4, y, 4, 2, "#12141a"); break;
    }
  }
  function landImage(el, R, seed) {
    var key = el + "|" + R + "|" + seed, c = landCache[key], g, L = LAND[el], r, x, y, d, n, S = 4, size = R * 2 + 16;
    if (c) return c;
    c = document.createElement("canvas"); c.width = c.height = size; g = c.getContext("2d");
    r = rng(seed);
    /* the tinted ground: whole 4-px cells, thick in the middle and breaking up into patches at the edge */
    for (y = 0; y < size; y += S) for (x = 0; x < size; x += S) {
      d = Math.hypot(x - size / 2, (y - size / 2) * 1.35) / R;
      n = Math.sin(x * 0.07 + seed) * 0.12 + Math.sin(y * 0.09 - seed * 0.7) * 0.12 + (r() - 0.5) * 0.3;
      if (d + n < 1) { g.globalAlpha = L.a * Math.min(1, (1 - (d + n)) * 3); g.fillStyle = L.tint; g.fillRect(x, y, S, S); }
    }
    /* its things, scattered thicker toward the middle */
    g.globalAlpha = 1;
    var count = Math.round(R * R / 260);
    for (var i = 0; i < count; i++) {
      var a = r() * Math.PI * 2, rr = Math.pow(r(), 0.7) * R * 0.95;
      deco(g, L.deco, Math.round(size / 2 + Math.cos(a) * rr), Math.round(size / 2 + Math.sin(a) * rr / 1.35), r);
    }
    if (Object.keys(landCache).length > 40) landCache = {};
    return (landCache[key] = c);
  }
  /* homes: [{ x, y, el, up, share }] and a strength function; the land reaches further with every upgrade */
  function drawLand(ctx, homes, camX, camY, vw, vh, strength) {
    if (!homes || !homes.length) return;
    for (var i = 0; i < homes.length; i++) {
      var h = homes[i], el = h.el && LAND[h.el] ? h.el : null, s, R, img, k;
      if (!el) continue;
      s = strength ? strength(h) : 0;
      R = Math.min(440, 120 + Math.round(s) * 16);
      R = Math.round(R / 8) * 8;                                     /* in steps, so it isn't redrawn every frame */
      if (Math.abs(h.x - camX) > vw / 2 + R + 20 || Math.abs(h.y - camY) > vh / 2 + R + 20) continue;
      img = landImage(el, R, (Math.round(h.x) * 31 + Math.round(h.y) * 17) | 0);
      ctx.drawImage(img, Math.round(h.x - img.width / 2), Math.round(h.y + 10 - img.height / 2));
      /* a few live twinkles over it */
      if (!D.reducedFx) for (k = 0; k < 3; k++) {
        var tt = now * 0.7 + k * 1.3 + i, ph = tt - Math.floor(tt), sx = h.x + Math.sin(Math.floor(tt) * 12.9898 + k) * R * 0.7, sy = h.y + 10 + Math.cos(Math.floor(tt) * 78.233 + k) * R * 0.5;
        ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9; ctx.fillStyle = (GOO[el] || GOO.clear).spark[0];
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2); ctx.globalAlpha = 1;
      }
    }
  }
  /* ------------------------------------------------------------------------------------------------------- */
  /* debris: bits lying about get slurped up by a slime that rolls over them, and float inside it             */
  /* (Dec 4, Isaac: "random debris from things get sucked up by a slime if they run over it. So the see       */
  /* through ones, you could see it kind of like floating around in them")                                     */
  /* ------------------------------------------------------------------------------------------------------- */
  var DEB_CELL = 56, DEB_BACK = 180, BELLY_MAX = 5, BELLY_LIFE = 60;
  var picked = new Map(), cur = {}, belly = {}, flying = [];
  var DEB_BY_BIOME = {
    plains: ["pebble", "petal", "twig", "petal"], forest: ["leaf", "acorn", "twig", "leaf"], desert: ["shell", "bone", "pebble"],
    snow: ["pinecone", "icechip", "twig"], volcano: ["ember", "pebble"], swamp: ["reed", "leaf", "pebble"],
    circuit: ["chip", "bolt", "pebble"], glitch: ["chip", "crystal"]
  };
  function h01(a, b, s) { var n = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); }
  /* Dec 4 (Isaac: "extra pixels, so they aren't too blocky... look like leaves, sticks, bones"): each kind is a
   * 16 x 16 shaded sprite (scripts/art/debris/make_debris.py writes assets/sprites/debris.png in this order) */
  var DEB_KINDS = ["leaf", "leaf_fall", "twig", "pebble", "petal", "acorn", "shell", "bone", "pinecone", "icechip", "ember", "reed", "chip", "bolt", "crystal"];
  var debImg = null, debOk = false;
  if (typeof Image !== "undefined") { debImg = new Image(); debImg.onload = function () { debOk = true; }; debImg.src = "assets/sprites/debris.png"; }
  /* a bit of debris at (x, y), k screen-world pixels a sprite pixel, turned by ang */
  function debrisSprite(ctx, kind, x, y, k, ang) {
    if (kind === "leaf" && D.world && D.world.season === "fall") kind = "leaf_fall";
    var i = DEB_KINDS.indexOf(kind), s = 16 * k;
    if (i < 0) i = 3;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (ang) ctx.rotate(ang);
    ctx.imageSmoothingEnabled = k < 0.95;            /* shrunk: keep the detail; full size or bigger: crisp pixels */
    ctx.drawImage(debImg, i * 16, 0, 16, 16, -s / 2, -s / 2, s, s);
    ctx.restore();
    return true;
  }
  /* Dec 4 (Isaac: "they slowly disintegrate inside the slime, as if it's eating them... eventually they break apart"):
   * each sprite's pixels, and an order they wear away in (random, but the outline goes last so its shape holds) */
  var debPx = null;
  function pixelsOf(i) {
    if (!debOk) return null;
    if (!debPx) {
      debPx = [];
      try {
        var c = document.createElement("canvas"); c.width = debImg.width; c.height = 16;
        var g = c.getContext("2d"); g.drawImage(debImg, 0, 0);
        var d = g.getImageData(0, 0, c.width, 16).data;
        for (var k = 0; k < DEB_KINDS.length; k++) {
          var list = [];
          for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
            var o = (y * c.width + k * 16 + x) * 4;
            if (d[o + 3] > 40) { var dark = d[o] + d[o + 1] + d[o + 2] < 140; list.push({ x: x, y: y, c: "rgb(" + d[o] + "," + d[o + 1] + "," + d[o + 2] + ")", ord: h01(x, y, k + 9) * 0.85 + (dark ? 0.15 : 0) }); }
          }
          debPx.push(list);
        }
      } catch (e) { debPx = null; return null; }
    }
    return debPx[i];
  }
  /* a bit being eaten: e is how far gone (0 whole .. 1 gone): its pixels wear away, the last ones pale and loose */
  function debrisEaten(ctx, kind, x, y, k, ang, e, tint) {
    if (kind === "leaf" && D.world && D.world.season === "fall") kind = "leaf_fall";
    var i = DEB_KINDS.indexOf(kind), P = pixelsOf(i < 0 ? 3 : i), j, q, a0 = ctx.globalAlpha;
    if (!P) return false;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (ang) ctx.rotate(ang);
    for (j = 0; j < P.length; j++) {
      q = P[j]; if (q.ord < e) continue;
      var edge = q.ord < e + 0.12;
      ctx.globalAlpha = a0 * (edge ? 0.45 : 1);
      ctx.fillStyle = edge && tint ? tint : q.c;
      /* the loosening pixels drift a little from their places */
      var dx = edge ? Math.sin(now * 3 + j) * 0.8 : 0, dy = edge ? -((now * 2 + j) % 2) * 0.6 : 0;
      ctx.fillRect((q.x - 8 + dx) * k, (q.y - 8 + dy) * k, Math.ceil(k), Math.ceil(k));
    }
    ctx.restore(); ctx.globalAlpha = a0;
    return true;
  }
  function debrisArt(ctx, kind, x, y, k, rot, ang) {
    if (debOk) return debrisSprite(ctx, kind, x, y, k / 1.6, ang != null ? ang : (rot ? 0.6 : -0.3));
    var P = function (dx, dy, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx * k), Math.round(y + dy * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); };
    var fall = D.world && D.world.season === "fall";
    switch (kind) {
      case "pebble":   P(-2, -1, 4, 2, "#8a8478"); P(-1, -2, 2, 1, "#b8b0a0"); P(-2, 0, 1, 1, "#5a564e"); break;
      case "petal":    P(-1, -1, 2, 2, "#ff9ad0"); P(0, -2, 1, 1, "#ffd0ea"); break;
      case "twig":     if (rot) { P(-3, 0, 6, 1, "#7a5230"); P(1, -1, 1, 1, "#7a5230"); } else { P(0, -3, 1, 6, "#7a5230"); P(1, -1, 1, 1, "#7a5230"); } break;
      case "leaf":     P(-2, -1, 3, 2, fall ? "#e08a2a" : "#5aa83a"); P(-1, -2, 2, 1, fall ? "#ffb04a" : "#8ad05a"); P(1, 0, 1, 1, "#6a4a2a"); break;
      case "acorn":    P(-1, -1, 2, 3, "#a8743a"); P(-1, -2, 2, 1, "#6a4a2a"); break;
      case "shell":    P(-2, -1, 4, 2, "#f0d8c0"); P(-1, -2, 2, 1, "#fff0e0"); P(-1, -1, 1, 1, "#d0a888"); break;
      case "bone":     P(-2, 0, 4, 1, "#f0ece0"); P(-3, -1, 1, 1, "#f0ece0"); P(2, -1, 1, 1, "#f0ece0"); P(-3, 1, 1, 1, "#f0ece0"); P(2, 1, 1, 1, "#f0ece0"); break;
      case "pinecone": P(-1, -2, 2, 4, "#7a5230"); P(-2, -1, 1, 2, "#5a3a20"); P(1, -1, 1, 2, "#5a3a20"); break;
      case "icechip":  P(-1, -2, 2, 3, "#bfe8ff"); P(-1, -2, 1, 1, "#ffffff"); break;
      case "ember":    P(-2, -1, 3, 2, "#2a1a14"); P(-1, -1, 1, 1, "#ff6a10"); break;
      case "reed":     P(0, -3, 1, 5, "#8aa040"); P(0, -3, 1, 1, "#6a4a2a"); break;
      case "chip":     P(-2, -1, 4, 3, "#2a6a3a"); P(-1, 0, 1, 1, "#ffd040"); P(1, 0, 1, 1, "#ffd040"); break;
      case "bolt":     P(-1, -2, 2, 1, "#a8b0b8"); P(0, -1, 1, 3, "#8a929a"); break;
      case "crystal":  P(0, -3, 1, 4, "#c070ff"); P(-1, -1, 1, 2, "#8a3ad0"); P(0, -3, 1, 1, "#ffffff"); break;
      default:         P(-1, -1, 2, 2, "#8a8478");
    }
  }
  function opaque(el) { return el === "metal" || el === "gold"; }
  /* Dec 4 (Isaac: "all the items uniformly sized, and a small slime can only fit one or two... the bigger the slime
   * the more it can fit"): every bit is the same size (16 px), and a slime holds as many as fit in its body, worked
   * out from how big its body was last drawn. Full, it rolls over the rest. */
  var BIT = 16;
  function capOf(a) { if (!a) return 1; var w = a.w * 0.72, h = (a.bh || a.w) * 0.5; return Math.max(1, Math.min(10, Math.floor((w / (BIT * 0.95)) * (h / (BIT * 0.95)) + 0.35))); }
  /* Dec 5 (Isaac: "the small one can only pick up one, and then the bigger it gets, the more pieces it can pick up. But
   * the first stage is the only one that can only pick up one"). Since sizes grow by stage (sprites.js STAGE_H), the
   * body-size rule left nearly every slime at one. Now each stage holds a set number; bits shrink a little to fit. */
  var STAGE_CAP = [1, 2, 3, 4, 5, 6];       /* Seedling, Squire, Knight, Baron, King, Emperor */
  function stageCap(form) {
    if (!form || !D.SPECIES || !D.SPECIES[form] || D.SPECIES[form].hatchTo || !D.moveStageIdx) return 0;
    var i = D.moveStageIdx(form);
    return STAGE_CAP[Math.max(0, Math.min(STAGE_CAP.length - 1, i))];
  }
  /* Dec 5 (Isaac, a Toxic Zimi Seedling swallowed a stick that stuck out of it: "the size limit"): how big each kind is.
   * 0 small, a Seedling can take it; 1 medium, a Squire and up; 2 large (sticks, bones, reeds), a Knight and up.
   * Anything bigger than a slime can hold, it just rolls over. */
  var DEB_SIZE = { pebble: 0, petal: 0, acorn: 0, ember: 0, icechip: 0, chip: 0, bolt: 0, leaf: 1, leaf_fall: 1, shell: 1, pinecone: 1, crystal: 1, twig: 2, bone: 2, reed: 2 };
  function fits(s, kind) { return (DEB_SIZE[kind] || 0) <= ((s && s.cap) || 1) - 1; }
  function room(id) {
    var s = cur[id], n = (belly[id] || []).length, f = 0, i;
    for (i = 0; i < flying.length; i++) if (flying[i].id === id) f++;
    return n + f < (s && s.cap ? s.cap : 1);
  }
  /* where each bit sits in a body that holds cap of them: rows across the belly, bobbing a little round its place */
  function slotOf(i, cap, cx, cy, w, h) {
    var cols = Math.max(1, Math.round(Math.sqrt(cap * (w / Math.max(1, h))))), rows = Math.ceil(cap / cols), c = i % cols, r = Math.floor(i / cols);
    return { x: cx + ((c + 0.5) / cols - 0.5) * w, y: cy + ((r + 0.5) / rows - 0.5) * h };
  }
  /* draw the bits lying in view, and slurp up any a slime is rolling over */
  function drawDebris(ctx, camX, camY, vw, vh) {
    var W = D.world; if (!W || !W.biomeAt) return;
    var cx0 = Math.floor((camX - vw / 2) / DEB_CELL), cx1 = Math.floor((camX + vw / 2) / DEB_CELL), cy0 = Math.floor((camY - vh / 2) / DEB_CELL), cy1 = Math.floor((camY + vh / 2) / DEB_CELL);
    var cx, cy, x, y, key, b, list, kind, id, s, dx, dy, r, ids = Object.keys(cur), pt;
    ctx.save(); ctx.globalAlpha = 1;
    for (cy = cy0; cy <= cy1; cy++) for (cx = cx0; cx <= cx1; cx++) {
      if (h01(cx, cy, 1) > 0.42) continue;                                   /* about two cells in five have something */
      x = (cx + 0.15 + h01(cx, cy, 2) * 0.7) * DEB_CELL; y = (cy + 0.15 + h01(cx, cy, 3) * 0.7) * DEB_CELL;
      key = cx * 100003 + cy;
      pt = picked.get(key); if (pt != null && now - pt < DEB_BACK) continue;
      if (W.openWaterAt && W.openWaterAt(x, y)) continue;
      if (W.isRaised && W.isRaised(x, y, 4)) continue;
      b = W.biomeAt(x, y); list = DEB_BY_BIOME[(b && b.id) || "plains"] || DEB_BY_BIOME.plains;
      kind = list[(h01(cx, cy, 4) * list.length) | 0];
      /* anyone rolling over it? */
      for (var i = 0; i < ids.length; i++) {
        id = ids[i]; s = cur[id]; if (!s || now - s.t > 0.3) continue;
        /* Dec 5 (Isaac: "I have to sit in exactly the right spot and wait a second... If I touch it, I want it to just get
         * sucked up"): touching is enough. Its reach is its body as drawn (or its size) plus the bit's own half-width,
         * and only while it has room (room(): what it holds and what is flying in, against its stage's number); a full slime
         * rolls over the rest until something inside has dissolved. */
        dx = s.x - x; dy = s.y - y; r = Math.max(s.r, s.a && s.a.w ? s.a.w * 0.5 : 0) + 10;
        if (dx * dx + dy * dy * 1.3 < r * r && fits(s, kind) && room(id)) {      /* Dec 5 (Isaac): full is full, no swapping out */
          picked.set(key, now);
          flying.push({ id: id, kind: kind, x0: x, y0: y, t: now, rot: h01(cx, cy, 5) < 0.5 });
          pt = 1; break;
        }
      }
      if (pt === 1) continue;
      debrisArt(ctx, kind, x, y, 1.6, h01(cx, cy, 5) < 0.5, (h01(cx, cy, 6) - 0.5) * 3);
    }
    ctx.restore();
    if (picked.size > 3000) picked.clear();
  }
  /* the slime's body as last drawn (sprites.js lastHatAnchor): where its bits float */
  function bellyAnchor(id, a) { if (cur[id] && a) { cur[id].a = { x: a.x, y: a.y, w: a.w, bh: a.bh || a.w }; } }
  function drawBelly(ctx, id, a) {
    var s = cur[id], B = belly[id], i, f, q, k, cx, cy, rx, ry, life, el;
    if (!s || !a) return;
    el = s.el;
    cx = a.x; cy = a.y + (a.bh || a.w) * 0.7; rx = a.w * 0.3; ry = (a.bh || a.w) * 0.2;
    s.fit = capOf(a); s.cap = stageCap(s.form) || s.fit; s.a = { x: a.x, y: a.y, w: a.w, bh: a.bh || a.w };   /* (its drawn body: how far it reaches to pick bits up) */
    var shrink = s.cap > s.fit ? Math.max(0.5, Math.sqrt(s.fit / s.cap)) : 1;     /* more than its body fits at full size: smaller bits */
    /* bits on their way in: a quick arc into the slime */
    for (i = flying.length - 1; i >= 0; i--) {
      f = flying[i]; if (f.id !== id) continue;
      q = (now - f.t) / 0.32;
      if (q >= 1) {
        flying.splice(i, 1);
        B = belly[id] = belly[id] || [];
        B.push({ kind: f.kind, t: now, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 0.6, rot: f.rot });
        for (k = 0; k < B.length - s.cap; k++) B[k].t = Math.min(B[k].t, now - BELLY_LIFE + 0.8);     /* full (or a new, smaller form)? the oldest dissolve to make room */
        sparks.push({ x: cx, y: cy - ry, vx: 0, vy: -20, t: now, life: 0.4, c: "#ffffff", g: 0 });     /* blup */
        continue;
      }
      var fx = f.x0 + (cx - f.x0) * q, fy = f.y0 + (cy - f.y0) * q - Math.sin(q * Math.PI) * 14;
      ctx.save(); debrisArt(ctx, f.kind, fx, fy, 1.6 * (1 - q * 0.35), f.rot, q * 6); ctx.restore();   /* tumbling in */
    }
    B = belly[id]; if (!B || !B.length) return;
    k = 0; for (i = 0; i < B.length; i++) if (now - B[i].t < BELLY_LIFE) B[k++] = B[i];
    B.length = k;
    if (opaque(el)) return;                                                  /* solid slimes: swallowed, out of sight */
    ctx.save();
    for (i = 0; i < B.length; i++) {
      q = B[i]; life = now - q.t;
      var fade = Math.min(1, (BELLY_LIFE - life) / 1.5), grow = Math.min(1, life * 3);
      var sl = slotOf(i, Math.max(s.cap, B.length), cx, cy, a.w * 0.72, (a.bh || a.w) * 0.4);
      var bx = sl.x + Math.sin(now * q.sp + q.ph) * 2.5, by = sl.y + Math.cos(now * q.sp * 0.8 + q.ph * 1.7) * 2;
      ctx.globalAlpha = 0.85 * fade;
      var ang = Math.sin(now * 0.5 * q.sp + q.ph) * 1.2 + q.ph;
      /* eaten: whole for the first stretch, then it wears away pixel by pixel to nothing, shedding crumbs */
      var eat = Math.max(0, Math.min(1, (life - BELLY_LIFE * 0.3) / (BELLY_LIFE * 0.68)));
      if (!(eat > 0 && debrisEaten(ctx, q.kind, bx, by, BIT / 16 * Math.max(0.3, grow) * shrink, ang, eat, (GOO[el] || GOO.clear).c[0])))
        debrisArt(ctx, q.kind, bx, by, Math.max(0.3, grow * fade) * 1.6 * (BIT / 16) * shrink, q.rot, ang);   /* one size for all, drifting and slowly turning */
      if (eat > 0 && eat < 1 && Math.random() < 0.05 + eat * 0.08) {
        var Pc = pixelsOf(Math.max(0, DEB_KINDS.indexOf(q.kind))), cr = Pc && Pc[(Math.random() * Pc.length) | 0];
        sparks.push({ x: bx + (Math.random() - 0.5) * 8, y: by + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 6, vy: -6 - Math.random() * 8, t: now, life: 0.9, c: cr ? cr.c : "#ffffff", g: -4 });
      }
    }
    ctx.restore();
  }
  function reset() { dots.length = 0; sparks.length = 0; ripples.length = 0; last = {}; flat.clear(); picked.clear(); cur = {}; belly = {}; flying.length = 0; }

  D.groundFx = { _age: function (id, ages) { (belly[id] || []).forEach(function (q, i) { q.t = now - (ages[i] || 0); }); }, _capMe: function () { return cur.me && cur.me.cap || 1; }, capOf: capOf, stageCap: stageCap, fits: fits, DEB_SIZE: DEB_SIZE, STAGE_CAP: STAGE_CAP, stuff: function (id, kinds) { belly[id] = kinds.map(function (k, i) { return { kind: k, t: now - i * 0.5, ph: i * 1.3, sp: 0.7 + i * 0.1, rot: i % 2 === 0 }; }); }, _dbg: function () { return { picked: picked.size, flying: flying.length, cur: JSON.stringify(cur).slice(0, 200) }; }, bellyOf: function (id) { return (belly[id] || []).map(function (q) { return q.kind; }); }, drawDebris: drawDebris, drawBelly: drawBelly, debrisArt: debrisArt, drawLand: drawLand, slime: slime, press: press, squash: squash, update: update, drawUnder: drawUnder, drawOver: drawOver, reset: reset, elementOf: elementOf, GOO: GOO };
  if (typeof module !== "undefined" && module.exports) module.exports = D.groundFx;
})(typeof window !== "undefined" ? window : globalThis);
