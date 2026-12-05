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
      (function tick() {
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
  if (document.readyState === "complete") setTimeout(start, 800); else global.addEventListener("load", function () { setTimeout(start, 800); });
})(typeof window !== "undefined" ? window : globalThis);
