/* How Night Siege's dwarves look (Dec 4; rules in net/dwarf-sim.js, numbers in data.js SIEGE.dwarves).
 * assets/sprites/dwarves.png (scripts/art/dwarves/make_sheet.py): a row each for Ironbeard (axe), Bolter (crossbow)
 * and Guard (war hammer); five frames a row: standing, two steps, the wind-up and the strike. Each frame is FW x FH
 * with the feet at (FX, FY). The art faces right; facing left flips it. A move (the host's "wmove" event) plays the
 * wind-up and then the strike; walking steps through the walk frames; a hit flashes it white. */
(function (root) {
  "use strict";
  var D = (root.DBH = root.DBH || {});
  var FW = 84, FH = 68, FX = 36, FY = 59, ROW = { axe: 0, xbow: 1, hammer: 2 }, img = null, ok = false, white = null;
  if (typeof Image !== "undefined") { img = new Image(); img.onload = function () { ok = true; }; img.src = "assets/sprites/dwarves.png"; }
  function whiteSheet() {
    if (white || !ok || typeof document === "undefined") return white;
    var c = document.createElement("canvas"), g; c.width = img.width; c.height = img.height; g = c.getContext("2d");
    g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
    return (white = c);
  }
  var casts = {}, last = {};
  function kindOf(type) { var d = D.ENEMIES && D.ENEMIES[type]; return d && d.dwarf ? d.dwarf : null; }
  function moveOf(type, w) { var d = D.ENEMIES && D.ENEMIES[type], i; if (d && d.moves) for (i = 0; i < d.moves.length; i++) if (d.moves[i].id === w) return d.moves[i]; return null; }
  /* a move: wind up, then strike */
  function cast(eid, w, now) { casts[eid] = { at: now, w: w }; }
  function frameFor(en, t) {
    var c = casts[en._id], m, wind, l, moving;
    if (c) {
      m = moveOf(en.type, c.w); wind = m && m.shape !== "shot" ? Math.min(0.9, m.warn || 0.6) : 0.22;
      if (t - c.at < wind) return 3;
      if (t - c.at < wind + 0.22) return 4;
      if (t - c.at > wind + 1) delete casts[en._id];
    }
    l = last[en._id];
    moving = l && (Math.abs(en.x - l.x) + Math.abs(en.y - l.y)) > 0.15;
    last[en._id] = { x: en.x, y: en.y, mv: moving ? t : (l ? l.mv : -9) };
    if (t - last[en._id].mv < 0.2) { var k = Math.floor(t * 8 + (en._id || 0)) % 4; return k === 1 ? 1 : (k === 3 ? 2 : 0); }
    return 0;
  }
  /* draw one on the field */
  function draw(ctx, en, t, flash, mul) {
    var k = kindOf(en.type), row, f, sc, src, fl = en.facing < 0, bob;
    if (!k || !ok) return false;
    row = ROW[k]; f = frameFor(en, t || 0); sc = (mul || 1) * 0.92;
    bob = f === 1 || f === 2 ? -1 : 0;
    src = flash ? whiteSheet() || img : img;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(en.x, en.y, 15 * sc, 5 * sc, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(Math.round(en.x), Math.round(en.y + bob));
    if (fl) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, f * FW, row * FH, FW, FH, Math.round(-FX * sc), Math.round(-FY * sc), Math.round(FW * sc), Math.round(FH * sc));
    ctx.restore();
    return true;
  }
  /* a still one (a portrait, a list) */
  function drawType(ctx, type, x, y, scale) {
    var k = kindOf(type), sc = (scale || 1) * 0.92;
    if (!k || !ok) return false;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, ROW[k] * FH, FW, FH, Math.round(x - FX * sc), Math.round(y - FY * sc), Math.round(FW * sc), Math.round(FH * sc));
    ctx.restore();
    return true;
  }
  /* a bolt or a thrown axe in flight (game.js drawFoeShots) */
  function drawShot(ctx, s, t) {
    var a = Math.atan2(s.vy || 0, s.vx || 1);
    ctx.save(); ctx.translate(s.x, s.y);
    if (s.look === "bolt") {
      ctx.rotate(a);
      ctx.fillStyle = "#1a1622"; ctx.fillRect(-11, -2, 22, 4);
      ctx.fillStyle = "#a8742c"; ctx.fillRect(-10, -1, 16, 2);
      ctx.fillStyle = "#d8dce4"; ctx.fillRect(6, -2, 4, 4); ctx.fillRect(10, -1, 2, 2);
      ctx.fillStyle = "#c84a3a"; ctx.fillRect(-11, -3, 3, 2); ctx.fillRect(-11, 1, 3, 2);
    } else {
      ctx.rotate((t || 0) * 14);
      ctx.fillStyle = "#1a1622"; ctx.fillRect(-2, -12, 5, 24);
      ctx.fillStyle = "#7a4a24"; ctx.fillRect(-1, -11, 3, 22);
      ctx.fillStyle = "#1a1622"; ctx.beginPath(); ctx.ellipse(6, -7, 8, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#9aa2b0"; ctx.beginPath(); ctx.ellipse(6, -7, 6.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e8ecf4"; ctx.fillRect(10, -11, 2, 8);
    }
    ctx.restore();
  }
  D.dwarves = { draw: draw, drawType: drawType, drawShot: drawShot, cast: cast, kindOf: kindOf };
})(typeof window !== "undefined" ? window : this);
