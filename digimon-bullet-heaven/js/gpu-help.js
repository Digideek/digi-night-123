/* Graphics card help (17z33; reworked 17z33 for Isaac: "when the game first pops up, bring something up where
 * someone can switch over to use the right graphics card ... easily accessible").
 *
 * A web page can't pick the graphics card: Windows gives each program a card, and a site gets whatever the
 * browser got. So this window tells the player, plainly, which chip the game is drawing with right now, and
 * walks them through switching: the browser's acceleration setting, and on laptops with two chips, Windows'
 * per-program Graphics setting (with a button that opens that page). The desktop app (desktop-app/, offered by
 * the Download button) picks the strong card by itself.
 *
 * When it shows: the first time the game is opened on a computer, whatever the chip; after that on every visit
 * while the game is on a weak or software chip, until it's fixed or "Don't show again". Always reachable from
 * the Graphics button on the main screen and Pause > Graphics help. game.js perfProbe calls maybeShow(). */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var KEY = "dbh_gpu_help_off", SEEN = "dbh_gpu_help_seen", box = null, shownThisVisit = false, gpu = null;

  function desktop() { return typeof navigator !== "undefined" && /DigiNightDesktop/.test(navigator.userAgent || ""); }
  function windows() { return typeof navigator !== "undefined" && /Windows/.test(navigator.userAgent || ""); }
  function which() {
    var ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
    if (desktop()) return "app";
    if (/Edg\//.test(ua)) return "edge";
    if (/OPR\/|Opera/.test(ua)) return "opera";
    if (/Firefox\//.test(ua)) return "firefox";
    if (navigator.brave) return "brave";
    if (/Chrome\//.test(ua)) return "chrome";
    if (/Safari\//.test(ua)) return "safari";
    return "chrome";
  }
  /* which chip is drawing the game: "strong" (a graphics card), "weak" (the built-in chip of a laptop or
   * office PC), "soft" (no chip at all: the processor drawing it), or "unknown" */
  function detect() {
    if (gpu) return gpu;
    var name = "", kind = "unknown", c, gl, ext;
    try {
      c = document.createElement("canvas");
      gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) { gpu = { name: "none (WebGL is off)", kind: "soft" }; return gpu; }
      ext = gl.getExtension("WEBGL_debug_renderer_info");
      name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || "");
      var lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
    } catch (e) { name = ""; }
    var n = name.replace(/^ANGLE \(/, "").replace(/\)$/, "").replace(/\s*\(0x[0-9a-f]+\)/ig, "").replace(/,?\s*(Direct3D|D3D|OpenGL|Vulkan|Metal).*$/i, "");
    var p = n.split(", "); if (p.length > 1) n = p[1];
    if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render|Microsoft Basic/i.test(name)) kind = "soft";
    else if (/NVIDIA|GeForce|Quadro|RTX|GTX|Radeon\s*(RX|Pro|R9|R7|HD)|Arc\s*A\d|Apple M\d|Apple GPU/i.test(name)) kind = "strong";
    else if (/Intel|UHD|Iris|HD Graphics|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics|Mali|Adreno|PowerVR/i.test(name)) kind = "weak";
    gpu = { name: n.trim() || "unknown", kind: kind };
    return gpu;
  }

  var STEPS = {
    chrome: { name: "Chrome", addr: "chrome://settings/system", steps: ["Open Settings (the ⋮ menu, top right) and go to <b>System</b>.", "Turn on <b>Use graphics acceleration when available</b>.", "Click <b>Relaunch</b>."] },
    brave: { name: "Brave", addr: "brave://settings/system", steps: ["Open Settings and go to <b>System</b>.", "Turn on <b>Use graphics acceleration when available</b>.", "Click <b>Relaunch</b>."] },
    edge: { name: "Edge", addr: "edge://settings/system", steps: ["Open Settings (the ⋯ menu, top right) and go to <b>System and performance</b>.", "Turn on <b>Use graphics acceleration when available</b>.", "Click <b>Restart</b>."] },
    opera: { name: "Opera", addr: "opera://settings/system", steps: ["Open Settings, scroll down and go to <b>System</b> (under Advanced).", "Turn on <b>Use hardware acceleration when available</b>.", "Click <b>Relaunch</b>."] },
    firefox: { name: "Firefox", addr: "about:preferences", steps: ["Open Settings, <b>General</b>, then scroll to <b>Performance</b>.", "Untick <b>Use recommended performance settings</b>, then tick <b>Use hardware acceleration when available</b>.", "Close Firefox and open it again."] },
    safari: { name: "Safari", addr: "", steps: ["Safari always uses the graphics chip. Make sure macOS and Safari are up to date, then restart Safari."] },
    app: { name: "the Digi Night app", addr: "", steps: ["The app already asks Windows for your graphics card. If it still says the weak chip, use the Windows steps below and pick <b>Digi Night</b> instead of a browser."] }
  };

  function off() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function setOff() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  function seen() { try { return localStorage.getItem(SEEN) === "1"; } catch (e) { return true; } }
  function setSeen() { try { localStorage.setItem(SEEN, "1"); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function statusHtml(G) {
    var T = {
      strong: ["gh-ok", "✔ Using your graphics card", "Digi Night is drawing with <b>" + esc(G.name) + "</b>. That's the strong one: you're all set."],
      weak: ["gh-warn", "⚠ Using the weak built-in chip", "Digi Night is drawing with <b>" + esc(G.name) + "</b>, the chip built into the processor. If your computer has a graphics card (most gaming PCs and laptops do), switch to it below for a much smoother game."],
      soft: ["gh-bad", "✖ Not using any graphics chip", "Your browser is drawing Digi Night without a graphics chip at all (" + esc(G.name) + "), so it runs slowly and blurry. Turn graphics acceleration on below."],
      unknown: ["gh-mid", "Graphics chip: " + esc(G.name), "If the game feels slow or blurry, the steps below make sure it uses your graphics card."]
    }[G.kind];
    return "<div class='gh-status " + T[0] + "'><b>" + T[1] + "</b><span>" + T[2] + "</span></div>";
  }

  /* a weak chip on a two-chip computer is mostly Windows' choice: that step first; no chip at all is mostly the
   * browser's acceleration switch: that one first */
  function ordered(kind, winStep, brStep) {
    var L = (kind === "soft" ? [brStep, winStep] : [winStep, brStep]).filter(Boolean), k = 0;
    return L.map(function (h) { k++; return h.replace("<div class='gh-num'>#</div>", "<div class='gh-num'>" + k + "</div>"); }).join("");
  }
  function build() {
    if (typeof document === "undefined") return null;
    if (box) { box.parentNode.removeChild(box); box = null; }
    var b = which(), S = STEPS[b], G = detect(), i, list = "", win = windows();
    for (i = 0; i < S.steps.length; i++) list += "<li>" + S.steps[i] + "</li>";
    var other = Object.keys(STEPS).filter(function (k) { return k !== b && k !== "safari" && k !== "app"; })
      .map(function (k) { return "<b>" + STEPS[k].name + "</b>: " + STEPS[k].steps.join(" ").replace(/<\/?b>/g, ""); }).join("<br>");
    var browserName = b === "app" ? "Digi Night" : S.name;
    var dl = !desktop() && win && D.download && D.download.available();
    box = document.createElement("div");
    box.id = "gpu-help";
    box.innerHTML =
      "<div class='gh-card' role='dialog' aria-labelledby='gh-title'>" +
      "<h3 id='gh-title'>Use your graphics card</h3>" +
      statusHtml(G) +
      (dl ? "<div class='gh-step gh-easy'><div class='gh-num'>★</div><div><b>Easiest: get the Digi Night app.</b> It picks your graphics card by itself, no settings to change. " +
        "<button type='button' class='gh-dl'>⬇ Download the app</button></div></div>" : "") +
      ordered(G.kind, (win ? "<div class='gh-step'><div class='gh-num'>#</div><div><b>Tell Windows to use the graphics card for " + esc(browserName) + ".</b>" +
        "<ol><li>Click <b>Open Windows graphics settings</b> (Windows may ask to open Settings: say yes).</li>" +
        "<li>Under <b>Custom options for apps</b> (older Windows: <b>Graphics performance preference</b>), find <b>" + esc(browserName) + "</b>. Not listed? Click <b>Add desktop app</b> and pick it.</li>" +
        "<li>Click it, open <b>Options</b> (or the drop-down) and choose <b>High performance</b>, then <b>Save</b>.</li>" +
        "<li>Close " + esc(browserName) + " completely and open it again.</li></ol>" +
        "<a class='gh-win' href='ms-settings:display-advancedgraphics'>Open Windows graphics settings</a></div></div>" : ""),
      (b !== "app" ? "<div class='gh-step'><div class='gh-num'>#</div><div><b>Make sure " + esc(S.name) + " uses graphics acceleration.</b><ol>" + list + "</ol>" +
        (S.addr ? "<div class='gh-addr'>Or paste this into the address bar: <code>" + S.addr + "</code> <button type='button' class='gh-copy'>Copy</button></div>" : "") + "</div></div>" : "")) +
      "<details><summary>Still slow after that?</summary><ul>" +
      "<li><b>Update your graphics driver</b> (NVIDIA App, AMD Adrenalin or Intel Arc Control). Browsers switch acceleration off for drivers they don't trust.</li>" +
      "<li><b>NVIDIA:</b> NVIDIA Control Panel, Manage 3D settings, Program Settings: add your browser and pick <b>High-performance NVIDIA processor</b>.</li>" +
      "<li>Press <b>F3</b> in the game: the <b>Graphics</b> line shows which chip it's using. Reopen this window from the <b>Graphics</b> button on the main screen to check again.</li>" +
      "</ul></details>" +
      (b !== "app" ? "<details><summary>Other browsers</summary><p class='gh-other'>" + other + "</p></details>" : "") +
      "<div class='row center gh-actions'><button type='button' class='btn' id='gh-ok'>Got it</button>" +
      (G.kind === "strong" ? "" : "<button type='button' class='btn ghost' id='gh-never'>Don't show again</button>") + "</div></div>";
    document.body.appendChild(box);
    box.querySelector("#gh-ok").addEventListener("click", hide);
    var nv = box.querySelector("#gh-never"); if (nv) nv.addEventListener("click", function () { setOff(); hide(); });
    var cp = box.querySelector(".gh-copy");
    if (cp) cp.addEventListener("click", function () {
      try { navigator.clipboard.writeText(S.addr).then(function () { cp.textContent = "Copied"; }); } catch (e) { cp.textContent = "Copy failed"; }
    });
    var d2 = box.querySelector(".gh-dl"); if (d2) d2.addEventListener("click", function () { if (D.download) D.download.start(); });
    box.addEventListener("click", function (ev) { if (ev.target === box) hide(); });
    box.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { ev.stopPropagation(); hide(); } });
    return box;
  }
  function show() { if (!build()) return; box.style.display = "flex"; shownThisVisit = true; setSeen(); var ok = box.querySelector("#gh-ok"); if (ok) ok.focus(); }
  function hide() { if (box) box.style.display = "none"; }
  /* the first time ever on this computer; then each visit while it's on a weak or no chip, unless told not
   * to; never in the middle of a fight */
  function maybeShow(soft) {
    if (shownThisVisit) return;
    var st = D.getState ? D.getState() : "title", G = detect();
    if (st === "playing" || st === "brawl") return;
    /* the first-time tour or the sign-in screen is up: ask again in a moment */
    if ((D.tour && D.tour.active && D.tour.active()) || (typeof document !== "undefined" && document.getElementById("acct-screen"))) { setTimeout(function () { maybeShow(soft); }, 3000); return; }
    if (!seen() || (!off() && (soft || G.kind === "soft" || (G.kind === "weak" && !desktop())))) show();
  }
  D.gpuHelp = { show: show, hide: hide, maybeShow: maybeShow, which: which, detect: detect, desktop: desktop, isOpen: function () { return !!(box && box.style.display === "flex"); } };

  /* ---- the desktop app download (host-game.js /download; the button on the main screen) ---- */
  var dlInfo = null;
  function fetchInfo() {
    if (dlInfo || typeof fetch === "undefined" || desktop()) return;
    dlInfo = { available: false };
    try { fetch("api/info", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      dlInfo = { available: !!j.download };
      if (D.download.onChange) D.download.onChange();
      if (dlInfo.available && box && box.style.display === "flex") show();        /* the window was already up: add the app step */
    }).catch(function () {}); } catch (e) {}
  }
  D.download = {
    available: function () { fetchInfo(); return !!(dlInfo && dlInfo.available) && !desktop(); },
    start: function () { try { root.location.href = "download"; } catch (e) {} },
    onChange: null
  };
  if (typeof document !== "undefined") fetchInfo();
})(typeof window !== "undefined" ? window : this);
