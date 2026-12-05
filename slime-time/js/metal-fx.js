/* Slime Time — how Metal's moves look (Dec 3, Isaac: "with exhaust make sure it shoots like smoke... the rust, make it
 * look as good, if not better, than the other ones... it feels fun using moves and how they interact").
 *
 * Metal's moves (metal-moves.js) are drawn here, not by the generic drawers: each has its own pixel sprite or effect.
 *   Exhaust  smoke that billows, rolls and hangs: hot orange at its heart for a moment, then grey, then gone.
 *            Backfire, Nitro Blast, Turbo Ram, Soot Spray, Smoke Bomb, Muffler Mortar, Afterburner, Spark Plugs,
 *            Piston Punch.
 *   Rust     iron and rust: flakes that tumble and bounce, shards, orange stains left on the ground, cracks.
 *            Rust Slam, Anvil Drop, Iron Quake, Scrap Shrapnel, Corrode Ray, Rust Chain, Scrap Storm, Bear Trap,
 *            Wrecking Ball.
 *   Bolt Spit, the starter: a spinning nut that rings off what it hits.
 * It hooks in front of sig-fx (event / drawShot / update / draw) and the aura, orbit and swing drawers, so every
 * other move is drawn exactly as before. Cosmetic only: each screen draws it from the sim's fx events.
 */
(function (global) {
  "use strict";
  var D = global.DBH; if (!D) return;
  var TAU = Math.PI * 2, parts = [], anims = [], ground = [], groundDrawnAt = -1, clock = 0, CAP = 900;
  function side(id) { return id && D.METAL_MOVES && D.METAL_MOVES.side[id]; }
  function K() { return D.attackFx && D.attackFx._k; }
  function low() { return !!D.reducedFx; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function ease(u) { return u * u * (3 - 2 * u); }

  /* ---------- colours ---------- */
  var PAL = {
    smoke: ["#26262c", "#4a4a52", "#72727a", "#a2a2aa"],
    soot:  ["#0e0e10", "#1e1e22", "#323238", "#4c4c54"],
    light: ["#4a4a52", "#7a7a82", "#a4a4ac", "#d2d2d8"],
    hot:   ["#6a2006", "#d8500e", "#ff9a2a", "#fff0a0"],
    nitro: ["#10307a", "#2a6ae8", "#8ac4ff", "#ffffff"],
    rust:  ["#3a1608", "#6e2e10", "#a4521e", "#d08a46"],
    dust:  ["#4e463c", "#7a7062", "#a2987e", "#cac0a6"]
  };
  var SPARK = ["#ffffff", "#fff2a0", "#ffc83a", "#ff8a1a"], FLAKE = ["#5a240c", "#8a3a14", "#b4581e", "#d8803a", "#e8a058"];
  var SPR_COL = { k: "#14161c", d: "#3a4150", m: "#68728a", l: "#a6b0c2", w: "#eef2f8", o: "#3a1608", r: "#7e3412", R: "#b4581e", y: "#e0904a",
    c: "#e8e2d2", C: "#b0a894", Y: "#e8c020", B: "#2a2a2e", e: "#ff3a2a", E: "#ffb0a0", g: "#4a4e44", G: "#6a7060" };

  /* ---------- baked pixel art (1 art pixel = 2 world pixels, like the rest of the effects) ---------- */
  var cache = {};
  function bake(name, rows) {
    if (cache[name]) return cache[name];
    var h = rows.length, w = 0, c, g, x, y, ch;
    rows.forEach(function (r) { w = Math.max(w, r.length); });
    c = document.createElement("canvas"); c.width = w; c.height = h; g = c.getContext("2d");
    for (y = 0; y < h; y++) for (x = 0; x < rows[y].length; x++) { ch = rows[y][x]; if (ch !== "." && SPR_COL[ch]) { g.fillStyle = SPR_COL[ch]; g.fillRect(x, y, 1, 1); } }
    return (cache[name] = c);
  }
  var ART = {
    nut: ["...kkk...", ".kklllkk.", "kllllmmdk", "klmkkkmdk", "klmk.kmdk", "klmkkkmdk", "kmmmmmddk", ".kkdddkk.", "...kkk..."],
    shard1: ["k.......", "kyk.....", "kRRkk...", "krRRRkk.", ".krrrRRk", "..kkkkkk"],
    shard2: ["....kk..", "..kkyRk.", ".kRRRrk.", "krrrrk..", ".kkkk..."],
    shard3: [".kk...", "kyRk..", "kRrRk.", ".krrRk", "..kkk."],
    anvil: ["kkkkkkkkkkkkkkkkk..", "kwlllllllllllllllkk", ".kkllmmmmmmmmmmmmlk", "...kkmmmmmmmmmmmdk.", ".....kkdmmmmmmddk..", "......kdmmmmmmdk...",
            "......kdmmmmmmdk...", ".....kddmmmmmmddk..", "....kddddddddddddk.", "...kkkkkkkkkkkkkkk."],
    canister: ["..kkkk..", ".kmlwk..", "kkkkkkkk", "kgGGGGgk", "kgGlGGgk", "kYYkYYYk", "kkYYkYYk", "kgGGGGgk", "kgGlGGgk", "kgGGGGgk", ".kkkkkk."],
    muffler: ["...kkkkkkkkkk...", ".kkdmmlllllmmdk.", "kddmmllwwllmmdkk", "kddmmllllllmmdkd", "kddmmmmmmmmmmdkk", ".kkdddrrddddddk.", "...kkkkkkkkkkk.."],
    plug: [".kkk.", ".kck.", "kcwck", "kcwck", "kcCck", "kcCck", "kkkkk", "kmlmk", "kdmdk", "kkkkk", ".kmk.", ".kdk.", "..k.."],
    gear: ["....kkk....", "..k.kRk.k..", ".kRkkRkkRk.", "..kRRyRRk..", "kkkRk.kRkkk", "kRRk...kRRk", "kkkRk.kRkkk", "..kRRrRRk..", ".kRkkrkkRk.", "..k.krk.k..", "....kkk...."],
    scrap: ["kkkkk...", "kmlmRk..", "kmmRrRk.", ".kRrrmlk", "..kkmmmk", "....kkk."],
    trapOpen: ["l.l.l.l..l.l.l.l", "kRkRkRk..kRkRkRk", "kkkkkkkkkkkkkkkk", ".kddmmmllmmmddk.", "..kkkkkkkkkkkk.."],
    trapShut: ["..kkkkkk..", ".kRkRkRkk.", "kkRkRkRkRk", "kRkRkRkRkk", ".kkkkkkkk.", "..kdmmdk..", "..kkkkkk.."],
    slab: ["kkkkkkkkkkkkkkkkkkkkkk", "klllmmmmmRmmmmmmmlllmk", "klwmmmRRmmmmmmyRmmmwlk", "kmmmRRrmmmmmmmmRRmmmmk", "kmmmmmmmmmmrRmmmmmmmdk",
           "kdmmmmmmmmRRrmmmmmmddk", "klwmmmmmmmmmmmmmmmmwdk", "kddddddddddddddddddddk", "kkkkkkkkkkkkkkkkkkkkkk"],
    piston: ["kkkkkk", "kllmdk", "kwlmdk", "kllmdk", "klmmdk", "kllmdk", "kwlmdk", "kllmdk", "kkkkkk"]
  };
  function spr(n) { return bake(n, ART[n]); }
  /* a round iron ball, shaded */
  function ball(r) {
    var key = "ball" + r; if (cache[key]) return cache[key];
    var c = document.createElement("canvas"), g, x, y, d, l, n = r * 2 + 1; c.width = n; c.height = n; g = c.getContext("2d");
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      d = Math.sqrt((x - r) * (x - r) + (y - r) * (y - r)); if (d > r + 0.3) continue;
      l = ((r - x) + (r - y)) / (r * 2.2) + 0.15;
      g.fillStyle = d > r - 0.9 ? SPR_COL.k : l > 0.62 ? SPR_COL.l : l > 0.3 ? SPR_COL.m : l > 0.05 ? SPR_COL.d : "#262a34";
      if (d < 1.6 && x < r && y < r) g.fillStyle = SPR_COL.w;
      g.fillRect(x, y, 1, 1);
    }
    g.fillStyle = SPR_COL.w; g.fillRect(Math.round(r * 0.55), Math.round(r * 0.45), 2, 1); g.fillRect(Math.round(r * 0.45), Math.round(r * 0.6), 1, 1);
    g.fillStyle = SPR_COL.R; g.fillRect(Math.round(r * 1.3), Math.round(r * 1.4), 2, 1); g.fillRect(Math.round(r * 1.1), Math.round(r * 1.6), 1, 1);
    return (cache[key] = c);
  }
  /* a puff of smoke: a lumpy round blob, dark at its foot, lit at its crown; r in world pixels */
  function puffArt(pal, r) {
    r = Math.max(2, Math.round(r / 2)); var key = "p" + pal + r; if (cache[key]) return cache[key];
    var P = PAL[pal], n = r * 2 + 2, c = document.createElement("canvas"), g, x, y, d, l, bump;
    c.width = n; c.height = n; g = c.getContext("2d");
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      bump = 1 + 0.12 * Math.sin(Math.atan2(y - r, x - r) * 5 + r);
      d = Math.sqrt((x - r) * (x - r) + (y - r) * (y - r)) / (r * bump); if (d > 1) continue;
      l = ((r - x) * 0.6 + (r - y)) / r;
      g.fillStyle = d > 0.86 && l < 0.2 ? P[0] : l > 0.55 && d < 0.75 ? P[3] : l > 0.05 ? P[2] : P[1];
      g.fillRect(x, y, 1, 1);
    }
    return (cache[key] = c);
  }
  function blit(ctx, c, x, y, rot, sc, alpha, flip) {
    sc = (sc || 1) * 2;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1);
    ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, -c.width * sc / 2, -c.height * sc / 2, c.width * sc, c.height * sc);
    ctx.restore();
  }

  /* ---------- particles ---------- */
  function add(o) { if (parts.length >= (low() ? 160 : CAP)) parts.shift(); o.t = 0; parts.push(o); return o; }
  function puff(x, y, vx, vy, r0, r1, life, pal, o) {
    o = o || {}; return add({ k: "puff", x: x, y: y, vx: vx, vy: vy, r0: r0, r1: r1, max: life, pal: pal, hot: o.hot || 0, rise: o.rise == null ? 18 : o.rise, drag: o.drag == null ? 2.2 : o.drag, a: o.a == null ? 0.92 : o.a });
  }
  function sparks(n, x, y, ang, cone, s0, s1, life) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var a = ang + rnd(-cone, cone), s = rnd(s0, s1); add({ k: "spark", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: life || rnd(0.18, 0.4), grav: 420, len: rnd(4, 9) }); }
  }
  function flakes(n, x, y, ang, cone, s0, s1, floor) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var a = ang + rnd(-cone, cone), s = rnd(s0, s1); add({ k: "flake", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rnd(0.55, 1.1), grav: 640, col: pick(FLAKE), sz: pick([2, 2, 3, 4]), spin: rnd(-14, 14), rot: rnd(0, TAU), floor: floor == null ? y + rnd(6, 14) : floor }); }
  }
  function bits(img, n, x, y, ang, cone, s0, s1, sc) {
    if (low()) n = Math.ceil(n / 2);
    for (var i = 0; i < n; i++) { var a = ang + rnd(-cone, cone), s = rnd(s0, s1); add({ k: "bit", img: typeof img === "string" ? spr(img) : img, x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rnd(0.6, 1.0), grav: 700, rot: rnd(0, TAU), spin: rnd(-16, 16), sc: sc || 0.5, floor: y + rnd(6, 16) }); }
  }
  function ring(x, y, r0, r1, life, col, w, sq) { return add({ k: "ring", x: x, y: y, r0: r0, r1: r1, max: life, col: col, w: w || 4, sq: sq == null ? 0.55 : sq }); }
  function flash(x, y, r, col, life) { var k = K(); if (k) k.add("flash", x, y, 0, 0, life || 0.14, r, col, { add: true }); }
  function smokeCloud(x, y, R, n, pal, hot) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) {
      var a = rnd(0, TAU), d = rnd(0.1, 1) * R * 0.5, s = rnd(0.5, 1) * R * 1.3;
      puff(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, Math.cos(a) * s, Math.sin(a) * s * 0.6 - rnd(4, 20), rnd(4, 8), rnd(10, 18) * (R > 70 ? 1.25 : 1), rnd(0.8, 1.5), pal || "smoke", { hot: hot ? rnd(0.12, 0.3) : 0 });
    }
  }
  function scorch(x, y, r, life) { ground.push({ k: "scorch", x: x, y: y, r: r, t: 0, max: life || 2.4, seed: Math.random() * 99 }); if (ground.length > 60) ground.shift(); }
  function stain(x, y, r, life) { ground.push({ k: "stain", x: x, y: y, r: r, t: 0, max: life || 2.6, seed: Math.random() * 99 }); if (ground.length > 60) ground.shift(); }
  function cracks(x, y, r, n, life, rusty) {
    var lines = [], i, j, a, px, py, pts;
    for (i = 0; i < n; i++) {
      a = i / n * TAU + rnd(-0.3, 0.3); px = x; py = y; pts = [px, py];
      for (j = 0; j < 4; j++) { a += rnd(-0.6, 0.6); var s = r * rnd(0.18, 0.32); px += Math.cos(a) * s; py += Math.sin(a) * s * 0.55; pts.push(Math.round(px), Math.round(py)); }
      lines.push(pts);
    }
    ground.push({ k: "crack", x: x, y: y, r: r, t: 0, max: life || 1.8, lines: lines, rusty: rusty });
  }

  /* ---------- what each move does when the sim says it went off ---------- */
  function cast(e, sd) {
    var a = e.a || 0, x = e.x + Math.cos(a) * 8, y = e.y + Math.sin(a) * 8;
    if (sd === "exhaust") { puff(e.x - Math.cos(a) * 10, e.y - 6, -Math.cos(a) * 40, -20, 3, 9, 0.5, "smoke", { hot: 0.08 }); flash(x, y, 10, "#ff9a3a", 0.08); }
    else if (sd === "rust") flakes(3, x, y, a, 0.6, 40, 110);
    else sparks(2, x, y, a, 0.4, 60, 140);
  }
  function hit(e, sd) {
    var a = e.a || 0, x = e.x, y = e.y;
    if (e.w === "boltSpit") {
      sparks(7, x, y, a + Math.PI, 0.9, 90, 240); flash(x, y, 14, "#fff2c0", 0.08); ring(x, y, 2, 14, 0.18, "#e8eef6", 2, 1);
      bits("nut", 1, x, y, a + Math.PI + rnd(-0.6, 0.6), 0.2, 120, 200, 0.5);
    } else if (sd === "exhaust") {
      sparks(4, x, y, a + Math.PI, 1, 70, 180); puff(x, y - 4, rnd(-20, 20), -20, 4, 11, 0.6, "smoke", { hot: 0.1 });
    } else {
      flakes(8, x, y, a + Math.PI, 1.1, 60, 200); flash(x, y, 12, "#e8904a", 0.08);
      if (e.w === "scrapShrapnel") bits(pick(["shard2", "shard3"]), 2, x, y, -Math.PI / 2, 1.2, 80, 180, 0.5);
      if (Math.random() < 0.5) stain(x + rnd(-6, 6), y + 6, rnd(7, 11), 2);
    }
  }
  function burst(e, sd) {
    var x = e.x, y = e.y, R = e.r || 60, i;
    if (e.w === "backfire") {
      flash(x, y, R * 1.1, "#ff8a2a", 0.16); flash(x, y, R * 0.5, "#ffffff", 0.08);
      anims.push({ k: "tongues", x: x, y: y, r: R * 0.75, t: 0, max: 0.2, pal: "hot", n: 11, seed: Math.random() * 9 });
      ring(x, y + 4, R * 0.2, R * 1.1, 0.28, "#ffd8a0", 4);
      smokeCloud(x, y, R, 16, "smoke", true); sparks(12, x, y, 0, Math.PI, 120, 300); scorch(x, y + 6, R * 0.6);
    } else if (e.w === "nitroBlast") {
      flash(x, y, R * 1.3, "#5aa0ff", 0.2); flash(x, y, R * 0.6, "#ffffff", 0.12);
      anims.push({ k: "tongues", x: x, y: y, r: R * 0.9, t: 0, max: 0.26, pal: "nitro", n: 14, seed: Math.random() * 9 });
      ring(x, y + 4, R * 0.2, R * 1.3, 0.32, "#bfe0ff", 5); ring(x, y + 4, R * 0.1, R * 0.8, 0.22, "#ffffff", 3);
      smokeCloud(x, y, R * 1.2, 22, "smoke", true); sparks(16, x, y, 0, Math.PI, 160, 360); scorch(x, y + 6, R * 0.75);
    } else if (e.w === "ironQuake") {
      cracks(x, y + 6, R * 1.1, 7, 2.2, true);
      ring(x, y + 6, R * 0.2, R * 1.2, 0.36, "#cac0a6", 5);
      for (i = 0; i < (low() ? 3 : 7); i++) { var a = rnd(0, TAU), d = rnd(0.35, 0.95) * R; anims.push({ k: "geyser", x: x + Math.cos(a) * d, y: y + 6 + Math.sin(a) * d * 0.55, t: -i * 0.04, max: 0.5 }); }
      smokeCloud(x, y + 6, R, 10, "dust"); stain(x, y + 6, R * 0.5, 2.8);
    }
  }
  function drop(e) {
    var o = { k: "fall", w: e.w, x: e.x, y: e.y, r: e.r || 40, t: 0, max: e.t || 0.42 };
    o.img = e.w === "anvilDrop" ? spr("anvil") : e.w === "mufflerMortar" ? spr("muffler") : spr("slab");
    anims.push(o);
  }
  function landed(A) {
    var x = A.x, y = A.y, R = A.r;
    if (A.w === "anvilDrop") {
      anims.push({ k: "sit", img: A.img, x: x, y: y - 8, t: 0, max: 0.55, sink: 4 });
      flash(x, y, R * 1.2, "#fff2c0", 0.1); ring(x, y + 2, R * 0.3, R * 2.1, 0.4, "#cac0a6", 6); ring(x, y + 2, R * 0.2, R * 1.2, 0.3, "#ffffff", 3);
      cracks(x, y + 2, R * 1.4, 8, 2.4, false); sparks(14, x, y - 4, -Math.PI / 2, 1.5, 140, 320);
      smokeCloud(x, y + 4, R * 1.2, 12, "dust"); flakes(6, x, y, -Math.PI / 2, 1.2, 100, 220);
    } else if (A.w === "mufflerMortar") {
      flash(x, y, R * 1.6, "#ff8a2a", 0.18); flash(x, y, R * 0.7, "#ffffff", 0.08);
      anims.push({ k: "tongues", x: x, y: y, r: R * 0.9, t: 0, max: 0.2, pal: "hot", n: 10, seed: Math.random() * 9 });
      ring(x, y + 2, R * 0.3, R * 1.8, 0.32, "#ffd8a0", 5);
      smokeCloud(x, y, R * 1.4, 18, "soot", true); scorch(x, y + 4, R * 0.8);
      for (var i = 0; i < (low() ? 2 : 6); i++) puff(x + rnd(-8, 8), y - 6, rnd(-10, 10), -rnd(60, 110), 6, rnd(14, 22), rnd(1.2, 1.8), "smoke", { hot: 0.15, drag: 1.2 });
      bits("scrap", 3, x, y, -Math.PI / 2, 1.1, 140, 260, 0.6); sparks(10, x, y, -Math.PI / 2, 1.4, 140, 300);
    } else {
      anims.push({ k: "sit", img: A.img, x: x, y: y - 6, t: 0, max: 0.32, sink: 6 });
      flash(x, y, R * 1.1, "#ffb070", 0.1); ring(x, y + 2, R * 0.3, R * 1.7, 0.34, "#d8a070", 5);
      flakes(20, x, y - 4, -Math.PI / 2, 1.4, 120, 300); bits(pick(["shard1", "shard2"]), 3, x, y, -Math.PI / 2, 1.2, 120, 240, 0.6);
      stain(x, y + 4, R * 0.7, 3); stain(x + rnd(-R, R) * 0.6, y + 4 + rnd(-4, 4), R * 0.35, 2.6); cracks(x, y + 3, R * 0.9, 5, 1.8, true);
      smokeCloud(x, y + 2, R, 6, "rust");
    }
  }
  function beam(e) {
    var a = e.a || 0, len = e.len || 150, wd = e.wd || 18, cx = Math.cos(a), cy = Math.sin(a), i, s;
    if (e.w === "turboRam") {
      for (i = 0; i < (low() ? 4 : 12); i++) puff(e.x - cx * rnd(6, 20), e.y - cy * rnd(6, 20) - 4, -cx * rnd(90, 220) + rnd(-30, 30), -cy * rnd(90, 220) - rnd(10, 40), 4, rnd(10, 18), rnd(0.6, 1.1), "smoke", { hot: rnd(0.1, 0.25) });
      anims.push({ k: "ram", x: e.x, y: e.y, a: a, len: len, wd: Math.max(30, wd * 1.8), t: 0, max: 0.34 });
      for (i = 0; i < (low() ? 3 : 8); i++) { s = rnd(0.2, 1); puff(e.x + cx * len * s, e.y + cy * len * s + 8, -cy * rnd(-40, 40) + cx * 30, -rnd(10, 30), 3, rnd(8, 13), rnd(0.5, 0.8), "dust", { a: 0.8 }); }
      flash(e.x + cx * len, e.y + cy * len, 22, "#ffffff", 0.1);
    } else if (e.w === "sootSpray") {
      anims.push({ k: "soot", x: e.x, y: e.y, a: a, len: len, wd: Math.max(26, wd * 1.6), t: 0, max: 0.45 });
      for (i = 0; i < (low() ? 6 : 18); i++) { s = rnd(0.1, 1); puff(e.x + cx * len * s, e.y + cy * len * s, cx * rnd(60, 160) + rnd(-30, 30), cy * rnd(60, 160) + rnd(-30, 20) - 10, 4, rnd(9, 15) + s * 8, rnd(0.7, 1.3), pick(["soot", "smoke"]), { hot: Math.random() < 0.25 ? 0.1 : 0 }); }
      for (i = 0; i < (low() ? 3 : 10); i++) { s = rnd(0.1, 1); add({ k: "spark", x: e.x + cx * len * s, y: e.y + cy * len * s, vx: cx * rnd(80, 200), vy: cy * rnd(80, 200) - 30, max: rnd(0.3, 0.6), grav: 60, len: 3, ember: 1 }); }
    } else if (e.w === "corrodeRay") {
      anims.push({ k: "corrode", x: e.x, y: e.y, a: a, len: len, wd: Math.max(22, wd * 1.5), t: 0, max: 0.5, seed: Math.random() * 9 });
      for (i = 0; i < (low() ? 2 : 5); i++) { s = rnd(0.25, 1); stain(e.x + cx * len * s + rnd(-6, 6), e.y + cy * len * s + 8, rnd(6, 11), 2.6); }
    }
  }
  function chain(e) { if (e.pts && e.pts.length >= 4) anims.push({ k: "chain", pts: e.pts, t: 0, max: 0.55 + 0.05 * e.pts.length / 2, done: 0 }); }
  function boom(e, def) {
    var x = e.x, y = e.y, R = e.r || 50;
    if (e.w === "smokeBomb") {
      flash(x, y, R, "#ffb060", 0.12); ring(x, y + 4, 6, R * 1.4, 0.3, "#c8c8d0", 4);
      smokeCloud(x, y, R * 1.3, 22, "smoke", true); smokeCloud(x, y, R * 0.8, 8, "light");
      bits("canister", 1, x, y, -Math.PI / 2, 0.4, 160, 240, 0.6); sparks(6, x, y, -Math.PI / 2, 1.2, 100, 220);
    } else if (e.w === "bearTrap") {
      anims.push({ k: "sit", img: spr("trapShut"), x: x, y: y, t: 0, max: 0.6, sink: 0, shake: 1 });
      sparks(10, x, y - 4, -Math.PI / 2, 1.4, 90, 230); flakes(10, x, y - 2, -Math.PI / 2, 1.2, 80, 200); ring(x, y + 2, 4, R * 1.1, 0.2, "#ffffff", 3);
      flash(x, y, 18, "#ffffff", 0.08);
    } else if (def && def.type !== "strike") { flash(x, y, R, "#ffb070", 0.1); flakes(8, x, y, -Math.PI / 2, 1.2, 80, 200); }
  }
  function event(e) {
    var sd = side(e.w), def = D.WEAPONS && D.WEAPONS[e.w];
    if (e.k === "cast") cast(e, sd);
    else if (e.k === "hit") hit(e, sd);
    else if (e.k === "burst") burst(e, sd);
    else if (e.k === "drop") drop(e);
    else if (e.k === "beam") beam(e);
    else if (e.k === "chain") chain(e);
    else if (e.k === "boom") boom(e, def);
    else if (e.k === "slash") sparks(5, e.x, e.y, e.a || 0, 0.8, 80, 200);
    else if (e.k === "tick") { if (sd === "exhaust") puff(e.x, e.y, rnd(-10, 10), -16, 2, 7, 0.5, "smoke"); else flakes(1, e.x, e.y, -Math.PI / 2, 0.8, 20, 60); }
    return true;
  }

  /* ---------- shots in flight ---------- */
  function every(p, key, gap, t) { var k = "_m" + key; if (p[k] == null) p[k] = t; if (t - p[k] >= gap) { p[k] = t; return true; } return false; }
  function drawShot(ctx, p, t) {
    var id = p.wid, sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1, a = Math.atan2(p.vy, p.vx), i, bx, by;
    t = t || 0;
    if (id === "boltSpit") {
      for (i = 2; i >= 1; i--) blit(ctx, spr("nut"), p.x - p.vx * 0.018 * i, p.y - p.vy * 0.018 * i, t * 16 - i * 0.6, 0.62, 0.22 / i);
      blit(ctx, spr("nut"), p.x, p.y, t * 16, 0.75, 1);
      if (every(p, "s", 0.05, t)) add({ k: "spark", x: p.x, y: p.y, vx: -p.vx * 0.2 + rnd(-30, 30), vy: -p.vy * 0.2 + rnd(-30, 10), max: 0.18, grav: 300, len: 3 });
    } else if (id === "scrapShrapnel") {
      var nm = ["shard1", "shard2", "shard3"][((p.x * 3 + p.y * 7) | 0) & 1 ? 0 : 1];
      blit(ctx, spr(nm), p.x, p.y, t * 20 + p.x * 0.05, 0.9, 1);
      if (every(p, "f", 0.04, t)) add({ k: "flake", x: p.x, y: p.y, vx: -p.vx * 0.15 + rnd(-20, 20), vy: -p.vy * 0.15 + rnd(-20, 20), max: 0.5, grav: 300, col: pick(FLAKE), sz: 2, spin: 10, rot: 0, floor: p.y + 12 });
    } else if (id === "smokeBomb") {
      blit(ctx, spr("canister"), p.x, p.y - 10, Math.sin(t * 9) * 0.06, 1, 1);
      if (Math.floor(t * 3) % 2 === 0) { ctx.save(); ctx.fillStyle = SPR_COL.e; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 24, 4, 3); ctx.fillStyle = SPR_COL.E; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 24, 2, 1); ctx.restore(); flashLight(p.x, p.y - 23); }
      if (every(p, "w", 0.2, t)) puff(p.x + 3, p.y - 22, rnd(-6, 6), -22, 3, 9, 1.0, "light", { a: 0.7 });
    } else if (id === "bearTrap") {
      blit(ctx, spr("trapOpen"), p.x, p.y, 0, 1.3, 1);
      if (Math.floor(t * 1.5 + p.x) % 4 === 0) { ctx.save(); ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.9; ctx.fillRect(Math.round(p.x) - 6 + (Math.floor(t * 12) % 12), Math.round(p.y) - 3, 2, 2); ctx.restore(); }
    } else if (id === "wreckingBall") {
      /* the chain trails back the way it came; a smear of speed behind the ball */
      bx = -p.vx / sp; by = -p.vy / sp;
      ctx.save(); ctx.globalAlpha = 0.25; blit(ctx, ball(8), p.x + bx * 8, p.y + by * 8, 0, 1, 0.25); ctx.restore();
      for (i = 1; i <= 5; i++) link(ctx, p.x + bx * (12 + i * 7), p.y + by * (12 + i * 7), a + (i % 2 ? Math.PI / 2 : 0), i % 2);
      blit(ctx, ball(8), p.x, p.y, t * 6, 1, 1);
      if (every(p, "f", 0.07, t)) flakes(1, p.x, p.y, a + Math.PI, 0.6, 30, 70);
    } else return false;
    return true;
  }
  function flashLight(x, y) { var k = K(); if (k && Math.random() < 0.5) k.add("flash", x, y, 0, 0, 0.05, 8, "#ff3a2a", { add: true }); }
  /* one chain link: flat (an open ring) or edge-on (a short bar) */
  function link(ctx, x, y, a, flat) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a);
    if (flat) { ctx.fillStyle = SPR_COL.k; ctx.fillRect(-5, -3, 10, 6); ctx.fillStyle = SPR_COL.r; ctx.fillRect(-4, -2, 8, 4); ctx.fillStyle = SPR_COL.k; ctx.fillRect(-2, -1, 4, 2); ctx.fillStyle = SPR_COL.y; ctx.fillRect(-4, -2, 3, 1); }
    else { ctx.fillStyle = SPR_COL.k; ctx.fillRect(-5, -2, 10, 4); ctx.fillStyle = SPR_COL.R; ctx.fillRect(-4, -1, 8, 2); ctx.fillStyle = SPR_COL.y; ctx.fillRect(-4, -1, 3, 1); }
    ctx.restore();
  }

  /* ---------- the always-on ones: orbit, aura, and the swing ---------- */
  function drawOrbit(ctx, x, y, size, t, def, cx, cy, ang) {
    if (def.id === "sparkPlugs") {
      blit(ctx, spr("plug"), x, y, ang - Math.PI / 2, 1, 1);
      var tx = x + Math.cos(ang) * 14, ty = y + Math.sin(ang) * 14;
      if ((Math.floor(t * 20) + ((ang * 10) | 0)) % 3 === 0) {
        ctx.save(); ctx.strokeStyle = "#fff6a0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty);
        ctx.lineTo(tx + Math.cos(ang + 0.6) * 5, ty + Math.sin(ang + 0.6) * 5); ctx.lineTo(tx + Math.cos(ang - 0.3) * 9, ty + Math.sin(ang - 0.3) * 9); ctx.stroke(); ctx.restore();
        flash(tx, ty, 10, "#ffe880", 0.05);
      }
      if (Math.random() < 0.04) puff(x, y, 0, -12, 2, 5, 0.4, "light", { a: 0.5 });
    } else {
      blit(ctx, ((Math.floor(ang * 3) & 1) ? spr("gear") : spr("scrap")), x, y, t * 7 + ang, 1.2, 1);
      if (Math.random() < 0.06) flakes(1, x, y, ang + Math.PI / 2, 0.5, 30, 70);
    }
  }
  function drawAura(ctx, x, y, R, t, def) {
    var i, n = 22, a, h, P = PAL.nitro, Q = PAL.hot, px, py, k = K();
    if (k) k.glow(ctx, x, y, R * 1.15, R * 0.78, "#ff7a2a", 0.32 + 0.08 * Math.sin(t * 9));
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (i = 0; i < n; i++) {
      a = i / n * TAU + t * 1.6; h = 9 + 8 * Math.abs(Math.sin(t * 13 + i * 2.3));
      px = Math.round(x + Math.cos(a) * R); py = Math.round(y + Math.sin(a) * R * 0.62);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = Q[0]; ctx.fillRect(px - 3, Math.round(py - h * 0.55), 6, Math.round(h * 0.55) + 2);
      ctx.fillStyle = Q[1]; ctx.fillRect(px - 2, Math.round(py - h), 4, Math.round(h));
      ctx.fillStyle = Q[2]; ctx.fillRect(px - 1, Math.round(py - h * 0.8), 2, Math.round(h * 0.65));
      ctx.fillStyle = P[1]; ctx.fillRect(px - 2, py - 3, 4, 3); ctx.fillStyle = P[3]; ctx.fillRect(px - 1, py - 2, 2, 2);
    }
    ctx.restore();
    if (Math.random() < (low() ? 0.15 : 0.5)) { a = rnd(0, TAU); puff(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.62 - 10, Math.cos(a) * 14, -30, 3, 11, 0.9, "smoke", { a: 0.75, hot: 0.08 }); }
  }
  function drawSwing(ctx, x, y, ang, range, u, a) {
    /* the piston shoots out, holds, and pulls back (an anim of its own, so it is seen even when the swing is short),
       with a blast of exhaust out behind it */
    var i, c = Math.cos(ang), s = Math.sin(ang);
    if (!a._m) {
      a._m = 1;
      anims.push({ k: "piston", x: x, y: y, a: ang, r: Math.max(60, range), t: 0, max: 0.34, owner: a });
      for (i = 0; i < (low() ? 3 : 9); i++) puff(x - c * 10, y - s * 10 - 4, -c * rnd(90, 200) + rnd(-30, 30), -s * rnd(90, 200) - rnd(0, 30), 3, rnd(9, 15), rnd(0.5, 0.9), "smoke", { hot: 0.15 });
      flash(x - c * 12, y - s * 12, 16, "#ff9a3a", 0.08);
    }
  }
  function drawPiston(ctx, A, u) {
    var out = u < 0.25 ? ease(u / 0.25) : u < 0.6 ? 1 : 1 - ease((u - 0.6) / 0.4), L = 12 + (A.r - 12) * out, c = Math.cos(A.a), s = Math.sin(A.a);
    if (!A.hitDone && u >= 0.25) {
      A.hitDone = 1; flash(A.x + c * A.r, A.y + s * A.r, 22, "#ffffff", 0.08); sparks(6, A.x + c * A.r, A.y + s * A.r, A.a, 0.8, 100, 240);
      add({ k: "arcwave", x: A.x, y: A.y, a: A.a, r: A.r + 6, max: 0.2 });
    }
    ctx.save(); ctx.translate(Math.round(A.x), Math.round(A.y)); ctx.rotate(A.a);
    ctx.fillStyle = SPR_COL.k; ctx.fillRect(2, -4, Math.max(0, L - 4), 8); ctx.fillStyle = SPR_COL.l; ctx.fillRect(3, -3, Math.max(0, L - 6), 3); ctx.fillStyle = SPR_COL.d; ctx.fillRect(3, 0, Math.max(0, L - 6), 3);
    ctx.fillStyle = SPR_COL.w; for (var j = 8; j < L - 6; j += 10) ctx.fillRect(j, -3, 2, 1);
    ctx.restore();
    blit(ctx, spr("piston"), A.x + c * L, A.y + s * L, A.a, 1.1, 1);
  }

  /* ---------- timed effects ---------- */
  function update(dt) {
    clock += dt;
    var i, p, A, n, j, u;
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.t += dt;
      if (p.t >= p.max) { parts.splice(i, 1); continue; }
      if (p.k === "puff") { var dk = Math.max(0, 1 - p.drag * dt); p.vx *= dk; p.vy = p.vy * dk - p.rise * dt; }
      if (p.grav) p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.spin) p.rot += p.spin * dt;
      if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.6; p.spin *= 0.5; }
    }
    for (i = ground.length - 1; i >= 0; i--) { ground[i].t += dt; if (ground[i].t >= ground[i].max) ground.splice(i, 1); }
    for (i = anims.length - 1; i >= 0; i--) {
      A = anims[i]; A.t += dt;
      if (A.k === "fall" && A.w === "mufflerMortar" && A.t > 0) { u = A.t / A.max; if (Math.random() < 0.6) puff(A.x + rnd(-3, 3), A.y - 200 * (1 - u * u), rnd(-10, 10), -10, 3, 9, 0.6, "smoke", { hot: 0.06 }); }
      if (A.k === "geyser" && A.t > 0 && A.t < 0.3) { n = low() ? 1 : 3; for (j = 0; j < n; j++) add({ k: "flake", x: A.x + rnd(-3, 3), y: A.y, vx: rnd(-40, 40), vy: -rnd(180, 330), max: rnd(0.6, 1), grav: 700, col: pick(FLAKE), sz: pick([2, 3, 4]), spin: rnd(-12, 12), rot: 0, floor: A.y + rnd(2, 8) }); }
      if (A.k === "chain") { n = A.pts.length / 2 - 1; while (A.done < n && A.t >= A.done * 0.05 + 0.05) { A.done++; j = A.done * 2; sparks(5, A.pts[j], A.pts[j + 1], -Math.PI / 2, 1.4, 80, 200); flakes(4, A.pts[j], A.pts[j + 1], -Math.PI / 2, 1.2, 60, 160); } }
      if (A.t >= A.max) { anims.splice(i, 1); if (A.k === "fall") landed(A); }
    }
  }
  function drawGround(ctx) {
    var i, G, u, j, k, s;
    groundDrawnAt = clock;
    if (!ground.length) return;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (i = 0; i < ground.length; i++) {
      G = ground[i]; u = G.t / G.max; ctx.globalAlpha = Math.min(1, (1 - u) * 2.2) * 0.85;
      if (G.k === "stain") {
        /* a rust stain: a ragged orange-brown blot, darker at its heart, spreading as it soaks in */
        s = G.r * (0.6 + 0.4 * Math.min(1, G.t * 3));
        for (j = 0; j < 9; j++) {
          var a = j / 9 * TAU + G.seed, d = s * (0.35 + 0.4 * ((Math.sin(G.seed * 3 + j * 7.3) + 1) / 2)), rr = s * (0.32 + 0.2 * ((j * 7) % 3) / 2);
          ctx.fillStyle = j % 3 === 0 ? "#6e2e10" : "#9a4a1a"; ctx.beginPath(); ctx.ellipse(Math.round(G.x + Math.cos(a) * d * 0.6), Math.round(G.y + Math.sin(a) * d * 0.32), Math.round(rr), Math.round(rr * 0.55), 0, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = "#4a1e0a"; ctx.beginPath(); ctx.ellipse(Math.round(G.x), Math.round(G.y), Math.round(s * 0.45), Math.round(s * 0.24), 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "#d08a46"; for (j = 0; j < 3; j++) ctx.fillRect(Math.round(G.x + Math.sin(G.seed + j * 2.1) * s * 0.5), Math.round(G.y + Math.cos(G.seed + j * 1.7) * s * 0.2), 2, 2);
      } else if (G.k === "scorch") {
        for (j = 0; j < 8; j++) {
          var sa = j / 8 * TAU + G.seed, sd2 = G.r * (0.45 + 0.25 * ((Math.sin(G.seed * 2 + j * 5.1) + 1) / 2));
          ctx.fillStyle = j % 2 ? "#141214" : "#221e1e"; ctx.beginPath(); ctx.ellipse(Math.round(G.x + Math.cos(sa) * sd2 * 0.5), Math.round(G.y + Math.sin(sa) * sd2 * 0.26), Math.round(G.r * 0.4), Math.round(G.r * 0.2), 0, 0, TAU); ctx.fill();
        }
        for (j = 0; j < 6; j++) if (((clock * 5 + j * 1.7 + G.seed) | 0) % 3 === 0) { ctx.fillStyle = j % 2 ? "#ff8a2a" : "#ffd060"; ctx.fillRect(Math.round(G.x + Math.sin(G.seed + j * 2.3) * G.r * 0.6), Math.round(G.y + Math.cos(G.seed + j * 1.9) * G.r * 0.25), 2, 2); }
      } else if (G.k === "crack") {
        var grow = Math.min(1, G.t / 0.12);
        for (j = 0; j < G.lines.length; j++) {
          var L = G.lines[j], m = Math.max(2, Math.round((L.length / 2) * grow)) * 2;
          ctx.strokeStyle = "#1a1612"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L[0], L[1]); for (k = 2; k < m; k += 2) ctx.lineTo(L[k], L[k + 1]); ctx.stroke();
          ctx.strokeStyle = G.rusty ? "#c8642a" : "#4a4238"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L[0], L[1] - 1); for (k = 2; k < m; k += 2) ctx.lineTo(L[k], L[k + 1] - 1); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  function draw(ctx) {
    var i, p, A, u, j, c, s, a;
    if (groundDrawnAt < clock - 0.0001) drawGround(ctx);         /* the gallery has no ground pass: draw it here */
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (i = 0; i < anims.length; i++) {
      A = anims[i]; if (A.t < 0) continue; u = Math.min(1, A.t / A.max);
      if (A.k === "fall") {
        /* it drops out of the sky, its shadow growing under it */
        var h = 210 * (1 - u * u), sh = 0.3 + 0.7 * u;
        ctx.globalAlpha = 0.35 * sh; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(A.x, A.y + 4, A.r * 0.55 * sh, A.r * 0.2 * sh, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.5; ctx.fillStyle = "#e8eef6"; for (j = 0; j < 3; j++) ctx.fillRect(Math.round(A.x - 10 + j * 10), Math.round(A.y - h - 30 - j * 6), 2, 16);
        blit(ctx, A.img, A.x, A.y - h - 8, A.w === "mufflerMortar" ? u * 9 : 0, A.w === "anvilDrop" ? 1.1 : 1, 1);
      } else if (A.k === "sit") {
        var sk = A.sink * ease(u), sx = A.shake ? Math.round(Math.sin(A.t * 70) * 2 * (1 - u)) : 0;
        blit(ctx, A.img, A.x + sx, A.y + sk, 0, A.img === spr("anvil") ? 1.1 : A.img === spr("trapShut") ? 1.3 : 1, u > 0.7 ? (1 - u) / 0.3 : 1);
      } else if (A.k === "tongues") {
        /* jagged flames thrown out from the middle, a moment long */
        var P = PAL[A.pal];
        for (j = 0; j < A.n; j++) {
          a = j / A.n * TAU + A.seed; s = A.r * (0.5 + 0.5 * Math.sin(A.seed * 5 + j * 3.7) * 0.5 + 0.5) * ease(Math.min(1, u * 2.5));
          ctx.globalAlpha = 1 - u;
          for (c = 0; c < 4; c++) {
            var w = (4 - c) * 2, rr = s * (1 - c * 0.22);
            ctx.fillStyle = P[c]; ctx.save(); ctx.translate(Math.round(A.x), Math.round(A.y)); ctx.rotate(a); ctx.fillRect(0, -w / 2, Math.round(rr), w); ctx.restore();
          }
        }
      } else if (A.k === "ram") {
        /* a wall of air: three bright crescents racing down the line, speed lines round them */
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(A.a);
        for (j = 0; j < 3; j++) {
          var d = A.len * Math.min(1, u * 1.6 - j * 0.12); if (d <= 0) continue;
          ctx.globalAlpha = Math.max(0, 1 - u) * (1 - j * 0.22); ctx.strokeStyle = "#8aa0c8"; ctx.lineWidth = 8 - j * 2;
          ctx.beginPath(); ctx.arc(d - A.wd * 0.6, 0, A.wd * 0.6, -0.95, 0.95); ctx.stroke();
          ctx.strokeStyle = j === 0 ? "#ffffff" : "#dce8ff"; ctx.lineWidth = 4 - j;
          ctx.beginPath(); ctx.arc(d - A.wd * 0.6 + 1, 0, A.wd * 0.6, -0.85, 0.85); ctx.stroke();
        }
        ctx.globalAlpha = 0.7 * (1 - u); ctx.fillStyle = "#e8eef6";
        for (j = 0; j < 7; j++) { var lx = ((j * 37 + A.t * 900) % A.len), ly = (j - 3) * A.wd * 0.16; ctx.fillRect(Math.round(lx), Math.round(ly), 14, 2); }
        ctx.restore();
      } else if (A.k === "soot") {
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(A.a);
        for (j = 0; j < 14; j++) { var f = ((j / 14) + A.t * 1.6) % 1; ctx.globalAlpha = (1 - u) * 0.75 * (1 - f * 0.5); blit(ctx, puffArt(j % 2 ? "soot" : "smoke", 8 + f * A.wd * 0.6), A.len * f, Math.sin(j * 2.3 + A.t * 6) * A.wd * 0.25 * f, 0, 1, (1 - u) * 0.85); }
        ctx.restore();
      } else if (A.k === "corrode") {
        /* a thick bubbling jet of rust: stacked blocks, wobbling, lit along its top; drips fall from it */
        var reach = A.len * Math.min(1, A.t / 0.08), fade = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1, R = PAL.rust;
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(A.a);
        for (j = 0; j < reach; j += 4) {
          var wob = Math.sin(j * 0.12 - A.t * 30 + A.seed) * 2, ww = A.wd * fade * (0.55 + 0.45 * Math.min(1, j / 30));
          ctx.globalAlpha = 1; ctx.fillStyle = R[0]; ctx.fillRect(j, Math.round(-ww / 2 + wob), 4, Math.round(ww));
          ctx.fillStyle = R[1]; ctx.fillRect(j, Math.round(-ww / 2 + wob + 1), 4, Math.round(ww - 3));
          ctx.fillStyle = R[2]; ctx.fillRect(j, Math.round(-ww / 2 + wob + 2), 4, Math.round(ww * 0.4));
          ctx.fillStyle = R[3]; ctx.fillRect(j, Math.round(-ww / 2 + wob + 2), 4, 2);
          if (((j / 4) | 0) % 5 === ((A.t * 20) | 0) % 5) { ctx.fillStyle = "#f0b070"; ctx.fillRect(j + 1, Math.round(wob - 1), 2, 2); }
        }
        ctx.restore();
        if (Math.random() < 0.7 && fade > 0.3) { s = rnd(0.1, 1) * reach; add({ k: "flake", x: A.x + Math.cos(A.a) * s, y: A.y + Math.sin(A.a) * s, vx: rnd(-10, 10), vy: rnd(20, 60), max: 0.5, grav: 500, col: pick(FLAKE), sz: 2, spin: 0, rot: 0, floor: A.y + Math.sin(A.a) * s + 10 }); }
      } else if (A.k === "chain") {
        /* the chain pays out from hop to hop, sagging, link by link */
        var tot = 0, segs = [], m = A.pts.length / 2 - 1, show, k2;
        for (j = 0; j < m; j++) { var dx = A.pts[j * 2 + 2] - A.pts[j * 2], dy = A.pts[j * 2 + 3] - A.pts[j * 2 + 1], l = Math.sqrt(dx * dx + dy * dy); segs.push(l); tot += l; }
        show = tot * Math.min(1, u * 2.2);
        var fadeC = u > 0.7 ? (1 - u) / 0.3 : 1, run = 0, idx = 0;
        ctx.globalAlpha = fadeC;
        for (j = 0; j < m && run < show; j++) {
          var x0 = A.pts[j * 2], y0 = A.pts[j * 2 + 1], x1 = A.pts[j * 2 + 2], y1 = A.pts[j * 2 + 3], an = Math.atan2(y1 - y0, x1 - x0);
          for (k2 = 0; k2 < segs[j] && run < show; k2 += 8, run += 8, idx++) {
            var f2 = k2 / segs[j], sag = Math.sin(f2 * Math.PI) * Math.min(14, segs[j] * 0.12);
            link(ctx, x0 + (x1 - x0) * f2, y0 + (y1 - y0) * f2 + sag, an, idx % 2);
          }
        }
        ctx.globalAlpha = 1;
      } else if (A.k === "piston") { drawPiston(ctx, A, u);
      } else if (A.k === "geyser") {
        ctx.globalAlpha = 1 - u; ctx.fillStyle = "#6e2e10"; ctx.beginPath(); ctx.ellipse(A.x, A.y, 7, 3, 0, 0, TAU); ctx.fill();
      }
    }
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; u = p.t / p.max;
      if (p.k === "puff") {
        /* a puff swells and thins; a hot one starts as fire */
        var r = p.r0 + (p.r1 - p.r0) * Math.sqrt(u), pal = p.hot && p.t < p.hot ? "hot" : p.pal;
        blit(ctx, puffArt(pal, r), p.x, p.y, 0, 1, p.a * (u < 0.15 ? 1 : 1 - (u - 0.15) / 0.85));
      } else if (p.k === "spark") {
        ctx.globalAlpha = 1; ctx.strokeStyle = p.ember ? (u < 0.5 ? "#ffb030" : "#c84a10") : SPARK[Math.min(3, (u * 4) | 0)]; ctx.lineWidth = 2;
        var n2 = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1;
        ctx.beginPath(); ctx.moveTo(Math.round(p.x), Math.round(p.y)); ctx.lineTo(Math.round(p.x - p.vx / n2 * p.len), Math.round(p.y - p.vy / n2 * p.len)); ctx.stroke();
      } else if (p.k === "flake") {
        ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; ctx.fillStyle = p.col;
        var fw = Math.max(1, Math.round(p.sz * Math.abs(Math.cos(p.rot)))) ;
        ctx.fillRect(Math.round(p.x - fw / 2), Math.round(p.y - p.sz / 2), fw, p.sz);
      } else if (p.k === "bit") {
        blit(ctx, p.img, p.x, p.y, p.rot, p.sc, u > 0.7 ? (1 - u) / 0.3 : 1);
      } else if (p.k === "ring") {
        var rr2 = p.r0 + (p.r1 - p.r0) * ease(u);
        ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = p.col; ctx.lineWidth = Math.max(1, Math.round(p.w * (1 - u * 0.6)));
        ctx.beginPath(); ctx.ellipse(Math.round(p.x), Math.round(p.y), Math.max(1, rr2), Math.max(1, rr2 * p.sq), 0, 0, TAU); ctx.stroke();
      } else if (p.k === "arcwave") {
        ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.8 + 0.4 * u), p.a - 0.5, p.a + 0.5); ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* ---------- a Metal slime firing (Dec 3, Isaac: "the smokestack to puff out more smoke while it's moving or executing
   * attacks... eyes to glow brighter as if they're like embers"). Its sheet already burns brighter and smokes harder
   * while it moves (metal_line.py); standing still and firing, its stacks puff and its eyes flare here. Where the
   * stacks are: [back, up] as a share of how tall the slime is drawn; the King has cogs, so no smoke, just its eyes. */
  var STACKS = { steelo: [[0.55, 1.15]], ironhaul: [[0.62, 1.15]], quadex: [[0.62, 1.25], [0.42, 1.38]] };
  var lastFire = {};
  function metalOf(form) { var sp = form && D.SPECIES && D.SPECIES[form]; return sp && sp.family === "metal" ? sp : null; }
  function firing(e) {
    var run = D.getRun && D.getRun(), list = [], i, o, h, dir, k, s, t = clock;
    if (!run) return;
    list.push({ id: "me", form: run.form, x: run.mx != null ? run.mx : run.x, y: run.my != null ? run.my : run.y, dir: run.mfacing || run.facing || 1 });
    for (i = 0; i < (run.others || []).length; i++) { o = run.others[i]; list.push({ id: o.id, form: o.form, x: o.mx, y: o.my, dir: o.facing || 1 }); }
    for (i = 0; i < list.length; i++) {
      o = list[i];
      if (!metalOf(o.form) || o.x == null || Math.abs(e.x - o.x) > 70 || Math.abs(e.y - o.y) > 90) continue;
      if (lastFire[o.id] && t - lastFire[o.id] < 0.18) return;
      lastFire[o.id] = t;
      h = (D.stageHeight ? D.stageHeight(o.form) : 50) * (o.form === "rustking" ? 0.9 : 1); dir = o.dir > 0 ? 1 : -1;
      for (k = 0; k < (STACKS[o.form] || []).length; k++) {
        s = STACKS[o.form][k];
        for (var j = 0; j < (low() ? 1 : 3); j++) puff(o.x - dir * h * s[0], o.y - h * s[1], -dir * rnd(10, 40), -rnd(40, 90), 3, rnd(9, 16) * h / 100 + 4, rnd(0.7, 1.1), "smoke", { hot: 0.06, a: 0.85 });
      }
      if (D.moveStageIdx && D.moveStageIdx(o.form) >= 2) { flash(o.x - h * 0.16, o.y - h * 0.6, 12 + h * 0.08, "#ff8a2a", 0.16); flash(o.x + h * 0.16, o.y - h * 0.6, 12 + h * 0.08, "#ff8a2a", 0.16); }
      return;
    }
  }

  /* ---------- hook in ---------- */
  function install() {
    var SF = D.sigFx, S = D.sprites, FX = D.attackFx;
    if (!SF || !SF.event || SF._metal) return false;
    SF._metal = 1;
    var oEvent = SF.event, oShot = SF.drawShot, oUpdate = SF.update, oDraw = SF.draw, oClear = SF.clear;
    SF.event = function (e, st) { if (e && e.w && side(e.w)) return event(e); return oEvent ? oEvent(e, st) : false; };
    SF.drawShot = function (ctx, p, t, st) { if (p && p.wid && side(p.wid) && drawShot(ctx, p, t)) return true; return oShot ? oShot(ctx, p, t, st) : false; };
    SF.update = function (dt) { update(dt); if (oUpdate) oUpdate(dt); };
    SF.draw = function (ctx) { if (oDraw) oDraw(ctx); draw(ctx); };
    SF.clear = function () { parts.length = 0; anims.length = 0; ground.length = 0; if (oClear) oClear(); };
    if (S) {
      var oAura = S.drawAura, oOrb = S.drawOrbitOrb, oArc = S.drawArc;
      if (oAura) S.drawAura = function (ctx, x, y, radius, color, t, def) { if (def && side(def.id)) return drawAura(ctx, x, y, radius, t || 0, def); return oAura.apply(this, arguments); };
      if (oOrb) S.drawOrbitOrb = function (ctx, x, y, size, color, t, def, cx, cy, ang, radius) { if (def && side(def.id)) return drawOrbit(ctx, x, y, size, t || 0, def, cx, cy, ang); return oOrb.apply(this, arguments); };
      if (oArc) S.drawArc = function (ctx, x, y, angle, range, arc, color, lifeRatio, a) { if (a && side(a.wid)) return drawSwing(ctx, x, y, angle, range, lifeRatio == null ? 0.5 : lifeRatio, a); return oArc.apply(this, arguments); };
    }
    if (FX && FX.event && !FX._metalFire) { var oE = FX.event; FX.event = function (e) { try { if (e && e.k === "cast") firing(e); } catch (x) {} return oE.apply(this, arguments); }; FX._metalFire = 1; }
    if (FX && FX.drawGround) { var oG = FX.drawGround; FX.drawGround = function (ctx) { oG.apply(this, arguments); drawGround(ctx); }; }
    return true;
  }
  if (!install() && global.addEventListener) global.addEventListener("DOMContentLoaded", install);
  D.metalFx = { install: install, count: function () { return parts.length + anims.length + ground.length; }, _art: ART };
})(typeof window !== "undefined" ? window : this);
