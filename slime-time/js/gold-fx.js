/* Slime Time — how Gold's moves look (Dec 3). Gold's moves (gold-moves.js) are drawn here:
 *   Midas    gold leaf and gold dust, a liquid-gold ray, molten gold setting hard, a crown spinning, a gold statue
 *            dropping out of the sky, a ring of golden light, a halo of gold dust, golden bolts.
 *   Jackpot  coins everywhere: a slot reel, dice, a piggy bank bursting, a fountain of coins, gold dominoes toppling, a
 *            roulette ball, gems raining, horseshoes and clovers. When a Jackpot move rolls JACKPOT, three 7s pop up
 *            over the slime and coins shower out.
 * Like gummy-fx.js it hooks in front of sig-fx and the aura / orbit / swing / nova drawers; every other move is drawn
 * as before. Cosmetic only. */
(function (global) {
  "use strict";
  var D = global.DBH; if (!D) return;
  var TAU = Math.PI * 2, parts = [], anims = [], ground = [], groundAt = -1, clock = 0, CAP = 800;
  function side(id) { return id && D.GOLD_MOVES && D.GOLD_MOVES.side[id]; }
  function K() { return D.attackFx && D.attackFx._k; }
  function low() { return !!D.reducedFx; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function ease(u) { return u * u * (3 - 2 * u); }
  var GOLD = ["#5a2c04", "#9a5a0c", "#d89a1c", "#ffc832", "#ffe68a", "#fffbe0"];
  var GEMS = ["#ff4a6a", "#4ac0ff", "#5ae07a", "#c070ff", "#ffffff"];
  function flash(x, y, r, col, life) { var k = K(); if (k) k.add("flash", x, y, 0, 0, life || 0.12, r, col, { add: true }); }
  function add(o) { if (parts.length >= (low() ? 200 : CAP)) parts.shift(); o.t = 0; parts.push(o); return o; }

  /* ---------- little pixel things ---------- */
  var cache = {};
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  var ART = {
    crown: ["k.k.k.k.k", "kyk.kyk.k", "kyyyyyyyk", "kYrYyYbYk", "kyyyyyyyk", ".kkkkkkk."],
    statue: ["...kkk...", "..kYyyk..", ".kYwyykk.", ".kyywyyk.", "kYyyyyyyk", "kyyyyyyyk", "kyyyyyyok", ".kooooook", "kkkkkkkkk", "kyyyyyyyk", "kkkkkkkkk"],
    die: ["kkkkkkk", "kwwwwwk", "kwkwwwk", "kwwkwwk", "kwwwkwk", "kwwwwwk", "kkkkkkk"],
    domino: ["kkkkk", "kykyk", "kyyyk", "kykyk", "kkkkk", "kyyyk", "kykyk", "kyyyk", "kkkkk"],
    piggy: ["..kk....kk.", ".kyyk..kyk.", "kkyyyyyyyykk", "kyYyyyyyyyyk", "kyyykyyyyyrk", "kyyyyyyyyyyk", ".kyyyyyyyyk.", "..kk....kk.."],
    reel: ["kkkkkkk", "kwwwwwk", "kwrrrwk", "kwwwrwk", "kwwrwwk", "kwwrwwk", "kwwwwwk", "kkkkkkk"],
    shoe: [".kkkkk.", "kyYyyyk", "kyk.kyk", "kyk.kyk", "kyk.kyk", "kk...kk"],
    clover: [".gg.gg.", "gGggGgg", "gggggg.", ".gggggg", "gGggGgg", ".gg.gg.", "...g...", "...g..."],
    seven: ["rrrrr", "....r", "...r.", "..r..", ".r...", ".r..."],
    cherry: ["...gg", "..g..", ".g.g.", "rr.rr", "rRrrR", "rrrrr", ".r.r."],
    bell: ["..y..", ".yYy.", ".yYy.", "yyYyy", "yyyyy", "kkkkk", "..o.."],
    skull: [".www.", "wwwww", "wkwkw", "wwwww", ".w.w."],
    coinS: [".yyy.", "yYyyo", "yyyyo", "yyyyo", ".ooo."]
  };
  var COLS = { k: "#2a1404", y: "#ffc832", Y: "#fff0a0", o: "#b07010", w: "#ffffff", r: "#e02a3a", R: "#ff8a9a", b: "#4ac0ff", g: "#3ab04a", G: "#8ae07a" };
  var SYM = { seven: "seven", cherry: "cherry", bell: "bell", coin: "coinS", skull: "skull" };
  function spr(name) {
    if (cache[name]) return cache[name];
    var rows = ART[name], h = rows.length, w = 0, c, g, x, y; rows.forEach(function (r) { w = Math.max(w, r.length); });
    c = canvas(w, h); g = c.getContext("2d");
    for (y = 0; y < h; y++) for (x = 0; x < rows[y].length; x++) if (COLS[rows[y][x]]) { g.fillStyle = COLS[rows[y][x]]; g.fillRect(x, y, 1, 1); }
    return (cache[name] = c);
  }
  function blit(ctx, c, x, y, rot, sc, alpha, sx) {
    sc = (sc || 1) * 2; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot); if (sx != null) ctx.scale(sx, 1);
    ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, -c.width * sc / 2, -c.height * sc / 2, c.width * sc, c.height * sc); ctx.restore();
  }
  /* a coin, turning: spin is its turn (0 face-on, at PI/2 edge-on) */
  function coin(ctx, x, y, r, spin, alpha) {
    var sx = Math.max(0.15, Math.abs(Math.cos(spin))), w = Math.max(1, r * sx);
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = GOLD[0]; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w + 1, r + 1, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = GOLD[2]; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w, r, 0, 0, TAU); ctx.fill();
    if (sx > 0.4) { ctx.fillStyle = GOLD[3]; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w * 0.65, r * 0.65, 0, 0, TAU); ctx.fill(); ctx.fillStyle = GOLD[5]; ctx.fillRect(Math.round(x - w * 0.4), Math.round(y - r * 0.5), 2, 2); }
    else { ctx.fillStyle = GOLD[4]; ctx.fillRect(Math.round(x - 0.5), Math.round(y - r), 1, Math.round(r * 2)); }
    ctx.restore();
  }

  /* ---------- particles ---------- */
  function coins(n, x, y, ang, cone, s0, s1) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var a = ang + rnd(-cone, cone), s = rnd(s0, s1); add({ k: "coin", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rnd(0.7, 1.2), grav: 620, r: rnd(2.5, 4), spin: rnd(0, 6), sp: rnd(10, 22), floor: y + rnd(6, 16) }); }
  }
  function dust(n, x, y, r, col) {
    if (low()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) add({ k: "dust", x: x + rnd(-r, r), y: y + rnd(-r, r * 0.6), vx: rnd(-12, 12), vy: -rnd(10, 40), max: rnd(0.4, 0.9), col: col || pick([GOLD[3], GOLD[4], GOLD[5]]) });
  }
  function leaves(n, x, y, r) {
    for (var i = 0; i < n; i++) add({ k: "leaf", x: x + rnd(-r, r), y: y + rnd(-r, 0), vx: rnd(-30, 30), vy: -rnd(20, 60), max: rnd(0.8, 1.3), rot: rnd(0, TAU), spin: rnd(-6, 6), grav: 60 });
  }
  function gems(n, x, y, ang, cone, s0, s1) {
    for (var i = 0; i < n; i++) { var a = ang + rnd(-cone, cone), s = rnd(s0, s1); add({ k: "gem", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rnd(0.7, 1.1), grav: 600, col: pick(GEMS), floor: y + rnd(6, 14) }); }
  }
  function twinkles(n, x, y, r, col) { for (var i = 0; i < n; i++) add({ k: "tw", x: x + rnd(-r, r), y: y + rnd(-r, r * 0.6), vx: 0, vy: -rnd(6, 20), max: rnd(0.35, 0.7), col: col || pick(["#ffffff", "#fff2a0", "#a8e8ff"]) }); }
  function ring(x, y, r0, r1, life, col, w, sq) { return add({ k: "ring", x: x, y: y, r0: r0, r1: r1, max: life, col: col, w: w || 3, sq: sq == null ? 0.55 : sq }); }
  function puddle(x, y, r, life) { ground.push({ x: x, y: y, r: r, t: 0, max: life || 2.4, seed: Math.random() * 9 }); if (ground.length > 40) ground.shift(); }

  /* ---------- the moves ---------- */
  function cast(e, sd) { var a = e.a || 0, x = e.x + Math.cos(a) * 8, y = e.y + Math.sin(a) * 8; if (sd === "jackpot") coins(1, x, y, a - 0.6, 0.4, 40, 90); else dust(2, x, y, 4); }
  function hit(e, sd) {
    var a = e.a || 0;
    if (sd === "jackpot") { coins(4, e.x, e.y, -Math.PI / 2, 1.2, 80, 170); flash(e.x, e.y, 12, "#ffe68a", 0.08); if (e.w === "slotSpin") add({ k: "bit", img: spr("reel"), x: e.x, y: e.y, vx: rnd(-60, 60), vy: -rnd(120, 180), max: 0.8, grav: 640, rot: 0, spin: rnd(-8, 8), sc: 0.7, floor: e.y + 10 }); }
    else { dust(6, e.x, e.y, 6); ring(e.x, e.y, 2, 14, 0.22, "#ffe68a", 2, 1); flash(e.x, e.y, 14, "#ffd24a", 0.08); }
  }
  function burst(e) {
    var x = e.x, y = e.y, R = e.r || 60, i;
    if (e.w === "royalDecree") { flash(x, y, R * 1.2, "#ffd24a", 0.18); ring(x, y + 4, R * 0.2, R * 1.25, 0.45, "#ffe68a", 6); ring(x, y + 4, R * 0.1, R * 0.9, 0.35, "#ffffff", 2); dust(18, x, y, R * 0.6); leaves(8, x, y, R * 0.5); }
    else if (e.w === "slotMachine") { flash(x, y, R * 0.8, "#fff0a0", 0.1); coins(8, x, y, -Math.PI / 2, Math.PI, 120, 260); ring(x, y + 4, R * 0.2, R, 0.3, "#ffe68a", 4); } else { coins(8, x, y, -Math.PI / 2, 1.4, 100, 220); ring(x, y + 4, R * 0.2, R, 0.3, "#ffe68a", 4); }
  }
  function drop(e) {
    if (e.w === "statueDrop") anims.push({ k: "statue", x: e.x, y: e.y, t: 0, max: e.t || 0.42, r: e.r || 40 });
    else if (e.w === "bigInvestment") { for (var i = 0; i < (low() ? 3 : 8); i++) anims.push({ k: "gemfall", x: e.x + rnd(-1, 1) * (e.r || 40) * 0.8, y: e.y + rnd(-6, 8), t: -i * 0.04, max: (e.t || 0.42) * rnd(0.8, 1.1), col: pick(GEMS) }); }
  }
  function landed(A) {
    if (A.k === "statue") {
      flash(A.x, A.y - 10, A.r, "#ffe68a", 0.16); ring(A.x, A.y + 3, A.r * 0.2, A.r * 1.4, 0.4, "#ffd24a", 5);
      dust(14, A.x, A.y, A.r * 0.6); anims.push({ k: "statueSit", x: A.x, y: A.y, t: 0, max: 0.8 });
      for (var i = 0; i < (low() ? 4 : 10); i++) add({ k: "shard", x: A.x + rnd(-8, 8), y: A.y - rnd(4, 20), vx: rnd(-140, 140), vy: -rnd(60, 220), max: rnd(0.6, 1), grav: 700, floor: A.y + rnd(4, 12), col: pick(GOLD.slice(2, 5)) });
    } else if (A.k === "gemfall") { gems(3, A.x, A.y, -Math.PI / 2, 1, 60, 140); twinkles(2, A.x, A.y - 4, 6); ring(A.x, A.y + 2, 2, 18, 0.2, "#ffffff", 2); }
  }
  function beam(e) { if (e.w === "coinRush") anims.push({ k: "rush", x: e.x, y: e.y, a: e.a || 0, len: e.len || 150, wd: Math.max(16, (e.wd || 18) * 1.1), t: 0, max: 0.45, seed: Math.random() * 9 }); }
  function chain(e) { if (e.pts && e.pts.length >= 4) anims.push({ k: "dice", pts: e.pts, t: 0, max: 0.6, done: 0 }); }
  function boom(e) {
    var x = e.x, y = e.y, R = e.r || 40;
    if (e.w === "piggyBank") { flash(x, y, R, "#ffe68a", 0.12); coins(16, x, y, -Math.PI / 2, 1.3, 100, 260); for (var i = 0; i < 6; i++) add({ k: "shard", x: x, y: y - 6, vx: rnd(-120, 120), vy: -rnd(80, 200), max: 0.8, grav: 700, floor: y + 8, col: pick(["#ffb0c0", "#ff8aa0", "#ffd24a"]) }); }
    else if (e.w === "moltenPour") { puddle(x, y + 3, R * 0.8, 2.6); dust(8, x, y, R * 0.4); ring(x, y + 3, 4, R * 1.1, 0.3, "#ffc832", 3); flash(x, y, R * 0.8, "#ffc832", 0.1); }
    else if (e.w === "dominoRun") { anims.push({ k: "domino", x: x, y: y, t: 0, max: 0.55, a: e.a || 0 }); coins(2, x, y, -Math.PI / 2, 0.8, 60, 120); }
    else if (e.w === "coinFountain") { flash(x, y, R * 1.2, "#fff0a0", 0.16); ring(x, y + 4, R * 0.2, R * 1.3, 0.35, "#ffe68a", 6); coins(26, x, y, -Math.PI / 2, 0.9, 180, 380); }
    else if (e.w === "statueDrop" || e.w === "bigInvestment") { /* drawn as they land */ }
    else { coins(5, x, y, -Math.PI / 2, 1.2, 80, 200); }
  }
  function jackpot(e) {
    /* JACKPOT: three 7s pop up big over the slime, a flash, coins shower out (from the Slot Machine: JACKPOT! across
     * the screen and coins raining everywhere) */
    if (!e.noSevens) anims.push({ k: "777", x: e.x, y: e.y - (e.h || 36) - 12, t: 0, max: 1.2, big: e.big ? 1 : 0 });   /* the slot machine shows its own 7s */
    flash(e.x, e.y - 20, e.big ? 300 : 120, "#fff0a0", 0.22); coins(e.big ? 40 : 22, e.x, e.y - 20, -Math.PI / 2, 1.3, 180, 380); twinkles(12, e.x, e.y - 50, 40);
    if (e.big) anims.push({ k: "banner", x: e.x, y: e.y - (e.h || 44) - 120, t: 0, max: 1.8, text: "JACKPOT!" });
  }
  function rain(on, x, y) {
    /* a win rains coins down all over the screen round the slime */
    if (!on) return;
    for (var i = 0; i < (low() ? 16 : 60); i++) add({ k: "coin", x: x + rnd(-480, 480), y: y - rnd(260, 420), vx: rnd(-20, 20), vy: rnd(80, 220), max: rnd(1.2, 1.8), grav: 420, r: rnd(3, 5), spin: rnd(0, 6), sp: rnd(10, 22), floor: y + rnd(-120, 140) });
  }
  function slots(e) {
    /* the reels over the slime stop one by one on what it rolled, then the payoff */
    anims.push({ k: "reels", x: e.x, y: e.y - (e.h || 44) - 26, base: (e.h || 44) + 26, t: 0, max: 1.6, reels: e.reels || ["seven", "cherry", "bell"], hit: e.hit, done: 0 });
  }
  function payoff(A) {
    var x = A.x, y = A.y + A.base;
    if (A.hit) { flash(x, y - 60, 900, A.hit === "skull" ? "#5a0018" : "#ffd860", 0.16); rain(A.hit === "skull" ? 0 : 1, x, y); }
    if (A.hit === "seven") { jackpot({ x: x, y: y, h: A.base - 18, big: 1, noSevens: 1 }); }
    else if (A.hit === "cherry") { for (var i = 0; i < 8; i++) add({ k: "heart", x: x + rnd(-14, 14), y: y - rnd(4, 24), vx: rnd(-12, 12), vy: -rnd(30, 70), max: rnd(0.8, 1.2) }); ring(x, y + 4, 6, 50, 0.5, "#ff8a9a", 3); twinkles(6, x, y - 10, 16, "#ffd0dc"); }
    else if (A.hit === "bell") { flash(x, y - 10, 140, "#fff2a0", 0.25); ring(x, y + 4, 10, 420, 0.6, "#a8e8ff", 4, 0.55); ring(x, y + 4, 10, 300, 0.5, "#fff2a0", 3, 0.55); twinkles(14, x, y - 20, 60); }
    else if (A.hit === "coin") { for (var j = 0; j < (low() ? 10 : 30); j++) { var a = rnd(0, TAU), d = rnd(60, 160); add({ k: "coin", x: x + Math.cos(a) * d, y: y - 10 + Math.sin(a) * d * 0.6, vx: -Math.cos(a) * d * 2.2, vy: -Math.sin(a) * d * 1.3, max: 0.45, r: rnd(2.5, 4), spin: rnd(0, 6), sp: 20 }); } flash(x, y - 10, 40, "#ffe68a", 0.3); }
    else if (A.hit === "skull") { anims.push({ k: "bust", x: x, y: y, t: 0, max: 0.7 }); flash(x, y - 10, 900, "#5a0018", 0.25); ring(x, y + 4, 10, 760, 0.55, "#ff4a6a", 6, 0.55); for (var s = 0; s < 6; s++) add({ k: "bit", img: spr("skull"), x: x + rnd(-30, 30), y: y - rnd(10, 40), vx: rnd(-160, 160), vy: -rnd(60, 200), max: 0.9, grav: 500, rot: 0, spin: rnd(-6, 6), sc: 1, floor: y + rnd(4, 14) }); }
  }
  function invest(e) {
    /* coins pour out of the slime and arc over into the target; how many shows how much it sank */
    var n = Math.min(low() ? 8 : 40, 3 + Math.round(Math.sqrt(e.sunk || 0) * 3)), i;
    for (i = 0; i < n; i++) anims.push({ k: "fling", x0: e.x, y0: e.y - 10, x1: e.tx + rnd(-10, 10), y1: e.ty + rnd(-6, 6), t: -i * 0.012, max: 0.38, h: rnd(40, 90) });
    if (e.crit) anims.push({ k: "crit", x: e.tx, y: e.ty - 40, t: -0.35, max: 0.9 });
    if (e.shower) anims.push({ k: "showerGo", x: e.tx, y: e.ty, t: -0.4, max: 0.01 });
  }
  function event(e) {
    var sd = side(e.w);
    if (e.k === "slots") slots(e); else if (e.k === "invest") invest(e);
    else if (e.k === "jackpot") jackpot(e);
    else if (e.k === "goldTurn") {          /* Dec 3: picked its side (gold-line.js): a burst as it turns */
      if (e.side === "jackpot") { coins(26, e.x, e.y - 12, -Math.PI / 2, 1.5, 120, 300); twinkles(8, e.x, e.y - 20, 30); }
      else { dust(18, e.x, e.y - 12, 26); twinkles(10, e.x, e.y - 24, 34); }
    }
    else if (e.k === "cast") cast(e, sd); else if (e.k === "hit") hit(e, sd); else if (e.k === "burst") burst(e);
    else if (e.k === "drop") drop(e); else if (e.k === "beam") beam(e); else if (e.k === "chain") chain(e); else if (e.k === "boom") boom(e);
    else if (e.k === "slam") { if (sd === "jackpot") coins(3, e.x, e.y, e.a || 0, 0.5, 60, 140); else dust(4, e.x, e.y, 6); }
    else if (e.k === "slash") { dust(6, e.x, e.y, 8); leaves(2, e.x, e.y, 6); }
    else if (e.k === "tick") { if (sd === "jackpot") twinkles(1, e.x, e.y, 8); else dust(1, e.x, e.y, 8); }
    return true;
  }

  /* ---------- in flight, and the always-on ones ---------- */
  function every(p, key, gap, t) { var k = "_g" + key; if (p[k] == null) p[k] = t; if (t - p[k] >= gap) { p[k] = t; return true; } return false; }
  function drawShot(ctx, p, t) {
    var id = p.wid, a = Math.atan2(p.vy, p.vx); t = t || 0;
    if (id === "coinFlick") { coin(ctx, p.x, p.y, 5, t * 18); if (every(p, "s", 0.08, t)) dust(1, p.x, p.y, 2); }
    else if (id === "slotSpin") { blit(ctx, spr("reel"), p.x, p.y, t * 10, 0.9, 1); if (every(p, "s", 0.07, t)) coins(1, p.x, p.y, a + Math.PI, 0.5, 20, 60); }
    else if (id === "scepterBolts") {          /* a golden bolt: a diamond-shaped head and a fading trail of gold */
      ctx.save(); for (var q = 1; q <= 4; q++) { ctx.globalAlpha = 0.5 - q * 0.1; ctx.fillStyle = GOLD[3]; ctx.fillRect(Math.round(p.x - p.vx * 0.015 * q) - 2, Math.round(p.y - p.vy * 0.015 * q) - 2, 4, 4); } ctx.restore();
      ctx.save(); ctx.translate(Math.round(p.x), Math.round(p.y)); ctx.rotate(a + Math.PI / 4); ctx.fillStyle = GOLD[0]; ctx.fillRect(-5, -5, 10, 10); ctx.fillStyle = GOLD[3]; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = GOLD[5]; ctx.fillRect(-3, -3, 3, 3); ctx.restore(); }
    else if (id === "crownToss") { blit(ctx, spr("crown"), p.x, p.y, t * 12, 1.7, 1); if (every(p, "s", 0.06, t)) dust(1, p.x, p.y, 4); }
    else if (id === "moltenPour") { var sq = 1 + Math.sin(t * 6) * 0.08; ctx.fillStyle = GOLD[1]; ctx.beginPath(); ctx.ellipse(Math.round(p.x), Math.round(p.y), 9 * sq, 4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = GOLD[3]; ctx.beginPath(); ctx.ellipse(Math.round(p.x), Math.round(p.y - 1), 7 * sq, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = GOLD[5]; ctx.fillRect(Math.round(p.x - 4), Math.round(p.y - 2), 3, 1); }
    else if (id === "piggyBank") { blit(ctx, spr("piggy"), p.x, p.y - 4 - Math.abs(Math.sin(t * 5)) * 2, 0, 0.9, 1); }
    else if (id === "coinFountain") { blit(ctx, spr("piggy"), p.x, p.y, t * 5, 1.2, 1); if (every(p, "c", 0.05, t)) coins(1, p.x, p.y, -Math.PI / 2, 1, 40, 90); }
    else return false;
    return true;
  }
  function drawOrbit(ctx, x, y, size, t, def) {
    if (def.id === "goldLeaf") { for (var i = 0; i < 4; i++) { var a = t * 4 + i * 1.57, fl = Math.cos(t * 9 + i * 2); ctx.save(); ctx.translate(Math.round(x + Math.cos(a) * 7), Math.round(y + Math.sin(a) * 4)); ctx.rotate(a * 1.5); ctx.scale(Math.max(0.25, Math.abs(fl)), 1); ctx.fillStyle = GOLD[0]; ctx.fillRect(-6, -4, 12, 8); ctx.fillStyle = fl > 0 ? GOLD[4] : GOLD[2]; ctx.fillRect(-5, -3, 10, 6); ctx.fillStyle = GOLD[5]; ctx.fillRect(-4, -2, 3, 2); ctx.restore(); } }
    else if (def.id === "rouletteSpin") { ctx.fillStyle = "#2a1404"; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), 5, 0, TAU); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), 4, 0, TAU); ctx.fill(); ctx.fillStyle = "#c8c8d0"; ctx.fillRect(Math.round(x), Math.round(y), 3, 3); ctx.fillStyle = "#fff"; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 2, 2); }
    else return false;
    return true;
  }
  function drawAura(ctx, x, y, R, t, def) {
    var i, a, px, py;
    if (def.id === "gildedHalo") {
      var k = K(); if (k) k.glow(ctx, x, y, R * 1.1, R * 0.75, "#ffd24a", 0.2);
      for (i = 0; i < 24; i++) { a = i / 24 * TAU + t * 0.8; px = x + Math.cos(a) * R; py = y + Math.sin(a) * R * 0.62; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5 + i); ctx.fillStyle = i % 3 ? GOLD[4] : GOLD[5]; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); if (i % 6 === 0) { ctx.fillRect(Math.round(px) - 3, Math.round(py), 7, 1); ctx.fillRect(Math.round(px), Math.round(py) - 3, 1, 7); } }
      for (i = 0; i < 12; i++) { a = -i / 12 * TAU + t * 1.3; px = x + Math.cos(a) * R * 0.6; py = y + Math.sin(a) * R * 0.37; ctx.globalAlpha = 0.7; ctx.fillStyle = GOLD[3]; ctx.fillRect(Math.round(px), Math.round(py), 2, 2); }
      ctx.globalAlpha = 1; if (Math.random() < 0.3) dust(1, x + rnd(-R, R), y + rnd(-R, R) * 0.6, 4);
    } else if (def.id === "luckyCharm") {
      for (i = 0; i < 8; i++) { a = i / 8 * TAU - t * 1.6; px = x + Math.cos(a) * R; py = y + Math.sin(a) * R * 0.62; var nm = ["shoe", "clover"][i % 2]; if (i % 4 === 2) coin(ctx, px, py - 4, 4, t * 8 + i); else blit(ctx, spr(nm), px, py - 4, Math.sin(t * 3 + i) * 0.3, 0.8, 0.95); }
      if (Math.random() < 0.25) twinkles(1, x + rnd(-R, R), y + rnd(-R, R) * 0.6, 4);
    } else return false;
    return true;
  }
  function drawSwing(ctx, x, y, ang, range, u, a) {
    /* Midas Touch: a sweep of liquid gold light, gold dust shed off its edge */
    var q = 1 - u, arc = (a.arc || 1.3), lead = -arc / 2 + arc * Math.min(1, q * 2.2 + 0.2), tail = -arc / 2 + arc * Math.max(0, q * 1.6 - 0.5), n = 16, i, s, aa, px, py;
    if (!a._g) { a._g = 1; dust(6, x + Math.cos(ang) * range, y + Math.sin(ang) * range, 10); }
    for (i = 0; i <= n; i++) {
      s = i / n; aa = ang + tail + (lead - tail) * s;
      for (var r = range * 0.55; r <= range; r += 3) { px = x + Math.cos(aa) * r; py = y + Math.sin(aa) * r; ctx.fillStyle = r > range - 4 ? GOLD[5] : (i % 2 ? GOLD[3] : GOLD[4]); ctx.globalAlpha = 0.5 + 0.5 * s; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- timed effects ---------- */
  function update(dt) {
    clock += dt;
    var i, p, A;
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.t += dt;
      if (p.t >= p.max) { if (p.rush && !low() && Math.random() < 0.35) coins(1, p.x, p.y, p.ea + rnd(-0.9, 0.9) - 0.4, 0.3, 80, 200); parts.splice(i, 1); continue; }
      if (p.grav) p.vy += p.grav * dt;
      if (p.k === "leaf") { p.vx *= Math.max(0, 1 - 1.5 * dt); p.x += Math.sin(clock * 6 + p.rot) * 10 * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.spin != null && p.k !== "coin") p.rot += p.spin * dt;
      if (p.k === "coin") p.spin += p.sp * dt;
      if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.6; if (p.sp) p.sp *= 0.6; }
    }
    for (i = ground.length - 1; i >= 0; i--) { ground[i].t += dt; if (ground[i].t >= ground[i].max) ground.splice(i, 1); }
    for (i = anims.length - 1; i >= 0; i--) {
      A = anims[i]; A.t += dt;
      if (A.k === "rush" && A.t < A.max * 0.75) {       /* Coin Torrent: coins pour out the slime's front along the line, spraying off the far end */
        var ca = Math.cos(A.a), sa = Math.sin(A.a), nn = low() ? 2 : 5;
        for (var q = 0; q < nn; q++) { var sp = rnd(520, 760), off = rnd(-1, 1) * A.wd * 0.35;
          add({ k: "coin", x: A.x + ca * 6 - sa * off, y: A.y + sa * 6 + ca * off, vx: ca * sp + rnd(-20, 20), vy: sa * sp + rnd(-20, 20), max: A.len / sp, r: rnd(2.5, 4), spin: rnd(0, 6), sp: rnd(16, 28), rush: 1, ex: A.x + ca * A.len, ey: A.y + sa * A.len, ea: A.a }); }
      }
      if (A.k === "reels") { var stops = A.t > 0.35 ? (A.t > 0.55 ? (A.t > 0.75 ? 3 : 2) : 1) : 0; if (stops > A.done) { A.done = stops; coins(1, A.x - 15 + (stops - 1) * 15, A.y, -Math.PI / 2, 0.6, 40, 90); if (stops === 3 && A.hit) payoff(A); } }
      if (A.t >= A.max) { anims.splice(i, 1); landed(A); if (A.k === "showerGo") { for (var cs = 0; cs < (low() ? 8 : 26); cs++) { var ca2 = rnd(0, TAU), cd = rnd(20, 220); anims.push({ k: "fling", x0: A.x, y0: A.y - 30, x1: A.x + Math.cos(ca2) * cd, y1: A.y + Math.sin(ca2) * cd * 0.6, t: -rnd(0, 0.15), max: 0.45, h: rnd(40, 100) }); } } if (A.k === "fling") { coins(1, A.x1, A.y1, -Math.PI / 2, 1, 30, 80); if (Math.random() < 0.3) twinkles(1, A.x1, A.y1 - 4, 4); } }
    }
  }
  function drawGround(ctx) {
    groundAt = clock; if (!ground.length) return;
    ctx.save();
    for (var i = 0; i < ground.length; i++) {
      var G = ground[i], u = G.t / G.max, s = G.r * (0.6 + 0.4 * Math.min(1, G.t * 4)), hot = Math.max(0, 1 - G.t * 1.2);
      ctx.globalAlpha = Math.min(1, (1 - u) * 2) * 0.85;
      ctx.fillStyle = GOLD[1]; ctx.beginPath(); ctx.ellipse(Math.round(G.x), Math.round(G.y), Math.round(s), Math.round(s * 0.4), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = hot > 0.3 ? "#ffb020" : GOLD[3]; ctx.beginPath(); ctx.ellipse(Math.round(G.x - s * 0.1), Math.round(G.y - s * 0.04), Math.round(s * 0.75), Math.round(s * 0.28), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = GOLD[5]; ctx.fillRect(Math.round(G.x - s * 0.4), Math.round(G.y - s * 0.12), Math.round(s * 0.3), 1);
    }
    ctx.restore();
  }
  function draw(ctx) {
    var i, p, A, u, j;
    if (groundAt < clock - 0.0001) drawGround(ctx);
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (i = 0; i < anims.length; i++) {
      A = anims[i]; if (A.t < 0) continue; u = Math.min(1, A.t / A.max);
      if (A.k === "statue") { var h = 150 * (1 - u * u); ctx.globalAlpha = 0.35; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(A.x, A.y + 3, 14 * u + 3, 4 * u + 1, 0, 0, TAU); ctx.fill(); blit(ctx, spr("statue"), A.x, A.y - 12 - h, 0, 2, 1); }
      else if (A.k === "statueSit") { blit(ctx, spr("statue"), A.x, A.y - 12 + u * u * 6, 0, 2, 1 - u * u); }
      else if (A.k === "gemfall") { var gh = 200 * (1 - u * u); ctx.globalAlpha = 1; ctx.fillStyle = "#2a1404"; ctx.fillRect(Math.round(A.x) - 3, Math.round(A.y - gh) - 3, 7, 7); ctx.fillStyle = A.col; ctx.fillRect(Math.round(A.x) - 2, Math.round(A.y - gh) - 2, 5, 5); ctx.fillStyle = "#fff"; ctx.fillRect(Math.round(A.x) - 1, Math.round(A.y - gh) - 1, 2, 2); }
      else if (A.k === "rush") {          /* a warm glow under the coin stream as it pours */
        var rl = A.len * Math.min(1, A.t / 0.07), fd = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(A.a); ctx.globalAlpha = 0.28 * fd; ctx.fillStyle = GOLD[3]; ctx.fillRect(0, Math.round(-A.wd * 0.4), Math.round(rl), Math.round(A.wd * 0.8)); ctx.globalAlpha = 0.4 * fd; ctx.fillStyle = GOLD[5]; ctx.fillRect(0, -1, Math.round(rl), 2); ctx.restore(); ctx.globalAlpha = 1;
      }
      else if (A.k === "ray") {
        var reach = A.len * Math.min(1, A.t / 0.07), fade = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
        ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(A.a);
        for (j = 0; j < reach; j += 4) { var wob = Math.sin(j * 0.12 - A.t * 26 + A.seed) * 1.5, ww = A.wd * fade * (0.5 + 0.5 * Math.min(1, j / 30));
          ctx.globalAlpha = 0.95; ctx.fillStyle = GOLD[2]; ctx.fillRect(j, Math.round(-ww / 2 + wob), 4, Math.round(ww)); ctx.fillStyle = GOLD[3]; ctx.fillRect(j, Math.round(-ww / 2 + wob + 1), 4, Math.round(ww - 2));
          ctx.fillStyle = GOLD[5]; ctx.fillRect(j, Math.round(-ww * 0.15 + wob), 4, Math.max(1, Math.round(ww * 0.3))); }
        ctx.restore();
      } else if (A.k === "dice") {
        var segs = A.pts.length / 2 - 1, f = Math.min(segs - 0.001, u * segs * 1.4), si = Math.floor(f), sf = f - si;
        var x0 = A.pts[si * 2], y0 = A.pts[si * 2 + 1], x1 = A.pts[si * 2 + 2], y1 = A.pts[si * 2 + 3];
        var dx = x0 + (x1 - x0) * sf, dy = y0 + (y1 - y0) * sf - Math.sin(sf * Math.PI) * 24;
        ctx.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1;
        blit(ctx, spr("die"), dx - 6, dy, A.t * 14, 1, null); blit(ctx, spr("die"), dx + 6, dy - 4, -A.t * 12, 1, null);
        if (A.done < si + 1) { A.done = si + 1; coins(3, x0, y0, -Math.PI / 2, 1, 60, 140); }
        ctx.globalAlpha = 1;
      } else if (A.k === "domino") {
        var fall = Math.min(1, u * 2.2), ang = A.a + Math.PI / 2 * fall * (Math.cos(A.a) >= 0 ? 1 : -1) * 0.9;
        blit(ctx, spr("domino"), A.x, A.y - 9 + fall * 6, fall * 1.4 * (Math.cos(A.a) >= 0 ? 1 : -1), 1.1, u > 0.8 ? (1 - u) / 0.2 : 1);
      } else if (A.k === "reels") {
        /* a little slot machine over the slime: three windows, each spinning until it stops on what was rolled */
        ctx.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1;
        /* Dec 3 (Isaac: "a little bit bigger... hovering above the head... a little wider and... more lavish, like
         * it's from a casino"): a red-and-gold cabinet, a crest on top, chasing marquee lights, three wide reels
         * under glass, a gold lever with a red ball; it bobs gently over the slime's head. */
        var win = A.hit && A.done === 3, glow = win ? 0.5 + 0.5 * Math.sin(A.t * 30) : 0, Z = 1.0, pop = Math.min(1, A.t / 0.12), bob = Math.sin(A.t * 5) * 1.5;
        ctx.save(); ctx.translate(Math.round(A.x), Math.round(A.y + bob)); ctx.scale(Z * (0.7 + 0.3 * pop), Z * (0.7 + 0.3 * pop));
        var W2 = 45, H1 = -17, H2 = 17;                      /* half width; top and bottom of the cabinet */
        /* the crest: a gold arch with a red jewel and a star */
        ctx.fillStyle = "#2a1404"; ctx.fillRect(-15, H1 - 11, 30, 11); ctx.fillRect(-11, H1 - 14, 22, 3);
        ctx.fillStyle = GOLD[3]; ctx.fillRect(-14, H1 - 10, 28, 10); ctx.fillRect(-10, H1 - 13, 20, 3);
        ctx.fillStyle = GOLD[5]; ctx.fillRect(-14, H1 - 10, 28, 1); ctx.fillStyle = "#b0101e"; ctx.fillRect(-9, H1 - 8, 18, 6);
        ctx.fillStyle = win && glow > 0.5 ? "#ffffff" : "#ffe14a"; ctx.fillRect(-1, H1 - 7, 2, 4); ctx.fillRect(-3, H1 - 6, 6, 2);
        ctx.fillStyle = "#ff4a6a"; ctx.fillRect(-1, H1 - 13, 2, 2); ctx.fillStyle = "#fff"; ctx.fillRect(-1, H1 - 13, 1, 1);
        /* the cabinet: dark outline, deep red velvet, a thick gold frame */
        ctx.fillStyle = "#2a1404"; ctx.fillRect(-W2 - 1, H1 - 1, W2 * 2 + 2, H2 - H1 + 2);
        ctx.fillStyle = "#8a0a18"; ctx.fillRect(-W2, H1, W2 * 2, H2 - H1);
        ctx.fillStyle = win ? (glow > 0.5 ? GOLD[5] : GOLD[4]) : GOLD[3]; ctx.fillRect(-W2, H1, W2 * 2, 3); ctx.fillRect(-W2, H2 - 4, W2 * 2, 4); ctx.fillRect(-W2, H1, 3, H2 - H1); ctx.fillRect(W2 - 3, H1, 3, H2 - H1);
        ctx.fillStyle = GOLD[5]; ctx.fillRect(-W2, H1, W2 * 2, 1); ctx.fillStyle = GOLD[1]; ctx.fillRect(-W2, H2 - 1, W2 * 2, 1);
        /* marquee lights chasing round the frame */
        var nl = 26, li, lp, lx, ly, per = (W2 * 4 + (H2 - H1) * 2);
        for (li = 0; li < nl; li++) {
          lp = (li / nl) * per; if (lp < W2 * 2) { lx = -W2 + 1 + lp; ly = H1 + 1; } else if (lp < W2 * 2 + (H2 - H1)) { lx = W2 - 2; ly = H1 + 1 + (lp - W2 * 2); } else if (lp < W2 * 4 + (H2 - H1)) { lx = W2 - 2 - (lp - W2 * 2 - (H2 - H1)); ly = H2 - 3; } else { lx = -W2 + 1; ly = H2 - 3 - (lp - W2 * 4 - (H2 - H1)); }
          var on = ((li + Math.floor(A.t * (win ? 22 : 10))) % 3) === 0;
          ctx.fillStyle = on ? (win ? "#ffffff" : "#fffbe0") : (win ? "#ff4a6a" : "#e0a020"); ctx.fillRect(Math.round(lx), Math.round(ly), 2, 2);
        }
        /* three wide reels under glass, with a gold rim each and a payline */
        for (j = 0; j < 3; j++) { var wx = -W2 + 9 + j * 26, wt = H1 + 8, wb = H2 - 9; ctx.fillStyle = "#2a1404"; ctx.fillRect(wx - 2, wt - 2, 24, wb - wt + 4); ctx.fillStyle = GOLD[4]; ctx.fillRect(wx - 1, wt - 1, 22, wb - wt + 2);
          ctx.fillStyle = "#fffaf0"; ctx.fillRect(wx, wt, 20, wb - wt); ctx.fillStyle = "#e8dcc8"; ctx.fillRect(wx, wt, 20, 2); ctx.fillRect(wx, wb - 2, 20, 2);
          if (A.done > j) blit(ctx, spr(SYM[A.reels[j]] || "seven"), wx + 10, (wt + wb) / 2, 0, 0.9, null);
          else { for (var sj = 0; sj < 3; sj++) { ctx.fillStyle = ["#e02a3a", "#ffc832", "#3ab04a"][(sj + j + Math.floor(A.t * 30)) % 3]; ctx.fillRect(wx + 4, wt + 1 + ((A.t * 160 + sj * 5 + j * 4) % (wb - wt - 3)), 12, 2); } }
          ctx.globalAlpha = 0.35; ctx.fillStyle = "#ffffff"; ctx.fillRect(wx + 2, wt + 1, 2, wb - wt - 2); ctx.globalAlpha = 1; }     /* the glass */
        for (j = 0; j < 4; j++) { var cxs = j % 2 ? W2 - 5 : -W2 + 3, cys = j < 2 ? H1 + 3 : H2 - 6; ctx.fillStyle = "#2a1404"; ctx.fillRect(cxs - 1, cys - 1, 4, 4); ctx.fillStyle = GOLD[5]; ctx.fillRect(cxs, cys, 2, 2); }   /* gold studs */
        ctx.fillStyle = "#c8182c"; ctx.fillRect(-W2 + 4, H1 + 4, W2 * 2 - 8, 1); ctx.fillRect(-W2 + 4, H2 - 6, W2 * 2 - 8, 1);           /* velvet sheen */
        ctx.fillStyle = win ? "#ffffff" : GOLD[5]; ctx.fillRect(-W2 + 4, -1, 3, 2); ctx.fillRect(W2 - 7, -1, 3, 2);         /* payline marks */
        /* the lever: a gold arm, a red ball, pulled down as the reels start */
        var pull = A.t < 0.3 ? Math.sin(A.t / 0.3 * Math.PI) : 0, ly2 = H1 - 6 + pull * 14;
        ctx.fillStyle = GOLD[1]; ctx.fillRect(W2 + 1, -2, 4, 5); ctx.fillStyle = GOLD[3]; ctx.fillRect(W2 + 2, Math.min(ly2, 0), 2, Math.abs(ly2) + 1);
        ctx.fillStyle = "#2a1404"; ctx.fillRect(W2, Math.round(ly2) - 4, 6, 6); ctx.fillStyle = "#e02a3a"; ctx.fillRect(W2 + 1, Math.round(ly2) - 3, 4, 4); ctx.fillStyle = "#ffb0b8"; ctx.fillRect(W2 + 1, Math.round(ly2) - 3, 1, 1);
        ctx.restore();
        ctx.globalAlpha = 1;
      } else if (A.k === "fling") {
        var fx = A.x0 + (A.x1 - A.x0) * u, fy = A.y0 + (A.y1 - A.y0) * u - Math.sin(u * Math.PI) * A.h; coin(ctx, fx, fy, 3.5, A.t * 20);
      } else if (A.k === "crit") {
        var cp = u < 0.15 ? u / 0.15 : 1, ca = u > 0.7 ? (1 - u) / 0.3 : 1;
        ctx.save(); ctx.globalAlpha = ca; ctx.font = "bold " + Math.round(14 + 8 * cp) + "px monospace"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "#2a1404"; ctx.strokeText("CRIT!", A.x, A.y - u * 14); ctx.fillStyle = "#fff0a0"; ctx.fillText("CRIT!", A.x, A.y - u * 14); ctx.restore();
      } else if (A.k === "bust") {
        ctx.globalAlpha = (1 - u) * 0.9; blit(ctx, spr("skull"), A.x, A.y - 40 - u * 20, 0, 3 * (0.8 + 0.2 * Math.sin(A.t * 20)), (1 - u)); ctx.globalAlpha = 1;
      } else if (A.k === "777") {
        var pop = u < 0.15 ? u / 0.15 : 1, rise = u * 18, al = u > 0.75 ? (1 - u) / 0.25 : 1;
        var bz = A.big ? 1.6 : 1.3;
        for (j = 0; j < 3; j++) blit(ctx, spr("seven"), A.x + (j - 1) * 11 * bz, A.y - rise + Math.sin(A.t * 10 + j) * 2, (j - 1) * 0.12, bz * (0.6 + 0.4 * pop) * (1 + 0.15 * Math.sin(A.t * 14 + j)), al);
      } else if (A.k === "banner") {
        var bp = u < 0.1 ? u / 0.1 : 1, ba = u > 0.8 ? (1 - u) / 0.2 : 1, bs = Math.round(40 + 20 * bp + 4 * Math.sin(A.t * 16));
        ctx.save(); ctx.globalAlpha = ba; ctx.font = "bold " + bs + "px monospace"; ctx.textAlign = "center"; ctx.lineWidth = 8; ctx.strokeStyle = "#2a1404"; ctx.strokeText(A.text, A.x, A.y);
        ctx.fillStyle = (Math.floor(A.t * 10) % 2) ? "#fff0a0" : "#ffc832"; ctx.fillText(A.text, A.x, A.y); ctx.restore();
      }
    }
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; u = p.t / p.max;
      if (p.k === "coin") coin(ctx, p.x, p.y, p.r, p.spin, u > 0.75 ? (1 - u) / 0.25 : 1);
      else if (p.k === "dust") { ctx.globalAlpha = Math.sin(u * Math.PI); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
      else if (p.k === "leaf") { ctx.save(); ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; ctx.translate(Math.round(p.x), Math.round(p.y)); ctx.rotate(p.rot); var sx = Math.cos(p.t * 8 + p.rot); ctx.scale(Math.max(0.2, Math.abs(sx)), 1); ctx.fillStyle = sx > 0 ? GOLD[4] : GOLD[2]; ctx.fillRect(-3, -2, 6, 4); ctx.restore(); }
      else if (p.k === "gem") { ctx.globalAlpha = u > 0.75 ? (1 - u) / 0.25 : 1; ctx.fillStyle = "#2a1404"; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 5, 5); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); ctx.fillStyle = "#fff"; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 1, 1); }
      else if (p.k === "shard") { ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; ctx.fillStyle = "#2a1404"; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 4, 4); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); }
      else if (p.k === "tw") { ctx.globalAlpha = Math.sin(u * Math.PI); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 3, 2, 6); ctx.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 1, 6, 2); }
      else if (p.k === "bit") blit(ctx, p.img, p.x, p.y, p.rot, p.sc, u > 0.7 ? (1 - u) / 0.3 : 1);
      else if (p.k === "heart") { ctx.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; ctx.fillStyle = "#2a1404"; ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 3, 9, 6); ctx.fillStyle = "#ff4a7a"; ctx.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 3, 3, 4); ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) - 3, 3, 4); ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) + 1, 5, 2); ctx.fillRect(Math.round(p.x), Math.round(p.y) + 3, 1, 1); ctx.fillStyle = "#fff"; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 1, 1); }
      else if (p.k === "ring") { var rr = p.r0 + (p.r1 - p.r0) * ease(u); ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = p.col; ctx.lineWidth = Math.max(1, Math.round(p.w * (1 - u * 0.6))); ctx.beginPath(); ctx.ellipse(Math.round(p.x), Math.round(p.y), Math.max(1, rr), Math.max(1, rr * p.sq), 0, 0, TAU); ctx.stroke(); }
    }
    ctx.restore();
  }

  /* ---------- hook in ---------- */
  function install() {
    var SF = D.sigFx, S = D.sprites, FX = D.attackFx;
    if (!SF || !SF.event || SF._gold) return false;
    SF._gold = 1;
    var oEvent = SF.event, oShot = SF.drawShot, oUpdate = SF.update, oDraw = SF.draw, oClear = SF.clear;
    SF.event = function (e, st) { if (e && (side(e.w) || e.k === "jackpot" || e.k === "slots" || e.k === "invest" || e.k === "goldTurn")) return event(e); return oEvent ? oEvent(e, st) : false; };
    SF.drawShot = function (ctx, p, t, st) { if (p && side(p.wid) && drawShot(ctx, p, t)) return true; return oShot ? oShot(ctx, p, t, st) : false; };
    SF.update = function (dt) { update(dt); if (oUpdate) oUpdate(dt); };
    SF.draw = function (ctx) { if (oDraw) oDraw(ctx); draw(ctx); };
    SF.clear = function () { parts.length = 0; anims.length = 0; ground.length = 0; if (oClear) oClear(); };
    if (S) {
      var oAura = S.drawAura, oOrb = S.drawOrbitOrb, oArc = S.drawArc, oNova = S.drawNova;
      if (oAura) S.drawAura = function (ctx, x, y, radius, color, t, def) { if (def && side(def.id) && drawAura(ctx, x, y, radius, t || 0, def)) return; return oAura.apply(this, arguments); };
      if (oOrb) S.drawOrbitOrb = function (ctx, x, y, size, color, t, def) { if (def && side(def.id) && drawOrbit(ctx, x, y, size, t || 0, def)) return; return oOrb.apply(this, arguments); };
      if (oArc) S.drawArc = function (ctx, x, y, angle, range, arc, color, lifeRatio, a) { if (a && a.wid === "midasTouch") return drawSwing(ctx, x, y, angle, range, lifeRatio == null ? 0.5 : lifeRatio, a); return oArc.apply(this, arguments); };
      if (oNova) S.drawNova = function (ctx, p, t) { if (p && side(p.wid) && drawShot(ctx, p, t)) return; return oNova.apply(this, arguments); };
    }
    if (FX && FX.drawGround) { var oG = FX.drawGround; FX.drawGround = function (ctx) { oG.apply(this, arguments); drawGround(ctx); }; }
    return true;
  }
  if (!install() && global.addEventListener) global.addEventListener("DOMContentLoaded", install);
  D.goldFx = { install: install, count: function () { return parts.length + anims.length + ground.length; } };
})(typeof window !== "undefined" ? window : this);
