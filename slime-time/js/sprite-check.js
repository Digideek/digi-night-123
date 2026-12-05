/* Dec 5 (Isaac: big slimes vanish for most of each hop on his PC, even on the title screen; it never happens here):
 * open the game with ?check (or ?check=nimbar) and this shows one slime hopping four ways side by side, so we can
 * see which way loses it, with his graphics card's name and how many frames came out empty.
 *   1  the frames as the game cut them, shown one after another
 *   2  the same sheet cut the old way (straight from the picture)
 *   3  drawn by the game's own slime drawing, on a plain canvas
 *   4  the raw sheet itself, scrolling through its frames */
(function (global) {
  "use strict";
  var q = (global.location && global.location.search) || "";
  if (/[?&]drawlog\b/.test(q)) { drawLog(); return; }
  if (!/[?&]check\b/.test(q)) return;
  var D = global.DBH = global.DBH || {};
  function $(t) { return document.createElement(t); }
  function start() {
    var id = (q.match(/check=([a-z0-9_]+)/) || [])[1] || "nimbor", S = D.sprites, rec = global.UP_ATLAS_INDEX && global.UP_ATLAS_INDEX[id];
    var box = $("div"); box.style.cssText = "position:fixed;inset:0;z-index:99999;background:#1b2430;color:#fff;font:14px system-ui;padding:14px;overflow:auto";
    document.body.appendChild(box);
    if (!S || !rec) { box.textContent = "Sprite check: no sheet for " + id; return; }
    var gpu = "unknown";
    try { var gl = $("canvas").getContext("webgl"), ex = gl && gl.getExtension("WEBGL_debug_renderer_info"); gpu = ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : (gl ? gl.getParameter(gl.RENDERER) : "no WebGL"); } catch (e) {}
    box.innerHTML = "<h2 style='margin:0 0 6px'>Slime Time sprite check: " + id + "</h2><div id='sc-info'>loading…</div><div id='sc-row' style='display:flex;gap:14px;flex-wrap:wrap;margin-top:10px'></div><p style='opacity:.75'>Take a screenshot (or a short video) of this page and send it over. Which boxes blink?</p>";
    S.preloadSpecies([id], true);
    var img = new Image(); img.src = (global.SHEET_SAME && global.SHEET_SAME[rec.image]) || rec.image;
    var tries = 0;
    (function wait() {
      var off = S._frames(id);
      if (!(off && off.ready && img.complete) && tries++ < 200) return setTimeout(wait, 100);
      run(off);
    })();
    function canvasBox(title) {
      var w = $("div"), c = $("canvas"); c.width = 260; c.height = 260; c.style.cssText = "background:#4f8a3c;image-rendering:pixelated;width:260px;height:260px";
      w.innerHTML = "<div style='font-weight:700;margin-bottom:4px'>" + title + "</div>"; w.appendChild(c);
      document.getElementById("sc-row").appendChild(w);
      var g = c.getContext("2d"); g.imageSmoothingEnabled = false; return g;
    }
    function filled(c) { try { var d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, n = 0, k; for (k = 3; k < d.length; k += 16) if (d[k] > 20) n++; return n; } catch (e) { return -1; } }
    function run(off) {
      var frames = (off && off.idle || []).concat(off && off.walk || []), fw = rec.w, fh = rec.h, gap = rec.gap == null ? 1 : rec.gap, cols = rec.cols || 21, old = [], i, emptyNew = 0, emptyOld = 0;
      for (i = 0; i < frames.length; i++) {
        var c = $("canvas"); c.width = fw; c.height = fh; var g = c.getContext("2d");
        g.drawImage(img, (i % cols) * (fw + gap), Math.floor(i / cols) * (fh + gap), fw, fh, 0, 0, fw, fh); old.push(c);
        if (filled(frames[i]) < 3) emptyNew++; if (filled(c) < 3) emptyOld++;
      }
      document.getElementById("sc-info").innerHTML = "Graphics: <b>" + gpu + "</b> · screen scale " + (global.devicePixelRatio || 1) + " · sheet " + img.width + "×" + img.height + " · frames " + frames.length +
        "<br>Empty frames, new cut: <b>" + emptyNew + "</b> · old cut: <b>" + emptyOld + "</b> · empty while loading: <b>" + ((D.spriteCheck && D.spriteCheck.empty) || 0) + "</b>" +
        "<br><small>" + navigator.userAgent + "</small>";
      var g1 = canvasBox("1. Game's frames"), g2 = canvasBox("2. Old way of cutting"), g3 = canvasBox("3. Game drawing it hopping"), g4 = canvasBox("4. The sheet itself"), t0 = performance.now();
      function fit(g, c) { var s = Math.min(240 / c.width, 240 / c.height); g.clearRect(0, 0, 260, 260); g.fillStyle = "#4f8a3c"; g.fillRect(0, 0, 260, 260); g.drawImage(c, 130 - c.width * s / 2, 250 - c.height * s, c.width * s, c.height * s); }
      /* Dec 5 (second video: small background slimes blink too): rows of slimes hopping, each row drawn another way */
      var forms = ["zima", "plub", "mell", "bolb", "nimbor", id], rowsBox = $("div"), rc = $("canvas"), rg;
      rowsBox.style.cssText = "margin-top:14px"; rowsBox.innerHTML = "<div style='font-weight:700'>Hopping slimes, one row per way of drawing (A to F). Which rows blink?</div>";
      rc.width = 1080; rc.height = 6 * 110; rc.style.cssText = "background:#4f8a3c;width:1080px;image-rendering:pixelated"; rowsBox.appendChild(rc); box.appendChild(rowsBox);
      rg = rc.getContext("2d"); S.preloadSpecies(forms, true);
      var ROWS = ["A  as the game draws it, hopping", "B  the same, facing the other way", "C  the same, half size (like the background)", "D  walking frames, no hop (moving = no)", "E  standing still (idle frames)", "F  the walking frame pictures by hand, no game drawing"];
      function rowsTick(t) {
        rg.setTransform(1, 0, 0, 1, 0, 0); rg.fillStyle = "#4f8a3c"; rg.fillRect(0, 0, rc.width, rc.height); rg.imageSmoothingEnabled = false;
        for (var r = 0; r < ROWS.length; r++) {
          var y = r * 110 + 100; rg.fillStyle = "#fff"; rg.font = "12px system-ui"; rg.fillText(ROWS[r], 8, r * 110 + 14);
          for (var j = 0; j < forms.length; j++) {
            var f = forms[j], x = 120 + j * 160;
            try {
              if (r === 0) S.drawPartner(rg, f, x, y, 1, 1, t + j * 0.13, false, false, true);
              else if (r === 1) S.drawPartner(rg, f, x, y, -1, 1, t + j * 0.13, false, false, true);
              else if (r === 2) { rg.save(); rg.translate(x, y); rg.scale(0.5, 0.5); S.drawPartner(rg, f, 0, 0, 1, 1, t + j * 0.13, false, false, true); rg.restore(); }
              else if (r === 3) { var o3 = S._frames(f), w3 = o3 && o3.walk, k3 = w3 ? Math.floor((t + j * 0.13) * 30) % w3.length : 0; if (w3 && w3[k3]) { var s3 = 80 / w3[k3].height; rg.drawImage(w3[k3], x - w3[k3].width * s3 / 2, y - w3[k3].height * s3, w3[k3].width * s3, w3[k3].height * s3); } }
              else if (r === 4) S.drawPartner(rg, f, x, y, 1, 1, t + j * 0.13, false, false, false);
              else { var o5 = S._frames(f), w5 = o5 && o5.walk, k5 = w5 ? Math.floor((t + j * 0.13) * 30) % w5.length : 0, c5 = w5 && w5[k5], d5 = 0; if (c5) { try { var dd = c5.getContext("2d").getImageData(0, 0, c5.width, c5.height).data; for (var z = 3; z < dd.length; z += 32) if (dd[z] > 20) d5++; } catch (e5) { d5 = -1; } rg.fillStyle = "#fff"; rg.fillText(f + " f" + k5 + (d5 === 0 ? " EMPTY" : ""), x - 40, y + 6); var s5 = 70 / c5.height; rg.drawImage(c5, x - c5.width * s5 / 2, y - 10 - c5.height * s5, c5.width * s5, c5.height * s5); } }
            } catch (er) { rg.fillStyle = "#f66"; rg.fillText("error: " + er.message, x - 60, y); }
          }
        }
      }
      (function tick() {
        rowsTick((performance.now() - t0) / 1000);
        var t = (performance.now() - t0) / 1000, k = Math.floor(t * 12) % frames.length;
        fit(g1, frames[k]); fit(g2, old[k]);
        g3.fillStyle = "#4f8a3c"; g3.fillRect(0, 0, 260, 260); try { S.drawPartner(g3, id, 130, 230, 1, 1, t, false, false, true); } catch (e) {}
        g4.fillStyle = "#4f8a3c"; g4.fillRect(0, 0, 260, 260);
        var sx = (k % cols) * (fw + gap), sy = Math.floor(k / cols) * (fh + gap), s4 = Math.min(240 / fw, 240 / fh);
        g4.drawImage(img, sx, sy, fw, fh, 130 - fw * s4 / 2, 250 - fh * s4, fw * s4, fh * s4);
        g1.fillStyle = g2.fillStyle = g4.fillStyle = "#fff"; g1.fillText("frame " + k, 6, 14); g2.fillText("frame " + k, 6, 14); g4.fillText("frame " + k, 6, 14);
        requestAnimationFrame(tick);
      })();
    }
  }
  /* Dec 5 (the check page drew everything fine on his PC, while the game and the title screen still lose ice slimes):
   * ?drawlog leaves the game as it is and lays a readout over it. For every slime drawn in the last second: how many
   * times a second it was drawn, the picture it used last (shown small, live), and its numbers. If a slime blinks
   * and its count drops, the game skipped drawing it; if the count holds and the little picture goes blank, the
   * picture was blank; if both hold, something drawn over it or its place on screen is off. */
  function drawLog() {
    var D2 = global.DBH = global.DBH || {}, rec = {}, box, cv, g;
    D2.drawLog = { on: true, note: function (id, r) { var o = rec[id] || (rec[id] = { n: [], last: null }); o.n.push(performance.now()); o.last = r; o.blank = r.sheet ? isBlank(r.sheet) : null; } };
    var blankMemo = typeof WeakMap !== "undefined" ? new WeakMap() : null;
    function isBlank(c) {
      if (blankMemo && blankMemo.has(c)) return blankMemo.get(c);
      var n = 0; try { var d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (var k = 3; k < d.length; k += 16) if (d[k] > 20) { n++; if (n > 6) break; } } catch (e) { n = -1; }
      var b = n >= 0 && n <= 6; if (blankMemo) blankMemo.set(c, b); return b;
    }
    function up() {
      if (!document.body) return setTimeout(up, 200);
      box = $("div"); box.style.cssText = "position:fixed;left:6px;top:6px;z-index:99999;background:rgba(10,14,24,.88);color:#fff;font:12px/1.35 monospace;padding:6px 8px;border:2px solid #ffd23a;border-radius:8px;pointer-events:none;max-width:520px";
      cv = $("canvas"); cv.width = 480; cv.height = 70; cv.style.cssText = "display:block;margin-top:4px;background:#4f8a3c;image-rendering:pixelated";
      var txt = $("div"); box.appendChild(txt); box.appendChild(cv); document.body.appendChild(box); g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
      (function tick() {
        var now = performance.now(), ids = Object.keys(rec), lines = ["DRAW LOG (draws a second, frame, picture)"], k = 0;
        g.fillStyle = "#4f8a3c"; g.fillRect(0, 0, cv.width, cv.height);
        ids.forEach(function (id) {
          var o = rec[id]; o.n = o.n.filter(function (x) { return now - x < 1000; });
          if (!o.n.length) { delete rec[id]; return; }
          var L = o.last || {};
          lines.push(id.padEnd(10) + String(o.n.length).padStart(4) + "/s  " + (L.notReady ? "NOT LOADED" : (L.anim + " " + L.fi + (o.blank ? " BLANK" : "") + "  x" + (+L.mul || 0).toFixed(2) + " sq " + (+L.sx || 0).toFixed(2) + "," + (+L.sy || 0).toFixed(2) + " bob " + (+L.bob || 0).toFixed(1) + " a" + (L.a == null ? "?" : (+L.a).toFixed(2)) + " " + (L.op || "") + (L.gl ? " GL" : " 2D") + (isFinite(L.x) && isFinite(L.y) && isFinite(L.bob) ? "" : " NaN!"))));
          if (L.sheet && k < 8) { var sh = L.sheet, sc = 60 / Math.max(sh.width, sh.height); try { g.drawImage(sh, 6 + k * 60, 66 - sh.height * sc, sh.width * sc, sh.height * sc); } catch (e) {} g.fillStyle = "#fff"; g.fillText(id.slice(0, 9), 6 + k * 60, 10); k++; }
        });
        txt.textContent = ""; lines.forEach(function (l) { var d = $("div"); d.textContent = l; d.style.whiteSpace = "pre"; txt.appendChild(d); });
        requestAnimationFrame(tick);
      })();
    }
    up();
  }
  if (document.readyState === "complete") setTimeout(start, 800); else global.addEventListener("load", function () { setTimeout(start, 800); });
})(typeof window !== "undefined" ? window : globalThis);
