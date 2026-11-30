/* Pickup art (Nov 15): the things enemies drop.
 *
 * XP gem, DigiCoins coin, meat, fish, berry and the seed packets are drawn by
 * scripts/art/make_items.py (28x28, cel-shaded, tinted outline) and loaded
 * from assets/items/pickups/. On the field each drop gets a soft shadow, a
 * glow in its own colour, a gentle bob, and gems and coins twinkle; the coin
 * turns. The green health cross is untouched. If a picture fails to load,
 * that drop falls back to the old drawing.
 */
(function (global) {
  "use strict";
  var D = (global.DBH = global.DBH || {});
  var S = D.sprites;
  if (!S || typeof document === "undefined") return;

  var CROPS = ["carrot", "cucumber", "tomato", "corn", "cabbage", "potato"];
  var FILES = { meat: ["meat"], fish: ["fish"], berry: ["berry"], xp: ["xp_0", "xp_1"], bits: ["bits_0", "bits_1", "bits_2", "bits_1"]   /* frame 4 is frame 2 again (the coin bobs back) */, wood: ["wood"], evo: ["evo"] };
  var GLOW = { meat: "#ff9a52", fish: "#5ab8ff", berry: "#ff6ac0", xp: "#4affd8", bits: "#ffd84a", wood: "#e0a060", evo: "#ffa040" };
  var CROP_GLOW = { carrot: "#f08a28", cucumber: "#5cb848", tomato: "#e83a30", corn: "#f4d040", cabbage: "#9ad860", potato: "#c8a060" };
  /* bag / shop / HUD icon names that should show the same picture */
  var ICONS = { meat: "meat", meatPack: "meat", food: "meat", fish: "fish", fishPack: "fish", berry: "berry", berryPack: "berry", bits: "bits", wood: "wood" };
  var art = {}, glows = {}, i;
  /* the rare foods spire chests hold (17z33) */
  var RARE = { sweet_nut: "#ffcf5a", protein_steak: "#ff6a5a", golden_meat: "#ffd84a", digi_seed: "#3ad8a8", evo_fruit: "#c080ff", moldy_meat: "#9ab060" };
  for (i in RARE) { FILES[i] = [i]; GLOW[i] = RARE[i]; ICONS[i] = i; ICONS[i + "Pack"] = i; }
  for (i = 0; i < CROPS.length; i++) { FILES["seed_" + CROPS[i]] = ["seed_" + CROPS[i]]; GLOW["seed_" + CROPS[i]] = CROP_GLOW[CROPS[i]]; }
  /* 17z33 (Isaac: "in Jijimon's shop only the Digi Meat looked good, the rest looked square, like Paint"): every
   * shop item gets a picture in the meat's style (scripts/art/make_items.py), in the shop, the Bag and the farm */
  var SHOP_ART = { sprintBoots: "shop_boots", ticket: "shop_ticket", gateKey: "shop_gatekey", lure: "shop_lure", map: "shop_map",
    eraser: "shop_eraser", crest: "shop_crest", digimental: "shop_digimental", dm_courage: "shop_dm_courage", dm_miracles: "shop_dm_miracles",
    dm_light: "shop_dm_light", dm_knowledge: "shop_dm_knowledge", dm_love: "shop_dm_love", dm_hope: "shop_dm_hope" };
  for (i = 0; i < CROPS.length; i++) ICONS["seed_" + CROPS[i]] = "seed_" + CROPS[i];
  for (i in SHOP_ART) { FILES[SHOP_ART[i]] = [SHOP_ART[i]]; ICONS[i] = SHOP_ART[i]; }

  function load(kind) {
    var list = FILES[kind], out = [], left = list.length;
    list.forEach(function (name, idx) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas");
        c.width = img.width; c.height = img.height;
        c.getContext("2d").drawImage(img, 0, 0);
        out[idx] = c;
        if (--left === 0) { art[kind] = out; refreshUi(); }
      };
      img.onerror = function () { console.warn("pickup-art: missing " + name); };
      img.src = "assets/items/pickups/" + name + ".png";
    });
  }

  function glowSprite(color) {
    if (glows[color]) return glows[color];
    var c = document.createElement("canvas"), g, gr, n = parseInt(color.slice(1), 16), rgb = ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255);
    c.width = c.height = 48;
    g = c.getContext("2d");
    gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, "rgba(" + rgb + ",0.7)");
    gr.addColorStop(0.5, "rgba(" + rgb + ",0.22)");
    gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 48, 48);
    glows[color] = c;
    return c;
  }

  var origPickup = S.drawPickup, origIcon = S.getIcon;

  /* ---- 17z33 (Isaac): XP as shards of data, not green jewels ----
   * "blue, white-blue glowing shards ... reminisce like data ... not entirely symmetrical ... a little smaller".
   * Six lopsided crystal splinters, painted once at 2x and drawn at half size (about 9 x 18 px against the old
   * 28 px gem): a pale lit face, a blue face, a deep blue underside, an ink line, a white edge where the light
   * catches, and a cut or two across them like a glitch in the data. On the field each one sways a little,
   * breathes a white-blue glow, and sheds tiny square bits of data that drift up and fade. */
  var SHARDS = [
    /* outline (x,y in a 24 x 44 box), the ridge from tip to foot, glitch cuts (y, from, to) */
    { p: [[13, 2], [20, 14], [19, 30], [12, 42], [5, 33], [4, 15]], ridge: [[13, 2], [11, 42]], cuts: [[21, 4, 19]] },
    { p: [[9, 3], [18, 11], [21, 26], [14, 41], [6, 36], [3, 18]], ridge: [[9, 3], [12, 40]], cuts: [[16, 4, 19], [29, 7, 20]] },
    { p: [[15, 4], [21, 19], [17, 37], [10, 42], [4, 28], [7, 12]], ridge: [[15, 4], [11, 41]], cuts: [[25, 5, 19]] },
    { p: [[11, 1], [19, 16], [17, 31], [11, 43], [4, 30], [6, 13]], ridge: [[11, 1], [12, 42]], cuts: [[13, 7, 17], [33, 5, 16]], chip: [[20, 34], [23, 38], [20, 42], [18, 38]] },
    { p: [[12, 5], [22, 15], [19, 34], [9, 41], [3, 25], [5, 12]], ridge: [[12, 5], [13, 39]], cuts: [[22, 4, 21]], chip: [[3, 36], [6, 39], [3, 43], [1, 39]] },
    { p: [[14, 2], [18, 9], [20, 28], [13, 42], [6, 35], [5, 20], [9, 9]], ridge: [[14, 2], [12, 41]], cuts: [[18, 5, 19]] }
  ];
  var shardArt = null;
  function bakeShard(def) {
    var c = document.createElement("canvas"), g = c.getContext("2d"), P = def.p, i, r0 = def.ridge[0], r1 = def.ridge[1], k;
    c.width = 26; c.height = 46;
    function path(pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var j = 1; j < pts.length; j++) g.lineTo(pts[j][0], pts[j][1]); g.closePath(); }
    g.translate(1, 1);
    /* the body: a blue face */
    path(P); g.fillStyle = "#3a9cf4"; g.fill();
    g.save(); path(P); g.clip();
    /* the lit face: everything left of the ridge */
    g.beginPath(); g.moveTo(r0[0], r0[1]); g.lineTo(r1[0], r1[1]); g.lineTo(-2, 46); g.lineTo(-2, -2); g.closePath();
    g.fillStyle = "#bdf2ff"; g.fill();
    /* the underside, in shadow */
    g.beginPath(); g.moveTo(r1[0], r1[1]); g.lineTo(26, 20); g.lineTo(26, 46); g.closePath(); g.fillStyle = "#1c5ccc"; g.fill();
    /* a softer middle band down the lit face */
    g.beginPath(); g.moveTo(r0[0], r0[1]); g.lineTo(r1[0], r1[1]); g.lineTo(r1[0] - 4, r1[1] - 6); g.lineTo(r0[0] - 3, r0[1] + 8); g.closePath(); g.fillStyle = "#86dcff"; g.fill();
    /* glitch cuts: a dark slit with the slice below it nudged sideways and lit */
    for (i = 0; i < def.cuts.length; i++) {
      k = def.cuts[i];
      g.fillStyle = "rgba(8,30,90,0.85)"; g.fillRect(k[1], k[0], k[2] - k[1], 1.5);
      g.fillStyle = "rgba(230,252,255,0.9)"; g.fillRect(k[1] + 2, k[0] + 1.5, (k[2] - k[1]) * 0.55, 1.5);
    }
    g.restore();
    /* ink line, then the white edge where the light catches, then a glint at the tip */
    path(P); g.lineJoin = "miter"; g.lineWidth = 2; g.strokeStyle = "#0b2a78"; g.stroke();
    g.beginPath(); g.moveTo(P[0][0], P[0][1] + 2); g.lineTo(P[P.length - 1][0] + 1.5, P[P.length - 1][1]); g.lineTo(P[P.length - 2][0] + 1.5, P[P.length - 2][1] - 1);
    g.lineWidth = 1.5; g.strokeStyle = "rgba(255,255,255,0.95)"; g.stroke();
    g.beginPath(); g.moveTo(r0[0], r0[1] + 2); g.lineTo(r1[0], r1[1] - 2); g.lineWidth = 1; g.strokeStyle = "rgba(255,255,255,0.45)"; g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(P[0][0] - 1, P[0][1] + 1, 2, 3);
    if (def.chip) { path(def.chip); g.fillStyle = "#8ae0ff"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#0b2a78"; g.stroke(); }
    return c;
  }
  function drawShard(ctx, x, y, t) {
    if (!shardArt) shardArt = SHARDS.map(bakeShard);
    var tt = t || 0, seed = x * 0.37 + y * 0.21, n = Math.abs(Math.floor(x * 7.3 + y * 3.1)) % shardArt.length, c = shardArt[n], low = !!D.reducedFx;
    var bob = Math.sin(tt * 4.5 + seed) * 2, cy = y - 3 + bob, sway = Math.sin(tt * 1.7 + seed * 1.3) * 0.12 + (n % 2 ? 0.18 : -0.14), pulse = 0.5 + 0.5 * Math.sin(tt * 3.2 + seed), i, u, px, py, r;
    ctx.save();
    /* shadow on the ground */
    ctx.globalAlpha = 0.22; ctx.fillStyle = "#06101c";
    ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y + 9), 5 - bob * 0.4, 2, 0, 0, Math.PI * 2); ctx.fill();
    if (!low) {
      r = 12 + pulse * 3;
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.45 + pulse * 0.2; ctx.drawImage(glowSprite("#5ab8ff"), x - r, cy - r, r * 2, r * 2);
      ctx.globalAlpha = 0.35 + pulse * 0.25; ctx.drawImage(glowSprite("#e8fbff"), x - r * 0.45, cy - r * 0.55, r * 0.9, r * 1.1);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    ctx.translate(x, cy); ctx.rotate(sway);
    ctx.drawImage(c, -c.width / 4, -c.height / 4, c.width / 2, c.height / 2);
    ctx.rotate(-sway);
    /* bits of data drifting off it */
    if (!low) {
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < 3; i++) {
        u = (tt * (0.55 + i * 0.17) + seed * 0.11 + i * 0.37) % 1;
        px = Math.round(Math.sin(seed + i * 2.1) * 6 + Math.sin(u * 6 + i) * 1.5); py = Math.round(-4 - u * 16);
        ctx.globalAlpha = (1 - u) * 0.9; ctx.fillStyle = i === 1 ? "#ffffff" : "#8ae4ff";
        ctx.fillRect(px, py, i === 2 ? 1 : 2, i === 2 ? 1 : 2);
      }
      /* now and then a glint */
      u = (tt * 0.8 + seed * 0.13) % 1;
      if (u < 0.15) {
        r = Math.round(1 + Math.sin(u / 0.15 * Math.PI) * 3);
        ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff";
        ctx.fillRect(1 - r, -7, r * 2 + 1, 1); ctx.fillRect(1, -7 - r, 1, r * 2 + 1);
      }
    }
    ctx.restore();
  }

  function drawPickup(ctx, kind, x, y, t) {
    var fr = art[kind], tt = t || 0, c, bob, seed, tw, r, low = !!D.reducedFx;
    if (kind === "xp") return drawShard(ctx, x, y, t);
    if (!fr) return origPickup ? origPickup(ctx, kind, x, y, t) : undefined;
    seed = x * 0.37 + y * 0.21;
    if (kind === "bits") c = fr[Math.floor(tt * 7 + seed) & 3];
    else if (kind === "xp") c = fr[Math.floor(tt * 2.5 + seed) & 1];
    else c = fr[0];
    bob = Math.sin(tt * 4.5 + seed) * 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    /* shadow on the ground: it stays put while the item bobs */
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = "#0a1408";
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(y + 11), 8 - bob * 0.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!low) {
      r = (kind === "xp" || kind === "bits" ? 17 : 20) + Math.sin(tt * 3 + seed) * 2;
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = kind === "xp" || kind === "bits" ? 0.55 : 0.42;
      ctx.drawImage(glowSprite(GLOW[kind] || "#ffffff"), x - r, y - 2 + bob - r, r * 2, r * 2);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - 2 + bob - c.height / 2));
    /* gems and coins catch the light now and then */
    if (!low && (kind === "xp" || kind === "bits")) {
      tw = (tt * 0.9 + seed * 0.13) % 1;
      if (tw < 0.18) {
        r = Math.round(1 + Math.sin(tw / 0.18 * Math.PI) * 3);
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(x + 4 - r), Math.round(y - 9 + bob), r * 2 + 1, 1);
        ctx.fillRect(Math.round(x + 4), Math.round(y - 9 + bob - r), 1, r * 2 + 1);
      }
    }
    ctx.restore();
  }

  function getIcon(name) {
    var k = ICONS[name];
    if (k && art[k]) return art[k][0];
    if (/^dm_/.test(name)) return getIcon("digimental");   /* a Digimental's own picture hasn't loaded: the plain one */
    return origIcon ? origIcon(name) : null;
  }

  /* repaint icons that were stamped before the pictures arrived */
  function refreshUi() {
    var nodes = document.querySelectorAll(".hud-ico"), n, name, ico, row;
    for (n = 0; n < nodes.length; n++) {
      name = (nodes[n].parentNode && nodes[n].parentNode.getAttribute("data-ico")) || "";
      ico = name && ICONS[name] && getIcon(name);
      if (ico && ico.toDataURL) nodes[n].src = ico.toDataURL();
    }
    row = document.getElementById("bag-row");
    if (row) row.dataset.sig = "";
    if (typeof D.refreshShopIcons === "function") { try { D.refreshShopIcons(); } catch (e) {} }
  }

  S.drawPickup = drawPickup;
  S.drawXpOrb = function (ctx, x, y, t) { drawPickup(ctx, "xp", x, y, t); };
  S.drawMeat = function (ctx, x, y, t) { drawPickup(ctx, "meat", x, y, t); };
  S.drawFish = function (ctx, x, y, t) { drawPickup(ctx, "fish", x, y, t); };
  S.drawBerry = function (ctx, x, y, t) { drawPickup(ctx, "berry", x, y, t); };
  S.getIcon = getIcon;
  for (var k in FILES) load(k);
  D.pickupArt = { ready: function (kind) { return kind === "xp" || !!art[kind]; }, refresh: refreshUi, drawShard: drawShard };
})(typeof window !== "undefined" ? window : this);
