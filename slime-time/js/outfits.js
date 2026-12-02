/* Slime Time: keeper outfits (17z33, Isaac). Your keeper is a hologram, so an outfit is a new projection colour
 * and something worn on top (goggles, a scarf, a crown...). None are sold: each comes with a badge (data in
 * cosmetics.js, kind "outfit", `badge`). sprites.js drawKeeper asks here for a "dressed" copy of each frame:
 * tinted, with the piece drawn on, cached, so the night glow, scanlines and trail all wear it too.
 * Other players see yours: the outfit id rides on the profile card (profile.js card().ot). */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  /* col: the projection's colour (null keeps the keeper's own). acc: what's worn. */
  var OUTFITS = {
    "outfit-plain": { col: null, acc: null },
    "outfit-goggles": { col: null, acc: "goggles" },
    "outfit-scarf": { col: "#ff8a3a", acc: "scarf" },
    "outfit-cap": { col: "#4ab0ff", acc: "cap" },
    "outfit-horns": { col: "#b07aff", acc: "horns" },
    "outfit-crown": { col: "#ffd23a", acc: "crown" },
    "outfit-halo": { col: "#fff4c0", acc: "halo" },
    "outfit-antenna": { col: "#5af08a", acc: "antenna" },
    "outfit-gold": { col: "#ffc020", acc: "star" },
    "outfit-glitch": { col: "#ff4ad0", acc: "glitch" }
  };
  var PAD = 12, cache = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  function headOf(sheet) {
    if (sheet.__head) return sheet.__head;
    var w = sheet.width, h = sheet.height, d, x, y, top = -1, minX = w, maxX = 0, a;
    try {
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      var g = c.getContext("2d"); g.drawImage(sheet, 0, 0); d = g.getImageData(0, 0, w, h).data;
    } catch (e) { return (sheet.__head = { cx: w / 2, top: 4, w: 14 }); }
    for (y = 0; y < h && top < 0; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { top = y; break; }
    if (top < 0) top = 4;
    for (y = top; y < Math.min(h, top + 12); y++) for (x = 0; x < w; x++) { a = d[(y * w + x) * 4 + 3]; if (a > 60) { if (x < minX) minX = x; if (x > maxX) maxX = x; } }
    if (maxX < minX) { minX = w / 2 - 7; maxX = w / 2 + 7; }
    return (sheet.__head = { cx: (minX + maxX + 1) / 2, top: top, w: maxX - minX + 1, l: minX, r: maxX });
  }
  function px(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); }
  /* each piece, in the frame's own pixels; (cx, ty) is the top middle of the head, hw its width */
  function wear(g, acc, H, P) {
    var cx = H.cx, ty = H.top + P, hw = Math.max(10, H.w), l = cx - hw / 2, i;
    if (acc === "goggles") {
      px(g, l - 1, ty + 4, hw + 2, 2, "#2a2a2a");
      px(g, cx - 6, ty + 2, 5, 5, "#2a2a2a"); px(g, cx + 1, ty + 2, 5, 5, "#2a2a2a");
      px(g, cx - 5, ty + 3, 3, 3, "#ffb030"); px(g, cx + 2, ty + 3, 3, 3, "#ffb030");
      px(g, cx - 5, ty + 3, 1, 1, "#fff"); px(g, cx + 2, ty + 3, 1, 1, "#fff");
    } else if (acc === "scarf") {
      px(g, l, ty + 13, hw, 3, "#e8402a"); px(g, l, ty + 16, hw, 1, "#a02010");
      px(g, l - 2, ty + 14, 3, 8, "#e8402a"); px(g, l - 3, ty + 20, 3, 4, "#c02a18");
    } else if (acc === "cap") {
      px(g, l, ty - 2, hw, 4, "#2a6ad8"); px(g, l + 2, ty - 4, hw - 4, 2, "#2a6ad8");
      px(g, cx, ty + 1, hw / 2 + 5, 2, "#1a4ab0"); px(g, cx - 2, ty - 3, 4, 3, "#ffffff");
    } else if (acc === "horns") {
      for (i = 0; i < 5; i++) { px(g, l - 1 + i * 0.4, ty - i, 2, 1, i > 3 ? "#ffffff" : "#5a2a8a"); px(g, l + hw - 1 - i * 0.4, ty - i, 2, 1, i > 3 ? "#ffffff" : "#5a2a8a"); }
    } else if (acc === "crown") {
      px(g, cx - 6, ty - 3, 12, 3, "#ffd23a"); px(g, cx - 6, ty - 6, 2, 3, "#ffd23a"); px(g, cx - 1, ty - 7, 2, 4, "#ffd23a"); px(g, cx + 4, ty - 6, 2, 3, "#ffd23a");
      px(g, cx - 1, ty - 2, 2, 1, "#ff3a5a"); px(g, cx - 5, ty - 2, 1, 1, "#3ae0ff"); px(g, cx + 4, ty - 2, 1, 1, "#3ae0ff"); px(g, cx - 6, ty, 12, 1, "#b08a10");
    } else if (acc === "halo") {
      g.strokeStyle = "#fff4a0"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, ty - 5, 7, 2.2, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 0.8; g.beginPath(); g.ellipse(cx, ty - 5, 7, 2.2, 0, 0.2, 1.4); g.stroke();
    } else if (acc === "antenna") {
      px(g, cx - 1, ty - 9, 1, 9, "#c8c8d8"); px(g, cx - 2, ty - 11, 3, 3, "#5af08a"); px(g, cx - 1, ty - 10, 1, 1, "#ffffff");
      px(g, cx - 4, ty - 12, 1, 1, "#5af08a"); px(g, cx + 2, ty - 12, 1, 1, "#5af08a");
    } else if (acc === "star") {
      px(g, cx + hw / 2 - 1, ty - 6, 1, 5, "#fff6c0"); px(g, cx + hw / 2 - 3, ty - 4, 5, 1, "#fff6c0"); px(g, cx + hw / 2 - 1, ty - 4, 1, 1, "#ffffff");
      px(g, l - 3, ty + 6, 1, 3, "#ffe080"); px(g, l - 4, ty + 7, 3, 1, "#ffe080");
    } else if (acc === "glitch") {
      for (i = 0; i < 4; i++) px(g, l - 4 + ((i * 7) % (hw + 6)), ty + 6 + i * 9, 3 + (i % 2) * 2, 1, i % 2 ? "#3ae0ff" : "#ff4ad0");
    }
  }
  /* the dressed copy of a frame (taller by PAD, so a crown or halo has room) */
  function dress(sheet, id) {
    var O = OUTFITS[id];
    if (!O || (!O.col && !O.acc) || typeof document === "undefined") return sheet;
    var per = cache && cache.get(sheet);
    if (per && per[id]) return per[id];
    var c = document.createElement("canvas"), g, H = headOf(sheet);
    c.width = sheet.width; c.height = sheet.height + PAD; g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    g.drawImage(sheet, 0, PAD);
    if (O.col) {
      g.globalCompositeOperation = "color"; g.fillStyle = O.col; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "destination-in"; g.drawImage(sheet, 0, PAD);
      g.globalCompositeOperation = "source-over";
    }
    if (O.acc) wear(g, O.acc, H, PAD);
    c.__n = sheet.__n; c.__dressed = 1;
    if (cache) { if (!per) { per = {}; cache.set(sheet, per); } per[id] = c; }
    return c;
  }
  function col(id) { var O = OUTFITS[id]; return O ? O.col : null; }
  D.outfits = { OUTFITS: OUTFITS, dress: dress, col: col, PAD: PAD,
    mine: function () { var c = D.cosmetics; return c && c.equipped ? c.equipped("outfit") : null; },
    of: function (prof) { var id = prof && prof.ot; return OUTFITS[id] ? id : null; } };
})(typeof window !== "undefined" ? window : this);
