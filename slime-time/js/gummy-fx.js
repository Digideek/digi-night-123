/* Slime Time — how Gummy's moves look (Dec 3). Gummy's moves (gummy-moves.js) are drawn here:
 *   Sweet  candy and goo: sprinkles that tumble, pink goo that drips and stretches, gumballs that bounce, taffy rope,
 *          a cotton-candy cloud, honey; when a move looks after your horde, hearts rise off every follower it reached.
 *   Sour   fizz and sugar: bubbles that rise and pop, sour-sugar crystals, a fizzing jet, a soda geyser, an acid puddle,
 *          a sugar-crusted sour belt, rock-candy crystals, a lemon that bursts.
 * Like metal-fx.js it hooks in front of sig-fx and the aura / orbit / swing / nova drawers; every other move is drawn
 * as before. Cosmetic only. */
(function (global) {
  "use strict";
  var D = global.DBH; if (!D) return;
  var TAU = Math.PI * 2, parts = [], anims = [], ground = [], groundAt = -1, clock = 0, CAP = 800;
  function side(id) { return id && D.GUMMY_MOVES && D.GUMMY_MOVES.side[id]; }
  function K() { return D.attackFx && D.attackFx._k; }
  function low() { return !!D.reducedFx; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function ease(u) { return u * u * (3 - 2 * u); }
  var CANDY = ["#ff5a9a", "#ffd23a", "#5ad46a", "#4a9aff", "#b46aff", "#ff8a3a", "#ffffff"];
  var PINK = ["#a8306a", "#ff6aa8", "#ff9ac4", "#ffd8ea"], SOUR = ["#5a8a10", "#a8e030", "#e0ff70", "#fbffd0"], HONEY = ["#8a4a08", "#e8a020", "#ffd060", "#fff4c0"];
  function flash(x, y, r, col, life) { var k = K(); if (k) k.add("flash", x, y, 0, 0, life || 0.12, r, col, { add: true }); }
  function add(o) { if (parts.length >= (low() ? 200 : CAP)) parts.shift(); o.t = 0; parts.push(o); return o; }

  /* ---------- little pixel things ---------- */
  var cache = {};
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function ball(r, col, key) {
    key = "b" + r + col; if (cache[key]) return cache[key];
    var n = r * 2 + 1, c = canvas(n, n), g = c.getContext("2d"), x, y, d;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      d = Math.hypot(x - r, y - r); if (d > r + 0.3) continue;
      g.fillStyle = d > r - 0.9 ? shade(col, 0.45) : (x < r && y < r && d < r * 0.55 ? shade(col, 1.45) : col); g.fillRect(x, y, 1, 1);
    }
    g.fillStyle = "#ffffff"; g.fillRect(Math.round(r * 0.55), Math.round(r * 0.5), 1, 1);
    return (cache[key] = c);
  }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    if (k > 1) { r += (255 - r) * (k - 1); gg += (255 - gg) * (k - 1); b += (255 - b) * (k - 1); } else { r *= k; gg *= k; b *= k; }
    return "rgb(" + (r | 0) + "," + (gg | 0) + "," + (b | 0) + ")";
  }
  var ART = {
    gumdrop: ["...kkk...", "..kpppk..", ".kpPwppk.", ".kpwpppk.", "kppppppPk", "kpppppppk", "kpppppppk", ".kkkkkkk."],
    shard: ["k.....", "kyk...", "kgyk..", "kgggyk", ".kkkkk"],
    marsh: [".kkkkkk.", "kwwwwwwk", "kwWwwwwk", "kwwwwwck", "kwwwwcck", ".kkkkkk."],
    lemon: ["...kkkkk...", ".kkyyyyykk.", "kyyYYyyyyyk", "kyYyyyyyyyk", "kyyyyyyyyyk", ".kkyyyyykk.", "...kkkkk..."],
    crystal: ["..k..", ".kwk.", "kwWck", "kwcck", "kwcck", ".kck.", "..k.."],
    heart: [".kk.kk.", "krrkrrk", "krwrrrk", ".krrrk.", "..krk..", "...k..."]
  };
  var COLS = { k: "#2a1424", p: "#ff6aa8", P: "#ffb0d0", w: "#ffffff", W: "#fff6fb", y: "#ffe23a", Y: "#fff6a8", g: "#a8e030", c: "#e8dce8", r: "#ff4a7a" };
  function spr(name) {
    if (cache[name]) return cache[name];
    var rows = ART[name], h = rows.length, w = 0, c, g, x, y; rows.forEach(function (r) { w = Math.max(w, r.length); });
    c = canvas(w, h); g = c.getContext("2d");
    for (y = 0; y < h; y++) for (x = 0; x < rows[y].length; x++) if (COLS[rows[y][x]]) { g.fillStyle = COLS[rows[y][x]]; g.fillRect(x, y, 1, 1); }
    return (cache[name] = c);
  }
  function blit(ctx, c, x, y, rot, sc, alpha) {
    sc = (sc || 1) * 2; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot);
    ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, -c.width * sc / 2, -c.height * sc / 2, c.width * sc, c.height * sc); ctx.restore();
  }
  function lollipop(r) {
    var key = "lp" + r; if (cache[key]) return cache[key];
    var n = r * 2 + 1, c = canvas(n, n), g = c.getContext("2d"), x, y, d, a;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      d = Math.hypot(x - r, y - r); if (d > r + 0.3) continue; a = Math.atan2(y - r, x - r);
      g.fillStyle = d > r - 0.9 ? "#5a1838" : (((a + d * 0.55) % (TAU / 3) + TAU) % (TAU / 3) < TAU / 6 ? "#ff5a9a" : "#fff0f6"); g.fillRect(x, y, 1, 1);
    }
    return (cache[key] = c);
  }

  /* ---------- particles ---------- */
  function sprinkles(n, x, y, ang, cone, s0, s1) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var a = ang + rnd(-cone, cone), s = rnd(s0, s1); add({ k: "spr", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rnd(0.6, 1.1), grav: 520, col: pick(CANDY), rot: rnd(0, TAU), spin: rnd(-14, 14), floor: y + rnd(6, 16) }); }
  }
  function goo(n, x, y, ang, cone, s0, s1, pal) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var a = ang + rnd(-cone, cone), s = rnd(s0, s1); add({ k: "goo", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rnd(0.5, 0.9), grav: 600, pal: pal || PINK, r: rnd(2, 4), floor: y + rnd(6, 14) }); }
  }
  function bubbles(n, x, y, spread, rise, col) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) add({ k: "bub", x: x + rnd(-spread, spread), y: y + rnd(-spread * 0.4, spread * 0.4), vx: rnd(-14, 14), vy: -rnd(rise * 0.5, rise), max: rnd(0.5, 1.0), r: rnd(2, 4.5), col: col || pick(SOUR.slice(1)), seed: rnd(0, 9) });
  }
  function twinkles(n, x, y, r, col) {
    for (var i = 0; i < n; i++) add({ k: "tw", x: x + rnd(-r, r), y: y + rnd(-r, r * 0.6), vx: 0, vy: -rnd(6, 20), max: rnd(0.35, 0.7), col: col || pick(["#ffffff", "#ffe0f0", "#fff6a8"]) });
  }
  function hearts(x, y, n) { for (var i = 0; i < n; i++) add({ k: "heart", x: x + rnd(-8, 8), y: y - rnd(6, 16), vx: rnd(-10, 10), vy: -rnd(30, 60), max: rnd(0.8, 1.2) }); }
  function ring(x, y, r0, r1, life, col, w, sq) { return add({ k: "ring", x: x, y: y, r0: r0, r1: r1, max: life, col: col, w: w || 3, sq: sq == null ? 0.55 : sq }); }
  function puddle(x, y, r, pal, life) { ground.push({ x: x, y: y, r: r, pal: pal, t: 0, max: life || 2.4, seed: Math.random() * 9 }); if (ground.length > 40) ground.shift(); }

  /* ---------- the moves ---------- */
  function cast(e, sd) {
    var a = e.a || 0, x = e.x + Math.cos(a) * 8, y = e.y + Math.sin(a) * 8;
    if (sd === "sour") bubbles(2, x, y, 4, 40); else { sprinkles(2, x, y, a, 0.6, 40, 100); twinkles(1, x, y, 4); }
  }
  function hit(e, sd) {
    var a = e.a || 0;
    if (sd === "sour") { bubbles(5, e.x, e.y, 6, 60); ring(e.x, e.y, 2, 14, 0.2, "#e0ff70", 2, 1); flash(e.x, e.y, 12, "#d8ff60", 0.08); if (e.w === "puckerShot") add({ k: "bit", img: spr("shard"), x: e.x, y: e.y, vx: rnd(-80, 80), vy: -rnd(80, 160), max: 0.7, grav: 600, rot: 0, spin: rnd(-12, 12), sc: 0.6, floor: e.y + 10 }); }
    else { goo(6, e.x, e.y, a + Math.PI, 1.2, 60, 170); sprinkles(3, e.x, e.y, -Math.PI / 2, 1.2, 60, 150); if (e.w === "gumDrop") add({ k: "bit", img: spr("gumdrop"), x: e.x, y: e.y, vx: rnd(-60, 60), vy: -rnd(120, 180), max: 0.8, grav: 640, rot: 0, spin: rnd(-8, 8), sc: 0.55, floor: e.y + 10 }); }
  }
  function burst(e) {
    var x = e.x, y = e.y, R = e.r || 60;
    if (e.w === "sugarRush") {
      flash(x, y, R * 1.1, "#ff9ac4", 0.16); ring(x, y + 4, R * 0.2, R * 1.2, 0.32, "#ffd8ea", 5); ring(x, y + 4, R * 0.1, R * 0.8, 0.24, "#ffffff", 2);
      sprinkles(22, x, y, -Math.PI / 2, Math.PI, 140, 320); twinkles(10, x, y, R * 0.6);
    } else if (e.w === "honeyGlaze") {
      flash(x, y, R * 1.2, "#ffd060", 0.18); ring(x, y + 4, R * 0.2, R * 1.2, 0.45, "#ffd060", 7); puddle(x, y + 6, R * 0.8, HONEY, 2.6);
      goo(14, x, y, -Math.PI / 2, 1.4, 80, 220, HONEY); twinkles(8, x, y, R * 0.5, "#fff4c0");
    } else if (e.w === "fizzPop") {
      flash(x, y, R, "#d8ff60", 0.12);
      for (var i = 0; i < (low() ? 6 : 16); i++) { var a = i / 16 * TAU; add({ k: "bub", x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 5, vx: Math.cos(a) * R * 2.2, vy: Math.sin(a) * R * 1.4, max: 0.42, r: rnd(3, 6), col: pick(SOUR.slice(1)), seed: i, drag: 4 }); }
      ring(x, y + 4, R * 0.2, R * 1.1, 0.3, "#e0ff70", 4); bubbles(10, x, y, R * 0.4, 80);
    }
  }
  function support(e) {
    /* Sweet looking after the horde: a soft pink pulse out to its reach, hearts and sparkles over each follower it helped */
    if (!e.aura) ring(e.x, e.y + 4, 10, e.r || 180, 0.5, "#ffb0d0", 3);
    var p = e.pts || [], i;
    for (i = 0; i + 1 < p.length; i += 2) { hearts(p[i], p[i + 1], e.aura ? (Math.random() < 0.3 ? 1 : 0) : 2); if (!e.aura) { twinkles(3, p[i], p[i + 1] - 8, 10); add({ k: "ring", x: p[i], y: p[i + 1] + 2, r0: 4, r1: 18, max: 0.4, col: "#ffd8ea", w: 2, sq: 0.5 }); } }
  }
  function drop(e) {
    if (e.w === "gumballRain") { for (var i = 0; i < (low() ? 3 : 7); i++) anims.push({ k: "gumball", x: e.x + rnd(-1, 1) * (e.r || 40) * 0.8, y: e.y + rnd(-6, 8), t: -i * 0.05, max: (e.t || 0.42) * rnd(0.8, 1.1), col: pick(CANDY.slice(0, 6)), r: (Math.random() * 2 | 0) + 4 }); }
    else if (e.w === "sodaGeyser") anims.push({ k: "geyserWarn", x: e.x, y: e.y, t: 0, max: e.t || 0.42, r: e.r || 40 });
  }
  function landedGeyser(A) {
    anims.push({ k: "geyser", x: A.x, y: A.y, t: 0, max: 0.6, r: A.r });
    bubbles(16, A.x, A.y - 20, 10, 220); ring(A.x, A.y + 2, A.r * 0.2, A.r * 1.4, 0.35, "#e0ff70", 4); flash(A.x, A.y - 20, A.r, "#d8ff60", 0.14);
    puddle(A.x, A.y + 4, A.r * 0.6, SOUR, 1.8);
  }
  function beam(e) {
    var a = e.a || 0, len = e.len || 150, wd = e.wd || 18;
    if (e.w === "sourSpray") anims.push({ k: "spray", x: e.x, y: e.y, a: a, len: len, wd: Math.max(18, wd * 1.2), t: 0, max: 0.42, seed: Math.random() * 9 });
  }
  function chain(e) { if (e.pts && e.pts.length >= 4) anims.push({ k: "belt", pts: e.pts, t: 0, max: 0.6, done: 0 }); }
  function boom(e, def) {
    var x = e.x, y = e.y, R = e.r || 40;
    if (e.w === "marshmallowMine") { flash(x, y, R, "#ffffff", 0.12); for (var i = 0; i < (low() ? 4 : 12); i++) { var a = rnd(0, TAU); add({ k: "puff", x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 4, vx: Math.cos(a) * R * 1.6, vy: Math.sin(a) * R - 20, max: rnd(0.7, 1.1), r0: 4, r1: rnd(10, 16), col: pick(["#ffffff", "#ffe8f2", "#ffd0e4"]) }); } goo(8, x, y, -Math.PI / 2, 1.3, 80, 200); }
    else if (e.w === "acidDrop") { puddle(x, y + 3, R * 0.8, SOUR, 2.6); bubbles(12, x, y, R * 0.4, 70); ring(x, y + 3, 4, R * 1.2, 0.3, "#e0ff70", 3); flash(x, y, R * 0.8, "#c8ff40", 0.1); }
    else if (e.w === "rockCandyMarch") { anims.push({ k: "rock", x: x, y: y, t: 0, max: 0.7, seed: Math.random() * 9 }); twinkles(4, x, y - 10, 10); add({ k: "ring", x: x, y: y + 2, r0: 3, r1: R * 0.9, max: 0.25, col: "#fff6fb", w: 3 }); }
    else if (e.w === "lemonBomb") { flash(x, y, R * 1.2, "#fff060", 0.16); ring(x, y + 4, R * 0.2, R * 1.3, 0.35, "#fff6a8", 6); bubbles(14, x, y, R * 0.5, 120); for (var j = 0; j < (low() ? 4 : 10); j++) add({ k: "spr", x: x, y: y, vx: rnd(-1, 1) * 260, vy: -rnd(100, 300), max: 0.9, grav: 520, col: pick(["#ffe23a", "#fff6a8", "#a8e030"]), rot: 0, spin: rnd(-14, 14), floor: y + 12, big: 1 }); puddle(x, y + 4, R * 0.7, SOUR, 2.2); }
    else if (e.w === "gumballRain" || e.w === "sodaGeyser") { /* drawn as they land */ }
    else { sprinkles(6, x, y, -Math.PI / 2, 1.2, 80, 200); }
  }
  function event(e) {
    var sd = side(e.w), def = D.WEAPONS && D.WEAPONS[e.w];
    if (e.k === "cast") cast(e, sd); else if (e.k === "hit") hit(e, sd); else if (e.k === "burst") burst(e);
    else if (e.k === "support") support(e); else if (e.k === "drop") drop(e); else if (e.k === "beam") beam(e);
    else if (e.k === "chain") chain(e); else if (e.k === "boom") boom(e, def);
    else if (e.k === "slam") { if (sd === "sour") bubbles(3, e.x, e.y, 6, 60); else sprinkles(3, e.x, e.y, e.a || 0, 0.5, 60, 140); }
    else if (e.k === "slash") goo(4, e.x, e.y, e.a || 0, 0.8, 60, 160);
    else if (e.k === "gummyTurn") {         /* picked its side: a pop of colour as it turns */
      flash(e.x, e.y - 14, 60, e.side === "sour" ? "#d8ff60" : "#ff9ac4", 0.25); ring(e.x, e.y + 4, 6, 80, 0.5, e.side === "sour" ? "#e0ff70" : "#ffd8ea", 5);
      if (e.side === "sour") bubbles(24, e.x, e.y - 10, 20, 140); else { sprinkles(26, e.x, e.y - 10, -Math.PI / 2, 1.4, 120, 300); hearts(e.x, e.y - 10, 4); }
    }
    else if (e.k === "tick") { if (sd === "sour") bubbles(1, e.x, e.y, 6, 40); else twinkles(1, e.x, e.y, 8); }
    return true;
  }

  /* ---------- in flight, and the always-on ones ---------- */
  function every(p, key, gap, t) { var k = "_g" + key; if (p[k] == null) p[k] = t; if (t - p[k] >= gap) { p[k] = t; return true; } return false; }
  function drawShot(ctx, p, t) {
    var id = p.wid, a = Math.atan2(p.vy, p.vx);
    t = t || 0;
    if (id === "gumDrop") { var hop = Math.abs(Math.sin(t * 16 + p.x * 0.02)) * 4; blit(ctx, spr("gumdrop"), p.x, p.y - hop, Math.sin(t * 12) * 0.2, 0.7, 1); if (every(p, "s", 0.08, t)) twinkles(1, p.x, p.y - 4, 3); }
    else if (id === "puckerShot") { blit(ctx, spr("shard"), p.x, p.y, a, 0.8, 1); if (every(p, "b", 0.06, t)) bubbles(1, p.x, p.y, 2, 20); }
    else if (id === "pearlShot") { ctx.save(); ctx.globalAlpha = 0.3; blit(ctx, ball(5, "#8a5030"), p.x - p.vx * 0.02, p.y - p.vy * 0.02, 0, 0.8, 0.35); ctx.restore(); blit(ctx, ball(5, "#8a5030"), p.x, p.y, 0, 0.8, 1); }
    else if (id === "lollipopSwirl") { blit(ctx, lollipop(7), p.x, p.y, t * 12, 1, 1); ctx.save(); ctx.strokeStyle = "#fff0f6"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(t * 12 + 2) * 16, p.y + Math.sin(t * 12 + 2) * 16); ctx.stroke(); ctx.restore(); if (every(p, "s", 0.07, t)) sprinkles(1, p.x, p.y, a + Math.PI, 0.5, 20, 60); }
    else if (id === "marshmallowMine") { var sq = 1 + Math.sin(t * 6) * 0.06; blit(ctx, spr("marsh"), p.x, p.y - 4, 0, 0.8 * sq, 1); }
    else if (id === "acidDrop") { blit(ctx, ball(5, "#a8e030"), p.x, p.y - 4, 0, 0.8, 1); if (every(p, "b", 0.25, t)) bubbles(1, p.x, p.y - 8, 3, 25); }
    else if (id === "lemonBomb") { blit(ctx, spr("lemon"), p.x, p.y, t * 5, 1.4, 1); if (every(p, "b", 0.05, t)) bubbles(1, p.x, p.y, 6, 30); }
    else return false;
    return true;
  }
  function drawOrbit(ctx, x, y, size, t, def, ang) {
    if (def.id === "sprinkleStorm") {
      for (var i = 0; i < 6; i++) { var a = t * 6 + i * 1.05, dx = Math.cos(a) * 7, dy = Math.sin(a) * 5; ctx.save(); ctx.translate(Math.round(x + dx), Math.round(y + dy)); ctx.rotate(a * 2); ctx.fillStyle = CANDY[i % 6]; ctx.fillRect(-3, -1, 6, 2); ctx.restore(); }
    } else return false;
    return true;
  }
  function drawAura(ctx, x, y, R, t, def) {
    var i, n, a, px, py;
    if (def.id === "cottonCandyCloud") {
      var k = K(); if (k) k.glow(ctx, x, y, R * 1.1, R * 0.75, "#ff9ac4", 0.22);
      for (i = 0; i < 14; i++) { a = i / 14 * TAU + t * 0.6; px = x + Math.cos(a) * R; py = y + Math.sin(a) * R * 0.62; blit(ctx, ball(5 + (i % 3), i % 2 ? "#ffb0d0" : "#ffd8ea"), px, py - 4 + Math.sin(t * 3 + i) * 2, 0, 0.9, 0.85); }
      if (Math.random() < 0.3) twinkles(1, x + rnd(-R, R), y + rnd(-R, R) * 0.6, 4);
    } else if (def.id === "zestRing") {
      for (i = 0; i < 10; i++) { a = i / 10 * TAU - t * 2.2; px = x + Math.cos(a) * R; py = y + Math.sin(a) * R * 0.62; ctx.save(); ctx.translate(Math.round(px), Math.round(py)); ctx.rotate(-t * 6 + i);
        ctx.fillStyle = "#6a8a10"; ctx.fillRect(-5, -5, 10, 10); ctx.fillStyle = i % 2 ? "#ffe23a" : "#a8e030"; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = "#fff6a8"; ctx.fillRect(-1, -4, 2, 8); ctx.fillRect(-4, -1, 8, 2); ctx.restore(); }
      if (Math.random() < 0.3) bubbles(1, x + rnd(-R, R), y + rnd(-R, R) * 0.6, 3, 30);
    } else return false;
    return true;
  }
  function drawSwing(ctx, x, y, ang, range, u, a) {
    /* Taffy Lash: a thick rope of pink-and-white taffy swinging round, sagging and stretching */
    var q = 1 - u, arc = (a.arc || 1.3), lead = -arc / 2 + arc * Math.min(1, q * 2.2 + 0.2), tail = -arc / 2 + arc * Math.max(0, q * 1.6 - 0.5), s, n = 18, i, aa, r, px, py;
    if (!a._g) { a._g = 1; goo(5, x + Math.cos(ang) * range, y + Math.sin(ang) * range, ang, 0.8, 60, 160); }
    ctx.save(); ctx.lineCap = "round";
    for (i = 0; i <= n; i++) {
      s = i / n; aa = ang + tail + (lead - tail) * s; r = range * (0.55 + 0.45 * Math.sin(s * Math.PI * 0.5)) * (1 + 0.06 * Math.sin(s * 9 - q * 20));
      px = x + Math.cos(aa) * r; py = y + Math.sin(aa) * r + Math.sin(s * Math.PI) * 6;
      ctx.fillStyle = "#5a1838"; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, TAU); ctx.fill();
      ctx.fillStyle = (i % 3 === 0) ? "#fff0f6" : "#ff6aa8"; ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- timed effects ---------- */
  function update(dt) {
    clock += dt;
    var i, p, A;
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.t += dt;
      if (p.t >= p.max) { if (p.k === "bub" && !low() && Math.random() < 0.5) add({ k: "pop", x: p.x, y: p.y, max: 0.12, r: p.r, col: p.col }); parts.splice(i, 1); continue; }
      if (p.drag) { var dk = Math.max(0, 1 - p.drag * dt); p.vx *= dk; p.vy *= dk; }
      if (p.k === "bub") { p.vy -= 30 * dt; p.x += Math.sin(clock * 9 + p.seed) * 12 * dt; }
      if (p.k === "puff") { p.vx *= Math.max(0, 1 - 2.5 * dt); p.vy = p.vy * Math.max(0, 1 - 2.5 * dt) - 10 * dt; }
      if (p.grav) p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.spin) p.rot += p.spin * dt;
      if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.4; p.vx *= 0.6; if (p.spin) p.spin *= 0.5; }
    }
    for (i = ground.length - 1; i >= 0; i--) { ground[i].t += dt; if (ground[i].t >= ground[i].max) ground.splice(i, 1); }
    for (i = anims.length - 1; i >= 0; i--) {
      A = anims[i]; A.t += dt;
      if (A.k === "spray" && A.t > 0 && A.t < A.max * 0.7 && Math.random() < 0.8) { var s = rnd(0.1, 1) * A.len; bubbles(1, A.x + Math.cos(A.a) * s, A.y + Math.sin(A.a) * s, 4, 50); }
      if (A.k === "geyser" && A.t < 0.4) bubbles(2, A.x, A.y - rnd(10, 70), 8, 120);
      if (A.t >= A.max) {
        anims.splice(i, 1);
        if (A.k === "gumball") { sprinkles(3, A.x, A.y, -Math.PI / 2, 1, 60, 140); add({ k: "bit", img: ball(A.r, A.col), x: A.x, y: A.y - 4, vx: rnd(-90, 90), vy: -rnd(120, 220), max: 0.8, grav: 700, rot: 0, spin: 0, sc: 0.5, floor: A.y + 2 }); ring(A.x, A.y + 2, 2, 22, 0.2, "#ffffff", 2); }
        if (A.k === "geyserWarn") landedGeyser(A);
      }
    }
  }
  function drawGround(ctx) {
    groundAt = clock; if (!ground.length) return;
    ctx.save();
    for (var i = 0; i < ground.length; i++) {
      var G = ground[i], u = G.t / G.max, s = G.r * (0.6 + 0.4 * Math.min(1, G.t * 4)), j;
      ctx.globalAlpha = Math.min(1, (1 - u) * 2) * 0.8;
      ctx.fillStyle = G.pal[1]; ctx.beginPath(); ctx.ellipse(Math.round(G.x), Math.round(G.y), Math.round(s), Math.round(s * 0.4), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = G.pal[2]; ctx.beginPath(); ctx.ellipse(Math.round(G.x - s * 0.15), Math.round(G.y - s * 0.05), Math.round(s * 0.6), Math.round(s * 0.22), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = G.pal[3]; for (j = 0; j < 3; j++) ctx.fillRect(Math.round(G.x + Math.sin(G.seed + j * 2.3 + clock * 2) * s * 0.5), Math.round(G.y + Math.cos(G.seed + j * 1.7) * s * 0.18), 2, 2);
    }
    ctx.restore();
  }
  function draw(ctx) {
    var i, p, A, u, j;
    if (groundAt < clock - 0.0001) drawGround(ctx);
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (i = 0; i < anims.length; i++) {
      A = anims[i]; if (A.t < 0) continue; u = Math.min(1, A.t / A.max);
      if (A.k === "gumball") { var h = 200 * (1 - u * u); ctx.globalAlpha = 0.3; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(A.x, A.y + 3, 6 * u + 2, 2 * u + 1, 0, 0, TAU); ctx.fill(); blit(ctx, ball(A.r, A.col), A.x, A.y - h, 0, 0.9, 1); }
      else if (A.k === "geyserWarn") { ctx.globalAlpha = 0.6 * u; ctx.fillStyle = "#c8f040"; ctx.beginPath(); ctx.ellipse(A.x, A.y + 2, A.r * 0.5 * u, A.r * 0.2 * u, 0, 0, TAU); ctx.fill(); }
      else if (A.k === "geyser") {
        var hh = 90 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (u > 0.6 ? (1 - u) / 0.4 : 1), w = A.r * 0.45;
        for (j = 0; j < 4; j++) { ctx.globalAlpha = 0.9; ctx.fillStyle = SOUR[j]; ctx.fillRect(Math.round(A.x - w * (1 - j * 0.22)), Math.round(A.y - hh * (1 - j * 0.05)), Math.round(w * 2 * (1 - j * 0.22)), Math.round(hh)); }
        ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(A.x - w * 0.3), Math.round(A.y - hh), 3, Math.round(hh * 0.8));
      } else if (A.k === "spray") {
        var reach = A.len * Math.min(1, A.t / 0.07), fade = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(A.a);
        for (j = 0; j < reach; j += 4) { var wob = Math.sin(j * 0.15 - A.t * 30 + A.seed) * 2, ww = A.wd * fade * (0.4 + 0.6 * Math.min(1, j / 40));
          ctx.globalAlpha = 0.95; ctx.fillStyle = SOUR[0]; ctx.fillRect(j, Math.round(-ww / 2 + wob), 4, Math.round(ww)); ctx.fillStyle = SOUR[1]; ctx.fillRect(j, Math.round(-ww / 2 + wob + 1), 4, Math.round(ww - 3));
          ctx.fillStyle = SOUR[2]; ctx.fillRect(j, Math.round(-ww / 2 + wob + 2), 4, Math.round(ww * 0.35));
          if (((j / 4) | 0) % 4 === ((A.t * 24) | 0) % 4) { ctx.fillStyle = "#ffffff"; ctx.fillRect(j + 1, Math.round(wob - 1), 2, 2); } }
        ctx.restore();
      } else if (A.k === "belt") {
        /* a sour belt laid from hop to hop: rainbow stripes, crusted in sugar */
        var segs = [], tot = 0, m = A.pts.length / 2 - 1, show, run = 0, k2, stripes = ["#ff4a6a", "#ffd23a", "#5ad46a", "#4a9aff"];
        for (j = 0; j < m; j++) { var dx = A.pts[j * 2 + 2] - A.pts[j * 2], dy = A.pts[j * 2 + 3] - A.pts[j * 2 + 1], l = Math.sqrt(dx * dx + dy * dy); segs.push(l); tot += l; }
        show = tot * Math.min(1, u * 2.4); ctx.globalAlpha = u > 0.75 ? (1 - u) / 0.25 : 1;
        for (j = 0; j < m && run < show; j++) {
          var x0 = A.pts[j * 2], y0 = A.pts[j * 2 + 1], x1 = A.pts[j * 2 + 2], y1 = A.pts[j * 2 + 3], an = Math.atan2(y1 - y0, x1 - x0);
          for (k2 = 0; k2 < segs[j] && run < show; k2 += 3, run += 3) {
            var f2 = k2 / segs[j], sx = x0 + (x1 - x0) * f2, sy = y0 + (y1 - y0) * f2 + Math.sin(f2 * Math.PI) * 10 + Math.sin(k2 * 0.3) * 2;
            ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.rotate(an);
            for (var st = 0; st < 4; st++) { ctx.fillStyle = stripes[st]; ctx.fillRect(0, -4 + st * 2, 3, 2); }
            if ((k2 * 7) % 5 < 1.5) { ctx.fillStyle = "#ffffff"; ctx.fillRect(1, -5, 1, 1); }
            ctx.restore();
          }
        }
        if (A.done < m && A.t > A.done * 0.05 + 0.05) { A.done++; bubbles(4, A.pts[A.done * 2], A.pts[A.done * 2 + 1], 4, 60); }
        ctx.globalAlpha = 1;
      } else if (A.k === "rock") {
        var g = Math.min(1, u * 4), fd = u > 0.6 ? (1 - u) / 0.4 : 1;
        for (j = 0; j < 4; j++) blit(ctx, spr("crystal"), A.x + (j - 1.5) * 8, A.y - 6 - (j % 2) * 4 - g * (8 + (j * 5) % 7), (j - 1.5) * 0.25, 0.9 + (j % 2) * 0.3, fd);
      }
    }
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; u = p.t / p.max;
      if (p.k === "spr") { ctx.save(); ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; ctx.translate(Math.round(p.x), Math.round(p.y)); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(p.big ? -4 : -3, -1, p.big ? 8 : 6, 2); ctx.restore(); }
      else if (p.k === "goo") { ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; ctx.fillStyle = p.pal[0]; ctx.fillRect(Math.round(p.x - p.r), Math.round(p.y - p.r), Math.round(p.r * 2), Math.round(p.r * 2.4)); ctx.fillStyle = p.pal[1]; ctx.fillRect(Math.round(p.x - p.r + 1), Math.round(p.y - p.r + 1), Math.round(p.r * 2 - 2), Math.round(p.r * 2.4 - 2)); ctx.fillStyle = p.pal[3]; ctx.fillRect(Math.round(p.x - p.r + 1), Math.round(p.y - p.r + 1), 1, 1); }
      else if (p.k === "bub") { ctx.globalAlpha = 0.95; ctx.strokeStyle = p.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(Math.round(p.x), Math.round(p.y), p.r, 0, TAU); ctx.stroke(); ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(p.x - p.r * 0.5), Math.round(p.y - p.r * 0.5), 1, 1); }
      else if (p.k === "pop") { ctx.globalAlpha = 1 - u; ctx.strokeStyle = p.col; ctx.lineWidth = 1; for (j = 0; j < 4; j++) { var aa = j * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(aa) * p.r, p.y + Math.sin(aa) * p.r); ctx.lineTo(p.x + Math.cos(aa) * (p.r + 3), p.y + Math.sin(aa) * (p.r + 3)); ctx.stroke(); } }
      else if (p.k === "tw") { ctx.globalAlpha = Math.sin(u * Math.PI); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 3, 2, 6); ctx.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 1, 6, 2); }
      else if (p.k === "heart") { blit(ctx, spr("heart"), p.x, p.y, Math.sin(p.t * 6) * 0.2, 0.7, u > 0.6 ? (1 - u) / 0.4 : 1); }
      else if (p.k === "bit") { blit(ctx, p.img, p.x, p.y, p.rot, p.sc, u > 0.7 ? (1 - u) / 0.3 : 1); }
      else if (p.k === "puff") { var r = p.r0 + (p.r1 - p.r0) * Math.sqrt(u); ctx.globalAlpha = 0.9 * (1 - u * u); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(Math.round(p.x), Math.round(p.y), r, 0, TAU); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(Math.round(p.x - r * 0.3), Math.round(p.y - r * 0.3), r * 0.35, 0, TAU); ctx.fill(); }
      else if (p.k === "ring") { var rr = p.r0 + (p.r1 - p.r0) * ease(u); ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = p.col; ctx.lineWidth = Math.max(1, Math.round(p.w * (1 - u * 0.6))); ctx.beginPath(); ctx.ellipse(Math.round(p.x), Math.round(p.y), Math.max(1, rr), Math.max(1, rr * p.sq), 0, 0, TAU); ctx.stroke(); }
    }
    ctx.restore();
  }

  /* ---------- hook in ---------- */
  function install() {
    var SF = D.sigFx, S = D.sprites, FX = D.attackFx;
    if (!SF || !SF.event || SF._gummy) return false;
    SF._gummy = 1;
    var oEvent = SF.event, oShot = SF.drawShot, oUpdate = SF.update, oDraw = SF.draw, oClear = SF.clear;
    SF.event = function (e, st) { if (e && (side(e.w) || e.k === "support" || e.k === "gummyTurn")) return event(e); return oEvent ? oEvent(e, st) : false; };
    SF.drawShot = function (ctx, p, t, st) { if (p && side(p.wid) && drawShot(ctx, p, t)) return true; return oShot ? oShot(ctx, p, t, st) : false; };
    SF.update = function (dt) { update(dt); if (oUpdate) oUpdate(dt); };
    SF.draw = function (ctx) { if (oDraw) oDraw(ctx); draw(ctx); };
    SF.clear = function () { parts.length = 0; anims.length = 0; ground.length = 0; if (oClear) oClear(); };
    if (S) {
      var oAura = S.drawAura, oOrb = S.drawOrbitOrb, oArc = S.drawArc, oNova = S.drawNova;
      if (oAura) S.drawAura = function (ctx, x, y, radius, color, t, def) { if (def && side(def.id) && drawAura(ctx, x, y, radius, t || 0, def)) return; return oAura.apply(this, arguments); };
      if (oOrb) S.drawOrbitOrb = function (ctx, x, y, size, color, t, def, cx, cy, ang) { if (def && side(def.id) && drawOrbit(ctx, x, y, size, t || 0, def, ang)) return; return oOrb.apply(this, arguments); };
      if (oArc) S.drawArc = function (ctx, x, y, angle, range, arc, color, lifeRatio, a) { if (a && a.wid === "taffyLash") return drawSwing(ctx, x, y, angle, range, lifeRatio == null ? 0.5 : lifeRatio, a); return oArc.apply(this, arguments); };
      if (oNova) S.drawNova = function (ctx, p, t) { if (p && side(p.wid) && drawShot(ctx, p, t)) return; return oNova.apply(this, arguments); };
    }
    if (FX && FX.drawGround) { var oG = FX.drawGround; FX.drawGround = function (ctx) { oG.apply(this, arguments); drawGround(ctx); }; }
    return true;
  }
  if (!install() && global.addEventListener) global.addEventListener("DOMContentLoaded", install);
  D.gummyFx = { install: install, count: function () { return parts.length + anims.length + ground.length; } };
})(typeof window !== "undefined" ? window : this);
