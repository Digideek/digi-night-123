/* Slime Time — pick your Egg from a grid (17z33).
 *
 * A friend who didn't know slime couldn't tell what the egg picker was. This shows every egg at once:
 *   - a scrolling grid, five across (three on a phone)
 *   - an egg you have opened: the egg with the seedling that hatches from it beside it, its name, what
 *     it grows into, and a few of the signature moves it learns
 *   - an egg you haven't: a silhouette, "???", and how to open it
 *   - hover one (or tap it once on a touch screen) and a card pops up with the whole line and every
 *     morph path you've reached with that egg: Plubi > Plubel > Plub > Plubar, ...
 *     (from your save's discoveries, rarity.js noteDiscovery)
 *   - click it (tap again) to take it; arrow keys / Enter / Esc work too
 * D.eggGrid.open({ onPick: fn(id) }) from the main menu's Eggs tile and the run setup (hub.js), and the online lobby
 * (online-ui.js). Eggs sit in their own numbered spots (No. 001, 002, ...), opened or not (17z33, Isaac).
 */
(function (global) {
  "use strict";
  var D = (global.DBH = global.DBH || {});
  if (typeof document === "undefined") return;
  var ov = null, grid = null, pop = null, cards = [], hoverId = null, armedId = null, focusI = 0, opts = null, raf = 0, lastAll = 0, popFor = null;
  function M() { return D.menu || null; }
  function S() { return D.sprites || null; }
  function sp(id) { return (D.SPECIES && D.SPECIES[id]) || null; }
  function nm(id) { var s = sp(id); return (s && s.name) || (id ? id.charAt(0).toUpperCase() + id.slice(1) : "?"); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sfx() { try { if (D.uiSfx) D.uiSfx("ui"); } catch (e) {} }
  var FAMW = { fire: "fire", ice: "ice and frost", water: "water", dark: "darkness", holy: "holy light", machine: "machines and metal", nature: "plants", slime: "goo", wind: "wind", beast: "claws and strength", data: "raw goo" };

  /* what an egg is: its stages, its move line, its signature moves */
  function lineOfEgg(e) {
    var L = (D.LINES && D.LINES[e.id]) || null, ML = D.MOVE_LINES || {}, k, key = null, probe = L ? L.knight : e.hatch;
    for (k in ML) if (ML[k].match && (ML[k].match.test(probe) || ML[k].match.test(e.hatch || ""))) { key = k; break; }
    return { L: L, key: key, ml: key ? ML[key] : null, probe: probe || e.hatch, el: D.fanElementOf ? D.fanElementOf(probe || e.hatch) : null };
  }
  function movesOf(info) {
    var I = D.SIG_INFO || {}, W = D.WEAPONS || {}, out = [], id, FI = D.FAN_INFO, n = 0;
    if (FI && info.el) {          /* moves go by element now (moves.js MOVE_FAN): its starter, then the fan fork by fork */
      id = D.FAN_STARTER && D.FAN_STARTER[info.el];
      if (id && W[id]) out.push({ id: id, name: W[id].name, tier: 0, role: 0 });
      for (id in FI) if (FI[id].el === info.el && W[id]) out.push({ id: id, name: W[id].name, tier: FI[id].fork, role: ++n });
      out.sort(function (a, b) { return a.tier - b.tier || a.role - b.role; });
      return out;
    }
    if (!info.key) return out;
    for (id in I) if (I[id].line === info.key && W[id]) out.push({ id: id, name: W[id].name, tier: I[id].tier, role: I[id].role });
    out.sort(function (a, b) { return a.tier - b.tier || a.role - b.role; });
    return out;
  }
  /* how it plays, in one line: its element, then what its signature moves mostly do (not what it
   * turns into: the pictures of the paths already show that) */
  var ELEM = { fire: "Fire", ice: "Ice", water: "Water", dark: "Dark", holy: "Holy", machine: "Machine", nature: "Plant", slime: "Goo", wind: "Wind", beast: "Beast", data: "Feral" };
  var ELEM_LINE = { zumb: "Electric", lum: "Rock", gela: "Bug", emb: "Earth", bolb: "Fire and wind", mubus: "Plague", lull: "Machine guns" };
  var DOES = { projectile: "sprays shots", burst: "knocks back crowds", beam: "charges through lines of enemies", strike: "drops attacks from above",
    mine: "lays traps", chain: "zaps from enemy to enemy", boomerang: "throws blades that come back" };
  var CLOSE = { burst: 1, beam: 1 };
  function style(info) {
    var I = D.SIG_INFO || {}, W = D.WEAPONS || {}, n = {}, id, k, top, close = 0, all = 0, fam = info.ml && info.ml.family, FI = D.FAN_INFO;
    if (FI && info.el) {          /* by element: its name, and what the moves of its fan mostly do */
      for (id in FI) if (FI[id].el === info.el && W[id] && DOES[W[id].type]) { k = W[id].type; n[k] = (n[k] || 0) + 1; all++; if (CLOSE[k]) close++; }
      top = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 2);
      return { elem: info.el.charAt(0).toUpperCase() + info.el.slice(1), range: !all ? "" : (close / all >= 0.38 ? "up close" : (close / all <= 0.28 ? "from range" : "close and far")), does: top.map(function (x) { return DOES[x]; }) };
    }
    for (id in I) if (I[id].line === info.key && W[id]) { k = W[id].type; n[k] = (n[k] || 0) + 1; all++; if (CLOSE[k]) close++; }
    top = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 2);
    return { elem: ELEM_LINE[info.key] || ELEM[fam] || "", range: !all ? "" : (close / all >= 0.38 ? "up close" : (close / all <= 0.28 ? "from range" : "close and far")), does: top.map(function (x) { return DOES[x]; }) };
  }
  function describe(e, info) {
    var st = style(info);
    if (e.kinds > 1 && !e.locked) return e.blurb || "";      /* Dec 2: an element egg with several lines: which ones, and how each leans */
    if (!st.does.length) return "";
    return (st.elem ? st.elem + ". " : "") + "Fights " + st.range + ": " + st.does.join(" and ") + ".";
  }
  function shortStyle(info) { var st = style(info); return [st.elem, st.range].filter(Boolean).join(" \u00b7 "); }
  /* every morph path you've reached from this egg's seedling */
  function pathsOf(e, info) {
    var m = M(), disc = m && m.discoveries ? m.discoveries() : { edges: {}, species: {} }, adj = {}, k, a, b, start = (info.L && info.L.seedling) || e.hatch, out = [];
    for (k in disc.edges || {}) { a = k.split(">"); if (a.length < 2) continue; b = a[1].split(":")[0]; (adj[a[0]] = adj[a[0]] || []).indexOf(b) < 0 && adj[a[0]].push(b); }
    (function walk(id, path, seen) {
      var nx = (adj[id] || []).filter(function (x) { return !seen[x]; }), i;
      if (!nx.length) { if (path.length > 1) out.push(path); return; }
      for (i = 0; i < nx.length; i++) { seen[nx[i]] = 1; walk(nx[i], path.concat(nx[i]), seen); delete seen[nx[i]]; }
    })(start, [start], (function () { var o = {}; o[start] = 1; return o; })());
    out.sort(function (x, y) { return y.length - x.length; });
    return out;
  }

  /* ---------- drawing ---------- */
  /* draw a slime (or egg) on a scratch canvas, then fit what was drawn into a box: big Barons
   * and tiny babies come out the same size; a silhouette is the same drawing filled in dark */
  /* 17z33 (Isaac: "the eggs page is really laggy"): reading pixels back off a canvas stalls the graphics card,
   * and the grid used to do it ~170 times a second (the picked egg every frame, every card every 0.7 s).
   * Now the scratch canvas lives in memory (willReadFrequently), each drawing is measured once and the box
   * is kept (`memo`), animated frames reuse that box with a little room to bob, and a card that has drawn
   * properly is never repainted unless it is animating. */
  var scratch = null, sg = null, PAD = 10;
  /* is the real art there yet? Until then the sprite code draws a grey stand-in, which mustn't be measured or kept */
  function artReady(id) { var s = S(); try { return !!s && (!s.atlasRec || !s.atlasRec(id) || s.speciesReady(id)); } catch (e) { return true; } }
  function eggArtReady() { var s = S(); try { return !!s && (!s.eggReady || s.eggReady()); } catch (e) { return true; } }
  function fit(c, x, y, w, h, drawFn, sil, maxK, memo, key, ready) {
    if (ready === false) { memo = null; }
    if (!scratch) { scratch = document.createElement("canvas"); scratch.width = 260; scratch.height = 260; sg = scratch.getContext("2d", { willReadFrequently: true }); }
    var g = sg, d, i, x0 = 260, y0 = 260, x1 = -1, y1 = -1, px, py, k, bx = memo && key ? memo[key] : null, sx, sy, sw, sh;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 260, 260); g.imageSmoothingEnabled = false;
    g.save(); g.translate(130, 236); try { drawFn(g); } catch (e) {} g.restore();
    if (!bx) {
      d = g.getImageData(0, 0, 260, 260).data;
      for (i = 3; i < d.length; i += 4) if (d[i] > 40) { px = ((i - 3) >> 2) % 260; py = ((i - 3) >> 2) / 260 | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
      if (x1 < 0) return false;   /* nothing drawn yet: its sprite sheet is still loading */
      k = Math.min(w / (x1 - x0 + 1), h / (y1 - y0 + 1), maxK || 3);
      k = k >= 1 ? Math.floor(k * 2) / 2 : k;
      bx = { x0: x0, y0: y0, x1: x1, y1: y1, k: k };
      if (memo && key) memo[key] = bx;
    }
    if (sil) { g.globalCompositeOperation = "source-atop"; g.fillStyle = sil; g.fillRect(0, 0, 260, 260); g.globalCompositeOperation = "source-over"; }
    k = bx.k;
    /* a little room round the measured box so an animated frame (bobbing, flapping) isn't cut off */
    sx = Math.max(0, bx.x0 - PAD); sy = Math.max(0, bx.y0 - PAD); sw = Math.min(260, bx.x1 + 1 + PAD) - sx; sh = Math.min(260, bx.y1 + 1) - sy;
    c.save(); c.imageSmoothingEnabled = false;
    c.drawImage(scratch, sx, sy, sw, sh,
      Math.round(x + (w - (bx.x1 - bx.x0 + 1) * k) / 2 - (bx.x0 - sx) * k), Math.round(y + h - (bx.y1 - bx.y0 + 1) * k - (bx.y0 - sy) * k),
      Math.round(sw * k), Math.round(sh * k));
    c.restore();
    return ready !== false;
  }
  function drawCard(cv, e, t, live) {
    var lk = e.locked && !(e.seeds > 0);     /* Dec 3: a locked egg you hold a seed for is drawn in colour */
    var c = cv.getContext("2d"), W = cv.width, H = cv.height, s = S(), info = e.info, L = info.L, tt = live ? t : 0, ok = true, memo = e.box || (e.box = {});
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
    c.fillStyle = lk ? "rgba(40,60,100,0.18)" : "rgba(255,210,58,0.12)"; c.beginPath(); c.ellipse(W / 2, H - 12, W * 0.42, 9, 0, 0, 7); c.fill();
    if (!s) return false;
    if (e.hatchery) return fit(c, W * 0.2, 6, W * 0.6, H - 16, function (g) { s.drawPartner(g, e.form, 0, 0, 1, 1, tt, false, false, false); }, null, 3, memo, "p", artReady(e.form));
    /* the egg on the left, the seedling it hatches into on the right */
    ok = fit(c, 14, 10, W * 0.42, H - 20, function (g) { s.drawEgg(g, e.random ? "egg_any" : e.frame, 0, 0, tt, false, false, e.random ? Math.floor(t / 0.55) * 3 : undefined); }, lk ? "#2b3960" : null, 3, memo, "egg", eggArtReady());
    if (e.random) { if (D.px && D.px.drawText) D.px.drawText(c, "?", W * 0.66, H * 0.22, 6, "#ffd23a"); return ok; }
    if (L && L.seedling) ok = fit(c, W * 0.54, 22, W * 0.4, H - 34, function (g) { var co = e.seedCore && D.gummyHatch; if (co) co.coreOnly = 1; try { s.drawPartner(g, L.seedling, 0, 0, -1, 1, tt, false, false, false); } finally { if (co) co.coreOnly = 0; } }, lk ? "#2b3960" : null, 2.5, memo, "seedling", artReady(L.seedling)) && ok;
    if (lk && D.px && D.px.drawText) D.px.drawText(c, "?", W * 0.44, 8, 4, "#6f84aa");
    return ok;
  }
  var chips = [];
  function paintChip(cv, id, seen) {
    var s = S(), c = cv.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
    return fit(c, 3, 2, 50, 48, function (g) { s.drawPartner(g, id, 0, 0, 1, 1, 0, false, false, false); }, seen ? null : "#1a2840", 2, null, null, artReady(id));
  }
  function chipCanvas(id, seen) {
    var cv = document.createElement("canvas");
    cv.width = 56; cv.height = 52; cv.className = "eg-chip-cv";
    load(id); chips.push({ cv: cv, id: id, seen: seen, done: paintChip(cv, id, seen) });
    return cv;
  }
  /* a slime's sprite sheet loads the first time it's drawn; a silhouette alone doesn't ask for it */
  function load(id) { try { if (id && S() && S().loadAtlas) S().loadAtlas(id); } catch (e) {} }

  /* ---------- the pop-up: the whole line and the paths you've reached ---------- */
  function showPop(e, card) {
    if (!pop) return;
    if (popFor === e.id && !pop.hidden) { place(card); return; }
    popFor = e.id;
    var h = "", info = e.info, mv = e.moves, paths, i, j;
    if (e.random) h = "<b class='eg-pt'>Random egg</b><p>A surprise: any egg you have opened.</p>";
    else if (e.hatchery) h = "<b class='eg-pt'>" + esc(e.name) + "</b><p>" + esc(e.blurb) + "</p>";
    else if (e.locked && e.seeds > 0) h = "<b class='eg-pt'>" + esc(e.name) + "</b><p>Not opened yet, but you have " + e.seeds + " " + esc((((D.CLEAR || {}).names || {})[e.element] || e.element)) + " Seed" + (e.seeds > 1 ? "s" : "") + ". Pick it to start this run as one: a seed is used up when the run starts.</p>";
    else if (e.locked && e.premium) h = "<b class='eg-pt'>" + esc(e.name) + "</b><p>A paid egg. It will be in the shop: buy it once and it is yours on every run. " + (e.id === "gold" ? "Gold plays with money: its Midas side gilds what it hits, slowing it; its Jackpot side earns more Drops and spends them on lucky rolls, a slot machine and big investments. Different, never stronger." : e.id === "gummy" ? "Gummy is the crowd slime: it leads the biggest horde. Its Sweet side heals and powers up its horde and friends; its Sour side fights, fizzing enemies weaker." : "Metal is the toughest element and slow, with heavy moves: an Exhaust side that smokes enemies and a Rust side that corrodes them.") + "</p>";
    else if (e.locked) h = "<b class='eg-pt'>??? Egg</b><p>Not opened yet. Start as a Clear Slime and become this kind at level 5 to open its egg for good.</p>";
    else {
      h = "<b class='eg-pt'>" + esc(e.name) + "</b><p>" + esc(e.desc) + "</p>";
      if (mv.length) h += "<div class='eg-plab'>Signature moves it learns</div><div class='eg-moves'>" + mv.slice(0, 8).map(function (x) { return "<span>" + esc(x.name) + "</span>"; }).join("") + (mv.length > 8 ? "<span class='eg-more'>+" + (mv.length - 8) + " more</span>" : "") + "</div>";
      h += "<div class='eg-plab'>Morphs you've reached with this egg</div><div class='eg-paths' id='eg-paths'></div>";
    }
    pop.innerHTML = h; pop.hidden = false; chips = [];
    var box = pop.querySelector("#eg-paths"), disc = M() && M().discoveries ? M().discoveries() : { species: {} };
    if (box) {
      paths = pathsOf(e, info);
      if (!paths.length) box.innerHTML = "<p class='eg-none'>None yet. Hatch it and help it grow: every path you take shows up here.</p>";
      for (i = 0; i < Math.min(6, paths.length); i++) {
        var row = document.createElement("div"); row.className = "eg-path";
        for (j = 0; j < paths[i].length; j++) {
          if (j) { var ar = document.createElement("span"); ar.className = "eg-ar"; ar.textContent = "›"; row.appendChild(ar); }
          var ch = document.createElement("span"); ch.className = "eg-chip"; ch.appendChild(chipCanvas(paths[i][j], true));
          var lb = document.createElement("small"); lb.textContent = nm(paths[i][j]); ch.appendChild(lb); row.appendChild(ch);
        }
        box.appendChild(row);
      }
      if (paths.length > 6) { var more = document.createElement("p"); more.className = "eg-none"; more.textContent = "…and " + (paths.length - 6) + " more paths."; box.appendChild(more); }
    }
    place(card);
  }
  function place(card) {
    if (!pop || !card) return;
    var r = card.getBoundingClientRect(), pw = pop.offsetWidth || 340, ph = pop.offsetHeight || 200, vw = window.innerWidth, vh = window.innerHeight, x, y;
    x = r.right + 10; if (x + pw > vw - 8) x = r.left - pw - 10; if (x < 8) x = Math.max(8, Math.min(vw - pw - 8, r.left + r.width / 2 - pw / 2));
    y = r.top; if (y + ph > vh - 8) y = vh - ph - 8; if (y < 8) y = 8;
    if (x === Math.max(8, Math.min(vw - pw - 8, r.left + r.width / 2 - pw / 2))) { y = r.bottom + 8; if (y + ph > vh - 8) y = Math.max(8, r.top - ph - 8); }
    pop.style.left = Math.round(x) + "px"; pop.style.top = Math.round(y) + "px";
  }
  function hidePop() { if (pop) pop.hidden = true; popFor = null; }

  /* ---------- the grid ---------- */
  function build() {
    if (ov) return;
    ov = document.createElement("div"); ov.id = "egg-grid"; ov.hidden = true;
    ov.innerHTML = "<div class='eg-panel' role='dialog' aria-label='Pick your Egg'>" +
      "<div class='eg-top'><h2>Pick your Egg</h2><p>Each egg hatches into a seedling slime that grows up as you play. " + (window.matchMedia && window.matchMedia("(hover: none)").matches ? "Tap an egg to see how it plays and what you have raised with it; tap again to take it." : "Hover over an egg to see how it plays and what you have raised with it; click to take it.") + "</p><button type='button' class='eg-x' aria-label='Close'>✕</button></div>" +
      "<div class='eg-scroll'><div class='eg-grid'></div></div><div class='eg-foot'><span class='eg-count'></span></div></div><div class='eg-pop' hidden></div>";
    (document.getElementById("app") || document.body).appendChild(ov);
    grid = ov.querySelector(".eg-grid"); pop = ov.querySelector(".eg-pop");
    ov.querySelector(".eg-x").addEventListener("click", close);
    ov.addEventListener("pointerdown", function (ev) { if (ev.target === ov) close(); });
    ov.querySelector(".eg-scroll").addEventListener("scroll", function () { hidePop(); armedId = null; });
    document.addEventListener("keydown", function (ev) {
      if (!ov || ov.hidden) return;
      var cols = window.innerWidth < 620 ? 3 : 5, d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[ev.key];
      if (ev.key === "Escape") { close(); ev.preventDefault(); ev.stopPropagation(); return; }
      if (d) { focusI = Math.max(0, Math.min(cards.length - 1, focusI + d)); cards[focusI].el.focus(); ev.preventDefault(); ev.stopPropagation(); return; }
      if (ev.key === "Enter" && cards[focusI]) { choose(cards[focusI].e); ev.preventDefault(); ev.stopPropagation(); }
    }, true);
  }
  function fill() {
    var m = M(), l = m && m.eggs ? m.eggs() : [], cur = m && m.egg ? m.egg() : null, open = 0;
    if (opts && opts.noHatchery) l = l.filter(function (e) { return !e.hatchery; });
    grid.innerHTML = ""; cards = [];
    /* 17z33 (Isaac): like a slime dex. Every egg keeps its own number and its own spot (No. 001 Plub,
     * No. 002 Nimb, ...), opened or not, so a silhouette can sit between two you have. Your Hatchery
     * partner and the random egg come after the numbered ones. */
    var dexNo = {}; ((D.pickerEggs && D.pickerEggs()) || D.EGGS || []).forEach(function (d, k) { dexNo[d.id] = k + 1; });
    l = l.filter(function (e) { return dexNo[e.id]; }).sort(function (a, b) { return dexNo[a.id] - dexNo[b.id]; })
      .concat(l.filter(function (e) { return !dexNo[e.id]; }));
    l.forEach(function (e, i) {
      var info = lineOfEgg(e), el = document.createElement("button"), cv = document.createElement("canvas"), mv = movesOf(info), L = info.L, sub;
      e.info = info; e.moves = mv; e.desc = describe(e, info);
      if (L) { load(L.seedling); load(L.knight); }
      if (!e.locked && !e.random && !e.hatchery) open++;
      el.type = "button"; el.className = "eg-card" + (e.locked && !(e.seeds > 0) ? " is-locked" : "") + (e.locked && e.seeds > 0 ? " is-seeded" : "") + (e.id === cur ? " is-on" : "") + (e.random ? " is-random" : "") + (e.hatchery ? " is-hatchery" : "");
      cv.width = 160; cv.height = 96; el.appendChild(cv);
      sub = e.locked && e.premium ? "Paid egg: in the shop soon" : e.locked && e.seeds > 0 ? "Use a seed (you have " + e.seeds + ")" : e.locked ? "Not opened yet" : e.random ? "Any egg, a surprise" : e.hatchery ? "Your Hatchery slime" : (D.CLEAR && e.id === D.CLEAR.line) ? "Choose its element at level " + D.CLEAR.level : e.kinds > 1 ? [style(info).elem, e.kinds + " kinds, one at random"].filter(Boolean).join(" \u00b7 ") : (shortStyle(info) || "");
      if (dexNo[e.id]) el.insertAdjacentHTML("beforeend", "<span class='eg-no'>No. " + ("00" + dexNo[e.id]).slice(-3) + "</span>");
      el.insertAdjacentHTML("beforeend", "<b class='eg-name'>" + esc(e.locked && !(e.seeds > 0) && !e.premium ? "???" : e.random ? "Random egg" : e.name) + "</b><span class='eg-sub'>" + esc(sub) + "</span>" +
        (!e.locked && mv.length ? "<span class='eg-tags'>" + mv.slice(0, 2).map(function (x) { return "<i>" + esc(x.name) + "</i>"; }).join("") + "</span>" : "") +
        (e.locked && e.premium ? "<span class='eg-lock eg-paid'>PAID</span>" : e.locked && !(e.seeds > 0) ? "<span class='eg-lock'>🔒</span>" : e.locked ? "<span class='eg-lock eg-seed'>SEED</span>" : ""));
      el.addEventListener("pointerenter", function (ev) { if (ev.pointerType === "touch") return; hoverId = e.id; focusI = i; showPop(e, el); });
      el.addEventListener("pointerleave", function (ev) { if (ev.pointerType === "touch") return; if (hoverId === e.id) { hoverId = null; hidePop(); } });
      el.addEventListener("focus", function () { focusI = i; hoverId = e.id; showPop(e, el); });
      el.addEventListener("click", function (ev) {
        /* a touch screen has no hover: the first tap shows what it is, the second takes it */
        if (ev.pointerType === "touch" || (ev.detail && el.__touched)) { if (armedId !== e.id) { armedId = e.id; hoverId = e.id; showPop(e, el); sfx(); return; } }
        choose(e);
      });
      el.addEventListener("pointerdown", function (ev) { el.__touched = ev.pointerType === "touch"; });
      grid.appendChild(el);
      e.box = null;   /* measure afresh each time the grid opens (a sprite sheet may have finished loading since) */
      cards.push({ e: e, el: el, cv: cv, done: false, live: false });
      cards[cards.length - 1].done = drawCard(cv, e, 0, false);
    });
    ov.querySelector(".eg-count").textContent = open + " of " + ((D.pickerEggs && D.pickerEggs()) || D.EGGS || []).length + " eggs opened. Start clear and take an element to open more.";
  }
  function choose(e) {
    if (e.locked && !(e.seeds > 0)) { sfx(); showPop(e, (cards.filter(function (c) { return c.e === e; })[0] || {}).el); return; }
    var m = M();
    if (m && m.setEgg) m.setEgg(e.id);
    if (!e.random && !e.hatchery && D.sprites && D.sprites.rollEggPattern) D.sprites.rollEggPattern(e.frame);
    sfx();
    var cb = opts && opts.onPick;
    close();
    if (cb) cb(e.id);
  }
  function loop(now) {
    if (!ov || ov.hidden) { raf = 0; return; }
    var t = now / 1000, i, c, anim, sweep = now - lastAll > 700;
    for (i = 0; i < cards.length; i++) {
      c = cards[i];
      anim = c.e.id === hoverId || c.e.id === armedId || c.el.classList.contains("is-on");
      if (anim) { drawCard(c.cv, c.e, t, true); c.live = true; }
      else if (c.live || (sweep && !c.done)) { c.done = drawCard(c.cv, c.e, 0, false); c.live = false; }   /* settle back to the still pose, or retry one still loading */
    }
    if (sweep) { lastAll = now; if (pop && !pop.hidden) chips.forEach(function (ch) { if (!ch.done) ch.done = paintChip(ch.cv, ch.id, ch.seen); }); }
    raf = requestAnimationFrame(loop);
  }
  function open(o) {
    opts = o || {};
    build(); fill();
    ov.hidden = false; hoverId = null; armedId = null; hidePop();
    var on = cards.filter(function (c) { return c.el.classList.contains("is-on"); })[0];
    focusI = on ? cards.indexOf(on) : 0;
    setTimeout(function () { if (on) on.el.scrollIntoView({ block: "nearest" }); }, 0);
    if (!raf) raf = requestAnimationFrame(loop);
    sfx();
  }
  function close() { if (!ov) return; ov.hidden = true; hidePop(); if (opts && opts.onClose) opts.onClose(); }

  D.eggGrid = { refresh: function () { if (ov && !ov.hidden) { fill(); var on = cards.filter(function (c) { return c.el.classList.contains("is-on"); })[0]; if (on) { focusI = cards.indexOf(on); on.el.scrollIntoView({ block: "nearest" }); } } }, open: open, close: close, isOpen: function () { return !!(ov && !ov.hidden); }, _paths: pathsOf, _line: lineOfEgg, _describe: describe };
})(typeof window !== "undefined" ? window : this);
