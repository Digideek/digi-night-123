/* Digi Night — items you keep between runs (data.js ITEMS).
 *
 *   Crest Pieces  plug into the Digivice (1 slot; the Lab's Digivice Port adds a second)
 *   Charms        worn by the partner (1 slot)
 *   One-run items up to three per run (the Lab's Kit Bag: four), each used up by it; a rival's
 *                 scroll takes one of the places
 *
 * They are found, not bought: bosses drop charms and consumables, biome lords
 * drop Crest Pieces, a beaten rival leaves a scroll of one of its skills. One-run items also turn up
 * by luck: now and then from any wild Digimon you beat, more often from big ones and spire chests.
 * The stash is part of the game save (game.js save.items). What the gear does
 * inside a run is in net/mission-sim.js (_gear, _gearStart, _scrollTry); the
 * screen-side effects (minimap, warnings) are read in game.js through fxOn().
 */
(function (global) {
  "use strict";
  var D = (global.DBH = global.DBH || {});
  var RANK = { common: 1, rare: 2, prismatic: 3 }, KIND = { crest: "Crest Piece", charm: "Charm", cons: "One-run item", part: "Digivice part" };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function cfg() { return D.ITEMS || { list: [], drop: {}, dupeBits: {}, maxStack: 9, maxScrolls: 12 }; }
  function byId(id) { var L = cfg().list, i; for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function rnd() { return Math.random(); }
  function prnd() { return Math.random(); }   /* the Digivice parts' own dice (so the other drops roll as before) */

  /* ---------- the stash ---------- */
  function stash() {
    var s = (D.stash && D.stash.get()) || {};
    s.gear = s.gear || {}; s.cons = s.cons || {}; s.scrolls = s.scrolls || [];
    s.eq = s.eq || {}; s.eq.crest = s.eq.crest || [];
    if (!s.eq.uses) s.eq.uses = s.eq.use ? [s.eq.use] : [];        /* 17z33: several one-run items (was one, eq.use) */
    /* 17z33 (Isaac): the Digivice you carry: its model and what's in each socket (js/digivice.js) */
    if (!s.dv || typeof s.dv !== "object") s.dv = { model: "dv01", parts: {} };
    s.dv.parts = s.dv.parts || {};
    if (!s.dvStart && D.DIGIVICE) {
      s.dvStart = 1;
      (D.DIGIVICE.start || []).forEach(function (id) { var it = byId(id); if (it && !s.gear[id]) { s.gear[id] = Date.now(); var k = it.slot + "0"; if (!s.dv.parts[k]) s.dv.parts[k] = id; } });
      if (D.stash && D.stash.write) D.stash.write();
    }
    return s;
  }
  /* ---------- the Digivice: models and sockets ---------- */
  function dvCfg() { return D.DIGIVICE || { models: [{ id: "dv01", name: "Digivice", slots: ["crest"], fx: {} }], slotNames: {} }; }
  function model(id) { var M = dvCfg().models, i; for (i = 0; i < M.length; i++) if (M[i].id === id) return M[i]; return M[0]; }
  function rankNow() { try { return D.profile && D.profile.rank ? D.profile.rank.now().rank : 1; } catch (e) { return 1; } }
  function modelOpen(m) { m = typeof m === "string" ? model(m) : m; return !!m && (!m.rank || rankNow() >= m.rank || !!(D.tester && D.tester.isOn && D.tester.isOn())); }
  /* the model in use (falls back to the first if the saved one isn't earned) */
  function curModel() { var s = stash(), m = model(s.dv.model); return modelOpen(m) ? m : dvCfg().models[0]; }
  /* the sockets of a model, keyed by kind and number: crest0, screen0, chip0, chip1... The Lab's Digivice
     Port adds one more crest socket to any model. */
  function sockets(m) {
    m = m || curModel();
    var out = [], n = {}, i, k, L = m.slots.slice();
    if (D.lab && D.lab.level && D.lab.level("port") > 0) L.splice(L.lastIndexOf("crest") + 1, 0, "crest");
    for (i = 0; i < L.length; i++) { k = L[i]; n[k] = (n[k] || 0); out.push({ kind: k, key: k + n[k], n: n[k] }); n[k]++; }
    return out;
  }
  function write() { if (D.stash) D.stash.write(); }
  function slots() { return sockets().filter(function (q) { return q.kind === "crest"; }).length; }
  /* how many one-run items a run can take: three, four with the Lab's Kit Bag */
  function useSlots() { return (cfg().useSlots || 3) + ((D.lab && D.lab.level) ? Math.min(1, D.lab.level("kit")) : 0); }
  function skillName(id) {
    var w = D.WEAPONS && D.WEAPONS[id], p = D.SKILLS && D.SKILLS.PASSIVE_BY && D.SKILLS.PASSIVE_BY[id];
    return (w && w.name) || (p && (p.name || p.label)) || id;
  }
  /* what is really in force: only things still owned, only as many crests as there are slots */
  function loadout() {
    var s = stash(), e = s.eq, out = { crest: [], charm: null, use: null, uses: [], scroll: null }, i, it, room;
    for (i = 0; i < e.crest.length && out.crest.length < slots(); i++) { it = byId(e.crest[i]); if (it && it.kind === "crest" && s.gear[it.id] && out.crest.indexOf(it.id) < 0) out.crest.push(it.id); }
    it = byId(e.charm); if (it && it.kind === "charm" && s.gear[it.id]) out.charm = it.id;
    room = useSlots() - (e.scroll != null && s.scrolls[e.scroll] ? 1 : 0);
    for (i = 0; i < e.uses.length && out.uses.length < room; i++) { it = byId(e.uses[i]); if (it && it.kind === "cons" && (s.cons[it.id] || 0) > 0 && out.uses.indexOf(it.id) < 0) out.uses.push(it.id); }
    out.use = out.uses[0] || null;
    if (e.scroll != null && s.scrolls[e.scroll]) out.scroll = s.scrolls[e.scroll].skill;
    /* 17z33: the Digivice and the parts in its sockets (owned ones only) */
    var cm = curModel(); out.dv = { model: cm.id, parts: [] };
    sockets(cm).forEach(function (q) { var pid = s.dv.parts[q.key], pit = byId(pid); if (q.kind !== "crest" && pit && pit.kind === "part" && pit.slot === q.kind && s.gear[pid]) out.dv.parts.push(pid); });
    return out;
  }
  function fxOn(key) {
    var l = loadout(), ids = l.crest.concat(l.charm ? [l.charm] : [], l.dv ? l.dv.parts : []), i, it;
    for (i = 0; i < ids.length; i++) { it = byId(ids[i]); if (it && it.fx && it.fx[key]) return it.fx[key]; }
    return 0;
  }
  function farmBonus() { return +fxOn("farm") || 0; }
  function summary() {
    var l = loadout(), n = [], i;
    if (l.dv) { n.push(curModel().name); for (i = 0; i < l.dv.parts.length; i++) n.push(byId(l.dv.parts[i]).name); }
    for (i = 0; i < l.crest.length; i++) n.push(byId(l.crest[i]).name);
    if (l.charm) n.push(byId(l.charm).name);
    for (i = 0; i < l.uses.length; i++) n.push(byId(l.uses[i]).name);
    if (l.scroll) n.push("Scroll: " + skillName(l.scroll));
    return n;
  }
  function count() { var s = stash(), n = 0, k; for (k in s.gear) if (s.gear[k]) n++; for (k in s.cons) n += s.cons[k] || 0; return n + s.scrolls.length; }

  /* ---------- finding things ---------- */
  function rollRarity() {
    var R = cfg().drop.rarity || {}, r = rnd();
    return r < (R.prismatic || 0) ? "prismatic" : r < (R.prismatic || 0) + (R.rare || 0) ? "rare" : "common";
  }
  /* one of that kind, at the rolled rarity (or the next one down if there is none) */
  function pick(kind) {
    var want = RANK[rollRarity()], L = cfg().list, pool, r;
    for (r = want; r >= 1; r--) { pool = L.filter(function (x) { return x.kind === kind && RANK[x.rarity] === r; }); if (pool.length) return pool[Math.floor(rnd() * pool.length)]; }
    return null;
  }
  /* put it in the stash; gear already owned becomes DigiCoins. Returns what to tell the player. */
  function give(it, from) {
    var s = stash(), C = cfg(), note = { id: it.id, name: it.name, rarity: it.rarity, kind: it.kind, text: it.text, from: from || "" }, b;
    if (it.kind === "cons") s.cons[it.id] = Math.min(C.maxStack || 9, (s.cons[it.id] || 0) + 1);
    else if (s.gear[it.id]) {
      b = (C.dupeBits && C.dupeBits[it.rarity]) || 10; note.dupe = b;
      if (D.cosmetics && D.cosmetics.grantBits && (!D.cosmetics.ready || D.cosmetics.ready())) D.cosmetics.grantBits(b, "item");
    } else {
      s.gear[it.id] = Date.now();
      /* the first of its kind goes straight into the empty slot */
      if (it.kind === "charm" && !loadout().charm) s.eq.charm = it.id;
      if (it.kind === "crest" && loadout().crest.length < slots()) s.eq.crest = loadout().crest.concat([it.id]);
      if (it.kind === "part") { var fs = sockets().filter(function (q) { return q.kind === it.slot && !(s.dv.parts[q.key] && s.gear[s.dv.parts[q.key]]); })[0]; if (fs) { s.dv.parts[fs.key] = it.id; note.auto = 1; } }
    }
    write();
    return note;
  }
  function giveScroll(skill, rival) {
    var s = stash(), C = cfg();
    if (!skill) return null;
    s.scrolls.push({ skill: skill, from: rival || "", at: Date.now() });
    while (s.scrolls.length > (C.maxScrolls || 12)) { s.scrolls.shift(); if (s.eq.scroll != null) s.eq.scroll = s.eq.scroll > 0 ? s.eq.scroll - 1 : null; }
    write();
    return { name: "Scroll: " + skillName(skill), rarity: "rare", kind: "scroll", text: "A skill " + (rival || "your rival") + " trained. A partner whose line has it learns it at once.", from: rival || "" };
  }
  function announce(run, note, x, y) {
    if (!note) return;
    if (run) (run._loot = run._loot || []).push(note);
    if (D.itemToast) D.itemToast((note.dupe ? note.name + " again: +" + note.dupe + " DigiCoins" : "Found: " + note.name + (note.kind === "scroll" ? "" : " (" + (KIND[note.kind] || "item") + ")")) + ".  " + (note.dupe ? "" : note.text), note.rarity, x, y, note.name);
    if (D.audio) D.audio.sfx(note.rarity === "prismatic" ? "base" : "job");
  }
  /* game events: the drops, and the one-run items doing their thing */
  function onEvent(e, localId, run) {
    var Dr = cfg().drop, it, sk;
    if (!e || !D.ITEMS) return;
    /* 17z33: a lucky find out on the map */
    if (e.type === "kill" && !e.boss && e.killer === localId && rnd() < ((e.big || e.elite) ? (Dr.elite || 0) : (Dr.field || 0))) { it = pick("cons"); if (it) announce(run, give(it, "a wild Digimon"), e.x, e.y); }
    else if (e.type === "chest.open" && e.id === localId && rnd() < ((Dr.chest || {})[e.chest] || 0)) { it = pick("cons"); if (it) announce(run, give(it, "a spire chest"), e.x, e.y); }
    if (e.type === "kill" && e.boss && e.killer === localId) {
      if (rnd() < (Dr.boss || 0)) { it = pick(rnd() < (Dr.bossCharm || 0.6) ? "charm" : "cons"); if (it) announce(run, give(it, "a boss"), e.x, e.y); }
    } else if (e.type === "lord.down" && e.id === localId) {
      if (rnd() < (Dr.lord || 0)) { it = pick("crest"); if (it) announce(run, give(it, "a biome lord"), e.x, e.y); }
    } else if (e.type === "rival.down" && (!e.by || e.by === localId)) {
      sk = e.skills || [];
      if (sk.length) announce(run, giveScroll(sk[Math.floor(rnd() * sk.length)], e.name), e.x, e.y);
      if (e.bait || rnd() < (Dr.rivalCons || 0)) { it = pick("cons"); if (it) announce(run, give(it, e.name), e.x, e.y); }
    } else if (e.type === "scroll.learned" && e.id === localId) {
      if (run) run._scrollUsed = true;
      if (D.itemToast) D.itemToast("The scroll takes: your partner knows " + skillName(e.skill) + (e.level > 1 ? " better (level " + e.level + ")." : " now."), "rare");
    } else if (e.type === "secondwind" && e.id === localId) {
      if (D.itemToast) D.itemToast("Second Wind! Your partner is back on its feet with half its health.", "prismatic", e.x, e.y, "Second Wind!");
      if (D.audio) D.audio.sfx("base");
    }
    /* 17z33: Digivice parts */
    var DP = Dr.part || {};
    if (e.type === "kill" && e.killer === localId && prnd() < (e.boss ? (DP.boss || 0) : ((e.big || e.elite) ? (DP.elite || 0) : 0))) { it = pick("part"); if (it) announce(run, give(it, e.boss ? "a boss" : "a big Digimon"), e.x, e.y); }
    else if (e.type === "lord.down" && e.id === localId && prnd() < (DP.lord || 0)) { it = pick("part"); if (it) announce(run, give(it, "a biome lord"), e.x, e.y); }
    else if (e.type === "chest.open" && e.id === localId && prnd() < ((DP.chest || {})[e.chest] || 0)) { it = pick("part"); if (it) announce(run, give(it, "a spire chest"), e.x, e.y); }
    else if (e.type === "rival.down" && (!e.by || e.by === localId) && prnd() < (DP.rival || 0)) { it = pick("part"); if (it) announce(run, give(it, e.name || "the rival"), e.x, e.y); }
  }
  /* a run has ended: the one-run item is spent (a scroll only if it was learned) */
  function endRun(run) {
    var s = stash(), g = (run && run.gear) || null, hatch = (D.HATCH && D.HATCH.time) || 20, spent = null;
    if (g && (run.time || 0) > hatch) {
      var used = g.uses || (g.use ? [g.use] : []), names = [], ui;
      for (ui = 0; ui < used.length; ui++) {
        if ((s.cons[used[ui]] || 0) > 0) {
          s.cons[used[ui]] -= 1; names.push(byId(used[ui]).name);
          if (!s.cons[used[ui]]) { delete s.cons[used[ui]]; s.eq.uses = s.eq.uses.filter(function (x) { return x !== used[ui]; }); }
        }
      }
      if (names.length) spent = names.join(", ");
      if (g.scroll && run._scrollUsed && s.eq.scroll != null && s.scrolls[s.eq.scroll] && s.scrolls[s.eq.scroll].skill === g.scroll) { s.scrolls.splice(s.eq.scroll, 1); s.eq.scroll = null; spent = "the scroll"; }
      write();
    }
    return { loot: (run && run._loot) || [], spent: spent, kept: !!(g && g.scroll && !run._scrollUsed) };
  }

  /* ---------- the Items screen ---------- */
  function equip(kind, id) {
    var s = stash(), e = s.eq, cur, i;
    if (kind === "crest") {
      cur = loadout().crest; i = cur.indexOf(id);
      if (i >= 0) cur.splice(i, 1); else { if (cur.length >= slots()) cur.shift(); cur.push(id); }
      e.crest = cur;
    } else if (kind === "charm") e.charm = e.charm === id ? null : id;
    else if (kind === "cons") {
      var lu = loadout().uses; i = lu.indexOf(id);
      if (i >= 0) lu.splice(i, 1);
      else { if (lu.length + (loadout().scroll ? 1 : 0) >= useSlots()) { if (lu.length) lu.shift(); else e.scroll = null; } lu.push(id); }
      e.uses = lu; e.use = null;
    }
    else if (kind === "scroll") {
      e.scroll = e.scroll === id ? null : id;
      if (e.scroll != null) { var lu2 = loadout().uses; if (lu2.length >= useSlots()) lu2.shift(); e.uses = lu2; }
    }
    write();
    if (D.profile && D.profile.touch) D.profile.touch();
  }
  function card(it, owned, on, n, kind, key) {
    var locked = !owned;
    return "<button type='button' class='item-card is-" + it.rarity + (on ? " is-on" : "") + (locked ? " is-locked" : "") + "' data-kind='" + kind + "' data-key='" + esc(key) + "'" + (locked ? " disabled" : "") + ">" +
      "<canvas class='item-ico' width='64' height='64' data-ico='" + kind + "' data-id='" + esc(it.id || "") + "' data-rarity='" + esc(it.rarity) + "'" + (locked ? " data-locked='1'" : "") + "></canvas><span><b>" + esc(locked ? "???" : it.name) + (n > 1 ? " <em>×" + n + "</em>" : "") + "</b><small>" + esc(locked ? it.rarity.charAt(0).toUpperCase() + it.rarity.slice(1) + ". Not found yet." : it.text) + "</small></span>" +
      "<u>" + (locked ? "" : on ? (kind === "cons" || kind === "scroll" ? "PACKED" : "ON") : (kind === "cons" || kind === "scroll" ? "Pack" : "Equip")) + "</u></button>";
  }
  function render(box) {
    var s = stash(), l = loadout(), L = cfg().list, h, i, it, n = slots(), any;
    h = "<div class='profile-box is-wide items-box'><button type='button' class='profile-x' id='items-x' aria-label='Close'>&times;</button>" +
      "<h2>Items</h2><p class='profile-lead'>Rare drops you keep. Bosses drop Charms and one-run items, biome lords drop Crest Pieces, a beaten rival leaves a scroll. One-run items also turn up by luck out on the map: from wild Digimon now and then, big ones more often, and spire chests.</p>" +
      "<div class='items-now'><b>This run:</b> " + (summary().length ? esc(summary().join("  ·  ")) : "nothing equipped") + "</div>" +
      "<h3>Digivice</h3>";
    /* 17z33: the Digivice has its own window now (digivice.js): Crest Pieces and parts go in its sockets */
    var dvs = D.digivice ? D.digivice.summary() : null;
    h += "<div class='items-dv'><canvas width='72' height='72' id='items-dv-cv'></canvas><div><b>" + esc(dvs ? dvs.name : "Digivice") + "</b><small>" + (dvs ? dvs.parts + " part" + (dvs.parts === 1 ? "" : "s") + " in " + dvs.sockets + " sockets" : "") + "  ·  Crest Pieces: " + l.crest.length + " / " + n + "</small><span>" + esc(dvs && dvs.lines.length ? dvs.lines.join("  ·  ") : "Put parts in its sockets for buffs.") + "</span></div><button type='button' class='btn' id='items-dv-open'>Open the Digivice</button></div><div>";
    h += "</div><h3>Partner: Charm <small>" + (l.charm ? 1 : 0) + " / 1 slot</small></h3><div class='item-grid'>";
    for (i = 0; i < L.length; i++) { it = L[i]; if (it.kind === "charm") h += card(it, !!s.gear[it.id], l.charm === it.id, 1, "charm", it.id); }
    var un = useSlots(), uu = l.uses.length + (l.scroll ? 1 : 0);
    h += "</div><h3>One-run items <small>" + uu + " / " + un + " packed  \u00b7  each is used up by the run" + (un < (cfg().useSlotsMax || 4) ? "  \u00b7  the Lab's Kit Bag adds a fourth" : "") + "</small></h3><div class='item-grid'>";
    for (i = 0; i < L.length; i++) { it = L[i]; if (it.kind === "cons") h += card(it, (s.cons[it.id] || 0) > 0, l.uses.indexOf(it.id) >= 0, s.cons[it.id] || 0, "cons", it.id); }
    for (i = 0; i < s.scrolls.length; i++) {
      h += card({ name: "Scroll: " + skillName(s.scrolls[i].skill), rarity: "rare", text: "Learned from " + (s.scrolls[i].from || "a rival") + ". A partner whose line has this skill learns it at once; if none does, you keep the scroll." }, true, s.eq.scroll === i, 1, "scroll", String(i));
    }
    h += "</div></div>";
    box.innerHTML = h;
    /* the hand-shaded icons (js/icon-art.js) */
    Array.prototype.forEach.call(box.querySelectorAll("canvas.item-ico"), function (cv) {
      if (!D.iconArt) return;
      if (cv.getAttribute("data-ico") === "scroll") D.iconArt.scroll(cv);
      else D.iconArt.item(cv, cv.getAttribute("data-id"), { rarity: cv.getAttribute("data-rarity"), locked: !!cv.getAttribute("data-locked") });
    });
    $("items-x").addEventListener("click", function () { close(box); });
    if (D.digivice) { D.digivice.paintMini($("items-dv-cv")); $("items-dv-open").addEventListener("click", function () { close(box); D.digivice.open(); }); }
  }
  function close(box) { if (box.parentNode) box.parentNode.removeChild(box); if (box._key) document.removeEventListener("keydown", box._key, true); if (D.hub && D.hub.refresh) D.hub.refresh(); if (D.hub && D.hub.setupRefresh) D.hub.setupRefresh(); }
  function open() {
    var old = $("items-panel"), box;
    if (old) old.parentNode.removeChild(old);
    box = document.createElement("div"); box.className = "profile-overlay"; box.id = "items-panel";
    ($("app") || document.body).appendChild(box);
    render(box);
    box.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest(".item-card") : null, k, sc;
      if (e.target === box) { close(box); return; }
      if (!t || t.disabled) return;
      k = t.getAttribute("data-kind"); sc = box.querySelector(".items-box").scrollTop;
      equip(k, k === "scroll" ? +t.getAttribute("data-key") : t.getAttribute("data-key"));
      if (D.uiSfx) D.uiSfx("ui");
      render(box); box.querySelector(".items-box").scrollTop = sc; box.scrollTop = box._st || box.scrollTop;
    });
    box._key = function (e) { if (e.key === "Escape") { close(box); e.preventDefault(); e.stopPropagation(); } };
    document.addEventListener("keydown", box._key, true);
  }

  function setPart(key, id) {
    var s = stash(), q = sockets().filter(function (x) { return x.key === key; })[0], it = id ? byId(id) : null;
    if (!q || q.kind === "crest") return false;
    if (id && (!it || it.kind !== "part" || it.slot !== q.kind || !s.gear[id])) return false;
    /* one part can only sit in one socket */
    if (id) Object.keys(s.dv.parts).forEach(function (k) { if (s.dv.parts[k] === id) delete s.dv.parts[k]; });
    if (id) s.dv.parts[key] = id; else delete s.dv.parts[key];
    write(); return true;
  }
  function setCrest(i, id) {
    var cur = loadout().crest.slice(), it = id ? byId(id) : null, s = stash();
    if (id && (!it || it.kind !== "crest" || !s.gear[id])) return false;
    var j = id ? cur.indexOf(id) : -1; if (j >= 0) cur.splice(j, 1);
    if (id) cur.splice(Math.min(i, cur.length), 0, id); else cur.splice(i, 1);
    s.eq.crest = cur.slice(0, slots()); write(); return true;
  }
  function setModel(id) { var m = model(id); if (!m || m.id !== id || !modelOpen(m)) return false; stash().dv.model = id; write(); return true; }
  D.items = { byId: byId, model: model, models: function () { return dvCfg().models; }, modelOpen: modelOpen, curModel: curModel, sockets: sockets, setPart: setPart, setCrest: setCrest, setModel: setModel, rankNow: rankNow, stash: stash, slots: slots, useSlots: useSlots, loadout: loadout, fxOn: fxOn, farmBonus: farmBonus, summary: summary, count: count, pick: pick, give: give, giveScroll: giveScroll,
    onEvent: onEvent, endRun: endRun, equip: equip, open: open, skillName: skillName, _rnd: function (f) { rnd = f; }, _prnd: function (f) { prnd = f; } };
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
