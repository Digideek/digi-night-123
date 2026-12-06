/* Slime Time — official the old reference art sprites, the old reference art keeper sprites, original UI/tiles. */
(function (global) {
  "use strict";

  /* 3x baked pixels. Lighting comes from the upper-left (highlights H/W, shadows o/n/s). */
  var SCALE = 3;

  var C = {
    K: "#1a1230",
    W: "#fff8f0",
    H: "#ffe9b8",
    C: "#f0d090",
    Y: "#f0c020",
    I: "#f8e060",
    O: "#f07818",
    o: "#c05810",
    N: "#6a3818",
    n: "#3a1e10",
    E: "#2a7a30",
    R: "#e03038",
    B: "#3a88e0",
    b: "#1a4068",
    S: "#c0c8d4",
    s: "#5a6878",
    P: "#8a58c0",
    p: "#4a2868",
    M: "#f070b0",
    T: "#34c8c0",
    t: "#145860",
    L: "#b8e048",
    A: "#8a8498",
    G: "#3cb868",
    g: "#1c5840",
    D: "#d06030",
    X: "#ff6030",
    F: "#ffd080",
    U: "#6ad0ff",
    u: "#1a5888",
    Q: "#9a70e0",
    q: "#3a1860",
    Z: "#204050",
    z: "#0c2030",
    J: "#2a6a58",
    j: "#16382e",
    V: "#5a90ff",
    a: "#c87020",
    c: "#4ec8c0",
    d: "#7a5a34",
    e: "#c4a878",
    f: "#6f9a48",
    h: "#2f5422",
    i: "#4e7c34",
    k: "#3a2a1c",
    l: "#8ab058",
    m: "#4a3218",
    r: "#b08950",
    v: "#163e4c",
    w: "#2a6a72",
    x: "#9af0ea",
    y: "#c4b080"
  };

  var sheets = {};
  var icons = {};
  var tiles = {};
  var decorSheets = {};
  var itemSheets = {};
  var fontSheets = {};

  var official = {};
  var officialReady = false;
  var OFFICIAL_MANIFEST = {plub:{idle:13,walk:13,scale:1,fps:16,bodyH:54},plubar:{idle:13,walk:13,scale:1,fps:16,bodyH:64},pluboom:{idle:16,walk:13,scale:1,fps:16,bodyH:86},plubomar:{idle:13,walk:13,scale:1,fps:16,bodyH:90},volmar:{idle:19,walk:13,scale:1,fps:16,bodyH:60},nimb:{idle:13,walk:13,scale:1,fps:16,bodyH:57},nimbor:{idle:13,walk:13,scale:1,fps:16,bodyH:62},nimbaro:{idle:13,walk:13,scale:1,fps:16,bodyH:86},nimborus:{idle:13,walk:9,scale:1,fps:16,bodyH:76},belin:{idle:16,walk:13,scale:1,fps:16,bodyH:37},bolbum:{idle:13,walk:10,scale:1,fps:16,bodyH:105},plubi:{idle:13,walk:14,scale:1,fps:16,bodyH:32},plubel:{idle:13,walk:9,scale:1,fps:16,bodyH:39},nimbin:{idle:13,walk:13,scale:1,fps:16,bodyH:48},brim:{idle:19,walk:19,scale:1,fps:16,bodyH:60},bel:{idle:19,walk:13,scale:1,fps:16,bodyH:58},nimbi:{idle:13,walk:13,scale:1,fps:16,bodyH:36}};

  /* Target on-screen height in pixels vs the 40×56 keeper. Sprout / Squire stay about a third to half as tall; Knights about the keeper's height or a little shorter; Barons and up scale larger than the keeper. the old reference art natives are smaller than the old Story battle sheets, so Barons+ are scaled up rather than left at 1×. */
  /* Filled on demand from DBH.stageHeight (species-catalog.js: STAGE_SIZE and SHOW_SIZE). */
  var HEIGHT_TARGETS = {};
  var OLD_TARGETS = { plubi: 24, nimbi: 24, plubel: 26, nimbin: 26, belin: 26, plub: 54, nimb: 54, brim: 52, bel: 54, volmar: 72,
    plubar: 88, nimbor: 84, bolbum: 110, nimbaro: 100, pluboom: 108, plubomar: 112, nimborus: 108 };
  var KEEPER_NATIVE_H = 56;
  /* Story-battle native heights the SPECIES / ENEMY radii were authored against. Hitboxes scale with visual height vs these. */
  var REF_HEIGHT = {
    plubi: 33, nimbi: 24, plubel: 31, nimbin: 48, belin: 29,
    plub: 65, nimb: 79, brim: 56, bel: 63,
    volmar: 73, plubar: 117, nimbor: 102, bolbum: 113,
    nimbaro: 113, pluboom: 133, plubomar: 121, nimborus: 129
  };

  var viewW = 1280, viewH = 720;

  function setViewSize(w, h) {
    viewW = w;
    viewH = h;
  }

  function manifestScale(id) {
    return (official[id] && official[id].scale) || (OFFICIAL_MANIFEST[id] && OFFICIAL_MANIFEST[id].scale) || 1;
  }

  /* Dec 5 (Isaac: "start small and slowly, as the stages go, all the way up... the size that Nimbor is right now is
   * the final size. I want only the final guy to be that size... every size a little bit smaller on the way down"):
   * each stage has its height on screen (STAGE_H, in screen pixels; Nimbor, a Baron, stood 104 before this), and
   * every slime is drawn near its stage's height. Within a stage they still differ, but less than before
   * (STAGE_KEEP: how much of a slime's own difference from its stage's usual height it keeps). STAGE_NOW: how tall
   * each stage stood before (the middle one), measured Dec 5. A lord, a Crystal, any custom sheet is left as drawn. */
  var STAGE_H = { "Seedling I": 20, "Seedling II": 28, Knight: 42, Warden: 60, Baron: 60, King: 80, Emperor: 104, "Emperor+": 104 };
  var STAGE_NOW = { "Seedling I": 19, "Seedling II": 26, Knight: 41, Warden: 69, Baron: 99, King: 69, Emperor: 120, "Emperor+": 138 };
  var STAGE_KEEP = 0.25;
  function stageOf(id) {
    var T = global.EVO_TREE, D = global.DBH, sp = (T && T.species && T.species[id]) || (D && D.SPECIES && D.SPECIES[id]);
    return sp ? (sp.stage || sp.stageKey || null) : null;
  }
  function stageFit(id, h) {
    var A = atlasIndex[id], st, want, now;
    if (!h || (A && A.custom)) return 1;
    st = stageOf(id); want = STAGE_H[st]; now = STAGE_NOW[st];
    if (!want || !now) return 1;
    return want * Math.pow(h / now, STAGE_KEEP) / h;
  }
  function pickOfficialScale(id) {
    ensureHeight(id);
    var src = official[id] && official[id].idle && official[id].idle[0];
    var meta = OFFICIAL_MANIFEST[id] || {};
    var nativeH = (official[id] && official[id].bodyH) || meta.bodyH || (src ? src.height : 64);
    var nativeW = src ? src.width : 64;
    /* Dec 3: a sheet drawn with room round it for what sticks out (the Metal line's stacks and cogs, metal_line.py)
       is judged by its body, not its whole frame, or the phone cap below shrinks it for its empty margins */
    var A0 = atlasIndex[id]; if (A0 && A0.custom && A0.bw) nativeW = A0.bw;
    var target = HEIGHT_TARGETS[id];
    var base;
    if (target) {
      base = target / nativeH;
      /* Belin is a wide loaf; cap width so a half-height body does not outspan the keeper. */
      if (id === "belin" && nativeW * base > KEEPER_NATIVE_H * 1.15) {
        base = (KEEPER_NATIVE_H * 1.15) / nativeW;
      }
    } else {
      base = manifestScale(id) || 1;
    }
    base *= stageFit(id, nativeH * base);
    if (!src) return base;
    /* On phones, keep large forms (Bolbum, Pluboom) from swallowing the viewport. */
    if (Math.max(nativeW, nativeH) < 90) return base;
    var cap = Math.max(72, Math.floor(Math.min(viewW, viewH) * 0.32));
    var dw = nativeW * base;
    var dh = nativeH * base;
    if (dw <= cap && dh <= cap * 1.2) return base;
    var s = base * Math.min(cap / dw, (cap * 1.2) / dh);
    if (s < 0.5) s = 0.5;
    return s;
  }

  function officialScale(id) {
    return pickOfficialScale(id);
  }

  function officialNativeSize(id) {
    var src = official[id] && official[id].idle && official[id].idle[0];
    return src ? { w: src.width, h: src.height } : { w: 64, h: 64 };
  }

  function visualHeight(id) {
    var meta = OFFICIAL_MANIFEST[id] || {};
    var bodyH = (official[id] && official[id].bodyH) || meta.bodyH || officialNativeSize(id).h;
    return bodyH * pickOfficialScale(id);
  }

  /* 17z33: how wide it is drawn, so a wide, flat one (Porbi) fits a portrait side to side too */
  function visualWidth(id) {
    var meta = OFFICIAL_MANIFEST[id] || {}, A = atlasIndex[id] || null;
    var w = (official[id] && official[id].bodyW) || meta.bodyW || (A && A.w) || officialNativeSize(id).w;
    return w * pickOfficialScale(id);
  }

  function bodyRadius(id, base) {
    if (base == null || base <= 0) base = 12;
    var vis = visualHeight(id);
    var ref = REF_HEIGHT[id] || vis || 64;
    return Math.max(6, Math.round(base * vis / ref));
  }

  var bigCap = 0;      /* set while a Crowned slime is drawn: it may stand taller than anything else */
  function officialDrawScale(id, scale) {
    var base = pickOfficialScale(id);
    if (scale == null || scale <= 1.05) return base;
    var src = official[id] && official[id].idle && official[id].idle[0];
    var h = (src ? src.height : 64) * base;
    var maxH = bigCap || (scale > 1.8 ? 140 : 170);
    var mul = Math.min(scale, bigCap ? 3 : 2.2);
    if (h * mul > maxH) mul = maxH / h;
    if (bigCap && h * mul < 104) mul = 104 / h;          /* even a crowned Sprout stands tall */
    return base * mul;
  }

  function flashCanvas(src) {
    var m = makeCanvas(src.width, src.height);
    m.ctx.drawImage(src, 0, 0);
    m.ctx.globalCompositeOperation = "source-atop";
    m.ctx.fillStyle = "rgba(255, 248, 240, 0.7)";
    m.ctx.fillRect(0, 0, src.width, src.height);
    return m.canvas;
  }

  /* a sprite washed in one colour (an infected slime is purple): made once per frame image */
  var TINTS = { plague: { wash: "rgba(126, 34, 206, 0.26)", dark: "rgba(36, 0, 72, 0.14)" } };
  var tintCache = typeof Map !== "undefined" ? new Map() : null;
  function tintCanvas(src, name) {
    /* Dec 4: "plague:<type>:<id>": that slime's own infected look (js/infected-look.js) */
    if (name && name.indexOf("plague:") === 0) {
      var IL = global.DBH && global.DBH.infectedLook, bits = name.split(":");
      if (IL) return IL.frame(src, IL.variant(bits[1], +bits[2]));
      name = "plague";
    }
    var T = TINTS[name], per, out, m;
    if (!T || !tintCache || !src || !src.width) return src;
    per = tintCache.get(src);
    if (!per) { per = {}; tintCache.set(src, per); }
    out = per[name];
    if (!out) {
      m = makeCanvas(src.width, src.height);
      m.ctx.drawImage(src, 0, 0);
      m.ctx.globalCompositeOperation = "source-atop";
      m.ctx.fillStyle = T.dark; m.ctx.fillRect(0, 0, src.width, src.height);
      m.ctx.fillStyle = T.wash; m.ctx.fillRect(0, 0, src.width, src.height);
      out = per[name] = m.canvas;
    }
    return out;
  }

  /* Dec 4: sheets that were exact copies of another were deleted; js/sheet-same.js says which file to load instead */
  function loadImage(src) {
    var same = global.SHEET_SAME;
    if (same && same[src]) src = same[src];
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error("Failed to load " + src)); };
      img.src = src;
    });
  }

  function canvasFromImage(img) {
    var m = makeCanvas(img.width, img.height);
    m.ctx.drawImage(img, 0, 0);
    return m.canvas;
  }

  var atlasIndex = global.UP_ATLAS_INDEX || {};
  /* Slime Time: the slime sheets say how big the body is inside its frame (bh / bw), and every creature has
   * five looks: solid, debris, see-through, see-through with debris, and the rare sherbet swirl. The extra four are registered here under
   * "<id>~<suffix>" and only loaded when a creature that rolled that look is first drawn. */
  (function () {
    var id, rec, add = {}, k, sufs = ["_d", "_c", "_cd", "_s"], v;
    for (id in atlasIndex) {
      rec = atlasIndex[id];
      if (!rec || !rec.bh) continue;
      OFFICIAL_MANIFEST[id] = { idle: rec.idle, walk: rec.walk, scale: 1, fps: rec.fps || 16, bodyH: rec.bh, bodyW: rec.bw };
      if (!rec.sv || rec.custom) continue;                      /* Dec 3: the paid lines (gold, gummy, metal) have one look, so no copies of it */
      for (k = 0; k < sufs.length; k++) {
        v = { image: String(rec.image).replace(/\.png$/, sufs[k] + ".png"), w: rec.w, h: rec.h, idle: rec.idle, walk: rec.walk, fps: rec.fps, wfps: rec.wfps, cols: rec.cols, rows: rec.rows, gap: rec.gap, bh: rec.bh, bw: rec.bw, lookOf: id };
        add[id + "~" + sufs[k]] = v;
      }
    }
    for (id in add) atlasIndex[id] = add[id];
  })();
  /* which of the four looks this one creature has: rolled from its own id number, so it never changes while it
   * lives and every player sees the same one. No seed (a portrait, a menu, your partner) = the solid look. */
  function slimeLook(id, seed) {
    var rec = atlasIndex[id], P = global.SLIME_SPAWN, h, i, s, a, b, clear, deb, vid;
    if (seed == null || !rec || !rec.sv || rec.custom || !P) return id;
    if (typeof seed === "number") h = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b);
    else { s = String(seed); h = 2166136261; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    a = (h & 0xffff) / 65536; b = ((h >>> 16) & 0xffff) / 65536;
    clear = a < P.clear; deb = b < (clear ? P.debrisIfClear : P.debrisIfSolid);
    /* now and then, whatever kind it is, it is a sherbet swirl instead (its own roll) */
    h = Math.imul(h ^ 0x5bd1e995, 0x27d4eb2f); h ^= h >>> 13;
    if (P.swirl && ((h >>> 8) & 0xffff) / 65536 < P.swirl) { clear = deb = false; vid = id + "~_s"; }
    else {
      if (!clear && !deb) return id;
      vid = id + "~" + (clear ? (deb ? "_cd" : "_c") : "_d");
    }
    if (speciesReady(vid)) return vid;
    loadAtlas(vid);
    return id;
  }
  var atlasLoading = {};
  var preloadQueue = [];
  var preloadActive = 0;
  var PRELOAD_CONCUR = 3;

  function ensureHeight(id) {
    if (HEIGHT_TARGETS[id]) return HEIGHT_TARGETS[id];
    var h = 54;
    if (global.DBH && typeof global.DBH.stageHeight === "function") h = global.DBH.stageHeight(id) || 54;
    HEIGHT_TARGETS[id] = h;
    /* the hand-authored hitboxes were tuned against the old heights: keep them the size they were */
    if (REF_HEIGHT[id] && OLD_TARGETS[id]) { REF_HEIGHT[id] = REF_HEIGHT[id] * h / OLD_TARGETS[id]; OLD_TARGETS[id] = 0; }
    if (!REF_HEIGHT[id]) REF_HEIGHT[id] = h;
    return h;
  }

  function atlasRec(id) {
    return (id && atlasIndex[id]) || null;
  }
  /* sheet pixels per unit: 2 for a fine-detail sheet, else 1 */
  function sheetDensity(id) { var r = atlasRec(id); return (r && r.hd) || 1; }

  function sliceAtlas(id, img, rec) {
    var gap = rec.gap == null ? 1 : rec.gap;
    var fw = rec.w, fh = rec.h, cols = rec.cols || Math.max(1, (rec.idle || 0) + (rec.walk || 0));
    var meta0 = OFFICIAL_MANIFEST[id] || {};
    /* Dec 5 (Isaac: the big slimes, and only the big ones, vanished for most of each hop, even on the title screen):
     * cutting a frame straight out of a very wide sheet (a big slime's is ~4000 px across) through the graphics card
     * could come out empty on his card, and the frame then stayed blank for good. So the sheet is put on a plain
     * memory canvas once and each frame is copied out pixel for pixel, which the card has no part in. A frame that
     * still comes out empty is counted (DBH.spriteCheck, sprite-check.html) and cut the old way instead. */
    var whole = null, wg = null;
    try {
      whole = document.createElement("canvas"); whole.width = img.width; whole.height = img.height;
      wg = whole.getContext("2d", { willReadFrequently: true });
      if (wg) { wg.imageSmoothingEnabled = false; wg.drawImage(img, 0, 0); } else whole = null;
    } catch (e0) { whole = wg = null; }
    function frameAt(i) {
      var col = i % cols, row = Math.floor(i / cols);
      var sx = col * (fw + gap), sy = row * (fh + gap);
      var m = makeCanvas(fw, fh), d, k, n = 0;
      m.ctx.imageSmoothingEnabled = false;
      if (wg) {
        try {
          d = wg.getImageData(sx, sy, fw, fh);
          for (k = 3; k < d.data.length; k += 16) if (d.data[k] > 20) { n++; if (n > 8) break; }
          m.ctx.putImageData(d, 0, 0);
          if (n > 8) return m.canvas;
          var SC = (global.DBH = global.DBH || {}).spriteCheck || (global.DBH.spriteCheck = { empty: 0, list: [] });
          SC.empty++; if (SC.list.length < 40) SC.list.push(id + "#" + i);
        } catch (e1) {}
      }
      m.ctx.clearRect(0, 0, fw, fh);
      m.ctx.drawImage(img, sx, sy, fw, fh, 0, 0, fw, fh);
      return m.canvas;
    }
    var off = official[id] || (official[id] = { scale: 1, fps: rec.fps || 16, bodyH: 0, idle: [], walk: [], ready: false });
    var i, nIdle = rec.idle || 0, nWalk = rec.walk || 0;
    off.idle = [];
    for (i = 0; i < nIdle; i++) off.idle[i] = frameAt(i);
    off.walk = [];
    for (i = 0; i < nWalk; i++) off.walk[i] = frameAt(nIdle + i);
    if (!off.walk.length) off.walk = off.idle.slice();
    if (!off.idle.length && off.walk.length) off.idle = off.walk.slice();
    off.bodyH = meta0.bodyH || off.bodyH || fh;
    off.fps = rec.fps || meta0.fps || 16;
    off.wfps = rec.wfps || 0;        /* the walk frames' own pace, when the sheet has more of them (26 at 36 a second) */
    off.scale = meta0.scale || 1;
    off.ready = !!(off.idle[0]);
    ensureHeight(id);
    return off.ready;
  }

  function loadAtlas(id) {
    if (!id) return Promise.resolve(false);
    if (official[id] && official[id].ready) return Promise.resolve(true);
    if (atlasLoading[id]) return atlasLoading[id];
    var rec = atlasRec(id);
    if (!rec) {
      official[id] = official[id] || { scale: 1, fps: 0, bodyH: 0, idle: [], walk: [], ready: false };
      return Promise.resolve(false);
    }
    official[id] = official[id] || { scale: 1, fps: rec.fps || 16, bodyH: 0, idle: [], walk: [], ready: false };
    ensureHeight(id);
    atlasLoading[id] = loadImage(rec.image).then(function (img) {
      sliceAtlas(id, img, rec);
      return !!(official[id] && official[id].ready);
    }).catch(function (err) {
      console.warn("Atlas load failed:", id, err && err.message ? err.message : err);
      delete atlasLoading[id];
      return false;
    });
    return atlasLoading[id];
  }

  function pumpPreload() {
    while (preloadActive < PRELOAD_CONCUR && preloadQueue.length) {
      (function (sid) {
        preloadActive += 1;
        loadAtlas(sid).then(function () {
          preloadActive -= 1;
          pumpPreload();
        }, function () {
          preloadActive -= 1;
          pumpPreload();
        });
      })(preloadQueue.shift());
    }
  }

  function preloadSpecies(ids, front) {
    var i, id;
    if (!ids) return;
    if (typeof ids === "string") ids = [ids];
    for (i = 0; i < ids.length; i++) {
      id = ids[i];
      if (!id || (official[id] && official[id].ready) || atlasLoading[id]) continue;
      if (preloadQueue.indexOf(id) !== -1) continue;
      if (front) preloadQueue.unshift(id);
      else preloadQueue.push(id);
    }
    pumpPreload();
  }

  /* The idle frame most like all the others (the medoid): a blink or a twitch is the odd one out, so
   * the frame picked has its eyes open and a settled pose. Worked out once per species, small. */
  var stillCache = {};
  function stillFrame(id, anim) {
    var key = id + ":" + anim, off = official[id], frames, n, i, j, W = 48, c, g, px = [], d, a, b, k, best = 0, bestSum = 1e18, sum, src, sc;
    if (stillCache[key] != null) return stillCache[key];
    frames = off && (off[anim] && off[anim][0] ? off[anim] : off.idle);
    if (!off || !off.ready || !frames || !frames.length) return 0;          /* not loaded yet: ask again later */
    n = frames.length;
    if (n < 3) return (stillCache[key] = 0);
    try {
      c = document.createElement("canvas"); c.width = c.height = W; g = c.getContext("2d");
      for (i = 0; i < n; i++) {
        src = getSheet(id, anim, i, false);
        g.clearRect(0, 0, W, W);
        sc = Math.min(W / (src.width || W), W / (src.height || W));
        g.drawImage(src, 0, 0, (src.width || W) * sc, (src.height || W) * sc);
        d = g.getImageData(0, 0, W, W).data; a = new Uint8Array(W * W);
        for (k = 0; k < W * W; k++) a[k] = d[k * 4 + 3] < 40 ? 0 : 1 + ((d[k * 4] * 3 + d[k * 4 + 1] * 6 + d[k * 4 + 2]) / 10 | 0) % 254;
        px.push(a);
      }
      for (i = 0; i < n; i++) {
        sum = 0;
        for (j = 0; j < n; j++) { if (i === j) continue; a = px[i]; b = px[j]; for (k = 0; k < a.length; k++) sum += a[k] > b[k] ? a[k] - b[k] : b[k] - a[k]; }
        if (sum < bestSum) { bestSum = sum; best = i; }
      }
    } catch (e) { best = 0; }
    return (stillCache[key] = best);
  }

  function speciesReady(id) {
    return !!(official[id] && official[id].ready && official[id].idle && official[id].idle[0]);
  }

  function loadOfficialSprites() {
    /* Fast boot: register nothing heavy. Per-species atlases load lazily. */
    officialReady = true;
    return Promise.resolve(true);
  }


  function makeCanvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    var ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx: ctx };
  }

  function bake(rows, flash) {
    var h = rows.length, w = rows[0].length, y, x, ch, col, i, j;
    for (y = 0; y < h; y++) {
      if (rows[y].length !== w) throw new Error("Jagged sprite row " + y + " (" + rows[y].length + " vs " + w + ")");
    }
    var m = makeCanvas(w * SCALE, h * SCALE);
    var ctx = m.ctx;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        ch = rows[y].charAt(x);
        if (ch === "." || ch === " ") continue;
        col = C[ch];
        if (!col) continue;
        if (flash && ch !== "K") col = ch === "n" || ch === "s" || ch === "p" || ch === "b" ? "#f0e0c8" : "#fff8f0";
        ctx.fillStyle = col;
        ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }
    }
    return m.canvas;
  }

  function bakePixels(w, h, fn) {
    var m = makeCanvas(w * SCALE, h * SCALE);
    var ctx = m.ctx, x, y, col;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        col = fn(x, y);
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }
    }
    return m.canvas;
  }


  function blit(ctx, canvas, x, y, facing, sx, sy) {
    if (!canvas) return;
    var w = canvas.width, h = canvas.height;
    sx = sx || 1;
    sy = sy || 1;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale((facing < 0 ? -1 : 1) * sx, sy);
    ctx.drawImage(canvas, Math.round(-w / 2), Math.round(-h + 6), w, h);
    ctx.restore();
  }

  /* ---------- one shared sheet for field props and shadows (Nov 21) ----------
   * Every tree, rock and bush was its own texture and every shadow a third, so the WebGL
   * draw broke into a new batch at nearly every prop (~180 times a frame). Props are copied
   * once onto this sheet and drawn from it, shadows too, so a whole forest is one batch.
   * The sheet is a plain canvas: the 2D fallback just draws sub-rectangles of it. */
  var ATLAS_W = 2048, ATLAS_H = 2048, atlas = null;
  function atlasReset() {
    var cv = typeof document !== "undefined" ? document.createElement("canvas") : null;
    if (!cv) { atlas = { off: true }; return; }
    cv.width = ATLAS_W; cv.height = ATLAS_H;
    atlas = { cv: cv, g: cv.getContext("2d"), x: 0, y: 0, rowH: 0, map: typeof WeakMap !== "undefined" ? new WeakMap() : null, n: 0 };
    if (!atlas.g || !atlas.map) atlas.off = true;
  }
  function atlasOf(c) {
    if (!c || !c.width || !c.height) return null;
    if (!atlas) atlasReset();
    if (atlas.off) return null;
    var r = atlas.map.get(c), w = c.width, h = c.height;
    if (r) return r;
    if (w > 384 || h > 384) return null;
    if (atlas.x + w + 2 > ATLAS_W) { atlas.x = 0; atlas.y += atlas.rowH + 2; atlas.rowH = 0; }
    if (atlas.y + h + 2 > ATLAS_H) {
      /* full (many seasons and biomes later): start a fresh sheet */
      atlasReset();
      if (atlas.off) return null;
    }
    atlas.g.drawImage(c, atlas.x, atlas.y);
    r = { cv: atlas.cv, sx: atlas.x, sy: atlas.y, w: w, h: h };
    atlas.map.set(c, r);
    atlas.x += w + 2; atlas.rowH = Math.max(atlas.rowH, h);
    /* the WebGL side sends just this rectangle (renderer.js drawImage) */
    (atlas.cv.__subs || (atlas.cv.__subs = [])).push({ x: r.sx, y: r.sy, c: c });
    atlas.n++;
    return r;
  }
  var shadowCv = null;
  function shadowCanvas() {
    if (shadowCv || typeof document === "undefined") return shadowCv;
    var c = document.createElement("canvas"), g;
    c.width = 72; c.height = 26;
    g = c.getContext("2d");
    if (!g) return null;
    g.fillStyle = "rgb(12,8,16)";
    g.beginPath(); g.ellipse(36, 13, 33, 10.8, 0, 0, Math.PI * 2); g.fill();
    return (shadowCv = c);
  }
  function shadow(ctx, x, y, spread, alpha) {
    var s = spread || 1, sc = shadowCanvas(), a = sc ? atlasOf(sc) : null;
    if (a) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;            /* the sheet is pixel art: keep it crisp */
      ctx.globalAlpha = (ctx.globalAlpha == null ? 1 : ctx.globalAlpha) * (alpha || 0.32);
      /* the sheet's ellipse is 3x the size of a spread-1 shadow */
      ctx.drawImage(a.cv, a.sx, a.sy, a.w, a.h, Math.round(x) + Math.round(3.2 * s) - 12 * s, Math.round(y) + 3 - (13 / 3) * s, 24 * s, (26 / 3) * s);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = "rgba(12,8,16," + (alpha || 0.32) + ")";
    ctx.beginPath();
    /* Offset down-right so the key light reads from the top-left. */
    ctx.ellipse(Math.round(x) + Math.round(3.2 * s), Math.round(y) + 3, 11 * s, 3.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ---------- Tiles (16x16) ---------- */
  var TILE_GRASS_A = [
    "jjjjjJjjjjjJjjjj",
    "jjJjjjjjjgjjjjjj",
    "jjjjjjjJjjjjjJjj",
    "jJjjgjjjjjjjjjjj",
    "jjjjjjjjjJjjjjjj",
    "jjjjjJjjjjjjgjjj",
    "jJjjjjjjjjjjjjJj",
    "jjjjjjjgjjjJjjjj",
    "jjjJjjjjjjjjjjjj",
    "jjjjjjjJjjgjjjjj",
    "jJjjjjjjjjjjjJjj",
    "jjjjgjjjjjJjjjjj",
    "jjjjjjjjjjjjjjjj",
    "jjjJjjjjgjjjjjJj",
    "jjjjjjjjjjjJjjjj",
    "jJjjjjjjjjjjjjjj"
  ];
  var TILE_GRASS_B = [
    "jjjJjjjjjjjjjJjj",
    "jjjjjjgjjjJjjjjj",
    "jJjjjjjjjjjjjjjj",
    "jjjjjJjjjjjjgjjj",
    "jjjjjjjjjJjjjjJj",
    "jjgjjjjjjjjjjjjj",
    "jjjjjjJjjjjjjjjj",
    "jJjjjjjjjjgjjjJj",
    "jjjjjjjjJjjjjjjj",
    "jjjjgjjjjjjjjjjj",
    "jjjJjjjjjjjjJjjj",
    "jjjjjjjjgjjjjjjj",
    "jJjjjjjjjjjjjjjj",
    "jjjjjjJjjjjgjjjj",
    "jjgjjjjjjjJjjjjj",
    "jjjjjjjjjjjjjJjj"
  ];
  var TILE_DIRT = [
    "aaaaaaaaaaaaaaaa",
    "aaCaaaaaaaaaNaaa",
    "aaaaaaaaaaaaaaaa",
    "aaaaaNaaaaCaaaaa",
    "aaaaaaaaaaaaaaaa",
    "aaCaaaaaaaaaaaaa",
    "aaaaaaaaaNaaaaaa",
    "aaaaaaaaaaaaaaaa",
    "aaaaaCaaaaaaaaaa",
    "aaaaaaaaaaaaCaaa",
    "aNaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaa",
    "aaaaaaaCaaaaNaaa",
    "aaaaaaaaaaaaaaaa",
    "aaNaaaaaaaaaaaaa",
    "aaaaaaaaaNaaaaaa"
  ];
  var TILE_RAISED = [
    "JJJJJJGJJJJJGJJJ",
    "Jjjjjjjjjgjjjjjj",
    "jjJjjjjjjjjjJjjj",
    "jjjjjjGjjjjjjjjj",
    "jjjgjjjjjjJjjjjj",
    "jjJjjjjjjjjjjjjj",
    "jjjjjjjJjjgjjjjj",
    "jjjgjjjjjjjjjJjj",
    "jjJjjjjjjJjjjjjj",
    "jjjjjjGjjjjjjjjj",
    "jjjjjjjjjjjgjjjj",
    "jjJjjjjjjjjjjJjj",
    "jjjgjjjjjJjjjjjj",
    "jjjjjjjjjjjjjjjj",
    "jggjjgjjjgjjjggj",
    "nnnnnnnnnnnnnnnn"
  ];

  var TREE = [
    ".......KK.......",
    "......KlLK......",
    ".....KlGLGK.....",
    "....KLGLGLGK....",
    "....KGLGLGLK....",
    "...KLGLGLGLGK...",
    "...KGLLfGLGLK...",
    "..KLGLGLGLGLGK..",
    "..KGLGGLGGGLGK..",
    "..KLGLGLGLGLK...",
    "...KGLGGLGLGK...",
    "...KGGLLGGLK....",
    "....KGGNNGK.....",
    ".....KNNnNK.....",
    ".....KNnnK......",
    ".....KNnnK......",
    ".....KNnNK......",
    ".....KNnnK......",
    "......KNK.......",
    "......KNK.......",
    "......KKK.......",
    "................"
  ];
  var ROCK = [
    "................",
    "................",
    "......KKKK......",
    "....KKyAeAK.....",
    "...KAyWHAeAK....",
    "...KeAAHASeAK...",
    "..KAyAHAASSAK...",
    "..KeAAAAASsAK...",
    "..KAASAASssAK...",
    "...KeAASsskK....",
    "....KAssskK.....",
    ".....KKKKK......",
    "................",
    "................",
    "................",
    "................"
  ];
  var SHRINE = [
    ".......KK.......",
    "......KTTK......",
    "......KTUK......",
    ".....KKTUKK.....",
    "....KssSSssK....",
    "...KsSUTHUSK....",
    "...KsSTcTTSsK...",
    "....KsSUUSsK....",
    "....KKsSSsKK....",
    "....KzzzzzzK....",
    "...KzTTcZTTzK...",
    "...KzZZttZZzK...",
    "...KzZcZZcZzK...",
    "...KzzzzzzzzK...",
    "....KKzzzzKK....",
    ".....KNnnNK.....",
    "......KNK.......",
    "......KKK......."
  ];
  var FLOWER = [
    "........",
    "..KRK...",
    ".KRYRK..",
    "..KEK...",
    "...E....",
    "...E....",
    "........",
    "........"
  ];
  var FLOWER2 = [
    "........",
    "...M....",
    "..MWM...",
    "..MWWM..",
    "...G....",
    "...g....",
    "........",
    "........"
  ];
  var TALLGRASS = [
    "............",
    "...L........",
    "..LE.L......",
    "..E.LE.L....",
    ".LE.E.LE....",
    ".E.LE.E.L...",
    "LE.E.LE.E...",
    "E.LE.E.LE...",
    ".E.E.LE.E...",
    ".LE.E.E.....",
    "..gEg.E.....",
    "...g.g......",
    "....g.......",
    "............",
    "............",
    "............"
  ];
  var MONOLITH = [
    "....KKKK....",
    "...KSccSK...",
    "...KcUUcK...",
    "...KsTTsK...",
    "...KsccSK...",
    "..KKsSSsKK..",
    "..KzzzzzzK..",
    "..KzTcTTzK..",
    "..KzZttZzK..",
    "..KzZccZzK..",
    "..KzZttZzK..",
    "..KzTcTTzK..",
    "..KzzzzzzK..",
    "..KzZccZzK..",
    "..KzZttZzK..",
    "..KzTcTTzK..",
    "..KzzzzzzK..",
    "..KKZZZKKK..",
    "...KNnnNK...",
    "...KNnnK....",
    "....KNK.....",
    "....KKK.....",
    "............",
    "............"
  ];

  var XP0 = [
    "...KKK...",
    "..KTTTK..",
    ".KTWHTTK.",
    "KTWWUTTTK",
    "KTWUUTTtK",
    "KTTUTTttK",
    ".KTTtttK.",
    "..KTttK..",
    "...KKK..."
  ];
  var XP1 = [
    "...KKK...",
    "..KTUTK..",
    ".KTHWTTK.",
    "KTWWUUTTK",
    "KTWUUTTtK",
    "KTUTTTttK",
    ".KTTTttK.",
    "..KTtTK..",
    "...KKK..."
  ];
  var TOY = [
    "...KKK...",
    "..KMMMK..",
    ".KMWWMMK.",
    "KMMWMMPK.",
    "KMMPPMMpK",
    "KMMPpPPpK",
    ".KMPppPK.",
    "..KMppK..",
    "...KKK..."
  ];

  /* 12x12 UI icons */
  var ICO = {
    hp: [
      "............",
      "..KK...KK...",
      ".KRRK.KRRK..",
      "KRWRRRRRRK..",
      "KRRRRRRRRK..",
      "KRRRRRRRRK..",
      ".KRRRRRRK...",
      "..KRRRRK....",
      "...KRRK.....",
      "....KK......",
      "............",
      "............"
    ],
    xp: [
      "............",
      "....KK......",
      "...KTTK.....",
      "..KTWTTK....",
      ".KTWWUTTK...",
      "KTTUUTTtK...",
      ".KTTTttK....",
      "..KTttK.....",
      "...KKK......",
      "............",
      "............",
      "............"
    ],
    food: [
      "............",
      "...KKK......",
      "..KRRRK.....",
      ".KRWRRDK....",
      ".KRRRDKCK...",
      "..KRDKCCHK..",
      "...KKCCCK...",
      "....KCCK....",
      ".....KK.....",
      "............",
      "............",
      "............"
    ],
    joy: [
      "............",
      "...KKKK.....",
      "..KYYYYK....",
      ".KYWYYWYK...",
      ".KYYYYYYK...",
      ".KYKYYKYK...",
      ".KYYYYYYK...",
      "..KYKKYK....",
      "...KYYK.....",
      "....KK......",
      "............",
      "............"
    ],
    bits: [
      "............",
      "....KKK.....",
      "...KYIYK....",
      "..KYWYYYK...",
      ".KYWYYYIYK..",
      ".KYYYYYYYK..",
      ".KYIYYYIYK..",
      "..KYYYYYK...",
      "...KYIYK....",
      "....KKK.....",
      "............",
      "............"
    ],
    ticket: [
      "............",
      "............",
      "KKKKKKKKKKKK",
      "KYYYYKYYYYYK",
      "KYKKYKYWWWYK",
      "K.YY.KYYYYYK",
      "K.YY.KYWWWYK",
      "KYKKYKYYYYYK",
      "KYYYYKYYYYYK",
      "KKKKKKKKKKKK",
      "............",
      "............"
    ],
    gateKey: [
      "............",
      "...KKKK.....",
      "..KUUUUK....",
      "..KUKKUK....",
      "..KUUUUK....",
      "...KUUK.....",
      "....KUK.....",
      "....KUKK....",
      "....KUUUK...",
      "....KUKK....",
      "....KUUUK...",
      ".....KKK...."
    ],
    lure: [
      "............",
      "......KKK...",
      ".....KSSSK..",
      "....KS...K..",
      "....KS......",
      ".KK.KS......",
      "KMMKKS......",
      "KMWMMK......",
      "KMMMMK......",
      ".KMMK.......",
      "..KK........",
      "............"
    ],
    map: [
      "............",
      ".KKKKKKKKKK.",
      ".KCCCCCCCCK.",
      ".KCCNCCCCCK.",
      ".KCNCNCCRCK.",
      ".KCCCCNRKRK.",
      ".KCCCCCCRCK.",
      ".KCNNCCCCCK.",
      ".KCCCNCCCCK.",
      ".KCCCCCCCCK.",
      ".KKKKKKKKKK.",
      "............"
    ],
    /* Dec 3: the home upgrades in Old Glop's shop */
    homeWall: [
      "............",
      "............",
      "..KKK..KKK..",
      ".KLLGK.KLLGK",
      ".KLGGKKKLGGK",
      "KKGGgKLLKGgK",
      "KLLGgKLGGKgK",
      "KLGGgKGGgKgK",
      "KGGgggGGggKK",
      "KGgggggggggK",
      ".KKKKKKKKKK.",
      "............"
    ],
    homeTurret: [
      "............",
      "....KKKK....",
      "...KLLGGK...",
      "..KLLGGGGK..",
      "..KGGKKGGK..",
      "..KGGKKGgK..",
      "...KGGGgK...",
      "...KSSSsK...",
      "...KSsSsK...",
      "..KSSSSSsK..",
      "..KKKKKKKK..",
      "............"
    ],
    homeGuard: [
      "............",
      "..KKKKKKKK..",
      "..KBBBBBUK..",
      "..KBUUBBBK..",
      "..KBBWWBBK..",
      "..KBWWWWBK..",
      "..KBBWWBbK..",
      "...KBBBbK...",
      "...KBBbbK...",
      "....KBbK....",
      ".....KK.....",
      "............"
    ],
    homeHeart: [
      "............",
      ".....KK.....",
      "....KGGK....",
      "...KGLLGK...",
      "..KGLGGGGK..",
      ".KKKKKKKKKK.",
      "..KCRCRCCK..",
      "..KRRRRRCK..",
      "..KRRRRRCK..",
      "..KCRRRCCK..",
      "..KCCRCCCK..",
      "..KKKKKKKK.."
    ],
    homeLand: [
      "............",
      "...KK..KK...",
      "..KLLKKLGK..",
      "..KLGGKGGK..",
      "...KGGKGK...",
      "....KKGK....",
      ".....KEK....",
      ".....KEK....",
      "..KKKKEKKK..",
      ".KNNNNNNNNK.",
      "KNnNNnNNnNNK",
      "KKKKKKKKKKKK"
    ],
    sprintBoots: [
      "............",
      "...KKKK.....",
      "..KBBBBK.KK.",
      "..KBUBBKKWWK",
      "..KBBBBKWWK.",
      "..KBBYBBKK..",
      "..KBBBYBBK..",
      ".KBBBBBBBBK.",
      ".KUBBBBBBBBK",
      ".KWWWWWWWWWK",
      "..KKKKKKKKK.",
      "............"
    ],
    medicine: [
      "............",
      "...KKKKK....",
      "..KWWWWWK...",
      ".KWWWRWWWK..",
      ".KWWRRRWWK..",
      ".KWWWRWWWK..",
      ".KWWWWWWK...",
      "..KSSSSK....",
      "...KKKK.....",
      "............",
      "............",
      "............"
    ],
    eraser: [
      "............",
      "......KKK...",
      "....KKWWK...",
      "...KWWWWK...",
      "..KWWWWK....",
      ".KMRRMK.....",
      ".KRRRK......",
      "..KRK.......",
      "...K........",
      "............",
      "............",
      "............"
    ],
    atkBoost: [
      "............",
      "......KK....",
      ".....KXK....",
      "....KFXFK...",
      "...KFXWXK...",
      "..KKFXK.....",
      ".KssKK......",
      "KssK........",
      ".KK.........",
      "............",
      "............",
      "............"
    ],
    dataChip: [
      "............",
      "...KKKKK....",
      "..KTUTUTK...",
      ".KTWWUUTK...",
      ".KTUUUUTK...",
      ".KTttttTK...",
      "..KTTTTK....",
      "...KYYK.....",
      "....KK......",
      "............",
      "............",
      "............"
    ],
    shellstone: [
      "............",
      "....KKK.....",
      "...KFOFK....",
      "..KFWXOFK...",
      ".KFOXXOFK...",
      ".KFOOOOFK...",
      ".KFoOoFK....",
      "..KFoFK.....",
      "...KKK......",
      "............",
      "............",
      "............"
    ],
    sigil: [
      "............",
      "....KKK.....",
      "...KYIYK....",
      "..KYWYYYK...",
      ".KYIYKYYYK..",
      ".KYYYYYYYK..",
      "..KYYYYYK...",
      "...KYYYK....",
      "....KYK.....",
      ".....K......",
      "............",
      "............"
    ],
    emberLob: [
      "............",
      "......KK....",
      ".....KFK....",
      "....KFXFK...",
      "...KFXWXK...",
      "..KFXFXK....",
      ".KOoXK......",
      "KOOOK.......",
      ".KOK........",
      "............",
      "............",
      "............"
    ],
    blazeCoat: [
      "............",
      "...KXKXK....",
      "..KFXFXFK...",
      ".KFX...XFK..",
      "KX..KKK..XK.",
      "KF.KYYYK.FK.",
      "KX..KKK..XK.",
      ".KFX...XFK..",
      "..KFXFXFK...",
      "...KXKXK....",
      "............",
      "............"
    ],
    magmaPearls: [
      "............",
      "....KUK.....",
      "..K.....K...",
      ".......KUK..",
      ".KUK........",
      "............",
      "........KUK.",
      ".KUK........",
      "......K.....",
      "....KUK.....",
      "............",
      "............"
    ],
    moltenCuff: [
      "............",
      "........KK..",
      "......KIIK..",
      "....KIIKK...",
      "..KIIKK.....",
      ".KIIK.......",
      "KIK..KKK....",
      "KK..KCCCK...",
      ".....KKK....",
      "............",
      "............",
      "............"
    ],
    singeBlob: [
      "............",
      ".....KKKK...",
      "....KFFXFK..",
      "...KFWWXFK..",
      "..KFXWXFK...",
      ".KFXFXK.....",
      "KOFXK.......",
      ".KOK........",
      "............",
      "............",
      "............",
      "............"
    ],
    kindleHomer: [
      "............",
      ".......KK...",
      ".....KSSK...",
      "...KSWWSK...",
      ".KSRWSSSK...",
      "...KSSsK....",
      ".....KsK....",
      "......KK....",
      "............",
      "............",
      "............",
      "............"
    ],
    scorchOutburst: [
      "............",
      "....KKK.....",
      "...KIYIK....",
      "..KIYHYIK...",
      ".KIYHWWYIK..",
      "..KIYHYIK...",
      "...KIYIK....",
      "....KKK.....",
      "............",
      "............",
      "............",
      "............"
    ],
    plainFling: [
      "............",
      "....KK......",
      "...KLLK.....",
      "..KLWLGK....",
      ".KLWGGgK....",
      "..KGggK.....",
      "...KKK......",
      "............",
      "............",
      "............",
      "............",
      "............"
    ],
    hailJet: [
      "............",
      "......KK....",
      ".....KUK....",
      "....KUWUK...",
      "...KUBWUK...",
      "..KUBUK.....",
      ".KbUK.......",
      "KbbK........",
      ".KK.........",
      "............",
      "............",
      "............"
    ],
    rimeJet: [
      "............",
      "......KKK...",
      "....KUWUUK..",
      "...KUWWUUK..",
      "..KUBWUUK...",
      ".KbUUK......",
      "KbbK........",
      ".KK.........",
      "............",
      "............",
      "............",
      "............"
    ],
    shiverSwipe: [
      "............",
      ".......KWK..",
      ".....KWWK...",
      "...KWWKK....",
      ".KWWKK......",
      "KWK..KKK....",
      "KK..KSSSK...",
      ".....KKK....",
      "............",
      "............",
      "............",
      "............"
    ],
    slushHunter: [
      "............",
      "......KKK...",
      "....KSSVSK..",
      "...KSWWVSK..",
      "..KSVWVSK...",
      ".KsSSK......",
      "KssK........",
      ".KK.........",
      "............",
      "............",
      "............",
      "............"
    ],
    speed: [
      "............",
      ".....KK.....",
      "....KIYK....",
      "...KIYYK....",
      "..KIYYYYKK..",
      ".KIYYYYYYYK.",
      "..KKKKYYYK..",
      "......KYYK..",
      ".......KK...",
      "............",
      "............",
      "............"
    ],
    magnet: [
      "............",
      "..KKK..KKK..",
      ".KRRK..KUUK.",
      "KRRKK..KuUK.",
      "KRRK....KUK.",
      "KRK......UK.",
      "KRK......UK.",
      ".KK......KK.",
      "............",
      "............",
      "............",
      "............"
    ],
    maxHp: [
      "............",
      "...KK..KK...",
      "..KRRKKRRK..",
      ".KRWRRRRRRK.",
      ".KRRRKKRRRK.",
      ".KRRKWWKRRK.",
      ".KRRKKKKRRK.",
      "..KRRRRRRK..",
      "...KRRRRK...",
      "....KKKK....",
      "............",
      "............"
    ],
    damage: [
      "............",
      "......KKK...",
      ".....KIIK...",
      "....KIIK....",
      "...KIIK.....",
      "..KIIK......",
      ".KIIKKKK....",
      "KIK.KnnK....",
      "KK...KK.....",
      "............",
      "............",
      "............"
    ],
    cooldown: [
      "............",
      "....KKKK....",
      "...K....K...",
      "..K.KKK..K..",
      ".K.KYYYK.KK.",
      ".K.KYYKK..K.",
      ".K.KKK....K.",
      "..K......K..",
      "...K....K...",
      "....KKKK....",
      "............",
      "............"
    ]
  };

  /* 5x7 caps for the logo wordmark */
  var GLYPH = {
    A: ["XXXXX","X...X","XXXXX","X...X","X...X"],
    B: ["XXXX.","X...X","XXXX.","X...X","XXXX."],
    C: [".XXXX","X....","X....","X....",".XXXX"],
    D: ["XXXX.","X...X","X...X","X...X","XXXX."],
    E: ["XXXXX","X....","XXXX.","X....","XXXXX"],
    G: [".XXXX","X....","X..XX","X...X",".XXXX"],
    H: ["X...X","X...X","XXXXX","X...X","X...X"],
    I: ["XXXXX","..X..","..X..","..X..","XXXXX"],
    L: ["X....","X....","X....","X....","XXXXX"],
    M: ["X...X","XX.XX","X.X.X","X...X","X...X"],
    N: ["X...X","XX..X","X.X.X","X..XX","X...X"],
    O: [".XXX.","X...X","X...X","X...X",".XXX."],
    R: ["XXXX.","X...X","XXXX.","X.X..","X..XX"],
    T: ["XXXXX","..X..","..X..","..X..","..X.."],
    U: ["X...X","X...X","X...X","X...X",".XXX."],
    V: ["X...X","X...X","X...X",".X.X.","..X.."],
    " ": [".....",".....",".....",".....","....."]
  };
  /* pad glyphs to 5 high already; width 5. Need 7? 5 is fine for a chunky wordmark. */


  /* ========== The stand-in slime (outline K) ==========
   * Every creature has its own sheet (assets/sprites/atlases-slimes). This little blob is only what is drawn for an id
   * that has none. */
  var SLIME_IDLE0 = [
    "................",
    "......KKKK......",
    "....KKLLLLKK....",
    "...KLLLGGGGGK...",
    "..KLWLGGGGGGGK..",
    "..KLLGGKGGKGGK..",
    ".KLGGGGKGGKGGGK.",
    ".KGGGGGGGGGGGGK.",
    ".KGGGGGGGGGGGgK.",
    ".KGGGGGGGGGGggK.",
    "..KKgggggggKKK..",
    "....KKKKKKKK....",
    "................"
  ];
  var SLIME_IDLE1 = [
    "................",
    "................",
    ".....KKKKKK.....",
    "...KKLLLLGGKK...",
    "..KLWLGGGGGGGK..",
    "..KLLGGKGGKGGK..",
    ".KLGGGGKGGKGGGK.",
    ".KGGGGGGGGGGGGK.",
    "KGGGGGGGGGGGGGgK",
    "KGGGGGGGGGGGGggK",
    ".KKgggggggggKKK.",
    "...KKKKKKKKKK...",
    "................"
  ];
  var SWEAT = [
    ".KW.",
    "KWWK",
    "KUUK",
    ".KK."
  ];

  function standin(spread, fly) { return { idle: [SLIME_IDLE0, SLIME_IDLE1], walk: [SLIME_IDLE0, SLIME_IDLE1], spread: spread, fly: !!fly }; }
  /* how wide each of these stands (used for its glow and shadow), kept from before */
  var FORMS = { plub: standin(1), plubar: standin(1.45), pluboom: standin(1.55), plubomar: standin(1.55), volmar: standin(1.4),
    nimb: standin(1), nimbor: standin(1.6), nimbaro: standin(1.35), nimborus: standin(1.6) };
  var FOES = { belin: standin(0.85), brim: standin(1.15), bel: standin(1.1, true), bolbum: standin(2.1) };

  function catalogOf(id) {
    return FORMS[id] || FOES[id] || FORMS.plub;
  }

  /* ---------- Shinies ----------
   * A shiny is a real palette swap, not a tint. The sprite's colours are
   * sorted into its main colour (most of the body), its second colour
   * (stripes, markings, armour) and the rest; each group moves to a new hue
   * of its own while every pixel keeps its light and shade. The pair of
   * hues is chosen per slime from combinations that set each other off
   * (lime with purple, hot pink with teal...), skipping any too close to
   * what it already wears. Outlines, eyes, claws and teeth are left alone.
   * A mostly grey or white slime has its pale parts coloured instead. */
  var SHINY_PAIRS = [[95, 280], [325, 175], [185, 28], [270, 55], [48, 215], [355, 185], [160, 315], [215, 18], [300, 80], [28, 250]];
  var shinyOn = false, shinyMaps = {};
  function setShiny(on) { shinyOn = !!on; }
  function hueDist(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s2 = 0, d = mx - mn;
    if (d > 1e-6) {
      s2 = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : (mx === g ? (b - r) / d + 2 : (r - g) / d + 4);
      h *= 60;
    }
    return [h, s2, l];
  }
  function hsl2rgb(h, s2, l) {
    h = ((h % 360) + 360) % 360 / 360;
    function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : (t < 0.5 ? q : (t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p)); }
    if (s2 < 1e-6) return [l * 255, l * 255, l * 255];
    var q = l < 0.5 ? l * (1 + s2) : l + s2 - l * s2, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }
  /* Pinned (Dec 1): these were once worked out from the letters of each id. The numbers are kept here so that
   * renaming an id can never change a hidden rule. An id with no entry falls back to the old sum. */
  var SHINY_PIN = {"meloom":975129648,"melar":3022066774,"plub":4153685040,"plub2":4053067392,"bolbar":3563325536,"blimoom":908620182,"melor":3625570816,"pumoom":3105711734,"embar":3323938112,"phemorus":2265270506,"melorus":1144174384,"porbar":2830534946,"emb":1670006528,"mubogon":1569752558,"pumorus":2044121160,"belar":916164173,"bolbor":1609222672,"bolb":4018440072,"bolb2":3413433060,"pluborus":3582730544,"flumoom":555205314,"plubi":3028439396,"lumorus":606863348,"bolbin":2348578210,"zimin":242265214,"pluba":4106858318,"marboom":849777864,"morbi":2961783880,"volm":316345136,"blimi":2024995416,"whimar":1005700840,"lumi":850500246,"zim":1798207874,"melin":2086243376,"whimoom":2192010835,"bel":2313875230,"plubin":469764006,"morbin":1381112168,"brimar":2427897580,"mubar":2445787756,"mubar2":2854981928,"muborus":1640130712,"pumomar":1719940336,"eggform_plub":1760595385,"eggform_morbi":2782323720,"eggform_blimi":1846613460,"eggform_lumi":772050552,"eggform_nimb":1516663842,"eggform_pomi":398019642,"eggform_mubi":2701413438,"eggform_geli":873559514,"eggform_bolbi":4248225344,"eggform_whimi":2106254872,"eggform_zimi":2931909589,"eggform_brimi":3311612678,"eggform_slumi":4040277866,"eggform_porbi":1616780358,"eggform_meli":1132880120,"eggform_lombi":3161822544,"eggform_beli":2659500322,"eggform_flumi":1763527636,"eggform_embi":3093920280,"eggform_pumi":2148475750,"eggform_marbi":1148158882,"eggform_luli":884573840,"bolboom":587149856,"embard":353548560,"geloom":1753290398,"muboom":3844431966,"gelar":4250056602,"mub":3732107816,"flumolm":2993602558,"flumorus":4237159568,"zimar":3626058560,"blim":1418354976,"halmoom":399466712,"halmoom2":3117649660,"morbar":1918622054,"morbard":258385208,"flumar":1855914054,"gelor":590339534,"nimbar":2543304336,"beloom":2197191202,"nimb":885643038,"nimb2":3767423516,"pomorus":1214082376,"zumboom":4197243266,"lular":261105352,"porboom":379561338,"nimbor":1482392154,"pumor":3932074952,"pumor2":1867870469,"brim":3231105674,"pum":1553150088,"pum2":491256044,"pum3":3030026780,"pum4":2048884696,"pum5":2999694228,"pumum":1987954320,"mubor":2589219576,"bela":2321255112,"brimoom":2311684421,"pomin":3131431552,"muba":2515743288,"halmar":721995064,"blimar":2118064650,"zima":879331386,"zima2":869504359,"lum":2516688997,"plubar":316014986,"pomar":1484290336,"blimor":4207562808,"brimor":4278235308,"pom":1575248298,"pom2":3177297076,"lulin":4190152370,"blima":3801689568,"porbard":3370136850,"porb":4129683494,"blimorus":2864540469,"bolborus":2780628646,"lumar":3795130832,"blimomar":32726942,"bolbolm":2863939186,"blimum":3363848456,"gelum":1301773906,"marborus":2463497344,"lumor":651321678,"zimor":2685255578,"gelorus":1724658511,"gelogon":3986828368,"mubolm":618031520,"emboom":672367077,"whimor":3936901616,"whimolm":1574776646,"oldglop":1539020432,"pomi":1091677016,"zumbar":3303822488,"lumin":2873230630,"mubus":1534228438,"nimboom":904106702,"marbar":3381375184,"halmolm":4247612802,"zumbin":2514062656,"gell":3281148848,"lombar":1054524552,"whim":512599208,"plubel":2409580462,"mubi":3670157190,"bolbum":2153565577,"belor":4008601572,"shiloom":2349475840,"gelolm":449736670,"bolba":241867312,"flumaro":1979606786,"flumor":4102127265,"geli":790557304,"halmor":3882868892,"marbolm":3900374408,"marbaro":3781969538,"blimolm":291414402,"luma":2126816070,"brimorus":3253300224,"brimorus2":3970135136,"bliman":2305887120,"brimum":4204346360,"melolm":2191338646,"bolbomar":1394178553,"morbeld":1797956473,"belorus":1364111760,"nimbolm":413063160,"zimoom":1358323360,"pomoom":4081265034,"lulorus":2275077138,"zumbolm":3555762898,"zimolm":1000831456,"whimum":4217260636,"plubor":4111228770,"nimborus":423432784,"nimborus2":3420768024,"pluboom":1766100598,"emborus":1499621546,"lumoom":458468693,"brimomar":3548176920,"gelin":2031867396,"blimin":2729399266,"nimbum":4186128026,"lumum":1632570544,"volmoom":3953867734,"whimin":4086889082,"brimolm":3679725544,"bolber":3334766862,"belolm":354754350,"shilard":4036238708,"volmar":149054232,"pumin":3997753406,"bolbi":1024561312,"belum":1594849662,"zimum":1739417384,"bolbaro":2113018286,"zimus":324236658,"whimi":2134973170,"belin":3765374360,"morboom":731306704,"marb":2561141370,"lomboom":1802330472,"mell":2341132126,"melard":377536317,"belan":2306348614,"belaro":1887029198,"lomborus":2189918376,"zimi":1025613224,"belomar":1898115730,"lombin":3645585152,"morbolm":1722888098,"lumolm":2274748520,"mubum":2246245090,"porbin":3516238648,"brimi":3304164696,"halm":3233931540,"plubolm":379919800,"nimbi":240185446,"zumborus":378447088,"slumi":1986618122,"porbi":1376984160,"meli":2966507820,"lombi":2724892378,"lumaro":3960128306,"luloom":2939828298,"flumum":2897575368,"marbor":3663981776,"beli":1252405752,"belus":4152205786,"zumbor":2270999330,"embomar":2512793816,"flumi":2365395128,"flumin":3307584204,"shilorus":825261504,"puma":3681439280,"zimer":1479824024,"embolm":3412787952,"muban":884250082,"melomar":2515163416,"embaro":870098030,"embor":3113838160,"pumolm":1817900640,"brima":1006902905,"porbolm":3118349999,"puman":30766602,"pumol":3411971858,"lumomar":3140145790,"fluman":2521747710,"halmomar":3039872506,"flum":2441459274,"luman":1891348072,"gelan":1479737688,"bolban":2163351681,"zimo":2261049612,"marbin":3749189872,"blimaro":1770838938,"whiman":2245203224,"pumaro":1137080192,"zumb":3720502066,"lull":2866403768,"lumol":785918744,"ziman":222234821,"marbum":2690832656,"brimin":784534062,"embum":103136240,"pomolm":2521724256,"blimol":3902113384,"embi":2811844246,"mubin":2137071830,"nimbin":466930818,"lumel":2721015588,"pomor":1223272240,"morbor":3030828534,"melum":1307829464,"embin":2150772784,"porborus":160448870,"morb":3280163302,"morb2":1385721808,"zimorus":858765208,"mubol":3045197948,"belel":2020918074,"plubomar":568532546,"plubomar2":104947661,"pomaro":3131072120,"mubaro":1780017890,"nimbaro":1452488592,"morbaro":3380744406,"plubum":4047289484,"gela":197819112,"gela2":3629901434,"marban":4156668398,"bolbel":1360439232,"belol":1223168280,"pumi":126990281,"marbi":1511785952,"luli":3151444098,"flumol":2421067218,"fluma":1084084536,"zimaro":1745546982};
  function strHash(str) { var h = 2166136261, i; for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; } return h; }
  /* read a sprite's colours once and decide where each group goes */
  function shinyMapFor(id, src) {
    if (shinyMaps[id] !== undefined) return shinyMaps[id];
    var m = makeCanvas(src.width, src.height), d, i, hsl, bins = [], tot = 0, sat = 0, opaque = 0, k, best, w, j;
    m.ctx.drawImage(src, 0, 0);
    try { d = m.ctx.getImageData(0, 0, src.width, src.height).data; } catch (e) { return (shinyMaps[id] = null); }
    for (i = 0; i < 36; i++) bins[i] = 0;
    var darkN = 0;
    for (i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      opaque++;
      hsl = rgb2hsl(d[i], d[i + 1], d[i + 2]);
      if (hsl[2] < 0.24) darkN++;
      /* "is it a colour at all" goes by chroma: near-white fur has a high HSL saturation but hardly any colour */
      if ((Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255 < 0.15 || hsl[2] < 0.12 || hsl[2] > 0.93) continue;
      bins[Math.floor(hsl[0] / 10) % 36] += hsl[1]; tot += hsl[1]; sat++;
    }
    function peak() {
      best = -1; w = 0;
      for (k = 0; k < 36; k++) { var v = bins[(k + 35) % 36] * 0.6 + bins[k] + bins[(k + 1) % 36] * 0.6; if (v > w) { w = v; best = k; } }
      if (best < 0 || w <= 0) return null;
      var share = 0;
      for (j = -3; j <= 3; j++) { share += bins[(best + j + 36) % 36]; bins[(best + j + 36) % 36] = 0; }
      return { hue: best * 10 + 5, share: tot ? share / tot : 0 };
    }
    var main = peak(), second = peak();
    if (second && second.share < 0.07) second = null;
    var h0 = (SHINY_PIN[id] != null ? SHINY_PIN[id] : strHash(id)), pair = null, tries;
    for (tries = 0; tries < SHINY_PAIRS.length; tries++) {
      pair = SHINY_PAIRS[(h0 + tries) % SHINY_PAIRS.length];
      if (!main || (hueDist(pair[0], main.hue) >= 55 && (!second || hueDist(pair[1], second.hue) >= 35))) break;
    }
    /* 17z33: a mostly black slime (Plubi...) would only change its eyes: its dark body takes the colour too */
    return (shinyMaps[id] = { main: main, second: second, a: pair[0], b: pair[1], pale: !main || (opaque ? sat / opaque : 0) < 0.35, dark: opaque ? darkN / opaque > 0.45 : false, twist: 40 + (h0 % 5) * 25 });
  }
  function shinyCanvas(id, src) {
    var map = shinyMapFor(id, (official[id] && official[id].idle && official[id].idle[0]) || src);
    if (!map) return src;
    var m = makeCanvas(src.width, src.height), img, d, i, hsl, h, s2, l, rgbv;
    m.ctx.drawImage(src, 0, 0);
    try { img = m.ctx.getImageData(0, 0, src.width, src.height); } catch (e) { return src; }
    d = img.data;
    for (i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      hsl = rgb2hsl(d[i], d[i + 1], d[i + 2]); h = hsl[0]; s2 = hsl[1]; l = hsl[2];
      if (map.dark && l >= 0.05 && l < 0.3 && (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255 < 0.2) {
        rgbv = hsl2rgb(map.a, 0.55, Math.min(0.42, l * 1.45 + 0.04));      /* a black body: deep colour, the darkest outline kept */
        d[i] = rgbv[0]; d[i + 1] = rgbv[1]; d[i + 2] = rgbv[2];
        continue;
      }
      if (l < 0.12) continue;                                   /* outlines stay */
      if ((Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255 < 0.15 || l > 0.93) {
        /* greys and whites: only coloured on a slime that is mostly grey or white */
        if (!map.pale || l < 0.3 || l > 0.965) continue;
        h = map.a; s2 = l > 0.85 ? 0.7 : 0.5;
      } else if (map.main && hueDist(h, map.main.hue) <= 32) {
        h = map.a + (h - map.main.hue) * 0.8; s2 = Math.min(1, s2 * 1.12 + 0.05);
      } else if (map.second && hueDist(h, map.second.hue) <= 32) {
        h = map.b + (h - map.second.hue) * 0.8; s2 = Math.min(1, s2 * 1.15 + 0.06);
      } else if (map.pale && map.main) {
        h = map.b + (h - map.main.hue) * 0.5;
      } else {
        h = h + (map.main ? map.a - map.main.hue : 120) + map.twist;   /* the small details shift along with it */
      }
      rgbv = hsl2rgb(h, s2, l);
      d[i] = rgbv[0]; d[i + 1] = rgbv[1]; d[i + 2] = rgbv[2];
    }
    m.ctx.putImageData(img, 0, 0);
    return m.canvas;
  }

  function getSheet(id, anim, fi, flash) {
    var off = official[id];
    var frames, idx, key, src;
    if (off && ((off[anim] && off[anim][0]) || (off.idle && off.idle[0]))) {
      frames = (off[anim] && off[anim][0]) ? off[anim] : off.idle;
      idx = ((fi % frames.length) + frames.length) % frames.length;
      src = frames[idx] || frames[0];
      if (src) {
        key = "off:" + id + ":" + anim + ":" + idx + ":" + (flash ? 1 : 0) + (shinyOn ? ":sh" : "");
        if (!sheets[key]) {
          if (shinyOn) { var shk = "off:" + id + ":" + anim + ":" + idx + ":0:sh"; if (!sheets[shk]) sheets[shk] = shinyCanvas(id, src); src = sheets[shk]; }
          sheets[key] = flash ? flashCanvas(src) : src;
        }
        return sheets[key];
      }
    }
    var cat = catalogOf(id);
    frames = cat[anim] || cat.idle;
    idx = ((fi % frames.length) + frames.length) % frames.length;
    key = id + ":" + anim + ":" + idx + ":" + (flash ? 1 : 0) + (shinyOn ? ":sh" : "");
    if (!sheets[key]) sheets[key] = shinyOn && !flash ? shinyCanvas(id, bake(frames[idx], false)) : bake(frames[idx], !!flash);
    return sheets[key];
  }

  function compatScale(scale) {
    if (scale == null || scale <= 0) return 1.55;
    if (scale > 1.8) return 1.35;
    return 1.55;
  }

  function animFrame(t, moving, fly, fps) {
    var speed = fps ? fps : (fly ? 10 : (moving ? 8 : 2.4));
    return Math.floor((t || 0) * speed);
  }

  /* How a walking slime carries its weight. The frames are played a touch
   * faster than the source rate, each one starts at its own point in the
   * cycle (so a pack is not marching in step), and the body gets a small hop,
   * a forward lean and a squash as it lands. Slime with no real walk
   * frames get a bigger hop so they do not slide. */
  /* (slimes with real walk frames get no extra hop or lean: their frames
   * already bounce, and nudging them a pixel or two several times a second
   * on top of that read as shaking. Only still-frame slime hop.) */
  var WALK_FEEL = { rate: 1.12, hop: 0, stillHop: 4, lean: 0, stillLean: 0, squash: 0, stillSquash: 0.08 };
  /* Dec 2 (Isaac: "it doesn't look like I'm moving... like it's floating across the screen"): the walk frames only
   * rise a few pixels, all the frame has room for. So the whole body is also carried through a real hop, in step
   * with those frames: it crouches, springs, stretches in the air, and flattens as it lands. Big slimes are too
   * heavy to jump: they heave and roll instead. `up` is screen pixels at normal size. Set on: false for the old look. */
  var HOP = { on: true, up: 12, stretch: 0.03, crouch: 0.03, land: 0.05, shade: 0.3,
              t: [0.13, 0.22, 0.72, 0.80],        /* crouch ends, leaves the ground, lands, flattest: the same beats the frames are drawn to (make_slimes.py HOP_T) */
              big: { up: 4, wave: 0.03 } };
  /* where a walking slime is in its hop, from the same clock that picks its frame.
   * The frames carry the shape (26 of them: crouch, lean, stretch, flatten, wobble); this carries the height,
   * which a frame has no room for, and a touch more squash.  -> { air 0..1 height, sx, sy body squash } */
  function hopAt(wk, n, big) {
    var p = ((wk.tt * wk.fps) / Math.max(1, n)) % 1, u, s = 0, air = 0, T = HOP.t;
    if (big) {
      s = Math.sin(2 * Math.PI * p - 1.0);
      return { air: Math.max(0, Math.sin(2 * Math.PI * p - 2.2)) * 0.9, sy: 1 - HOP.big.wave * s, sx: 1 + HOP.big.wave * s };
    }
    if (p < T[0]) s = HOP.crouch * (p / T[0]);
    else if (p < T[1]) s = HOP.crouch - (HOP.crouch + HOP.stretch) * ((p - T[0]) / (T[1] - T[0]));
    else if (p < T[2]) { u = (p - T[1]) / (T[2] - T[1]); air = Math.sin(Math.PI * u); s = -HOP.stretch * Math.abs(Math.cos(Math.PI * u)); }
    else if (p < T[3]) s = -HOP.stretch + (HOP.land + HOP.stretch) * ((p - T[2]) / (T[3] - T[2]));
    else s = HOP.land * Math.pow(1 - (p - T[3]) / (1 - T[3]), 2);
    return { air: air, sx: 1 + s * 0.8, sy: 1 - s };
  }

  function walkInfo(id, t, moving, fly, phase, pace) {
    var off = official[id], cat, n, fps, still, cyc, tt;
    tt = (t || 0) + (phase ? ((phase * 0.377) % 1.9) : 0);
    if (off && off.walk && off.walk[0]) { n = off.walk.length; still = false; }
    else if (off && off.idle && off.idle[0]) { n = off.idle.length; still = true; }
    else { cat = catalogOf(id); n = (cat.walk || cat.idle || [0]).length; still = n <= 2; }
    fps = (off && off.fps) || 8;
    if (off && off.wfps && (moving || fly) && !still) fps = off.wfps;      /* the walk frames' own pace (26 of them at 36 a second) */
    if (moving && !fly) fps *= WALK_FEEL.rate * (pace || 1);
    cyc = still ? 2.3 * (pace || 1) : fps / Math.max(1, n);
    return { tt: tt, fps: fps, still: still, cyc: cyc, steps: tt * cyc * 2 };
  }

  /* how far through its hop a walking slime is at time t, 0..1 (0 = starting to crouch) */
  function hopPhase(id, t, pace) {
    var w = walkInfo(id, t, true, false, 0, pace), off = official[id];
    if (!off || !off.walk || !off.walk.length || w.still) return 0;
    return ((w.tt * w.fps) / off.walk.length) % 1;
  }
  /* true on the frame a foot comes down (for dust) */
  function footfall(id, t, dt, phase, pace) {
    var w = walkInfo(id, t, true, false, phase, pace), off = official[id], n, a, b;
    if (HOP.on && !w.still && off && off.walk && off.walk.length) {      /* once a hop, as it lands */
      n = off.walk.length; a = (w.tt * w.fps) / n; b = ((w.tt - (dt || 0.016)) * w.fps) / n;
      return Math.floor(a - HOP.t[2]) !== Math.floor(b - HOP.t[2]);
    }
    return Math.floor(w.steps) !== Math.floor(w.steps - (dt || 0.016) * w.cyc * 2);
  }

  var FRAME_FILTER = {};
  function den0(id) { return sheetDensity(id); }
  function drawCreature(ctx, id, x, y, facing, scale, t, flash, desperation, moving, phase, pace, tint) {
    if (!speciesReady(id) && atlasRec(id)) {
      if (global.DBH && global.DBH.drawLog && global.DBH.drawLog.on) global.DBH.drawLog.note(id, { notReady: true });
      loadAtlas(id);
      var ph = ensureHeight(id);
      shadow(ctx, x, y, Math.max(0.7, ph / 56), 0.3);
      ctx.save();
      ctx.fillStyle = flash ? "#fff" : "#8892a4";
      ctx.beginPath();
      ctx.ellipse(Math.round(x), Math.round(y - ph * 0.45), Math.max(6, ph * 0.35), Math.max(8, ph * 0.45), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    var cat = catalogOf(id);
    var fly = (global.DBH && global.DBH.ENEMIES && global.DBH.ENEMIES[id] && global.DBH.ENEMIES[id].fly) || cat.fly;
    var anim = moving || fly ? "walk" : "idle";
    var wk = walkInfo(id, t, moving, fly, phase, pace);
    var fi = animFrame(wk.tt, moving, fly, official[id] && official[id].fps ? wk.fps : 0);
    /* a still picture (t = 0, not moving: portraits, the egg grid, the morph log): its most
     * typical idle frame, never one caught mid-blink (17z33) */
    if (!t && !moving) fi = stillFrame(id, anim);
    var sheet = getSheet(slimeLook(id, phase), anim, fi, flash);
    if (FRAME_FILTER[id]) sheet = FRAME_FILTER[id](sheet, den0(id), anim, fi) || sheet;         /* Dec 3: a frame drawn another way for a moment (gummy-hatch.js) */
    if (tint && !flash) sheet = tintCanvas(sheet, tint);
    var stride = moving && !fly && wk.still;
    var air = stride ? Math.abs(Math.sin(wk.steps * Math.PI * 0.5)) : 0;
    var isOff = !!(official[id] && official[id].idle && official[id].idle.length);
    var mul = isOff ? officialDrawScale(id, scale) : compatScale(scale);
    /* a fine-detail sheet (hd: 2 in js/up-atlas-index.js) has twice the pixels for the same slime, so it is drawn at
     * half the scale: `smul` is the scale the same slime would have had on a plain sheet, for anything sized by it */
    var den = sheetDensity(id), smul = mul * den;
    var spread = isOff ? Math.max(0.7, sheet.width / den / 64) : (cat.spread || 1);
    var hop = null, arec, hopBig = false;
    if (HOP.on && moving && !fly && !wk.still && isOff && !/^egg/.test(id)) {
      arec = atlasRec(id);
      var hopBig = !!(arec && (arec.slime ? arec.slime.size === "giant" : arec.w / den >= 44));
      hop = hopAt(wk, official[id].walk.length, hopBig);
    }
    shadow(ctx, x, y, spread * Math.min(smul, 2) * 0.55 * (1 - air * (wk.still ? 0.16 : 0.07)) * (hop ? 1 - hop.air * HOP.shade : 1), (desperation ? 0.5 : 0.32) * (hop ? 1 - hop.air * 0.3 : 1));
    if (desperation) {
      var pulse = 1 + Math.sin((t || 0) * 9) * 0.14;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.4 + Math.sin((t || 0) * 11) * 0.12;
      ctx.fillStyle = "#ff6a18";
      ctx.beginPath();
      ctx.ellipse(Math.round(x), Math.round(y) - 10 * smul, 20 * pulse * smul * cat.spread, 24 * pulse * smul, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd060";
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.ellipse(Math.round(x), Math.round(y) - 10 * smul, 12 * pulse * smul, 14 * pulse * smul, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    var squashX = flash ? 1.14 : 1;
    var squashY = flash ? 0.86 : 1;
    var bob;
    if (isOff && official[id].idle && official[id].idle.length > 1) bob = 0;
    else if (isOff) bob = Math.sin((t || 0) * 5) * (moving ? 0 : 1.5);
    else bob = (cat.fly ? Math.sin((t || 0) * 8) * 3 : Math.sin((t || 0) * 5) * (moving ? 0 : 1)) * mul;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (stride) {
      var land = Math.pow(1 - air, 3);
      var sq = 1 + (wk.still ? WALK_FEEL.stillSquash : WALK_FEEL.squash) * land - (wk.still ? 0.05 : 0.02) * air;
      squashX *= sq; squashY /= sq;
      bob -= air * (wk.still ? WALK_FEEL.stillHop : WALK_FEEL.hop) * Math.min(smul, 1.6);
    }
    if (hop) {
      squashX *= hop.sx; squashY *= hop.sy;
      bob -= hop.air * (hopBig ? HOP.big.up : HOP.up) * Math.min(Math.max(smul, 0.8), 1.8);
    }
    lastDraw.sheet = sheet; lastDraw.mul = mul; lastDraw.den = den; lastDraw.bob = bob; lastDraw.sy = squashY; lastDraw.sx = squashX; lastDraw.face = facing < 0 ? -1 : 1;
    /* Dec 5: the draw log (sprite-check.js, ?drawlog): what each slime was drawn with, the moment it was drawn */
    var DL = global.DBH && global.DBH.drawLog;
    if (DL && DL.on) DL.note(id, { anim: anim, fi: fi, sheet: sheet, mul: mul, sx: squashX, sy: squashY, bob: bob, x: x, y: y, a: ctx.globalAlpha, op: ctx.globalCompositeOperation, gl: !!ctx._r, t: t, moving: !!moving, hop: hop ? +hop.air.toFixed(2) : null });
    ctx.translate(Math.round(x), Math.round(y + bob));
    ctx.scale((facing < 0 ? -1 : 1) * mul * squashX, mul * squashY);
    ctx.drawImage(sheet, Math.round(-sheet.width / 2), Math.round(-sheet.height + 5 * den));
    ctx.restore();
  }

  function drawPartner(ctx, form, x, y, facing, scale, t, flash, desperation, moving, phase, pace) {
    drawCreature(ctx, form, x, y, facing, scale, t, flash, desperation, moving, phase, pace);
  }

  function drawEnemy(ctx, type, x, y, t, flash, facing, scale, phase, pace, tint) {
    var DW = global.DBH && global.DBH.dwarves; if (DW && DW.kindOf(type) && DW.drawType(ctx, type, x, y, scale)) return;   /* Dec 4: a dwarf (dwarves.js) */
    drawCreature(ctx, type, x, y, facing, scale || 1, t, flash, false, true, phase, pace, tint);
  }

  /* A Crowned slime (data.js CROWNED): the same sprite, allowed to be really big. */
  var lastDraw = { sheet: null, mul: 1, den: 1, bob: 0, sy: 1 };      /* what drawCreature last drew, for the crown */
  /* the first row of a frame with anything in its middle third: the top of the head */
  function headRow(sheet) {
    var w, h, d, x, y, x0, x1;
    if (!sheet) return 0;
    if (sheet.__head != null) return sheet.__head;
    w = sheet.width; h = sheet.height; x0 = Math.floor(w * 0.36); x1 = Math.ceil(w * 0.64);
    try { d = sheet.getContext("2d").getImageData(x0, 0, x1 - x0, h).data; } catch (e) { return (sheet.__head = Math.round(h * 0.3)); }
    for (y = 0; y < h; y++) for (x = 0; x < x1 - x0; x++) if (d[(y * (x1 - x0) + x) * 4 + 3] > 40) return (sheet.__head = y);
    return (sheet.__head = h);
  }
  /* Dec 1 (hats.js): where a hat sits on this frame. top: the row the head starts on. cx: the middle of the
   * head there, from the middle of the frame. w: how wide the head is a little way down. tilt: which way the
   * top of the head leans (radians, + is down to the right). All in the frame's own pixels; read once a frame. */
  function headAnchor(sheet) {
    var w, h, d, x, y, top = -1, bot = 0, depth, l, r, row, a, yl, yr, xl, xr, col;
    if (!sheet) return null;
    if (sheet.__anchor) return sheet.__anchor;
    w = sheet.width; h = sheet.height;
    a = { top: headRow(sheet), cx: 0, w: w * 0.6, tilt: 0 };
    try { d = sheet.getContext("2d").getImageData(0, 0, w, h).data; } catch (e) { return (sheet.__anchor = a); }
    function on(px, py) { return px >= 0 && py >= 0 && px < w && py < h && d[(py * w + px) * 4 + 3] > 40; }
    /* the top of the HEAD, not of whatever floats over it (a spark, a bubble, a horn tip): the first row
     * with a solid run of body a quarter as wide as the body gets */
    var need = 3, run, widest = 0;
    for (y = 0; y < h; y++) { run = 0; for (x = 0; x < w; x++) { if (on(x, y)) { run++; if (run > widest) widest = run; } else run = 0; } }
    need = Math.max(3, Math.round(widest * 0.25));              /* a quarter as wide as the body at its widest: feelers, horns and sparks are thinner than that */
    /* Dec 3: climb from the body's widest row while each row above still has a solid run, so a thing floating over
     * it (a Goldie's drop, coins, a crown of drops) is never taken for its head */
    var wrow = 0, wbest = -1, rowRun;
    for (y = 0; y < h; y++) { rowRun = 0; run = 0; for (x = 0; x < w; x++) { if (on(x, y)) { run++; if (run > rowRun) rowRun = run; } else run = 0; } if (rowRun > wbest) { wbest = rowRun; wrow = y; } }
    function solid(yy) { var rr = 0, xx; for (xx = 0; xx < w; xx++) { if (on(xx, yy)) { rr++; if (rr >= need) return true; } else rr = 0; } return false; }
    top = wrow; while (top > 0 && solid(top - 1)) top--;
    if (top < 0) top = a.top;
    a.top = top;
    for (y = h - 1; y > top; y--) { for (x = 0; x < w; x++) if (on(x, y)) { bot = y; break; } if (bot) break; }
    a.bh = Math.max(2, bot - top);                              /* Dec 3: the body's height, for face wear (wear.js) */
    /* Dec 3: its eyes, for glasses and the like (wear.js): the middle row of the dark pixels inside the body (not
     * its outline: a dark pixel with body all round it) in the upper part of it, above where a mouth would be */
    (function () {
      var ys = [], yy, xx, i0, lum;
      function dark(px, py) { i0 = (py * w + px) * 4; lum = d[i0] * 0.3 + d[i0 + 1] * 0.59 + d[i0 + 2] * 0.11; return d[i0 + 3] > 200 && lum < 55; }
      for (yy = top + 2; yy < top + (bot - top) * 0.55; yy++) for (xx = 2; xx < w - 2; xx++)
        if (dark(xx, yy) && on(xx - 2, yy) && on(xx + 2, yy) && on(xx, yy - 2) && on(xx, yy + 2)) ys.push(yy);
      if (ys.length >= 4) { ys.sort(function (p, q) { return p - q; }); a.eye = ys[ys.length >> 1] - top; }
    })();
    depth = Math.max(2, Math.round((bot - top) * 0.2));
    row = Math.min(h - 1, top + depth);
    /* the head at that depth: the run of body that the middle of the frame sits in */
    /* start from the middle of that first solid run, so a lopsided slime's hat sits on its head and not over its shoulder */
    var rl = -1, rr = -1; run = 0;
    for (x = 0; x < w; x++) { if (on(x, top)) { run++; if (run >= need) { rr = x; if (rl < 0) rl = x - run + 1; } } else if (rr >= 0) break; else run = 0; }
    x = rl >= 0 ? Math.round((rl + rr) / 2) : Math.round(w / 2); if (!on(x, row)) { for (col = 1; col < w / 2; col++) { if (on(x + col, row)) { x += col; break; } if (on(x - col, row)) { x -= col; break; } } }
    l = x; while (l > 0 && on(l - 1, row)) l--;
    r = x; while (r < w - 1 && on(r + 1, row)) r++;
    a.w = Math.max(4, r - l + 1); a.cx = (l + r) / 2 - (w - 1) / 2;
    /* its lean: how much lower the top of the body is a third of the way out on one side than on the other */
    xl = Math.round((l + r) / 2 - a.w * 0.3); xr = Math.round((l + r) / 2 + a.w * 0.3);
    yl = top; while (yl < h - 1 && !on(xl, yl)) yl++;
    yr = top; while (yr < h - 1 && !on(xr, yr)) yr++;
    a.tilt = Math.max(-0.22, Math.min(0.22, Math.atan2(yr - yl, Math.max(1, xr - xl))));
    return (sheet.__anchor = a);
  }
  /* Draws it, bulged by sx / sy about its feet (its gait), and returns where the top of its head is on screen
   * in this very frame, so the crown can sit on it. */
  function drawCrowned(ctx, type, x, y, t, flash, facing, scale, phase, sx, sy) {
    sx = sx || 1; sy = sy || 1;
    bigCap = 215;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sx, sy); ctx.translate(-Math.round(x), -Math.round(y));
    lastDraw.sheet = null;
    try { drawCreature(ctx, type, x, y, facing, scale || 1, t, flash, false, true, phase); } finally { bigCap = 0; ctx.restore(); }
    if (!lastDraw.sheet) return null;
    var up = (lastDraw.sheet.height - headRow(lastDraw.sheet) - 5 * lastDraw.den) * lastDraw.mul * lastDraw.sy;
    return { y: Math.round(y) + (lastDraw.bob - up) * sy, w: (((atlasRec(type) || {}).bw) || lastDraw.sheet.width * 0.8) * lastDraw.mul * sx,
      hat: lastHatAnchor(x, y, sx, sy) };                               /* for a hat (hats.js): the head itself in this frame */
  }
  /* Where a hat goes on the slime that was JUST drawn at (x, y) (drawPartner, drawEnemy, drawCrowned), or null.
   * sx, sy: any extra squash the caller put on it about its feet. hats.js draws with it. */
  function lastHatAnchor(x, y, sx, sy) {
    var an, fc, qx;
    if (!lastDraw.sheet) return null;
    sx = sx || 1; sy = sy || 1;
    an = headAnchor(lastDraw.sheet) || { cx: 0, w: lastDraw.sheet.width * 0.6, tilt: 0 }; fc = lastDraw.face || 1; qx = (lastDraw.sx || 1) * sx;
    return { x: Math.round(x) + fc * an.cx * lastDraw.mul * qx, y: Math.round(y) + (lastDraw.bob - (lastDraw.sheet.height - (an.top != null ? an.top : headRow(lastDraw.sheet)) - 5 * lastDraw.den) * lastDraw.mul * lastDraw.sy) * sy,
      w: an.w * lastDraw.mul * qx, head: an.w / (lastDraw.den || 1), tilt: fc * an.tilt, px: lastDraw.mul, den: lastDraw.den, sx: qx, sy: lastDraw.sy * sy,
      bh: (an.bh || 0) * lastDraw.mul * lastDraw.sy * sy, face: fc,
      eye: an.eye != null ? an.eye * lastDraw.mul * lastDraw.sy * sy : null };
  }
  /* how far above its feet the top of a Crowned slime's body is on screen, and how wide the body is */
  function crownedBox(type, scale) {
    var rec = atlasRec(type), src = official[type] && official[type].idle && official[type].idle[0], mul, h, w;
    bigCap = 215;
    try { mul = (official[type] && official[type].idle && official[type].idle.length) ? officialDrawScale(type, scale) : compatScale(scale); } finally { bigCap = 0; }
    h = (rec && rec.bh) || (src ? src.height : 24); w = (rec && rec.bw) || (src ? src.width : 24);
    return { top: h * mul - 2 * mul * sheetDensity(type), w: w * mul, mul: mul };
  }

  var silCache = {};
  function drawSilhouette(ctx, id, x, y, scale) {
    var sheet = getSheet(id, "idle", 0, false);
    var baked = silCache[id];
    if (!baked || baked.src !== sheet) {
      var m = makeCanvas(sheet.width, sheet.height);
      m.ctx.drawImage(sheet, 0, 0);
      m.ctx.globalCompositeOperation = "source-atop";
      m.ctx.fillStyle = "#1a2840";
      m.ctx.fillRect(0, 0, sheet.width, sheet.height);
      baked = { src: sheet, canvas: m.canvas };
      silCache[id] = baked;
    }
    var mul = compatScale(scale);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(mul, mul);
    ctx.drawImage(baked.canvas, Math.round(-sheet.width / 2), Math.round(-sheet.height + 5 * sheetDensity(id)));
    ctx.restore();
  }

  function itemCanvas(kind, frame) {
    var key = kind + ":" + (frame || 0);
    if (itemSheets[key]) return itemSheets[key];
    var FA = global.DBH && global.DBH.farmArt;
    var art = FA && FA.itemIcon && FA.itemIcon(kind);
    if (art) {
      /* Ranch icons are 1 art px per canvas px; bake to the game's 3x. */
      var cv = document.createElement("canvas");
      cv.width = art.width * SCALE; cv.height = art.height * SCALE;
      var g2 = cv.getContext("2d");
      g2.imageSmoothingEnabled = false;
      g2.drawImage(art, 0, 0, cv.width, cv.height);
      itemSheets[key] = cv;
      return cv;
    }
    if (kind === "xp") itemSheets[key] = bake(frame ? XP1 : XP0, false);
    else if (kind === "bits") itemSheets[key] = getIcon("bits") || bake(TOY, false);
    else itemSheets[key] = bake(TOY, false);
    return itemSheets[key];
  }

  function drawItem(ctx, kind, x, y, t) {
    var frame = kind === "xp" ? (Math.floor((t || 0) * 6) % 2) : 0;
    var c = itemCanvas(kind, frame);
    var bob = Math.sin((t || 0) * 6 + x) * 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y + bob));
    if (kind === "xp" || kind === "bits" || kind === "heal") {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = kind === "bits" ? "#f0c020" : (kind === "heal" ? "#7cf0c0" : "#7cf0c0");
      ctx.beginPath();
      ctx.arc(0, 0, kind === "heal" ? 12 : 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }
    if (kind === "heal") {
      ctx.fillStyle = "#2e8a58";
      ctx.fillRect(-3, -9, 6, 18);
      ctx.fillRect(-9, -3, 18, 6);
      ctx.fillStyle = "#b8ffd0";
      ctx.fillRect(-2, -8, 4, 16);
      ctx.fillRect(-8, -2, 16, 4);
      ctx.restore();
      return;
    }
    ctx.drawImage(c, Math.round(-c.width / 2), Math.round(-c.height / 2));
    ctx.restore();
  }

  function drawXpOrb(ctx, x, y, t) { drawItem(ctx, "xp", x, y, t); }
  function drawFish(ctx, x, y, t) { drawItem(ctx, "fish", x, y, t); }
  function drawBerry(ctx, x, y, t) { drawItem(ctx, "berry", x, y, t); }
  function drawToy(ctx, x, y, t) { drawItem(ctx, "toy", x, y, t); }
  function drawHeal(ctx, x, y, t) { drawItem(ctx, "heal", x, y, t); }
  function drawPickup(ctx, kind, x, y, t) { drawItem(ctx, kind, x, y, t); }

  function decorRows(kind) {
    if (kind === 1 || kind === "rock") return ROCK;
    if (kind === 2 || kind === "shrine") return SHRINE;
    if (kind === "monolith") return MONOLITH;
    if (kind === "tallgrass") return TALLGRASS;
    if (kind === "flower") return FLOWER;
    if (kind === "flower2") return FLOWER2;
    return TREE;
  }

  function decorCanvas(kind) {
    /* Nov 16: every field prop is painted by js/terrain-art.js at one pixel scale; the 3x art below is the fallback */
    var TA = global.DBH && global.DBH.terrainArt, base = TA && TA.has(kind) ? TA.canvas(kind) : null;
    if (base) {
      var sn = global.DBH.world && global.DBH.world.season, SS = global.DBH.seasons, sk = "ta:" + kind + "@" + sn;
      if (!sn || sn === "summer" || !SS || !SS.recolorProp || TA.NOSEASON[kind]) return base;
      if (!decorSheets[sk]) decorSheets[sk] = SS.recolorProp(base, kind.indexOf("meadow") === 0 ? "tallgrass" : kind, sn);
      return decorSheets[sk];
    }
    /* biome props (cactus, pole, crystal, server...) are drawn by js/biomes.js */
    var BI = global.DBH && global.DBH.biomes, custom = BI && BI.customProp && (BI.ART[kind] || kind === "snowtree" || kind === "snowrock") ? BI.customProp(kind) : null;
    if (custom) return custom;
    if (!decorSheets[kind]) decorSheets[kind] = bake(decorRows(kind), false);
    var season = global.DBH && global.DBH.world && global.DBH.world.season;
    var S = global.DBH && global.DBH.seasons;
    if (!season || season === "summer" || !S || !S.recolorProp) return decorSheets[kind];
    var key = kind + "@" + season;
    if (!decorSheets[key]) decorSheets[key] = S.recolorProp(decorSheets[kind], kind, season);
    return decorSheets[key];
  }

  function basePropCanvas(kind) {
    if (!decorSheets[kind]) decorSheets[kind] = bake(decorRows(kind), false);
    return decorSheets[kind];
  }
  function getProp(kind) {
    return decorCanvas(kind);
  }

  function propSpread(kind) {
    var TA = global.DBH && global.DBH.terrainArt;
    if (TA && TA.SPREAD[kind] != null) return TA.SPREAD[kind];
    if (kind === "tree" || kind === 0) return 1.2;
    if (kind === "monolith") return 1.05;
    if (kind === "shrine" || kind === 2) return 0.95;
    if (kind === "tallgrass") return 0.7;
    if (kind === "rock" || kind === 1) return 0.85;
    if (global.DBH && global.DBH.biomes && global.DBH.biomes.SPREAD[kind]) return global.DBH.biomes.SPREAD[kind];
    return 0.45;
  }

  function drawDecor(ctx, x, y, kind) {
    drawProp(ctx, kind, x, y);
  }

  /* sway (17z33): screen pixels the crown leans by in the wind. The sprite is drawn in two slices: the
   * trunk (bottom 40%, cut on an art-pixel row) stays put and the crown above it moves, with the shadow
   * left where the tree stands. */
  function drawProp(ctx, kind, x, y, sway) {
    var c = decorCanvas(kind), sp = propSpread(kind), a = atlasOf(c), X = Math.round(x - c.width / 2), Y = Math.round(y - c.height + 6), top, k;
    if (sp > 0) shadow(ctx, x, y, sp, 0.3);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (sway) {
      top = Math.round(c.height * 0.6 / 3) * 3;
      k = a ? a.h / c.height : 1;
      if (a) {
        ctx.drawImage(a.cv, a.sx, a.sy + top * k, a.w, a.h - top * k, X, Y + top, c.width, c.height - top);
        ctx.drawImage(a.cv, a.sx, a.sy, a.w, top * k, X + sway, Y, c.width, top);
      } else {
        ctx.drawImage(c, 0, top, c.width, c.height - top, X, Y + top, c.width, c.height - top);
        ctx.drawImage(c, 0, 0, c.width, top, X + sway, Y, c.width, top);
      }
    } else if (a) ctx.drawImage(a.cv, a.sx, a.sy, a.w, a.h, X, Y, c.width, c.height);
    else ctx.drawImage(c, X, Y);
    ctx.restore();
  }

  function tileCanvas(kind) {
    if (tiles[kind]) return tiles[kind];
    var rows = TILE_GRASS_A;
    if (kind === 1) rows = TILE_GRASS_B;
    else if (kind === 2) rows = TILE_DIRT;
    else if (kind === 3) rows = TILE_RAISED;
    tiles[kind] = bake(rows, false);
    return tiles[kind];
  }

  function drawTile(ctx, x, y, kind) {
    var c = tileCanvas(kind);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, Math.round(x), Math.round(y));
  }

  function getIcon(name) {
    if (icons[name]) return icons[name];
    var rows = ICO[name];
    if (!rows) return null;
    icons[name] = bake(rows, false);
    return icons[name];
  }

  function drawIcon(ctx, name, x, y, mul) {
    var c = getIcon(name);
    if (!c) return;
    mul = mul || 1;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, Math.round(x), Math.round(y), Math.round(c.width * mul), Math.round(c.height * mul));
    ctx.restore();
  }

  function drawGlyph(ctx, ch, x, y, px, color) {
    var g = GLYPH[ch] || GLYPH[" "];
    var i, j;
    ctx.fillStyle = color || C.Y;
    for (i = 0; i < g.length; i++) {
      for (j = 0; j < g[i].length; j++) {
        if (g[i].charAt(j) === "X") ctx.fillRect(x + j * px, y + i * px, px, px);
      }
    }
  }

  function drawWord(ctx, text, x, y, px, color, gap) {
    var i, ch, w = 5, advance = (w + (gap || 1)) * px;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      drawGlyph(ctx, ch, x + i * advance, y, px, color);
    }
    return text.length * advance;
  }

  function drawLogo(ctx, w, h, t) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#071018";
    ctx.fillRect(0, 0, w, h);
    var px = Math.max(3, Math.floor(w / 92));
    var title = "SLIMES";
    var tw = title.length * 6 * px;
    var x0 = Math.round((w - tw) / 2);
    var y0 = Math.round(h * 0.18);
    drawWord(ctx, title, x0 + px, y0 + px, px, "#3a1808", 1);
    drawWord(ctx, title, x0, y0, px, C.Y, 1);
    var sub = "BULLET HEAVEN";
    var sp = Math.max(2, px - 1);
    var sw = sub.length * 6 * sp;
    drawWord(ctx, sub, Math.round((w - sw) / 2), y0 + 6 * px + 8, sp, C.O, 1);
    drawCreature(ctx, "plub", w * 0.5, h * 0.82, 1, 1.15, t || 0, false, false, false);
    ctx.restore();
  }

  function paintPreview(ctx, w, h) {
    var names = [
      "plub", "plubar", "pluboom", "plubomar", "volmar",
      "nimb", "nimbor", "nimbaro", "nimborus",
      "belin", "brim", "bel", "bolbum"
    ];
    var labels = [
      "Plub", "Plubar", "Pluboom", "Plubomar", "Volmar",
      "Nimb", "Nimbor", "Nimbaro", "Nimborus",
      "Belin", "Brim", "Bel", "Bolbum"
    ];
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#0b1622";
    ctx.fillRect(0, 0, w, h);
    var colW = w / 5;
    var rowH = (h - 70) / 3;
    var i, x, y, id;
    ctx.fillStyle = C.Y;
    ctx.font = "bold 22px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Slime Coliseum  —  Sprite Sheet (WIP)", w / 2, 36);
    drawKeeper(ctx, 70, 48, 1, 0.2, false, false, true);
    ctx.fillStyle = "#e8f0f8";
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillText("Keeper", 70, 62);

    for (i = 0; i < names.length; i++) {
      id = names[i];
      x = (i % 5) * colW + colW / 2;
      y = 70 + Math.floor(i / 5) * rowH + rowH * 0.68;
      ctx.fillStyle = "rgba(8,20,28,0.7)";
      ctx.fillRect((i % 5) * colW + 10, 54 + Math.floor(i / 5) * rowH, colW - 20, rowH - 16);
      drawCreature(ctx, id, x, y, 1, 1, 0.2, false, false, false);
      ctx.fillStyle = "#e8f0f8";
      ctx.font = "13px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labels[i], x, y + 18);
    }
  }

  function drawParallax(ctx, camX, camY, viewW, viewH, t, reduced) {
    var g = ctx.createLinearGradient(0, 0, 0, viewH);
    g.addColorStop(0, "#08101c");
    g.addColorStop(0.4, "#0c1a24");
    g.addColorStop(1, "#10241c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
    var i, seed, px, py, w;
    /* Distant ridge silhouettes — slow parallax, few shapes, no grid noise. */
    ctx.fillStyle = "rgba(10, 28, 36, 0.55)";
    for (i = 0; i < 5; i++) {
      seed = i * 173.7;
      w = 180 + (seed % 160);
      px = ((seed * 13 - camX * 0.08) % (viewW + w)) - w * 0.4;
      py = viewH * 0.42 + (i % 3) * 16;
      ctx.beginPath();
      ctx.ellipse(px, py, w, 28 + (i % 3) * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (reduced) return;
    ctx.fillStyle = "rgba(200, 230, 240, 0.28)";
    for (i = 0; i < 18; i++) {
      seed = i * 97.13;
      px = ((seed * 53 + camX * 0.05) % (viewW + 40)) - 20;
      py = ((seed * 17) % (viewH * 0.45));
      ctx.fillRect(Math.round(px), Math.round(py), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
  }

  /* With the WebGL renderer each radial gradient is a 256x256 texture stretched over the screen,
   * so the warm light and the dark edge were two full-screen passes every frame. Layered once into
   * one texture ("over" stacks exactly), they're drawn in one pass and look the same (17z33). */
  var vigTex = null;
  function vignetteTex() {
    if (vigTex || typeof document === "undefined") return vigTex;
    var c = document.createElement("canvas"), g, grd;
    c.width = 256; c.height = 256; g = c.getContext("2d");
    grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255, 236, 196, 0.08)"); grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(0,0,0,0)"); grd.addColorStop(1, "rgba(10,12,8,0.42)");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    vigTex = c;
    return c;
  }
  function drawVignette(ctx, viewW, viewH, desperation, t) {
    if (ctx && ctx.isWebGL && vignetteTex()) {
      var sm = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(vigTex, 0, 0, viewW, viewH);
      ctx.imageSmoothingEnabled = sm;
      if (desperation) {
        var pulse0 = 0.28 + Math.sin((t || 0) * 8) * 0.08;
        var dg0 = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.2, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.7);
        dg0.addColorStop(0, "rgba(0,0,0,0)");
        dg0.addColorStop(1, "rgba(160,20,0," + pulse0 + ")");
        ctx.fillStyle = dg0;
        ctx.fillRect(0, 0, viewW, viewH);
      }
      return;
    }
    var light = ctx.createRadialGradient(viewW * 0.2, viewH * 0.12, 8, viewW * 0.2, viewH * 0.12, Math.max(viewW, viewH) * 0.85);
    light.addColorStop(0, "rgba(255, 236, 196, 0.08)");
    light.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, viewW, viewH);
    var vg = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.32, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.78);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(10,12,8,0.42)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, viewW, viewH);
    if (desperation) {
      var pulse = 0.28 + Math.sin((t || 0) * 8) * 0.08;
      var dg = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.2, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.7);
      dg.addColorStop(0, "rgba(0,0,0,0)");
      dg.addColorStop(1, "rgba(160,20,0," + pulse + ")");
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, viewW, viewH);
    }
  }


  var eggArt = {};
  var eggReady = false;
  var EGG_TARGET_H = 30;

  /* One egg per Sprout (Isaac, Dec 1: "only as many eggs as there are beginning forms"): each line has a single
   * shell, its own pattern in its own colours, drawn by scripts/art/make_eggs.py as <frame>_p0.png. The frame
   * "egg_any" stands for an egg that isn't one line's (the random egg, a Hatchery mystery egg): it shows one of the
   * lines' eggs, picked by the number passed as `variant`. */
  var EGG_PATTERNS = 1;
  var eggPattern = {};
  function allEggFrames() {
    var list = (global.DBH && global.DBH.EGGS) || [], out = [], i;
    for (i = 0; i < list.length; i++) if (list[i].frame) out.push(list[i].frame);
    return out.length ? out : ["egg_08", "egg_09"];
  }
  /* Shell pictures are fetched the first time an egg is shown (there are a
   * couple of hundred); until one arrives the plain egg stands in. */
  var eggAsked = {};
  /* a line's egg picture is named after its Sprout's sheet (egg_<sheet name>_p0.png) */
  function eggFile(frameId) {
    var id = String(frameId).replace(/^egg_/, ""), rec = atlasIndex[id], m = rec && /([^\/]+)\.png$/.exec(rec.image || "");
    return m ? "egg_" + m[1] : frameId;
  }
  function eggSheet(frameId, pat) {
    var key = frameId + "_p" + pat;
    if (eggArt[key]) return eggArt[key];
    if (!eggAsked[key]) {
      eggAsked[key] = 1;
      loadImage("assets/sprites/frames/eggs/" + eggFile(frameId) + "_p" + pat + ".png").then(function (img) { eggArt[key] = canvasFromImage(img); }).catch(function () {});
    }
    return eggArt[frameId] || eggArt.egg_08;
  }
  function rollEggPattern(frameId) {
    var ids = frameId ? [frameId] : allEggFrames(), i, n;
    for (i = 0; i < ids.length; i++) {
      do { n = Math.floor(Math.random() * EGG_PATTERNS); } while (EGG_PATTERNS > 1 && n === eggPattern[ids[i]]);
      eggPattern[ids[i]] = n;
    }
    return frameId ? eggPattern[frameId] : null;
  }
  rollEggPattern();

  function loadEggSprites() {
    var ids = ["egg_08", "egg_09"];
    var jobs = ids.map(function (id) {
      return loadImage("assets/sprites/frames/eggs/" + id + ".png").then(function (img) {
        var c = canvasFromImage(img);
        eggArt[id] = c;
      }).catch(function (err) { if (id.indexOf("_p") < 0) throw err; });
    });
    return Promise.all(jobs).then(function () { eggReady = true; return true; }).catch(function (err) {
      console.warn("Egg frames failed to load:", err);
      eggReady = Object.keys(eggArt).length > 0;
    });
  }

  function eggFrameAt(n) { var fr = allEggFrames(); return fr[((((n | 0) % fr.length) + fr.length) % fr.length)]; }
  function drawEgg(ctx, frameId, x, y, t, flash, hatchTense, variant) {
    if (frameId === "egg_any") { frameId = eggFrameAt(variant == null ? 0 : variant); variant = 0; }
    var pat = variant != null ? ((variant % EGG_PATTERNS) + EGG_PATTERNS) % EGG_PATTERNS : eggPattern[frameId];
    if (pat == null) pat = rollEggPattern(frameId);
    var sheet = eggSheet(frameId, pat);
    var bob = Math.sin((t || 0) * 6) * 2;
    var tilt = Math.sin((t || 0) * 7.5) * (hatchTense ? 0.22 : 0.1);
    var squash = 1 + Math.sin((t || 0) * 12) * (hatchTense ? 0.08 : 0.04);
    shadow(ctx, x, y, 0.7, 0.28);
    if (!sheet) {
      ctx.save();
      ctx.fillStyle = flash ? "#fff" : "#e88928";
      ctx.beginPath();
      ctx.ellipse(Math.round(x), Math.round(y - 16 + bob), 10, 14, tilt, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    var targetH = EGG_TARGET_H;
    var mul = targetH / sheet.height;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y + bob));
    ctx.rotate(tilt);
    ctx.scale(mul * (flash ? 1.08 : 1) * squash, mul * (flash ? 0.92 : 1) / squash);
    ctx.drawImage(sheet, Math.round(-sheet.width / 2), Math.round(-sheet.height + 2));
    ctx.restore();
  }

  /* Dec 2 (Isaac: "cut them for good"): the hologram is gone. Its pictures, its nine colours' sheets, the mist it
   * stood on, its glow, its smoke and everything that drew it used to be here (about 480 lines), and
   * assets/sprites/frames/keepers/. What is left is the list of its old colour ids, because old saves and
   * rooms still carry one, and calls that now do nothing. */
  var KEEPER_IDS = [
    { id: "byte", name: "Cyan" }, { id: "glim", name: "Pink" }, { id: "zap", name: "Lime" }, { id: "ember", name: "Amber" },
    { id: "nyx", name: "Violet" }, { id: "null", name: "White" }, { id: "rune", name: "Red" }, { id: "echo", name: "Blue" }
  ];
  function getKeeperList() { return KEEPER_IDS; }
  function hasKeeper(id) { for (var i = 0; i < KEEPER_IDS.length; i++) if (KEEPER_IDS[i].id === id) return true; return false; }
  function drawKeeper() {}
  function litKeepers() {}

  function drawSweat(ctx, x, y, t) {
    var c = sheets["sweat"];
    if (!c) { sheets["sweat"] = bake(SWEAT, false); c = sheets["sweat"]; }
    var bob = Math.sin((t || 0) * 8) * 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(c, Math.round(x), Math.round(y + bob));
    ctx.restore();
  }

  function bakeAll() {
    var id, cat, a, f, anims, i;
    function bakeCat(map) {
      for (id in map) {
        cat = map[id];
        anims = ["idle", "walk"];
        for (a = 0; a < anims.length; a++) {
          if (!cat[anims[a]]) continue;
          for (f = 0; f < cat[anims[a]].length; f++) {
            getSheet(id, anims[a], f, false);
            getSheet(id, anims[a], f, true);
          }
        }
      }
    }
    bakeCat(FORMS);
    bakeCat(FOES);
    for (i = 0; i < 4; i++) tileCanvas(i);
    decorCanvas("tree"); decorCanvas("rock"); decorCanvas("shrine");
    decorCanvas("monolith"); decorCanvas("tallgrass"); decorCanvas("flower"); decorCanvas("flower2");
    decorCanvas(0); decorCanvas(1); decorCanvas(2);
    itemCanvas("xp", 0); itemCanvas("xp", 1); itemCanvas("meat", 0); itemCanvas("toy", 0);
    for (id in ICO) getIcon(id);
    itemCanvas("fish", 0); itemCanvas("berry", 0);
    sheets["sweat"] = bake(SWEAT, false);
  }

  try { bakeAll(); } catch (err) { console.error("Sprite bake failed:", err); }

  global.DBH = global.DBH || {};
  global.DBH.sprites = {
    SCALE: SCALE,
    colors: C,
    TILE: 16 * SCALE,
    makeCanvas: makeCanvas,
    bake: bake,
    bakePixels: bakePixels,
    setViewSize: setViewSize,
    getProp: getProp,
    basePropCanvas: basePropCanvas,
    setShiny: setShiny,
    shinyCanvas: shinyCanvas,
    getSheet: getSheet,
    drawProp: drawProp,
    propBox: function (kind) { var c = decorCanvas(kind); return { w: c.width, h: c.height }; },   /* Dec 5: game.js tree effects */
    officialScale: officialScale,
    bodyRadius: bodyRadius,
    visualHeight: visualHeight, STAGE_H: STAGE_H,
    visualWidth: visualWidth,
    drawPartner: drawPartner,
    frameFilter: FRAME_FILTER,
    drawKeeper: drawKeeper,
    drawSweat: drawSweat,
    drawFish: drawFish,
    drawBerry: drawBerry,
    drawPickup: drawPickup,
    drawEnemy: drawEnemy,
    drawCrowned: drawCrowned,
    crownedBox: crownedBox,
    drawSilhouette: drawSilhouette,
    drawXpOrb: drawXpOrb,
    drawToy: drawToy,
    drawHeal: drawHeal,
    drawDecor: drawDecor,
    drawTile: drawTile,
    drawIcon: drawIcon,
    getIcon: getIcon,
    drawLogo: drawLogo,
    drawWord: drawWord,
    paintPreview: paintPreview,
    drawParallax: drawParallax,
    drawVignette: drawVignette,
    litKeepers: litKeepers,
    headAnchor: headAnchor,
    lastHatAnchor: lastHatAnchor,
    _frames: function (id) { return official[id] || null; },   /* Dec 5: sprite-check.js */
    clearLastDraw: function () { lastDraw.sheet = null; },
    bakeAll: bakeAll,
    loadOfficial: loadOfficialSprites,
    officialReady: function () { return officialReady; },
    loadAtlas: loadAtlas,
    preloadSpecies: preloadSpecies,
    stillFrame: stillFrame,
    speciesReady: speciesReady,
    ensureHeight: ensureHeight,
    footfall: footfall,
    hopPhase: hopPhase,
    atlasRec: atlasRec,
    slimeLook: slimeLook,
    loadKeeper: function () { return Promise.resolve(); },
    keeperReady: function () { return true; },
    loadEggs: loadEggSprites,
    eggReady: function () { return eggReady; },
    drawEgg: drawEgg,
    rollEggPattern: rollEggPattern,
    eggFrameAt: eggFrameAt,
    getKeeperList: getKeeperList,
    hasKeeper: hasKeeper,
    forms: FORMS,
    foes: FOES
  };
})(window);
