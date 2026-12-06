/* Slime Time (was Slime Time) — engine, combat, care, and screens. */
(function (global) {
  "use strict";

  var D = global.DBH;
  var canvas, ctx, viewW = 1280, viewH = 720;
  var state = "title";
  var run = null;
  var camX = 0, camY = 0, shake = 0;
  var enemies = [];
  var patches = [];            /* fire, puddles, ice and goo on the ground (data.js STATUS) */
  var fronts = [], terrSeen = "", warToastT = -99, lordsDown = [], battles = [];   /* 17z33: beaten lords (war map), border battles' banners */
  var nemList = null;          /* nemeses: [id, x, y, tier, title, form, level] */
  var nestList = [];           /* the nests near us (nest-sim.js): [x, y, biome, count, cap, kind] */   /* biome wars (war-sim.js): contested cells, the territory last applied */
  var bullets = [];
  var orbs = [];
  var particles = [];
  var floats = [];
  var arcs = [];
  var lastT = 0;
  var selectedStarter = "plub";
  var selectedKeeper = "byte";
  var selectedEgg = "clear";
  var selectedCpuBots = 0;
  var selectedMode = "open";   /* run modes (data.js MODES, modes-sim.js): open / survival / ranked / weekly */
  var menuItems = [];
  var menuIndex = 0;
  var pendingLevels = 0;
  var missionAuth = null, missionAcc = 0, missionSeq = 0, missionLocalId = "local";
  /* This screen's world is copied from someone else's simulation: no simulation at all, or an
   * online guest, whose missionAuth is only a stand-in relaying the host's. (17z33: the world
   * sync used plain !missionAuth, which is never true on a guest, so a guest's map never took
   * the host's biome changes or puddles.) */
  function followsHost() { return !missionAuth || !!(D.online && D.online.isGuest && D.online.isGuest()); }
  var ultShake = null;   /* an Emperor ultimate on its way: the big shake when it goes off */
  var hpLag = null;   /* the partner's over-head health bar: where the white "just lost" chunk has drained to */
  var missionEvents = [];
  function online() { return (D.online && D.online.active && D.online.active()) ? D.online : null; }
  var evoTimer = 0;
  var evoInfo = null;
  var muted = false;
  var audioCtx = null;
  var debug = false;
  var cleanHud = false;
  var helpOn = false;
  var save = { eggKills: {}, eggUnlocks: {}, unlocks: {}, bestTime: 0, bestForm: "", vault: [], bankDeploy: null, discoveries: { species: {}, edges: {} } };
  var shopTab = "all";
  var shopReturnState = "playing";
  var shopFlashId = null;
  var reducedFx = false;
  var partPool = [];
  var evoFlash = 0;
  var titleTime = 0;
  var fps = 60;
  var fpsAccum = 0;
  var fpsFrames = 0;
  var FX_KEY = "dbh_reduced_fx";

  var el = {};

  function $(id) { return document.getElementById(id); }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  function dist2(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return dx * dx + dy * dy;
  }

  function len(x, y) { return Math.sqrt(x * x + y * y); }

  function norm(x, y) {
    var l = len(x, y);
    if (l < 0.0001) return { x: 0, y: 0 };
    return { x: x / l, y: y / l };
  }

  function hash(ix, iy) {
    var n = (ix * 374761393 + iy * 668265263) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return (n >>> 0) / 4294967296;
  }

  function actorRad(id) {
    var def = (D.SPECIES && D.SPECIES[id]) || (D.ENEMIES && D.ENEMIES[id]) || {};
    var base = def.radius || 12;
    if (D.sprites && D.sprites.bodyRadius) return D.sprites.bodyRadius(id, base);
    var sc = (D.sprites && D.sprites.officialScale) ? D.sprites.officialScale(id) : 1;
    return Math.max(6, Math.round(base * sc));
  }

  /* cross: 0 walks, 1 swims, 2 flies (biomes.js crossOf) */
  function slideMove(x, y, dx, dy, rad, cross) {
    if (D.world && D.world.moveSlide) return D.world.moveSlide(x, y, dx, dy, rad, cross);
    return { x: x + dx, y: y + dy };
  }

  function crossOf(id) { return D.biomes && D.biomes.crossOf ? D.biomes.crossOf(id) : 0; }
  /* a flying or swimming partner goes out over the water, but stays within LIVING.leash of the keeper there */
  function partnerSlide(dx, dy) {
    var cr = crossOf(run.form), pos = slideMove(run.mx, run.my, dx, dy, actorRad(run.form), cr), L = (D.LIVING && D.LIVING.leash) || 220, dn, dO;
    if (cr && D.world && D.world.openWaterAt && (D.world.openWaterAt(pos.x, pos.y) || (D.world.hazardNear && D.world.hazardNear(pos.x, pos.y, 2)))) {
      dn = dist2(pos.x, pos.y, run.x, run.y); dO = dist2(run.mx, run.my, run.x, run.y);
      if (dn > L * L && dn > dO) return { x: run.mx, y: run.my };
    }
    return pos;
  }


  function snapWalkable(x, y, rad, maxR, cross) {
    if (D.world && D.world.nearestWalkable) return D.world.nearestWalkable(x, y, maxR || 240, rad == null ? 8 : rad, cross);
    return { x: x, y: y };
  }

  function formatTime(t) {
    var s = Math.floor(t);
    var m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  /* ---------- Save ---------- */
  function applyProfile(parsed) {
    if (parsed && typeof parsed === "object") {
      save.unlocks = parsed.unlocks || {};
      save.eggKills = (parsed.eggKills && typeof parsed.eggKills === "object") ? parsed.eggKills : {};
      save.eggUnlocks = (parsed.eggUnlocks && typeof parsed.eggUnlocks === "object") ? parsed.eggUnlocks : {};
      save.bestTime = parsed.bestTime || 0;
      save.bestForm = parsed.bestForm || "";
      save.vault = Array.isArray(parsed.vault) ? parsed.vault : [];
      save.bankDeploy = null; save.vault = [];           /* Dec 1: caught slimes are no longer kept between runs */
      save.memories = (parsed.memories && typeof parsed.memories === "object") ? parsed.memories : {};
      save.items = (parsed.items && typeof parsed.items === "object") ? parsed.items : {};
      save.hub = (parsed.hub && typeof parsed.hub === "object") ? parsed.hub : {};          /* what the hub remembers: eggs seen */
      save.discoveries = (D.rarity && D.rarity.normalizeDiscoveries)
        ? D.rarity.normalizeDiscoveries(parsed.discoveries)
        : (parsed.discoveries || { species: {}, edges: {} });
    }
  }

  function loadSave() {
    if (!D.storage) return Promise.resolve();
    return D.storage.loadProfile().then(applyProfile);
  }

  function writeSave() {
    if (!D.storage) return Promise.resolve(false);
    return D.storage.saveProfile(save);
  }

  function applyAuthoritativeAccount(acc) {
    if (!acc || !save) return;
    if (acc.discoveries) {
      save.discoveries = (D.rarity && D.rarity.normalizeDiscoveries)
        ? D.rarity.normalizeDiscoveries(acc.discoveries)
        : acc.discoveries;
    }
    if (acc.speciesUnlocks) {
      var id;
      for (id in acc.speciesUnlocks) {
        if (acc.speciesUnlocks[id]) save.unlocks[id] = true;
      }
    }
    writeSave();
  }

  /* Eggs: five are open from the start. Each of the others opens once you
   * have defeated enough wild slimes of that exact Seedling kind, counted
   * across every run on this device. The target climbs with each egg won. */
  function eggDefOf(id) {
    var list = D.EGGS || [], i;
    for (i = 0; i < list.length; i++) if (list[i].id === id || list[i].hatch === id) return list[i];
    return null;
  }
  function eggKillTarget() {
    var U = D.EGG_UNLOCK || { first: 1000, step: 250 }, n = 0, k;
    for (k in save.eggUnlocks) if (save.eggUnlocks[k]) n += 1;
    return U.first + U.step * n;
  }
  function eggState(def) {
    if (!def) return { open: false, kills: 0, need: 0 };
    if (def.premium) return { open: !!(D.premium && D.premium.owns(def.premium)), kills: 0, need: 0, premium: def.premium };   /* Dec 3: a paid egg (premium.js) */
    /* Dec 2: an element's lines share one egg (egg-lines.js siblings): it is open when any of them is */
    if (def.siblings && def.siblings.some(function (s) { return save.eggUnlocks[s]; })) return { open: true, kills: 0, need: 0 };
    if (def.starter || save.eggUnlocks[def.id]) return { open: true, kills: save.eggKills[def.hatch] || 0, need: 0 };
    return { open: false, kills: save.eggKills[def.hatch] || 0, need: eggKillTarget(), name: (D.SPECIES[def.hatch] && D.SPECIES[def.hatch].name) || def.hatch };
  }
  /* Egg lines are opened in the Hatchery now (raise one to Knight): D.unlockEgg. */
  D.unlockEgg = function (id) {
    var def = eggDefOf(id), rep, was;
    if (!def || def.starter || save.eggUnlocks[def.id]) return false;
    rep = def.variantOf ? eggDefOf(def.variantOf) : def; was = rep ? eggState(rep).open : false;
    save.eggUnlocks[def.id] = true; writeSave();
    return !was;          /* true when its element's egg has just opened (not when one more of its lines has) */
  };
  /* the eggs the picker shows: one per element (not the lines folded into one, egg-lines.js variantOf) */
  function pickerEggs() { return (D.EGGS || []).filter(function (e) { return !e.variantOf; }); }
  /* which line an egg hatches: an element egg with several lines hatches one of them at random */
  function lineFromEgg(id) {
    var def = eggDefOf(id);
    if (def && def.siblings && def.siblings.length > 1) return def.siblings[(Math.random() * def.siblings.length) | 0];
    return id;
  }
  D.pickerEggs = pickerEggs; D.lineFromEgg = lineFromEgg;
  D.eggState = eggState;

  function isUnlocked(id) {
    var sp = D.SPECIES[id];
    if (!sp.unlock) return true;
    return !!save.unlocks[id];
  }

  function grantUnlock(id, reason) {
    if (missionAuth) return false;
    if (save.unlocks[id]) return false;
    save.unlocks[id] = true;
    writeSave();
    if (run) {
      run.unlocksThisRun = run.unlocksThisRun || [];
      run.unlocksThisRun.push({ id: id, reason: reason });
    }
    return true;
  }

  function checkUnlocks() {
    if (!run || missionAuth) return;
    var id, sp, u;
    for (id in D.SPECIES) {
      sp = D.SPECIES[id];
      if (!sp.unlock || save.unlocks[id]) continue;
      u = sp.unlock;
      if (u.type === "evolveTo" && run.formsReached[u.form]) grantUnlock(id, "evolved");
      else if (u.alsoTime && run.time >= u.alsoTime) grantUnlock(id, "time");
    }
  }

  /* ---------- Audio ---------- */
  function beep(freq, dur, type, vol) {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (global.AudioContext || global.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || "square";
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.035, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }

  function sfx(name) {
    if (name === "xp") beep(720, 0.06, "square", 0.02);
    else if (name === "meat") beep(220, 0.1, "triangle", 0.04);
    else if (name === "toy") beep(520, 0.12, "sine", 0.04);
    else if (name === "hit") beep(180, 0.05, "sawtooth", 0.03);
    else if (name === "hurt") beep(140, 0.12, "square", 0.05);
    else if (name === "level") { beep(440, 0.1, "square", 0.05); setTimeout(function () { beep(660, 0.14, "square", 0.05); }, 80); }
    else if (name === "evo") { beep(330, 0.18, "sawtooth", 0.05); setTimeout(function () { beep(495, 0.2, "sawtooth", 0.05); }, 160); setTimeout(function () { beep(660, 0.28, "square", 0.06); }, 320); }
    else if (name === "dead") beep(90, 0.4, "sawtooth", 0.06);
    else if (name === "ui") beep(400, 0.04, "square", 0.02);
    else if (name === "pick") beep(880, 0.08, "square", 0.035);
    else if (name === "buy") { beep(880, 0.07, "square", 0.04); setTimeout(function () { beep(1170, 0.1, "square", 0.04); }, 70); }
  }

  /* ---------- State ---------- */
  function debugPanelOn(s) {
    s = s || state;
    return !!debug && !cleanHud && (s === "playing" || s === "levelup" || s === "paused" || s === "evolution" || s === "shop");
  }

  function setCleanHud(on) {
    cleanHud = !!on;
    if (el.debug) el.debug.classList.toggle("is-on", debugPanelOn());
  }

  function setState(s) {
    /* projection and egg are chosen on one screen now (js/hub.js); the old keeper screen is retired */
    if (s === "keeper") s = "setup";
    D._prevState = state;
    state = s;
    D.state = s;
    if (missionAuth && missionAuth.setLocalPause) missionAuth.setLocalPause(s === "paused" && !online());
    el.title.classList.toggle("is-on", s === "title");
    if ($("lobby-screen")) $("lobby-screen").classList.toggle("is-on", s === "lobby");
    if ($("join-screen")) $("join-screen").classList.toggle("is-on", s === "join");
    if (el.keeperScreen) el.keeperScreen.classList.toggle("is-on", s === "keeper");
    if ($("setup-screen")) $("setup-screen").classList.toggle("is-on", s === "setup");
    if (s === "setup") { el.hud.classList.remove("is-on"); renderEggSelect(); if (D.hub) D.hub.openSetup(); focusMenu(); }
    if (el.eggScreen) el.eggScreen.classList.toggle("is-on", s === "egg");
    el.levelup.classList.toggle("is-on", s === "levelup");
    el.pause.classList.toggle("is-on", s === "paused");
    el.evoScreen.classList.toggle("is-on", s === "evolution");
    if (s !== "evolution" && evoCineOn) endEvoCine();
    el.gameover.classList.toggle("is-on", s === "gameover");
    if (el.shopScreen) el.shopScreen.classList.toggle("is-on", s === "shop");
    if (el.brawlScreen) el.brawlScreen.classList.toggle("is-on", s === "brawl");
    if (el.cosmeticsScreen) el.cosmeticsScreen.classList.toggle("is-on", s === "cosmetics");
    if (document.getElementById("lab-screen")) document.getElementById("lab-screen").classList.toggle("is-on", s === "lab");
    if (s === "lab") { el.hud.classList.remove("is-on"); if (el.debug) el.debug.classList.remove("is-on"); if (D.lab) D.lab.render(); focusMenu(); }
    el.hud.classList.toggle("is-on", s === "playing" || s === "levelup" || s === "paused" || s === "evolution" || s === "shop");
    if (s === "brawl") {
      el.hud.classList.remove("is-on");
      if (el.debug) el.debug.classList.remove("is-on");
    } else if (s !== "brawl" && D.brawl && D.brawl.isActive && D.brawl.isActive() && D.brawl.endQuiet) {
      /* leaving brawl unexpectedly */
    }
    if (el.debug) el.debug.classList.toggle("is-on", debugPanelOn(s));
    if (s === "title") {
      el.hud.classList.remove("is-on");
      if (el.debug) el.debug.classList.remove("is-on");
      renderTitle();
      focusMenu();
    }
    if (s === "shop") { renderShop(); focusMenu(); }
    if (s === "cosmetics") {
      el.hud.classList.remove("is-on");
      if (el.debug) el.debug.classList.remove("is-on");
      renderCabinet();
      focusMenu();
    }
    if (s === "keeper") {
      el.hud.classList.remove("is-on");
      if (el.debug) el.debug.classList.remove("is-on");
      renderKeeperSelect();
      focusMenu();
    }
    if (s === "egg") {
      el.hud.classList.remove("is-on");
      if (el.debug) el.debug.classList.remove("is-on");
      renderEggSelect();
      focusMenu();
    }
    if (s === "paused") { renderPause(); focusMenu(); }
    if (s === "levelup") focusMenu();
    if (s === "gameover") focusMenu();
    if (s === "lobby" || s === "join") {
      el.hud.classList.remove("is-on");
      if (el.debug) el.debug.classList.remove("is-on");
      focusMenu();
    }
    if (D.onStateChange) { try { D.onStateChange(s, D._prevState); } catch (errState) {} }
    if (D.input && D.input.applyGlyphs) D.input.applyGlyphs();
  }

  function rebuildStats() {
    var s = { speedMul: 1, magnetMul: 1, maxHpMul: 1, damageMul: 1, cooldownMul: 1 };
    var id, n, i, def;
    for (id in run.statLevels) {
      def = D.STAT_UPGRADES[id];
      n = run.statLevels[id];
      for (i = 0; i < n; i++) def.apply(s, i + 1);
    }
    var sp = D.SPECIES[run.form];
    var newMax = Math.round(sp.base.maxHp * s.maxHpMul);
    if (newMax > run.maxHp) {
      run.hp += (newMax - run.maxHp) * 0.25 + 6;
    }
    run.maxHp = newMax;
    if (run.hp > run.maxHp) run.hp = run.maxHp;
    run.stats = s;
  }

  function xpNeeded(level) { return D.xpForLevel(level); }

  function lineIdOf(form) {
    var sp = D.SPECIES[form];
    if (sp && sp.line) return sp.line;
    if (D.LINES && D.LINES[form]) return form;
    return "plub";
  }

  function lineStages(line) {
    return (D.LINES && D.LINES[line]) || D.LINES.plub;
  }

  function isEggForm(form) {
    if (D.partyRules) return D.partyRules.isEggForm(form, D);
    var sp = D.SPECIES[form];
    return !!(sp && sp.stage === "Egg");
  }

  function partyCtx() {
    if (!run) return { startingPartySize: 1, partyReviveCharge: 0, phase: state, data: D };
    return {
      run: run,
      cpus: run.cpuMates || [],
      ally: run.ally,
      startingPartySize: run.startingPartySize,
      partyReviveCharge: run.partyReviveCharge,
      phase: state === "brawl" ? "brawl" : "playing",
      data: D
    };
  }

  /* Enemies stay away while the egg incubates and flood in `enemyLead`
   * seconds before it hatches. */
  function spawnsOpen() {
    if (!run) return false;
    if (isEggForm(run.form)) {
      var lead = (D.HATCH && D.HATCH.enemyLead != null) ? D.HATCH.enemyLead : 1;
      return (run.hatchLeft || 0) <= lead + 1e-6;
    }
    return partyCombatReady();
  }

  function partyCombatReady() {
    if (D.partyRules) return D.partyRules.hasHatchedCombatant(partyCtx(), D);
    return !!(run && !isEggForm(run.form) && run.hp > 0 && !(run.faint > 0));
  }

  var reviveUi = { prompt: null, progress: 0, eligible: false };

  function tickRevive(dt, held) {
    var R = D.partyRules;
    if (!R || !run) return reviveUi;
    var ctx = partyCtx();
    var reviver = {
      id: "local", x: run.x, y: run.y, mx: run.mx, my: run.my,
      keeperHp: run.keeperHp, keeperMaxHp: run.keeperMaxHp, hp: run.hp, maxHp: run.maxHp,
      faint: run.faint, downed: run.downed, hasKeeper: true, form: run.form, ref: run
    };
    var out = R.tickHold(run, { dt: dt, held: !!held, data: D, ctx: ctx, reviver: reviver });
    if (ctx.partyReviveCharge != null) run.partyReviveCharge = ctx.partyReviveCharge;
    reviveUi = out;
    return out;
  }

  function forceWeather(id) {
    if (!debug || !run) return false;
    if (!D.weather) return false;
    var store = (missionAuth && missionAuth.sim) ? missionAuth.sim : run;
    D.weather.force(store, id, { data: D });
    run.weather = D.weather.snapshot(store);
    var label = (D.weather.mods(store, { data: D }) || {}).label || id;
    addFloat(run.x, run.y - 40, label, "#ffe080");
    updateHud();
    return true;
  }

  function startFormForLine(line) {
    var stages = lineStages(line);
    return (stages && stages.egg) || line;
  }


  function formNameSafe(id) {
    return (D.SPECIES && D.SPECIES[id] && D.SPECIES[id].name) || id || "?";
  }

  function cpuFormPool() {
    var table = (D.session && D.session.BOT_FORMS_BY_TIER) || {};
    var list = (table[1] || ["nimb", "mell", "bolb", "morb", "marb", "zima"]).slice();
    return list;
  }

  function spawnCpuMates() {
    if (!run) return;
    var n = run.cpuBots || 0;
    var cap = ((D.BRAWL_CFG && (D.BRAWL_CFG.partyCap || D.BRAWL_CFG.maxPlayers)) || 6) - 1;
    if (n > cap) n = cap;
    run.cpuMates = [];
    if (n <= 0) return;
    var used = {};
    if (run.form) used[run.form] = true;
    if (run.starter) used[run.starter] = true;
    var hatchTo = D.SPECIES && D.SPECIES[run.form] && D.SPECIES[run.form].hatchTo;
    if (hatchTo) used[hatchTo] = true;
    var pool = cpuFormPool().filter(function (id) { return !used[id]; });
    if (!pool.length) pool = cpuFormPool();
    var i, form, rec, ang, pos, sp, wpn;
    for (i = 0; i < n; i++) {
      form = pool[i % pool.length] || "mell";
      var guard = 0;
      while (used[form] && guard < pool.length) { form = pool[(i + guard + 1) % pool.length]; guard++; }
      used[form] = true;
      if (!D.SPECIES || !D.SPECIES[form]) form = "nimb";
      if (!D.SPECIES || !D.SPECIES[form]) continue;
      rec = D.SPECIES[form];
      ang = -0.4 + i * 0.55;
      pos = snapWalkable(run.x + Math.cos(ang) * (54 + i * 18), run.y + Math.sin(ang) * (36 + i * 12), actorRad(form), 240);
      wpn = rec.startWeapon ? { id: rec.startWeapon, level: 1, cd: 0.4 + i * 0.1 } : { id: "pea", level: 1, cd: 0.5 };
      if (wpn.id && D.WEAPONS && !D.WEAPONS[wpn.id]) wpn.id = (D.WEAPONS.emberLob ? "emberLob" : Object.keys(D.WEAPONS)[0]);
      run.cpuMates.push({
        id: "cpu-" + (i + 1),
        form: form,
        name: rec.name || form,
        hasKeeper: false,
        x: pos.x,
        y: pos.y,
        facing: 1,
        moving: false,
        hp: rec.base && rec.base.maxHp ? rec.base.maxHp : 40,
        maxHp: rec.base && rec.base.maxHp ? rec.base.maxHp : 40,
        invuln: 0,
        weapon: wpn,
        color: ["#6ad0ff", "#e060b0", "#7cf0c0", "#ff8a40", "#c0a0ff"][i % 5],
        target: null
      });
    }
    if (D.sprites && D.sprites.preloadSpecies) {
      D.sprites.preloadSpecies(run.cpuMates.map(function (c) { return c.form; }), true);
    }
  }

  function nearestHeal(x, y) {
    var best = null, bestD = 1e15, i, o, d;
    for (i = 0; i < orbs.length; i++) {
      o = orbs[i];
      if (o.kind !== "heal") continue;
      d = dist2(x, y, o.x, o.y);
      if (d < bestD) { bestD = d; best = o; }
    }
    return bestD < 180 * 180 ? best : null;
  }

  function nearestBulletThreat(x, y, rad) {
    var i, b, d, best = null, bestD = 1e15;
    /* Enemy projectiles are not separately stored — dodge close enemies instead. */
    for (i = 0; i < enemies.length; i++) {
      d = dist2(x, y, enemies[i].x, enemies[i].y);
      if (d < (rad + (enemies[i].radius || 12) + 36) * (rad + (enemies[i].radius || 12) + 36) && d < bestD) {
        bestD = d; best = enemies[i];
      }
    }
    return best;
  }

  function updateCpuMates(dt) {
    if (!run || !run.cpuMates) return;
    var i, a;
    for (i = 0; i < run.cpuMates.length; i++) {
      a = run.cpuMates[i];
      if (a.hp <= 0) continue;
      updateCpuMate(dt, a);
    }
  }

  function updateCpuMate(dt, a) {
    a.invuln = Math.max(0, a.invuln - dt);
    var rad = actorRad(a.form);
    var desiredX = a.x, desiredY = a.y;
    var threat = nearestBulletThreat(a.x, a.y, rad);
    var heal = (a.hp / a.maxHp < 0.8) ? nearestHeal(a.x, a.y) : null;
    var target = nearestEnemy(a.x, a.y);
    a.target = target;
    if (heal && a.hp / a.maxHp < 0.55) {
      desiredX = heal.x; desiredY = heal.y;
    } else if (threat && dist2(a.x, a.y, threat.x, threat.y) < 50 * 50) {
      desiredX = a.x - (threat.x - a.x);
      desiredY = a.y - (threat.y - a.y) + 28;
    } else if (target) {
      var ed = Math.sqrt(dist2(a.x, a.y, target.x, target.y));
      if (ed > 64) { desiredX = target.x; desiredY = target.y; }
      else if (ed < 28) { desiredX = a.x - (target.x - a.x); desiredY = a.y - (target.y - a.y); }
      if (target.x !== a.x) a.facing = target.x < a.x ? -1 : 1;
    } else {
      /* Independent roam — no follow-the-keeper. Soft recall only if totally lost. */
      var dParty = Math.sqrt(dist2(a.x, a.y, run.mx, run.my));
      if (dParty > 420) { desiredX = run.mx; desiredY = run.my; }
    }
    var vx = desiredX - a.x, vy = desiredY - a.y;
    var sp = (D.SPECIES[a.form] && D.SPECIES[a.form].base && D.SPECIES[a.form].base.speed) || 70;
    sp *= 1.02;
    var l = len(vx, vy);
    if (l > 4) {
      var pos = slideMove(a.x, a.y, (vx / l) * sp * dt, (vy / l) * sp * dt, rad, crossOf(a.form));
      a.moving = Math.abs(pos.x - a.x) + Math.abs(pos.y - a.y) > 0.2;
      a.x = pos.x;
      a.y = pos.y;
    } else a.moving = false;
    if (Math.sqrt(dist2(a.x, a.y, run.x, run.y)) > 620) {
      var back = snapWalkable(run.mx + 40, run.my - 10, rad, 200);
      a.x = back.x; a.y = back.y;
    }
    if (a.weapon && D.WEAPONS && D.WEAPONS[a.weapon.id] && typeof updateAllyWeapon === "function") {
      updateAllyWeapon(dt, a);
    }
  }

  function hurtCpuMate(a, dmg) {
    if (!a || a.invuln > 0 || a.hp <= 0 || isEggForm(a.form)) return;
    a.hp -= dmg;
    a.invuln = 0.4;
    burst(a.x, a.y, "#ffb080", 6, 80);
    if (a.hp <= 0) {
      a.hp = 0;
      addFloat(a.x, a.y - 24, (a.name || "CPU") + " down!", "#c0a0ff");
    }
  }

  function tryCpuHealPickup(o) {
    var i, a, d, best = null, bestD = 1e15;
    for (i = 0; i < (run.cpuMates || []).length; i++) {
      a = run.cpuMates[i];
      if (!a || a.hp <= 0 || a.hp >= a.maxHp) continue;
      d = Math.sqrt(dist2(o.x, o.y, a.x, a.y));
      if (d < ((D.PLAYER && D.PLAYER.pickupRadius) || 16) + 10 && d < bestD) { bestD = d; best = a; }
    }
    if (!best) return false;
    var h = (D.FARM_CFG && D.FARM_CFG.heal) || {};
    var amt = best.maxHp * (h.hp != null ? h.hp : 0.2);
    best.hp = Math.min(best.maxHp, best.hp + amt);
    addFloat(best.x, best.y - 24, "Heal!", "#7cf0c0");
    burst(o.x, o.y, "#7cf0c0", 8, 80);
    sfx("xp");
    return true;
  }

  function startRun(starterId, keeperId) {
    if (D.world && D.world.setSolids) D.world.setSolids([]);       /* Dec 4: no castle walls left over from a Night Siege */
    if (D.attackFx && D.attackFx.clearGround) D.attackFx.clearGround();
    if (D.hitFx) D.hitFx.clear();
    if (D.evoLog) D.evoLog.startRun(starterId);
    if (D.minimap) D.minimap.clear();
    if (keeperId && isKnownKeeper(keeperId)) selectedKeeper = keeperId;
    /* Versus and Duel start grown, so there is no Clear Slime there: an egg you have opened, or Plub */
    if (D.CLEAR && starterId === D.CLEAR.line && !clearStart(guestNow() ? ((D.online && D.online.hostMode && D.online.hostMode()) || "open") : selectedMode)) {
      var vsOpen = pickerEggs().filter(function (g) { return !g.clear && isEggUnlocked(g); });
      starterId = vsOpen.length ? lineFromEgg(vsOpen[(Math.random() * vsOpen.length) | 0].id) : "plub";
    }
    var line = lineIdOf(starterId);
    if (starterId === "eggform_plub") line = "plub";
    if (starterId === "eggform_nimb") line = "nimb";
    if (D.LINES && D.LINES[starterId]) line = starterId;
    var formId = startFormForLine(line);
    var sp = D.SPECIES[formId] || D.SPECIES[starterId];
    if (!sp) return;
    run = {
      starter: line,
      line: line,
      form: formId,
      keeperId: selectedKeeper || "junior",
      x: 0,
      y: 0,
      facing: 1,
      tdir: "down",
      mx: -40,
      my: 8,
      mfacing: 1,
      budStuck: 0,
      aim: 0,
      keeperHp: D.KEEPER.maxHp,
      keeperMaxHp: D.KEEPER.maxHp,
      keeperInvuln: 0.8,
      budInvuln: 0,
      faint: 0,
      acquireCd: 0,
      budTarget: null,
      budMoving: false,
      worldFoodAcc: 0,
      hp: sp.base.maxHp,
      maxHp: sp.base.maxHp,
      level: 1,
      xp: 0,
      xpNext: xpNeeded(1),
      weapons: sp.startWeapon ? [{ id: sp.startWeapon, level: 1, cd: 0.2 }] : [],
      hatchLeft: (D.HATCH && D.HATCH.time) || 20,
      hatchMax: (D.HATCH && D.HATCH.time) || 20,
      statLevels: {},
      stats: { speedMul: 1, magnetMul: 1, maxHpMul: 1, damageMul: 1, cooldownMul: 1 },
      fullness: D.CARE.startFullness,
      careMistakes: 0,
      killsAttribute: {},
      killsSpecies: {},
      bossesBeaten: 0,
      faints: 0,
      desperationTime: 0,
      starveLock: false,
      partners: [],
      items: [],
      time: 0,
      kills: 0,
      invuln: 1.2,
      killStreak: 0,
      streakTimer: 0,
      formsReached: {},
      lastBoss: -999,
      openingSpawned: false,
      spawnAcc: {},
      desperation: false,
      unlocksThisRun: [],
      ended: false,
      bits: 0,
      shopBought: {},
      bag: {},
      atkBoost: 0,
      merchant: null,
      ally: null,
      reserve: [],
      captureFx: null,
      captureKills: 0,
      captureAnnouncedNeed: 0,
      lastEmperorAt: -999,
      emperorAcc: 0,
      lastBrawlLevel: 0,
      session: null,
      pendingBrawl: false,
      farmVisitIndex: 0,
      farmWarns: {},
      pendingFarm: false,
      pendingAtkBoost: 0,
      bond: 0,
      farmTraining: 0,
      trainStats: { offense: 0, intelligence: 0, agility: 0 },
      trainVisits: { bag: 0, board: 0, track: 0, bond: 0 },
      bondTrain: 0,
      chipThrow: null,
      cpuBots: (D.online && D.online.isGuest && D.online.isGuest()) ? 0 : selectedCpuBots,
      cpuMates: [],
      startingPartySize: 1,
      partyReviveCharge: 1,
      downed: false,
      reviveHold: null
    };
    if (D.rarity && D.rarity.resetRun) D.rarity.resetRun(run);
    run.formsReached[formId] = true;
    /* the run's mode (modes-sim.js): the Weekly Map is the same world for everyone this week; Ranked and Weekly bring no CPU partners or Vault help */
    run.mode = guestNow() ? ((D.online && D.online.hostMode && modeDef(D.online.hostMode()) && D.online.hostMode()) || "open") : selectedMode;   /* a guest plays the host's mode */
    if (D.seasons && D.seasons.useMode) D.seasons.useMode(run.mode);     /* Night Siege's days are shorter (seasons.js) */
    run.week = run.mode === "weekly" && D.weekOf ? D.weekOf() : null;
    if (run.mode === "ranked" || run.mode === "weekly") { run.cpuBots = 0; }
    if (run.mode === "versus" || run.mode === "duel") run.cpuBots = 0;                             /* Versus is you and your partner (17z33) */
    /* 17z33: curses (curses.js): a guest gets the host's from the snapshot */
    run.curses = guestNow() || !D.curses ? null : D.curses.forRun(run.mode);
    /* 17z33: your home biome, or freelance (home-ui.js, net/home-sim.js). 17z33b: online, each player's own (a
     * guest's goes to the host on their profile card; the snapshot says where everyone's home is) */
    var hmPick = D.homeUi ? D.homeUi.forRun(run.mode) : {};
    run.home = hmPick.home || null; run.guardian = hmPick.guardian || null; run.homeView = null; run.homes = null;
    if (run.curses) (function (r) { setTimeout(function () { if (run === r && state === "playing" && r.curses) { showNoticeToast("Cursed run: " + D.curses.names(r.curses).join(", ") + ".  +" + Math.round(D.curses.bonus(r.curses) * 100) + "% rank XP and Goo Coins at the end.", "is-season is-war"); noticeToastTimer = 5; } }, 3500); })(run);
    if (run.week && D.weekSeed) run.worldSeed = D.weekSeed(run.week);
    run.worldSeed = (D._shotSeed || run.worldSeed || ((Date.now() ^ ((Math.random() * 0x7fffffff) | 0)) >>> 0)) || 1;
    if (D.world && D.world.reset) D.world.reset(run.worldSeed);
    preloadForRun();
    var spawnT = snapWalkable(0, 0, D.KEEPER.radius, 320);
    run.x = spawnT.x;
    run.y = spawnT.y;
    var spawnM = snapWalkable(run.x - 36, run.y + 8, actorRad(formId), 320);
    run.mx = spawnM.x;
    run.my = spawnM.y;
    enemies = [];
    if (D.groundFx) D.groundFx.reset();
    bullets = [];
    orbs = [];
    particles = [];
    floats = [];
    arcs = [];
    camX = run.x;
    camY = run.y;
    shake = 0;
    prints = []; printLast = {}; livingFx = { landed: {}, iceT: -9, warnT: -99, warned: false };
    fronts = []; terrSeen = ""; warToastT = -99; lordsDown = []; battles = []; nestList = []; pvpSeen = {};
    if (D.dayClock) D.dayClock.domNight = null;                       /* a new map: nobody rules yet */
    pendingLevels = 0;
    lastT = 0;
    setState("playing");
    /* Dec 1 (Isaac): a slime you catch is yours for that run only. Nothing is kept to bring into the next one. */
    spawnCpuMates();
    run.startingPartySize = 1 + (run.cpuMates ? run.cpuMates.length : 0);
    run.partyReviveCharge = 1;
    run.downed = false;
    if (D.weather) D.weather.startRunWeather(run, { data: D });
    bootMissionAuth();
    updateHud();
    beep(330, 0.08, "square", 0.03);
  }

  /* ---------- Host-authoritative mission (in-process) ---------- */
  function missionAccount() {
    var acc = (D.cosmetics && D.cosmetics.getState && D.cosmetics.getState()) || {};
    acc.discoveries = (save && save.discoveries) || acc.discoveries;
    acc.speciesUnlocks = (save && save.unlocks) || acc.speciesUnlocks;
    return acc;
  }

  function bootMissionAuth() {
    missionAuth = null;
    missionAcc = 0;
    missionSeq = 0;
    if (!D.net || !D.net.authority || !D.net.mission) return;
    var localId = (run.session && (run.session.localId || run.session.local)) || "local";
    missionLocalId = localId;
    var sim = new D.net.mission.MissionSim({
      hz: D.net.authority.TICK_HZ || 25,
      seed: run.worldSeed,
      data: D,
      viewW: viewW,
      viewH: viewH
    });
    var auth = new D.net.authority.Authority({
      sim: sim,
      hz: D.net.authority.TICK_HZ || 25,
      mission: true,
      data: D,
      viewW: viewW,
      viewH: viewH,
      seed: run.worldSeed,
      debug: !!debug,
      allowDebugIntents: !!debug,
      account: missionAccount(),
      persist: function (acc) {
        if (D.cosmetics && D.cosmetics.applyAuthoritative) D.cosmetics.applyAuthoritative(acc);
        applyAuthoritativeAccount(acc);
      }
    });
    run.memory = memoryTier(run.starter);
    run.gear = D.items ? D.items.loadout() : null;
    run.lab = D.lab ? D.lab.levels() : null;   /* the Lab's boosts ride in with the keeper */
    sim.bootstrapFromRun(run);
    sim.evoChoice = true; /* morph asks first (Morph / Not yet) */
    sim.skillTree = !!(D.SKILLS && D.moveChain); /* job levels give skill points for the tree, not a card pick */
    if (!auth.slots[0] || !auth.slots[0].id) {
      auth.join({ id: localId, kind: "host-client", hasKeeper: true, form: run.form, x: run.x, y: run.y, mx: run.mx, my: run.my, hp: run.hp, maxHp: run.maxHp, keeperHp: run.keeperHp, keeperMaxHp: run.keeperMaxHp, fullness: run.fullness, bits: run.bits, xp: run.xp, xpNext: run.xpNext, level: run.level, weapons: run.weapons, hatchLeft: run.hatchLeft, lab: D.lab ? D.lab.levels() : null, gear: D.items ? D.items.loadout() : null, vsKnight: D.vsKnight ? D.vsKnight.get() : null, duel: D.hatchery && D.hatchery.duelSpec ? D.hatchery.duelSpec() : null });
    }
    missionAuth = auth;
    D.missionAuth = auth;
    var lp0 = sim.player(localId); if (lp0 && !lp0.name && D.profile && D.profile.name) lp0.name = D.profile.name() || "";   /* a nemesis carries your name */
    holdAuthEvents(auth);
    /* Online play: the host wires guests into this authority; a guest swaps
     * it for a proxy that talks to the host. */
    if (D.online && D.online.onAuthBoot) {
      var swapped = D.online.onAuthBoot(auth, run);
      if (swapped && swapped !== auth) { missionAuth = swapped; D.missionAuth = swapped; }
      if (D.online.active && D.online.active() && D.online.myId) missionLocalId = D.online.myId() || missionLocalId;
    }
  }

  /* Authority.step() hands its events to snapshot listeners and clears them,
   * so a later snapshot(true) never saw kills, hatches, evolutions or ranch
   * warnings. Keep them here until the next client read. */
  function holdAuthEvents(auth) {
    missionEvents = [];
    if (!auth || !auth.onSnapshot || auth._eventsHeld) return;
    auth._eventsHeld = true;
    auth.onSnapshot(function (snap) {
      if (auth !== missionAuth) return;
      if (snap && snap.events && snap.events.length) Array.prototype.push.apply(missionEvents, snap.events);
      if (missionEvents.length > 400) missionEvents.splice(0, missionEvents.length - 400);
    });
  }

  function takeMissionSnapshot() {
    var snap = missionAuth.snapshot(true);
    if (snap && missionEvents.length) {
      snap.events = missionEvents.concat(snap.events || []);
      missionEvents = [];
    }
    return snap;
  }


  function replaceArr(dst, src) {
    dst.length = 0;
    var i;
    if (!src) return dst;
    for (i = 0; i < src.length; i++) dst.push(src[i]);
    return dst;
  }

  var seenEnemyTypes = {};
  function applyMissionSnapshot(snap) {
    if (!snap || !run) return;
    var list = snap.players || [];
    var p = null, i;
    for (i = 0; i < list.length; i++) if (list[i].id === missionLocalId) p = list[i];
    if (!p && list.length) p = list[0];
    if (p) {
      run.x = p.x; run.y = p.y;
      run.vx = p.vx; run.vy = p.vy;
      run.facing = p.facing; run.tdir = p.tdir || run.tdir; run.moving = p.moving;
      run.keeperHp = p.keeperHp; run.keeperMaxHp = p.keeperMaxHp; run.keeperInvuln = p.keeperInvuln;
      run.mx = p.mx; run.my = p.my; run.mfacing = p.mfacing; run.budMoving = p.budMoving;
      run.hp = p.hp; run.maxHp = p.maxHp; run.budInvuln = p.budInvuln; run.faint = p.faint;
      run.fullness = p.fullness;
      run.bits = p.bits; run.xp = p.xp; run.xpNext = p.xpNext; run.level = p.level;
      run.kills = p.kills; run.aim = p.aim;
      run.desperation = p.desperation;
      run.atkBoost = p.atkBoost;
      run.focusId = p.focusId != null ? p.focusId : null;
      run.trust = p.trust || null; run.allied = p.allied || null; run.myId = p.id;   /* faction trust (faction-sim.js) */
      run.war = p.war || null;                                                           /* 17z33: war rank and orders (warplay-sim.js) */
      run.pvpFlag = !!p.pvpFlag; run.pvpOffAt = p.pvpOffAt || 0;                    /* the PvP flag (pvp-sim.js) */
      if (p.md) run.md = p.md;                                                        /* respawns, bounty, bests (modes-sim.js) */
      if (p.weapons) run.weapons = p.weapons;
      run.wc = p.wc || null;                                                          /* each equipped move's cooldown, for the move bar */
      if (p.equip) { run.equip = p.equip; run.equipN = p.equipN || run.equipN || 0; }
      if (p.form) run.form = p.form;
      if (p.bag) run.bag = p.bag;
      if (p.items) run.items = p.items;
      if (p.shopBought) run.shopBought = p.shopBought;
      if (p.captureKills != null) run.captureKills = p.captureKills;
      run.killsBy = p.killsBy || {};
      if (p.trainStats) run.trainStats = p.trainStats;
      if (p.trainVisits) run.trainVisits = p.trainVisits;
      if (p.bondTrain != null) run.bondTrain = p.bondTrain;
      if (p.careMistakes != null) run.careMistakes = p.careMistakes;
      if (p.reserve) run.reserve = p.reserve;
      if (p.hatchLeft != null) run.hatchLeft = p.hatchLeft;
      if (p.pendingFarm != null) run.pendingFarm = p.pendingFarm;
      if (p.pendingBrawl != null) run.pendingBrawl = p.pendingBrawl;
      if (p.lastFarmAt != null) run.lastFarmAt = p.lastFarmAt;
      if (p.farmDueAt != null) run.farmDueAt = p.farmDueAt;
      if (p.farmVisitIndex != null) run.farmVisitIndex = p.farmVisitIndex;
      if (p.lastBrawlLevel != null) run.lastBrawlLevel = p.lastBrawlLevel;
      if (p.bond != null) run.bond = p.bond;
      if (p.mood) run.mood = p.mood;
      if (p.ignoredSeconds != null) run.ignoredSeconds = p.ignoredSeconds;
      if (p.windows) run.windows = p.windows;
      if (p.clock) run.clock = p.clock;
      if (p.formsReached) run.formsReached = p.formsReached;
      run.trainFresh = p.trainFresh; run.trainTired = p.trainTired || 0; run.trainBoost = p.trainBoost || 0; run.shopVisit = p.shopVisit || null; run.trainKills = p.trainKills || 0; run.farmGates = p.farmGates || 0;   /* 17z33: ranch training */
      if (p.statLevels) run.statLevels = p.statLevels;
      if (p.levelOffers) run.levelOffers = p.levelOffers;
      if (p.pendingLevels != null) pendingLevels = p.pendingLevels;
      if (p.downed != null) run.downed = !!p.downed;
      run.choosing = !!(p.choosing || p.ch);          /* inside the skill-pick shield */
      run.downLeft = p.downLeft != null ? p.downLeft : (p.dl != null ? p.dl : null);   /* Open World with friends: until it starts over as an egg */
      run.beingRevived = !!p.rvd;                     /* 17z33: a friend is holding the revive on you; your timer is paused */
      run.evoOffer = p.evoOffer || null;
      run.elemOffer = p.elemOffer || null;
      run.soak = p.soak || null; run.elemCan = p.elemCan || null;
      run.branchOffer = p.branchOffer || null;
      run.stb = p.stb || 0;
      run.flavor = p.flavor || null;
      run.burst = p.burst || 0; run.burstLeft = p.burstLeft || 0; run.burstForm = p.burstForm || null; run.burstStyle = p.burstStyle || null; run.shiny = !!p.shiny; run.shinyBoost = p.shinyBoost || 0; run.passives = p.passives || [];
      run.keeperLevel = p.keeperLevel || 1; run.keeperXp = p.keeperXp || 0; run.keeperXpNext = p.keeperXpNext || 1;
      run.horde = p.horde || null;
      run.loot = p.loot || null; run.chestN = p.chestN || 0; run.chestCost = p.chestCost || 0;   /* Dec 3: chests (loot-sim.js) */                    /* Dec 1: horde slots, how many are used, who is in it (horde-sim.js) */
      run.statPoints = p.statPoints || 0; run.attrs = p.attrs || null; run.attrBonus = p.attrBonus || null; run.attrParts = p.attrParts || null; if (p.moveMul) run.moveMul = p.moveMul;
      run.skills = p.skills || null; run.skillPoints = p.skillPoints || 0; run.skillOffer = p.skillOffer || null; run.splitOffer = p.splitOffer || null;
      run.statPicks = p.statPicks || 0; run.statOffer = p.statOffer || null; run.statAmt = p.statAmt || null; run.rerolls = p.rerolls || 0;     /* Dec 4: a stat to raise with each level-up */
      run.evoHoldUntil = p.evoHoldUntil || 0;
    }
    if (p) run.wanted = !!p.wanted;
    run.others = [];
    for (i = 0; i < list.length; i++) {
      /* a friend away at the ranch isn't in the world to be drawn (Nov 20) */
      if (list[i] !== p && list[i].id !== missionLocalId && !list[i].atFarm) run.others.push({
        id: list[i].id, x: list[i].x, y: list[i].y, mx: list[i].mx, my: list[i].my, hasKeeper: list[i].hasKeeper,
        form: list[i].form, facing: list[i].facing, tdir: list[i].tdir, moving: list[i].moving,
        mfacing: list[i].mfacing, budMoving: list[i].budMoving, hp: list[i].hp, maxHp: list[i].maxHp,
        keeperHp: list[i].keeperHp, keeperMaxHp: list[i].keeperMaxHp, keeperInvuln: list[i].keeperInvuln, budInvuln: list[i].budInvuln,
        faint: list[i].faint, downed: list[i].downed, choosing: !!(list[i].choosing || list[i].ch), downLeft: list[i].downLeft != null ? list[i].downLeft : (list[i].dl != null ? list[i].dl : null), level: list[i].level, hatchLeft: list[i].hatchLeft, burstForm: list[i].burstForm || null, burstStyle: list[i].burstStyle || null, shiny: !!list[i].shiny,
        trust: list[i].trust || null, pvpFlag: !!list[i].pvpFlag, bounty: (list[i].md && list[i].md.bo) || 0, starving: !!list[i].starving, beingRevived: !!list[i].rvd, side: list[i].side || null, stb: list[i].stb || 0, wanted: !!list[i].wanted
      });
    }
    pvpWatch();
    if (snap.startingPartySize != null) run.startingPartySize = snap.startingPartySize;
    if (snap.partyReviveCharge != null) run.partyReviveCharge = snap.partyReviveCharge;
    if (Object.prototype.hasOwnProperty.call(snap, "reviveHold")) run.reviveHold = snap.reviveHold;
    if (snap.weather) run.weather = snap.weather;
    if (Object.prototype.hasOwnProperty.call(snap, "merchant")) run.merchant = snap.merchant;
    if (Object.prototype.hasOwnProperty.call(snap, "shops")) run.shops = snap.shops || [];   /* Dec 5: the castles you can shop at */
    run.catches = snap.catches || run.catches || [];    /* defeated slime lying there to be caught (17z33) */
    run.spireChests = snap.spireChests || run.spireChests || [];   /* pylon chests at a pylon's foot (17z33) */
    if (Object.prototype.hasOwnProperty.call(snap, "nest")) {
      if (snap.nest && !run.nest && D.minimap && D.minimap.mark) D.minimap.mark("nest", { x: snap.nest.x, y: snap.nest.y, color: "#ffe070", label: "Eggs" });
      run.nest = snap.nest;     /* Night Siege's Sprout Hollow */
      /* Dec 4: the castle is solid for a guest too (the host's siege-sim.js sets it on its own world) */
      if (snap.nest && D.world && D.world.setSolids && D.SIEGE && D.SIEGE.castle && !(D.world.solids && D.world.solids().length)) { var CB = D.SIEGE.castle; D.world.setSolids([{ x0: snap.nest.x - CB.half, x1: snap.nest.x + CB.half, y0: snap.nest.y - CB.back, y1: snap.nest.y - CB.front }]); }
    }
    if (snap.clock) run.clock = snap.clock;
    if (snap.lifecycle) run.lifecycle = snap.lifecycle;
    if (snap.time != null) run.time = snap.time;
    if (snap.kills != null) run.kills = snap.kills;
    run.cpuMates = snap.cpus || run.cpuMates || [];
    run.ally = snap.ally || (snap.ally === null ? null : run.ally);
    replaceArr(enemies, snap.enemies);
    patches = snap.patches || [];
    if (followsHost() && snap.soak != null && D.world && D.world.setSoak) D.world.setSoak(snap.soak);
    /* who holds the land (the host decides; a guest's world follows) */
    if (snap.terr != null && snap.terr !== terrSeen && D.world && D.world.applyTerritory) { terrSeen = snap.terr; if (followsHost()) D.world.applyTerritory(snap.terr); }
    fronts = snap.fronts || fronts;
    if (snap.lordsDown) lordsDown = snap.lordsDown;
    if (snap.curses !== undefined && run) run.curses = snap.curses;
    if (snap.home !== undefined && run) { run.homes = snap.home; run.homeView = D.homeUi ? D.homeUi.mine(snap.home, missionLocalId) : null; }   /* 17z33b: every home; yours */
    /* 17z33: who rules the land, and the Last Stand (warend-sim.js); the ruler's nights reach every screen */
    if (snap.wf !== undefined) run.wf = snap.wf;
    if (snap.chron) run.chron = snap.chron;                             /* 17z33: the war chronicle (sent when it changes) */                       /* 17z33: raids, outposts, caravans */
    if (snap.warEnd !== undefined) {
      run.dom = snap.warEnd ? snap.warEnd.dom : null; run.fin = snap.warEnd ? snap.warEnd.fin : null;
      if (D.dayClock && D.net && D.net.mission && D.net.mission.MissionSim.domNight) D.dayClock.domNight = D.net.mission.MissionSim.domNight(D, run.dom);
    }
    nestList = snap.nests || nestList;
    nemList = snap.nems || null;                                                    /* every nemesis alive (nemesis-sim.js) */
    if (D.sprites && D.sprites.preloadSpecies) {
      for (i = 0; i < enemies.length; i++) {
        if (!seenEnemyTypes[enemies[i].type]) { seenEnemyTypes[enemies[i].type] = true; D.sprites.preloadSpecies(enemies[i].type, true); }
      }
    }
    replaceArr(orbs, snap.orbs);
    replaceArr(bullets, snap.bullets);
    if (snap.arcs) replaceArr(arcs, snap.arcs);
    processAuthEvents(snap.events);
    if (snap.pendingLevels != null && snap.pendingLevels > pendingLevels) pendingLevels = snap.pendingLevels;
    if (state === "playing" && pendingLevels > 0 && run.levelOffers && run.levelOffers.length) openLevelUp();
    if (snap.runOver && !run.ended) endRun();
  }

  var OWN_EVENTS = { hurt: 1, faint: 1, revive: 1, hatch: 1, evolve: 1, "skill.add": 1, "evo.hold": 1, "evo.offer": 1, "elem.offer": 1, "elem.soak": 1, "elem.picked": 1, flavor: 1, "branch.offer": 1, "branch.picked": 1, "dna.offer": 1, "dna.asked": 1, "dna.fail": 1, "dna.done": 1, "dna.revert": 1, shiny: 1, "ally.join": 1, "ally.absorbed": 1, "keeper.level": 1, "evo.lucky": 1, "stat.add": 1, "skill.full": 1, "skill.equip": 1, level: 1, downed: 1, unlock: 1, capture: 1, shop: 1, bits: 1, "farm.return": 1, "farm.due": 1, "farm.warn": 1, "farm.enter": 1, discover: 1, levelup: 1, "level.offers": 1, "brawl.due": 1 };
  function processAuthEvents(ev) {
    var i, e;
    for (i = 0; i < (ev || []).length; i++) {
      e = ev[i];
      if (D.profile) D.profile.onEvent(e, missionLocalId, run);
      if (D.items) D.items.onEvent(e, missionLocalId, run);
      if (D.meta) D.meta.onEvent(e, missionLocalId, run);
      if (e.id != null && e.id !== missionLocalId && OWN_EVENTS[e.type] && online()) {
        /* someone else's moment: a small callout, never our own cut-in */
        if (D.online.otherEvent) D.online.otherEvent(e, { float: addFloat, burst: burst, run: run });
        /* a friend's partner levelled: their fireworks, quietly */
        if (e.type === "level" && e.skillPoints != null) {
          for (var oi = 0; oi < (run.others || []).length; oi++) if (String(run.others[oi].id) === String(e.id)) levelFxJob(run.others[oi].mx, budHeadY(run.others[oi].form, run.others[oi].my), true);
        }
        continue;
      }
      if (e.type === "catch.spot" && String(e.id) === String(missionLocalId)) {
        if (!run.hordeSaid) { run.hordeSaid = true; showNoticeToast(kindName(e.form) + " is down! Walk up and press " + (kh("interact") ? kh("interact").replace(/[\[\]\s]/g, "") : "E") + " to take it into your horde (" + e.sec + " s).", "is-ready"); noticeToastTimer = 4; }
        sfx("ui"); continue;
      }
      if (e.type === "horde.lost" && String(e.id) === String(missionLocalId)) { addFloat(e.x, e.y - 30, kindName(e.form) + " fell", "#ff9a8a"); showNoticeToast("Your horde lost " + kindName(e.form) + ". Its room is free again.", "is-season"); noticeToastTimer = 3; sfx("hurt"); statsUi.sig = ""; continue; }
      if (e.type === "horde.left" && String(e.id) === String(missionLocalId)) { addFloat(e.x, e.y - 30, kindName(e.form) + " wandered off", "#aab4ca"); statsUi.sig = ""; continue; }
      if (e.type === "horde.join" && String(e.id) === String(missionLocalId)) { statsUi.sig = ""; continue; }
      if (e.type === "horde.slot" && String(e.id) === String(missionLocalId)) { showNoticeToast("Horde slot " + e.slots + " is open. Beat a wild slime and it will stay down for you to recruit.", "is-ready"); noticeToastTimer = 4; statsUi.sig = ""; continue; }
      if (e.type === "catch.gone" && String(e.id) === String(missionLocalId)) { addFloat(e.x, e.y - 30, "It faded away", "#8a94b8"); continue; }
      if (e.type === "capture" && String(e.id) === String(missionLocalId) && online() && online().role && online().role() === "guest") { catchResult(!!e.ok, e.form, e.x, e.y); continue; }
      if (e.type === "skill.full" && e.id === missionLocalId) {
        /* learned a move with every slot full: it waits in the skills window until you swap it in */
        showNoticeToast("New move: " + ((D.WEAPONS[e.move] && D.WEAPONS[e.move].name) || e.move) + "! All " + e.n + " move slots are full: swap it in from Skills" + kh("skills") + "."); noticeToastTimer = 4;
        skillsUi.sig = ""; continue;
      }
      if (e.type === "skill.equip") { skillsUi.sig = ""; continue; }
      if (e.type === "war.flip" || e.type === "war.skirmish" || e.type === "war.lord" || e.type === "war.rank" || e.type === "war.quest" || e.type === "war.dom" || e.type === "war.finale") { warEvent(e); continue; }
      if (e.type === "trust") { trustEvent(e); continue; }
      if (e.type === "side.auto" || e.type === "side.pick") { if (run && e.id === run.myId && D.turf) D.turf.fromSim(e); continue; }
      if (e.type && e.type.indexOf("wev.") === 0) { if (D.worldEvents) D.worldEvents.onEvent(e, run); continue; }
      if (e.type && /^(story|siege|vs)\./.test(e.type)) { if (D.modesUi) D.modesUi.onEvent(e, run); continue; }
      if (e.type === "pvp.ko") { pvpKoEvent(e); continue; }
      /* the Hatchery slimes fell: the run is over (one life), or it starts again as an egg (Open World) and its
         generation is decided as it fell (hatchery.js death rules) */
      if (e.type === "runOver" && run) run.overReason = e.reason;
      if (e.type === "nemesis.kill" || e.type === "nemesis.rise" || e.type === "nemesis.down") { nemesisEvent(e); continue; }
      if (e.type === "respawn" || e.type === "bounty.set" || e.type === "bounty.claimed" || e.type === "mode.emperor") { modeEvent(e); continue; }
      if (e.type && e.type.indexOf("rally.") === 0) { rallyEvent(e); continue; }      /* Dec 4: rally-sim.js */
      if (e.type === "pvp.flag") { pvpFlagEvent(e); continue; }
      if (e.type === "hurt") {
        shake = Math.max(shake, e.who === "keeper" ? 8 : 6);
        if (e.who === "keeper" || e.who === "bud") sfx("hurt");
        if (e.bolt) addFloat(run.mx, run.my - 30, "Struck!", "#cfe6ff");
        if (e.who === "bud" && D.hitFx && e.amount > 0 && (e.id == null || e.id === missionLocalId)) D.hitFx.hurt(run.mx, run.my, e.amount, e.amount / Math.max(1, run.maxHp));   /* only your own partner makes you wince */
      } else if (e.type === "siege.goo") {
        if (run && !run.ended && (e.id == null || String(e.id) === String(missionLocalId))) addFloat(run.mx, run.my - 44, "+" + (e.n || 1) + " Goo", wallCol());     /* Dec 4: goo for the walls, over time */
      } else if (e.type === "skill.mastered") {
        if (e.id == null || String(e.id) === String(missionLocalId)) {
          var mdef = D.WEAPONS[e.skill] || { name: e.skill };
          showNoticeToast(mdef.name + " MASTERED!  One more shot and a wider area from now on."); noticeToastTimer = 4.5;
          addFloat(run.mx, run.my - 52, "MASTERED!", "#ffe070"); burst(run.mx, run.my - 20, "#ffe070", 26, 200); addParticle(run.mx, run.my - 10, 0, 0, "#ffe070", 0.5, 30, "ring", true, 0); sfx("level");
        }
      } else if (e.type === "wmove") {
        if (D.dwarves && D.dwarves.cast) D.dwarves.cast(e.eid, e.w, run ? run.time || 0 : 0);   /* Dec 4: a dwarf winds up and strikes (dwarves.js) */
      } else if (e.type === "fx") {
        if (e.k === "miss") { if (D.hitFx && D.hitFx.miss) D.hitFx.miss(e); else addFloat(e.x, e.y - 8, "miss", "#aab4ca"); continue; }   /* every miss says MISS (hit-fx.js) */
        if (e.k === "dodge") { addFloat(e.x, e.y - 8, "dodge", "#8fe0d0"); continue; }
        if (e.k === "lucky") { addFloat(e.x, e.y - 8, "lucky!", "#ffe14a"); continue; }
        if (e.k === "burn") { addFloat(e.x, e.y - 6, "Burn", "#ff8a2a"); burst(e.x, e.y + 14, "#ff7a1a", 6, 110); continue; }
        if (e.k === "alert") { addFloat(e.x, e.y - 8, "!", "#ff5a4a"); sfx("hurt"); herdAlert(e.x, e.y + 20); continue; }
        if (e.k === "st") {
          /* a new mark on an enemy: say so, but not for every one of a crowd at once */
          if (ST_LOOK[e.s] && run.time - stFloatT > 0.12) { stFloatT = run.time; addFloat(e.x, e.y - 4, ST_LOOK[e.s][0], ST_LOOK[e.s][1]); }
          continue;
        }
        if (e.k === "steam") { burst(e.x, e.y, "#e8f4ff", 10, 120); burst(e.x, e.y - 8, "#ffffff", 5, 70); continue; }
        if (e.k === "scorch") {
          /* grass burnt away (the host's world already knows; a guest's learns it here) */
          if (D.world && D.world.burn && D.GRASSFIRE) D.world.burn(e.x, e.y, e.r, e.at, D.GRASSFIRE.regrow, D.GRASSFIRE.sprout);
          burst(e.x, e.y - 4, "#4a3a30", 8, 80); burst(e.x, e.y, "#ff9a3a", 5, 120);
          continue;
        }
        if (e.k === "foelv") {                                     /* Dec 4: an enemy grew from a kill (foe-grow-sim.js) */
          var RO4 = D.RO; addFloat(e.x, e.y, "Lv " + e.lv + "!  " + (RO4 && RO4.NAMES[e.stat] ? RO4.NAMES[e.stat] + " +" + e.amt : ""), "#ff8a5a");
          burst(e.x, e.y + 10, "#ffb04a", 10, 110); addParticle(e.x, e.y + 12, 0, 0, "#ffb04a", 0.35, 16, "ring", true, 0);
          continue;
        }
        if (e.k === "spores") {                                    /* Dec 4: a big infected slime puffs out spores (plague-sim.js) */
          for (var spi = 0; spi < 14; spi++) { var spa = Math.random() * Math.PI * 2, sps = 40 + Math.random() * (e.r || 150) * 0.8; addParticle(e.x, e.y, Math.cos(spa) * sps, Math.sin(spa) * sps * 0.6 - 10, spi % 2 ? "#b05cff" : "#e2b0ff", 0.9 + Math.random() * 0.5, 3 + Math.random() * 2, "pixel", false, 0.2); }
          addParticle(e.x, e.y + 8, 0, 0, "#8a2be2", 0.7, e.r || 150, "ring", false, 0);
          continue;
        }
        if (e.k === "foecrit") { if (e.id == null || String(e.id) === String(missionLocalId)) { addFloat(e.x, e.y, "CRIT!", "#ff4a4a"); shake = Math.max(shake, 7); } continue; }
        if (e.k === "fshot" || e.k === "fwarn" || e.k === "fhit" || e.k === "fland") { foeMoveFx(e); continue; }   /* Dec 2: wild slimes' moves */
        if (e.k === "arc" || e.k === "spread") { statusFx(e); continue; }
        if (e.k === "dunk") {                                       /* Dec 2: a fire or magma slime melted the ice under it and fell in */
          burst(e.x, e.y, "#5ab8ff", 16, 170); burst(e.x, e.y - 6, "#e8f6ff", 8, 120);
          addParticle(e.x, e.y, 0, 0, "#9fdcff", 0.45, 22, "ring", true, 0);
          addFloat(e.x, e.y - 30, e.id != null ? "Fell through!" : "Splash!", "#8fd0ff");
          if (e.id != null && String(e.id) === String(missionLocalId)) { shake = Math.max(shake, 4); sfx("hurt"); }
          continue;
        }                                        /* Dec 2: lightning arcs, marks spreading */
        if (e.k === "boltwarn") { boltWarns.push({ x: e.x, y: e.y, t: e.t || 0.9, max: e.t || 0.9 }); continue; }
        if (e.k === "bolt") { strikeFx(e.x, e.y, e.r || 60); continue; }
        if (e.k === "land") { burst(e.x, e.y, LAND_COL[e.el] || "#e8e0d0", 7, 110); continue; }   /* a move aimed at the ground comes down (17z33) */
        if (e.k === "frost") { burst(e.x, e.y, "#c4ecff", 14, 150); addFloat(e.x, e.y - 10, "Frozen over", "#bfe8ff"); continue; }
        if (livingEvent(e)) continue;
        if (e.k === "reflect") { addFloat(e.x, e.y - 14, "REFLECT!", "#e8d4ff"); if (D.clearFx && D.clearFx.reflect) D.clearFx.reflect(e); continue; }   /* Dec 4 (clear-fx.js) */
        if (e.k === "weak") { addFloat(e.x, e.y - 6, "Weak!", e.id != null ? "#ff6a5a" : "#ff9a3a"); continue; }
        if (e.k === "resist") { addFloat(e.x, e.y - 6, "Resist", e.id != null ? "#8fd0ff" : "#8a94a8"); continue; }
        if (e.k === "crit") { addFloat(e.x, e.y - 14, e.ws ? "WEAK SPOT!" : "CRIT!", "#ffe14a"); burst(e.x, e.y, "#ffe14a", 8, 150); if (e.ws && D.clearFx && D.clearFx.weakSpot) D.clearFx.weakSpot(e); continue; }   /* Dec 4: Weak Spot (clear-fx.js) */
        if (D.attackFx) D.attackFx.event(e);
        if (e.k === "boom") shake = Math.max(shake, (e.r || 60) < 45 ? 0 : (e.q ? 2.5 : 5));
        else if (e.k === "zap" || e.k === "slam") shake = Math.max(shake, 3);
        else if (e.k === "burst") shake = Math.max(shake, 2);
      } else if (e.type === "hit") {
        /* the number, the spark, the squash, the jolt (hit-fx.js); none for a PvP hit on your own partner (Isaac) */
        if (D.hitFx && e.x != null && !(e.pvp != null && e.pvp === missionLocalId)) {
          var hOwn = e.by != null && e.by === missionLocalId, hMate = e.by != null && !hOwn, hSrc = null, hi;
          if (hOwn) hSrc = { x: run.mx, y: run.my };
          else if (hMate) { for (hi = 0; hi < (run.others || []).length; hi++) if (String(run.others[hi].id) === String(e.by)) hSrc = { x: run.others[hi].mx, y: run.others[hi].my }; }
          else if (e.bolt) hSrc = { x: e.x, y: e.y - 120 };
          /* big: one of the big moves (they wind up first); tough: the enemy has more health than your partner by half */
          D.hitFx.hit(e, { own: hOwn, mate: hMate, bolt: !!e.bolt, frac: e.f || 0, radius: e.r || 12, sx: hSrc ? hSrc.x : null, sy: hSrc ? hSrc.y : null,
            bigMove: !!(e.w && D.isBigMove && D.isBigMove(e.w)), tough: (e.f > 0 ? (e.damage || 0) / e.f : 0) >= (run.maxHp || 1) * 1.5 });
        }
      } else if (e.type === "kill") {
        if (e.killer !== "wild") {   /* one wild slime killing another is not yours */
          shake = Math.max(shake, e.boss ? 10 : 3);
          if (e.plague && e.x != null) { addFloat(e.x, e.y - 34, "Infected " + spName(e.enemyType) + " down", "#d9a8ff"); burst(e.x, e.y - 6, "#b05cff", 22, 240); }
        }
        if (e.x != null) burst(e.x, e.y, e.killer === "wild" ? "#b05cff" : "#ffe080", e.boss ? 24 : 12, e.boss ? 220 : 140);
        if (D.hitFx && e.x != null) {
          var kOwn = e.killer !== "wild" && (e.killer == null || e.killer === missionLocalId);
          /* tough: it had more health than your partner has */
          D.hitFx.kill(e, { own: kOwn ? true : false, big: !!(e.big || e.boss), tough: (e.hp || 0) >= (run.maxHp || 1) * 1.5, radius: e.r || 12, sx: kOwn ? run.mx : null, sy: kOwn ? run.my : null });
        } else sfx("hit");
      } else if (e.type === "vs.meter") {
        if (e.id === missionLocalId && e.add > 0) addFloat(e.x, e.y - 26, "+" + (Math.round(e.add * 10) / 10) + " MORPH", "#ffb060");   /* Versus (versus-sim.js) */
      } else if (e.type === "pickup") {
        if (e.kind === "wood" && e.id === missionLocalId) addFloat(e.x, e.y - 22, "+" + (e.value || 1) + " Wood", "#f0c890");
        if (e.kind === "evo") sfx("xp");
        sfx("xp");
      } else if (e.type === "spawn" && (e.boss || e.emperor)) {
        if (e.emperor) {
          var emperorName = (D.ENEMIES[e.enemyType] && D.ENEMIES[e.enemyType].name) || (D.SPECIES[e.enemyType] && D.SPECIES[e.enemyType].name) || e.enemyType || "Emperor";
          addFloat(e.x || run.x, (e.y || run.y) - 48, "EMPEROR — " + emperorName + "!", "#ffb040");
          showNoticeToast("EMPEROR — " + emperorName + " appears!", "is-emperor");
        } else {
          addFloat(run.x, run.y - 48, "A boss appears!", "#ff8080");
        }
      } else if (e.type === "faint") {
        addFloat(run.mx, run.my - 28, "Fainted!", "#ffb080");
      } else if (e.type === "revive") {
        addFloat(run.mx, run.my - 28, "Revived!", "#7cf0c0");
      } else if (e.type === "hatch" || e.type === "evolve") {
        if (e.type === "hatch" && D.gummyHatch) D.gummyHatch.start(e.to);       /* Dec 3: a Gummy hatches as its bare core and its gel wells up round it */
        beginEvolution({ to: e.to, kind: e.kind || e.type, from: e.from, applied: true });
        if ((e.kind || e.type) === "hatch" && run.memory && memoryOf(run.starter)) { showNoticeToast("It remembers being " + spName(memoryOf(run.starter).form) + ".  +" + run.memory + " skill point" + (run.memory > 1 ? "s" : "") + " to spend."); noticeToastTimer = 5; }
        if (e.boost) evoBoostNote = { t: 0.4, text: "Morphed!  +" + e.boost.hp + " HP  \u00b7  ATK +" + e.boost.atk + "%  \u00b7  RATE +" + e.boost.rate + "%  \u00b7  SPD +" + e.boost.spd + "%" };
      } else if (e.type === "keeper.level") {
        if (e.gain) showNoticeToast("Base level " + e.level + "!  +" + e.gain + " status points. Press T to spend them.");   /* Dec 4: with stat picks there are none */
        if (e.gain) { noticeToastTimer = 4.5; addFloat(run.x, run.y - 44, "Base Lv " + e.level + "!", "#d9c4ff"); levelFxBase(e.gain); }
      } else if (e.type.indexOf("plague.") === 0) {
        plagueEvent(e);
      } else if (e.type === "evo.lucky") {
        evoLuckyNote = true;
      } else if (e.type === "elem.soak") {
        /* Dec 4: a drip of its element soaks into your Clear Slime */
        var sc = SOAK_COL[e.el] || "#ffffff";
        if (e.x != null) { burst(e.x, e.y, sc, 6, 70); for (var sk = 0; sk < 3; sk++) addParticle(e.x, e.y, (run.mx - e.x) * 1.6 + rand(-20, 20), (run.my - e.y) * 1.6 + rand(-20, 20), sc, 0.6, 3, "pixel", false, 0); }
        if (e.n === e.need) { addFloat(run.mx, run.my - 40, ((D.CLEAR.names && D.CLEAR.names[e.el]) || e.el) + " soaked up!", sc); sfx("level"); }
      } else if (e.type === "evo.offer" || e.type === "elem.offer") {
        sfx("level");
      } else if (e.type === "horde.mend") {
        if (String(e.id) === String(missionLocalId)) { var hm, hmi; for (hmi = 0; hmi < enemies.length; hmi++) if (enemies[hmi] && enemies[hmi]._id === e.eid) hm = enemies[hmi]; if (hm) addFloat(hm.x, hm.y - (hm.radius || 12) - 8, "Mending", "#7ae08a"); }
      } else if (e.type === "branch.offer") {
        if (String(e.id) === String(missionLocalId)) sfx("level");
      } else if (e.type === "branch.picked") {
        if (String(e.id) === String(missionLocalId)) {
          /* Dec 2: turning opens that element's egg (the Ice, Lightning, Dark, Magma or Poison Egg) */
          var bDef = (D.EGGS || []).filter(function (g) { return g.element === e.el && !g.variantOf; })[0];
          var bEgg = e.choice === "go" && bDef && D.unlockEgg ? D.unlockEgg(bDef.id) : false;
          if (bEgg) e.line = bDef.id;
          showNoticeToast((e.choice === "stay" ? "Doubled down on " : "Turned to ") + elName(e.el) + ": it is " + formNameSafe(e.to) + " now. " + elSays(e.el) + "." + (bEgg ? " " + lineName(e.line) + " opened." : ""));
        }
      } else if (e.type === "flavor") {
        var fl2 = D.FLAVORS && D.FLAVORS[e.flavor];
        if (fl2 && String(e.id) === String(missionLocalId)) showNoticeToast("It hatched a " + fl2.name + " one: " + fl2.says + ".");
      } else if (e.type === "elem.picked") {
        if (String(e.id) === String(missionLocalId)) {
          var newEgg = e.line && D.unlockEgg ? D.unlockEgg(e.line) : false;      /* the first time: that line's egg is yours for good */
          var fl = e.flavor && D.FLAVORS && D.FLAVORS[e.flavor];
          showNoticeToast("Your slime took " + (((D.CLEAR || {}).names || {})[e.el] || e.el) + ": it is " + (fl ? "a " + fl.name + " " : "") + formNameSafe(e.to) + " now" + (fl ? " (" + fl.says + ")" : "") + "." + (e.points ? " +" + e.points + " stat picks (K)." : "") + (newEgg ? " " + lineName(e.line) + " opened: you can start as it next time." : ""));
        }
      } else if (e.type === "loot.get") {
        if (e.id === missionLocalId) {
          var ld = lootDef(e.item), RC = { common: "#d8e6ff", rare: "#7cc8ff", epic: "#e2a0ff" };
          if (ld) {
            showNoticeToast("Chest: " + ld.name + (e.n > 1 ? " x" + e.n : "") + "  (" + ld.text + ")   Next chest: " + e.next + " Drops", "is-ready");
            if (run) addFloat(e.x, e.y - 50, ld.name, RC[ld.rarity] || "#ffe07a");
            burst(e.x, e.y - 16, RC[ld.rarity] || "#ffe07a", ld.rarity === "epic" ? 40 : 24, 260);
          }
          if (run) { run.chestCost = e.next; }
        }
      } else if (e.type === "prop.used") {
        if (D.world && D.world.markUsed) D.world.markUsed(e.key);
        if (e.kind === "cache" && run) cacheFade[e.key] = run.time;       /* an opened chest fades away */
        if (e.kind === "spire") {
          burst(e.x, e.y - 40, "#c050ff", 46, 360); burst(e.x, e.y - 20, "#1a1622", 26, 240); shake = Math.max(shake, 10); sfx("hurt");
          /* 17z33: the gamble's result (spire-sim.js) */
          if (e.tier === "guard") { showNoticeToast("The spire breaks, and a guard slime comes out to protect your eggs!  (" + (e.count || 1) + " guarding)"); noticeToastTimer = 4.5; }
          else showNoticeToast(e.tier === "big" ? "The pylon breaks... the ground is shaking." : (e.tier === "mixed" ? "The pylon breaks.  A pack pours out, led by " + spName(e.enemyType) + "!  Beat them all for a silver chest." : "The pylon breaks.  A swarm of little ones pours out!  Beat them all for a bronze chest.")); noticeToastTimer = 4.5;
        } else {
          burst(e.x, e.y - 12, "#7cf0c0", 22, 220); sfx("level");
        }
      } else if (e.type === "spire.rumble") {
        shake = Math.max(shake, 16); sfx("hurt"); burst(e.x, e.y - 20, "#c050ff", 30, 300);
        showNoticeToast("Something huge is coming out of the pylon.  RUN!", "is-season is-war"); noticeToastTimer = 3;
      } else if (e.type === "spire.big") {
        shake = Math.max(shake, 12); burst(e.x, e.y, "#1a1622", 36, 320); burst(e.x, e.y, "#c050ff", 30, 280); sfx("hurt");
        showNoticeToast(spName(e.enemyType) + " climbs out of the dark, and it's hunting you.  Beat it for a gold chest.", "is-season is-war"); noticeToastTimer = 5;
      } else if (e.type === "spire.cleared") {
        burst(e.x, e.y - 8, CHEST_COL[e.chest] || "#ffd23a", 30, 260); sfx("level");
        showNoticeToast("Cleared!  A " + e.chest + " chest is waiting at the foot of the pylon.  Walk up and press " + (kh("interact") ? kh("interact").slice(1) : "E") + " to open it."); noticeToastTimer = 4.5;
      } else if (e.type === "chest.open") {
        if (e.x != null) burst(e.x, e.y - 12, CHEST_COL[e.chest] || "#ffd23a", 22, 200);   /* the lid flies open, for everyone */
        if (e.id === missionLocalId || e.id == null) {
          var cTn = e.dataType;
          addFloat(run.x, run.y - 40, e.chest.charAt(0).toUpperCase() + e.chest.slice(1) + " chest!  +" + e.bits + " Drops", CHEST_COL[e.chest] || "#ffd23a"); sfx("level"); burst(run.x, run.y - 10, CHEST_COL[e.chest] || "#ffd23a", 26, 220);
          showNoticeToast(e.chest.charAt(0).toUpperCase() + e.chest.slice(1) + " chest:  " + "+" + e.bits + " Drops" + ".", "is-season"); noticeToastTimer = 5.5;
        }
      } else if (e.type === "crown.spawn") {
        var crName = (D.ENEMIES[e.enemyType] && D.ENEMIES[e.enemyType].name) || (D.SPECIES[e.enemyType] && D.SPECIES[e.enemyType].name) || "slime";
        showNoticeToast("A Crowned " + crName + " is roaming nearby!", "is-emperor");
      } else if (e.type === "leap") {
        /* Dec 2: a wind slime springs over water (mission-sim.js _tryLeap): remembered so it is drawn in the air */
        leaps[String(e.id)] = { t0: run.time, dur: e.dur || 0.4, h: e.h || 54 };
        if (dist2(run.x, run.y, e.x0, e.y0) < 900 * 900) { burst(e.x0, e.y0, "#e8f4ff", 5, 60); sfx("ui"); }
      } else if (e.type === "dash") {
        /* Dec 5: a little puff where a dash starts */
        if (dist2(run.x, run.y, e.x, e.y) < 900 * 900) burst(e.x - (e.dx || 0) * 6, e.y + 4 - (e.dy || 0) * 6, "#d8f8e0", 5, 55);
      } else if (e.type === "leap.land") {
        if (dist2(run.x, run.y, e.x, e.y) < 900 * 900) burst(e.x, e.y, "#e8f4ff", 6, 70);
      } else if (e.type === "whorde.spawn") {
        if (dist2(run.x, run.y, e.x, e.y) < 1600 * 1600) { showNoticeToast("A wild horde of " + e.n + " is roaming nearby!", "is-emperor"); noticeToastTimer = 4; }
      } else if (e.type === "whorde.wake") {
        if (dist2(run.x, run.y, e.x, e.y) < 700 * 700) { addFloat(e.x, e.y - 50, "The horde has seen you!", "#ff9a6a"); sfx("hurt"); }
      } else if (e.type === "whorde.down") {
        addFloat(e.x || run.x, (e.y || run.y) - 60, "Horde scattered!", "#ffd75a");
        if (e.id != null && String(e.id) === String(missionLocalId)) { showNoticeToast("You broke a wild horde of " + e.size + ".", "is-ready"); noticeToastTimer = 3; }
        sfx("level");
      } else if (e.type === "crown.down") {
        addFloat(e.x || run.x, (e.y || run.y) - 60, "Crowned slime beaten!", "#ffd75a");
        crownHeads = {};
        sfx("level");
      } else if (e.type === "lord.down") {
        var lb = D.biomes && D.biomes.DEFS[e.biome];
        showNoticeToast("The lord of " + (lb ? lb.name : "the land") + " has fallen!  " + ((e.look && D.lordName && D.lordName(e.look)) || spName(e.enemyType)) + " is gone for this run."); noticeToastTimer = 6;
        burst(e.x, e.y, "#ffe27a", 40, 340); burst(e.x, e.y, "#ffffff", 20, 240); shake = Math.max(shake, 12); sfx("level");
        if (D.profile && e.id === missionLocalId) D.profile.award("lord");
      } else if (e.type === "ally.join") {
        showNoticeToast(spName(e.form) + " joined you.  Passive: " + allyPassiveText(e.passive) + "."); noticeToastTimer = 5;
      } else if (e.type === "ally.evolve") {
        if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(e.to, true);
        addFloat(e.x, e.y - 34, spName(e.from) + " morphed!", "#c0a0ff"); burst(e.x, e.y - 8, "#c0a0ff", 22, 220);
        showNoticeToast("Your ally morphed into " + spName(e.to) + ".  Passive: " + allyPassiveText(e.passive) + "."); noticeToastTimer = 4.5; sfx("level");
      } else if (e.type === "ally.level") {
        addFloat(e.x, e.y - 30, "Ally Lv " + e.level, "#c0a0ff");
      } else if (e.type === "ally.absorbed") {
        showNoticeToast(spName(e.form) + " became part of your slime." + (e.kept ? "  Kept for this run: " + allyPassiveText(e.passive) + "." : "  (You already hold that passive twice.)") + "  You can catch another ally now."); noticeToastTimer = 7;
      } else if (e.type === "shiny") {
        run.shiny = true;
        if (D.evoLog && D.evoLog.noteShiny) D.evoLog.noteShiny(e.form);
        if (e.first && (e.id == null || e.id === missionLocalId)) shinyNote = { t: 0.5, form: e.form, boost: e.boost, hatched: e.hatched };
      } else if (e.type === "burst.start") {
        if (e.to && D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(e.to, true);
        var bl = burstLook(e.family), bst = (D.BURST.styles && D.BURST.styles[e.style]) || {};
        addFloat(e.x, e.y - 58, "SURGE MORPHVE!", bl.col);
        if (bst.label) addFloat(e.x, e.y - 40, bst.label + "!", bl.col2);
        burst(e.x, e.y - 8, bl.col, 34, 320); burst(e.x, e.y - 8, bl.col2, 18, 210);
        if (e.id === missionLocalId) { shake = Math.max(shake, 7); sfx("level"); showNoticeToast("Warp burst!  " + spName(e.to) + (bst.label ? ", " + bst.label : "") + ", for " + (e.time || 6) + " seconds."); noticeToastTimer = 2.5; }
      } else if (e.type === "ult.start") {
        /* an Emperor's ultimate (moves.js ULT): the whole show is attack-fx.js ult() */
        if (D.attackFx && D.attackFx.ult) D.attackFx.ult(e);
        addFloat(e.x, e.y - 74, (e.name || "King").toUpperCase() + "!", "#ffe27a");
        shake = Math.max(shake, 6); sfx("level");
        ultShake = { t: 0, at: e.windup || 0.8 };
        if (e.id === missionLocalId) { showNoticeToast(spName(e.form) + ": " + (e.name || "King") + "!  " + (e.say || "")); noticeToastTimer = 4; }
      } else if (e.type === "ult.end") {
        burst(e.x, e.y - 8, "#fff6c0", 18, 200);
      } else if (e.type === "burst.end") {
        burst(e.x, e.y - 8, "#cfe8ff", 14, 180);
      } else if (e.type.indexOf("dna.") === 0) {
        dnaEvent(e);
      } else if (e.type === "evo.hold") {
        showNoticeToast("Not yet." + (e.label ? "  " + e.label + "." : "") + "  It will ask again at Lv " + e.nextLevel + ".");
        addFloat(run.mx, run.my - 40, e.label ? e.label.split(":")[0] + "!" : "Not yet", "#ffe27a");
        burst(run.mx, run.my - 8, "#ffe27a", 10, 120);
      } else if (e.type === "farm.return" && e.careMistake) {
        addFloat(run.mx, run.my - 28, "Care mistake…", "#ffd36a");
      } else if (e.type === "merchant") {
        addFloat(e.x || run.x, (e.y || run.y) - 36, "Old Glop's Shop!", "#ffe080");
        if (e.form && D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(e.form, true);
      } else if (e.type === "level" && e.skillPoints != null) {
        /* the fireworks go up first; the skill window follows a moment later so it does not cover them */
        if (e.pause > 0 && (state === "playing")) levelWinQueue = { t: state === "playing" ? LEVEL_FX.windowDelay : 0, pause: e.pause, hold: !!e.hold, lock: e.lock == null ? !!e.hold : !!e.lock, level: e.level };
        else if (e.pause > 0 && missionAuth && e.id === missionLocalId) { missionAuth.act({ type: "breather.end", id: missionLocalId }); showNoticeToast("Level " + e.level + "!  +1 skill point. Press K to spend it."); }
        else showNoticeToast("Level " + e.level + "!  +1 skill point. Press K to spend it.");
        addFloat(run.mx, run.my - 44, "Lv " + e.level + "!", "#9fe8ff");
        levelFxJob(run.mx, budHeadY(run.form, run.my));
      } else if (e.type === "level" && state === "playing") {
        /* pendingLevels / offers applied from snapshot */
      } else if (e.type === "discover") {
        /* persisted via guest provider; nothing to author here */
      } else if (e.type === "unlock") {
        if (e.form && save) save.unlocks[e.form] = true;
        if (e.form && D.SPECIES[e.form]) addFloat(run.x, run.y - 36, (D.SPECIES[e.form].name || e.form) + " unlocked", "#ffe080");
      } else if (e.type === "farm.due" || e.type === "farm.warn") {
      } else if (e.type === "brawl.due") {
        /* UI follows snapshot pendingBrawl / phase */
      } else if (e.type === "downed") {
        addFloat(run.x, run.y - 36, holdReviveTxt(), "#7cf0c0");
      }
    }
  }

  function updatePlayingAuth(dt, inp) {
    var speedFace = inp.x;
    if (speedFace > 0.15) run.facing = 1;
    else if (speedFace < -0.15) run.facing = -1;
    syncAim();
    if (run.chipThrow) {
      run.chipThrow.t -= dt;
      if (run.chipThrow.t <= 0) run.chipThrow = null;
    }
    missionSeq += 1;
    tickFenceBuild(dt, !!inp.interactHeld);
    var authIn = { seq: missionSeq, x: inp.x || 0, y: inp.y || 0, atk: !!inp.fire, aim: run.aim, interact: !!(inp.interactHeld || inp.interact) };
    var clicked = consumeEnemyClick();
    if (clicked) authIn.focus = clicked._id;
    else if (lastPvpClick) { authIn.pvp = lastPvpClick; lastGroundClick = null; }
    else if (lastGroundClick) authIn.go = [lastGroundClick.x, lastGroundClick.y];
    if (lastStrikeClick) authIn.strike = [lastStrikeClick.x, lastStrikeClick.y];
    lastPvpClick = null;
    lastGroundClick = null;
    lastStrikeClick = null;
    missionAuth.onMessage({
      type: "input",
      id: missionLocalId,
      inputs: [authIn]
    });
    if (online() && online().drivesClock()) {
      /* online: a background-safe clock in js/net/online.js steps the sim */
      missionAcc = 0;
    } else {
      missionAcc += dt;
      var step = missionAuth.dt || 0.04;
      var guard = 0;
      if (missionAcc > step * 3) missionAcc = step * 3;             /* never more than three steps in one frame (17z33) */
      while (missionAcc >= step && guard < 3) {
        missionAuth.step();
        missionAcc -= step;
        guard += 1;
      }
      applyMissionSnapshot(takeMissionSnapshot());
      if (!run || run.ended) return;
      smoothBetweenTicks(guard, missionAcc / step, step);
      tickNoticeToast(dt);
      if (run.captureFx) {
        run.captureFx.t -= dt;
        if (run.captureFx.t <= 0) run.captureFx = null;
      }
      followAuthLifecycle();
      return;
    }
    applyMissionSnapshot(takeMissionSnapshot());
    if (!run || run.ended) return;
    tickNoticeToast(dt);
    if (run.captureFx) {
      run.captureFx.t -= dt;
      if (run.captureFx.t <= 0) run.captureFx = null;
    }
    followAuthLifecycle();
  }

  /* The world is simulated 25 times a second but drawn 60 or more. Shown
   * raw, everything moves in little jumps against a smoothly gliding camera,
   * which reads as the keeper and slimes shaking as they walk. So what is
   * drawn slides from the previous tick's position to the latest one.
   * Display only: the sim never reads these back. */
  var tickLerp = { prev: null, cur: null, run: null };
  function tickCapture() {
    var c = { x: run.x, y: run.y, mx: run.mx, my: run.my, e: {} }, i, en;
    for (i = 0; i < enemies.length; i++) { en = enemies[i]; if (en && en._id != null) c.e[en._id] = [en.x, en.y]; }
    return c;
  }
  function smoothBetweenTicks(stepped, alpha, step) {
    var T = tickLerp, a = clamp(alpha, 0, 1), i, en, p, c, b;
    if (T.run !== run) { T.run = run; T.prev = T.cur = null; }
    if (stepped || !T.cur) {
      c = tickCapture(); p = T.cur || c;
      if (stepped > 1) {
        /* several ticks ran this frame: slide from where things were one tick ago, not from the last frame */
        var f = (stepped - 1) / stepped, k, q = { x: p.x + (c.x - p.x) * f, y: p.y + (c.y - p.y) * f, mx: p.mx + (c.mx - p.mx) * f, my: p.my + (c.my - p.my) * f, e: {} };
        for (k in c.e) if (p.e[k]) q.e[k] = [p.e[k][0] + (c.e[k][0] - p.e[k][0]) * f, p.e[k][1] + (c.e[k][1] - p.e[k][1]) * f];
        p = q;
      }
      T.prev = p; T.cur = c;
    }
    p = T.prev; c = T.cur;
    function mixed(u, v) { return Math.abs(v - u) > 90 ? v : u + (v - u) * a; }   /* a jump that big is a teleport: do not slide */
    run.x = mixed(p.x, c.x); run.y = mixed(p.y, c.y);
    run.mx = mixed(p.mx, c.mx); run.my = mixed(p.my, c.my);
    for (i = 0; i < enemies.length; i++) {
      en = enemies[i];
      if (!en || !p.e[en._id] || !c.e[en._id]) continue;
      en.x = mixed(p.e[en._id][0], c.e[en._id][0]);
      en.y = mixed(p.e[en._id][1], c.e[en._id][1]);
    }
    /* shots have a known velocity: step them back to where they are mid-tick */
    for (i = 0; i < bullets.length; i++) {
      b = bullets[i];
      if (b && b.vx != null) { b.x -= b.vx * step * (1 - a); b.y -= b.vy * step * (1 - a); }
    }
  }

  /* Online: the world keeps running behind level-up, pause, shop and the
   * evolution cut-in, so keep reading the authority while they are open. */
  function onlineIdle(dt) {
    missionSeq += 1;
    missionAuth.onMessage({ type: "input", id: missionLocalId, inputs: [{ seq: missionSeq, x: 0, y: 0, atk: false, aim: run.aim, interact: false }] });
    applyMissionSnapshot(takeMissionSnapshot());
    if (!run || run.ended) return;
    updateFx(dt);
    tickNoticeToast(dt);
    if (online() && (online().wantsBrawl && online().wantsBrawl()) && (state === "levelup" || state === "paused" || state === "shop")) {
      if (state === "shop") closeShop();
      else setState("playing");
    }
  }

  /* ---------- Combat helpers ---------- */
  function nearestEnemy(x, y) {
    var best = null, bestD = 1e15, i, e, d;
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      d = dist2(x, y, e.x, e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }

  function obtainPart() {
    return partPool.length ? partPool.pop() : {
      x: 0, y: 0, vx: 0, vy: 0, color: "#fff", life: 0, max: 1, size: 3,
      type: "pixel", additive: false, grow: 0, grav: 1
    };
  }

  function addParticle(x, y, vx, vy, color, life, size, type, additive, grav) {
    var cap = reducedFx ? ((D.FX && D.FX.particleCapLow) || 70) : (touchSimple() ? 140 : ((D.FX && D.FX.particleCap) || 220));   /* Dec 4: fewer on a phone */
    var p;
    if (particles.length >= cap) p = particles.shift();
    else { p = obtainPart(); particles.push(p); }
    p.x = x; p.y = y; p.vx = vx; p.vy = vy;
    p.color = color; p.life = life; p.max = life;
    p.size = size || 3; p.type = type || "pixel";
    p.additive = !!additive; p.grow = 0;
    p.grav = grav == null ? (p.type === "trail" || p.type === "glow" ? 0 : 1) : grav;
    return p;
  }

  function addFloat(x, y, text, color) {
    floats.push({ x: x, y: y, text: text, color: color || "#fff", life: 0.7, max: 0.7, pop: 0 });
  }

  /* a projection's foot lands (sprites.js drawKeeper): a puff on dirt and sand, a ripple in a puddle,
   * a spray of snow, and the faint ring it stands on blinks where the foot touched */
  function keeperStep(key, x, y) {
    if (!run || state !== "playing" || !D.world) return;
    var W = D.world, puddle = W.inPuddle && W.inPuddle(x, y + 2), tile = (D.sprites && D.sprites.TILE) || 16, b, mat, i, col;
    if (puddle) { addParticle(x + rand(-3, 3), y + 3, 0, 0, "rgba(200,235,255,0.9)", 0.6, 3, "ripple", false, 0); for (i = 0; i < 2; i++) addParticle(x + rand(-4, 4), y + 1, rand(-14, 14), rand(-30, -16), "#cfeaff", 0.3, 2, "pixel", false, 1.4); return; }
    if (W.snowAt && W.snowAt(x, y)) { for (i = 0; i < 3; i++) addParticle(x + rand(-4, 4), y + 2, rand(-16, 16), rand(-18, -6), "#f4f8ff", rand(0.3, 0.5), 2, "pixel", false, 0.8); return; }
    b = W.biomeAt ? W.biomeAt(x, y) : null;
    mat = W.materialAt ? W.materialAt(Math.floor(x / tile), Math.floor(y / tile)) : 0;
    if (mat === 1 || (b && (b.id === "desert" || b.id === "volcano"))) {
      col = b && b.id === "desert" ? "#e6c98a" : b && b.id === "volcano" ? "#8a7a74" : "#b89a6a";
      for (i = 0; i < (reducedFx ? 1 : 3); i++) addParticle(x + rand(-5, 5), y + 2, rand(-12, 12), rand(-10, -3), col, rand(0.35, 0.6), rand(2, 3), "pixel", false, 0.15);
    }
  }
  if (D.sprites) D.sprites.onKeeperStep = keeperStep;
  function burst(x, y, color, n, speed) {
    var i, a, sp, nn;
    nn = reducedFx ? Math.ceil(n * 0.4) : n;
    for (i = 0; i < nn; i++) {
      a = rand(0, Math.PI * 2);
      sp = rand(24, speed);
      addParticle(x, y, Math.cos(a) * sp, Math.sin(a) * sp, color, rand(0.28, 0.65), rand(2, 5), "pixel", false, 0.35);
    }
  }

  function dropLoot(e, def) {
    var waveMul = debug ? D.XP.debugXpMul : 1;
    var xpAmt = Math.round(def.xp * (0.85 + Math.random() * 0.3) * waveMul);
    if (D.weather) xpAmt = D.weather.xpValue(xpAmt, run, D);
    spawnOrb("xp", e.x, e.y, xpAmt);
    var bits = D.bitsForEnemy ? D.bitsForEnemy(def) : 3;
    spawnOrb("bits", e.x + rand(-10, 10), e.y + rand(-8, 8), bits);
    var healCfg = (D.FARM_CFG && D.FARM_CFG.heal) || {};
    var healChance = def.boss ? (healCfg.bossChance != null ? healCfg.bossChance : 1)
      : (def.elite ? (healCfg.eliteChance != null ? healCfg.eliteChance : 0.6)
      : (healCfg.dropChance != null ? healCfg.dropChance : 0.3));
    if (Math.random() < healChance) spawnOrb("heal", e.x + rand(-8, 8), e.y + rand(-8, 8), 1);
  }

  function spawnOrb(kind, x, y, value) {
    if (orbs.length > 180) {
      var i, best = 0, bestD = -1, d;
      for (i = 0; i < orbs.length; i++) {
        if (orbs[i].kind !== "xp") continue;
        d = dist2(orbs[i].x, orbs[i].y, run.x, run.y);
        if (d > bestD) { bestD = d; best = i; }
      }
      orbs.splice(best, 1);
    }
    var snapped = snapWalkable(x, y, 8, 180);
    orbs.push({ kind: kind, x: snapped.x, y: snapped.y, value: value, vx: rand(-40, 40), vy: rand(-60, -10), magnet: false });
  }

  function hurtEnemy(e, dmg, kbX, kbY, knock) {
    e.hp -= dmg;
    e.flash = 0.1;
    (function () {
      var K = D.KNOCKBACK || { scale: 22, min: 10, bossMul: 0.3, emperorMul: 0.15, eliteMul: 0.6, maxSpeed: 520, stun: 0.12 };
      var l = Math.sqrt((kbX || 0) * (kbX || 0) + (kbY || 0) * (kbY || 0));
      if (l < 0.0001) return;
      var dfk = D.ENEMIES[e.type] || {};
      var power = Math.max(K.min || 0, knock || 0) * (K.scale || 22);
      if (K.stageMul && D.partnerStageIdx) power *= K.stageMul[Math.max(0, Math.min(K.stageMul.length - 1, D.partnerStageIdx(run.form)))];
      if (e.emperor) power *= K.emperorMul; else if (e.boss || dfk.boss) power *= K.bossMul; else if (dfk.elite) power *= K.eliteMul;
      e.kvx = (e.kvx || 0) + (kbX / l) * power;
      e.kvy = (e.kvy || 0) + (kbY / l) * power;
      var sp = Math.sqrt(e.kvx * e.kvx + e.kvy * e.kvy);
      if (sp > K.maxSpeed) { e.kvx *= K.maxSpeed / sp; e.kvy *= K.maxSpeed / sp; }
      e.kbStun = Math.max(e.kbStun || 0, K.stun || 0.12);
    })();
    addFloat(e.x, e.y - e.radius - 6, String(Math.round(dmg)), "#ffe8a0");
    if (e.hp <= 0) {
      var def = D.ENEMIES[e.type];
      run.kills += 1;
      noteCaptureKill();
      recordKill(e.type, def);
      run.killStreak += 1;
      run.streakTimer = D.CARE.killStreakWindow;
      burst(e.x, e.y, def.color, def.boss ? 32 : 14, def.boss ? 280 : 160);
      burst(e.x, e.y, "#1a1230", def.boss ? 10 : 5, def.boss ? 180 : 90);
      if (!reducedFx) {
        addParticle(e.x, e.y, 0, 0, def.color, 0.22, def.boss ? 38 : 18, "glow", true, 0);
      }
      dropLoot(e, def);
      if (isEggForm(run.form) && D.HATCH) {
        var pr = D.HATCH.protectRadius || 90;
        if (dist2(e.x, e.y, run.mx, run.my) <= pr * pr) {
          if (D.HATCH.protectBonus) run.hatchLeft = Math.max(0, (run.hatchLeft || 0) - D.HATCH.protectBonus);
        }
      }
      e.dead = true;
      shake = Math.max(shake, def.boss ? 10 : 3);
      sfx("hit");
    }
  }

  function hurtKeeper(dmg) {
    if (run.downed || run.keeperInvuln > 0 || run.keeperHp <= 0) return;
    run.keeperHp -= dmg;
    run.keeperInvuln = D.KEEPER.iFrame;
    shake = Math.max(shake, 8);
    burst(run.x, run.y, "#ff8080", 8, 120);
    sfx("hurt");
    if (run.keeperHp <= 0) {
      run.keeperHp = 0;
      if (D.partyRules && !D.partyRules.isPartyMode(partyCtx()) && (run.partyReviveCharge || 0) > 0) {
        run.downed = true;
        addFloat(run.x, run.y - 36, holdReviveTxt(), "#7cf0c0");
      } else {
        endRun();
      }
    }
  }

  function hurtBud(dmg) {
    if (isEggForm(run.form)) return;
    if (run.faint > 0 || run.budInvuln > 0 || run.hp <= 0) return;
    var incoming = dmg * (run.desperation ? D.CARE.desperationDamageIn : 1);
    run.hp -= incoming;
    run.budInvuln = D.PLAYER.iFrame;
    if (D.rarity && D.rarity.noteBudHit) D.rarity.noteBudHit(run);
    shake = Math.max(shake, 6);
    burst(run.mx, run.my, "#ffb080", 8, 110);
    sfx("hurt");
    if (run.hp <= 0) {
      run.hp = 0;
      noteFaint();
      addFloat(run.mx, run.my - 28, "Fainted!", "#c0a0ff");
      burst(run.mx, run.my, "#c0a0ff", 16, 140);
    }
  }


  /* ---------- Weapons ---------- */
  function dmgMul() {
    var sp = D.SPECIES[run.form];
    var boost = (run.atkBoost > 0 && D.CAPTURE) ? D.CAPTURE.atkBoostMul : 1;
    return run.stats.damageMul * sp.base.damage * (run.desperation ? D.CARE.desperationDamageOut : 1) * boost;
  }

  function neglectState() {
    var out = { move: 1, fire: 1, acquire: 1, tags: [] };
    if (run.faint > 0) out.tags.push("Fainted");
    return out;
  }

  function fireRateMul() {
    var ngl = neglectState();
    return (ngl.fire * (run.desperation ? D.CARE.desperationFireRate : 1)) / run.stats.cooldownMul;
  }

  function extraShots() {
    return 0;   /* Dec 4: happiness (and its bonus shot) is gone */
  }

  function fireProjectile(def, lv, ang, kind) {
    var n = norm(Math.cos(ang), Math.sin(ang));
    bullets.push({
      x: run.mx + n.x * 14,
      y: run.my + n.y * 8,
      vx: n.x * lv.speed,
      vy: n.y * lv.speed,
      damage: lv.damage * dmgMul(),
      radius: lv.radius,
      pierce: lv.pierce || 0,
      life: lv.life || 1.6,
      color: def.color,
      glow: def.glow,
      kind: kind || "projectile",
      knockback: lv.knockback || 0,
      homing: lv.homing || 0,
      explode: lv.explode || 0,
      slow: lv.slow,
      slowTime: lv.slowTime,
      hit: {}
    });
  }

  function weaponReach(def, lv) {
    if (def.type === "arc") return lv.range || 80;
    if (def.type === "aura") return lv.radius || 52;
    var r = (lv.speed || 320) * (lv.life || 1.2) + (lv.radius || 6);
    return lv.homing ? r * 1.3 : r;
  }
  function weaponTarget(w, def, lv) {
    var reach = weaponReach(def, lv), best = null, bestD = 1e15, i, e, d, rr;
    var pref = run.budTarget;
    if (pref && !pref.dead && enemies.indexOf(pref) >= 0) {
      rr = reach + (pref.radius || 10);
      if (dist2(run.mx, run.my, pref.x, pref.y) <= rr * rr) return pref;
    }
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      if (e.dead) continue;
      d = dist2(run.mx, run.my, e.x, e.y);
      rr = reach + (e.radius || 10);
      if (d <= rr * rr && d < bestD) { bestD = d; best = e; }
    }
    return best;
  }

  function fireWeapon(w, preTarget) {
    var def = D.WEAPONS[w.id];
    if (!def) return;
    var lv = def.levels[Math.min(w.level, def.maxLevel) - 1];
    var target = preTarget || run.budTarget || nearestEnemy(run.x, run.y);
    var ang = run.aim;
    if (target) ang = Math.atan2(target.y - run.my, target.x - run.mx);
    run.aim = ang;
    var count = (lv.count || 1) + extraShots();
    var spread = lv.spread || 0.15;
    var i, a, mid;
    if (def.type === "projectile" || def.type === "missile" || def.type === "nova") {
      mid = (count - 1) / 2;
      for (i = 0; i < count; i++) {
        a = ang + (i - mid) * spread;
        fireProjectile(def, lv, a, def.type === "nova" ? "nova" : (def.type === "missile" ? "missile" : "projectile"));
      }
    } else if (def.type === "arc") {
      arcs.push({
        angle: ang,
        range: lv.range,
        arc: lv.arc,
        damage: lv.damage * dmgMul(),
        knockback: lv.knockback || 0,
        life: lv.duration,
        max: lv.duration,
        color: def.color,
        wid: def.id,
        hit: {}
      });
    }
    /* aura + orbit tick in updateWeapons */
  }

  function updateWeapons(dt) {
    var i, w, def, lv, rate, j, e, ox, oy, dx, dy, d, ang, count, spinR, size;
    if (run.faint > 0 || isEggForm(run.form)) return;
    rate = fireRateMul();
    for (i = 0; i < run.weapons.length; i++) {
      w = run.weapons[i];
      def = D.WEAPONS[w.id];
      if (!def) continue;
      lv = def.levels[Math.min(w.level, def.maxLevel) - 1];
      if (def.type === "aura") {
        w.cd -= dt;
        if (w.cd <= 0) {
          w.cd = lv.cooldown / rate;
          for (j = 0; j < enemies.length; j++) {
            e = enemies[j];
            if (dist2(run.mx, run.my, e.x, e.y) <= Math.pow(lv.radius + e.radius, 2)) {
              hurtEnemy(e, lv.damage * dmgMul(), e.x - run.mx, e.y - run.my, 20);
            }
          }
        }
      } else if (def.type === "orbit") {
        count = lv.count;
        spinR = lv.radius;
        size = lv.size;
        w.spin = (w.spin || 0) + lv.spin * dt;
        for (j = 0; j < enemies.length; j++) {
          e = enemies[j];
          for (ox = 0; ox < count; ox++) {
            ang = w.spin + (Math.PI * 2 * ox) / count;
            dx = run.mx + Math.cos(ang) * spinR - e.x;
            dy = run.my + Math.sin(ang) * spinR - e.y;
            if (dx * dx + dy * dy < Math.pow(size + e.radius, 2)) {
              e._orbHit = e._orbHit || {};
              if (!e._orbHit[w.id] || run.time - e._orbHit[w.id] > lv.cooldown / rate) {
                e._orbHit[w.id] = run.time;
                hurtEnemy(e, lv.damage * dmgMul(), -dx, -dy, 30);
              }
            }
          }
        }
      } else {
        w.cd -= dt;
        if (w.cd <= 0) {
          /* Attack on the move: only spend the shot on something in reach. */
          var tgtW = weaponTarget(w, def, lv);
          if (!tgtW && (def.type === "projectile" || def.type === "arc")) { w.cd = 0; continue; }
          w.cd = lv.cooldown / rate;
          fireWeapon(w, tgtW);
        }
      }
    }

    for (i = arcs.length - 1; i >= 0; i--) {
      var a = arcs[i];
      a.life -= dt;
      for (j = 0; j < enemies.length; j++) {
        e = enemies[j];
        if (a.hit[j + ":" + e.x]) continue;
        dx = e.x - run.mx;
        dy = e.y - run.my;
        d = len(dx, dy);
        if (d > a.range + e.radius) continue;
        ang = Math.atan2(dy, dx) - a.angle;
        while (ang > Math.PI) ang -= Math.PI * 2;
        while (ang < -Math.PI) ang += Math.PI * 2;
        if (Math.abs(ang) <= a.arc / 2 + 0.15) {
          a.hit[j + ":" + e.x] = true;
          hurtEnemy(e, a.damage, dx, dy, a.knockback);
        }
      }
      if (a.life <= 0) arcs.splice(i, 1);
    }
  }

  function explodeAt(x, y, radius, damage, knock) {
    var i, e, dx, dy, d;
    burst(x, y, "#ffd200", 22, 220);
    shake = Math.max(shake, 9);
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      dx = e.x - x;
      dy = e.y - y;
      d = len(dx, dy);
      if (d < radius + e.radius) hurtEnemy(e, damage * (1 - d / (radius + 40)), dx, dy, knock);
    }
  }

  function updateBullets(dt) {
    var i, b, j, e, dx, dy, n, target, sp;
    for (i = bullets.length - 1; i >= 0; i--) {
      b = bullets[i];
      if (b.homing) {
        target = nearestEnemy(b.x, b.y);
        if (target) {
          n = norm(target.x - b.x, target.y - b.y);
          b.vx += n.x * b.homing * 60 * dt;
          b.vy += n.y * b.homing * 60 * dt;
          sp = len(b.vx, b.vy);
          if (sp > 0) {
            var cap = D.WEAPONS.kindleHomer.levels[0].speed + 80;
            if (sp > cap) { b.vx = b.vx / sp * cap; b.vy = b.vy / sp * cap; }
          }
        }
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (!reducedFx) {
        b._trail = (b._trail || 0) + dt;
        if (b._trail >= ((D.FX && D.FX.trailInterval) || 0.028)) {
          b._trail = 0;
          addParticle(b.x, b.y, b.vx * -0.08, b.vy * -0.08, b.glow || b.color || "#ffb040", 0.18, Math.max(3, (b.radius || 6) * 0.7), "trail", true, 0);
        }
      }
      if (b.life <= 0 || dist2(b.x, b.y, run.x, run.y) > 1600 * 1600) {
        if (b.explode) explodeAt(b.x, b.y, b.explode, b.damage, b.knockback);
        bullets.splice(i, 1);
        continue;
      }
      for (j = 0; j < enemies.length; j++) {
        e = enemies[j];
        if (e.dead) continue;
        dx = b.x - e.x;
        dy = b.y - e.y;
        if (dx * dx + dy * dy < Math.pow(b.radius + e.radius, 2)) {
          if (b.hit[e._id]) continue;
          b.hit[e._id] = true;
          hurtEnemy(e, b.damage, b.vx, b.vy, b.knockback);
          if (b.slow && b.slowTime) {
            e.slow = b.slow;
            e.slowTime = b.slowTime;
          }
          if (b.explode) {
            explodeAt(b.x, b.y, b.explode, b.damage, b.knockback);
            bullets.splice(i, 1);
            break;
          }
          b.pierce -= 1;
          if (b.pierce < 0) {
            bullets.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  /* ---------- Enemies / waves ---------- */
  var nextId = 1;

  function spawnEnemy(type) {
    var flags = arguments.length > 1 && arguments[1] ? arguments[1] : {};
    if (!flags.fieldEmperor && !flags.keepType && D.weather) {
      type = D.weather.remapType(type, run, D, Math.random);
    }
    var def = D.ENEMIES[type];
    if (!def) return;
    if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(type, true);
    var wave = D.waveAt(run.time);
    var margin = 36;
    var halfW = viewW / 2 + margin;
    var halfH = viewH / 2 + margin;
    var side = (Math.random() * 4) | 0;
    var sx, sy;
    if (side === 0) { sx = run.x - halfW; sy = run.y + rand(-halfH, halfH); }
    else if (side === 1) { sx = run.x + halfW; sy = run.y + rand(-halfH, halfH); }
    else if (side === 2) { sy = run.y - halfH; sx = run.x + rand(-halfW, halfW); }
    else { sy = run.y + halfH; sx = run.x + rand(-halfW, halfW); }
    var hpMul = wave.hpMul;
    var fieldEmperor = !!flags.fieldEmperor;
    var emperorCfg = D.EMPEROR_SPAWN || {};
    if (def.boss) {
      var nBoss = Math.max(0, Math.floor((run.time - D.BOSSES.firstAt) / D.BOSSES.every));
      hpMul *= 1 + nBoss * D.BOSSES.hpScalePer;
    }
    if (fieldEmperor) hpMul *= (emperorCfg.hpMul != null ? emperorCfg.hpMul : 8);
    enemies.push({
      _id: nextId++,
      type: type,
      x: sx,
      y: sy,
      hp: def.hp * hpMul,
      maxHp: def.hp * hpMul,
      facing: 1,
      flash: 0,
      hitCd: 0,
      slow: 1,
      slowTime: 0,
      radius: actorRad(type),
      dead: false,
      emperor: fieldEmperor,
      dmgMul: fieldEmperor ? (emperorCfg.dmgMul != null ? emperorCfg.dmgMul : 1.45) : 1,
      spdMul: 1
    });
    if (D.weather) D.weather.applySpawnStats(enemies[enemies.length - 1], run, D);
    if (fieldEmperor) {
      var emperorName = def.name || type;
      addFloat(sx, sy - 48, "EMPEROR — " + emperorName + "!", "#ffb040");
      showNoticeToast("EMPEROR — " + emperorName + " appears!", "is-emperor");
      sfx("hurt");
    }
  }

  function updateSpawns(dt) {
    var wave = D.stageWave ? D.stageWave(run.time, D.partnerStageIdx(run.form), run.worldSeed || 1) : D.waveAt(run.time);
    var type, acc, rate, nonBoss = 0, i;
    for (i = 0; i < enemies.length; i++) {
      if (!(D.ENEMIES[enemies[i].type] && D.ENEMIES[enemies[i].type].boss)) nonBoss += 1;
    }
    if (!spawnsOpen()) return;
    if (!run.openingSpawned) {
      run.openingSpawned = true;
      var opening = (D.HATCH && D.HATCH.openingFlood) || 6;
      for (i = 0; i < opening; i++) { spawnEnemy("belin"); nonBoss += 1; }
    }
    var rates = D.stageWave ? wave.rates : currentWaveRates(wave);
    for (type in rates) {
      if (!Object.prototype.hasOwnProperty.call(rates, type)) continue;
      if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(type, false);
      rate = rates[type];
      var ot = 1;
      var spawnMul = D.weather ? D.weather.spawnIntervalScale(run, D) : 1;
      var capMul = D.weather ? D.weather.spawnCapScale(run, D) : 1;
      acc = (run.spawnAcc[type] || 0) + dt * ot * spawnMul;
      var cap = Math.floor((wave.cap + Math.max(0, Math.floor((ot - 1) * 2))) * capMul);
      while (acc >= rate) {
        acc -= rate;
        if (nonBoss < cap) {
          spawnEnemy(type);
          nonBoss += 1;
        }
      }
      run.spawnAcc[type] = acc;
    }
    maybeSpawnFieldEmperor(dt, wave, nonBoss);
    if (run.time >= D.BOSSES.firstAt && (run.time - Math.max(D.BOSSES.firstAt, run.lastBoss + (run.lastBoss < 0 ? 0 : 0))) >= 0) {
      if (run.lastBoss < 0 || run.time - run.lastBoss >= D.BOSSES.every) {
        var bossType = bossTypeForTime();
        spawnEnemy(bossType);
        run.lastBoss = run.time;
        var bossName = (D.ENEMIES[bossType] && D.ENEMIES[bossType].name) || bossType;
        addFloat(run.x, run.y - 48, bossName + " appears!", "#ff8080");
      }
    }
  }

  /* Enemies may touch a slime but never stand inside it. */
  function separateEnemy(e, x, y, rad) {
    var dx = e.x - x, dy = e.y - y, min = (e.radius || 10) + rad, d2 = dx * dx + dy * dy;
    if (d2 >= min * min) return;
    var d = Math.sqrt(d2);
    if (d < 0.001) { var a0 = (e._id || 1) * 2.399; dx = Math.cos(a0); dy = Math.sin(a0); d = 1; }
    var pos = slideMove(e.x, e.y, x + dx / d * min - e.x, y + dy / d * min - e.y, Math.max(4, (e.radius || 10) * 0.6), crossOf(e.type));
    e.x = pos.x; e.y = pos.y;
  }

  function updateEnemies(dt) {
    var i, e, def, wave, spd, n, dmg;
    wave = D.waveAt(run.time);
    for (i = enemies.length - 1; i >= 0; i--) {
      e = enemies[i];
      if (e.dead) { enemies.splice(i, 1); continue; }
      def = D.ENEMIES[e.type];
      e.flash = Math.max(0, e.flash - dt);
      e.hitCd = Math.max(0, e.hitCd - dt);
      if (e.slowTime > 0) e.slowTime -= dt;
      else e.slow = 1;
      var wSpd = D.weather ? D.weather.enemySpeedScale(run, D) : 1;
      spd = def.speed * wave.spdMul * e.slow * wSpd;
      if (def.fly) e.y += Math.sin(run.time * 5 + e._id) * 12 * dt;
      var tDist = dist2(e.x, e.y, run.x, run.y);
      var mDist = (run.faint > 0 || isEggForm(run.form)) ? 1e15 : dist2(e.x, e.y, run.mx, run.my);
      var aDist = (run.ally && run.ally.hp > 0 && !isEggForm(run.ally.form)) ? dist2(e.x, e.y, run.ally.x, run.ally.y) : 1e15;
      var ax = run.x, ay = run.y, closest = tDist;
      if (mDist < closest) { closest = mDist; ax = run.mx; ay = run.my; }
      if (aDist < closest) { closest = aDist; ax = run.ally.x; ay = run.ally.y; }
      var ci, cm, cDist;
      for (ci = 0; ci < (run.cpuMates || []).length; ci++) {
        cm = run.cpuMates[ci];
        if (!cm || cm.hp <= 0 || isEggForm(cm.form)) continue;
        cDist = dist2(e.x, e.y, cm.x, cm.y);
        if (cDist < closest) { closest = cDist; ax = cm.x; ay = cm.y; }
      }
      n = norm(ax - e.x, ay - e.y);
      if (e.kbStun > 0) e.kbStun -= dt;
      else { e.x += n.x * spd * dt; e.y += n.y * spd * dt; }
      if (e.kvx || e.kvy) {
        var kp = slideMove(e.x, e.y, e.kvx * dt, e.kvy * dt, Math.max(4, e.radius * 0.6), crossOf(e.type));
        e.x = kp.x; e.y = kp.y;
        var kdec = Math.exp(-((D.KNOCKBACK && D.KNOCKBACK.decay) || 11) * dt);
        e.kvx *= kdec; e.kvy *= kdec;
        if (Math.abs(e.kvx) + Math.abs(e.kvy) < 4) { e.kvx = 0; e.kvy = 0; }
      }
      if (n.x !== 0) e.facing = n.x < 0 ? -1 : 1;
      if (run.faint <= 0 && !isEggForm(run.form)) separateEnemy(e, run.mx, run.my, actorRad(run.form));
      if (run.ally && run.ally.hp > 0) separateEnemy(e, run.ally.x, run.ally.y, actorRad(run.ally.form));
      mDist = dist2(e.x, e.y, run.mx, run.my);
      if (run.ally) aDist = dist2(e.x, e.y, run.ally.x, run.ally.y);
      var wAtk = D.weather ? D.weather.enemyAtkScale(run, D) : 1;
      dmg = def.damage * wave.dmgMul * (e.dmgMul || 1) * wAtk;
      if (e.hitCd <= 0 && tDist < Math.pow(e.radius + D.KEEPER.radius, 2)) {
        hurtKeeper(dmg);
        e.hitCd = def.contactCd;
      }
      if (run.faint <= 0 && !isEggForm(run.form) && (e.hitCdM || 0) <= 0 && mDist < Math.pow(e.radius + actorRad(run.form) + 3, 2)) {
        hurtBud(dmg);
        e.hitCdM = def.contactCd;
      }
      if (run.ally && (e.hitCdA || 0) <= 0 && aDist < Math.pow(e.radius + actorRad(run.ally.form) + 3, 2)) {
        hurtAlly(dmg);
        e.hitCdA = def.contactCd;
      }
      e.hitCdCpu = e.hitCdCpu || {};
      for (ci = 0; ci < (run.cpuMates || []).length; ci++) {
        cm = run.cpuMates[ci];
        if (!cm || cm.hp <= 0 || isEggForm(cm.form)) continue;
        cDist = dist2(e.x, e.y, cm.x, cm.y);
        e.hitCdCpu[cm.id] = Math.max(0, (e.hitCdCpu[cm.id] || 0) - dt);
        if ((e.hitCdCpu[cm.id] || 0) <= 0 && cDist < Math.pow(e.radius + actorRad(cm.form) * 0.7, 2)) {
          hurtCpuMate(cm, dmg);
          e.hitCdCpu[cm.id] = def.contactCd;
        }
      }
      e.hitCdM = Math.max(0, (e.hitCdM || 0) - dt);
      e.hitCdA = Math.max(0, (e.hitCdA || 0) - dt);
    }
  }

  /* ---------- Pickups & care ---------- */



  function budSpeed() {
    var sp = D.SPECIES[run.form];
    var ngl = neglectState();
    return sp.base.speed * 1.08 * ngl.move * (run.desperation ? D.CARE.desperationSpeed : 1);
  }

  var evoBoostNote = null, evoLuckyNote = false;

  /* ---------- skill tree ----------
   * One skill point per job level. K (or the chip under the bars) opens the
   * tree for the partner's line; the game keeps running. */
  var skillsUi = { open: false, sig: "" };
  function skillsActive() { return !!(run && !run.ended && D.SKILLS && run.skills && !isEggForm(run.form) && (state === "playing" || state === "paused")); }
  function toggleSkills(force) {
    skillsUi.open = force != null ? !!force : !skillsUi.open;
    if (!skillsActive()) skillsUi.open = false;
    skillsUi.view = "cards";                       /* a pending offer is always shown first */
    skillsUi.sig = "";
    tickSkills();
  }
  /* A job level-up opens the tree in the middle of the screen for a few
   * seconds (nothing can hurt the partner meanwhile). When the time is up it
   * shrinks back to the chip; a point not spent is kept. */
  var levelWin = { t: 0, max: 0 };
  function levelWindow(sec, hold, lock) {
    var panel = $("skills-panel"), bar;
    levelWin.t = levelWin.max = sec;
    levelWin.lock = lock !== false;
    levelWin.at = Date.now();              /* it appears under the cursor: a click already on its way does not pick a card */
    levelWin.hold = !!hold;                /* solo: no countdown, enemies wait until the window closes */
    toggleSkills(true);
    if (!panel || panel.hidden) {          /* the window could not open: do not leave the enemies waiting */
      levelWin.t = 0;
      if (missionAuth && run && !run.ended) missionAuth.act({ type: "breather.end", id: missionLocalId });
      return;
    }
    panel.classList.add("is-center");
    bar = $("skills-timer");
    if (!bar) { bar = document.createElement("div"); bar.id = "skills-timer"; bar.innerHTML = "<i></i><span></span>"; panel.insertBefore(bar, panel.firstChild); }
    bar.hidden = false;
  }
  D.levelWindowOpen = function () { return levelWin.t > 0; };
  function levelWindowEnd(keepOpen) {
    var panel = $("skills-panel"), bar = $("skills-timer"), early = levelWin.t > 0.15;
    levelWin.t = 0;
    /* closed before the time ran out: the breather ends now, enemies come on again */
    if (early && missionAuth && run && !run.ended) missionAuth.act({ type: "breather.end", id: missionLocalId });
    if (panel) panel.classList.remove("is-center");
    if (bar) bar.hidden = true;
    if (!keepOpen) toggleSkills(false);
  }
  function tickLevelWindow(dt) {
    if (!(levelWin.t > 0)) return;
    var panel = $("skills-panel"), bar = $("skills-timer");
    if (!panel || panel.hidden || !skillsUi.open) { levelWindowEnd(true); return; }     /* closed by hand: the point is kept */
    if (!levelWin.hold && (state === "playing")) levelWin.t -= dt || 0;
    if (bar) {
      bar.firstChild.style.width = levelWin.hold ? "100%" : Math.max(0, 100 * levelWin.t / levelWin.max) + "%";
      bar.lastChild.textContent = levelWin.hold ? "Enemies wait while this is open" : "Safe for " + Math.max(0, levelWin.t).toFixed(1) + "s  \u00b7  closing this ends it";
    }
    if (levelWin.t <= 0) levelWindowEnd(false);
  }
  function addSkill(id) {
    if (!missionAuth || !run || !(run.skillPoints > 0)) return;
    if (levelWin.t > 0 && Date.now() - (levelWin.at || 0) < LEVEL_FX.clickGuard * 1000) return;
    var res = missionAuth.act({ type: "skill.add", id: missionLocalId, skill: id }) || { ok: false };
    if (!res.ok) { if (res.reason) showNoticeToast(res.reason); return; }
    applyMissionSnapshot(takeMissionSnapshot());
    sfx("ui");
    skillsUi.sig = "";
    skillsUi.view = "cards";
    tickSkills();
    updateHud();
    /* the point is spent: the level-up window has done its job */
    if (levelWin.t > 0 && !(run.skillPoints > 0) && !statPickOn()) levelWindowEnd(false);
  }
  /* equip / unequip a learned move (17z33). With every slot full, equipping asks which one to swap out. */
  function equipMove(id, drop, off) {
    if (!missionAuth || !run) return;
    var n = run.equipN || 4, eq = run.equip || [];
    if (!off && !drop && eq.length >= n) { skillsUi.swap = id; skillsUi.sig = ""; sfx("ui"); tickSkills(); return; }
    var res = missionAuth.act({ type: "skill.equip", id: missionLocalId, skill: id, drop: drop || null, off: !!off }) || { ok: false };
    skillsUi.swap = null;
    if (!res.ok) { if (res.reason) showNoticeToast(res.reason); skillsUi.sig = ""; tickSkills(); return; }
    applyMissionSnapshot(takeMissionSnapshot());
    sfx("ui"); skillsUi.sig = ""; tickSkills(); updateHud();
  }
  /* ---------- the move bar (17z33, Isaac) ----------
   * Bottom right: a square for every move slot. An equipped move shows its emblem in full colour when
   * it's ready; when it fires it greys out and a dark sweep winds back like a clock as it recharges.
   * Empty slots are dashed. Orbits never wait, so they always show ready. */
  var moveBar = { el: null, sig: "" };
  function tickMoveBar() {
    var on = !!(run && !run.ended && run.equip && run.weapons && run.weapons.length && !isEggForm(run.form) && (state === "playing" || state === "paused" || state === "levelup"));
    if (!moveBar.el) {
      if (!on) return;
      moveBar.el = document.createElement("div"); moveBar.el.id = "move-bar";
      ($("app") || document.body).appendChild(moveBar.el);
    }
    moveBar.el.hidden = !on;
    if (!on) return;
    var n = run.equipN || run.weapons.length, w = run.weapons, i, h, sig = n + "|" + w.map(function (x) { return x.id + ":" + (x.skill || x.level); }).join(","), slots, cd, def;
    if (sig !== moveBar.sig) {
      moveBar.sig = sig; h = "";
      for (i = 0; i < n; i++) {
        def = w[i] ? (D.WEAPONS[w[i].id] || { name: w[i].id }) : null;
        var mstr = w[i] && D.SKILLS && D.SKILLS.RULES && (w[i].skill || 0) >= D.SKILLS.RULES.cap;      /* Dec 4: a Mastered move: gold frame */
        h += w[i] ? "<div class='mb-slot" + (mstr ? " is-master" : "") + "' title='" + escTxt(def.name) + (mstr ? " (Mastered: +1 shot, wider area)" : "") + "'><canvas width='44' height='44' data-ico='" + w[i].id + "'></canvas><i class='mb-sweep'></i><b>" + escTxt(def.name) + "</b><em>Lv " + (w[i].skill || w[i].level || 1) + "</em></div>"
          : "<div class='mb-slot is-empty' title='Empty move slot: equip a move in Skills'><span>+</span></div>";
      }
      moveBar.el.innerHTML = h;
      Array.prototype.forEach.call(moveBar.el.querySelectorAll("canvas"), function (cv) {
        var ico = D.sprites.getIcon && D.sprites.getIcon(cv.getAttribute("data-ico")), g;
        if (ico && D.moveIcons && D.moveIcons.paint) { D.moveIcons.paint(cv, ico, 44); return; }
        g = cv.getContext("2d"); g.imageSmoothingEnabled = false; if (ico) g.drawImage(ico, 0, 0, 44, 44);
      });
    }
    slots = moveBar.el.children;
    for (i = 0; i < w.length && i < slots.length; i++) {
      cd = run.wc && run.wc[i] != null ? run.wc[i] : (w[i].cdMax > 0 ? Math.max(0, Math.min(1, (w[i].cd || 0) / w[i].cdMax)) : 0);
      if (slots[i].__cd === cd) continue;
      slots[i].__cd = cd;
      slots[i].style.setProperty("--cd", cd.toFixed(3));
      slots[i].classList.toggle("is-cool", cd > 0.02);
    }
  }
  /* what kind of attack a move is, for its card: Shot, Claw, Aura, Orbit, Signature, Technique */
  /* ---- 17z33: a level-up card. Isaac picked "K · Colour Screen": each card is a little Slimepod, a light grey shell
   * trimmed in the move's element colour (purple for an Option), a backlit colour screen with the emblem glowing in
   * that tint, the name and numbers in the game's own pixel lettering, the move's level as a row of pips, three
   * buttons under the screen. Two or three plain rows: damage and cooldown (and shots when they change); an Option
   * shows its bonus now and next. ---- */
  var LU_OPT = { damage: "DMG", cooldown: "COOL", maxHp: "HP", speed: "MOVE", magnet: "PICKUP", regen: "REGEN" };
  function luNum(v, unit) { if (v == null) return ""; v = Math.round(v * 100) / 100; return String(v).replace(/^0\./, "0.") + (unit || ""); }
  function luPx(t, cls, style) { return "<span class='" + cls + "'" + (style ? " style='" + style + "'" : "") + " data-px=\"" + String(t).toUpperCase().replace(/[^A-Z0-9 .,!?:'\/+<>*#%-]/g, "") + "\"></span>"; }
  function luPips(lv, max) { var h = "<span class='lu-pips'>", k; max = Math.max(1, Math.min(10, max || 10)); for (k = 0; k < max; k++) h += "<i class='" + (k < lv ? "on" : (k === lv ? "nx" : "")) + "'></i>"; return h + "</span>"; }
  function luCard(e, i, sk) {
    var SK = D.SKILLS, p = SK.PASSIVE_BY[e], def = D.WEAPONS[e] || { name: e }, lv = sk[e] || 0, rows = "", col, name, max, tag, x, el;
    function row(label, va, vb, unit) { return "<span class='lu-r'>" + luPx(label, "lu-k") + luPx(lv && va != null && va !== vb ? luNum(va, unit) + ">" + luNum(vb, unit) : luNum(vb, unit), "lu-v") + "</span>"; }
    if (p) {
      col = p.horde ? "#e0a020" : "#a06ae8"; name = p.name; max = p.max || SK.MAX || 10;
      x = Math.round((p.per || 0) * 1000) / 10;
      if (p.flat) rows = "<span class='lu-r'>" + luPx("HORDE SLOTS", "lu-k") + luPx("+1", "lu-v") + "</span><span class='lu-r'>" + luPx("ALWAYS ON", "lu-k") + "</span>";
      else if (p.horde) rows = "<span class='lu-r'>" + luPx(p.id === "ht" ? "HORDE HP" : (p.id === "hs" ? "SMALL DMG" : "BIG DMG"), "lu-k") + luPx((lv ? "+" + Math.round(x * lv * 10) / 10 + "%>" : "") + "+" + Math.round(x * (lv + 1) * 10) / 10 + "%", "lu-v") + "</span><span class='lu-r'>" + luPx("YOUR HORDE", "lu-k") + "</span>";
      else rows = "<span class='lu-r'>" + luPx(LU_OPT[p.icon] || "BONUS", "lu-k") + luPx((lv ? "+" + Math.round(x * lv * 10) / 10 + "%>" : "") + "+" + Math.round(x * (lv + 1) * 10) / 10 + "%", "lu-v") + "</span>" +
        "<span class='lu-r'>" + luPx("ALWAYS ON", "lu-k") + "</span>";
    } else {
      el = D.ELEMENTS && D.ELEMENTS.moveElement ? D.ELEMENTS.moveElement(e, run.form) : null;
      col = (D.ELEMENTS && D.ELEMENTS.COLORS && D.ELEMENTS.COLORS[el]) || (/^#[0-9a-f]{6}$/i.test(def.color || "") ? def.color : "#8fa0c0");
      name = def.name; max = def.maxLevel || (def.levels && def.levels.length) || 10;
      var L = def.levels || [], a = L[Math.max(0, Math.min(L.length - 1, lv - 1))], b = L[Math.max(0, Math.min(L.length - 1, lv))] || a || {};
      var RU = SK.RULES || {};
      if (lv >= SK.MAX && RU.overDmg) {
        /* Dec 4: past level 10 a move keeps growing: more power, quicker */
        var o0 = lv - SK.MAX, o1 = o0 + 1, pw = function (o) { return Math.round(RU.overDmg * o * 100); }, sp = function (o) { return Math.round((1 / Math.max(RU.overCdMin, 1 / (1 + RU.overRate * o)) - 1) * 100); };
        rows += "<span class='lu-r'>" + luPx("POWER", "lu-k") + luPx("+" + pw(o0) + "%>+" + pw(o1) + "%", "lu-v") + "</span>";
        rows += "<span class='lu-r'>" + luPx("SPEED", "lu-k") + luPx("+" + sp(o0) + "%>+" + sp(o1) + "%", "lu-v") + "</span>";
        if (SK.maxOf && lv + 1 >= SK.maxOf(e)) rows += "<span class='lu-r'>" + luPx("MASTERED: +1 SHOT, WIDER", "lu-k") + "</span>";   /* Dec 4: the next pick masters it */
      } else {
      if (b.damage != null) rows += row("DMG", a && a.damage, b.damage);
      if (b.cooldown != null) rows += row("COOL", a && a.cooldown, b.cooldown, "S");
      if ((b.count || 1) > 1 || (a && lv && (a.count || 1) !== (b.count || 1))) rows += row("SHOTS", a && (a.count || 1), b.count || 1);
      }
    }
    tag = p ? (lv ? "LV" + (lv + 1) : "NEW") : (lv ? "LV" + (lv + 1) : "NEW");
    /* a long name drops to the small lettering so it fits the screen */
    var pxn = String(name).length > 16 ? "--px:1" : "";
    return "<button type='button' class='skill-card lu-card lu-dv" + (p ? " is-passive" : " is-attack") + (lv ? "" : " is-new") + "' data-skill='" + e + "' style='--c:" + col + "'>" +
      "<kbd class='lu-key'>" + (i + 1) + "</kbd>" +
      "<span class='lu-lcd'><span class='lu-hd'>" + luPx(name, "lu-nm", pxn) + luPx(tag, "lu-tg") + "</span>" +
      "<span class='lu-art'><canvas width='96' height='96' data-ico='" + (p ? p.icon : e) + "'></canvas></span>" +
      "<span class='lu-st'>" + rows + luPips(lv, max) + "</span></span>" +
      "<span class='lu-btns'><i></i><i></i><i></i></span></button>";
  }
  function moveKind(id) {
    var m = D.MOVE_META && D.MOVE_META[id], one = { primary: "Shot", melee: "Claw", aura: "Aura", orbit: "Orbit", special: "Signature", tech: "Technique" };
    return (m && one[m.slot]) || "Move";
  }
  function escTxt(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function equipStrip(act) {
    var esc = escTxt;
    var n = run.equipN || 4, eq = run.equip || [], h = "", i, id, def, sw = skillsUi.swap, swDef = sw && (D.WEAPONS[sw] || { name: sw });
    h += "<div class='skill-equip" + (sw ? " is-swap" : "") + "'><div class='skill-equip-head'><b>Equipped moves " + eq.length + " / " + n + "</b><span>" +
      (sw ? "Swap " + esc(swDef.name) + " in for which one?" : "Sprout and Squire 2, Knight 3, Baron and up 4" + (D.lab && D.lab.level && D.lab.level("moveslot") ? ", +1 from your Move Slot" : "")) + "</span></div><div class='skill-equip-row'>";
    for (i = 0; i < n; i++) {
      id = eq[i]; def = id ? (D.WEAPONS[id] || { name: id }) : null;
      if (sw && id) h += "<button type='button' class='skill-eq-slot is-pick' data-swapout='" + id + "'><canvas width='32' height='32' data-ico='" + id + "'></canvas><span>" + esc(def.name) + "</span><em>swap out</em></button>";
      else h += "<div class='skill-eq-slot" + (id ? "" : " is-empty") + "'>" + (id ? "<canvas width='32' height='32' data-ico='" + id + "'></canvas><span>" + esc(def.name) + "</span>" : "<span>Empty slot " + (i + 1) + "</span>") + "</div>";
    }
    h += "</div>" + (sw ? "<button type='button' class='skill-swap-cancel' id='skill-swap-cancel'>Cancel</button>" : "") + "</div>";
    return h;
  }
  /* Dec 4 (Isaac: "you pick a skill, and then right below it, it'll say like strength, luck, intelligence, agility. And the
   * next time it'll maybe be different"): under the cards, the stats on offer this level (data.js STAT_PICKS). Keys 4-7. */
  var STAT_KEYS = ["4", "5", "6", "7"];
  function statPickOn() { return !!(run && D.STAT_PICKS && D.STAT_PICKS.on && (run.statPicks || 0) > 0 && run.statOffer && run.statOffer.length); }
  /* Dec 5 (Isaac: "when you hover over that stat, I want it to show if it does anything to your moves... if it shows
   * nothing, it means it does nothing for any of your moves"): each stat pick lists the moves you use that it helps, and
   * how (mission-sim.js: physical moves, def.type "arc" or def.phys, take STR and AGI; special moves INT; DEX both;
   * LUK crits on anything; VIT is health and defence, no move). */
  function statHelps(stat) {
    var SKd = D.SKILLS, ids = (run.equip && run.equip.length ? run.equip : Object.keys(run.skills || {}).filter(function (k) { return (run.skills[k] || 0) > 0; })), out = [], i, id, def, phys, how;
    for (i = 0; i < ids.length; i++) {
      id = ids[i]; def = D.WEAPONS && D.WEAPONS[id];
      if (!def || (SKd && SKd.PASSIVE_BY && SKd.PASSIVE_BY[id])) continue;
      phys = def.type === "arc" || !!def.phys; how = null;
      if (stat === "str" && phys) how = "damage";
      else if (stat === "agi" && phys) how = "speed";
      else if (stat === "dex") how = phys ? "speed, a little damage" : "cast speed";
      else if (stat === "int" && !phys) how = "damage, cast speed";
      else if (stat === "luk") how = "more crits";
      if (how) out.push("<span class='lu-help'>" + escTxt(def.name || id) + " <i>" + how + "</i></span>");
    }
    return out.length ? "<div class='lu-stat-moves'><em>Helps your moves</em>" + out.join("") + "</div>" : "";
  }
  function statRowHtml() {
    var RO = D.RO, at = run.attrs || (RO ? RO.fresh() : {}), h = "", i, s, hd = run.horde;
    if (!statPickOn() || !RO) return "";
    h += "<div class='lu-stats'><div class='lu-stats-head'>And raise a stat" + (run.statPicks > 1 ? " (" + run.statPicks + " to pick)" : "") + "</div><div class='lu-stats-row'>";
    for (i = 0; i < run.statOffer.length; i++) {
      s = run.statOffer[i];
      if (s === "horde") h += "<button type='button' class='lu-stat is-horde' data-pick='horde'><kbd>" + STAT_KEYS[i] + "</kbd><b>HORDE</b><span>" + (hd ? hd.slots : 0) + " \u2192 " + ((hd ? hd.slots : 0) + 1) + " slots</span><small>Room for one more wild slime</small></button>";
      else {
        /* Dec 4: its tier: +1 mostly, now and then +2 (Good), +3 (Rare) or +4 (Jackpot), which shines */
        var amt = (run.statAmt && run.statAmt[i]) || ((D.STAT_PICKS && D.STAT_PICKS.raise) || 1), tier = (D.STAT_PICKS.tiers || []).filter(function (q) { return q.raise === amt; })[0];
        h += "<button type='button' class='lu-stat is-" + s + (amt > 1 ? " is-tier" + amt : "") + "' data-pick='" + s + "'><kbd>" + STAT_KEYS[i] + "</kbd>" + (tier && tier.name ? "<em class='lu-tier'>" + tier.name + "</em>" : "") +
          "<b>" + RO.NAMES[s] + " <i>+" + amt + "</i></b><span>" + (at[s] || 1) + " \u2192 " + ((at[s] || 1) + amt) + "</span><small>" + RO.TEXT[s] + "</small>" + statHelps(s) + "</button>";
      }
    }
    return h + "</div></div>";
  }
  /* Dec 4 (Isaac): the reroll button: new skill cards and new stat picks together, whichever are still waiting */
  function rerollHtml() {
    if (!D.REROLL || !D.REROLL.on) return "";
    var n = run.rerolls || 0;
    return "<button type='button' class='lu-reroll' id='lu-reroll'" + (n > 0 ? "" : " disabled") + "><kbd>R</kbd> Reroll <b>" + n + "</b> left<small>New cards and new stats</small></button>";
  }
  function doReroll() {
    if (!missionAuth || !run || !(run.rerolls > 0)) return;
    var res = missionAuth.act({ type: "reroll", id: missionLocalId }) || { ok: false };
    if (!res.ok) { if (res.reason) showNoticeToast(res.reason); return; }
    applyMissionSnapshot(takeMissionSnapshot());
    sfx("ui"); skillsUi.sig = ""; tickSkills();
  }
  function wireStatRow(rows) {
    var rr = rows.querySelector("#lu-reroll");
    if (rr) rr.addEventListener("click", function (ev) { doReroll(); ev.preventDefault(); });
    var b = rows.querySelectorAll("button[data-pick]"), i;
    for (i = 0; i < b.length; i++) b[i].addEventListener("click", function (ev) { pickStat(this.getAttribute("data-pick")); ev.preventDefault(); });
  }
  function pickStat(stat) {
    if (!missionAuth || !run || !statPickOn()) return;
    if (levelWin.t > 0 && Date.now() - (levelWin.at || 0) < LEVEL_FX.clickGuard * 1000) return;
    var res = missionAuth.act({ type: "stat.pick", id: missionLocalId, stat: stat }) || { ok: false };
    if (!res.ok) { if (res.reason && res.reason !== "not-offered") showNoticeToast(res.reason); return; }
    applyMissionSnapshot(takeMissionSnapshot());
    sfx("ui");
    if (D.RO && res.stat !== "horde") { addFloat(run.mx, run.my - 46, D.RO.NAMES[res.stat] + " +" + (res.amt || 1) + "!", res.amt >= 3 ? "#ff9af0" : "#ffe070"); if (res.amt >= 3) { burst(run.mx, run.my - 20, "#ffe070", 18, 160); sfx("level"); } }
    else if (res.stat === "horde") addFloat(run.mx, run.my - 46, "Horde slot +1!", "#ffe070");
    skillsUi.sig = ""; statsUi.sig = "";
    tickSkills(); updateHud();
    if (levelWin.t > 0 && !(run.skillPoints > 0) && !statPickOn()) levelWindowEnd(false);
  }
  function tickSkills() {
    var chip = $("skills-chip"), panel = $("skills-panel"), SK = D.SKILLS, on = skillsActive();
    if (!chip || !panel || !SK) return;
    chip.hidden = !on;
    if (!on) { panel.hidden = true; skillsUi.open = false; return; }
    var pts = run.skillPoints || 0, sk = run.skills || {}, t, act, firing = {}, html = "", i, s, list, e, def, lv, why, sig, rows, btns, ml, ico, cv, g, p, legacy;
    $("skills-chip-text").textContent = "Lv " + (run.level || 1) + (pts ? "" : "  \u00b7  Skills" + kh("skills"));
    var sp = statPickOn() ? run.statPicks : 0;
    $("skills-chip-badge").hidden = !pts && !sp;
    $("skills-chip-badge").textContent = (pts ? pts + (pts === 1 ? " pt" : " pts") : "") + (pts && sp ? " + " : "") + (sp ? sp + " stat" : "") + kh("skills");
    chip.classList.toggle("has-points", pts > 0 || sp > 0);
    panel.hidden = !skillsUi.open;
    if (!skillsUi.open) { panel.classList.remove("is-cards"); return; }
    /* Level-up cards: with a point to spend and an offer waiting, the panel
     * shows the three cards. "Skip" turns to the tree, where the point can
     * go into anything already known. New skills come only from cards. */
    var split = run.splitOffer && run.splitOffer.stay && run.skillOffer && run.skillOffer.indexOf(run.splitOffer.go.move) >= 0 ? run.splitOffer : null;   /* Dec 5: the element split */
    var offer = (D.SKILL_CARDS && run.skillOffer ? run.skillOffer : []).filter(function (id) { return (split && (id === split.stay.move || id === split.go.move)) || !SK.blocked(D, run.form, sk, id); });
    var cardsOn = !!(D.SKILL_CARDS && run.skillOffer), showCards = pts > 0 && offer.length > 0 && skillsUi.view !== "tree";
    skillsUi.cards = showCards ? offer : null;
    sig = (run.statPicks || 0) + ":" + (run.statOffer || []).join(",") + (run.statAmt || []).join("") + "|" + run.form + "|" + pts + "|" + JSON.stringify(sk) + "|" + (showCards ? "c" : "t") + offer.join(",") + "|" + (run.equip || []).join(",") + "|" + (run.equipN || 0) + "|" + (skillsUi.swap || "") + "|" + (run.level || 1) + "|r" + (run.rerolls || 0);
    if (sig === skillsUi.sig) return;
    skillsUi.sig = sig;
    if (showCards) {
      $("skills-title").textContent = ((D.SPECIES[run.form] && D.SPECIES[run.form].name) || "Slime") + "  \u00b7  Lv " + (run.level || 1);
      $("skills-points").textContent = "Choose one  (" + pts + (pts === 1 ? " point" : " points") + " to spend)";
      /* 17z33 (Isaac picked "E · Card Slash"): each card a slime card. A move is a slime card in its element's
       * colours: the partner's stage in the corner, Pure / Wild / Blight, the silver Card Slash stripe, its numbers
       * as the three attack rows (○ damage, △ cooldown, ✕ the extra), a holo sticker for NEW or UPGRADE. A passive
       * is a purple Option card. */
      html = "<div class='lu-banner'><b data-px='CHOOSE A CARD'></b><i data-px='LEVEL " + (run.level || 1) + "!'></i><small>" + pts + (pts === 1 ? " point" : " points") + " to spend \u00b7 press 1, 2 or 3</small></div><div class='skill-cards lu-cards'>";
      if (split) {
        /* Dec 5: the split: its own element's move keeps it (doubled down), the partner's turns it */
        var sN = elName(split.from), gN = elName(split.to), dvp = Math.round((((D.BRANCH && D.BRANCH.devoted) || {}).damage || 1) * 100 - 100);
        html = "<div class='lu-banner lu-split-banner'><b data-px='" + (sN + " OR " + gN).toUpperCase() + "?'></b><i data-px='LEVEL " + (run.level || 1) + "!'></i><small>Your element's big choice, once per run \u00b7 press 1 or 2</small></div><div class='skill-cards lu-cards'>";
      }
      for (i = 0; i < offer.length; i++) {
        /* Dec 5 (Isaac: "make one box covered in ice and the other covered in water... so it doesn't happen on accident"):
         * at the split each card is dressed in its element, with what taking it does written under it */
        if (split && (offer[i] === split.stay.move || offer[i] === split.go.move)) {
          var goes = offer[i] === split.go.move, elK = goes ? split.to : split.from;
          html += "<div class='lu-el lu-el-" + escTxt(String(elK)) + (goes ? " is-turn" : " is-stay") + "'>" + luCard(offer[i], i, sk) +
            "<div class='lu-el-tag'>" + (goes ? "BECOME " + escTxt(elName(split.to)).toUpperCase() + "<small>turns you into " + escTxt(formNameSafe(split.go.form)) + "</small>" : "STAY " + escTxt(elName(split.from)).toUpperCase() + "<small>doubles down</small>") + "</div></div>";
        } else html += luCard(offer[i], i, sk);
      }
      html += "</div>";
      if (split) html += "<div class='lu-split'><span><b>1</b> Stay " + escTxt(sN) + ": +" + dvp + "% damage and health. Only " + escTxt(sN) + " moves from now on.</span><span><b>2</b> Become " + escTxt(gN) + ": turns into " + escTxt(formNameSafe(split.go.form)) + ". Only " + escTxt(gN) + " moves from now on; your " + escTxt(sN) + " moves go and their points come back.</span></div>";
      html += statRowHtml() + rerollHtml() + "<button type='button' class='skill-skip' id='skill-skip'>Skip the cards: raise something I already know</button>";
      panel.classList.add("is-cards");
      rows = $("skills-rows");
      rows.innerHTML = html;
      btns = rows.querySelectorAll("canvas");
      for (i = 0; i < btns.length; i++) {
        cv = btns[i]; ico = D.sprites.getIcon && D.sprites.getIcon(cv.getAttribute("data-ico"));
        if (ico && D.moveIcons && D.moveIcons.paint) { D.moveIcons.paint(cv, ico, cv.width); continue; }
        g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
        if (ico) g.drawImage(ico, 0, 0, cv.width, cv.height);
      }
      if (D.px && D.px.stamp) D.px.stamp(rows);                                       /* the pixel lettering */
      btns = rows.querySelectorAll(".skill-card");
      for (i = 0; i < btns.length; i++) btns[i].addEventListener("click", function (ev) { addSkill(this.getAttribute("data-skill")); ev.preventDefault(); });
      wireStatRow(rows);
      $("skill-skip").addEventListener("click", function () { skillsUi.view = "tree"; skillsUi.sig = ""; sfx("ui"); tickSkills(); });
      return;
    }
    panel.classList.remove("is-cards");
    html += statRowHtml();                                   /* Dec 4: a stat pick still waiting */
    if (statPickOn()) html += rerollHtml();                  /* Dec 4: the skill's taken; the stats can still be rerolled */
    function cardOnly(id, level) { return cardsOn && !(level > 0) && offer.indexOf(id) < 0; }
    if (cardsOn) html += "<div class='skill-note'>New skills come from level-up cards. Here a point can raise anything you already know." +
      (pts > 0 && offer.length ? " <button type='button' id='skill-back'>Back to the cards</button>" : "") + "</div>";
    t = SK.tree(D, run.form, sk); act = SK.active(D, sk);
    for (i = 0; i < act.length; i++) firing[act[i].id] = act[i];
    var eqOn = {}; for (i = 0; i < (run.equip || []).length; i++) eqOn[run.equip[i]] = 1;
    if (run.equip) html = equipStrip(act) + html;
    var fanEl = D.fanElementOf ? D.fanElementOf(run.form) : null, fanTree = fanEl && D.MOVE_FAN ? D.MOVE_FAN[fanEl] : null;
    if (fanTree) html += "<div class='skill-group is-attack'>\u2726 " + (((D.CLEAR || {}).names || {})[fanEl] || fanEl) + " moves: your path</div>" +
      "<div class='fan-wrap'><canvas id='fan-cv' width='360' height='252'></canvas><div class='fan-cap' id='fan-cap'>Tap a move to see it. Gold is yours, green is open now; picking one closes its neighbour and all under it.</div></div>";
    else if (D.CLEAR && run.form === D.CLEAR.form) html += "<div class='skill-note'>A Clear Slime has no element yet. At level " + D.CLEAR.level + " you choose one, and its moves show here.</div>";
    $("skills-title").textContent = ((D.SPECIES[run.form] && D.SPECIES[run.form].name) || "Slime") + "  \u00b7  Lv " + (run.level || 1);
    $("skills-points").textContent = "Skill points: " + pts;
    for (s = 0; s < SK.SLOTS.length; s++) {
      list = t.slots[SK.SLOTS[s]];
      if (!list.length) continue;
      html += "<div class='skill-group is-attack'>\u2694 Attacks: " + SK.SLOT_NAME[SK.SLOTS[s]] + "</div>";
      for (i = 0; i < list.length; i++) {
        e = list[i]; def = D.WEAPONS[e.id] || { name: e.id }; lv = sk[e.id] || 0; why = SK.blocked(D, run.form, sk, e.id);
        if (fanTree && D.FAN_INFO && D.FAN_INFO[e.id] && !lv && why) continue;      /* Dec 2: the fan above shows those (closed, or not open yet) */
        legacy = lv > 0 && !firing[e.id];
        var onNow = firing[e.id] && (!run.equip || eqOn[e.id]);
        html += "<div class='skill-row is-attack" + (why && !lv ? " is-locked" : "") + (onNow ? " is-firing" : "") + (firing[e.id] && !onNow ? " is-off" : "") + "'><span class='skill-ico'><canvas width='36' height='36' data-ico='" + e.id + "'></canvas></span>" +
          "<span class='skill-name'><em class='skill-kind'>\u2694 ATTACK</em>" + def.name + "<span class='skill-sub'>" +
          (firing[e.id] && !onNow ? "Learned, not equipped" : firing[e.id] ? (run.equip ? "Equipped" : "In use") + (firing[e.id].bonus > 1.001 ? "  \u00b7  +" + Math.round((firing[e.id].bonus - 1) * 100) + "% damage" : "") + (D.SIG_INFO && D.SIG_INFO[e.id] && D.SIG_INFO[e.id].upTo && D.WEAPONS[D.SIG_INFO[e.id].upTo] ? "  \u00b7  grows into " + D.WEAPONS[D.SIG_INFO[e.id].upTo].name + " later" : "")
            : (legacy ? "Adds to the bigger move" : (why && !lv ? why : ((typeof DBH !== "undefined" && DBH.rank ? DBH.rank(SK.STAGE_NAME[e.tier]) : SK.STAGE_NAME[e.tier]) || "") + " move" + (SK.sigNote && SK.sigNote(D, sk, e.id) ? "  \u00b7  " + SK.sigNote(D, sk, e.id) : "")))) + "</span></span>" +
          "<span class='skill-lv'>Lv " + lv + "/" + (lv >= SK.MAX && SK.maxOf ? SK.maxOf(e.id) : SK.MAX) + (lv >= SK.MAX ? " \u2605" : "") + "</span>" +
          (firing[e.id] && run.equip ? "<button type='button' class='skill-eq" + (onNow ? " is-on" : "") + "' data-eq='" + e.id + "'" + (onNow ? " data-off='1'" : "") + ">" + (onNow ? "Unequip" : "Equip") + "</button>" : "<i></i>") +
          "<button type='button' data-skill='" + e.id + "'" + (why || pts < 1 || cardOnly(e.id, lv) ? " disabled" : "") + ">+</button></div>";
      }
    }
    html += "<div class='skill-group is-passive'>\u271a Passives: always on, no move slot needed</div>";
    var PL = SK.PASSIVES.concat(sk["#hd"] && SK.HORDE_PASSIVES ? SK.HORDE_PASSIVES : []).concat(SK.CLEAR_PASSIVES ? SK.CLEAR_PASSIVES.filter(function (q) { return sk["#cl"] || sk[q.id] > 0; }) : []);
    for (i = 0; i < PL.length; i++) {
      p = PL[i]; lv = sk[p.id] || 0;
      html += "<div class='skill-row is-passive'><span class='skill-ico'><canvas width='36' height='36' data-ico='" + p.icon + "'></canvas></span><span class='skill-name'><em class='skill-kind'>\u271a PASSIVE</em>" + p.name + "<span class='skill-sub'>" + p.text + " per level</span></span>" +
        "<span class='skill-lv'>Lv " + lv + "/" + (p.max || SK.MAX) + "</span><i></i><button type='button' data-skill='" + p.id + "'" + (lv >= (p.max || SK.MAX) || pts < 1 || cardOnly(p.id, lv) ? " disabled" : "") + ">+</button></div>";
    }
    rows = $("skills-rows");
    rows.innerHTML = html;
    btns = rows.querySelectorAll("canvas");
    for (i = 0; i < btns.length; i++) {
      cv = btns[i]; ico = D.sprites.getIcon && D.sprites.getIcon(cv.getAttribute("data-ico"));
      if (ico && D.moveIcons && D.moveIcons.paint) { D.moveIcons.paint(cv, ico, 36); continue; }
      g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
      if (ico) g.drawImage(ico, 0, 0, 36, 36);
    }
    btns = rows.querySelectorAll("button[data-skill]");
    for (i = 0; i < btns.length; i++) btns[i].addEventListener("click", function (ev) { addSkill(this.getAttribute("data-skill")); ev.preventDefault(); });
    wireStatRow(rows);
    btns = rows.querySelectorAll("button[data-eq]");
    for (i = 0; i < btns.length; i++) btns[i].addEventListener("click", function (ev) { equipMove(this.getAttribute("data-eq"), null, !!this.getAttribute("data-off")); ev.preventDefault(); });
    btns = rows.querySelectorAll("button[data-swapout]");
    for (i = 0; i < btns.length; i++) btns[i].addEventListener("click", function (ev) { equipMove(skillsUi.swap, this.getAttribute("data-swapout"), false); ev.preventDefault(); });
    if ($("skill-swap-cancel")) $("skill-swap-cancel").addEventListener("click", function () { skillsUi.swap = null; skillsUi.sig = ""; sfx("ui"); tickSkills(); });
    if ($("skill-back")) $("skill-back").addEventListener("click", function () { skillsUi.view = "cards"; skillsUi.sig = ""; sfx("ui"); tickSkills(); });
    if (fanTree && $("fan-cv")) drawFan($("fan-cv"), fanTree, sk, pts, cardOnly);
  }

  /* ---- the element fan, drawn (Dec 2: the parked job from Dec 1). moves.js MOVE_FAN: the starter on top, then
   * fork 1 (2 moves), fork 2 (2 under each), fork 3 (3 under each). Gold: yours. Green: open to take now. Grey:
   * opens at a later Job level. Faded with a cross: closed, because you took its neighbour. ---- */
  var fanIcoCache = {};
  function fanIcon(id) {
    var c = fanIcoCache[id], ico;
    if (c) return c;
    ico = D.sprites && D.sprites.getIcon && D.sprites.getIcon(id);
    if (!ico) return null;
    c = document.createElement("canvas"); c.width = c.height = 36;
    if (D.moveIcons && D.moveIcons.paint) D.moveIcons.paint(c, ico, 36); else c.getContext("2d").drawImage(ico, 0, 0, 36, 36);
    return (fanIcoCache[id] = c);
  }
  function fanNodes(fan) {
    var out = [], i, j, k, a, b, X1 = [90, 270], X2;
    var st = D.FAN_STARTER && D.FAN_STARTER[D.fanElementOf(run.form)];
    if (st) out.push({ id: st, x: 180, y: 24, r: 16, fork: 0, parent: null });
    for (i = 0; i < fan.length; i++) {
      a = fan[i]; out.push({ id: a[0], x: X1[i], y: 84, r: 16, fork: 1, parent: st || null });
      for (j = 0; j < a[1].length; j++) {
        b = a[1][j]; X2 = X1[i] + (j ? 45 : -45);
        out.push({ id: b[0], x: X2, y: 148, r: 15, fork: 2, parent: a[0] });
        for (k = 0; k < b[1].length; k++) out.push({ id: b[1][k], x: X2 + (k - 1) * 29, y: 214, r: 13, fork: 3, parent: b[0] });
      }
    }
    return out;
  }
  function drawFan(cv, fan, sk, pts, cardOnly) {
    var SK = D.SKILLS, g = cv.getContext("2d"), nodes = fanNodes(fan), by = {}, i, n, par, why, st, ic, R = D.FAN_RULES || { every: 10 };
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i]; by[n.id] = n;
      why = n.fork ? SK.blocked(D, run.form, sk, n.id) : null;
      n.lv = sk[n.id] || 0; n.why = why;
      n.st = n.fork === 0 || n.lv > 0 ? "have" : (!why ? "open" : (/^Closed/.test(why) ? "closed" : "later"));
    }
    /* the fork levels, down the right */
    g.font = "bold 9px Trebuchet MS, sans-serif"; g.textAlign = "right"; g.fillStyle = "#7f93b8";
    for (i = 1; i <= 3; i++) g.fillText("Lv " + i * R.every, 358, [0, 62, 126, 190][i]);
    /* the lines first */
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i]; par = n.parent && by[n.parent];
      if (!par) continue;
      g.strokeStyle = n.st === "have" && par.st === "have" ? "#ffd75a" : (n.st === "closed" || par.st === "closed" ? "rgba(120,130,150,0.25)" : (n.st === "open" ? "#5ae08a" : "rgba(150,165,195,0.55)"));
      g.lineWidth = n.st === "have" ? 3 : 2;
      g.beginPath(); g.moveTo(par.x, par.y + par.r - 2); g.bezierCurveTo(par.x, (par.y + n.y) / 2, n.x, (par.y + n.y) / 2, n.x, n.y - n.r + 2); g.stroke();
    }
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i]; st = n.st;
      g.save();
      g.globalAlpha = st === "closed" ? 0.28 : (st === "later" ? 0.6 : 1);
      g.fillStyle = "#16223a"; g.beginPath(); g.arc(n.x, n.y, n.r, 0, Math.PI * 2); g.fill();
      ic = fanIcon(n.id);
      if (ic) { g.save(); g.beginPath(); g.arc(n.x, n.y, n.r - 2, 0, Math.PI * 2); g.clip(); g.drawImage(ic, n.x - n.r + 1, n.y - n.r + 1, (n.r - 1) * 2, (n.r - 1) * 2); g.restore(); }
      g.lineWidth = st === "have" || st === "open" ? 3 : 2;
      g.strokeStyle = st === "have" ? "#ffd75a" : (st === "open" ? "#5ae08a" : "#5a6a88");
      g.beginPath(); g.arc(n.x, n.y, n.r, 0, Math.PI * 2); g.stroke();
      if (st === "closed") { g.globalAlpha = 0.9; g.strokeStyle = "#ff6a5a"; g.lineWidth = 2; g.beginPath(); g.moveTo(n.x - 6, n.y - 6); g.lineTo(n.x + 6, n.y + 6); g.moveTo(n.x + 6, n.y - 6); g.lineTo(n.x - 6, n.y + 6); g.stroke(); }
      if (n.lv > 0 && n.fork) { g.globalAlpha = 1; g.font = "bold 9px monospace"; g.textAlign = "center"; g.fillStyle = "#0a0f1c"; g.fillRect(n.x + n.r - 12, n.y + n.r - 9, 14, 10); g.fillStyle = "#ffd75a"; g.fillText(String(n.lv), n.x + n.r - 5, n.y + n.r - 1); }
      g.restore();
    }
    cv._fan = { nodes: nodes, pts: pts, cardOnly: cardOnly };
    if (!cv._wired) {
      cv._wired = true;
      var pick = function (ev) {
        var f = cv._fan, rect = cv.getBoundingClientRect(), x = (ev.clientX - rect.left) * cv.width / rect.width, y = (ev.clientY - rect.top) * cv.height / rect.height, j, m, best = null, bd = 1e9, d, def, cap = $("fan-cap");
        if (!f) return null;
        for (j = 0; j < f.nodes.length; j++) { m = f.nodes[j]; d = (m.x - x) * (m.x - x) + (m.y - y) * (m.y - y); if (d < bd && d < (m.r + 6) * (m.r + 6)) { bd = d; best = m; } }
        if (best && cap) {
          def = D.WEAPONS[best.id] || { name: best.id };
          cap.innerHTML = "<b>" + escTxt(def.name || best.id) + "</b> " + escTxt(def.summary || "") + "<br><i>" + escTxt(
            best.st === "have" ? (best.fork ? "Yours, Lv " + best.lv : "Your starter move") :
            best.st === "open" ? (f.cardOnly(best.id, 0) ? "Open now: take it from a level-up card" : (f.pts > 0 ? "Open now: tap again to take it" : "Open now: needs a skill point")) :
            (best.why || "")) + "</i>";
        }
        return best;
      };
      cv.addEventListener("pointermove", function (ev) { if (ev.pointerType !== "touch") pick(ev); });
      cv.addEventListener("click", function (ev) {
        var m = pick(ev), f = cv._fan;
        if (!m || m.st !== "open" || !(f.pts > 0) || f.cardOnly(m.id, 0)) { cv._armed = null; return; }
        if (cv._armed === m.id) { cv._armed = null; addSkill(m.id); } else { cv._armed = m.id; sfx("ui"); }
      });
    }
  }

  /* ---------- keeper level and stat points ----------
   * The keeper levels slowly off the same XP. Each level gives 10 points to
   * put into the partner's six stats. T (or the chip under the bars) opens
   * the panel; the game keeps running. Everything here resets with the run. */
  var statsUi = { open: false, sig: "", seen: 0 }, statArrowOn = false;
  /* points that arrived since the status window was last open */
  function statsUnseen() { return !!run && (run.statPoints || 0) > (statsUi.seen || 0) && !statsUi.open; }
  function statsActive() { return !!(run && !run.ended && D.KEEPER_LEVEL && D.RO && (state === "playing" || state === "paused" || state === "levelup")); }
  function toggleStats(force) {
    statsUi.open = force != null ? !!force : !statsUi.open;
    if (!statsActive()) statsUi.open = false;
    statsUi.sig = "";
    tickStats();
  }
  function addStat(stat, n) {
    if (!missionAuth || !run || !(run.statPoints > 0)) return;
    var res = missionAuth.act({ type: "stat.add", id: missionLocalId, stat: stat, n: n }) || { ok: false };
    if (!res.ok) return;
    applyMissionSnapshot(takeMissionSnapshot());
    sfx("ui");
    statsUi.sig = "";
    tickStats();
    updateHud();
  }
  function tickStats() {
    var chip = $("stats-chip"), panel = $("stats-panel"), RO = D.RO, on = statsActive() && !!RO;
    if (!chip || !panel || !RO) return;
    chip.hidden = !on || isEggForm(run.form);
    if (!on) { panel.hidden = true; statsUi.open = false; return; }
    /* 17z33 (Isaac): your Slimepod, on the character screen (slimepod.js) */
    if (!panel.hidden && D.slimepod && D.items) {
      var dvBox = $("stats-dv"), dvS = D.slimepod.summary(), dvSig = dvS.name + JSON.stringify(dvS.lines) + dvS.parts + "/" + dvS.sockets;
      if (dvBox && dvBox._sig !== dvSig) {
        dvBox._sig = dvSig;
        dvBox.innerHTML = "<canvas width='64' height='64'></canvas><div><b>" + escTxt(dvS.name) + "</b><small>" + dvS.parts + " part" + (dvS.parts === 1 ? "" : "s") + " in " + dvS.sockets + " sockets</small><span>" + (dvS.lines.length ? escTxt(dvS.lines.join("  ·  ")) : "No parts in yet") + "</span></div><button type='button' class='btn ghost' id='stats-dv-open'>Slimepod</button>";
        D.slimepod.paintMini(dvBox.querySelector("canvas"));
        $("stats-dv-open").addEventListener("click", function () { D.slimepod.open(); });
      }
    }
    var pts = run.statPoints || 0, lvl = run.keeperLevel || 1, at = run.attrs || RO.fresh(), bo = run.attrBonus || {}, i, id, html = "", sig, rows, btns, c, dv, cheapest = 99;
    for (i = 0; i < RO.ORDER.length; i++) if ((at[RO.ORDER[i]] || 1) < RO.CFG.cap) cheapest = Math.min(cheapest, RO.cost(at[RO.ORDER[i]] || 1));
    var canSpend = pts >= cheapest;
    $("stats-chip-text").textContent = (D.STAT_PICKS && D.STAT_PICKS.on) && !canSpend ? "Stats" + kh("stats") : "Base Lv " + lvl + (canSpend ? "" : "  \u00b7  Status" + kh("stats"));   /* Dec 4: stats come from level-up picks */
    $("stats-chip-badge").hidden = !canSpend;
    $("stats-chip-badge").textContent = pts + " pts" + kh("stats");
    chip.classList.toggle("has-points", canSpend);
    /* say so the first few times points arrive, and again if they sit unspent */
    if (canSpend && (pts > (statsUi.lastPts || 0) || run.time - (statsUi.nagAt || 0) > 60) && !statsUi.open) {
      if ((statsUi.nudges || 0) < 3 || pts <= (statsUi.lastPts || 0)) {
        showNoticeToast("You have " + pts + " stat points to spend.  " + (D.input.lastSource === "touch" ? "Tap the gold Base button." : D.input.lastSource === "gamepad" ? "Press R3." : "Press T, or click the gold Base button.")); noticeToastTimer = 4;
        statsUi.nudges = (statsUi.nudges || 0) + 1;
      }
      statsUi.nagAt = run.time;
    }
    statsUi.lastPts = pts;
    /* what the window has shown you is seen; spending brings the mark down with it */
    if (statsUi.open || pts < (statsUi.seen || 0)) statsUi.seen = pts;
    panel.hidden = !statsUi.open;
    if (!statsUi.open) return;
    $("stats-title").textContent = (D.STAT_PICKS && D.STAT_PICKS.on) ? "Your stats   \u00b7   Lv " + (run.level || 1) : "Base Lv " + lvl + "   \u00b7   Lv " + (run.level || 1);
    $("stats-xp-fill").style.width = Math.round(clamp((run.keeperXp || 0) / (run.keeperXpNext || 1), 0, 1) * 100) + "%";
    $("stats-points").textContent = (D.STAT_PICKS && D.STAT_PICKS.on) && !pts ? "Every level-up lets you raise one of a few stats (they change each time)." : "Status points: " + pts;
    /* 17z33: Classic-RPG-style. Left: each stat as your points + one green bonus, with +1 / +10. Right: the
     * picked stat in detail (where its bonus comes from, what one more point does) and every number it
     * makes, the ones it touches lit, with what they'd become. Click a stat's name to pick it. */
    var sel = statsUi.sel || "str", parts = run.attrParts || null, mm = run.moveMul || null;
    var hd = run.horde || null;
    sig = (hd ? hd.slots + "/" + hd.used + "/" + hd.next + "/" + hd.list.map(function (h) { return h[0] + ":" + Math.round(h[3] / 10); }).join(",") : "") + "|" + pts + "|" + lvl + "|" + sel + "|" + RO.ORDER.map(function (k) { return (at[k] || 1) + "+" + (bo[k] || 0); }).join(",") + "|" + (mm ? mm.join(",") : "") + "|" + JSON.stringify(parts || {});
    if (sig === statsUi.sig) return;
    statsUi.sig = sig;
    html += "<div class='stats-cols'><div class='stats-left'>";
    if (hd && D.HORDE) {
      /* Dec 1: the horde. Points buy slots instead of stats; a beaten slime fills them (small 1, bigger more) */
      html += "<div class='horde-box'><div class='horde-head'><span class='stat-name'>Horde<span class='stat-desc'>Wild slimes that follow and fight for you. Small ones take 1 slot, bigger ones more. Beat one with room free, walk up, press E.</span></span>" +
        "<span class='stat-val'>" + hd.used + "<small>/" + hd.slots + "</small></span>" +
        ((D.STAT_PICKS && D.STAT_PICKS.on) && !pts ? (hd.next != null ? "<button type='button' disabled title='A horde slot sometimes comes up in your level-up picks'>From level-ups</button>" : "<button type='button' disabled>Full</button>") : hd.next != null ? "<button type='button' data-horde='slot'" + (pts < hd.next ? " disabled" : "") + " title='Costs " + hd.next + " status points'>+1 slot <small>(" + hd.next + ")</small></button>" : "<button type='button' disabled>Full</button>") + "</div>";
      if (hd.list.length) {
        html += "<div class='horde-list'>";
        for (i = 0; i < hd.list.length; i++) html += "<div class='horde-one'><span>" + rankEsc(kindName(hd.list[i][1])) + " <small>" + hd.list[i][2] + " slot" + (hd.list[i][2] > 1 ? "s" : "") + " \u00b7 " + hd.list[i][3] + "% health</small></span><button type='button' data-horde='release' data-eid='" + hd.list[i][0] + "' title='Send it off and free its room'>Let go</button></div>";
        html += "</div>";
      } else html += "<div class='horde-none'>" + (hd.slots ? "Nobody yet. Beat a wild slime no higher in rank than your slime." : ((D.STAT_PICKS && D.STAT_PICKS.on) ? "A horde slot sometimes comes up in your level-up picks." : "Buy a slot to start a horde.")) + "</div>";
      html += "</div>";
    }
    for (i = 0; i < RO.ORDER.length; i++) {
      id = RO.ORDER[i]; c = RO.cost(at[id] || 1);
      html += "<div class='stat-row" + (id === sel ? " is-sel" : "") + "' data-sel='" + id + "'><span class='stat-name'>" + RO.NAMES[id] + "<span class='stat-desc'>" + RO.TEXT[id] + "</span></span>" +
        "<span class='stat-val'>" + (at[id] || 1) + (bo[id] ? "<i>+" + bo[id] + "</i>" : "") + "</span>" +
        ((D.STAT_PICKS && D.STAT_PICKS.on) && !pts ? "<i></i><i></i></div>" : "") + ((D.STAT_PICKS && D.STAT_PICKS.on) && !pts ? "" : "<button type='button' data-stat='" + id + "' data-n='1'" + (pts < c || (at[id] || 1) >= RO.CFG.cap ? " disabled" : "") + " title='Costs " + c + "'>+1 <small>(" + c + ")</small></button>" +
        "<button type='button' data-stat='" + id + "' data-n='10'" + (pts < c || (at[id] || 1) >= RO.CFG.cap ? " disabled" : "") + " title='Raise up to ten times'>+10</button></div>");
    }
    html += "<div class='stats-legend'>White: points you put in. <i>Green</i>: bonus from levelling and morphing. Click a stat to see what it does.</div></div>";
    /* the detail sheet */
    var eff = RO.plus(at, bo), nxt = RO.plus(at, bo), FL = function (x) { return Math.round(x * 10) / 10; };
    nxt[sel] = (nxt[sel] || 0) + 1;
    dv = RO.derive(eff, lvl);
    var dv2 = RO.derive(nxt, lvl);
    var LINES = [
      ["Physical damage", function (d) { return "x" + d.physMul.toFixed(2); }, ["str", "dex", "luk"], function (d) { return "ATK " + d.atk; }],
      ["Special damage", function (d) { return "x" + d.specMul.toFixed(2); }, ["int"], function (d) { return "MATK " + d.matkMin + "~" + d.matkMax; }],
      ["Attack speed", function (d) { return "+" + Math.round((1 / d.delayMul - 1) * 100) + "%"; }, ["agi", "dex"], function () { return "physical moves"; }],
      ["Cast speed", function (d) { return "+" + Math.round((1 / d.castMul - 1) * 100) + "%"; }, ["int", "dex"], function () { return "special moves"; }],
      ["Critical chance", function (d) { return FL(d.crit) + "%"; }, ["luk"], function () { return "x" + RO.CFG.CRIT_MUL + " damage, ignores Flee"; }],
      ["Lucky dodge", function (d) { return FL(d.perfectDodge) + "%"; }, ["luk"], function () { return "a hit that misses outright"; }],
      ["Hit", function (d) { return d.hit; }, ["dex"], function () { return "accuracy"; }],
      ["Flee", function (d) { return d.flee; }, ["agi"], function () { return "dodging"; }],
      ["Max HP", function (d) { return "+" + Math.round((d.hpMul - 1) * 100) + "%"; }, ["vit"], function () { return "slime's health"; }],
      ["Defence", function (d) { return "-" + FL(d.softDef); }, ["vit"], function () { return "off every hit"; }]
    ];
    var B = parts || null, srcs = [];
    if (B) {
      if (B.evo && B.evo[sel]) srcs.push("<b>+" + B.evo[sel] + "</b> from morphing");
      if (B.level && B.level[sel]) srcs.push("<b>+" + B.level[sel] + "</b> from levelling up");
      if (B.item && B.item[sel]) srcs.push("<b>+" + B.item[sel] + "</b> from a one-run item");
      if (B.blood && B.blood[sel]) srcs.push("<b>+" + B.blood[sel] + "</b> from its bloodline");
    }
    html += "<div class='stats-right'><div class='sd-head'>" + RO.NAMES[sel] + " <b>" + (at[sel] || 1) + "</b>" + (bo[sel] ? "<i>+" + bo[sel] + "</i>" : "") + "</div>" +
      "<div class='sd-text'>" + RO.TEXT[sel] + "</div>" +
      "<div class='sd-src'>" + (srcs.length ? srcs.join("<br>") : "No bonus yet.") + "</div>" +
      "<div class='sd-sub'>Your numbers  <span>(lit: what " + RO.NAMES[sel] + " changes, and what one more point makes it)</span></div><div class='sd-list'>";
    for (i = 0; i < LINES.length; i++) {
      var L = LINES[i], lit = L[2].indexOf(sel) >= 0, a1 = L[1](dv), a2 = L[1](dv2);
      html += "<div class='sd-line" + (lit ? " is-lit" : "") + "'><span>" + L[0] + " <small>" + L[3](dv) + "</small></span><b>" + a1 + (lit && a2 !== a1 ? " <em>\u2192 " + a2 + "</em>" : "") + "</b></div>";
    }
    if (mm) {
      html += "<div class='sd-line sd-speed'><span>Slime run speed <small>" + (mm[2] ? "track training +" + mm[2] + "%" : "train on the Running Track") + "</small></span><b>" + (mm[0] >= 100 ? "+" : "") + (mm[0] - 100) + "%</b></div>" +
        "<div class='sd-line sd-speed'><span>Pickup range <small>Surge Mantle picks, corn, Magnet Bell, Lab Scan Range</small></span><b>" + Math.round(((D.PACING && D.PACING.magnetRadius) || 50) * (mm[4] || 100) / 100) + " px</b></div>" +
        "<div class='sd-line sd-speed'><span>Your run speed <small>" + (mm[3] ? "Sprint Boots Lv " + mm[3] : "Sprint Boots at Old Glop's stall") + "</small></span><b>" + (mm[1] >= 100 ? "+" : "") + (mm[1] - 100) + "%</b></div>";
    }
    html += "</div></div></div>";
    (function () {
      var EL = D.ELEMENTS, el = EL && EL.elementOf(run.form), at2 = EL && EL.attributeOf(run.form), nm;
      if (!el) return;
      nm = function (k) { return "<b style='color:" + EL.COLORS[k] + "'>" + EL.NAMES[k] + "</b>"; };
      html += "<div class='stat-derived stat-element'><span>Element " + nm(el) + (at2 && EL.ATTR_BEATS[at2] ? " &middot; <b>" + at2 + "</b>" : "") + "</span>" +
        "<span>Strong vs " + EL.BEATS[el].map(nm).join(", ") + "</span>" +
        "<span>Weak to " + EL.weakTo(el).map(nm).join(", ") + "</span>" +
        (at2 && EL.ATTR_BEATS[at2] ? "<span>" + at2 + " beats <b>" + EL.ATTR_BEATS[at2] + "</b></span>" : "") + "</div>";
    })();
    rows = $("stats-rows");
    rows.innerHTML = html;
    btns = rows.querySelectorAll("button[data-horde]");
    for (i = 0; i < btns.length; i++) btns[i].addEventListener("click", function (ev) { hordeAct(this.getAttribute("data-horde") === "slot" ? "horde.slot" : "horde.release", +this.getAttribute("data-eid") || 0); ev.preventDefault(); ev.stopPropagation(); });
    btns = rows.querySelectorAll("button[data-stat]");
    for (i = 0; i < btns.length; i++) btns[i].addEventListener("click", function (ev) { addStat(this.getAttribute("data-stat"), +this.getAttribute("data-n")); ev.preventDefault(); ev.stopPropagation(); });
    var srow = rows.querySelectorAll(".stat-row[data-sel]");
    for (i = 0; i < srow.length; i++) srow[i].addEventListener("click", function () { statsUi.sel = this.getAttribute("data-sel"); statsUi.sig = ""; tickStats(); });
  }

  /* ---------- morph prompt ----------
   * When a morph is ready the partner asks first. Morph now for
   * the jump in health, attack and speed, or say "not yet": it keeps
   * levelling as it is, earns one small random perk, and asks again five
   * levels later. The game does not pause for it. */
  /* the key for an action on the device in hand: " [K]", " [View]", or nothing on touch */
  function kh(action) { return D.input && D.input.hint ? D.input.hint(action) : ""; }
  function evoOfferShown() { return !!(run && !run.ended && run.evoOffer && state === "playing" && !run.downed && !isEggForm(run.form)); }
  function tickEvoOffer(dt) {
    var box = $("evo-offer"), on = evoOfferShown(), nm;
    if (box) {
      if (on && box.hidden) {
        nm = (D.SPECIES[run.form] && D.SPECIES[run.form].name) || "Your slime";
        $("evo-offer-title").textContent = nm + " is ready to morph!";
        $("evo-offer-sub").textContent = "Morph now for more health, attack and speed. Or wait: a small bonus now, and it asks again in " + ((D.EVO_HOLD && D.EVO_HOLD.everyLevels) || 5) + " levels.";
      }
      box.hidden = !on;
    }
    if (evoBoostNote && state === "playing") {
      evoBoostNote.t -= dt || 0;
      if (evoBoostNote.t <= 0) { showNoticeToast((evoLuckyNote ? "A lucky twist!  " : "") + evoBoostNote.text); evoLuckyNote = false; noticeToastTimer = 4; addFloat(run.mx, run.my - 46, "Power up!", "#ffe27a"); evoBoostNote = null; }
    }
  }
  /* ---- the Clear Slime picks its element (data.js CLEAR; progression.js element.pick) ---- */
  var ELEM_COL = { fire: "#f0621c", water: "#3f8cf0", ice: "#b4dcf8", wind: "#dfe27a", earth: "#a9a455", lightning: "#9b45ff", light: "#fff1b8", dark: "#4a2f72", poison: "#93c021" };
  function elemOfferShown() { return !!(run && !run.ended && state === "playing" && !run.downed && ((run.elemOffer && D.CLEAR && run.form === D.CLEAR.form) || run.branchOffer)); }
  ELEM_COL.magma = "#ff5a10";
  function elName(x) { return ((D.CLEAR && D.CLEAR.names) || {})[x] || x; }
  function elSays(x) { var s = D.ELEMENT_STATS && D.ELEMENT_STATS[x], t = s && s.says ? s.says : ""; return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; }
  /* Dec 2: the element split at the Baron morph (data.js BRANCH): two buttons, stay or turn */
  function tickBranchBox(box) {
    var o = run.branchOffer, row, dv = (D.BRANCH && D.BRANCH.devoted) || {}, b, k, opts;
    if (box._branchN === o.n && !box.hidden) return;
    box._branchN = o.n; box._mode = "branch";
    $("elem-offer-title").textContent = "Your slime is ready to grow";
    $("elem-offer-sub").textContent = "Double down on " + elName(o.from) + " and grow stronger, or turn into " + elName(o.to) + ". This cannot be undone.";
    row = $("elem-offer-row"); row.innerHTML = ""; row.classList.add("is-branch");
    opts = [["stay", "Stay " + elName(o.from), elSays(o.from) + ". Doubling down: +" + Math.round(((dv.damage || 1) - 1) * 100) + "% damage and health.", o.from, o.stay],
            ["go", "Become " + elName(o.to), elSays(o.to) + ".", o.to, o.go]];
    for (k = 0; k < 2; k++) {
      b = document.createElement("button"); b.type = "button";
      b.innerHTML = "<kbd>" + (k + 1) + "</kbd> <b>" + escTxt(opts[k][1]) + "</b><small>" + escTxt(formNameSafe(opts[k][4])) + "</small><span>" + escTxt(opts[k][2]) + "</span>";
      b.style.borderColor = ELEM_COL[opts[k][3]] || "#8fa0c0"; b.style.boxShadow = "inset 0 -4px 0 " + (ELEM_COL[opts[k][3]] || "#8fa0c0");
      b.addEventListener("click", (function (c) { return function () { pickBranch(c); }; })(opts[k][0]));
      row.appendChild(b);
    }
  }
  function pickBranch(choice) {
    if (!run || !run.branchOffer || !missionAuth) return false;
    var res = missionAuth.act({ type: "branch.pick", id: missionLocalId, choice: choice }) || { ok: false };
    if (res.ok) { run.branchOffer = null; if ($("elem-offer")) $("elem-offer").hidden = true; }
    sfx("ui");
    return !!res.ok;
  }
  D.debugBranch = pickBranch;
  function tickElemOffer() {
    var box = $("elem-offer"), on = elemOfferShown(), row, C = D.CLEAR, i, b, els;
    if (!box) return;
    if (on && run.branchOffer) { tickBranchBox(box); box.hidden = false; return; }
    if (on && box._mode === "branch") { box._mode = null; box.hidden = true; $("elem-offer-row").classList.remove("is-branch"); }
    if (on && box.hidden) {
      /* Dec 4: only the elements it has soaked up (data.js CLEAR.soak); "Not now" keeps them, Z brings them back */
      els = (run.elemOffer && run.elemOffer.els) || (C && C.elements) || [];
      var fresh = run.elemOffer && run.elemOffer.fresh, late = run.elemOffer && run.elemOffer.late;
      $("elem-offer-title").textContent = fresh ? "Your slime has soaked up enough " + ((C.names && C.names[fresh]) || fresh) + "!" : (late ? "Time to choose your element" : "Choose your element");
      $("elem-offer-sub").textContent = (els.length > 1 ? "It can become any of these. " : "It can become this now. ") + "It grows into a slime of that element and gets " + ((C && C.bonusPoints) || 0) + " bonus stat picks. Or say not now: keep soaking up other slimes, and press Z any time to choose. This cannot be undone.";
      if ($("elem-offer-later")) $("elem-offer-later").hidden = !(C && C.soak);
      if (run.elemOffer && run.elemOffer.siege) {          /* Dec 4: Night Siege picks up front: no soaking, no "not now" */
        $("elem-offer-title").textContent = "Pick your element for the Siege";
        $("elem-offer-sub").textContent = "No soaking up slimes out here: choose now. Your slime grows into a slime of that element, and your castle is built of it. You also get " + ((C && C.bonusPoints) || 0) + " bonus stat picks.";
        if ($("elem-offer-later")) $("elem-offer-later").hidden = true;
      }
      row = $("elem-offer-row"); row.innerHTML = "";
      for (i = 0; i < els.length; i++) {
        b = document.createElement("button"); b.type = "button"; b.dataset.el = els[i];
        b.innerHTML = "<kbd>" + (i + 1) + "</kbd> " + ((C.names && C.names[els[i]]) || els[i]);
        b.style.borderColor = ELEM_COL[els[i]] || "#8fa0c0"; b.style.boxShadow = "inset 0 -4px 0 " + (ELEM_COL[els[i]] || "#8fa0c0");
        b.addEventListener("click", (function (x) { return function () { pickElement(x); }; })(els[i]));
        row.appendChild(b);
      }
    }
    box.hidden = !on;
  }
  /* Dec 4: not now (it stays earned) and Z (the choice again), and the soak meter on the HUD */
  function declineElement() {
    if (!missionAuth || !run) return;
    missionAuth.act({ type: "element.decline", id: missionLocalId });
    run.elemOffer = null; if ($("elem-offer")) $("elem-offer").hidden = true;
    showNoticeToast("Keep soaking. Press Z when you want to choose your element.");
    sfx("ui");
  }
  function openElementMenu() {
    var C = D.CLEAR;
    if (!run || run.ended || state !== "playing" || !C || run.form !== C.form || !missionAuth) return;
    if (!(run.elemCan && run.elemCan.length)) { showNoticeToast("Nothing soaked up yet: knock out " + ((C.soak && C.soak.need) || 10) + " slimes of one element to become it."); return; }
    var res = missionAuth.act({ type: "element.menu", id: missionLocalId }) || {};
    if (res.ok) { run.elemOffer = { els: res.els || run.elemCan.slice() }; if ($("elem-offer")) $("elem-offer").hidden = true; }
    sfx("ui");
  }
  var SOAK_COL = { fire: "#ff7a2a", water: "#3fa8ff", earth: "#9a7a3a", wind: "#7ae0c0", light: "#ffe27a" };
  function tickSoakChip() {
    var chip = $("soak-chip"), C = D.CLEAR, so = run && run.soak, on = !!(run && C && C.soak && run.form === C.form && !run.ended && run.mode !== "siege"), k, h = "", need, n;
    if (!chip) return;
    chip.hidden = !on;
    if (!on) return;
    need = C.soak.need || 10;
    for (k in so || {}) { n = so[k]; h += "<b style='color:" + (SOAK_COL[k] || "#fff") + "'>" + ((C.names && C.names[k]) || k) + " " + Math.min(n, need) + "/" + need + (n >= need ? " ✓" : "") + "</b> "; }
    $("soak-chip-text").innerHTML = h ? "Soaked: " + h + ((run.elemCan && run.elemCan.length) ? kh("elem") : "") : "Clear: knock out slimes to soak up their element";
  }
  function pickElement(elx) {
    if (!elemOfferShown() || !missionAuth) return false;
    var res = missionAuth.act({ type: "element.pick", id: missionLocalId, el: elx }) || { ok: false };
    if (res.ok) { run.elemOffer = null; if ($("elem-offer")) $("elem-offer").hidden = true; }
    sfx("ui");
    return !!res.ok;
  }
  D.debugElement = function (elx) { return pickElement(elx); };
  /* does this run start as the Clear Slime? (not Versus or Duel, which start grown; not a Hatchery slime) */
  function clearStart(mode) { var C = D.CLEAR; return !!(C && C.on && D.SPECIES[C.egg] && !(C.notModes || {})[mode || selectedMode]); }
  function answerEvoOffer(yes) {
    if (!evoOfferShown() || !missionAuth) return false;
    var res = missionAuth.act({ type: yes ? "evolve" : "evolve.hold", id: missionLocalId }) || { ok: false };
    run.evoOffer = null;
    if ($("evo-offer")) $("evo-offer").hidden = true;
    if (yes && !res.ok && res.reason === "not-ready") showNoticeToast("It is not ready any more. It will ask again when it is.");
    sfx("ui");
    return !!res.ok;
  }
  /* ---------- Merge morph (js/dna.js) ----------
   * J near a teammate whose partner is the other half asks them; they get
   * a prompt. Each keeper picks their own result. The game does not pause. */
  var dnaBox = null;   /* { mode: "pick" | "answer", options, t, from } */
  function spName(id) { return (D.SPECIES[id] && D.SPECIES[id].name) || id; }
  function allyPassiveText(fam) { var A = D.ALLY && D.ALLY.passives && D.ALLY.passives[fam]; return A ? A.label : "none"; }
  function dnaMate() {
    var DNA = D.DNA, o, i, best = null, bd = 1e15, d;
    if (!DNA || !run || run.ended || state !== "playing" || run.downed || isEggForm(run.form)) return null;
    for (i = 0; i < (run.others || []).length; i++) {
      o = run.others[i];
      if (o.downed || o.faint > 0 || !DNA.find(run.form, o.form)) continue;
      d = (o.mx - run.mx) * (o.mx - run.mx) + (o.my - run.my) * (o.my - run.my);
      if (d <= DNA.CFG.range * DNA.CFG.range && d < bd) { bd = d; best = o; }
    }
    /* nobody to pair with: your own caught ally, if it is the other half */
    if (!best && run.ally && run.ally.hp > 0 && DNA.find(run.form, run.ally.form)) best = { form: run.ally.form, ally: true };
    return best;
  }
  function dnaClose() { dnaBox = null; if ($("dna-box")) $("dna-box").hidden = true; }
  function dnaSend(intent) { intent.id = missionLocalId; return missionAuth ? (missionAuth.act(intent) || { ok: false }) : { ok: false }; }
  function dnaPick(i) {
    if (!dnaBox) return;
    var to = dnaBox.options[i], mode = dnaBox.mode;
    if (i >= 0 && !to) return;
    dnaClose();
    sfx("ui");
    if (mode === "pick") { if (i >= 0) dnaSend({ type: "dna.ask", to: to }); }
    else dnaSend({ type: "dna.answer", ok: i >= 0, to: to || "" });
  }
  function dnaOpen(mode, options, title, sub, t) {
    var box = $("dna-box"), row = $("dna-row"), i, b;
    if (!box || !row) return;
    dnaBox = { mode: mode, options: options, t: t || 0 };
    $("dna-title").textContent = title; $("dna-sub").textContent = sub;
    row.innerHTML = "";
    for (i = 0; i < options.length; i++) {
      b = document.createElement("button"); b.type = "button";
      b.innerHTML = "<kbd>" + (i + 1) + "</kbd>" + spName(options[i]);
      (function (k) { b.addEventListener("click", function () { dnaPick(k); }); })(i);
      row.appendChild(b);
    }
    b = document.createElement("button"); b.type = "button"; b.className = "no";
    b.innerHTML = "<kbd>N</kbd>" + (mode === "pick" ? "Cancel" : "Not now");
    b.addEventListener("click", function () { dnaPick(-1); });
    row.appendChild(b);
    box.hidden = false;
  }
  function dnaAsk() {
    var mate = dnaMate(), pair, opts;
    if (!mate || dnaBox) return;
    pair = D.DNA.find(run.form, mate.form); opts = D.DNA.results(pair);
    if (opts.length > 1) dnaOpen("pick", opts, "Merge morph", "Pick the form your " + spName(run.form) + " becomes. " + (mate.ally ? "Your ally joins it for good and you keep its passive." : "Your teammate picks their own."), 0);
    else { sfx("ui"); dnaSend({ type: "dna.ask", to: opts[0] }); }
  }
  function dnaEvent(e) {
    var who, g;
    if (e.type === "dna.offer") {
      who = (D.online && D.online.playerName && D.online.playerName(e.from)) || "A teammate";
      dnaOpen("answer", e.options || [], who + " wants to Merge morph!", "Their " + spName(e.fromForm) + " and your " + spName(run.form) + ". Pick the form yours becomes, or say not now.", e.time || 15);
      sfx("level");
    } else if (e.type === "dna.asked") {
      showNoticeToast("Asked to Merge morph. Waiting for their answer...");
    } else if (e.type === "dna.fail") {
      if (dnaBox && dnaBox.mode === "answer") dnaClose();
      g = e.why === "gate" ? ((e.mine ? "Your slime needs" : "Their slime needs") + " Lv " + e.level + " and " + e.minutes + " minutes in this form first.")
        : e.why === "declined" ? "They said not now."
        : e.why === "timeout" ? "The Merge morph request ran out."
        : e.why === "far" ? "Too far apart to Merge morph."
        : e.why === "nobody" ? "No matching slime close enough."
        : "The Merge morph fell through.";
      showNoticeToast(g);
    } else if (e.type === "dna.done") {
      dnaClose();
      showNoticeToast("Merge morph!  " + spName(e.from) + " became " + spName(e.to) + ".  If it is knocked down it drops back.");
      addFloat(run.mx, run.my - 52, "Merge morph!", "#8fe0ff"); burst(run.mx, run.my - 8, "#8fe0ff", 26, 240);
    } else if (e.type === "dna.revert") {
      showNoticeToast("The DNA form came apart: back to " + spName(e.to) + ".");
    }
  }
  function tickDna(dt) {
    var hint = $("dna-hint"), mate = dnaBox ? null : dnaMate();
    if (dnaBox && dnaBox.t > 0) { dnaBox.t -= dt || 0; if (dnaBox.t <= 0) dnaClose(); }
    if (dnaBox && (state !== "playing" || !run || run.ended)) dnaClose();
    if (hint) {
      if (mate) { hint.innerHTML = "<kbd>E</kbd>Merge morph with " + (mate.ally ? "your ally " : "") + spName(mate.form); hint.hidden = false; }
      else hint.hidden = true;
    }
  }
  /* ---------- warp burst (data.js BURST) ----------
   * The chip under the bars fills as the meter does. R (or a tap) spends it. */
  /* shinies: a line when it happens, and a twinkle on any shiny partner */
  /* a pylon's chest (17z33, Isaac): bronze, silver or gold, standing at the pylon's foot until someone opens it
   * with E (spire-sim.js). Drawn like the data caches, with a soft glow in its grade's colour. */
  var CHEST_COL = { bronze: "#d8925a", silver: "#d8e4f4", gold: "#ffd23a" };
  function chestInReach() {
    var L = run && run.spireChests, R = ((D.TERRAIN && D.TERRAIN.useRadius) || 78) + 30, i, c, best = null, bd = R * R, d;
    for (i = 0; i < (L || []).length; i++) { c = L[i]; d = dist2(run.x, run.y, c[2], c[3]); if (d <= bd) { bd = d; best = c; } }
    return best;
  }
  function tryOpenChest() {
    var c = chestInReach(), res;
    if (!c || !missionAuth) return false;
    res = missionAuth.act({ type: "chest.open", id: missionLocalId, spot: c[0] }) || {};
    if (!res.ok && !res.pending && res.reason) addFloat(run.x, run.y - 40, res.reason, "#ffd36a");
    if (res.ok) applyMissionSnapshot(takeMissionSnapshot());
    return !!(res.ok || res.pending);
  }
  function drawSpireChest(c, near) {
    var x = c[2], y = c[3], tier = c[1], col = CHEST_COL[tier] || "#d8925a", t = run.time || 0, lab, gy;
    ctx.save();
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = (tier === "gold" ? 0.3 : 0.2) + 0.1 * Math.sin(t * 3 + x); ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x, y - 8, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (D.sprites.drawProp) D.sprites.drawProp(ctx, "chest_" + tier, x, y);
    if (Math.sin(t * 5 + x) > 0.75) { ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(x + 7), Math.round(y - 28), 1, 5); ctx.fillRect(Math.round(x + 5), Math.round(y - 26), 5, 1); }
    /* always says which grade it is in words, so the colour isn't the only clue */
    lab = (near ? (kh("interact") ? kh("interact").slice(1) + " " : "E ") + "Open the " : "") + tier.charAt(0).toUpperCase() + tier.slice(1) + " chest";
    ctx.save();
    ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(8,10,24,0.9)"; ctx.fillStyle = near ? col : "rgba(240,236,248,0.85)";
    gy = y - (tier === "gold" ? 40 : 36);
    ctx.strokeText(lab, x, gy); ctx.fillText(lab, x, gy);
    ctx.restore();
  }
  var shinyNote = null, shinyTw = 0;
  /* the shiny moment (17z33): on this screen only. Three seconds of big golden letters and sparkles; nothing can
   * hurt you or your partner meanwhile (shiny.guard), and playing alone the game holds still for it. */
  var shinyMo = null;
  function shinyMoment(n) {
    var box = $("shiny-moment"), i, h = "", word = "SHINY!", sec = (D.SHINY && D.SHINY.guardSec) || 3.2;
    if (missionAuth) { try { missionAuth.act({ type: "shiny.guard", id: missionLocalId }); } catch (e) {} }
    if (!online() && missionAuth && missionAuth.setLocalPause) missionAuth.setLocalPause(true);
    if (!box) { box = document.createElement("div"); box.id = "shiny-moment"; ($("app") || document.body).appendChild(box); }
    for (i = 0; i < word.length; i++) h += "<span style='animation-delay:" + (i * 0.07).toFixed(2) + "s," + (0.5 + i * 0.07).toFixed(2) + "s'>" + word.charAt(i) + "</span>";
    var sp = ""; for (i = 0; i < 26; i++) sp += "<i style='left:" + (8 + Math.random() * 84).toFixed(1) + "%;top:" + (16 + Math.random() * 62).toFixed(1) + "%;animation-delay:" + (Math.random() * 1.6).toFixed(2) + "s;--s:" + (0.6 + Math.random() * 1.1).toFixed(2) + "'></i>";
    box.innerHTML = "<div class='sm-rays'></div><div class='sm-spark'>" + sp + "</div><div class='sm-word'>" + h + "</div>" +
      "<div class='sm-sub'>" + (n.hatched ? "It hatched shiny! " : "") + String(spName(n.form)).replace(/[<>&]/g, "") + " is one in a thousand: " + (n.boost || 2.5) + "% stronger in everything, for good.</div>";
    box.className = "is-on";
    sfx("level"); setTimeout(function () { sfx("base"); }, 350);
    burst(run.mx, run.my - 10, "#ffffff", 30, 280); burst(run.mx, run.my - 10, "#ffe27a", 26, 220); burst(run.mx, run.my - 10, "#ff8ad0", 16, 180);
    shinyMo = { t: sec };
  }
  function tickShinyMoment(rawDt) {
    if (!shinyMo) return;
    shinyMo.t -= rawDt || 0;
    if (shinyMo.t <= 0) {
      shinyMo = null;
      var box = $("shiny-moment"); if (box) box.className = "";
      if (missionAuth && missionAuth.setLocalPause) missionAuth.setLocalPause(state === "paused" && !online());
    }
  }
  function tickShiny(dt) {
    var i, o;
    if (shinyNote && state === "playing") {
      shinyNote.t -= dt || 0;
      if (shinyNote.t <= 0) {
        shinyMoment(shinyNote);
        shinyNote = null;
      }
    }
    if (state !== "playing" || !run || run.ended) return;
    shinyTw -= dt || 0;
    if (shinyTw > 0) return;
    shinyTw = 0.22;
    function tw(x, y) { addParticle(x + (Math.random() - 0.5) * 34, y - 6 - Math.random() * 34, 0, -14, Math.random() < 0.5 ? "#ffffff" : "#ffe27a", 0.5, 3, "pixel", false, 0); }
    if (run.shiny && !isEggForm(run.form) && !(run.faint > 0)) tw(run.mx, run.my);
    for (i = 0; i < (run.others || []).length; i++) { o = run.others[i]; if (o.shiny) tw(o.mx, o.my); }
  }
  var burstUi = { pre: null, glow: 0 };
  /* Every burst wears its slime's element: gold rays for the holy ones,
   * purple gears for machines, flames, ice shards, leaves, wisps... */
  var BURST_LOOK = {
    holy:    { col: "#ffe27a", col2: "#ffffff", shape: "ray" },
    machine: { col: "#b060ff", col2: "#e8d0ff", shape: "gear" },
    fire:    { col: "#ff7a1a", col2: "#ffd24a", shape: "flame" },
    ice:     { col: "#8ad8ff", col2: "#ffffff", shape: "shard" },
    water:   { col: "#4aa7ff", col2: "#c8f0ff", shape: "ripple" },
    dark:    { col: "#a050e0", col2: "#e0b8ff", shape: "wisp" },
    nature:  { col: "#7ae04a", col2: "#e8ffb0", shape: "leaf" },
    wind:    { col: "#8fe0d0", col2: "#ffffff", shape: "streak" },
    beast:   { col: "#ffb060", col2: "#fff0d0", shape: "slash" },
    slime:   { col: "#a8c83a", col2: "#e8f08a", shape: "blob" }
  };
  function burstLook(family) { return BURST_LOOK[family] || BURST_LOOK.fire; }
  function burstSparks(x, y, form) {
    var fam = D.moveFamilyOf ? D.moveFamilyOf(form) : "fire", L = burstLook(fam), pool = (D.burstPool || D.movePool) ? (D.burstPool || D.movePool)(form) : null;
    burst(x + (Math.random() - 0.5) * 24, y - 12, Math.random() < 0.6 ? L.col : L.col2, 2, 130);
    /* the element's own drops (embers, glitter, leaves...) from the attack effects */
    if (D.attackFx && pool && pool.primary && !reducedFx) D.attackFx.event({ type: "fx", k: "tick", w: pool.primary, x: x + (Math.random() - 0.5) * 30, y: y - 6 - Math.random() * 20 });
  }
  /* drawn under the partner while it bursts */
  function drawBurstAura(ctx, x, y, form, style, t) {
    var fam = D.moveFamilyOf ? D.moveFamilyOf(form) : "fire", L = burstLook(fam), i, a, r, n, k, G;
    function sq(px, py, s, col, rot) {
      ctx.save(); ctx.translate(px, py); if (rot) ctx.rotate(rot);
      ctx.fillStyle = col; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.restore();
    }
    function bar(ang, r0, len, w, col) {
      ctx.save(); ctx.translate(x, y - 8); ctx.rotate(ang);
      ctx.fillStyle = col; ctx.fillRect(r0, -w / 2, len, w); ctx.restore();
    }
    ctx.save();
    /* footing: a turning ring of pixels in the element's colour */
    n = 14; r = 30 + Math.sin(t * 8) * 2;
    for (i = 0; i < n; i++) { a = t * 2.2 + (Math.PI * 2 * i) / n; sq(x + Math.cos(a) * r, y + 2 + Math.sin(a) * r * 0.42, 4, i % 2 ? L.col : L.col2); }
    if (L.shape === "ray") {
      ctx.globalAlpha = 0.55;
      for (i = 0; i < 10; i++) bar(t * 0.9 + (Math.PI * 2 * i) / 10, 16, 22 + 12 * Math.sin(t * 7 + i * 1.7), i % 2 ? 3 : 5, i % 2 ? L.col2 : L.col);
      ctx.globalAlpha = 1;
      for (i = 0; i < 4; i++) { k = (t * 0.6 + i * 0.25) % 1; sq(x - 30 + i * 20 + Math.sin(t * 3 + i) * 6, y - 60 + k * 50, 4, L.col2, k * 3); }   /* drifting feathers */
    } else if (L.shape === "gear") {
      for (k = 0; k < 2; k++) {
        r = k ? 20 : 36; n = k ? 6 : 9;
        for (i = 0; i < n; i++) { a = (k ? -1.8 : 1.2) * t + (Math.PI * 2 * i) / n; sq(x + Math.cos(a) * r, y - 8 + Math.sin(a) * r, k ? 6 : 8, k ? L.col2 : L.col, a); }
        for (i = 0; i < n * 2; i++) { a = (k ? -1.8 : 1.2) * t + (Math.PI * i) / n; sq(x + Math.cos(a) * (r - 6), y - 8 + Math.sin(a) * (r - 6), 3, "#3a1a5a"); }
      }
    } else if (L.shape === "flame") {
      for (i = 0; i < 9; i++) { a = -Math.PI * (0.08 + 0.84 * i / 8); k = 10 + 9 * Math.abs(Math.sin(t * 11 + i * 2.3)); bar(a, 20, k, 6, i % 2 ? L.col : L.col2); bar(a, 20 + k, k * 0.5, 3, "#fff6c8"); }
    } else if (L.shape === "shard") {
      for (i = 0; i < 6; i++) { a = -t * 1.6 + (Math.PI * 2 * i) / 6; sq(x + Math.cos(a) * 34, y - 10 + Math.sin(a) * 20 + Math.sin(t * 5 + i) * 3, 8, i % 2 ? L.col : L.col2, Math.PI / 4); }
    } else if (L.shape === "ripple") {
      for (k = 0; k < 2; k++) { r = 14 + ((t * 44 + k * 22) % 44); ctx.globalAlpha = 1 - (r - 14) / 44; for (i = 0; i < 16; i++) { a = (Math.PI * 2 * i) / 16; sq(x + Math.cos(a) * r, y + 2 + Math.sin(a) * r * 0.45, 4, k ? L.col2 : L.col); } }
      ctx.globalAlpha = 1;
    } else if (L.shape === "wisp") {
      for (i = 0; i < 6; i++) { a = (i % 2 ? -2.6 : 2.1) * t + i * 1.05; r = 22 + (i % 3) * 8; sq(x + Math.cos(a) * r, y - 12 + Math.sin(a) * r * 0.7, 7, i % 2 ? "#2a0f44" : L.col); sq(x + Math.cos(a - 0.35) * r, y - 12 + Math.sin(a - 0.35) * r * 0.7, 4, L.col2); }
    } else if (L.shape === "leaf") {
      for (i = 0; i < 7; i++) { a = t * 3.4 + (Math.PI * 2 * i) / 7; sq(x + Math.cos(a) * 32, y - 10 + Math.sin(a * 1.0) * 16 + Math.sin(t * 6 + i) * 4, i % 2 ? 6 : 4, i % 2 ? L.col : L.col2, a * 2); }
    } else if (L.shape === "streak") {
      for (k = 0; k < 3; k++) for (i = 0; i < 6; i++) { a = t * 6 + k * 2.1 + i * 0.13; sq(x + Math.cos(a) * (26 + k * 6), y - 10 + Math.sin(a) * (14 + k * 4), 5 - i * 0.6, i ? L.col : L.col2); }
    } else if (L.shape === "slash") {
      k = Math.floor(t * 9);
      for (i = 0; i < 3; i++) { a = ((k * 2.39996 + i * 0.5) % (Math.PI * 2)); bar(a, 14, 26, 3, i === 1 ? L.col2 : L.col); }
    } else {
      for (i = 0; i < 6; i++) { k = (t * 0.9 + i / 6) % 1; sq(x - 26 + i * 10.4, y + 4 - k * 46, 7 - k * 4, i % 2 ? L.col : L.col2); }
    }
    /* Guardian: the edge of its ring */
    if (style === "guardian") {
      G = (D.BURST.styles && D.BURST.styles.guardian) || {}; r = G.pulseRadius || 125;
      k = (t / (G.pulseEvery || 0.4)) % 1;
      ctx.globalAlpha = 0.85 - k * 0.6;
      for (i = 0; i < 32; i++) { a = t * 0.5 + (Math.PI * 2 * i) / 32; sq(x + Math.cos(a) * r * (0.86 + 0.14 * k), y + Math.sin(a) * r * (0.86 + 0.14 * k), i % 2 ? 6 : 4, i % 2 ? L.col : L.col2, a); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  /* Dec 5 (Isaac: "make a small dash, shift on PC"): data.js DASH; the host moves you (mission-sim.js _startDash) */
  var dashReadyAt = 0;
  function doDash() {
    var C = D.DASH, mv, dx = 0, dy = 0, l;
    if (!C || !C.on || state !== "playing" || !run || run.ended || !missionAuth || run.downed) return;
    if ((run.time || 0) < dashReadyAt) return;
    mv = D.input.joy && D.input.joy.active ? { x: D.input.joy.dx / (D.input.joy.max || 54), y: D.input.joy.dy / (D.input.joy.max || 54) } : lastMoveIn;
    if (mv) { dx = mv.x || 0; dy = mv.y || 0; }
    l = Math.sqrt(dx * dx + dy * dy);
    if (l > 0.2) { dx /= l; dy /= l; } else { dx = 0; dy = 0; }
    dashReadyAt = (run.time || 0) + C.cd;
    if (online() && online().isGuest && online().isGuest() && dx + dy !== 0 && online().predictDash) online().predictDash(dx, dy);
    missionAuth.act({ type: "dash", id: missionLocalId, dx: dx, dy: dy });
  }
  var lastMoveIn = null;
  function myUlt() { return run && D.emperorUltimate ? D.emperorUltimate(run.form) : null; }
  function doBurst() {
    if (state !== "playing" || !run || run.ended || !missionAuth) return;
    if ((run.burst || 0) < 100 || run.burstLeft > 0) { if (!(run.burstLeft > 0)) { showNoticeToast((myUlt() ? myUlt().name : "Warp burst") + " is still charging (" + Math.floor(run.burst || 0) + "%)."); noticeToastTimer = 1.6; } return; }
    missionAuth.act({ type: "burst", id: missionLocalId });
  }
  /* Dec 4 (Isaac: on the phone "less buttons to press, make it just pretty much usable just by directing yourself around
   * and then picking the skills when they pop up"): with touch controls, the game plays itself apart from moving and the
   * level-up cards. The warp / ultimate goes off by itself once it's full and there's a fight round you; (Dec 4: feeding is gone.) (Keyboard, mouse and pad keep the buttons.) */
  function touchSimple() { return !!(typeof document !== "undefined" && document.body.classList.contains("touch-ui")); }
  var autoT = { burst: 0 };
  function tickTouchAuto(dt) {
    if (!touchSimple() || !run || run.ended || state !== "playing" || run.downed || run.faint > 0 || isEggForm(run.form)) return;
    autoT.burst -= dt;
    /* the warp: full, and a fight on (three or more foes close, or a boss) */
    if (autoT.burst <= 0 && (run.burst || 0) >= 100 && !(run.burstLeft > 0)) {
      autoT.burst = 0.5;
      var near = 0, big = false, i, e, R = 300;
      for (i = 0; i < enemies.length; i++) { e = enemies[i]; if (e.dead || e.hd || e.rally) continue; if (Math.abs(e.x - run.mx) < R && Math.abs(e.y - run.my) < R) { near++; if (e.boss || e.crown || e.lord || e.emperor) big = true; } }
      if (near >= 3 || big) doBurst();
    }
  }
  function tickAllyChip() {
    var c = $("ally-chip"), a = run && run.ally, on = !!(run && !run.ended && state === "playing" && ((a && a.hp > 0) || (run.passives && run.passives.length))), txt;
    if (!c) return;
    c.hidden = !on;
    if (!on) return;
    txt = (a && a.hp > 0 ? spName(a.form) + " Lv " + (a.level || 1) + ": " + allyPassiveText(a.passive) : "No ally") +
      (run.passives && run.passives.length ? "  \u00b7  kept: " + run.passives.map(allyPassiveText).join(", ") : "");
    if (c.textContent !== txt) c.textContent = txt;
  }
  function tickBurst(dt) {
    tickTouchAuto(dt || 0);
    var chip = $("burst-chip"), on = !!(run && !run.ended && (state === "playing") && !isEggForm(run.form) && D.BURST), pct, T, list, i, o;
    if (chip) {
      chip.hidden = !on;
      if (on) {
        pct = run.burstLeft > 0 ? Math.round(100 * run.burstLeft / D.BURST.time) : Math.floor(run.burst || 0);
        chip.style.setProperty("--fill", pct + "%");
        chip.className = run.burstLeft > 0 ? "active" : (pct >= 100 ? "full" : "");
        T = myUlt();
        $("burst-chip-text").textContent = T ? (pct >= 100 ? T.name.toUpperCase() + " READY" + kh("burst") : T.name + " " + pct + "%") : (run.burstLeft > 0 ? "WARP  " + run.burstLeft.toFixed(1) + "s" : (pct >= 100 ? "WARP READY" + kh("burst") : "Warp " + pct + "%"));
        skyBoostTick();
        tickSoakChip();
        if (ultShake) { ultShake.t += dt || 0; if (ultShake.t >= ultShake.at) { shake = Math.max(shake, 16); sfx("hurt"); ultShake = null; } }
      }
    }
    if (!on) return;
    /* have the burst form's sprite ready before it is needed */
    if ((run.burst || 0) > 40 && burstUi.pre !== run.form) {
      burstUi.pre = run.form;
      T = D.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
      list = (T && T.branches && T.branches[run.form]) || [];
      for (i = 0; i < list.length; i++) if (list[i].kind === "standard" && list[i].to) { if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(list[i].to, true); break; }
    }
    /* a crackling glow on anyone mid-burst */
    burstUi.glow -= dt || 0;
    if (burstUi.glow <= 0) {
      burstUi.glow = 0.07;
      if (run.burstLeft > 0 && run.burstForm) burstSparks(run.mx, run.my, run.burstForm);
      for (i = 0; i < (run.others || []).length; i++) { o = run.others[i]; if (o.burstForm) burstSparks(o.mx, o.my, o.burstForm); }
    }
  }
  /* infected slimes (js/net/plague-sim.js): purple, and after any slimes they can see */
  function plagueEvent(e) {
    var near = e.x != null && Math.abs(e.x - camX) < viewW * 0.6 && Math.abs(e.y - camY) < viewH * 0.6;
    if (e.type === "plague.spawn") {
      showNoticeToast("An infected " + kindName(e.enemyType) + " is loose nearby.", "is-plague");
    } else if (e.type === "plague.infect") {
      if (e.caught && near) { burst(e.x, e.y - 8, "#b05cff", 18, 200); addFloat(e.x, e.y - 30, "Infected!", "#d9a8ff"); }
    } else if (e.type === "plague.evolve") {
      if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(e.form, true);
      if (near) {
        burst(e.x, e.y - 10, "#ffffff", 26, 280); burst(e.x, e.y - 10, "#b05cff", 22, 240);
        addFloat(e.x, e.y - 50, kindName(e.form) + "!", "#d9a8ff"); sfx("evo");
        showNoticeToast("The infected " + kindName(e.from) + " morphed to " + kindName(e.form) + "." + (D.PLAGUE && D.SPECIES[e.form] && /King|Emperor/.test(D.SPECIES[e.form].stage || "") ? " It's big enough to spread its sickness now!" : ""), "is-plague");
      }
    } else if (e.type === "plague.spread") {
      /* Dec 4: a big one's spores caught another slime */
      if (near) { burst(e.x, e.y - 8, "#b05cff", 16, 180); addFloat(e.x, e.y - 30, "Caught it!", "#d9a8ff"); }
    }
  }
  /* a slow purple ring at its feet and motes rising off it */
  /* Dec 4 (Isaac): an infected slime looks like itself, rotted one of six ways (js/infected-look.js); the Brood
   * Mother has her own sprite */
  function plagueTint(en) {
    if (!en.plague) return null;
    if (en.type === "broodmother" || !D.infectedLook) return "plague";
    return "plague:" + en.type + ":" + (en._id | 0);
  }
  /* Dec 4 (Isaac: "glow purple and emanate a little bit of purple mist as they're going around"): a soft pulsing glow
   * round it (drawn under it), and mist puffing off it that rises, spreads and fades (drawn over it) */
  /* how big it looks on screen: half its width, and its height */
  function plagueSize(en, mul) {
    var b = D.sprites && D.sprites.crownedBox ? (function () { try { return D.sprites.crownedBox(en.type, mul || 1); } catch (e) { return null; } })() : null;
    return b && b.w > 0 ? { r: b.w * 0.5, h: b.top } : { r: en.radius || 12, h: (en.radius || 12) * 1.7 };
  }
  function drawPlagueGlow(en, mul) {
    var t = run.time + (en._id % 17) * 0.37, z = plagueSize(en, mul), r = z.r, hgt = z.h, pulse = 0.85 + Math.sin(t * 3.2) * 0.15, i, k;
    ctx.save();
    ctx.fillStyle = "#7424c8";
    for (i = 0; i < 4; i++) {                                    /* soft steps, outermost faintest */
      k = 1 - i * 0.18;
      ctx.globalAlpha = (0.06 + i * 0.04) * pulse;
      ctx.beginPath(); ctx.ellipse(en.x, en.y - hgt * 0.45, (r + Math.min(18, r * 0.4)) * k, (hgt * 0.5 + Math.min(16, hgt * 0.25)) * k, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  /* Dec 5 (Isaac: a poisoned enemy only had "a green circle under them... make them glow green... a green aura"): a
   * pulsing green aura round the whole body (sized to the sprite, like the infected glow), and a faint green light over it */
  function drawPoisonGlow(en, mul, over) {
    var t = run.time + (en._id % 13) * 0.41, z = plagueSize(en, mul), r = z.r, hgt = z.h, pulse = 0.8 + Math.sin(t * 4.2) * 0.2, i, k;
    ctx.save();
    if (!over) {
      ctx.fillStyle = "#6ad02a";
      for (i = 0; i < 4; i++) {
        k = 1 - i * 0.17;
        ctx.globalAlpha = (0.05 + i * 0.03) * pulse;
        ctx.beginPath(); ctx.ellipse(en.x, en.y - hgt * 0.45, (r + Math.min(16, r * 0.4)) * k, (hgt * 0.5 + Math.min(14, hgt * 0.25)) * k, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.06 * pulse; ctx.fillStyle = "#9af040";
      ctx.beginPath(); ctx.ellipse(en.x, en.y - hgt * 0.45, r * 0.9, hgt * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawPlagueMark(en, mul) {
    var t = run.time + (en._id % 17) * 0.37, z = plagueSize(en, mul), r = z.r, i, k, a, px, py, s, n = r > 40 ? 8 : 5;
    ctx.save();
    for (i = 0; i < n; i++) {
      k = ((t * 0.42 + i / n) % 1 + 1) % 1; a = i * 2.4 + (en._id % 7);
      px = en.x + Math.cos(a) * r * (0.55 + k * 0.5) + Math.sin(t * 1.3 + i) * 2;
      py = en.y - z.h * (0.3 + (i % 3) * 0.25) - k * (z.h * 0.8 + 14);
      s = Math.max(2, Math.round((1.5 + k * 3) * Math.min(1.8, Math.max(1, r / 18))));
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.34;
      ctx.fillStyle = i % 3 ? "#b45cf0" : "#e2b0ff";
      ctx.beginPath(); ctx.arc(Math.round(px), Math.round(py), s, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha *= 0.6; ctx.fillStyle = "#f0d0ff";
      ctx.fillRect(Math.round(px - s * 0.35), Math.round(py - s * 0.35), Math.max(1, Math.round(s * 0.45)), Math.max(1, Math.round(s * 0.45)));
    }
    ctx.restore();
  }
  /* 17z33 (Isaac): the war in the music: drums near a front (and in a raid on your land), mellow deep in your own */
  var warAudioT = 0;
  function tickWarAudio(dt) {
    warAudioT -= dt || 0;
    if (warAudioT > 0 || !D.audio || !D.audio.setWar) return;
    warAudioT = 0.5;
    var me = D.turf && D.turf.state && D.turf.state() ? D.turf.state().side : null, W = D.world, T = (D.sprites && D.sprites.TILE) || 48, span, i, f, d, best = 1e9, lvl = 0, home = false, cx, cy, a, b, R;
    if (state !== "playing" || !run || run.ended || !me || !W || !W.cellOwner || (D.biomeInfoOff && D.biomeInfoOff())) { D.audio.setWar(0, false); return; }
    span = W.TERR * T;
    for (i = 0; fronts && i < fronts.length; i++) {
      f = fronts[i]; d = Math.sqrt(((f[0] + 0.5) * span - run.x) * ((f[0] + 0.5) * span - run.x) + ((f[1] + 0.5) * span - run.y) * ((f[1] + 0.5) * span - run.y));
      if (d < best) best = d;
    }
    lvl = Math.max(0, Math.min(1, 1 - (best - span) / (span * 2.5)));                  /* full within a cell of a front, gone 3.5 cells off */
    for (i = 0; run.wf && run.wf.r && i < run.wf.r.length; i++) { R = run.wf.r[i]; if (R[2] === me && Math.abs(R[0] - run.x) < 900 && Math.abs(R[1] - run.y) < 700) lvl = 1; }
    if (lvl < 0.05) {
      cx = Math.floor(run.x / span); cy = Math.floor(run.y / span); home = true;
      for (a = -2; a <= 2 && home; a++) for (b = -2; b <= 2 && home; b++) if (W.cellOwner(cx + a, cy + b) !== me) home = false;
    }
    D.audio.setWar(lvl * 0.9, home);
  }
  /* a line when the keeper walks into a new biome */
  var biomeSeen = { id: null, t: 0, run: null };
  function tickBiome(dt) {
    if (state !== "playing" || !run || run.ended || !D.world || !D.world.biomeAt || D.biomeInfoOff()) return;
    biomeSeen.t -= dt || 0;
    if (biomeSeen.t > 0) return;
    biomeSeen.t = 0.6;
    var b = D.world.biomeAt(run.x, run.y);
    if (!b) return;
    if (biomeSeen.run !== run) { biomeSeen.run = run; biomeSeen.id = b.id; return; }
    if (b.id === biomeSeen.id) return;
    biomeSeen.id = b.id;
    if (!(noticeToastTimer > 0)) { showNoticeToast("Entering " + b.name); noticeToastTimer = 2.6; }
  }
  var frameStep = 0.016, stepTick = 0;
  var lastGroundClick = null, lastStrikeClick = null;
  var eTarget = null;   /* what E does this frame (interactWhat) */
  var BOSS_LOOK = { bossScale: 1.35, emperorScale: 1.5, lordScale: 2.0 };

  function updateBud(dt) {
    var L = D.LEASH;
    run.budInvuln = Math.max(0, run.budInvuln - dt);
    if (run.faint > 0) {
      run.faint -= dt;
      run.budMoving = false;
      run.budTarget = null;
      var far = Math.sqrt(dist2(run.mx, run.my, run.x, run.y));
      if (far > 360) {
        var pn = norm(run.x - run.mx, run.y - run.my);
        var fpos = partnerSlide(pn.x * 40 * dt, pn.y * 40 * dt);
        run.mx = fpos.x;
        run.my = fpos.y;
      }
      if (run.faint <= 0) {
        run.hp = Math.max(1, run.maxHp * D.FAINT.reviveHpRatio);
        addFloat(run.mx, run.my - 28, "Revived!", "#7cf0c0");
        burst(run.mx, run.my, "#7cf0c0", 12, 120);
      }
      return;
    }
    var ngl = neglectState();
    run.acquireCd -= dt;
    var period = 0.16 / Math.max(0.2, ngl.acquire);
    var focus = run.budFocus;
    if (focus && (focus.dead || enemies.indexOf(focus) < 0 || isEggForm(run.form) ||
        Math.sqrt(dist2(focus.x, focus.y, run.x, run.y)) > L.returnRadius * 1.6)) focus = run.budFocus = null;
    if (isEggForm(run.form)) {
      run.budTarget = null;
    } else if (focus) {
      run.budTarget = focus;
    } else if (!run.budTarget || run.budTarget.dead || run.acquireCd <= 0) {
      run.budTarget = nearestEnemy(run.x, run.y);
      run.acquireCd = period;
    }
    var desiredX, desiredY, target = run.budTarget;
    var dKeeper = Math.sqrt(dist2(run.mx, run.my, run.x, run.y));
    if (focus) {
      var fd = Math.sqrt(dist2(run.mx, run.my, focus.x, focus.y));
      if (fd > L.holdRange) { desiredX = focus.x; desiredY = focus.y; }
      else { desiredX = run.mx; desiredY = run.my; }
      run.aim = Math.atan2(focus.y - run.my, focus.x - run.mx);
      if (focus.x !== run.mx) run.mfacing = focus.x < run.mx ? -1 : 1;
    } else if (isEggForm(run.form)) {
      desiredX = run.x - run.facing * Math.min(L.offsetBehind, 32);
      desiredY = run.y + 8;
    } else if (dKeeper > L.returnRadius) {
      desiredX = run.x - run.facing * L.offsetBehind;
      desiredY = run.y + 6;
    } else if (target && dKeeper < L.roamRadius) {
      var ed = Math.sqrt(dist2(run.mx, run.my, target.x, target.y));
      if (ed > L.holdRange) { desiredX = target.x; desiredY = target.y; }
      else { desiredX = run.mx; desiredY = run.my; }
      run.aim = Math.atan2(target.y - run.my, target.x - run.mx);
      if (target.x !== run.mx) run.mfacing = target.x < run.mx ? -1 : 1;
    } else {
      desiredX = run.x - run.facing * L.offsetBehind;
      desiredY = run.y + 6;
    }
    var budRad = actorRad(run.form);
    var dest = snapWalkable(desiredX, desiredY, budRad, 160, crossOf(run.form));
    desiredX = dest.x;
    desiredY = dest.y;
    var vx = desiredX - run.mx, vy = desiredY - run.my;
    var vd = Math.sqrt(vx * vx + vy * vy);
    var spd = budSpeed();
    var prevX = run.mx, prevY = run.my;
    if (vd > 4) {
      var step = Math.min(vd, spd * dt);
      var sx = vx / vd * step, sy = vy / vd * step;
      var pos = partnerSlide(sx, sy);
      var moved = Math.abs(pos.x - run.mx) + Math.abs(pos.y - run.my);
      if (moved < step * 0.25 && vd > 16) {
        var px = -vy / vd, py = vx / vd;
        var tryOff = [48, 80, 120, -48, -80, -120];
        var ti, wx, wy, steered;
        for (ti = 0; ti < tryOff.length; ti++) {
          wx = sx + px * tryOff[ti];
          wy = sy + py * tryOff[ti];
          steered = partnerSlide(wx, wy);
          if (Math.abs(steered.x - run.mx) + Math.abs(steered.y - run.my) > 1) {
            pos = steered;
            break;
          }
        }
      }
      run.mx = pos.x;
      run.my = pos.y;
      run.budMoving = true;
      var mvx = run.mx - prevX, mvy = run.my - prevY;
      if (Math.abs(mvx) > 2) run.mfacing = mvx < 0 ? -1 : 1;
    } else {
      run.budMoving = false;
    }
    dKeeper = Math.sqrt(dist2(run.mx, run.my, run.x, run.y));
    if (dKeeper < L.unstick && dKeeper > 0.1) {
      pos = partnerSlide((run.mx - run.x) / dKeeper * (L.unstick - dKeeper), (run.my - run.y) / dKeeper * (L.unstick - dKeeper));
      run.mx = pos.x;
      run.my = pos.y;
    }
    var progressed = Math.sqrt(dist2(prevX, prevY, run.mx, run.my));
    if (dKeeper > 80 && progressed < 8 * dt && vd > 20) run.budStuck = (run.budStuck || 0) + dt;
    else run.budStuck = 0;
    if (run.budStuck > 1.8) {
      var warp = snapWalkable(run.x - run.facing * L.offsetBehind, run.y + 6, budRad, 200);
      run.mx = warp.x;
      run.my = warp.y;
      run.budStuck = 0;
    }
  }

  function spawnWorldFood(dt) {
    run.worldFoodAcc = (run.worldFoodAcc || 0) + dt;
    var healCfg = (D.FARM_CFG && D.FARM_CFG.heal) || {};
    var every = healCfg.worldEvery || 9;
    if (run.worldFoodAcc < every) return;
    run.worldFoodAcc = 0;
    var ang = Math.random() * Math.PI * 2;
    var dist = 80 + Math.random() * Math.min(viewW, viewH) * 0.35;
    spawnOrb("heal", run.x + Math.cos(ang) * dist, run.y + Math.sin(ang) * dist, 1);
  }

  function eatOrb(o) {
    if (o.kind === "xp") {
      run.xp += o.value;
      sfx("xp");
      tryLevel();
    } else if (o.kind === "heal" || o.kind === "toy") {
      applyGroundHeal(o);
    } else if (o.kind === "bits") {
      run.bits = (run.bits || 0) + (o.value || 1);
      addFloat(run.x, run.y - 26, "+" + (o.value || 1) + " Drops", "#a8f080");   /* Dec 5: goo green */
      sfx("xp");
    }
    return true;
  }


  /* ---------- Shop, bag, capture, ally, Vault ---------- */
  function bagCount(id) {
    return (run && run.bag && run.bag[id]) || 0;
  }
  function addToBag(id, n) {
    run.bag = run.bag || {};
    run.bag[id] = (run.bag[id] || 0) + (n || 1);
  }
  function takeFromBag(id, n) {
    n = n || 1;
    if (bagCount(id) < n) return false;
    run.bag[id] -= n;
    return true;
  }
  function grantBits(n) {
    /* In-run drops are authority-owned. This helper is only used off the
     * message bus when no authority is attached (legacy fallback). */
    if (missionAuth) return (run && run.bits) || 0;
    run.bits = (run.bits || 0) + n;
  }
  function shopBoughtCount(id) {
    return (run.shopBought && run.shopBought[id]) || 0;
  }
  function nextShopPrice(id) {
    return D.shopPrice ? D.shopPrice(id, shopBoughtCount(id)) : 0;
  }
  function merchantActive() {
    if (!run || !D.SHOP) return false;
    if (run.time < D.SHOP.firstAt) return false;
    var cycle = (run.time - D.SHOP.firstAt) % D.SHOP.every;
    return cycle < D.SHOP.linger;
  }
  /* Dec 5: the castle shop you're at (mission-sim.js _castleShops in the snapshot), or null */
  var curShop = null;
  function castleShopAt() {
    var L = run && run.shops, R = (D.SHOP && D.SHOP.castleReach) || 110, i, s, best = null, bd = R * R, d, mySide = run && run.homeView && run.homeView.side;
    if (!L || !L.length) return null;
    for (i = 0; i < L.length; i++) { s = L[i]; if (s.side && mySide && s.side !== mySide) continue; d = dist2(run.x, run.y, s.x, s.y); if (d <= bd) { bd = d; best = s; } }
    return best;
  }
  function merchantInRange() {
    if (!run) return false;
    if (run.shops && run.shops.length) return !!castleShopAt();
    if (!run.merchant) return false;
    return Math.sqrt(dist2(run.x, run.y, run.merchant.x, run.merchant.y)) <= (D.SHOP.interactRadius || 72);
  }
  function canOpenShop() {
    if (!run) return false;
    if (run.shops && run.shops.length) return !!castleShopAt();
    if (missionAuth) return !!(run.merchant && run.merchant.open);
    return !!(merchantActive() || debug);
  }
  function applyGroundHeal(o) {
    var h = (D.FARM_CFG && D.FARM_CFG.heal) || {};
    var hpAmt = run.maxHp * (h.hp != null ? h.hp : 0.2);
    var tAmt = run.keeperMaxHp * (h.keeperHp != null ? h.keeperHp : 0.2);
    run.hp = Math.min(run.maxHp, run.hp + hpAmt);
    run.keeperHp = Math.min(run.keeperMaxHp, run.keeperHp + tAmt);
    if (run.faint > 0 && run.hp > 0) run.faint = 0;
    addFloat(run.x, run.y - 28, "Heal!", "#7cf0c0");
    burst(o.x, o.y, "#7cf0c0", 10, 90);
    sfx("xp");
  }

  function updateMerchant() {
    if (!run || !D.SHOP) return;
    if (missionAuth) return;
    if (merchantActive()) {
      if (!run.merchant) {
        var off = snapWalkable(run.x + 80, run.y - 20, 14, 240);
        run.merchant = { x: off.x, y: off.y, form: D.SHOP.merchantId || "oldglop" };
        if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(run.merchant.form, true);
        addFloat(off.x, off.y - 36, "Old Glop's Shop!", "#ffe080");
      }
    } else if (run.merchant && state !== "shop") {
      run.merchant = null;
    }
  }
  function openShop() {
    if (!run || run.ended) return false;
    if (state !== "playing" && state !== "paused" && state !== "shop") return false;
    if (!canOpenShop()) {
      addFloat(run.x, run.y - 28, run.shops && run.shops.length ? "Shop at your castle" : "Old Glop isn't here", "#ffd36a");
      return false;
    }
    curShop = castleShopAt();
    if (state !== "shop") shopReturnState = state;
    setState("shop");
    return true;
  }
  function closeShop() {
    if (state !== "shop") return;
    var back = shopReturnState || "playing";
    shopReturnState = "playing";
    setState(back);
  }
  /* Dec 3: a home upgrade's level, from your home in the snapshot (home-sim.js h.up) */
  function homeUpLv(item) { var u = run && run.homeView && run.homeView.up; return (u && u[item.up]) || 0; }
  function homeUpMax(item) { var U = D.HOME && D.HOME.up && D.HOME.up[item.up]; return (U && U.max) || 1; }
  function shopOwnedCount(item) {
    if (!run || !item) return 0;
    var i, n = 0;
    if (item.kind === "consumable") return bagCount(item.id);
    if (item.kind === "key") return (run.items.indexOf(item.item || item.id) >= 0) ? 1 : 0;
    if (item.kind === "instant" || item.kind === "upgrade") return shopBoughtCount(item.id);
    return 0;
  }
  /* 17z33: this visit's stock (shop.js shopStock), and how many of each are left */
  function shopVisitKey() {
    if (curShop && D.shopKeyFor) return D.shopKeyFor(curShop, (missionAuth && missionAuth.sim ? missionAuth.sim.time : run.time) || 0);
    return D.shopKey && missionAuth && missionAuth.sim ? D.shopKey(missionAuth.sim) : "none";
  }
  function shopLeftOf(item) { return D.shopLeft ? D.shopLeft(item, run && run.shopVisit, shopVisitKey()) : null; }
  function shopOwnedLabel(item) {
    var n = shopOwnedCount(item);
    if (item.kind === "home") return "Home level " + homeUpLv(item) + " / " + homeUpMax(item);
    if (item.kind === "key") return n ? "Owned" : "Not owned";
    if (item.id === "ticket") return "Fresh sessions now: " + (run.trainFresh == null ? 3 : run.trainFresh);
    if (item.kind === "instant") return n ? ("Used ×" + n + " this run") : "Not used yet";
    if (item.kind === "upgrade") return "Level " + n + " / " + (item.max || 1);
    return "Owned ×" + n;
  }
  function shopBlockReason(item, price) {
    if (item.kind === "home" && homeUpLv(item) >= homeUpMax(item)) return "Your home has all it can";
    if (item.kind === "key" && shopOwnedCount(item)) return "Already owned";
    if (item.kind === "upgrade" && shopOwnedCount(item) >= (item.max || 1)) return "Maxed out";
    if (shopLeftOf(item) === 0) return "Sold out this visit";
    if (item.cur === "goo") return myWood() < price ? "Need " + price + " goo (have " + myWood() + ")" : "";
    if ((run.bits || 0) < price) return "Need " + price + " Drops (have " + (run.bits || 0) + ")";
    return "";
  }
  function setShopTab(id) {
    shopTab = id || "all";
    if (state === "shop") renderShop();
  }
  function paintShopIcon(cv, item) {
    if (!cv || !D.sprites || !D.sprites.getIcon) return;
    /* 17z33: seed packets use the shop's packet picture too (the ranch's own drawing is the fallback) */
    var ico = (item.kind === "seed" && D.pickupArt && D.pickupArt.ready(item.seed) && D.sprites.getIcon(item.seed)) ||
      D.sprites.getIcon(item.icon || item.id);
    if (!ico) return;
    /* 17z33: drawn at a whole-number size (the 28 px pictures at 2x) and centred, so no pixel comes out wider than
     * its neighbour; the page then scales the 56 px canvas smoothly into the 48 px slot */
    var size = 56, k = Math.max(1, Math.floor(size / Math.max(ico.width, ico.height))), w = ico.width * k, h = ico.height * k;
    if (cv.width !== size || cv.height !== size) { cv.width = size; cv.height = size; }
    var ic = cv.getContext("2d");
    ic.imageSmoothingEnabled = false;
    ic.clearRect(0, 0, size, size);
    ic.drawImage(ico, Math.round((size - w) / 2), Math.round((size - h) / 2), w, h);
  }
  function paintShopGlop() {
    var cv = $("shop-glop");
    if (!cv || state !== "shop" || !D.sprites) return;
    var size = syncPreviewCanvas(cv);
    var c = cv.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, size.w, size.h);
    if (D.sprites.preloadSpecies) D.sprites.preloadSpecies("oldglop", true);
    var nativeH = (D.sprites.visualHeight && D.sprites.visualHeight("oldglop")) || 72;
    var scale = previewDrawScale(nativeH, cv, 1, 3);
    paintPreviewScaled(c, size.w, size.h, scale, function (ctx) {
      if (D.sprites.drawPartner) D.sprites.drawPartner(ctx, "oldglop", 0, 0, 1, 1, titleTime, false, false, false);
    });
  }
  function updateShopScrollHint() {
    var box = $("shop-rows");
    var hint = $("shop-scroll-hint");
    if (!box || !hint) return;
    var more = box.scrollHeight > box.clientHeight + 10 && (box.scrollTop + box.clientHeight < box.scrollHeight - 8);
    hint.hidden = !more;
  }
  function renderShopTabs() {
    var bar = $("shop-tabs");
    if (!bar || !D.SHOP) return;
    var cats = D.SHOP.categories || [];
    bar.innerHTML = "";
    cats.forEach(function (cat) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-tab" + (shopTab === cat.id ? " is-on" : "");
      btn.setAttribute("role", "tab");
      btn.dataset.tab = cat.id;
      btn.textContent = cat.name;
      btn.addEventListener("click", function () { setShopTab(cat.id); sfx("ui"); });
      bar.appendChild(btn);
    });
  }
  function renderShop() {
    var rows = $("shop-rows");
    var bitsEl = $("shop-bits");
    if (bitsEl) bitsEl.textContent = String(run && run.bits ? run.bits : 0);
    if (!rows || !D.SHOP || !run) return;
    /* Dec 5: at a castle, it's the castle's shop (Old Glop keeps it) */
    if ($("shop-title")) $("shop-title").textContent = curShop ? String(curShop.name || "Your castle").toUpperCase() + " · SHOP" : "OLD GLOP'S SHOP";
    if ($("shop-note")) $("shop-note").textContent = curShop ? (curShop.biome ? "A lord's castle you took: its own stock, new every few minutes." : "New stock every few minutes.") : "What he brings changes every visit.";
    if ($("shop-goo")) $("shop-goo").textContent = curShop && curShop.siege ? " · Goo: " + myWood() : "";
    renderShopTabs();
    if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies("oldglop", true);
    paintShopGlop();
    rows.innerHTML = "";
    var lastSec = "";
    var cats = D.SHOP.categories || [];
    /* 17z33: the shelf, then what he has this visit */
    var stock = D.shopStock ? D.shopStock(shopVisitKey(), missionLocalId) : D.SHOP.catalog.map(function (c) { return c.id; });
    var always = D.SHOP.always || [];
    /* 17z33: your side's gear, for a Soldier or above (warplay-sim.js ranks) */
    if (run.war && run.war.r >= 1 && stock.indexOf("warStandard") < 0) stock = stock.concat(["warStandard"]);
    if (run.homeView && !run.homeView.free && run.homeView.alive) stock = stock.concat(D.SHOP.home || []);   /* Dec 3: for your home */
    if (curShop && curShop.siege) stock = (D.SHOP.followers || []).concat(stock);                         /* Dec 5: followers for goo */
    stock.map(function (id) { return D.shopItem(id); }).filter(Boolean).forEach(function (item) {
      var secName = item.kind === "follower" ? "Followers (for goo)" : item.kind === "home" ? "For your home" : item.side ? "Your side's gear" : (always.indexOf(item.id) >= 0 ? "Always on the shelf" : (curShop ? "In stock here now" : "This visit only"));
      if (secName !== lastSec) {
        lastSec = secName;
        var sec = document.createElement("div");
        sec.className = "shop-section" + (secName === "This visit only" ? " is-visit" : "");
        sec.textContent = secName;
        rows.appendChild(sec);
      }
      var price = nextShopPrice(item.id);
      var next = D.shopPrice(item.id, shopBoughtCount(item.id) + 1);
      var why = shopBlockReason(item, price);
      var can = !why;
      var row = document.createElement("button");
      row.type = "button";
      row.className = "shop-row" + (can ? "" : " is-locked") + (shopFlashId === item.id ? " is-flash" : "");
      row.dataset.id = item.id;
      row.innerHTML = '<canvas class="shop-ico" width="56" height="56"></canvas>' +
        '<div class="info"><div class="title"></div><div class="desc"></div><div class="owned"></div><div class="why"></div></div>' +
        '<div class="buy-col"><div class="price"></div><span class="btn shop-buy">Buy</span></div>';
      row.querySelector(".title").textContent = item.name;
      row.querySelector(".desc").textContent = item.desc;
      var ownedTxt = shopOwnedLabel(item), leftN = shopLeftOf(item);
      if (leftN != null) ownedTxt += "  ·  " + (leftN ? leftN + " left this visit" : "sold out");
      row.querySelector(".owned").textContent = ownedTxt;
      var whyEl = row.querySelector(".why");
      if (why) whyEl.textContent = why;
      else whyEl.remove();
      var priceEl = row.querySelector(".price");
      priceEl.innerHTML = price + (item.cur === "goo" ? " goo" : " Drops") + (next !== price ? '<span class="next">Then ' + next + "</span>" : "");
      if (shopBoughtCount(item.id) > 0) priceEl.classList.add("is-steep");
      paintShopIcon(row.querySelector(".shop-ico"), item);
      var buyLab = row.querySelector(".shop-buy");
      buyLab.textContent = can ? "Buy" : "—";
      (function (id, ok) {
        row.addEventListener("click", function () { if (ok) buyShopItem(id); });
      })(item.id, can);
      rows.appendChild(row);
    });
    if (!rows.onscroll) rows.addEventListener("scroll", updateShopScrollHint);
    focusMenu();
    updateShopScrollHint();
  }
  function applyShopItem(item) {
    if (item.kind === "consumable") {
      addToBag(item.id, 1);
      addFloat(run.x, run.y - 28, item.name + " in the bag", "#ffe080");
    } else if (item.kind === "instant") {
      addToBag(item.id, 1);
      addFloat(run.x, run.y - 28, item.name + " in the bag", "#ffe080");
    } else if (item.kind === "home") {
      addFloat(run.x, run.y - 28, item.name + " sent home", "#ffe080");          /* Dec 3: home-sim.js _homeUp */
    } else if (item.kind === "key") {
      var key = item.item || item.id;
      if (run.items.indexOf(key) < 0) run.items.push(key);
      addFloat(run.x, run.y - 28, item.name + " obtained!", "#ffe080");
    }
  }
  function buyShopItem(id) {
    if (!run) return false;
    var item = D.shopItem && D.shopItem(id);
    if (!item) return false;
    var price = nextShopPrice(id);
    var why = shopBlockReason(item, price);
    if (why) {
      addFloat(run.x, run.y - 28, why, "#ff8080");
      return false;
    }
    if (missionAuth) {
      var bought = missionAuth.act({ type: "shop.buy", id: missionLocalId, item: id });
      if (!bought.ok) {
        addFloat(run.x, run.y - 28, bought.reason || why, "#ff8080");
        return false;
      }
      applyMissionSnapshot(takeMissionSnapshot());
    } else {
      run.bits -= price;
      run.shopBought = run.shopBought || {};
      run.shopBought[id] = (run.shopBought[id] || 0) + 1;
      applyShopItem(item);
    }
    sfx("buy");
    shopFlashId = id;
    if (state === "shop") renderShop();
    setTimeout(function () {
      if (shopFlashId === id) shopFlashId = null;
    }, 450);
    updateHud();
    return true;
  }
  function useBagItem(id) {
    /* 17z33: the tools from Old Glop's stall */
    if (id === "gateKey" || id === "lure" || id === "map" || id === "warStandard") return useTool(id);
    if (id === "dataChip") return tryCapture();
    return false;
  }
  /* 17z33: Gate Key, Lure, Treasure Map (shop.js), used out in the world */
  function useTool(id) {
    if (!run || run.ended || state !== "playing") { if (run) addFloat(run.x, run.y - 28, "Use it out in the world", "#ffd36a"); return false; }
    if (!bagCount(id)) return false;
    if (id === "gateKey") { showNoticeToast("The ranch is gone: a Gate Key opens nothing now."); noticeToastTimer = 2.5; return false; }   /* Dec 3 */
    var spots = id === "map" && D.world && D.world.spiresNear ? D.world.spiresNear(run.x, run.y, 3200, 3) : null;
    if (id === "map" && !(spots && spots.length)) { showNoticeToast("No unbroken pylons anywhere near."); noticeToastTimer = 2.5; return false; }
    var res = D.simAct ? D.simAct({ type: "bag.use", item: id }) : null;
    if (!res || res.ok === false) { if (res && res.reason) { showNoticeToast(res.reason); noticeToastTimer = 3; } return false; }
    if (run.bag && run.bag[id] > 0) run.bag[id] -= 1;
    if (id === "map") {
      spots.forEach(function (sp, k) { D.minimap.mark("tmap" + k, { x: sp.x, y: sp.y, color: "#ffd23a", label: "Pylon" }); });
      setTimeout(function () { var k; for (k = 0; k < 3; k++) D.minimap.unmark("tmap" + k); }, 120000);
      showNoticeToast("Treasure Map: the " + spots.length + " nearest gloom pylon" + (spots.length === 1 ? "" : "s") + " are marked gold on your minimap for two minutes.", "is-season"); noticeToastTimer = 4.5; sfx("level");
    } else if (id === "lure") {
      showNoticeToast("Lure: a pack of " + (res.count || "") + " " + (D.SPECIES[res.kind] ? D.SPECIES[res.kind].name : res.kind) + " is on its way!", "is-season"); noticeToastTimer = 4; sfx("ui");
    } else if (id === "warStandard") {
      burst(run.x, run.y - 24, warColor(res.kind), 30, 240); sfx("level");
      battles.push({ side: res.kind, x: run.x + 26, y: run.y + 6, t: run.time, life: (D.WARPLAY && D.WARPLAY.standard.sec) || 90 });
      showNoticeToast(biomeName(res.kind) + "'s standard is raised! " + (res.count || 2) + " of its slime fight beside you for " + ((D.WARPLAY && D.WARPLAY.standard.sec) || 90) + " seconds.", "is-season is-war is-good"); noticeToastTimer = 4.5;
    }
    renderBagRow(); updateHud();
    return true;
  }
  function renderBagRow() {
    var row = el.bagRow;
    if (!row || !run) return;
    if (el.carryRow) el.carryRow.hidden = true;
    var ids = ["lure", "map", "warStandard"];
    var iconFor = {};
    var i, id, n, html = "", sig = "";
    for (i = 0; i < ids.length; i++) {
      id = ids[i];
      n = bagCount(id);
      sig += id + ":" + n + ";";
      if (!n) continue;
      html += "<button type='button' class='bag-chip' data-id='" + id + "'><canvas width='24' height='24'></canvas><span>" + n + "</span></button>";
    }
    if (row.dataset.sig === sig) return;
    row.dataset.sig = sig;
    row.innerHTML = html;
    var chips = row.querySelectorAll(".bag-chip"), ctx2, ico;
    for (i = 0; i < chips.length; i++) {
      id = chips[i].getAttribute("data-id");
      ico = D.sprites.getIcon && D.sprites.getIcon(iconFor[id] || id);
      if (id === "gateKey" || id === "lure" || id === "map" || id === "warStandard") chips[i].title = (D.shopItem(id) || {}).name + ": click to use";
      if (ico) {
        ctx2 = chips[i].querySelector("canvas").getContext("2d");
        ctx2.imageSmoothingEnabled = false;
        ctx2.drawImage(ico, 0, 0, 24, 24);
      }
      chips[i].addEventListener("click", (function (itemId) {
        return function () {
          if (state === "playing" || state === "paused") useBagItem(itemId);
        };
      })(id));
    }
  }
  function renderPauseExtra() {
    var box = el.pauseExtra || $("pause-extra");
    if (!box || !run) return;
    var html = "<div class='pause-cols'><div class='pause-col'>";
    var keys = ["dataChip", "medicine", "eraser", "atkBoost"], i, id, item;
    html += "<div class='row-label'>Bag</div>";
    var any = false;
    for (i = 0; i < keys.length; i++) {
      id = keys[i];
      if (!bagCount(id)) continue;
      any = true;
      item = D.shopItem && D.shopItem(id);
      html += "<div class='pause-item'><span>" + ((item && item.name) || id) + " ×" + bagCount(id) + "</span>" +
        "<button type='button' class='btn ghost pause-use' data-use='" + id + "'>Use</button></div>";
    }
    if (run.items && run.items.length) {
      html += "<div class='pause-small'>Keys: " + run.items.join(", ") + "</div>";
    }
    if (!any && (!run.items || !run.items.length)) html += "<div class='pause-empty'>Nothing in the bag yet.</div>";
    html += "</div><div class='pause-col'><div class='row-label'>Horde</div>";
    if (run.ally) {
      html += "<div class='pause-ally'><span>Active: " + ((D.SPECIES[run.ally.form] && D.SPECIES[run.ally.form].name) || run.ally.form) +
        " Lv " + (run.ally.level || 1) + " (" + Math.round(run.ally.hp) + "/" + run.ally.maxHp + ")  \u00b7  passive: " + allyPassiveText(run.ally.passive) + "</span></div>";
    } else if (run.horde && run.horde.list && run.horde.list.length) {
      html += "<div class='pause-ally'><span>" + run.horde.used + "/" + run.horde.slots + " slots: " + run.horde.list.map(function (h) { return rankEsc(kindName(h[1])); }).join(", ") + "</span></div>";
    } else html += "<div class='pause-empty'>" + (run.horde && run.horde.slots ? "Nobody yet (" + run.horde.slots + " slot" + (run.horde.slots > 1 ? "s" : "") + " open). Beat a wild slime and recruit it." : "No horde yet. Buy a slot in the Status window (T).") + "</div>";
    if (run.passives && run.passives.length) html += "<div class='pause-ally'><span>Kept from Merge morphing: " + run.passives.map(allyPassiveText).join(", ") + "</span></div>";
    for (i = 0; i < (run.reserve || []).length; i++) {
      html += "<div class='pause-ally'><span>Reserve: " + (run.reserve[i].name || run.reserve[i].form) + "</span>" +
        "<button type='button' class='btn ghost pause-swap' data-swap='" + i + "'>Swap in</button></div>";
    }
    html += "</div></div>";
    box.innerHTML = html;
    var btns = box.querySelectorAll("[data-use]"), b;
    for (i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", (function (itemId) {
        return function () { useBagItem(itemId); renderPause(); };
      })(btns[i].getAttribute("data-use")));
    }
    btns = box.querySelectorAll("[data-swap]");
    for (i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", (function (idx) {
        return function () { swapAlly(idx); };
      })(parseInt(btns[i].getAttribute("data-swap"), 10)));
    }
  }


  function captureKills() {
    return (run && run.captureKills) || 0;
  }
  function setCaptureKills(n) {
    if (!run) return 0;
    run.captureKills = Math.max(0, n || 0);
    return run.captureKills;
  }
  function fillCaptureCharge(n) {
    var steps = (D.CAPTURE && D.CAPTURE.hudSteps) || [];
    var maxNeed = 120, i;
    for (i = 0; i < steps.length; i++) if (steps[i].need > maxNeed) maxNeed = steps[i].need;
    var to = n != null ? n : maxNeed;
    var prev = captureKills();
    setCaptureKills(to);
    run.captureAnnouncedNeed = to;
    var crossed = D.captureThresholdCrossed && D.captureThresholdCrossed(prev, to);
    if (crossed) showNoticeToast(crossed.toast || "Capture charge ready!", "is-ready");
    else if (to >= 15) showNoticeToast("Capture charge filled (" + to + " KOs)", "is-ready");
    updateHud();
    if (state === "shop") renderShop();
    return to;
  }
  function resetCaptureCharge() {
    if (!run) return;
    run.captureKills = 0;
    run.captureAnnouncedNeed = 0;
  }
  /* Catching counts kills of ONE kind of slimes (this run). */
  function kindKills(type) { return (run && run.killsBy && run.killsBy[type]) || 0; }
  function kindName(type) { return (D.SPECIES[type] && D.SPECIES[type].name) || (D.ENEMIES[type] && D.ENEMIES[type].name) || type; }
  function chargeReadyFor(e) {
    if (!e || !run) return false;
    var need = D.captureKoNeeded ? D.captureKoNeeded(e) : 30;
    return kindKills(e.type) >= need;
  }
  function chargeBlockReason(e) {
    var need = D.captureKoNeeded ? D.captureKoNeeded(e) : 30;
    var have = kindKills(e.type);
    if (have >= need) return "";
    return "Defeat " + (need - have) + " more " + kindName(e.type);
  }
  /* HUD line (Dec 1): your horde, once you have a slot for one */
  function catchHudText() {
    var h = run && run.horde;
    if (!h || !h.slots) return "";
    return "Horde " + h.used + "/" + h.slots + (h.used < h.slots ? "  \u00b7  beat a slime to recruit" : "");
  }
  function noteCaptureKill() {
    if (!run) return;
    var prev = run.captureKills || 0;
    run.captureKills = prev + 1;
    var crossed = D.captureThresholdCrossed && D.captureThresholdCrossed(prev, run.captureKills);
    if (crossed && crossed.need > (run.captureAnnouncedNeed || 0)) {
      run.captureAnnouncedNeed = crossed.need;
      showNoticeToast(crossed.toast || "Capture charge ready!", "is-ready");
      sfx("ui");
    }
  }
  var noticeToastTimer = 0;
  function showNoticeToast(text, cls) {
    var elToast = $("capture-toast");
    if (!elToast) return;
    if (noticeToastTimer > 0.3 && elToast.className.indexOf("is-item") >= 0 && !(cls && cls.indexOf("is-item") >= 0)) return;   /* a drop is not talked over by a routine notice */
    elToast.textContent = text;
    elToast.className = "is-on" + (cls ? " " + cls : "");
    noticeToastTimer = 2.4;
  }
  function tickNoticeToast(dt) {
    if (noticeToastTimer <= 0) return;
    noticeToastTimer -= dt || 0;
    if (noticeToastTimer <= 0) {
      var elToast = $("capture-toast");
      if (elToast) elToast.className = "";
    }
  }
  function countFieldEmperors() {
    var n = 0, i;
    for (i = 0; i < enemies.length; i++) if (enemies[i].emperor && !enemies[i].dead) n += 1;
    return n;
  }
  function pickEmperorFieldType() {
    var cfg = D.EMPEROR_SPAWN || {};
    var stages = ["King (Emperor)"];
    if (cfg.includeEmperorPlus !== false) stages.push("King (Emperor+)");
    var pool = [], s, src, i, e;
    for (s = 0; s < stages.length; s++) {
      src = (D.EVO_TREE && D.EVO_TREE.enemies && D.EVO_TREE.enemies[stages[s]]) || [];
      for (i = 0; i < src.length; i++) {
        e = src[i];
        if (!e || !e.id) continue;
        if (D.ENEMIES[e.id] || D.SPECIES[e.id]) pool.push(e.id);
      }
    }
    if (!pool.length) {
      ["plubomar", "nimborus"].forEach(function (id) {
        if (D.ENEMIES[id] || D.SPECIES[id]) pool.push(id);
      });
    }
    if (!pool.length) return null;
    return pool[(Math.random() * pool.length) | 0];
  }
  function maybeSpawnFieldEmperor(dt, wave, nonBoss) {
    var cfg = D.EMPEROR_SPAWN;
    if (!run || !cfg) return nonBoss;
    if (run.time < (cfg.firstAt != null ? cfg.firstAt : 360)) return nonBoss;
    if (D.EMPEROR_MIN_STAGE != null && D.partnerStageIdx && D.partnerStageIdx(run.form) < D.EMPEROR_MIN_STAGE) return nonBoss;
    run.emperorAcc = (run.emperorAcc || 0) + dt;
    var interval = cfg.interval != null ? cfg.interval : 32;
    if (run.emperorAcc < interval) return nonBoss;
    run.emperorAcc = 0;
    var maxN = cfg.maxOnScreen != null ? cfg.maxOnScreen : 1;
    var cd = cfg.cooldown != null ? cfg.cooldown : 50;
    if (countFieldEmperors() >= maxN) return nonBoss;
    if (run.lastEmperorAt != null && run.lastEmperorAt >= 0 && run.time - run.lastEmperorAt < cd) return nonBoss;
    /* Field Emperors are reserved encounters and must not be starved by the regular cap. */
    var type = pickEmperorFieldType();
    if (!type) return nonBoss;
    if (!D.ENEMIES[type] && D.SPECIES[type]) {
      /* allow a known Emperor partner form as a field encounter */
      spawnDebugEnemy(type, null, null, { fieldEmperor: true });
    } else {
      spawnEnemy(type, { fieldEmperor: true });
    }
    run.lastEmperorAt = run.time;
    return nonBoss + 1;
  }
  function isCatchableMark(e) {
    if (!e || e.dead || !run) return false;
    return captureEligible(e, false).ok && chargeReadyFor(e);
  }

  function camZoom() {
    return (D.input && D.input.camera && D.input.camera.zoom) || 1;
  }
  function camRot() {
    return (D.input && D.input.camera && D.input.camera.rot) || 0;
  }
  function camSpan() {
    if (D.gl && D.gl.viewSpan) return D.gl.viewSpan({ viewW: viewW, viewH: viewH, zoom: camZoom(), rot: camRot() });
    return { w: viewW, h: viewH };
  }
  function applyWorldCamera(g, cx, cy, sx, sy) {
    var HF = D.hitFx;
    g.translate(Math.round(viewW / 2 + (sx || 0) + (HF ? HF.kickX() : 0)), Math.round(viewH / 2 + (sy || 0) + (HF ? HF.kickY() : 0)));
    var rot = camRot(), z = camZoom() * (HF ? HF.zoom() : 1);
    if (rot) g.rotate(rot);
    if (z !== 1) g.scale(z, z);
    g.translate(-cx, -cy);
  }
  function screenToWorldPt(ptr) {
    if (D.gl && D.gl.screenToWorld) {
      return D.gl.screenToWorld(ptr, { x: camX, y: camY, viewW: viewW, viewH: viewH, zoom: camZoom(), rot: camRot() });
    }
    return { x: camX + (ptr.x - viewW / 2), y: camY + (ptr.y - viewH / 2) };
  }
  /* Click-to-attack: returns the enemy under the latest canvas click/tap
   * (sprites stand above their feet, so the hit box leans upward). */
  var lastPvpClick = null;
  var LAND_COL = { fire: "#ff8a2a", ice: "#bfe8ff", water: "#5ab8ff", slime: "#9ae05a", wind: "#e0f4ff", thunder: "#ffe14a", dark: "#a070e0", holy: "#fff4b0", nature: "#7ad04a" };
  function consumeEnemyClick() {
    var c = D.input && D.input.consumeClick ? D.input.consumeClick() : null;
    if (!c || !run || isEggForm(run.form)) return null;
    var w = c.world || screenToWorldPt(c);
    if (!w) return null;
    lastGroundClick = null;
    if (c.strike) {
      /* 17z33 (Isaac): right-click / hold / RT with nothing that way: your partner attacks that spot */
      if (run.downed) return null;
      lastStrikeClick = { x: Math.round(w.x), y: Math.round(w.y) };
      run.strikeMark = { x: w.x, y: w.y, t: (D.GROUND_STRIKE && D.GROUND_STRIKE.sec) || 3 };
      run.goMark = null;
      addFloat(w.x, w.y - 22, "Attack here!", "#ffb24a");
      sfx("ui");
      return null;
    }
    run.strikeMark = null;
    var i, e, r, d, best = null, bestD = 1e15;
    var slack = c.type === "touch" ? 26 : 16;
    /* the gold arrow over the hologram is a button: clicking it opens the status window */
    if (statArrowOn && Math.abs(w.x - run.x) <= 16 + slack * 0.5 && w.y >= run.y - 104 - slack * 0.5 && w.y <= run.y - 54 + slack * 0.5) { toggleStats(true); sfx("ui"); return null; }
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      if (!e || e.dead) continue;
      r = Math.max((e.radius || 12) * 1.5, (e.radius || 12) + slack);
      d = dist2(w.x, w.y, e.x, e.y - (e.radius || 12) * 0.6);
      if (d < r * r && d < bestD) { bestD = d; best = e; }
    }
    /* nothing wild there: another keeper's partner, if you are both flagged for PvP? */
    if (!best && run.pvpFlag && run.others) {
      for (i = 0; i < run.others.length; i++) {
        e = run.others[i];
        if (!e.pvpFlag || !(e.hp > 0) || e.downed || e.faint > 0) continue;
        r = 18 + slack;
        d = dist2(w.x, w.y, e.mx, e.my - 10);
        if (d < r * r && d < bestD) { bestD = d; lastPvpClick = e.id; }
      }
      if (lastPvpClick) {
        addFloat(w.x, w.y - 30, "Attack!", "#ff8a6a");
        sfx("ui");
        return null;
      }
    }
    if (best) {
      run.focusMarkT = 0.5;
      addFloat(best.x, best.y - (best.radius || 12) - 26, "Go!", "#ffe080");
      sfx("ui");
    } else if (!run.downed) {
      /* a click on open ground calls the partner over to that spot */
      lastGroundClick = { x: Math.round(w.x), y: Math.round(w.y) };
      run.goMark = { x: w.x, y: w.y, t: 1.1 };
      sfx("ui");
    }
    return best;
  }
  /* RT on a controller: send the partner at the enemy the right stick points
   * to (or the one you're walking toward, or the nearest). */
  function sendPartnerAtAim() {
    if (!run || run.ended || isEggForm(run.form) || run.downed) return;
    var ang = null, mx = D.input.moveX, my = D.input.moveY, i, e, dx, dy, d, da, sc, best = null, bestSc = 1e15;
    if (D.input.aimStick) ang = D.input.aimAngle;
    else if (Math.abs(mx) + Math.abs(my) > 0.2) ang = Math.atan2(my, mx);
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      if (!e || e.dead || e.zz) continue;
      dx = e.x - run.x; dy = e.y - run.y; d = Math.sqrt(dx * dx + dy * dy);
      if (d > 460) continue;
      sc = d;
      if (ang != null) {
        da = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - ang), Math.cos(Math.atan2(dy, dx) - ang)));
        if (da > 0.9) continue;
        sc = d * (1 + da * 1.5);
      }
      if (sc < bestSc) { bestSc = sc; best = e; }
    }
    if (!best) {
      /* 17z33: no enemy that way: attack the ground over there (water to freeze, grass to burn) */
      if (ang != null && D.input.pushClick) { D.input.pushClick({ world: { x: run.x + Math.cos(ang) * 170, y: run.y + Math.sin(ang) * 170 }, type: "pad", strike: true }); return; }
      showNoticeToast("No enemy that way."); noticeToastTimer = 1.2; return;
    }
    if (D.input.pushClick) D.input.pushClick({ world: { x: best.x, y: best.y - (best.radius || 12) * 0.6 }, type: "pad" });
  }
  function focusedEnemy() {
    if (!run) return null;
    var id = run.focusId, i;
    if (id == null) return run.budFocus && !run.budFocus.dead ? run.budFocus : null;
    for (i = 0; i < enemies.length; i++) if (enemies[i]._id === id && !enemies[i].dead) return enemies[i];
    return null;
  }
  /* A shrinking ring where the partner was told to go. */
  /* ---------- Night Siege: Sprout Hollow (17z33) ----------
   * A round bed of straw with a ring of coloured stones; the Eggs sit on it (y-sorted with everyone
   * else). A cracked egg shows its cracks and a small health bar; a smashed one is a few shell pieces.
   * An arrow at the screen's edge points back to the nest when it's off screen at dusk or at night. */
  /* each egg is a Sprout's own egg (data.js SIEGE.nest.kinds; art in assets/sprites/frames/eggs) */
  function nestEggFrame(k) { var K = (D.SIEGE && D.SIEGE.nest && D.SIEGE.nest.kinds) || ["brimi"]; return "egg_" + K[((k || 0) % K.length + K.length) % K.length]; }
  /* Dec 4 (Isaac: "change your nest that we've been protecting into a castle... the castle of whatever element you
   * pick"): the nest is a castle now, built of your slime's element like a home in the open world (home-ui.js THEME:
   * watery, frozen, lava, logs, sludge...; plain goo and stone while it's still Clear). The eggs sit in its courtyard,
   * in front of the gate: they're what the attackers are after, and the castle's health is theirs added up. */
  function siegeCastleEl() { var f = run && run.form; if (!f || (D.CLEAR && f === D.CLEAR.form)) return null; return D.ultElementOf ? D.ultElementOf(f) : null; }
  var CASTLE_BACK = 46;      /* how far behind the eggs the castle stands */
  function siegeCastleView() {
    var N = run && run.nest, hp = 0, mx = 0, i, el, TH;
    if (!N || !N.eggs) return null;
    for (i = 0; i < N.eggs.length; i++) { hp += Math.max(0, N.eggs[i][2]); mx += N.eggs[i][3] || 1; }
    el = siegeCastleEl(); TH = D.homeUi && D.homeUi.themeOf ? D.homeUi.themeOf(el) : null;
    return { x: N.x, y: N.y - CASTLE_BACK, el: el, up: { keep: 99 }, hp: hp, max: Math.max(1, mx), alive: hp > 0,
      raiding: N.night && hp < mx ? 1 : 0, flag: (TH && TH.accent) || "#7ae0a0" };
  }
  function drawSiegeCastle() {
    var hv = siegeCastleView(), behind;
    if (!hv || !D.homeUi || !D.homeUi.drawWorld) return;
    /* your own slime or keeper round the back: see through it, so you never lose yourself behind the walls */
    function back(x, y) { return Math.abs(x - hv.x) < 76 && y < hv.y && y > hv.y - 175; }
    behind = back(run.mx, run.my) || back(run.x, run.y);
    if (behind) { ctx.save(); ctx.globalAlpha = 0.45; }
    D.homeUi.drawWorld(ctx, hv, run.time || 0);
    if (behind) ctx.restore();
  }
  function drawNestBed() {
    var N = run && run.nest, i, a, r, x, y, TH = D.homeUi && D.homeUi.themeOf ? D.homeUi.themeOf(siegeCastleEl()) : null, ST = (TH && TH.stone) || ["#8a8690", "#a8a4b0", "#6a6670"];
    if (!N || !N.eggs) return;
    /* the courtyard: flagstones of the castle's own stuff, a soft nest of straw in the middle for the eggs */
    ctx.save();
    ctx.fillStyle = ST[2]; ctx.beginPath(); ctx.ellipse(N.x, N.y - 6, 96, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ST[0]; ctx.beginPath(); ctx.ellipse(N.x, N.y - 8, 90, 57, 0, 0, Math.PI * 2); ctx.fill();
    for (i = 0; i < 40; i++) { a = i * 2.399; r = 30 + (i * 53 % 58); x = N.x + Math.cos(a) * r; y = N.y - 8 + Math.sin(a) * r * 0.62;
      ctx.fillStyle = i % 2 ? ST[1] : ST[2]; ctx.fillRect(Math.round(x) - 6, Math.round(y) - 3, 12, 6); ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(Math.round(x) - 6, Math.round(y) + 3, 12, 1); }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.9; ctx.fillStyle = "#6a4a22";
    ctx.beginPath(); ctx.ellipse(N.x, N.y + 4, 62, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b08a44"; ctx.beginPath(); ctx.ellipse(N.x, N.y + 2, 56, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d8b864"; ctx.beginPath(); ctx.ellipse(N.x, N.y, 54, 34, 0, 0, Math.PI * 2); ctx.fill();
    /* straw strokes, and a ring of coloured stones round the edge */
    ctx.globalAlpha = 0.75;
    for (i = 0; i < 26; i++) {
      a = i * 2.399; r = 18 + (i * 37 % 34); x = N.x + Math.cos(a) * r; y = N.y + Math.sin(a) * r * 0.62;
      ctx.fillStyle = i % 3 ? "#f0d888" : "#9a7434"; ctx.fillRect(Math.round(x) - 4, Math.round(y), 9, 2);
    }
    ctx.globalAlpha = 1;
    var STONE = ["#ff8aa8", "#8ad0ff", "#ffe070", "#a8f08a", "#c8a8ff"];
    for (i = 0; i < 14; i++) { a = i / 14 * Math.PI * 2; x = N.x + Math.cos(a) * 76; y = N.y + 4 + Math.sin(a) * 52; ctx.fillStyle = "#2a2018"; ctx.fillRect(Math.round(x) - 4, Math.round(y) - 2, 9, 7); ctx.fillStyle = STONE[i % 5]; ctx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 6); }
    ctx.restore();
  }
  function drawNestEgg(g, gi) {
    var x = g[0], y = g[1], hp = g[2], max = g[3] || 1, u = hp / max, t = run.time || 0, i, a;
    if (hp <= 0) {
      /* smashed: shell pieces */
      ctx.save();
      for (i = 0; i < 6; i++) { a = i * 1.7 + gi; ctx.fillStyle = i % 2 ? "#f4f0e0" : "#c8c0a8"; ctx.fillRect(Math.round(x + Math.cos(a) * (6 + i * 2)) - 3, Math.round(y + Math.sin(a) * 5) - 2, 6, 4); }
      ctx.restore();
      return;
    }
    if (D.sprites.drawEgg) D.sprites.drawEgg(ctx, nestEggFrame(g[4]), x, y, t + gi * 0.7, false, u < 0.35, gi);
    /* cracks as it gets hurt, so you can see which ones need you (not by colour alone) */
    if (u < 0.75) {
      ctx.save(); ctx.fillStyle = "#1a1410";
      ctx.fillRect(Math.round(x) - 4, Math.round(y) - 16, 2, 6); ctx.fillRect(Math.round(x) - 2, Math.round(y) - 11, 4, 2);
      if (u < 0.45) { ctx.fillRect(Math.round(x) + 3, Math.round(y) - 20, 2, 7); ctx.fillRect(Math.round(x) + 1, Math.round(y) - 14, 4, 2); ctx.fillRect(Math.round(x) - 6, Math.round(y) - 6, 5, 2); }
      ctx.restore();
    }
    if (u < 1) {
      ctx.save();
      ctx.fillStyle = "rgba(10,12,20,0.8)"; ctx.fillRect(Math.round(x) - 13, Math.round(y) - 34, 26, 5);
      ctx.fillStyle = u > 0.5 ? "#8af07a" : (u > 0.25 ? "#ffd04a" : "#ff5a4a"); ctx.fillRect(Math.round(x) - 12, Math.round(y) - 33, Math.max(1, Math.round(24 * u)), 3);
      ctx.restore();
    }
  }
  /* by day, standing at the nest with a smashed egg: E rebuilds it for Goo Coins */
  function nestRepairInRange() {
    var N = run && run.nest, R = (D.SIEGE && D.SIEGE.nest && D.SIEGE.nest.repairReach) || 130, i, smashed = false;
    if (!N || !N.eggs || N.night) return false;
    for (i = 0; i < N.eggs.length; i++) if (N.eggs[i][2] <= 0) smashed = true;
    if (!smashed) return false;
    return (run.x - N.x) * (run.x - N.x) + (run.y - N.y) * (run.y - N.y) <= R * R;
  }
  function tryNestRepair() {
    var r = D.simAct ? D.simAct({ type: "siege.repair" }) : null;
    if (!r) return;
    if (!r.ok) { addFloat(run.x, run.y - 28, r.reason || "Can't now", "#ff8080"); return; }
    addFloat(run.x, run.y - 28, "Egg rebuilt  -" + r.cost + " Drops", "#ffe070");
  }
  /* Dec 5: standing right by a smashed egg (E rebuilds it rather than opening the castle's shop) */
  function smashedEggNear() {
    var N = run && run.nest, i, g;
    if (!N || !N.eggs || N.night || !nestRepairInRange()) return false;
    for (i = 0; i < N.eggs.length; i++) { g = N.eggs[i]; if (g[2] <= 0 && dist2(run.x, run.y, g[0], g[1]) < 60 * 60) return true; }
    return false;
  }
  /* Dec 5: a sign over every castle you can shop at; "E Shop" when you're there */
  function drawShopSigns() {
    var L = run && run.shops, span = camSpan(), i, sh, here = castleShopAt(), y, txt, w;
    if (!L || !L.length) return;
    ctx.save(); ctx.font = "bold 12px Trebuchet MS, sans-serif"; ctx.textAlign = "center";
    for (i = 0; i < L.length; i++) {
      sh = L[i];
      if (Math.abs(sh.x - camX) > span.w / 2 + 80 || Math.abs(sh.y - camY) > span.h / 2 + 120) continue;
      y = Math.round(sh.y - (sh.siege ? 70 : sh.id.indexOf("lair:") === 0 ? 40 : 64));
      txt = here && here.id === sh.id ? ((kh("interact") ? kh("interact").slice(1) + " " : "") + "Shop") : (sh.id.indexOf("lair:") === 0 ? sh.name + " · Shop" : "Shop");
      w = Math.ceil(ctx.measureText(txt).width) + 22;
      ctx.fillStyle = "rgba(10,14,26,0.82)"; ctx.fillRect(Math.round(sh.x - w / 2), y - 13, w, 18);
      ctx.fillStyle = here && here.id === sh.id ? "#ffd23a" : "#7ae05a"; ctx.fillRect(Math.round(sh.x - w / 2), y - 13, 3, 18);
      ctx.beginPath(); ctx.arc(Math.round(sh.x - w / 2 + 11), y - 4, 4, 0, Math.PI * 2); ctx.fillStyle = "#7ae05a"; ctx.fill();
      ctx.fillStyle = here && here.id === sh.id ? "#ffe070" : "#e8f4ff"; ctx.fillText(txt, Math.round(sh.x + 5), y);
    }
    ctx.restore();
  }
  function drawNestLabel() {
    var N = run.nest, label;
    if (!nestRepairInRange() || fenceSpotInRange() >= 0 || (castleShopAt() && !smashedEggNear())) return;   /* (at a wall spot, the wall's label; at the castle's door, its shop) */
    label = (kh("interact") ? kh("interact").slice(1) + " " : "") + "Rebuild a smashed egg · " + (N.cost || 0) + " Drops";
    ctx.save();
    ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(8,10,24,0.9)"; ctx.fillStyle = (run.bits || 0) >= (N.cost || 0) ? "#ffe070" : "#ff9a8a";
    ctx.strokeText(label, N.x, N.y + 58); ctx.fillText(label, N.x, N.y + 58);
    ctx.restore();
  }
  /* ---------- fences round the nest (17z33) ----------
   * Spots on a ring round the nest (siege-sim.js). By day, stand at an empty or broken one and hold E
   * (pad Y; on a phone, tap Build and stand still) for a moment: a piece goes up for wood + coins. Standing
   * pieces are posts and two rails; a hurt one leans and loses a rail and shows a bar; a broken one is two
   * stumps. Empty spots show as faint pegs by day so you can see where they go. Shapes, not colour. */
  var fenceHold = null;
  function myWood() { var N = run && run.nest; return N && N.wood ? (N.wood[missionLocalId] || 0) : 0; }
  function fenceSpotInRange(evenAtNight) {
    var N = run && run.nest, F = D.SIEGE && D.SIEGE.fence, i, f, d, best = -1, bd;
    if (!N || !N.fences || !F || (N.night && !evenAtNight)) return -1;
    bd = F.reach * F.reach;
    for (i = 0; i < N.fences.length; i++) {
      f = N.fences[i]; if (f[2] > 0) continue;
      d = (run.x - f[0]) * (run.x - f[0]) + (run.y - f[1]) * (run.y - f[1]);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function tickFenceBuild(dt, held) {
    var F = D.SIEGE && D.SIEGE.fence, i, r;
    if (!fenceHold || !F) return;
    i = fenceSpotInRange();
    /* let go (keys or pad), walked off, or it's night: stop */
    if (i !== fenceHold.i || (!fenceHold.touch && !held) || (fenceHold.touch && run.moving)) { fenceHold = null; return; }
    fenceHold.t += dt;
    if (fenceHold.t < F.hold) return;
    fenceHold = null;
    r = D.simAct ? D.simAct({ type: "siege.build", i: i }) : null;
    if (r && !r.ok) addFloat(run.x, run.y - 28, r.reason || "Can't now", "#ff8080");
  }
  function startFenceBuild(i) {
    fenceHold = { i: i, t: 0, touch: D.input.lastSource === "touch" };
  }
  /* Dec 4 (Isaac: "slime walls... whatever element we are... solid walls... that just look like mounds"): each piece is
   * a mound of goo in your element's colour (home-ui.js THEME accent; slime green while you're Clear), lumpy, shiny on
   * top, with a bubble or two in it. Hurt: it sags lower and gets holes; broken: a flat splat. Empty spots by day: a
   * faint dotted outline where one can go. Shapes, not colour alone. */
  function wallCol() { var TH = D.homeUi && D.homeUi.themeOf ? D.homeUi.themeOf(siegeCastleEl()) : null; return (TH && TH.accent) || "#5ad86a"; }
  function shade(h, k) { h = String(h).replace("#", ""); var n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function c(v) { return Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))); } return "rgb(" + c(r) + "," + c(g) + "," + c(b) + ")"; }
  function drawFence(f, fi) {
    var x = Math.round(f[0]), y = Math.round(f[1]), hp = f[2], max = f[3] || 1, u = hp / max, N = run.nest, F = D.SIEGE.fence;
    var a = Math.atan2((y - N.y) / F.ry, (x - N.x) / F.rx), tx = -Math.sin(a), ty = Math.cos(a) * (F.ry / F.rx), L = Math.sqrt(tx * tx + ty * ty);
    var hw = Math.PI * F.rx / F.spots * 1.02, ex = tx / L * hw, ey = ty / L * hw * 0.62, near = fenceHold && fenceHold.i === fi;
    var col = wallCol(), dk = shade(col, 0.55), lt = shade(col, 1.45), t = run.time || 0, k, n = 7, px, py, rr, H, bob;
    ctx.save();
    if (hp <= 0) {
      if (!f[4]) {
        /* an empty spot: only by day, a faint dotted outline of a mound */
        if (N.night) { ctx.restore(); return; }
        ctx.globalAlpha = near ? 0.9 : 0.4; ctx.fillStyle = col;
        for (k = 0; k <= 8; k++) ctx.fillRect(Math.round(x - ex + 2 * ex * k / 8) - 1, Math.round(y - ey + 2 * ey * k / 8) - 2, 3, 3);
      } else {
        /* broken: a flat splat of goo with a few drops */
        ctx.globalAlpha = 0.85; ctx.fillStyle = dk;
        ctx.beginPath(); ctx.ellipse(x, y, hw * 0.9, 6, Math.atan2(ey, ex), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x - 2, y - 1, hw * 0.6, 4, Math.atan2(ey, ex), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lt; ctx.fillRect(x - 6, y - 3, 3, 2); ctx.fillRect(x + 5, y - 1, 2, 2);
      }
      ctx.restore();
      return;
    }
    /* standing: a row of goo lumps from one end to the other, sagging lower the more it's hurt */
    H = 17 + 12 * Math.max(0.35, u);
    /* your slime just behind it (not in it): see-through, so a low wall never swallows you */
    if (run && Math.abs(run.mx - x) < hw + 14 && run.my < y - 2 && run.my > y - 44 && oozeK(run.mx, run.my) <= 0.02) ctx.globalAlpha = 0.5;
    var wallA = ctx.globalAlpha;
    ctx.globalAlpha = 0.3 * wallA; ctx.fillStyle = "#08100a"; ctx.beginPath(); ctx.ellipse(x, y + 3, hw * 1.05, 6, Math.atan2(ey, ex), 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = wallA;
    function lumps(dr, c, dy) {
      for (k = 0; k < n; k++) {
        px = x - ex + 2 * ex * k / (n - 1); py = y - ey + 2 * ey * k / (n - 1);
        bob = Math.sin(t * 2 + fi + k * 1.3) * 0.8;
        rr = (k === 0 || k === n - 1 ? 0.7 : 1) * (H * 0.62) + ((k * 7 + fi * 3) % 3);
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py - rr * 0.55 + bob + (dy || 0), rr + dr, rr * 0.78 + dr, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    lumps(2, "#140c18");             /* outline */
    lumps(0, dk);                    /* body, shaded */
    lumps(-2.5, col, -1.5);          /* lit face */
    /* shine along the top, and a bubble or two inside */
    ctx.fillStyle = lt;
    for (k = 1; k < n - 1; k += 2) { px = x - ex + 2 * ex * k / (n - 1); py = y - ey + 2 * ey * k / (n - 1); ctx.fillRect(Math.round(px - 3), Math.round(py - H * 0.95), 4, 2); }
    ctx.globalAlpha = 0.7 * wallA; ctx.strokeStyle = lt; ctx.lineWidth = 1;
    var bu = ((t * 0.5 + fi * 0.37) % 1); ctx.beginPath(); ctx.arc(x + ex * 0.3, y + ey * 0.3 - 4 - bu * (H - 6), 2, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = wallA;
    /* holes when it's hurt */
    if (u < 0.7) { ctx.fillStyle = "#140c18"; ctx.beginPath(); ctx.ellipse(x - ex * 0.4, y - ey * 0.4 - H * 0.45, 3, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    if (u < 0.4) { ctx.fillStyle = "#140c18"; ctx.beginPath(); ctx.ellipse(x + ex * 0.45, y + ey * 0.45 - H * 0.35, 4, 3, 0, 0, Math.PI * 2); ctx.fill(); }
    if (u < 1) {
      ctx.fillStyle = "rgba(10,12,20,0.8)"; ctx.fillRect(x - 13, y - H - 16, 26, 5);
      ctx.fillStyle = u > 0.5 ? "#8af07a" : (u > 0.25 ? "#ffd04a" : "#ff5a4a"); ctx.fillRect(x - 12, y - H - 15, Math.max(1, Math.round(24 * u)), 3);
    }
    ctx.restore();
  }
  /* Dec 4 (Isaac: "when you cross your own goo barrier... make like a little mini animation... you ooze out of the wall...
   * don't make it slow you down at all"): your slime goes through your own goo walls at full speed (they only stop
   * dwarves), but now it looks like it: as it passes through a standing wall it squashes low and wide, sinks into the goo
   * (the wall's lip is drawn over its bottom), and blorps out the other side with a splash in the wall's colour. */
  var oozeWas = {};
  function oozeK(x, y) {
    var N = run && run.nest, F = D.SIEGE && D.SIEGE.fence, nx, ny, dn, a, i, f, band = 0.16;
    if (!N || !N.fences || !F) return 0;
    nx = (x - N.x) / F.rx; ny = (y - N.y) / F.ry; dn = Math.sqrt(nx * nx + ny * ny);
    if (Math.abs(dn - 1) >= band) return 0;
    a = Math.atan2(ny, nx); if (a < 0) a += Math.PI * 2;
    i = Math.floor(a / (Math.PI * 2) * F.spots) % F.spots; f = N.fences[i];
    if (!f || f[2] <= 0) return 0;
    var k = 1 - Math.abs(dn - 1) / band;
    return k * k * (3 - 2 * k);              /* eased: soft at the edges, deepest in the middle of the wall */
  }
  /* draw a slime through the wall: squashed by k, sunk into the goo, the wall's lip over its bottom */
  function oozeDraw(key, x, y, draw) {
    var k = oozeK(x, y), was = oozeWas[key] || 0, col;
    if ((was <= 0.02) !== (k <= 0.02)) {                         /* in or out: a splash */
      col = wallCol(); burst(x, y - 4, col, 8, 90); addParticle(x, y - 2, 0, 0, col, 0.3, 14, "ring", false, 0);
    }
    oozeWas[key] = k;
    if (k <= 0.02) { draw(); return; }
    col = wallCol();
    ctx.save();
    ctx.translate(x, y); ctx.scale(1 + 0.32 * k, 1 - 0.42 * k); ctx.translate(-x, -y + 6 * k);
    draw();
    ctx.restore();
    /* the goo it's sinking through, over its bottom half, with drips running off it */
    ctx.save();
    ctx.globalAlpha = 0.85 * k;
    ctx.fillStyle = shade(col, 0.6); ctx.beginPath(); ctx.ellipse(x, y + 1, 22 + 6 * k, 9 + 3 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - 1, 19 + 5 * k, 7 + 2 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(col, 1.45); ctx.fillRect(Math.round(x - 10), Math.round(y - 6 - 2 * k), 6, 2); ctx.fillRect(Math.round(x + 4), Math.round(y - 5 - 2 * k), 4, 2);
    var tt = run.time || 0; ctx.fillStyle = col;
    for (var d = 0; d < 3; d++) { var dx = -12 + d * 12, dy = ((tt * 1.4 + d * 0.37) % 1) * 8; ctx.fillRect(Math.round(x + dx), Math.round(y - 12 * k + dy), 2, 3); }
    ctx.restore();
  }
  /* a ring that fills while you hold E */
  function drawHoldRing(x, y) {
    var F = D.SIEGE.fence, u = fenceHold ? Math.min(1, fenceHold.t / F.hold) : 0;
    ctx.save();
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(8,10,24,0.85)"; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "#ffe070"; ctx.beginPath(); ctx.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function drawFenceLabel() {
    var F = D.SIEGE && D.SIEGE.fence, i = fenceSpotInRange(), f, label, okW, okC;
    if (!F) return;
    if (i < 0) {
      /* 17z33: at night the prompt used to just vanish; say why */
      if (run.nest && run.nest.night && fenceSpotInRange(true) >= 0) {
        ctx.save(); ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(8,10,24,0.9)"; ctx.fillStyle = "#9fb4d8";
        ctx.strokeText("Walls go up by day", run.x, run.y - 92); ctx.fillText("Walls go up by day", run.x, run.y - 92); ctx.restore();
      }
      return;
    }
    f = run.nest.fences[i];
    var wc = F.wood + (F.perWall || 0) * run.nest.fences.filter(function (q) { return q[2] > 0; }).length;   /* Dec 4: dearer for every wall standing */
    okW = myWood() >= wc; okC = !F.coins || (run.bits || 0) >= F.coins;
    /* 17z33: it costs Drops (the counter on your screen); it used to say "coins", which looked like something else */
    label = (kh("interact") ? "Hold " + kh("interact").slice(1) + " · " : "") + (f[4] ? "Rebuild" : "Build") + " goo wall · " + wc + " goo" + (F.coins ? " + " + F.coins + " Drops" : "");
    ctx.save();
    ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(8,10,24,0.9)"; ctx.fillStyle = okW && okC ? "#ffe070" : "#ff9a8a";
    if (!(okW && okC)) label += !okW ? " · need " + (wc - myWood()) + " more goo (knock out dwarves to speed it up)" : " · need " + (F.coins - (run.bits || 0)) + " more Drops";
    ctx.strokeText(label, run.x, run.y - 92); ctx.fillText(label, run.x, run.y - 92);   /* over your head: you stand on the spot */
    ctx.restore();
    if (fenceHold) drawHoldRing(run.x, run.y - 114);     /* over your head, so the keeper doesn't hide it */
  }
  /* a raider (it never turns on you, it only wants the eggs): a little cracked egg with a "!" over it */
  function drawRaiderMark(en) {
    var x = Math.round(en.x), y = Math.round(en.y - (en.radius || 12) - 26), b = Math.sin((run.time || 0) * 6) * 1.5;
    ctx.save();
    ctx.fillStyle = "#1a1210"; ctx.fillRect(x - 7, y - 9 + b, 14, 18);
    ctx.fillStyle = "#fff4dc"; ctx.fillRect(x - 5, y - 7 + b, 10, 14); ctx.fillRect(x - 6, y - 4 + b, 12, 9);
    ctx.fillStyle = "#1a1210"; ctx.fillRect(x - 5, y - 1 + b, 3, 2); ctx.fillRect(x - 2, y + b, 3, 2); ctx.fillRect(x + 1, y - 1 + b, 3, 2);
    ctx.fillStyle = "#ff4a3a"; ctx.fillRect(x + 8, y - 9 + b, 3, 9); ctx.fillRect(x + 8, y + 2 + b, 3, 3);
    ctx.restore();
  }
  function drawNestArrow() {
    var N = run && run.nest, ms = D.modesUi && D.modesUi.siegeState ? D.modesUi.siegeState() : null, s, cx, cy, dx, dy, k, ax, ay, a;
    if (!N || !N.eggs || !ms) return;
    if (!(ms.night || (ms.toNight != null && ms.toNight < 40))) return;
    s = toScreen(N.x, N.y);
    if (s.x > 0 && s.x < viewW && s.y > 0 && s.y < viewH) return;
    /* kept clear of the HUD: further in at the top (the mode chip) and the bottom (the key hints) */
    cx = viewW / 2; cy = viewH / 2; dx = s.x - cx; dy = s.y - cy;
    k = Math.min((viewW / 2 - 80) / Math.max(1, Math.abs(dx)), (viewH / 2 - (dy < 0 ? 100 : 96)) / Math.max(1, Math.abs(dy)));
    ax = cx + dx * k; ay = cy + dy * k; a = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(ax, ay);
    ctx.globalAlpha = 0.85 + 0.15 * Math.sin((run.time || 0) * 6);
    ctx.fillStyle = "rgba(12,14,28,0.88)"; ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffe070"; ctx.lineWidth = 3; ctx.stroke();
    if (D.sprites.drawEgg) { ctx.save(); ctx.scale(0.85, 0.85); D.sprites.drawEgg(ctx, nestEggFrame(0), 0, 14, 0, false, false, 0); ctx.restore(); }
    ctx.rotate(a); ctx.fillStyle = "#ffe070"; ctx.strokeStyle = "#1a1408"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(30, -11); ctx.lineTo(30, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /* the spot your partner was told to attack (17z33): a target, shrinking as the order runs out */
  function drawStrikeMarker() {
    var g = run && run.strikeMark, max = (D.GROUND_STRIKE && D.GROUND_STRIKE.sec) || 3, u, r, a, k, x, y;
    if (!g) return;
    g.t -= frameStep;
    if (g.t <= 0 || isEggForm(run.form)) { run.strikeMark = null; return; }
    u = g.t / max; r = 14 + 6 * u; x = Math.round(g.x); y = Math.round(g.y);
    ctx.save();
    ctx.globalAlpha = Math.min(1, 0.35 + u);
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(10,8,20,0.75)";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = "#ffb24a";
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); ctx.stroke();   /* empties as time runs out */
    for (k = 0; k < 4; k++) {
      a = k * Math.PI / 2 + (run.time || 0) * 1.5;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6)); ctx.lineTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5)); ctx.stroke();
    }
    ctx.fillStyle = "#fff0d0"; ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.restore();
  }
  function drawGoMarker() {
    var g = run && run.goMark, u, r;
    if (!g) return;
    g.t -= frameStep;
    if (g.t <= 0) { run.goMark = null; return; }
    u = g.t / 1.1; r = 6 + 16 * u;
    ctx.save();
    ctx.globalAlpha = Math.min(1, u * 2);
    ctx.strokeStyle = "#7cf0c0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(g.x, g.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e8fff4";
    ctx.fillRect(Math.round(g.x) - 1, Math.round(g.y) - 1, 3, 3);
    ctx.restore();
  }
  /* Gold corner brackets around the enemy the player clicked. */
  function drawFocusMarker() {
    var fe = focusedEnemy();
    if (!fe) return;
    var r = Math.max(16, (fe.radius || 12) * 1.5);
    var cy = fe.y - (fe.radius || 12) * 0.6;
    var pulse = 1 + Math.sin((run.time || 0) * 9) * 0.08 + (run.focusMarkT > 0 ? run.focusMarkT * 0.8 : 0);
    var h = Math.round(r * pulse), k = Math.max(5, Math.round(h * 0.45));
    var x0 = Math.round(fe.x), y0 = Math.round(cy);
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(10,8,20,0.75)";
    var pass, sides = [[-1, -1], [1, -1], [-1, 1], [1, 1]], si, sx, sy;
    for (pass = 0; pass < 2; pass++) {
      if (pass === 1) { ctx.lineWidth = 2; ctx.strokeStyle = "#ffd200"; }
      for (si = 0; si < 4; si++) {
        sx = sides[si][0]; sy = sides[si][1];
        ctx.beginPath();
        ctx.moveTo(x0 + sx * h, y0 + sy * (h - k));
        ctx.lineTo(x0 + sx * h, y0 + sy * h);
        ctx.lineTo(x0 + sx * (h - k), y0 + sy * h);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function pointerWorld() {
    var ptr = D.input && D.input.pointer;
    if (!ptr || !ptr.inCanvas) return null;
    if (D.input && D.input.camera && D.input.camera.gesturing) return null;
    if (D.gl && D.gl.screenToWorld) {
      return D.gl.screenToWorld(ptr, { x: camX, y: camY, viewW: viewW, viewH: viewH, zoom: camZoom(), rot: camRot() });
    }
    return { x: camX + (ptr.x - viewW / 2), y: camY + (ptr.y - viewH / 2) };
  }
  function angleDiff(a, b) {
    var d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }
  function syncAim() {
    if (!run) return 0;
    if (D.input && D.input.aimStick) {
      run.aim = D.input.aimAngle;
      return run.aim;
    }
    var pw = pointerWorld();
    if (pw) {
      run.aim = Math.atan2(pw.y - run.y, pw.x - run.x);
      if (D.input && D.input.setAimAngle) D.input.setAimAngle(run.aim);
      return run.aim;
    }
    if (run.aim == null) run.aim = run.facing >= 0 ? 0 : Math.PI;
    return run.aim;
  }
  function throwRange() {
    return ((D.CAPTURE && D.CAPTURE.range) || 92) * 2.2;
  }
  function captureTarget() {
    if (!run || run.mode === "siege") return null;          /* Dec 5: nothing to catch in Night Siege */
    var i, e, d, ang, da, score, best = null, bestScore = -1e9;
    var range = throwRange();
    var nearRange = (D.CAPTURE && D.CAPTURE.range) || 92;
    var aim = syncAim();
    var pw = pointerWorld();
    var mouseBest = null, mouseD = 36;
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      if (e.dead || e.plague) continue;          /* an infected slime cannot be caught */
      d = Math.sqrt(dist2(run.x, run.y, e.x, e.y));
      if (pw) {
        var md = Math.sqrt(dist2(pw.x, pw.y, e.x, e.y));
        if (md < mouseD && d <= range) { mouseD = md; mouseBest = e; }
      }
      ang = Math.atan2(e.y - run.y, e.x - run.x);
      da = angleDiff(ang, aim);
      if (d <= range && da < 0.55) {
        score = (1 - da / 0.55) * 2 + (1 - d / range);
        if (score > bestScore) { bestScore = score; best = e; }
      } else if (!best && d <= nearRange) {
        best = e;
        bestScore = -d;
      }
    }
    return mouseBest || best;
  }
  function drawAim() {
    if (!run || state !== "playing") return;
    /* The aim still follows the pointer, but nothing is drawn for it: no
     * line from the ghost and no dot (removed Nov 16). */
    syncAim();
    ctx.save();
    var tgt = captureTarget();
    if (tgt) {
      ctx.strokeStyle = "rgba(255,224,80,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tgt.x, tgt.y - 4, (tgt.radius || 12) + 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (run.chipThrow) {
      var u = 1 - (run.chipThrow.t / (run.chipThrow.max || 0.16));
      var cx = run.chipThrow.x + (run.chipThrow.tx - run.chipThrow.x) * u;
      var cy = run.chipThrow.y + (run.chipThrow.ty - run.chipThrow.y) * u;
      ctx.fillStyle = "#6ad0ff";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function captureEligible(e, force) {
    if (!e) return { ok: false, reason: "No foe nearby" };
    var def = D.ENEMIES[e.type];
    /* Dec 5 (Isaac: "the catch option is still there while I am playing Night Siege, hovering over the dwarves... get rid
       of anything to do with catching in Night Siege"): no CATCH mark, prompt or button there, and never on a dwarf */
    if ((run && run.mode === "siege") || (def && def.dwarf) || (D.dwarves && D.dwarves.kindOf && D.dwarves.kindOf(e.type))) return { ok: false, reason: "Nothing to catch here" };
    if (def && def.boss && !(e && e.emperor)) return { ok: false, reason: "Can't capture bosses" };
    var hpRatio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
    return { ok: true, hpRatio: hpRatio };
  }
  /* Dec 3: chest items (data.js LOOT, js/net/loot-sim.js) */
  function lootDef(id) { var L = (D.LOOT && D.LOOT.list) || [], i; for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function lootLine() {
    if (!run || !run.loot) return "";
    var out = [], id, d;
    for (id in run.loot) { d = lootDef(id); if (d && run.loot[id] > 0) out.push(d.name + (run.loot[id] > 1 ? " x" + run.loot[id] : "")); }
    return out.length ? "Items: " + out.join(" · ") : "";
  }
  /* E beside a gloom pylon or a data cache (data.js TERRAIN) */
  function usableProp() {
    if (!run || run.ended || run.downed || !D.world || !D.world.usableNear || !D.TERRAIN) return null;
    return D.world.usableNear(run.x, run.y, D.TERRAIN.useRadius || 78);
  }
  /* 17z33 sweep: what E would do right now, in the same order as interactNow, so only that one shows the key
   * (a pylon chest, a slime to catch and a data cache can all be in reach at once) */
  function interactWhat() {
    if (!run || state !== "playing") return null;
    if (merchantInRange()) return "shop";
    if (nestRepairInRange() || fenceSpotInRange() >= 0) return "siege";
    if (usableProp()) return "prop";
    if (missionAuth && chestInReach()) return "chest";
    if (missionAuth && myCatchInReach()) return "catch";
    return null;
  }
  function tryUseProp() {
    var u = usableProp(), res;
    if (!u || !missionAuth) return false;
    res = missionAuth.act({ type: "prop.use", id: missionLocalId, tx: u.tx, ty: u.ty });
    if (res && !res.ok && res.reason) addFloat(run.x, run.y - 40, res.reason, "#ffd36a");
    return !!(res && res.ok);
  }

  /* how high off the ground a leaping slime is right now (0 when it is not leaping) */
  var leaps = {};
  var budBarUp = 0;
  var myHop = { on: false, t0: 0, t: 0 };
  function leapLift(id) {
    var L = leaps[String(id)], k;
    if (!L || !run) return 0;
    k = (run.time - L.t0) / L.dur;
    if (k < 0 || k >= 1) { delete leaps[String(id)]; return 0; }
    return Math.sin(Math.PI * k) * L.h;
  }

  /* ---------- the horde (Dec 1, Isaac; rules in data.js HORDE, js/net/horde-sim.js) ---------- */
  var HORDE_STAGE = { "Seedling I": 0, "Seedling II (Squire)": 1, "Young (Knight)": 2, "Grown (Baron)": 3, "Warden": 3, "Full (King)": 4, "King (Emperor)": 5, "King (Emperor+)": 5 };
  function hordeRankOf(type) { var d = D.ENEMIES && D.ENEMIES[type]; return d && HORDE_STAGE[d.stageDisplay] != null ? HORDE_STAGE[d.stageDisplay] : 2; }
  function hordeCostOf(type) { var H = D.HORDE; return H ? H.cost[Math.min(H.cost.length - 1, hordeRankOf(type))] : 1; }
  function hordeAct(type, eid) {
    if (!missionAuth || !run) return;
    var res = missionAuth.act({ type: type, id: missionLocalId, eid: eid }) || { ok: false };
    if (!res.ok) { if (res.reason) { showNoticeToast(res.reason); noticeToastTimer = 2.5; } return; }
    applyMissionSnapshot(takeMissionSnapshot());
    sfx("ui"); statsUi.sig = ""; tickStats(); updateHud();
  }
  /* a slime of a keeper's horde: a ring under it, gold for yours */
  function drawHordeMark(en) {
    var mine = en.rally != null && String(en.rally) === String(run.myId), r = (en.radius || 10) + 5, top = Math.round(en.y - (en.radius || 10) * 2 - 9), x = Math.round(en.x);
    ctx.save();
    ctx.globalAlpha = 0.6 + Math.sin(run.time * 4 + en._id) * 0.12; ctx.strokeStyle = mine ? "#ffd23a" : "#9fd0ff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(en.x, en.y - 1, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    /* a little pennant over its head */
    ctx.fillStyle = "rgba(10,10,20,0.85)"; ctx.fillRect(x - 4, top - 1, 9, 7);
    ctx.fillStyle = mine ? "#ffd23a" : "#9fd0ff"; ctx.fillRect(x - 3, top, 7, 3); ctx.fillRect(x - 2, top + 3, 5, 1); ctx.fillRect(x - 1, top + 4, 3, 1);
    /* health, so you can see one about to fall */
    if (en.hp < en.maxHp) {
      var w = Math.max(14, r * 1.6), f = Math.max(0, Math.min(1, en.hp / Math.max(1, en.maxHp)));
      ctx.fillStyle = "rgba(10,10,20,0.85)"; ctx.fillRect(Math.round(en.x - w / 2) - 1, Math.round(en.y + 5), Math.round(w) + 2, 5);
      ctx.fillStyle = f > 0.5 ? "#7cf0a0" : (f > 0.25 ? "#ffd23a" : "#ff6a5a"); ctx.fillRect(Math.round(en.x - w / 2), Math.round(en.y + 6), Math.round(w * f), 3);
    }
    ctx.restore();
  }

  /* one of a wild horde: a little red pennant, so a band reads as a band */
  function drawWildHordeMark(en) {
    var top = Math.round(en.y - (en.radius || 10) * 2 - 10 + Math.sin(run.time * 3 + en._id) * 1.5), x = Math.round(en.x);
    ctx.save();
    ctx.fillStyle = "rgba(10,10,20,0.85)"; ctx.fillRect(x - 1, top - 1, 3, 10); ctx.fillRect(x + 1, top - 1, 8, 7);
    ctx.fillStyle = "#d8dce8"; ctx.fillRect(x, top, 1, 8);
    ctx.fillStyle = "#e8483a"; ctx.fillRect(x + 1, top, 6, 2); ctx.fillRect(x + 1, top + 2, 5, 1); ctx.fillRect(x + 1, top + 3, 6, 2);
    ctx.restore();
  }

  /* ---------- recruiting a defeated slime (17z33 catching, Dec 1 the horde) ---------- */
  function mineId(owner) { return String(owner) === String(missionLocalId) || (!online() && owner === "local"); }
  function myCatchInReach() {
    var L = run && run.catches, i, c, R = (D.CAPTURE && D.CAPTURE.range) || 92, best = null, bd = R * R, d;
    for (i = 0; i < (L || []).length; i++) { c = L[i]; if (!mineId(c[4])) continue; d = dist2(run.x, run.y, c[2], c[3]); if (d <= bd) { bd = d; best = c; } }
    return best;
  }
  function catchResult(ok, form, x, y) {
    if (x == null) { x = run.x; y = run.y; }
    run.chipThrow = { x: run.x, y: run.y - 8, tx: x, ty: y - 8, t: 0.16, max: 0.16 };
    run.captureFx = { x: x, y: y, t: 0.85, ok: ok, form: form };
    burst(x, y, ok ? "#6ad0ff" : "#c0b8a0", ok ? 22 : 12, 160);
    if (ok) { addFloat(x, y - 36, kindName(form) + " joins your horde!", "#6ad0ff"); sfx("level"); }
    else { addFloat(x, y - 36, "It slipped away...", "#c0b8a0"); sfx("hurt"); }
    updateHud();
  }
  function drawCatchSpot(c) {
    var mine = mineId(c[4]), x = c[2], y = c[3], t = run.time || 0, left = c[5], near = mine && eTarget === "catch" && dist2(run.x, run.y, x, y) <= Math.pow((D.CAPTURE && D.CAPTURE.range) || 92, 2), lab, w, fade = left < 4 ? 0.45 + 0.4 * Math.abs(Math.sin(t * 8)) : 1;
    ctx.save();
    /* a ring on the ground that empties as time runs out */
    ctx.globalAlpha = 0.9 * fade;
    ctx.lineWidth = 3; ctx.strokeStyle = mine ? "#ffd23a" : "#8a94b8";
    ctx.beginPath(); ctx.arc(x, y + 2, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left / ((D.HORDE && D.HORDE.waitSec) || 14))); ctx.stroke();
    /* the slime, down on its side */
    ctx.globalAlpha = 0.85 * fade;
    ctx.translate(x, y); ctx.rotate(-Math.PI / 2 * 0.92);
    try { if (D.sprites && D.sprites.drawEnemy) D.sprites.drawEnemy(ctx, c[1], 0, 6, 0, false, 1, 1); } catch (e) {}
    ctx.restore();
    ctx.save();
    ctx.font = "bold 12px Trebuchet MS, sans-serif"; ctx.textAlign = "center";
    lab = mine ? (near ? (D.input && D.input.prompt ? D.input.prompt("interact", "Recruit") : "E: Recruit") + " " + kindName(c[1]) + " (" + (c[6] || 1) + " slot" + ((c[6] || 1) > 1 ? "s" : "") + ")" : "Walk up to recruit " + kindName(c[1])) + "  \u00b7  " + Math.ceil(left) + " s"
      : (((online() && online().playerName && online().playerName(c[4])) || "Another player") + "'s to recruit");
    w = ctx.measureText(lab).width + 14;
    ctx.fillStyle = "rgba(8,10,24,0.85)"; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 56), Math.round(w), 18);
    ctx.fillStyle = mine ? (near ? "#ffd23a" : "#ffe9a8") : "#aab4ca"; ctx.fillText(lab, x, Math.round(y - 43));
    ctx.restore();
  }
  function tryCapture(opts) {
    opts = opts || {};
    if (!run || run.ended) return { ok: false, reason: "no run" };
    if (missionAuth) {
      if ((opts.force || opts.roll != null || opts.chance != null || opts.free) && !missionAuth.allowDebugIntents) {
        return { ok: false, reason: "rejected" };
      }
      /* 17z33: one try at a slime you beat, lying in reach (the host picks which; online the result comes back) */
      var sp = myCatchInReach();
      var cap = missionAuth.act({ type: "capture", id: missionLocalId, spot: sp ? sp[0] : null }) || { ok: false };
      applyMissionSnapshot(takeMissionSnapshot());
      if (cap.pending) return cap;
      if (cap.tried) catchResult(!!cap.ok, cap.form, cap.x, cap.y);
      else if (cap.reason && cap.reason !== "rejected") addFloat(run.x, run.y - 28, cap.reason, "#ff8080");
      updateHud();
      return cap;
    }
    if (state !== "playing" && !opts.force && opts.chance == null && opts.roll == null) return { ok: false, reason: "not playing" };
    var e = opts.enemy || captureTarget();
    var elig = captureEligible(e, opts.force);
    if (!elig.ok) {
      addFloat(run.x, run.y - 28, elig.reason, "#ff8080");
      return { ok: false, reason: elig.reason };
    }
    if (!opts.force && !chargeReadyFor(e)) {
      var why = chargeBlockReason(e);
      addFloat(run.x, run.y - 28, why, "#ff8080");
      return { ok: false, reason: why, blocked: "charge", kills: captureKills() };
    }
    if (!opts.force && !opts.free && !takeFromBag("dataChip")) {
      addFloat(run.x, run.y - 28, "Need a Goo Chip", "#ff8080");
      return { ok: false, reason: "Need a Goo Chip" };
    }
    run.chipThrow = { x: run.x, y: run.y - 8, tx: e.x, ty: e.y - 8, t: 0.16, max: 0.16 };
    var chance = opts.chance != null ? opts.chance : (opts.force ? 1 : D.captureChance(e, run));
    var roll = opts.roll != null ? opts.roll : Math.random();
    var success = roll < chance;
    resetCaptureCharge();
    run.captureFx = { x: e.x, y: e.y, t: 0.85, ok: success, form: e.type };
    burst(e.x, e.y, success ? "#6ad0ff" : "#ff8080", success ? 22 : 10, 160);
    if (success) {
      var form = e.type;
      e.dead = true;
      addFloat(e.x, e.y - 36, "Captured!", "#6ad0ff");
      sfx("level");
      joinCaptured(form);
    } else {
      addFloat(e.x, e.y - 36, "Broke free!", "#ff8080");
      sfx("hurt");
    }
    updateHud();
    return { ok: success, chance: chance, roll: roll, form: e.type };
  }
  function allyRecord(form) {
    var sp = D.SPECIES[form] || D.ENEMIES[form] || {};
    return { form: form, name: sp.name || form, stage: sp.stage || "", attribute: sp.attribute || "" };
  }
  function joinCaptured(form) {
    if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(form, true);
    if (!run.ally) spawnAlly(form);
    else if (run.reserve.length >= D.CAPTURE.reserveMax) {
      addFloat(run.x, run.y - 40, "Reserve full", "#ffe080");
    } else {
      run.reserve.push(allyRecord(form));
      addFloat(run.x, run.y - 40, ((D.SPECIES[form] && D.SPECIES[form].name) || form) + " in reserve", "#6ad0ff");
    }
  }
  function spawnAlly(form, x, y) {
    var sp = D.SPECIES[form] || {};
    var en = D.ENEMIES[form] || {};
    var base = sp.base || {};
    var pos = snapWalkable(x != null ? x : run.x + 40, y != null ? y : run.y - 20, actorRad(form), 240);
    var maxHp = Math.max(20, Math.round((base.maxHp || en.hp || 40) * ((D.CAPTURE && D.CAPTURE.allyHpMul) || 0.85)));
    var wpn = base.startWeapon || sp.startWeapon || "emberLob";
    if (!D.WEAPONS[wpn]) wpn = "emberLob";
    run.ally = {
      form: form,
      x: pos.x,
      y: pos.y,
      facing: 1,
      moving: false,
      hp: maxHp,
      maxHp: maxHp,
      invuln: 0.4,
      weapon: { id: wpn, level: 1, cd: 0.25 },
      target: null
    };
    if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(form, true);
    addFloat(pos.x, pos.y - 32, ((sp.name) || form) + " joins!", "#6ad0ff");
    return run.ally;
  }
  function withdrawAlly(reason) {
    if (!run || !run.ally) return;
    var rec = allyRecord(run.ally.form);
    addFloat(run.ally.x, run.ally.y - 28, reason || "Ally retreated!", "#c0a0ff");
    if (run.reserve.length < D.CAPTURE.reserveMax) run.reserve.push(rec);
    run.ally = null;
  }
  function swapAlly(index) {
    if (!run || index < 0 || index >= run.reserve.length) return false;
    var next = run.reserve[index];
    var prev = run.ally ? allyRecord(run.ally.form) : null;
    run.reserve.splice(index, 1);
    if (prev) run.reserve.push(prev);
    spawnAlly(next.form, run.x + 40, run.y - 16);
    if (state === "paused") renderPause();
    return true;
  }
  function hurtAlly(dmg) {
    if (!run || !run.ally || run.ally.invuln > 0 || isEggForm(run.ally.form)) return;
    run.ally.hp -= dmg;
    run.ally.invuln = 0.4;
    burst(run.ally.x, run.ally.y, "#ffb080", 6, 80);
    if (run.ally.hp <= 0) withdrawAlly("Ally retreated!");
  }
  function updateAlly(dt) {
    var a = run && run.ally;
    if (!a) return;
    a.invuln = Math.max(0, a.invuln - dt);
    var L = D.CAPTURE;
    var dT = Math.sqrt(dist2(a.x, a.y, run.x, run.y));
    var desiredX = a.x, desiredY = a.y;
    var target = nearestEnemy(a.x, a.y);
    a.target = target;
    if (target) {
      var ed = Math.sqrt(dist2(a.x, a.y, target.x, target.y));
      if (ed > 70) { desiredX = target.x; desiredY = target.y; }
      if (target.x !== a.x) a.facing = target.x < a.x ? -1 : 1;
    } else if (dT > L.allyComfort) {
      desiredX = run.x;
      desiredY = run.y;
    }
    var vx = desiredX - a.x, vy = desiredY - a.y;
    var sp = (D.SPECIES[a.form] && D.SPECIES[a.form].base && D.SPECIES[a.form].base.speed) || 70;
    sp *= 0.95;
    var l = len(vx, vy);
    if (l > 4) {
      var pos = slideMove(a.x, a.y, (vx / l) * sp * dt, (vy / l) * sp * dt, actorRad(a.form), crossOf(a.form));
      a.moving = Math.abs(pos.x - a.x) + Math.abs(pos.y - a.y) > 0.2;
      a.x = pos.x;
      a.y = pos.y;
    } else a.moving = false;
    if (dT > L.allyLeash * 1.8) {
      var back = snapWalkable(run.x + 36, run.y - 16, actorRad(a.form), 200);
      a.x = back.x;
      a.y = back.y;
    }
    updateAllyWeapon(dt, a);
  }
  function updateAllyWeapon(dt, a) {
    if (!a.weapon) return;
    var def = D.WEAPONS[a.weapon.id];
    if (!def) return;
    var lv = def.levels[Math.min(a.weapon.level, def.maxLevel) - 1];
    a.weapon.cd -= dt;
    if (a.weapon.cd > 0) return;
    var target = a.target || nearestEnemy(a.x, a.y);
    if (!target) return;
    a.weapon.cd = (lv.cooldown || 1) * D.CAPTURE.allyCd;
    var ang = Math.atan2(target.y - a.y, target.x - a.x);
    fireAllyShot(def, lv, ang, a);
  }
  function fireAllyShot(def, lv, ang, a) {
    var n = norm(Math.cos(ang), Math.sin(ang));
    var kind = def.type === "nova" ? "nova" : (def.type === "missile" ? "missile" : "projectile");
    var sp = D.SPECIES[a.form] || {};
    var dmg = (lv.damage || 6) * ((sp.base && sp.base.damage) || 1) * (run.stats.damageMul || 1) * D.CAPTURE.allyDmg;
    if (run.atkBoost > 0) dmg *= D.CAPTURE.atkBoostMul;
    if (a.target) {
      var reach = (a.target.radius || 12) + (lv.radius || 6) + 22;
      if (dist2(a.x, a.y, a.target.x, a.target.y) <= reach * reach) {
        hurtEnemy(a.target, dmg, a.target.x - a.x, a.target.y - a.y, 16);
      }
    }
    if (def.type === "aura" || def.type === "orbit") {
      var j, e;
      for (j = 0; j < enemies.length; j++) {
        e = enemies[j];
        if (dist2(a.x, a.y, e.x, e.y) <= Math.pow((lv.radius || 40) + e.radius, 2)) {
          hurtEnemy(e, dmg, e.x - a.x, e.y - a.y, 16);
        }
      }
      return;
    }
    bullets.push({
      x: a.x + n.x * 14,
      y: a.y + n.y * 8,
      vx: n.x * (lv.speed || 220),
      vy: n.y * (lv.speed || 220),
      damage: dmg,
      radius: lv.radius || 6,
      pierce: lv.pierce || 0,
      life: lv.life || 1.6,
      color: def.color,
      glow: def.glow,
      kind: kind,
      knockback: lv.knockback || 0,
      homing: lv.homing || 0,
      explode: lv.explode || 0,
      slow: lv.slow,
      slowTime: lv.slowTime,
      hit: {},
      fromAlly: true
    });
  }
  function updateOrbs(dt) {
    var i, o, magnet, d, n, pull;
    magnet = D.KEEPER.magnet * run.stats.magnetMul;
    for (i = orbs.length - 1; i >= 0; i--) {
      o = orbs[i];
      o.vy += 90 * dt;
      o.vx *= 0.9;
      o.vy *= 0.9;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      d = Math.sqrt(dist2(o.x, o.y, run.x, run.y));
      if (d < magnet || o.magnet) {
        o.magnet = true;
        n = norm(run.x - o.x, run.y - o.y);
        pull = 420 + (magnet - d) * 2;
        o.x += n.x * pull * dt;
        o.y += n.y * pull * dt;
        d = Math.sqrt(dist2(o.x, o.y, run.x, run.y));
        if (!reducedFx && o.kind === "xp" && Math.random() < 0.12) {
          addParticle(o.x, o.y, n.x * 40, n.y * 40, "#7cf0c0", 0.16, 2, "trail", true, 0);
        }
      }
      if (d < D.PLAYER.pickupRadius + 8) {
        if (eatOrb(o) !== false) orbs.splice(i, 1);
        continue;
      }
      if (o.kind === "heal" && tryCpuHealPickup(o)) {
        orbs.splice(i, 1);
      }
    }
  }

  function updateCare(dt) {
    var c = D.CARE;
    if (run.streakTimer > 0) {
      run.streakTimer -= dt;
      if (run.streakTimer <= 0) run.killStreak = 0;
    }
    run.desperation = run.hp > 0 && run.hp / run.maxHp < c.desperationHpRatio;
    if (run.desperation) {
      run.desperationTime = (run.desperationTime || 0) + dt;
    }
    if (run.evoLock > 0) run.evoLock = Math.max(0, run.evoLock - dt);
    if (D.rarity && D.rarity.tick) {
      D.rarity.tick(run, dt, { dist: Math.sqrt(dist2(run.x, run.y, run.mx, run.my)) });
    }
  }

  /* ---------- Level & evolution ---------- */
  function tryLevel() {
    while (run.xp >= run.xpNext) {
      run.xp -= run.xpNext;
      run.level += 1;
      run.xpNext = xpNeeded(run.level);
      pendingLevels += 1;
    }
    if (pendingLevels > 0 && state === "playing") openLevelUp();
  }

  function buildPool() {
    var pool = [];
    var owned = {};
    var i, id, w, def, st, lv;
    for (i = 0; i < run.weapons.length; i++) owned[run.weapons[i].id] = run.weapons[i];
    for (id in D.WEAPONS) {
      def = D.WEAPONS[id];
      if (def.signature) continue;
      if (owned[id]) {
        if (owned[id].level < def.maxLevel) {
          lv = owned[id].level + 1;
          pool.push({ kind: "weapon", id: id, next: lv, title: def.name, desc: def.summary, label: "Lv " + owned[id].level + " → " + lv });
        }
      } else {
        pool.push({ kind: "weapon", id: id, next: 1, title: def.name, desc: def.summary, label: "New ability" });
      }
    }
    for (id in D.STAT_UPGRADES) {
      st = D.STAT_UPGRADES[id];
      lv = run.statLevels[id] || 0;
      if (lv < st.maxLevel) {
        pool.push({ kind: "stat", id: id, next: lv + 1, title: st.name, desc: st.summary, label: "Lv " + lv + " → " + (lv + 1) });
      }
    }
    return pool;
  }


  function ensureSession(opts) {
    opts = opts || {};
    if (!run || !D.session) return null;
    var botCount = opts.botCount != null ? opts.botCount : (run.cpuBots != null ? run.cpuBots : selectedCpuBots);
    var needFresh = !run.session || opts.freshSession || opts.botForms || opts.botNames || opts.botTiers || opts.botCount != null;
    if (run.session && !needFresh && run.session.bots && run.session.bots().length !== botCount) needFresh = true;
    if (needFresh) {
      run.session = D.session.createLocal({
        seed: (run.worldSeed || 1) ^ ((opts.salt || 0) >>> 0),
        local: { name: "You", keeperId: run.keeperId || "junior", form: run.form },
        botForms: opts.botForms,
        botNames: opts.botNames,
        botTiers: opts.botTiers,
        botCount: botCount
      });
    }
    var loc = run.session.local && run.session.local();
    if (loc) {
      loc.form = isEggForm(run.form) && D.SPECIES[run.form] ? (D.SPECIES[run.form].hatchTo || run.form) : run.form;
      loc.keeperId = run.keeperId || loc.keeperId;
    }
    return run.session;
  }

  function startBrawl(opts) {
    if (D.BRAWL_OFF) return false;
    if (!run || run.ended) return false;
    if (!D.brawl || !D.brawl.begin) return false;
    opts = opts || {};
    var sess = ensureSession(opts);
    if (!sess) return false;
    if (!missionAuth) {
      run.lastBrawlLevel = run.level;
      run.pendingBrawl = false;
    }
    setState("brawl");
    var result = D.brawl.begin(Object.assign({ session: sess }, opts));
    if (result && result.skipped) {
      if (state === "brawl") setState("playing");
      addFloat(run.x, run.y - 28, "Brawl skipped — no challengers", "#ffe080");
      return false;
    }
    return true;
  }

  function maybeStartBrawl() {
    if (D.BRAWL_OFF) return false;                 /* data.js: PvP is real time on the map, no brawl screen */
    if (!run || state === "evolution" || state === "brawl") return false;
    if (missionAuth) {
      if (missionAuth.sim && missionAuth.sim.phase === "brawl") return startBrawl({ fromAuth: true });
      if (!run.pendingBrawl) return false;
      return startBrawl({ fromAuth: true });
    }
    if (!D.brawl || !D.brawl.shouldBrawl || !D.brawl.shouldBrawl(run)) return false;
    return startBrawl();
  }



  function resumeAfterIntermission() {
    if (state !== "playing") return;
    maybeStartBrawl();
  }



  function followAuthLifecycle() {
    if (!missionAuth || !run) return;
    var phase = missionAuth.sim && missionAuth.sim.phase;
    if (phase === "brawl") maybeStartBrawl();
    else if (state === "playing") {
      maybeStartBrawl();
    }
  }

  function takeUpgrade(choice) {
    var i, found = false;
    if (missionAuth) {
      var up = missionAuth.act({ type: "levelup", id: missionLocalId, kind: choice.kind, choice: choice.id, token: choice.token });
      if (!up || !up.ok) return;
      pendingLevels = up.pending;
      applyMissionSnapshot(takeMissionSnapshot());
      sfx("pick");
    } else {
    if (choice.kind === "weapon") {
      for (i = 0; i < run.weapons.length; i++) {
        if (run.weapons[i].id === choice.id) {
          run.weapons[i].level = choice.next;
          found = true;
        }
      }
      if (!found) run.weapons.push({ id: choice.id, level: 1, cd: 0.1 });
    } else if (choice.kind === "stat") {
      run.statLevels[choice.id] = choice.next;
      rebuildStats();
    }
    sfx("pick");
      pendingLevels = Math.max(0, pendingLevels - 1);
    }
    if (pendingLevels > 0) openLevelUp();
    else {
      setState("playing");
      checkEvolution();
      if (state === "playing") resumeAfterIntermission();
    }
  }

  function decorateOffer(ch) {
    var def, st;
    if (ch.kind === "weapon") {
      def = D.WEAPONS && D.WEAPONS[ch.id];
      ch.title = ch.title || (def && def.name) || ch.id;
      ch.desc = ch.desc || (def && def.summary) || "";
      ch.label = ch.label || (ch.next === 1 ? "New move" : ("Lv " + (ch.next - 1) + " → " + ch.next));
    } else {
      st = D.STAT_UPGRADES && D.STAT_UPGRADES[ch.id];
      ch.title = ch.title || (st && st.name) || ch.id;
      ch.desc = ch.desc || (st && st.summary) || "";
      ch.label = ch.label || ("Lv " + ((ch.next || 1) - 1) + " → " + ch.next);
    }
    return ch;
  }
  function openLevelUp() {
    var pool, picks = [], i, k, copy;
    if (missionAuth) {
      if (!(run.levelOffers && run.levelOffers.length) && missionAuth.progression && missionAuth.sim) {
        var lp = missionAuth.sim.player(missionLocalId) || missionAuth.sim.players[0];
        if (lp) missionAuth.progression.rollOffers(lp);
        if (lp && lp.levelOffers) run.levelOffers = lp.levelOffers;
      }
      picks = (run.levelOffers || []).map(decorateOffer);
    } else {
      pool = buildPool();
      copy = pool.slice();
      for (i = 0; i < 3 && copy.length; i++) {
        k = (Math.random() * copy.length) | 0;
        picks.push(copy.splice(k, 1)[0]);
      }
    }
    if (!picks.length) {
      pendingLevels = 0;
      setState("playing");
      return;
    }
    sfx("level");
    el.levelupSub.textContent = "Level " + run.level + " — pick one. A / Enter / tap to confirm.";
    el.levelupCards.innerHTML = "";
    for (i = 0; i < picks.length; i++) {
      (function (ch, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        var rarity = ch.kind === "stat" ? "common" : (ch.next === 1 ? "rare" : "uncommon");
        btn.className = "card is-" + rarity + (idx === 0 ? " is-selected" : "");
        btn.innerHTML = '<div class="card-top"><canvas class="card-ico" width="36" height="36"></canvas><div class="kind"></div></div>' +
          '<div class="title"></div><div class="lvl"></div><div class="desc"></div>';
        btn.querySelector(".kind").textContent = (ch.kind === "weapon" ? (ch.from ? "Move evolves" : (ch.next === 1 ? "New move" : "Upgrade")) : "Stat") + " · " + rarity;
        btn.querySelector(".title").textContent = ch.title;
        btn.querySelector(".lvl").textContent = ch.label;
        btn.querySelector(".desc").textContent = ch.desc;
        var ico = D.sprites.getIcon && D.sprites.getIcon(ch.id);
        if (ico && D.moveIcons && D.moveIcons.paint) D.moveIcons.paint(btn.querySelector(".card-ico"), ico, 36);
        else if (ico) {
          var ic = btn.querySelector(".card-ico").getContext("2d");
          ic.imageSmoothingEnabled = false;
          ic.drawImage(ico, 0, 0, 36, 36);
        }
        btn.addEventListener("click", function () { takeUpgrade(ch); });
        el.levelupCards.appendChild(btn);
      })(picks[i], i);
    }
    setState("levelup");
  }

  function noteFaint() {
    run.faint = D.FAINT.duration;
    run.desperation = false;
    run.faints = (run.faints || 0) + 1;
    run.careMistakes = (run.careMistakes || 0) + 1;
    if (D.rarity && D.rarity.noteFaintSignal) D.rarity.noteFaintSignal(run);
  }

  function recordKill(type, def) {
    run.killsSpecies = run.killsSpecies || {};
    run.killsAttribute = run.killsAttribute || {};
    run.killsSpecies[type] = (run.killsSpecies[type] || 0) + 1;
    var attr = (def && def.attribute) || (D.SPECIES[type] && D.SPECIES[type].attribute);
    if (attr) run.killsAttribute[attr] = (run.killsAttribute[attr] || 0) + 1;
    if (def && def.boss) run.bossesBeaten = (run.bossesBeaten || 0) + 1;
    if (D.rarity && D.rarity.noteKill) D.rarity.noteKill(run);
  }

  function evoStats() {
    if (!run) return {};
    var stats = {
      level: run.level,
      hpRatio: run.maxHp ? run.hp / run.maxHp : 1,
      careMistakes: run.careMistakes || 0,
      killsAttribute: run.killsAttribute || {},
      killsSpecies: run.killsSpecies || {},
      bossesBeaten: run.bossesBeaten || 0,
      faints: run.faints || 0,
      desperationTime: run.desperationTime || 0,
      partners: run.partners || [],
      items: run.items || [],
      trainStats: run.trainStats || { offense: 0, intelligence: 0, agility: 0 },
      offense: (run.trainStats && run.trainStats.offense) || 0,
      intelligence: (run.trainStats && run.trainStats.intelligence) || 0,
      agility: (run.trainStats && run.trainStats.agility) || 0,
      bondTrain: run.bondTrain || 0,
      formTime: Math.max(0, (run.time || 0) - (run.formSince || 0)),
      runTime: run.time || 0
    };
    if (D.rarity && D.rarity.attachStats) D.rarity.attachStats(stats, run);
    if (save && save.discoveries) stats.discoveries = save.discoveries;
    return stats;
  }

  function statsForTree(stats) {
    stats = Object.assign({}, stats || evoStats());
    return stats;
  }

  function preloadForRun() {
    if (!D.sprites || !D.sprites.preloadSpecies || !run) return;
    var start = isEggForm(run.form) && D.SPECIES[run.form] ? D.SPECIES[run.form].hatchTo : run.form;
    var urgent = [start, "belin", "brim", "bel", "bolbum"];
    if (D.standardLine) urgent = urgent.concat(D.standardLine(start, 8));
    urgent.push("oldglop");
    D.sprites.preloadSpecies(urgent, true);
    if (D.nextForms) D.sprites.preloadSpecies((D.nextForms(start) || []).map(function (b) { return b.to; }), false);
    if (D.reachableFrom) D.sprites.preloadSpecies(D.reachableFrom(start, 2), false);
  }

  function preloadForm(id) {
    if (!id || !D.sprites || !D.sprites.preloadSpecies) return;
    D.sprites.preloadSpecies(id, true);
    if (D.nextForms) D.sprites.preloadSpecies((D.nextForms(id) || []).map(function (b) { return b.to; }), false);
  }

  function mulberry(seed) {
    var s = (seed || 1) >>> 0;
    return function () {
      s += 0x6D2B79F5;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickEnemyPool(stageDisplay, role, count, rnd, used) {
    var src = (D.EVO_TREE && D.EVO_TREE.enemies && D.EVO_TREE.enemies[stageDisplay]) || [];
    var list = src.filter(function (e) {
      if (used[e.id]) return false;
      if (role && e.role !== role) return false;
      return !!D.ENEMIES[e.id];
    });
    var i, j, tmp, out = [];
    for (i = list.length - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1));
      tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    for (i = 0; i < list.length && out.length < count; i++) {
      used[list[i].id] = true;
      out.push(list[i].id);
    }
    return out;
  }

  function extraWaveRates(time) {
    var extras = {}, used = { belin: 1, brim: 1, bel: 1, bolbum: 1 };
    var rnd = mulberry((run && run.worldSeed) || 1);
    var add = function (ids, rate) {
      var i;
      for (i = 0; i < ids.length; i++) extras[ids[i]] = rate;
    };
    if (time >= 90) add(pickEnemyPool("Young (Knight)", "swarm", 2, rnd, used), 2.8);
    if (time >= 90) add(pickEnemyPool("Young (Knight)", "fast", 1, rnd, used), 3.2);
    if (time >= 150) add(pickEnemyPool("Grown (Baron)", "bruiser", 2, rnd, used), 3.6);
    if (time >= 150) add(pickEnemyPool("Young (Knight)", "fast", 1, rnd, used), 2.6);
    if (time >= 240) add(pickEnemyPool("Full (King)", "elite", 2, rnd, used), 4.4);
    if (time >= 240) add(pickEnemyPool("Grown (Baron)", "fast", 1, rnd, used), 3.2);
    if (time >= 360) add(pickEnemyPool("Full (King)", "elite", 2, rnd, used), 3.6);
    if (time >= 360) add(pickEnemyPool("Full (King)", "bruiser", 1, rnd, used), 4.8);
    return extras;
  }

  function currentWaveRates(wave) {
    var rates = {}, k, extra;
    for (k in wave.rates) if (Object.prototype.hasOwnProperty.call(wave.rates, k)) rates[k] = wave.rates[k];
    extra = extraWaveRates(run.time);
    for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) rates[k] = extra[k];
    return rates;
  }

  function bossTypeForTime() {
    if (run && D.stageBoss) return D.stageBoss(D.partnerStageIdx(run.form), run.worldSeed || 1, (run.bossCount = (run.bossCount || 0) + 1));
    if (!run || run.bossesBeaten <= 0) return D.BOSSES.type;
    var src = (D.EVO_TREE && D.EVO_TREE.enemies && D.EVO_TREE.enemies["King (Emperor)"]) || [];
    var bosses = src.filter(function (e) { return e.role === "boss" && D.ENEMIES[e.id]; }).map(function (e) { return e.id; });
    if (!bosses.length) return D.BOSSES.type;
    var rnd = mulberry(((run.worldSeed || 1) + run.bossesBeaten * 9973) >>> 0);
    return bosses[Math.floor(rnd() * bosses.length)];
  }

  function nextEvoRules() {
    if (D.nextForms && run) return D.nextForms(run.form) || [];
    return (D.SPECIES[run.form] && D.SPECIES[run.form].evolutions) || [];
  }


  function evoStatus(rule) {
    var cond = rule.conditions || rule;
    var stats = statsForTree();
    var parts = [];
    function addMin(label, have, need, fmtHave, fmtNeed) {
      if (need == null) return;
      parts.push({ label: label, ok: have >= need, val: (fmtHave != null ? fmtHave : have) + "/" + (fmtNeed != null ? fmtNeed : need) });
    }
    function addMax(label, have, need, fmtHave) {
      if (need == null) return;
      parts.push({ label: label, ok: have <= need, val: (fmtHave != null ? fmtHave : have) + "≤" + need });
    }
    addMin("Lv", stats.level, cond.minLevel);
    addMax("Lv", stats.level, cond.maxLevel);
    if (cond.minHpRatio != null) {
      var hp = Math.round((stats.hpRatio || 0) * 100);
      parts.push({ label: "HP", ok: (stats.hpRatio || 0) >= cond.minHpRatio, val: hp + "%/" + Math.round(cond.minHpRatio * 100) + "%" });
    }
    addMin("Faints", stats.faints, cond.minFaints);
    addMin("Mistakes", stats.careMistakes, cond.minCareMistakes);
    addMin("Bosses", stats.bossesBeaten, cond.minBossesBeaten);
    if (cond.minDesperationTime != null) addMin("Desp", Math.round(stats.desperationTime || 0), cond.minDesperationTime);
    if (cond.mostFood) {
      var mf = stats.mostFood && stats.mostFood !== "__none__" ? stats.mostFood : "—";
      parts.push({ label: "Food type", ok: mf === cond.mostFood, val: mf + "/" + cond.mostFood });
    }
    if (cond.minKillsAttribute) {
      var attr;
      for (attr in cond.minKillsAttribute) {
        addMin(attr + " KOs", (stats.killsAttribute && stats.killsAttribute[attr]) || 0, cond.minKillsAttribute[attr]);
      }
    }
    if (cond.minKillsSpecies) {
      var sp;
      for (sp in cond.minKillsSpecies) {
        addMin((D.SPECIES[sp] ? D.SPECIES[sp].name : sp) + " KOs", (stats.killsSpecies && stats.killsSpecies[sp]) || 0, cond.minKillsSpecies[sp]);
      }
    }
    if (cond.requiresPartner) parts.push({ label: "Slime", ok: false, val: cond.requiresPartner });
    if (cond.item) parts.push({ label: "Item", ok: (stats.items || []).indexOf(cond.item) !== -1, val: cond.item });
    var ready = D.EVO_TREE && D.EVO_TREE.conditionsMet
      ? D.EVO_TREE.conditionsMet(cond, stats)
      : false;
    /* Fallback for old-shaped rules if the tree is missing. */
    return { ready: ready, parts: parts };
  }



  function applyForm(to, kind) {
    var prev = run.form;
    var sp = D.SPECIES[to];
    if (!sp) return { from: prev, to: to, kind: kind, fromName: prev, toName: to, weapon: null };
    var ratio = run.hp / run.maxHp;
    run.form = to;
    run.formSince = run.time || 0;
    run.formsReached[to] = true;
    rebuildStats();
    run.hp = clamp(run.maxHp * Math.max(ratio, 0.45) + 12, 1, run.maxHp);
    function grantWeapon(id, bump) {
      if (!id || !D.WEAPONS[id]) return;
      var i, found = false;
      for (i = 0; i < run.weapons.length; i++) {
        if (run.weapons[i].id === id) {
          if (bump) run.weapons[i].level += 1;
          found = true;
        }
      }
      if (!found) run.weapons.push({ id: id, level: 1, cd: 0.15 });
    }
    grantWeapon(sp.startWeapon, false);
    grantWeapon(sp.signatureWeapon, true);
    checkUnlocks();
    preloadForm(to);
    return { from: prev, to: to, kind: kind, fromName: (D.SPECIES[prev] && D.SPECIES[prev].name) || prev, toName: sp.name, weapon: sp.signatureWeapon || sp.startWeapon };
  }

  function beginEvolution(rule) {
    var fromId = (rule && rule.from) || (run && run.form);
    var info;
    if (D.evoLog && rule && rule.to) D.evoLog.record(fromId, rule.to);
    if (rule && rule.applied) {
      info = {
        from: fromId,
        to: rule.to,
        kind: rule.kind,
        fromName: (D.SPECIES[fromId] && D.SPECIES[fromId].name) || fromId,
        toName: (D.SPECIES[rule.to] && D.SPECIES[rule.to].name) || rule.to,
        weapon: null
      };
    } else {
      info = applyForm(rule.to, rule.kind);
    }
    if (!missionAuth && D.rarity && D.rarity.noteDiscovery && save) {
      if (D.rarity.noteDiscovery(save, fromId, rule.to, { kind: rule.kind, to: rule.to, from: fromId })) {
        writeSave();
      }
    }
    evoInfo = info;
    evoTimer = 2.15;
    el.evoFrom.textContent = info.fromName;
    el.evoTo.textContent = info.toName;
    el.evoNote.textContent = rule.kind === "neglect"
      ? "Poor care triggered a leftover morph…"
      : (rule.kind === "recover"
        ? "Good care brought them back from the scrap pile!"
        : (rule.kind === "hatch"
        ? "The Egg hatched!"
        : (rule.kind === "warp"
        ? "A warp morph!"
        : (rule.kind === "dark"
        ? "A dark morph took hold…"
        : (rule.kind === "special"
        ? "A branching path opened!"
        : (rule.kind === "warden"
        ? "A Warden morph!"
        : (rule.kind === "fusion"
        ? "A merge morph!"
        : (rule.kind === "mode"
        ? "Mode change!"
        : ((D.WEAPONS[info.weapon] ? "Learned " + D.WEAPONS[info.weapon].name + "!" : "A new stage awakened."))))))))));
    burst(run.mx, run.my, "#ffd200", reducedFx ? 16 : 48, 320);
    burst(run.mx, run.my, "#fff8f0", reducedFx ? 8 : 20, 220);
    if (!reducedFx) {
      addParticle(run.mx, run.my, 0, 0, "#ffe080", 0.55, 20, "ring", true, 0);
      addParticle(run.mx, run.my, 0, 0, "#ffb020", 0.85, 28, "ring", true, 0);
    }
    evoFlash = 1;
    if (el.evoPopFlash) el.evoPopFlash.style.opacity = "0";
    sfx("evo");
    if (D.skipEvoCinema) {
      evoTimer = 0;
      setState("playing");
      return;
    }
    setState("evolution");
    /* 17z33 (Isaac): a real morph gets the full cinema (js/evo-cine.js); a hatch keeps the quick card */
    if (D.evoCine && rule.kind !== "hatch" && info.from && info.to && !isEggForm(info.from)) {
      if (D.sprites && D.sprites.preloadSpecies) { D.sprites.preloadSpecies(info.from, true); D.sprites.preloadSpecies(info.to, true); }
      evoCineOn = true; evoCineT = 0;
      evoTimer = (D.EVO_CINE && D.EVO_CINE.secs) || 4.8;
      el.evoScreen.classList.add("is-cine");
      D.evoCine.start(info, { reduced: reducedFx, fromH: evoFormHeight(info.from), toH: evoFormHeight(info.to),
        drawSprite: function (g, form, t) { D.sprites.drawPartner(g, form, 0, 0, 1, 1, t, false, false, false); },
        ready: function (form) { return !(D.sprites && D.sprites.speciesReady && D.sprites.atlasRec && D.sprites.atlasRec(form)) || D.sprites.speciesReady(form); }, height: evoFormHeight });
    }
  }
  /* the cinema ends (played out, skipped, or the screen changed under it): tell the host we're back */
  var evoCineOn = false, evoCineT = 0;
  function endEvoCine() {
    if (!evoCineOn) return;
    evoCineOn = false;
    if (D.evoCine) D.evoCine.stop();
    if (el.evoScreen) el.evoScreen.classList.remove("is-cine");
    if (missionAuth && run && !run.ended) missionAuth.act({ type: "evo.done", id: missionLocalId });
  }
  function skipEvoCine() {
    var C = D.EVO_CINE || { secs: 4.8, flashAt: 3.0, skipAfter: 0.8 }, el2 = C.secs - (evoTimer || 0);
    if (!evoCineOn || state !== "evolution" || el2 < C.skipAfter) return false;
    if (el2 < C.flashAt - 0.15) evoTimer = C.secs - (C.flashAt - 0.15);   /* to the flash and the reveal */
    else if (el2 < C.flashAt + 0.9) evoTimer = Math.min(evoTimer, 0.35);  /* the reveal seen: out */
    else evoTimer = Math.min(evoTimer, 0.35);
    return true;
  }

  function checkEvolution() {
    if (!run || state !== "playing") return;
    if (isEggForm(run.form)) return;
    if (run.evoLock > 0) return;
    var pick = D.pickEvolution ? D.pickEvolution(run.form, evoStats()) : null;
    if (pick && pick.to && pick.to !== run.form) beginEvolution(pick);
  }

  /* the end-of-run record for the boards: the sim's own when we host it, our snapshot's when we are a guest */
  function runRecord() {
    var sim = missionAuth && missionAuth.sim, p = sim && sim.player && sim.player(missionLocalId), rec, md = run.md || {}, landBy = {}, parts, i, f, bt = 0, k;
    if (p && sim._runRecord) return sim._runRecord(p);
    if (D.world && D.world.territoryString) { parts = D.world.territoryString().split(";"); for (i = 0; i < parts.length; i++) { f = parts[i].split(",")[2]; if (f) landBy[f] = (landBy[f] || 0) + 1; } }
    rec = { mode: run.mode || "open", week: null, seed: run.worldSeed, time: Math.round(run.time || 0), level: Math.max(run.level || 1, md.pk || 0), kills: run.kills || 0,
      lords: md.lo || 0, bosses: run.bossesBeaten || 0, pvp: md.pw || 0, emperorAt: md.mg ? Math.round(md.mg) : null, respawns: md.rs || 0, faction: null, landBy: landBy, form: run.form };
    for (k in (run.trust || {})) if (run.trust[k] > bt) { bt = run.trust[k]; rec.faction = k; }
    rec.score = D.modeScore ? D.modeScore(D, rec) : 0;
    return rec;
  }

  /* ---------- Run end ---------- */
  function endRun() {
    if (!run || run.ended) return;
    run.ended = true;
    sfx("dead");
    checkUnlocks();
    if (run.time > save.bestTime) save.bestTime = run.time;
    save.bestForm = run.form;
    /* a Duel (17z33) is just a fight: nothing lost, and nothing earned either (no rank, no memory, no data) */
    var duelRun = run.mode === "duel";
    var rankPay = D.profile && !duelRun ? D.profile.runEnded(run) : null;
    var memNote = duelRun ? null : leaveMemory();
    /* 17z33: the Hatchery slimes stationed at home comes back with how it did (home-sim.js, home-ui.js) */
    var guardNote = null;
    try { var hrep = run.guardian && D.homeUi ? D.homeUi.myReport(run, missionLocalId) : null; if (hrep) guardNote = D.homeUi.guardianHome(hrep); } catch (eG) {}
    if (!run.gear && D.items) run.gear = D.items.loadout();       /* a guest's run: what it had on */
    var itemEnd = D.items ? D.items.endRun(run) : null;
    writeSave();
    var lines = [
      ["Time", formatTime(run.time)],
      ["Form", D.SPECIES[run.form].name + " · " + D.rank(D.SPECIES[run.form].stage)],
      ["Level", String(run.level)],
      ["KOs", String(run.kills)],
      ["Weapons", String(run.weapons.length)]
    ];
    /* the boards (js/boards.js, boards-server.js): the run's record and score */
    var rec = runRecord(), md = modeDef(rec.mode);
    lines.unshift(["Mode", (md && md.name) || "Open World"]);
    lines.push(["Score", String(rec.score)]);
    if (rec.respawns) lines.push(["Respawns", String(rec.respawns)]);
    if (rec.emperorAt) lines.push(["Emperor at", formatTime(rec.emperorAt)]);
    var gb = document.getElementById("go-board");
    if (!gb && el.goSummary && el.goSummary.parentNode) { gb = document.createElement("p"); gb.id = "go-board"; gb.className = "go-board"; el.goSummary.parentNode.insertBefore(gb, el.goSummary.nextSibling); }
    if (gb) { gb.hidden = true; gb.textContent = ""; }
    /* 17z33: the mode's own result */
    if (D.modesUi) D.modesUi.gameoverLines(lines, rec, run);
    /* 17z33: every mode has its board. What the run needs to count: Survival a minute, Story finished, a night
       held in Night Siege, a won Versus or Duel. And what it was done with goes with it (the partner, its
       Hatchery generation). */
    var bms2 = D.modesUi && D.modesUi.state ? D.modesUi.state(run) : null, vsDone = bms2 && bms2.vs && bms2.vs.done;
    rec.nights = Math.max(rec.nights || 0, (bms2 && bms2.siege && bms2.siege.survived) || 0);
    rec.storyDone = rec.story === "done" || !!(bms2 && bms2.story && bms2.story.done);
    rec.vsWin = !!(vsDone && bms2.vs.winner != null && (String(bms2.vs.winner) === String(run.myId) || (run.myId == null && bms2.vs.winner === "local")));
    var hgen = 0;
    rec.tag = { form: run.form, gen: hgen || 0 };
    var boardOk = md && ((md.group === "survival" && rec.time >= 60) || (run.mode === "story" && rec.storyDone) || (run.mode === "siege" && rec.nights >= 1) || (run.mode === "versus" && rec.vsWin) || (run.mode === "duel" && vsDone));   /* a duel: win or loss, for your record */
    if (D.boards && D.boards.signedIn() && boardOk) {
      if (gb) { gb.hidden = false; gb.textContent = "Sending the run to the League…"; }
      D.boards.submit(rec).then(function (j) { if (gb) { gb.textContent = j && j.ok ? D.boards.placedText(j) : "The League could not take this run" + (j && j.reason ? ": " + j.reason : "") + "."; } });
    }
    el.goTitle.textContent = (run.hp <= 0 || run.downed) ? "RUN OVER" : "RUN ENDED";
    el.goSub.textContent = D.SPECIES[run.form].name + " lasted " + formatTime(run.time) + " in the Mire.";
    if (D.modesUi && D.modesUi.gameoverTitle) D.modesUi.gameoverTitle(el, run);
    el.goSummary.innerHTML = lines.map(function (r) {
      return "<div><span class='k'></span><span class='v'></span></div>";
    }).join("");
    var nodes = el.goSummary.querySelectorAll("div");
    var i;
    for (i = 0; i < nodes.length; i++) {
      nodes[i].querySelector(".k").textContent = lines[i][0];
      nodes[i].querySelector(".v").textContent = lines[i][1];
    }
    /* 17z33: the war chronicle */
    var gch = document.getElementById("go-chron"), chr = (D.warUi && D.warUi.chronicle && !(D.biomeInfoOff && D.biomeInfoOff())) ? D.warUi.chronicle(run) : null;
    if (!gch && el.goSummary && el.goSummary.parentNode) { gch = document.createElement("div"); gch.id = "go-chron"; gch.className = "go-chron"; el.goSummary.parentNode.insertBefore(gch, el.goSummary.nextSibling); }
    if (gch) {
      gch.hidden = !chr;
      if (chr) gch.innerHTML = "<b class='go-chron-h'>War chronicle</b><p>" + escTxt(chr[0].head) + "</p>" + (chr.length > 1 ? "<ol>" + chr.slice(1).map(function (c) { return "<li><i>" + formatTime(c.t) + "</i>" + escTxt(c.text) + "</li>"; }).join("") + "</ol>" : "");
    }
    if (run.unlocksThisRun && run.unlocksThisRun.length) {
      el.goUnlock.hidden = false;
      el.goUnlock.textContent = "Unlocked " + run.unlocksThisRun.map(function (u) { return D.SPECIES[u.id].name; }).join(", ") + "!";
    } else {
      el.goUnlock.hidden = true;
    }
    showRankPay(rankPay);
    var ct = document.getElementById("capture-toast");
    if (ct) { ct.className = ""; noticeToastTimer = 0; }   /* no in-run notice left hanging over the run-over screen */
    var gl = document.getElementById("go-loot"), li, lh = "";
    if (gl) {
      if (itemEnd) for (li = 0; li < itemEnd.loot.length; li++) lh += "<span class='is-" + itemEnd.loot[li].rarity + "'>" + rankEsc(itemEnd.loot[li].name) + (itemEnd.loot[li].dupe ? " (+" + itemEnd.loot[li].dupe + " Goo Coins)" : "") + "</span>";
      gl.hidden = !(lh || (itemEnd && (itemEnd.spent || itemEnd.kept)));
      gl.innerHTML = (lh ? "<b>Found this run</b>" + lh : "") + (itemEnd && itemEnd.spent ? "<small>Used up: " + rankEsc(itemEnd.spent) + ".</small>" : "") + (itemEnd && itemEnd.kept ? "<small>The scroll did not fit this slime's line, so you keep it.</small>" : "");
    }
    var gd = document.getElementById("go-data");
    if (gd) { gd.hidden = !guardNote; gd.textContent = guardNote || ""; }
    var gm = document.getElementById("go-memory"), bl = "";
    if (gm) { gm.hidden = !(memNote || bl); gm.textContent = [memNote, bl].filter(Boolean).join("  "); }
    setState("gameover");
  }

  /* The Keeper Rank block on the run-over screen: what the run paid, the bar
   * filling from where it was, and anything a new rank opened. */
  /* ---------- Partner memories (data.js MEMORY) ---------- */
  function memoryOf(line) { return (save.memories && line && save.memories[line]) || null; }
  function memoryTier(line) { var m = memoryOf(line); return m ? (m.tier || 0) : 0; }
  function lineName(line) { var L = D.EGGS || [], i; for (i = 0; i < L.length; i++) if (L[i].id === line) return L[i].name; return line; }
  function memoryText(line) {
    var m = memoryOf(line);
    return m ? "Memory of " + spName(m.form) + ": hatches with " + m.tier + " skill point" + (m.tier > 1 ? "s" : "") + "." : "";
  }
  /* the run is over: does this partner leave a better memory than the line had? */
  function leaveMemory() {
    var M = D.MEMORY, sp = run && D.SPECIES[run.form], line = run && run.starter, st, tier, old, rec;
    if (!M || !sp || !line) return "";
    st = sp.stageKey || sp.stage; tier = M.tier[st] || (/Emperor/.test(st || "") ? M.tier.Emperor : 0);
    if (!tier) return "";
    old = memoryOf(line);
    if (old && (old.tier > tier || (old.tier === tier && (old.time || 0) >= run.time))) return "";
    rec = { form: run.form, stage: st, tier: tier, time: Math.floor(run.time), at: Date.now(), shiny: !!run.shiny };
    save.memories = save.memories || {}; save.memories[line] = rec;
    writeSave();
    return (old && old.tier === tier ? spName(run.form) + "'s memory replaces the old one. " : spName(run.form) + " left a memory. ") +
      "Your next " + lineName(line) + " hatches with " + tier + " skill point" + (tier > 1 ? "s" : "") + " to spend.";
  }

  /* ---------- items (js/items.js): the stash lives in the save; notices and the screen-side sigils ---------- */
  D.stash = { get: function () { return (save.items = save.items || {}); }, write: function () { writeSave(); } };
  D.itemToast = function (text, rarity, x, y, floatText) {
    var elT = $("capture-toast");
    if (elT) { elT.textContent = text; elT.className = "is-on is-item is-" + (rarity || "common"); noticeToastTimer = 6; }
    if (x != null && floatText && state === "playing") { addFloat(x, y - 40, floatText, rarity === "prismatic" ? "#e2c8ff" : rarity === "rare" ? "#7cf0ff" : "#ffe27a"); burst(x, y, rarity === "prismatic" ? "#c79bff" : "#ffe27a", 26, 260); }
  };
  /* Weather Eye: say what is coming once, a minute ahead */
  var forecastSaid = null;
  function forecastTick() {
    var w = run && run.weather, id, rec;
    if (!w || !w.next || !D.items || !D.items.fxOn("weather")) { if (!w || !w.next) forecastSaid = null; return; }
    id = D.weather && D.weather.canonicalId ? D.weather.canonicalId(w.next) : w.next;
    if (forecastSaid === id + "|" + Math.round(w.duration) || id === (D.weather.canonicalId ? D.weather.canonicalId(w.id) : w.id)) return;
    forecastSaid = id + "|" + Math.round(w.duration);
    if (id === "clear") return;
    rec = D.WEATHER && D.WEATHER.catalog && D.WEATHER.catalog[id];
    D.itemToast("Weather Eye: " + ((rec && (rec.label || rec.name)) || id) + " in about " + Math.max(5, Math.round((w.duration - w.t) / 5) * 5) + " seconds.", "common");
  }

  var rankAnim = 0;
  function rankEsc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function showRankPay(pay) {
    var box = document.getElementById("go-rank"), R = D.profile && D.profile.rank, i, h, steps, at, bar, lab, token = ++rankAnim;
    if (!box) return;
    if (!pay || !R) { box.hidden = true; return; }
    box.hidden = false;
    h = "<div class='go-rank-head'><span class='go-rank-badge' id='go-rank-badge'>RANK " + pay.before.rank + "</span><span class='go-rank-gain'>+" + pay.total + " rank XP" + (pay.bits ? "  \u00b7  +" + pay.bits + " Goo Coins" : "") + "</span></div>" +
      "<div class='go-rank-bar'><i id='go-rank-fill'></i></div><div class='go-rank-num' id='go-rank-num'></div><div class='go-rank-parts'>";
    for (i = 0; i < pay.parts.length; i++) h += "<span>" + rankEsc(pay.parts[i][0]) + " <b>+" + pay.parts[i][1] + "</b></span>";
    h += "</div><div class='go-rank-ups' id='go-rank-ups'></div>";
    box.innerHTML = h;
    bar = document.getElementById("go-rank-fill"); lab = document.getElementById("go-rank-num");
    function paint(xp) {
      var s = R.at(xp);
      bar.style.width = (s.max ? 100 : Math.round(100 * s.into / s.need)) + "%";
      lab.textContent = s.max ? "Top rank" : s.into + " / " + s.need + " to rank " + (s.rank + 1);
      document.getElementById("go-rank-badge").textContent = "RANK " + s.rank;
      return s.rank;
    }
    var shown = paint(pay.before.xp), t0 = 0, from = pay.before.xp, to = pay.after.xp, upsBox = document.getElementById("go-rank-ups"), upI = 0;
    function frame(ts) {
      if (token !== rankAnim || !bar.isConnected) return;
      if (!t0) t0 = ts + 450;
      var k = Math.max(0, Math.min(1, (ts - t0) / (900 + 500 * pay.ups.length))), e = 1 - Math.pow(1 - k, 3), r = paint(Math.round(from + (to - from) * e)), u, d;
      while (r > shown) {
        shown++;
        u = pay.ups[upI++];
        if (u) {
          d = document.createElement("div"); d.className = "go-rank-up";
          d.innerHTML = "<b>Rank " + u.rank + "!</b> +" + u.bits + " Goo Coins" + (u.title ? " · new title: <b>" + rankEsc(u.title) + "</b>" : "");
          upsBox.appendChild(d);
          if (D.audio) D.audio.sfx("base");
          box.classList.remove("is-pop"); void box.offsetWidth; box.classList.add("is-pop");
        }
      }
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- spectating (17z33, Isaac) ----------
   * Online, a keeper who is down waits for a teammate to pick them up. Instead of staring at their own
   * body they watch a friend who's still fighting: the camera follows that friend, and left / right
   * (keys, stick, joystick, or the arrows on the bar) flick between everyone still up, with your own body
   * as the last stop (that's where a friend has to come to revive you). Picked up again: back to you. */
  var spec = { id: null, el: null, ax: 0, sig: "" };
  function specList() {
    var out = [], i, o;
    for (i = 0; i < ((run && run.others) || []).length; i++) { o = run.others[i]; if (o.hasKeeper !== false && !o.downed) out.push(o); }
    return out;
  }
  function specName(id) { return (online() && online().playerName && online().playerName(id)) || "Your teammate"; }
  function specFocus() {
    var i, l;
    if (spec.id && run && run.others) { l = run.others; for (i = 0; i < l.length; i++) if (String(l[i].id) === String(spec.id)) return { x: l[i].x, y: l[i].y }; }
    return { x: run.x, y: run.y };
  }
  function specStep(dir) {
    var l = specList(), ids = l.map(function (o) { return String(o.id); }).concat(["me"]), at = ids.indexOf(spec.id ? String(spec.id) : "me");
    at = (at + dir + ids.length) % ids.length;
    spec.id = ids[at] === "me" ? null : ids[at];
    spec.chose = true;
    sfx("ui");
  }
  function tickSpectate(inp) {
    var on = !!(run && !run.ended && run.downed && missionAuth && state === "playing" && online()), l, i, best, bd, d, still;
    if (!on) {
      if (spec.id || spec.on) { spec.id = null; spec.on = false; spec.chose = false; }
      if (spec.el) spec.el.hidden = true;
      return;
    }
    l = specList();
    if (!spec.on) {
      /* just went down: watch the nearest friend still up */
      spec.on = true; spec.chose = false; best = null; bd = 1e18;
      for (i = 0; i < l.length; i++) { d = (l[i].x - run.x) * (l[i].x - run.x) + (l[i].y - run.y) * (l[i].y - run.y); if (d < bd) { bd = d; best = l[i]; } }
      spec.id = best ? String(best.id) : null;
      if (best) { showNoticeToast((D.homeUi && D.homeUi.isOut && D.homeUi.isOut() ? "Your home fell: you're out. Watching " + specName(best.id) + " finish the run." : "You're down. Watching " + specName(best.id) + " until someone revives you.") + " Left / right to switch.", "is-farm"); noticeToastTimer = 3.5; }
    }
    /* the one you were watching went down too (or left): the next one still up */
    if (spec.id) { still = false; for (i = 0; i < l.length; i++) if (String(l[i].id) === spec.id) still = true; if (!still) spec.id = l.length ? String(l[0].id) : null; }
    /* left / right flicks (one per push) */
    if (inp) {
      var ax = inp.x > 0.6 ? 1 : (inp.x < -0.6 ? -1 : 0);
      if (ax && ax !== spec.ax) specStep(ax);
      spec.ax = ax;
      inp.x = 0; inp.y = 0;
    }
    paintSpectate(l);
  }
  function paintSpectate(l) {
    var who = spec.id ? specName(spec.id) : null, o = null, i, sig, html;
    if (!spec.el) {
      spec.el = document.createElement("div"); spec.el.id = "spec-bar";
      ($("app") || document.body).appendChild(spec.el);
      spec.el.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-spec]"), g = ev.target.closest("[data-giveup]");
        if (b) { specStep(+b.getAttribute("data-spec")); ev.preventDefault(); return; }
        /* 17z33 (Isaac): stop waiting and respawn as a fresh egg now. Two clicks, so a stray one doesn't throw a partner away */
        if (g && run && run.downed && run.downLeft != null && missionAuth) {
          ev.preventDefault();
          if (!spec.armed || spec.armed < performance.now()) { spec.armed = performance.now() + 3000; spec.sig = ""; sfx("ui"); paintSpectate(specList()); return; }
          spec.armed = 0; spec.sig = "";
          missionAuth.act({ type: "down.giveup", id: missionLocalId });
          sfx("ui");
        }
      });
    }
    spec.el.hidden = false;
    for (i = 0; i < l.length; i++) if (String(l[i].id) === spec.id) o = l[i];
    if (spec.armed && spec.armed < performance.now()) spec.armed = 0;
    sig = (spec.id || "me") + "|" + l.length + "|" + (run.downLeft != null ? Math.ceil(run.downLeft) : "") + "|" + (spec.armed ? 1 : 0) + "|" + (run.beingRevived ? 1 : 0) + "|" + (o ? Math.round(10 * (o.hp || 0) / (o.maxHp || 1)) + "," + (o.form || "") + "," + (o.level || 1) : "");
    if (sig === spec.sig) return;
    spec.sig = sig;
    html = "<button type='button' class='spec-arrow' data-spec='-1' aria-label='Previous'>&#9664;</button><div class='spec-mid'><small>" + (who ? "WATCHING" : "YOUR SPOT") + "</small><b>" +
      (who ? escTxt(who) : "You're down here") + "</b><span>" +
      (o ? escTxt((D.SPECIES[o.form] && D.SPECIES[o.form].name) || o.form || "") + " · Lv " + (o.level || 1) + " · " + Math.round(100 * (o.hp || 0) / (o.maxHp || 1)) + "% health" : (l.length ? "A teammate has to come here and hold to revive you" : "Nobody else is up")) +
      (run.downLeft != null ? (run.beingRevived ? "</span><span class='spec-timer is-paused'>A friend is reviving you: timer paused at " + Math.ceil(run.downLeft) + " s" :
        "</span><span class='spec-timer" + (run.downLeft <= 5 ? " is-low" : "") + "'>Back as a fresh egg in " + Math.ceil(run.downLeft) + " s, unless a friend revives you first") : "") +
      "</span><em>" + (l.length + 1) + " to watch · left / right to switch</em>" +
      (run.downLeft != null ? "<button type='button' class='spec-giveup" + (spec.armed ? " is-armed" : "") + "' data-giveup='1'>" + (spec.armed ? "Click again: respawn as a fresh egg" : "Don't wait: respawn now") + "</button>" : "") +
      "</div><button type='button' class='spec-arrow' data-spec='1' aria-label='Next'>&#9654;</button>";
    spec.el.innerHTML = html;
  }

  /* ---------- Update / draw ---------- */
  function updatePlaying(dt) {
    if (D.seasons && D.seasons.useMode && run) D.seasons.useMode(run.mode);   /* Night Siege's shorter days, on every screen */
    var inp = D.input.poll();
    lastMoveIn = inp ? { x: inp.x || 0, y: inp.y || 0 } : null;   /* (Dec 5: which way a dash goes) */
    if (levelWin.t > 0 && levelWin.lock && inp) { inp.x = 0; inp.y = 0; }   /* choosing a skill: the pair is locked in place in its shield (mission-sim.js p.choosing), solo and online */
    if (missionAuth) {
      tickSpectate(inp);
      updatePlayingAuth(dt, inp);
      return;
    }
    var held = !!(inp.interactHeld || inp.interact);
    if (run.downed) {
      run.keeperInvuln = Math.max(0, run.keeperInvuln - dt);
      tickRevive(dt, held);
      if (D.weather) D.weather.tick(run, dt, { data: D, phase: "playing", combatReady: partyCombatReady() });
      updateBud(dt);
      updateCare(dt);
      if (!run || run.ended) return;
      updateHudRevive(held);
      return;
    }
    var speed = D.KEEPER.speed * run.stats.speedMul;
    var tpos = slideMove(run.x, run.y, inp.x * speed * dt, inp.y * speed * dt, D.KEEPER.radius);
    run.x = tpos.x;
    run.y = tpos.y;
    if (inp.x > 0.15) run.facing = 1;
    else if (inp.x < -0.15) run.facing = -1;
    run.moving = Math.abs(inp.x) + Math.abs(inp.y) > 0.15;
    if (run.moving) {
      if (Math.abs(inp.y) > Math.abs(inp.x) + 0.05) run.tdir = inp.y > 0 ? "down" : "up";
      else run.tdir = "side";
    }
    run.keeperInvuln = Math.max(0, run.keeperInvuln - dt);
    syncAim();
    var clickedLocal = consumeEnemyClick();
    if (clickedLocal) run.budFocus = clickedLocal;
    run.time += dt;
    if (D.weather) D.weather.tick(run, dt, { data: D, phase: "playing", combatReady: partyCombatReady() });
    tickRevive(dt, held);
    if (run.chipThrow) {
      run.chipThrow.t -= dt;
      if (run.chipThrow.t <= 0) run.chipThrow = null;
    }
    updateBud(dt);
    updateCare(dt);
    if (!run || run.ended) return;
    updateSpawns(dt);
    spawnWorldFood(dt);
    updateWeapons(dt);
    updateAlly(dt);
    updateCpuMates(dt);
    updateBullets(dt);
    updateEnemies(dt);
    updateOrbs(dt);
    updateMerchant(dt);
    tickNoticeToast(dt);
    if (run.atkBoost > 0) {
      run.atkBoost = Math.max(0, run.atkBoost - dt);
      if (run.atkBoost === 0) addFloat(run.mx, run.my - 28, "Power faded", "#c0c8d4");
    }
    if (run.captureFx) {
      run.captureFx.t -= dt;
      if (run.captureFx.t <= 0) run.captureFx = null;
    }
    checkUnlocks();
    if (isEggForm(run.form)) {
      run.hatchLeft = Math.max(0, (run.hatchLeft == null ? ((D.HATCH && D.HATCH.time) || 8) : run.hatchLeft) - dt);
      if (run.hatchLeft <= 0) { doHatch(); return; }
    } else {
      checkEvolution();
    }
  }

  function doHatch() {
    if (!run || !isEggForm(run.form)) return;
    var to = D.SPECIES[run.form] && D.SPECIES[run.form].hatchTo;
    if (!to || !D.SPECIES[to]) return;
    run.hatchLeft = 0;
    beginEvolution({ to: to, kind: "hatch" });
  }

  function forceLineStage(slot) {
    if (missionAuth && !missionAuth.allowDebugIntents) return false;
    if (!run) return false;
    var line = run.line || lineIdOf(run.form);
    var stages = lineStages(line);
    var to = stages && stages[slot];
    if (!to || !D.SPECIES[to]) return false;
    if (to === run.form) return true;
    applyForm(to, slot === "seedling" ? "hatch" : "standard");
    run.hatchLeft = 0;
    burst(run.mx, run.my, "#ffd200", reducedFx ? 10 : 28, 260);
    addFloat(run.mx, run.my - 32, D.SPECIES[to].name + "!", "#ffe080");
    sfx("evo");
    return true;
  }

  function updateFx(dt) {
    var i, p, f;
    if (run && run.focusMarkT > 0) run.focusMarkT = Math.max(0, run.focusMarkT - dt * 2);
    shake = Math.max(0, shake - dt * 18);
    frameStep = dt; stepTick = (stepTick + 1) % 30000;
    if (state === "playing") riverHint(dt);
    if (D.attackFx) D.attackFx.update(dt);
    if (evoFlash > 0) evoFlash = Math.max(0, evoFlash - dt * 1.6);
    for (i = particles.length - 1; i >= 0; i--) {
      p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.grav) p.vy += 40 * p.grav * dt;
      if (p.type === "ring") p.size += 90 * dt;
      if (p.type === "ripple") p.size += 16 * dt;
      if (p.type === "glow") p.size *= 1 + dt * 1.8;
      if (p.life <= 0) {
        partPool.push(particles.splice(i, 1)[0]);
      }
    }
    for (i = floats.length - 1; i >= 0; i--) {
      f = floats[i];
      f.life -= dt;
      f.pop += dt;
      f.y -= 36 * dt;
      if (f.life <= 0) floats.splice(i, 1);
    }
    var ct = specFocus();
    camX += (ct.x - camX) * Math.min(1, (spec.id ? 4 : 7) * dt);
    camY += (ct.y - camY) * Math.min(1, (spec.id ? 4 : 7) * dt);
  }

  /* ---- level-up celebrations (Nov 17) ----
   * Job level: three little rockets go up over the partner and burst, with a
   * bright jingle. Base level: a pillar of light and rings round the
   * hologram, an emote bubble with a gold arrow over its head, and a short
   * fanfare. While status points sit unspent a small gold arrow keeps
   * bobbing over the hologram. */
  var LEVEL_FX = { windowDelay: 0.08, clickGuard: 0.3, emoteTime: 2.8 };   /* the skill window opens almost at once (it waited 0.9 s); the fireworks play behind it */
  var levelFx = [], levelWinQueue = null;
  var FW_COLS = ["#ff7ad0", "#6ae0ff", "#ffe14a", "#8cff9a", "#c9a0ff", "#ff9a5a"];
  function budHeadY(form, footY) {
    var h = (form && D.sprites.ensureHeight && D.sprites.ensureHeight(form)) || 40;
    return footY + 5 - clamp(h, 26, 84) - 6;
  }
  function levelFxJob(x, headY, quiet) {
    var i, c0 = (Math.random() * FW_COLS.length) | 0;
    for (i = 0; i < 3; i++) {
      levelFx.push({ k: "rocket", t: -i * 0.2, x: x + (i - 1) * 24 + rand(-5, 5), y0: headY, y: headY, top: headY - 20 - rand(0, 16) - (i === 1 ? 14 : 0), col: FW_COLS[(c0 + i * 2) % FW_COLS.length], quiet: !!quiet });
    }
    if (!quiet && D.audio) D.audio.sfx("job");
  }
  function levelFxBase(gain) {
    levelFx.push({ k: "emote", t: 0, gain: gain || 0 });
    levelFx.push({ k: "pillar", t: 0 });
    var i, a;
    for (i = 0; i < 18; i++) {
      a = (i / 18) * Math.PI * 2;
      addParticle(run.x + Math.cos(a) * 16, run.y - 4 + Math.sin(a) * 7, Math.cos(a) * 26, -rand(50, 120), i % 2 ? "#ffe27a" : "#c9a0ff", rand(0.6, 1.1), 3, "pixel", true, -0.2);
    }
    addParticle(run.x, run.y - 6, 0, 0, "#ffe27a", 0.6, 10, "ring", true, 0);
    addParticle(run.x, run.y - 6, 0, 0, "#c9a0ff", 0.8, 4, "ring", true, 0);
    if (D.audio) D.audio.sfx("base");
  }
  function tickLevelFx(dt) {
    var i, f, k, a, sp;
    if (levelWinQueue) {
      levelWinQueue.t -= dt;
      if (levelWinQueue.t <= 0) {
        f = levelWinQueue; levelWinQueue = null;
        if (run && !run.ended && (state === "playing")) levelWindow(f.pause, f.hold, f.lock);
        else if (missionAuth && run && !run.ended) { missionAuth.act({ type: "breather.end", id: missionLocalId }); showNoticeToast("Level " + f.level + "!  +1 skill point. Press K to spend it."); }
      }
    }
    if (!run) { levelFx.length = 0; return; }
    for (i = levelFx.length - 1; i >= 0; i--) {
      f = levelFx[i];
      f.t += dt;
      if (f.k === "rocket") {
        if (f.t < 0) continue;
        if (f.t < 0.26) {
          k = f.t / 0.26; f.y = f.y0 + (f.top - f.y0) * (1 - (1 - k) * (1 - k));
          addParticle(f.x + rand(-1, 1), f.y + 3, rand(-6, 6), rand(20, 50), "#fff2b0", 0.22, 2, "pixel", true, 0.2);
        } else {
          /* pop: a ring of sparks that hang and fall, a white heart, a quick ring */
          for (k = 0; k < 18; k++) {
            a = (k / 18) * Math.PI * 2 + 0.2; sp = k % 2 ? rand(96, 120) : rand(58, 74);
            addParticle(f.x, f.top, Math.cos(a) * sp, Math.sin(a) * sp - 16, k % 4 === 3 ? "#ffffff" : f.col, rand(0.7, 1.05), k % 2 ? 5 : 4, "pixel", true, 1.7);
          }
          for (k = 0; k < 6; k++) { a = rand(0, Math.PI * 2); addParticle(f.x, f.top, Math.cos(a) * 30, Math.sin(a) * 30, "#ffffff", 0.45, 3, "pixel", true, 0.8); }
          addParticle(f.x, f.top, 0, 0, f.col, 0.32, 4, "ring", true, 0);
          addParticle(f.x, f.top, 0, 0, "#ffffff", 0.16, 7, "glow", true, 0);
          if (!f.quiet && D.audio) D.audio.sfx("pop");
          levelFx.splice(i, 1);
        }
      } else if (f.k === "emote") {
        if (f.t > LEVEL_FX.emoteTime) levelFx.splice(i, 1);
      } else if (f.k === "pillar") {
        if (f.t > 0.7) levelFx.splice(i, 1);
      }
    }
  }
  function goldArrow(x, y, s) {
    /* a chunky up arrow, outlined */
    function part(col, o) {
      ctx.fillStyle = col;
      ctx.fillRect(x - s * 0.5 - o, y - s * 2 - o, s + o * 2, s + o * 2);
      ctx.fillRect(x - s * 1.5 - o, y - s - o, s * 3 + o * 2, s + o * 2);
      ctx.fillRect(x - s * 2.5 - o, y - o, s * 5 + o * 2, s + o * 2);
      ctx.fillRect(x - s - o, y + s - o, s * 2 + o * 2, s * 2 + o * 2);
    }
    part("#3a2408", 1); part("#ffd23a", 0);
    ctx.fillStyle = "#fff6c0"; ctx.fillRect(x - s * 0.5, y - s * 2, s, s); ctx.fillRect(x - s, y + s, Math.max(1, s * 0.5), s * 2);
  }
  function drawLevelFx() {
    if (!run) return;
    var i, f, k, a, y, bob, w, h, hasEmote = false;
    for (i = 0; i < levelFx.length; i++) {
      f = levelFx[i];
      if (f.k === "pillar") {
        k = f.t / 0.7; a = (1 - k) * 0.5;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a; ctx.fillStyle = "#c9a0ff";
        ctx.fillRect(run.x - 15 + k * 6, run.y - 150, 30 - k * 12, 150);
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = "#ffffff";
        ctx.fillRect(run.x - 5 + k * 3, run.y - 150, 10 - k * 6, 150);
        ctx.restore();
      } else if (f.k === "emote") {
        hasEmote = true;
        /* pops in with a bounce, bobs, fades at the end */
        k = Math.min(1, f.t / 0.18); k = k < 1 ? k * (1.9 - 0.9 * k) : 1;
        a = clamp((LEVEL_FX.emoteTime - f.t) / 0.4, 0, 1);
        bob = Math.sin(f.t * 7) * 2;
        w = 30 * k; h = 26 * k; y = run.y - 66 + bob - h;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = "#1a1230"; ctx.fillRect(Math.round(run.x - w / 2 - 2), Math.round(y - 2), Math.round(w + 4), Math.round(h + 4));
        ctx.fillRect(Math.round(run.x - 4), Math.round(y + h + 1), 8, 3); ctx.fillRect(Math.round(run.x - 2), Math.round(y + h + 4), 4, 2);
        ctx.fillStyle = "#f4ecff"; ctx.fillRect(Math.round(run.x - w / 2), Math.round(y), Math.round(w), Math.round(h));
        ctx.fillRect(Math.round(run.x - 2), Math.round(y + h), 4, 3);
        ctx.fillStyle = "#d9c4ff"; ctx.fillRect(Math.round(run.x - w / 2), Math.round(y + h - 3), Math.round(w), 3);
        if (k >= 1) goldArrow(Math.round(run.x), Math.round(y + 11 - Math.abs(Math.sin(f.t * 7)) * 2), 3);
        ctx.restore();
      }
    }
    /* Points you have not looked at yet: a small gold arrow keeps bobbing over the hologram. It goes
     * once the status window has been opened, and comes back when the next points arrive. */
    statArrowOn = statsUnseen() && state !== "evolution" && !isEggForm(run.form);
    if (!hasEmote && statArrowOn) {
      ctx.save();
      ctx.globalAlpha = 0.75 + Math.sin(titleTime * 5) * 0.25;
      goldArrow(Math.round(run.x), Math.round(run.y - 70 + Math.sin(titleTime * 4) * 3), 2);
      ctx.restore();
    }
  }

  /* ---- wild slimes' moves (Dec 2; js/net/wild-moves-sim.js decides; this is how they look) ----
   * shots fly in a straight line from where they were fired, so the screen moves them itself; warnings are a
   * mark on the ground that fills up until it lands (a ring round a slime follows it). */
  var foeShotsFx = [], foeWarns = [];
  function foeMoveFx(e) {
    var i, L;
    if (e.k === "fshot") { foeShotsFx.push({ n: e.n, x: e.x, y: e.y, vx: e.vx, vy: e.vy, t: e.t || 1, r: e.r || 7, col: e.col || "#e8e0d0", tr: 0, look: e.look || null }); return; }
    if (e.k === "fwarn") { foeWarns.push({ n: e.n, x: e.x, y: e.y, r: e.r || 50, t: e.t || 0.8, max: e.t || 0.8, col: e.col || "#e8e0d0", ring: !!e.ring, eid: e.eid }); return; }
    L = e.k === "fhit" ? foeShotsFx : foeWarns;
    for (i = L.length - 1; i >= 0; i--) if (L[i].n === e.n) {
      burst(e.x, e.y, L[i].col, e.k === "fland" ? 12 : 7, e.k === "fland" ? 150 : 110);
      if (e.k === "fland") addParticle(e.x, e.y, 0, 0, L[i].col, 0.3, Math.max(8, (e.r || 40) * 0.35), "ring", true, 0);
      L.splice(i, 1);
    }
  }
  /* Dec 2: a lightning arc jumping slime to slime, and a mark spreading to the slimes round one */
  var arcsFx = [], SPREAD_COL = { freeze: "#bfe8ff", burn: "#ff7a2a", poison: "#9ae03a", root: "#6fc24a", wet: "#5ab8ff", curse: "#a060d0", daze: "#ffe27a", chill: "#dff4ff" };
  function statusFx(e) {
    var i, n = (e.pts || []).length / 2, col;
    if (e.k === "arc") {
      arcsFx.push({ pts: e.pts.slice(), t: 0.32, max: 0.32, seed: Math.random() * 100 });
      for (i = 1; i < n; i++) burst(e.pts[i * 2], e.pts[i * 2 + 1], "#fff6a0", 5, 120);
      if (D.audio && dist2(e.pts[0], e.pts[1], run.x, run.y) < 700 * 700) sfx("ui");
      return;
    }
    col = SPREAD_COL[e.s] || "#ffffff";
    addParticle(e.x, e.y, 0, 0, col, 0.4, Math.max(14, (e.r || 80) * 0.5), "ring", true, 0);
    for (i = 0; i < n; i++) {
      arcsFx.push({ pts: [e.x, e.y, e.pts[i * 2], e.pts[i * 2 + 1]], t: 0.28, max: 0.28, seed: Math.random() * 100, col: col, soft: true });
      burst(e.pts[i * 2], e.pts[i * 2 + 1], col, 8, 130);
    }
  }
  function drawArcs() {
    var i, j, a, k, x0, y0, x1, y1, seg, s, nx, ny, l;
    for (i = 0; i < arcsFx.length; i++) {
      a = arcsFx[i]; k = clamp(a.t / a.max, 0, 1);
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (j = 0; j + 3 < a.pts.length; j += 2) {
        x0 = a.pts[j]; y0 = a.pts[j + 1]; x1 = a.pts[j + 2]; y1 = a.pts[j + 3];
        l = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) || 1; nx = -(y1 - y0) / l; ny = (x1 - x0) / l;
        seg = a.soft ? 1 : Math.max(3, Math.round(l / 14));
        for (var pass = 0; pass < 3; pass++) {            /* a dark edge, the colour, a white-hot core: it reads on grass, snow and sand */
          ctx.globalAlpha = [0.55, 0.95, 1][pass] * k; ctx.strokeStyle = pass === 0 ? "rgba(30,10,50,0.9)" : (pass === 1 ? (a.soft ? a.col : "#ffe14a") : "#ffffff");
          ctx.lineWidth = a.soft ? [5, 3, 1][pass] : [8, 4.5, 1.6][pass];
          ctx.beginPath(); ctx.moveTo(x0, y0);
          for (s = 1; s < seg; s++) { var jit = Math.sin(a.seed + s * 12.9 + Math.floor(titleTime * 30) * 3.1) * 9; ctx.lineTo(x0 + (x1 - x0) * s / seg + nx * jit, y0 + (y1 - y0) * s / seg + ny * jit); }
          ctx.lineTo(x1, y1); ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  function tickFoeMoves(dt) {
    for (var ai = arcsFx.length - 1; ai >= 0; ai--) { arcsFx[ai].t -= dt; if (arcsFx[ai].t <= 0) arcsFx.splice(ai, 1); }
    var i, s, w, k, en;
    for (i = foeShotsFx.length - 1; i >= 0; i--) {
      s = foeShotsFx[i]; s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.t <= 0) { foeShotsFx.splice(i, 1); continue; }
      s.tr -= dt;
      if (s.tr <= 0 && !reducedFx) { s.tr = 0.03; addParticle(s.x + rand(-2, 2), s.y + rand(-2, 2), -s.vx * 0.08, -s.vy * 0.08, s.col, 0.22, 2, "pixel", true, 0); }
    }
    for (i = foeWarns.length - 1; i >= 0; i--) {
      w = foeWarns[i]; w.t -= dt;
      if (w.ring && w.eid != null) { for (k = 0; k < enemies.length; k++) { en = enemies[k]; if (en && en._id === w.eid && !en.dead) { w.x = en.x; w.y = en.y; break; } } }
      if (w.t <= -0.25) foeWarns.splice(i, 1);           /* in case its landing was missed */
    }
  }
  function drawFoeWarns() {
    var i, w, k, ry;
    for (i = 0; i < foeWarns.length; i++) {
      w = foeWarns[i]; k = 1 - clamp(w.t / w.max, 0, 1); ry = w.r * 0.62;
      ctx.save();
      ctx.globalAlpha = 0.22 + 0.1 * Math.sin(titleTime * 18); ctx.fillStyle = w.col;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.38 + k * 0.3;                    /* the part that fills in, edge to middle as it nears */
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r * k, ry * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = "rgba(20,14,24,0.7)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = w.col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  function drawFoeShots() {
    var i, s;
    for (i = 0; i < foeShotsFx.length; i++) {
      s = foeShotsFx[i];
      if (s.look && D.dwarves && D.dwarves.drawShot) { D.dwarves.drawShot(ctx, s, run.time || 0); continue; }   /* a dwarf's bolt or axe */
      ctx.save();
      ctx.globalAlpha = 0.35; ctx.fillStyle = s.col;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = s.col; ctx.strokeStyle = "rgba(20,14,24,0.85)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(s.x - s.r * 0.3, s.y - s.r * 0.3, Math.max(1.5, s.r * 0.35), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  /* ---- lightning (the host's storm decides where; this is how it looks) ---- */
  var bolts = [], boltWarns = [], skyFlash = 0;
  function boltPath(x0, y0, x1, y1, n, jit) {
    var pts = [[x0, y0]], i, k;
    for (i = 1; i < n; i++) { k = i / n; pts.push([x0 + (x1 - x0) * k + rand(-jit, jit), y0 + (y1 - y0) * k + rand(-jit * 0.3, jit * 0.3)]); }
    pts.push([x1, y1]);
    return pts;
  }
  function strikeFx(x, y, r) {
    var top = y - 720, sx = x + rand(-140, 140), main = boltPath(sx, top, x, y, 13, 26), b = { life: 0.34, max: 0.34, x: x, y: y, r: r, paths: [main] }, i, j, a;
    for (i = 0; i < 2; i++) { j = 4 + ((Math.random() * 6) | 0); b.paths.push(boltPath(main[j][0], main[j][1], main[j][0] + rand(-150, 150), main[j][1] + rand(90, 200), 5, 16)); }
    bolts.push(b);
    skyFlash = 0.7;
    shake = Math.max(shake, 9);
    for (i = 0; i < 22; i++) { a = rand(0, Math.PI * 2); addParticle(x, y - 4, Math.cos(a) * rand(80, 280), Math.sin(a) * rand(50, 180) - 60, i % 3 ? "#eaf4ff" : "#ffe680", rand(0.25, 0.6), rand(2, 4), "pixel", true, 1.4); }
    addParticle(x, y, 0, 0, "#eaf4ff", 0.35, 8, "ring", true, 0);
    if (D.audio) { var d = Math.sqrt(dist2(x, y, run.x, run.y)); D.audio.sfx("thunder", d < 260 ? 1 : (d < 520 ? 0.75 : 0.5)); }
  }
  function tickBolts(dt) {
    var i;
    for (i = bolts.length - 1; i >= 0; i--) { bolts[i].life -= dt; if (bolts[i].life <= 0) bolts.splice(i, 1); }
    for (i = boltWarns.length - 1; i >= 0; i--) { boltWarns[i].t -= dt; if (boltWarns[i].t <= -0.1) boltWarns.splice(i, 1); }
    if (skyFlash > 0) skyFlash = Math.max(0, skyFlash - dt * 2.6);
  }
  function drawBoltWarns() {
    var i, w, k, n, a, t = titleTime, j, x0, y0;
    for (i = 0; i < boltWarns.length; i++) {
      w = boltWarns[i]; k = 1 - clamp(w.t / w.max, 0, 1);
      ctx.save();
      /* the air crackles where it is about to land: a ring closing in, sparks jumping */
      ctx.globalAlpha = 0.25 + k * 0.5; ctx.strokeStyle = "#cfe6ff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, 70 - k * 34, (70 - k * 34) * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.12 + k * 0.16; ctx.fillStyle = "#dfeeff";
      ctx.beginPath(); ctx.ellipse(w.x, w.y, 30, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
      n = 3;
      for (j = 0; j < n; j++) {
        if (ph(Math.floor(t * 18) + j * 7, i + 3) > 0.45 + k * 0.3) continue;
        a = ph(Math.floor(t * 18), j + i * 5) * Math.PI * 2; x0 = w.x + Math.cos(a) * 26; y0 = w.y + Math.sin(a) * 18;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 5, y0 - 9); ctx.lineTo(x0 - 3, y0 - 13); ctx.lineTo(x0 + 4, y0 - 24); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawBolts() {
    var i, b, a, j, p, k;
    for (i = 0; i < bolts.length; i++) {
      b = bolts[i]; a = clamp(b.life / b.max, 0, 1);
      if (b.life < b.max - 0.07 && Math.sin(b.life * 90) < -0.2) a *= 0.35;      /* it flickers as it dies */
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (j = 0; j < b.paths.length; j++) {
        p = b.paths[j];
        ctx.globalAlpha = a * (j ? 0.35 : 0.5); ctx.strokeStyle = "#6aa8ff"; ctx.lineWidth = j ? 5 : 10;
        ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (k = 1; k < p.length; k++) ctx.lineTo(p[k][0], p[k][1]); ctx.stroke();
        ctx.globalAlpha = a * (j ? 0.7 : 1); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = j ? 2 : 4;
        ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (k = 1; k < p.length; k++) ctx.lineTo(p[k][0], p[k][1]); ctx.stroke();
      }
      ctx.globalAlpha = a * 0.7; ctx.fillStyle = "#eaf4ff";
      ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * (1.2 - a * 0.5), b.r * 0.8 * (1.2 - a * 0.5), 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  /* ---------- The living map (Nov 20, world.js) ---------- */
  var livingFx = { landed: {}, iceT: -9, warnT: -99, warned: false };
  function polyBox(polys) { return D.net.mission.MissionSim.polyBox(polys); }
  /* what the host's world did, done to ours too (the host's own world already has it: these are no-ops there) */
  function livingEvent(e) {
    var W = D.world, MS = D.net && D.net.mission && D.net.mission.MissionSim, b;
    if (!W) return false;
    if (e.k === "icewater") {
      if (W.freezeArea) W.freezeArea(e.x, e.y, e.r, e.until);
      if (run.time - livingFx.iceT > 0.25) { livingFx.iceT = run.time; burst(e.x, e.y, "#e4f6ff", 7, 90); burst(e.x, e.y, "#ffffff", 3, 50); }
      return true;
    }
    if (e.k === "icepoly") {
      if (W.freezeTest && MS && e.polys) { b = polyBox(e.polys); W.freezeTest(function (px, py) { return MS.inPolys(e.polys, px, py, 1.05); }, b[0], b[1], b[2], b[3], e.until); }
      return true;
    }
    if (e.k === "fell") { if (W.fellArea) W.fellArea(e.x, e.y, e.r, e.at); return true; }
    if (e.k === "tree") {                                              /* Dec 5: a tree answered an element (world.js treeHit) */
      if (W.treeHit) W.treeHit(e.tx, e.ty, e.el, e.at, e.roll, !!e.m);
      treeHitFx(e);
      return true;
    }
    if (e.k === "fellp") {
      if (W.fellTest && MS && e.polys) { b = polyBox(e.polys); W.fellTest(function (px, py) { return MS.inPolys(e.polys, px, py, 1); }, b[0], b[1], b[2], b[3], e.x, e.y, e.at); }
      return true;
    }
    if (e.k === "allylv") {
      addFloat(e.x, e.y, "Lv " + e.alv + "!", "#ffe27a"); burst(e.x, e.y + 8, "#ffe27a", 8, 120);
      return true;
    }
    if (e.k === "allyevo") {
      burst(e.x, e.y, "#ffffff", 20, 220); burst(e.x, e.y, "#ffd200", 16, 180);
      addFloat(e.x, e.y - 40, spName(e.to) + "!", "#ffe080");
      if (run && e.owner != null && e.owner === run.myId) { showNoticeToast("Your ally " + spName(e.from) + " morphed into " + spName(e.to) + "!"); noticeToastTimer = 3.5; sfx("evo"); }
      return true;
    }
    if (e.k === "rally") { addFloat(e.x, e.y, "Joins you!", warColor(e.fac)); burst(e.x, e.y + 10, warColor(e.fac), 8, 120); return true; }
    if (e.k === "nesthatch") {
      /* a new one comes out of the nest: shell drops and a puff */
      burst(e.x, e.y - 4, "#f4ecd8", 10, 110); burst(e.x, e.y - 2, "#c8b890", 6, 70);
      return true;
    }
    if (e.k === "pudzap") {
      burst(e.x, e.y, "#ffe14a", 16, 200); burst(e.x, e.y, "#bfe8ff", 10, 140);
      addFloat(e.x, e.y - 12, "Shocked through!", "#ffe14a");
      return true;
    }
    return false;
  }
  /* A tree knocked flat: it topples away from the blast (speeding up as it goes, with a thump of dust),
   * lies there a couple of minutes, leaves a stump, then grows back. */
  /* ---- Dec 5: trees answering an element (world.js treeHit / treeFxOf) ----
   * Drawn in place of the tree: burning (flames over it, the leaves going), charred (a bare black trunk), eaten by acid
   * (sickly green, dripping, leaning further over until it falls), frosted (white over it, icicles, thawing away), a
   * lightning scorch down it, blown bare by wind (leaves coming back), mossy and vined (earth), in blossom (light),
   * withered grey (dark). The tint follows the tree's own outline (tintedProp). */
  var tintCache = {};
  /* the tree's own pixels in one colour, the strength baked in (a few steps), over a copy of the tree: so it reads the same
   * whichever renderer draws it */
  function tintedProp(kind, col, a) {
    var q = Math.max(1, Math.min(10, Math.round(a * 10))), key = kind + "|" + col + "|" + q, c = tintCache[key], B, g, rgb;
    if (c) return c;
    B = D.sprites.propBox ? D.sprites.propBox(kind) : { w: 64, h: 96 };
    c = document.createElement("canvas"); c.width = B.w; c.height = B.h;
    g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    D.sprites.drawProp(g, kind, B.w / 2, B.h - 6, 0);
    rgb = parseInt(col.slice(1), 16);
    g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(" + ((rgb >> 16) & 255) + "," + ((rgb >> 8) & 255) + "," + (rgb & 255) + "," + (q / 10) + ")"; g.fillRect(0, 0, B.w, B.h);
    return (tintCache[key] = c);
  }
  function drawTint(kind, x, y, col, a) {
    if (!(a > 0.05)) return;
    var c = tintedProp(kind, col, Math.min(1, a));
    ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height + 6));
  }
  function bareKind(kind) { return kind === "cactus" ? "cactus" : "deadtree"; }
  function drawTreeFx(pr, kind, f) {
    var t = run.time || 0, B = D.sprites.propBox ? D.sprites.propBox(kind) : { w: 64, h: 96 }, cx = pr.x, cy = pr.y - B.h * 0.62, rw = B.w * 0.36, i, a, x, y, k, P = D.sprites.drawProp;
    if (f.kind === "charred") {
      P(ctx, bareKind(kind), pr.x, pr.y, 0); drawTint(bareKind(kind), pr.x, pr.y, "#140c08", 0.55);
      if (f.age < 4) for (i = 0; i < 3; i++) { a = (t * 1.3 + i * 0.37) % 1; ctx.fillStyle = "rgba(255," + (120 + i * 40) + ",40," + (1 - a) * (1 - f.age / 4) + ")"; ctx.fillRect(Math.round(cx + Math.sin(i * 3 + t) * rw * 0.5), Math.round(cy - a * 30), 2, 2); }
      return true;
    }
    if (f.kind === "burn") {
      var gone = Math.min(1, f.p * 1.6);
      if (gone < 1) P(ctx, kind, pr.x, pr.y, 0);
      if (gone > 0.3) { ctx.save(); ctx.globalAlpha = Math.min(1, (gone - 0.3) / 0.5); P(ctx, bareKind(kind), pr.x, pr.y, 0); ctx.restore(); }
      drawTint(gone < 1 ? kind : bareKind(kind), pr.x, pr.y, "#2a120a", 0.25 + f.p * 0.4);
      /* flames over the crown, licking up */
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < 9; i++) {
        x = cx + Math.sin(i * 2.4) * rw * 0.8; y = cy + Math.cos(i * 1.7) * B.h * 0.16 + B.h * 0.05;
        k = 0.6 + 0.4 * Math.sin(t * 9 + i * 1.9);
        var fh = (14 + (i % 3) * 6) * k * (1 - f.p * 0.4);
        ctx.fillStyle = "rgba(255,90,20,0.55)"; ctx.beginPath(); ctx.ellipse(x, y - fh * 0.5, fh * 0.32, fh * 0.7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,200,70,0.7)"; ctx.beginPath(); ctx.ellipse(x, y - fh * 0.35, fh * 0.16, fh * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (Math.random() < 0.3) addParticle(cx + (Math.random() - 0.5) * rw * 2, cy - 10, (Math.random() - 0.5) * 10, -30 - Math.random() * 30, Math.random() < 0.5 ? "#ffb040" : "#5a4a40", 0.9, 2, "pixel", false, -0.2);
      return true;
    }
    if (f.kind === "corrode") {
      /* acid: it sags and leans further over, going a sickly green-brown, dripping; shudders before it goes */
      var lean = f.p * f.p * 0.32 * (((pr.x * 7 + pr.y * 3) & 1) ? 1 : -1), shake = f.p > 0.8 ? Math.sin(t * 40) * 0.02 : 0;
      ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(lean + shake); ctx.scale(1, 1 - f.p * 0.08); ctx.translate(-pr.x, -pr.y);
      P(ctx, kind, pr.x, pr.y, 0); drawTint(kind, pr.x, pr.y, "#7a9a1a", 0.2 + f.p * 0.45); drawTint(kind, pr.x, pr.y, "#2a2010", f.p * 0.3);
      ctx.restore();
      for (i = 0; i < 4; i++) { a = (t * 0.8 + i * 0.29) % 1; ctx.fillStyle = "rgba(180,240,60," + (1 - a) + ")"; ctx.fillRect(Math.round(cx + (i - 1.5) * rw * 0.45), Math.round(cy + B.h * 0.12 + a * B.h * 0.3), 2, 3); }
      if (Math.random() < 0.08) addParticle(cx + (Math.random() - 0.5) * rw * 2, cy, 0, -12, "#c8f05a", 0.8, 2, "pixel", false, 0);
      return true;
    }
    if (f.kind === "bare") {
      /* wind blew its leaves off: bare branches, the leaves coming back in its last few seconds */
      P(ctx, bareKind(kind), pr.x, pr.y, 0);
      if (f.left < 3) { ctx.save(); ctx.globalAlpha = 1 - f.left / 3; P(ctx, kind, pr.x, pr.y, 0); ctx.restore(); }
      return true;
    }
    var droop = f.kind === "wither" ? 1 - Math.min(1, f.age / 2) * 0.05 * (f.left < 2 ? f.left / 2 : 1) : 1;
    if (droop < 1) { ctx.save(); ctx.translate(pr.x, pr.y); ctx.scale(1 + (1 - droop) * 0.5, droop); ctx.translate(-pr.x, -pr.y); }
    P(ctx, kind, pr.x, pr.y, 0);
    var fade = Math.min(1, f.age / 0.6) * Math.min(1, f.left / 2);
    if (f.kind === "frost") {
      drawTint(kind, pr.x, pr.y, "#e8f8ff", 0.65 * fade);
      ctx.fillStyle = "rgba(220,245,255," + (0.9 * fade) + ")";
      for (i = 0; i < 7; i++) { x = Math.round(cx + (i - 3) * rw * 0.28); y = Math.round(cy + B.h * 0.2 + ((i * 5) % 3)); ctx.fillRect(x, y, 2, 4 + (i % 3) * 2); ctx.fillRect(x, y + 4 + (i % 3) * 2, 1, 2); }
      if (Math.sin(t * 3 + pr.x) > 0.95) { ctx.fillStyle = "#fff"; ctx.fillRect(Math.round(cx + Math.sin(pr.y) * rw * 0.6), Math.round(cy - 6), 2, 2); }
      if (f.left < 2 && Math.random() < 0.2) addParticle(cx + (Math.random() - 0.5) * rw * 2, cy + B.h * 0.2, 0, 30, "#a8e0ff", 0.6, 2, "pixel", false, 1);
    } else if (f.kind === "scorch") {
      ctx.fillStyle = "rgba(20,12,10," + (0.85 * Math.min(1, f.left / 6)) + ")";
      for (i = 0; i < 9; i++) ctx.fillRect(Math.round(pr.x - 1 + ((i * 7) % 3) - 1), Math.round(pr.y - 14 - i * (B.h * 0.6 / 9)), 2, Math.ceil(B.h * 0.6 / 9) + 1);
      if (f.age < 1.2) { ctx.fillStyle = "#fff6a0"; for (i = 0; i < 4; i++) ctx.fillRect(Math.round(cx + Math.sin(t * 30 + i * 2) * rw), Math.round(cy + Math.cos(t * 25 + i) * 14), 2, 2); }
    } else if (f.kind === "moss") {
      drawTint(kind, pr.x, pr.y, "#3a7a2a", 0.35 * fade);
      ctx.fillStyle = "rgba(70,150,50," + fade + ")";
      for (i = 0; i < 10; i++) ctx.fillRect(Math.round(pr.x - 3 + Math.sin(i * 1.3) * 3), Math.round(pr.y - 6 - i * 3), 2, 2);
      ctx.fillStyle = "rgba(110,200,70," + fade + ")"; for (i = 0; i < 5; i++) ctx.fillRect(Math.round(pr.x - 2 + Math.sin(i * 2.1 + 1) * 4), Math.round(pr.y - 9 - i * 6), 3, 1);
      ctx.fillStyle = "rgba(255,230,120," + fade + ")"; ctx.fillRect(Math.round(pr.x - 8), Math.round(pr.y - 2), 2, 2); ctx.fillRect(Math.round(pr.x + 7), Math.round(pr.y - 3), 2, 2);
    } else if (f.kind === "bloom") {
      drawTint(kind, pr.x, pr.y, "#fff4f8", 0.12 * fade);
      for (i = 0; i < 26; i++) {
        x = Math.round(cx + Math.sin(i * 2.399) * rw * (0.3 + (i % 4) * 0.2)); y = Math.round(cy + Math.cos(i * 2.399) * B.h * 0.16 * (0.3 + (i % 3) * 0.3));
        ctx.fillStyle = i % 3 ? "rgba(255,190,220," + fade + ")" : "rgba(255,255,255," + fade + ")"; ctx.fillRect(x, y, 3, 3); ctx.fillStyle = "rgba(255,230,120," + fade + ")"; ctx.fillRect(x + 1, y + 1, 1, 1);
      }
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.15 * fade * (0.8 + 0.2 * Math.sin(t * 3)); ctx.fillStyle = "#fff0c0"; ctx.beginPath(); ctx.ellipse(cx, cy, rw * 1.2, B.h * 0.25, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (f.kind === "wither") {
      drawTint(kind, pr.x, pr.y, "#4a3a5a", 0.5 * fade); drawTint(kind, pr.x, pr.y, "#1a1020", 0.2 * fade);
      if (Math.random() < 0.03) addParticle(cx + (Math.random() - 0.5) * rw * 2, cy, (Math.random() - 0.5) * 8, 14, "#6a5a6a", 1.6, 2, "pixel", false, 0.3);
    }
    if (droop < 1) ctx.restore();
    return true;
  }
  /* Dec 5 (round 2): everything else on the map: bushes, mushrooms, stumps and logs, rocks, crystals, machines, grass and
   * flowers. One drawing for all of them, by state, using the thing's own outline (tintedProp) */
  function drawPropFx(pr, kind, f) {
    var t = run.time || 0, B = D.sprites.propBox ? D.sprites.propBox(kind) : { w: 32, h: 32 }, P = D.sprites.drawProp, cx = pr.x, cy = pr.y - B.h * 0.4, rw = B.w * 0.35, i, x, y, a, sx = 1, sy = 1;
    var fade = Math.min(1, f.age / 0.5) * Math.min(1, f.left / 2);
    if (f.kind === "gone") {                                   /* eaten or burnt away: back after a while, growing in */
      if (f.left < 3) { sy = 1 - f.left / 3; ctx.save(); ctx.translate(pr.x, pr.y); ctx.scale(sy, sy); ctx.translate(-pr.x, -pr.y); P(ctx, kind, pr.x, pr.y, 0); ctx.restore(); }
      return true;
    }
    if (f.kind === "corrode") sy = 1 - f.p * 0.65;
    else if (f.kind === "wither" || f.kind === "wilt") sy = 1 - 0.15 * fade;
    else if (f.kind === "lush") { sx = sy = 1 + 0.12 * fade; }
    if (sx !== 1 || sy !== 1) { ctx.save(); ctx.translate(pr.x, pr.y); ctx.scale(sx, sy); ctx.translate(-pr.x, -pr.y); }
    P(ctx, kind, pr.x, pr.y, 0);
    var TINT = { burn: ["#2a120a", 0.2 + f.p * 0.4], charred: ["#140c08", 0.6], corrode: ["#7a9a1a", 0.3 + f.p * 0.4], frost: ["#e8f8ff", 0.6 * fade],
      scorch: [f.cls === "meadow" ? "#5a3a1a" : "#1a120c", (f.cls === "meadow" ? 0.6 : 0.35) * fade], bare: ["#6a4a2a", 0.35 * fade], moss: ["#3a8a2a", 0.4 * fade],
      wither: ["#4a3a5a", 0.5 * fade], wilt: ["#7a5a2a", 0.5 * fade], hot: ["#ff5a1a", (0.3 + 0.12 * Math.sin(t * 6)) * fade], molten: ["#ff8a1a", 0.55 * fade],
      wet: ["#1a3a6a", 0.3 * fade], etched: ["#6a9a1a", 0.35 * fade], shadow: ["#1a1028", 0.5 * fade], charged: ["#fff07a", (0.25 + 0.2 * Math.abs(Math.sin(t * 9))) * fade],
      fizz: ["#bfe8ff", 0.2 * fade], rust: ["#8a4a1a", 0.45 * fade], lush: ["#5ad02a", 0.25 * fade], bloom: ["#fff0f6", 0.15 * fade], glint: ["#ffffff", 0.12 * fade] }[f.kind];
    if (TINT) drawTint(kind, pr.x, pr.y, TINT[0], TINT[1]);
    if (sx !== 1 || sy !== 1) ctx.restore();
    if (f.kind === "burn") {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < 4; i++) { x = cx + (i - 1.5) * rw * 0.55; a = 0.6 + 0.4 * Math.sin(t * 10 + i * 1.7); var fh = (6 + B.h * 0.35) * a * (1 - f.p * 0.4);
        ctx.fillStyle = "rgba(255,90,20,0.55)"; ctx.beginPath(); ctx.ellipse(x, pr.y - 4 - fh * 0.5, fh * 0.3, fh * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,200,70,0.7)"; ctx.beginPath(); ctx.ellipse(x, pr.y - 4 - fh * 0.35, fh * 0.15, fh * 0.35, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    } else if (f.kind === "molten" || f.kind === "hot") {
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = (f.kind === "molten" ? 0.3 : 0.18) * fade * (0.8 + 0.2 * Math.sin(t * 5)); ctx.fillStyle = "#ff6a1a";
      ctx.beginPath(); ctx.ellipse(cx, cy, B.w * 0.55, B.h * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (f.kind === "molten") for (i = 0; i < 3; i++) { a = (t * 0.7 + i * 0.33) % 1; ctx.fillStyle = "rgba(255,150,40," + (1 - a) * fade + ")"; ctx.fillRect(Math.round(cx + (i - 1) * rw * 0.6), Math.round(pr.y - B.h * 0.3 + a * B.h * 0.35), 2, 3); }
    } else if (f.kind === "frost") {
      ctx.fillStyle = "rgba(230,248,255," + 0.9 * fade + ")";
      for (i = 0; i < 4; i++) ctx.fillRect(Math.round(cx + (i - 1.5) * rw * 0.5), Math.round(pr.y - B.h * 0.45 + (i % 2) * 3), 2, 3 + (i % 2) * 2);
      if (Math.sin(t * 3 + pr.x) > 0.9) { ctx.fillStyle = "#fff"; ctx.fillRect(Math.round(cx), Math.round(cy - 4), 2, 2); }
    } else if (f.kind === "corrode" || f.kind === "etched") {
      for (i = 0; i < 3; i++) { a = (t * 0.9 + i * 0.33) % 1; ctx.fillStyle = "rgba(190,250,70," + (1 - a) * fade + ")"; ctx.fillRect(Math.round(cx + (i - 1) * rw * 0.6), Math.round(pr.y - 6 - a * 14), 2, 2); }
    } else if (f.kind === "charged" || f.kind === "fizz") {
      ctx.fillStyle = f.kind === "fizz" ? "#cfefff" : "#fff6a0";
      for (i = 0; i < (f.kind === "fizz" ? 5 : 3); i++) if (Math.sin(t * 23 + i * 7 + pr.x) > 0.3) ctx.fillRect(Math.round(cx + Math.sin(t * 31 + i * 2) * rw), Math.round(cy + Math.cos(t * 27 + i) * B.h * 0.3), 2, 2);
    } else if (f.kind === "glint" || f.kind === "bloom") {
      for (i = 0; i < (f.kind === "bloom" ? 8 : 3); i++) {
        x = Math.round(cx + Math.sin(i * 2.399) * rw * 0.9); y = Math.round(cy + Math.cos(i * 2.399) * B.h * 0.25);
        if (f.kind === "glint" && Math.sin(t * 4 + i * 2.1) < 0.6) continue;
        ctx.fillStyle = f.kind === "bloom" ? (i % 2 ? "rgba(255,190,220," + fade + ")" : "rgba(255,255,255," + fade + ")") : "rgba(255,255,255," + fade + ")";
        ctx.fillRect(x, y, 2, 2); if (f.kind === "glint") { ctx.fillRect(x - 2, y, 6, 1); ctx.fillRect(x + 0, y - 2, 1, 6); }
      }
    } else if (f.kind === "wet") {
      ctx.fillStyle = "rgba(220,240,255," + 0.8 * fade + ")"; ctx.fillRect(Math.round(cx - rw * 0.4), Math.round(cy - B.h * 0.15), 3, 1);
      if (Math.random() < 0.05) addParticle(cx + (Math.random() - 0.5) * rw * 2, pr.y - 4, 0, 10, "#8ad0ff", 0.4, 2, "pixel", false, 1);
    } else if (f.kind === "moss" || f.kind === "lush") {
      ctx.fillStyle = "rgba(90,190,60," + fade + ")"; for (i = 0; i < 4; i++) ctx.fillRect(Math.round(cx + (i - 1.5) * rw * 0.5), Math.round(pr.y - B.h * 0.55 + (i % 2) * 3), 2, 2);
    }
    return true;
  }
  /* the moment of the hit: a puff in the element's colours */
  var TREE_HIT_COL = { fire: ["#ff8a2a", "#ffd060"], magma: ["#ff5a10", "#2a120a"], ice: ["#e8f8ff", "#a8e0ff"], water: ["#8ad0ff", "#e8f8ff"], poison: ["#b8f03a", "#6a8a10"],
    lightning: ["#fff6a0", "#b86aff"], wind: ["#7ac83a", "#c8f0a0"], earth: ["#5aa02a", "#8a6a3a"], light: ["#ffd8e8", "#ffffff"], dark: ["#6a4a8a", "#2a1a3a"] };
  function treeHitFx(e) {
    var T = (D.sprites && D.sprites.TILE) || 48, W = D.world, cls = e.m ? "meadow" : (W && W.PROP_CLASS && W.propAt ? W.PROP_CLASS[W.propAt(e.tx, e.ty)] : "tree"),
      x = (e.tx + 0.5) * T, y = (e.ty + 0.9) * T - (cls === "tree" ? 50 : cls === "meadow" ? 8 : 18), c = TREE_HIT_COL[e.el];
    if (!c || !run) return;
    burst(x, y, c[0], e.el === "wind" ? 14 : 8, 120); burst(x, y, c[1], 5, 80);
    if (e.el === "wind") for (var i = 0; i < 8; i++) addParticle(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 20, 60 + Math.random() * 80, -10 + Math.random() * 30, Math.random() < 0.5 ? "#5aa02a" : "#8ad04a", 1.4, 3, "pixel", false, 0.2);
  }
  function drawFallen(pr, kind, f) {
    var base = kind.replace(/_used$/, ""), k, a, sc;
    if (f.state === 2) { D.sprites.drawProp(ctx, "stump", pr.x, pr.y); return; }
    if (f.state === 3) {
      sc = 0.3 + 0.7 * clamp(f.grow, 0, 1);
      ctx.save(); ctx.translate(pr.x, pr.y); ctx.scale(sc, sc); ctx.translate(-pr.x, -pr.y);
      D.sprites.drawProp(ctx, base, pr.x, pr.y);
      ctx.restore();
      return;
    }
    k = clamp(f.age / 0.7, 0, 1);
    a = f.dir * (Math.PI / 2) * 0.94 * k * k;
    if (k >= 1 && !livingFx.landed[pr.fk + "@" + f.at]) {
      livingFx.landed[pr.fk + "@" + f.at] = 1;
      if (f.age < 2) { burst(pr.x + f.dir * 34, pr.y - 4, "#8a7a5a", 12, 120); burst(pr.x + f.dir * 18, pr.y - 2, "#5a4a30", 6, 80); shake = Math.max(shake, 2); }
    }
    D.sprites.drawProp(ctx, "stump", pr.x, pr.y);
    ctx.save();
    if (f.left < 8) ctx.globalAlpha = clamp(f.left / 8, 0, 1);
    ctx.translate(pr.x, pr.y - 4); ctx.rotate(a); ctx.translate(-pr.x, -(pr.y - 4));
    D.sprites.drawProp(ctx, base, pr.x, pr.y - 4);
    ctx.restore();
  }
  /* the three z's, outline and all, baked once onto one strip (Nov 21): drawn as text they were
   * six separate textures per sleeper, and at night, with half the field asleep, that broke the
   * draw into a hundred-odd extra batches a frame */
  var zzzStrip = null;
  function zzzSprite() {
    if (zzzStrip) return zzzStrip;
    var c = document.createElement("canvas"), g, i;
    c.width = 3 * 24; c.height = 24;
    g = c.getContext("2d");
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineWidth = 3; g.lineJoin = "round";
    for (i = 0; i < 3; i++) {
      g.font = "bold " + (8 + i * 2) + "px Trebuchet MS, sans-serif";
      g.strokeStyle = "rgba(10,14,30,0.85)"; g.fillStyle = "#cfe0ff";
      g.strokeText("z", i * 24 + 12, 17); g.fillText("z", i * 24 + 12, 17);
    }
    return (zzzStrip = c);
  }
  var cacheFade = {}, CACHE_FADE = 1.1;
  function drawZzz(en) {
    var t = run.time, top = en.y - (en.radius || 10) * 1.8 - 8, i, ph2, x, y, zs = zzzSprite();
    ctx.save();
    for (i = 0; i < 3; i++) {
      ph2 = (t * 0.45 + i / 3 + (en._id % 7) * 0.13) % 1;
      x = en.x + 6 + ph2 * 12 + Math.sin(ph2 * 6 + i) * 2; y = top - ph2 * 18;
      ctx.globalAlpha = Math.sin(ph2 * Math.PI) * 0.9;
      ctx.drawImage(zs, i * 24, 0, 24, 24, x - 12, y - 17, 24, 24);
    }
    ctx.restore();
  }
  /* rain-filled puddles and ponds: muddy rim, water, a highlight; rings when it is still raining; ice in winter */
  /* an uneven, irregular rim: the same wobble every frame for the same puddle */
  function puddleBlob(p, scale, dy) {
    var n = 22, j, th, rr, a1 = (p.h1 || 0) * 6.28, a2 = (p.h2 || 0) * 6.28;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + dy);                       /* from the centre, so the WebGL fan fills it right */
    for (j = 0; j <= n; j++) {
      th = j / n * Math.PI * 2;
      rr = p.r * scale * (1 + 0.13 * Math.sin(3 * th + a1) + 0.07 * Math.sin(5 * th + a2) - 0.03);
      ctx.lineTo(p.x + Math.cos(th) * rr, p.y + dy + Math.sin(th) * rr * 0.62);
    }
    ctx.closePath();
    ctx.fill();
  }
  function drawPuddles() {
    if (!D.world || !D.world.puddlesIn) return;
    var span = camSpan(), list = D.world.puddlesIn(camX - span.w / 2 - 20, camY - span.h / 2 - 20, camX + span.w / 2 + 20, camY + span.h / 2 + 20), i, p, k, ry, wet, frozen, t = run.time, ph2, rx, cx, cy;
    if (!list.length) return;
    wet = D.weather && D.weather.wetness ? D.weather.wetness(run) : 0;
    frozen = D.world.season === "winter";
    ctx.save();
    for (i = 0; i < list.length; i++) {
      p = list[i]; ry = p.r * 0.62;
      /* soaked into the ground, not stamped on it (Nov 21): a damp halo that fades out, an
       * uneven wobbly edge, and a few wet spots where it has seeped out past the rim. All of it
       * stays inside world.js PUD_SPILL x r, which is kept clear of cliffs and water. */
      ctx.globalAlpha = 0.16; ctx.fillStyle = "#2a2014";
      puddleBlob(p, 1.1, 2);                       /* x1.17 wobble = 1.29, inside PUD_SPILL */
      ctx.globalAlpha = 0.22;
      puddleBlob(p, 1.04, 1);
      for (k = 0; k < (p.r > 20 ? 3 : 2); k++) {
        var sa = (p.h1 * 6.28) + k * 2.2 + p.h2, sr = p.r * (0.14 + 0.1 * ph(p.x + k, p.y));
        cx = p.x + Math.cos(sa) * p.r * 1.0; cy = p.y + Math.sin(sa) * ry * 1.0;
        ctx.globalAlpha = frozen ? 0.45 : 0.3; ctx.fillStyle = frozen ? "#cfe6f2" : (p.pond ? "#2a6478" : "#3a7a8e");
        ctx.beginPath(); ctx.ellipse(cx, cy, sr, sr * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = frozen ? 0.85 : (p.pond ? 0.78 : 0.62);
      ctx.fillStyle = frozen ? "#cfe6f2" : (p.pond ? "#2a6478" : "#3a7a8e");
      puddleBlob(p, 1, 0);
      ctx.globalAlpha = frozen ? 0.8 : 0.35; ctx.fillStyle = frozen ? "#ffffff" : "#a8e0f0";
      ctx.beginPath(); ctx.ellipse(p.x - p.r * 0.25, p.y - ry * 0.3, p.r * 0.45, ry * 0.28, -0.15, 0, Math.PI * 2); ctx.fill();
      if (!frozen && wet > 0.15) {
        /* raindrops landing */
        ctx.strokeStyle = "#d8f4ff"; ctx.lineWidth = 1;
        for (k = 0; k < Math.max(2, Math.round(p.r / 9)); k++) {
          ph2 = (t * 1.3 + ph(k * 7.1, p.x * 0.01 + p.y * 0.013)) % 1;
          cx = p.x + (ph(k, p.x) - 0.5) * p.r * 1.3; cy = p.y + (ph(p.y, k) - 0.5) * ry * 1.2;
          rx = 1.5 + ph2 * 6;
          ctx.globalAlpha = (1 - ph2) * 0.7 * wet;
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  /* move-made ice that is about to give way: cracks that spread and flicker */
  function drawThinIce() {
    if (!D.world || !D.world.thinIceInView) return;
    var span = camSpan(), list = D.world.thinIceInView(camX, camY, span.w, span.h, 5), i, q, k, a, len, T = (D.sprites && D.sprites.TILE) || 48, f;
    if (!list.length) return;
    ctx.save(); ctx.lineWidth = 2;
    for (i = 0; i < list.length; i++) {
      q = list[i]; f = 1 - q.left / 5;
      ctx.globalAlpha = (0.45 + 0.4 * f) * (Math.sin(run.time * (6 + f * 14) + q.x) > -0.3 ? 1 : 0.4);
      ctx.strokeStyle = f > 0.6 ? "#3a6a88" : "#7aa8c4";
      for (k = 0; k < 3; k++) {
        a = ph(q.x + k, q.y) * Math.PI * 2; len = T * (0.2 + 0.3 * f) * (0.6 + ph(q.y, k));
        ctx.beginPath(); ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x + Math.cos(a) * len * 0.5 + 3, q.y + Math.sin(a) * len * 0.5);
        ctx.lineTo(q.x + Math.cos(a) * len, q.y + Math.sin(a) * len);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  /* Footprints in snow: every walker leaves a trail that fades over half a minute */
  var prints = [], printLast = {};
  var PRINT = { life: 30, max: 900 };
  function stepPrints(id, x, y, size) {
    var L = printLast[id], dx, dy, d, a, side;
    if (!L) { printLast[id] = { x: x, y: y, acc: 0, side: 1, seen: run.time }; return; }
    L.seen = run.time;
    dx = x - L.x; dy = y - L.y; d = Math.sqrt(dx * dx + dy * dy);
    L.x = x; L.y = y;
    if (d < 0.2 || d > 60) { L.acc = 0; return; }
    L.acc += d;
    if (L.acc < 11 * size) return;
    L.acc = 0;
    if (!D.world.snowAt(x, y)) return;
    a = Math.atan2(dy, dx); side = (L.side = -L.side);
    prints.push({ x: x - Math.sin(a) * side * 3.2 * size, y: y + Math.cos(a) * side * 2.2 * size, a: a, t: run.time, s: size });
    if (prints.length > PRINT.max) prints.splice(0, prints.length - PRINT.max);
  }
  /* Dec 4 (Isaac: a more reactive slime world): every slime leaves its element's goo behind it, and the grass
   * goes flat under anything walking over it (ground-fx.js) */
  var gfxLast = 0;
  function groundFxFeed() {
    if (!D.groundFx || !run) return;
    var t = run.time || 0, dt = Math.min(0.1, Math.max(0, t - gfxLast)), W = D.world, i, e;
    gfxLast = t;
    D.groundFx.update(dt, t);
    if (state !== "playing" && state !== "paused") return;
    function wet(x, y) { return !!(W && ((W.inPuddle && W.inPuddle(x, y + 2)) || (W.openWaterAt && W.openWaterAt(x, y + 2)))); }
    if (run.form && !isEggForm(run.form) && !(run.faint > 0)) D.groundFx.slime("me", run.mx, run.my, run.burstForm || run.form, !!run.budMoving, wet(run.mx, run.my));
    if (run.x != null) D.groundFx.press(run.x, run.y);
    (run.others || []).forEach(function (o) {
      if (!o || o.form == null || isEggForm(o.form) || o.faint > 0) return;
      D.groundFx.slime("p" + o.id, o.mx, o.my, o.burstForm || o.form, !!o.budMoving, wet(o.mx, o.my));
    });
    var span = camSpan();
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      if (Math.abs(e.x - camX) < span.w / 2 + 40 && Math.abs(e.y - camY) < span.h / 2 + 40) D.groundFx.press(e.x, e.y);
    }
  }
  /* Dec 4 (Isaac: the weather powers up its element): tell the player when the sky is on their slime's side,
   * and show it on the Warp chip while it lasts */
  var skyShown = null;
  function skyBoostTick() {
    if (!run || !D.weather || !D.weather.elementBoost || !run.form) return;
    var SN = D.seasons, sid = SN && SN.info ? SN.info(run.time || 0).id : null, form = run.burstForm || run.form;
    var el = D.ultElementOf ? D.ultElementOf(form) : null, b = D.weather.elementBoost(el, run.weather && run.weather.id, sid);
    var key = b.mul > 1 ? el + "|" + b.why : "";
    if (key !== skyShown) {
      if (key) showNoticeToast("The sky is on your side: " + b.why + " powers up " + el + " slimes. Your moves hit " + Math.round((b.mul - 1) * 100) + "% harder.", "is-season");
      skyShown = key;
    }
    var chip = $("burst-chip");
    if (chip) { chip.classList.toggle("is-sky", b.mul > 1); chip.title = b.mul > 1 ? "Powered up by " + b.why + ": +" + Math.round((b.mul - 1) * 100) + "% damage" : "Warp burst, or an Emperor's ultimate (R)"; }
  }
  function drawPrints() {
    if (!D.world || !D.world.snowAt || !run) return;
    var i, o, en, def, k;
    stepPrints("t", run.x, run.y + 2, 0.85);
    if (!isEggForm(run.form)) stepPrints("m", run.mx, run.my, 1.1);
    for (i = 0; i < (run.others || []).length; i++) { o = run.others[i]; stepPrints("ot" + o.id, o.x, o.y + 2, 0.85); stepPrints("om" + o.id, o.mx, o.my, 1.1); }
    for (i = 0; i < enemies.length; i++) {
      en = enemies[i]; def = D.ENEMIES && D.ENEMIES[en.type];
      if (def && def.fly) continue;
      stepPrints("e" + en._id, en.x, en.y, clamp((en.radius || 10) / 12, 0.7, 2.6));
    }
    if (stepTick % 600 === 0) for (k in printLast) if (run.time - printLast[k].seen > 3) delete printLast[k];
    while (prints.length && run.time - prints[0].t > PRINT.life) prints.shift();
    if (!prints.length) return;
    var span = camSpan(), x0 = camX - span.w / 2 - 10, x1 = camX + span.w / 2 + 10, y0 = camY - span.h / 2 - 10, y1 = camY + span.h / 2 + 10, p, age;
    ctx.save();
    for (i = 0; i < prints.length; i++) {
      p = prints[i];
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
      age = run.time - p.t;
      ctx.globalAlpha = 0.5 * clamp((PRINT.life - age) / 10, 0, 1);
      ctx.fillStyle = "#7c90b0";
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 2.8 * p.s, 1.7 * p.s, p.a, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha *= 0.6; ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(p.x + Math.cos(p.a) * 1.2, p.y + 1, 2.2 * p.s, 1 * p.s, p.a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  /* the first time a river stops you, say why (once a run) */
  function riverHint(dt) {
    if (!run || livingFx.warned || !D.world || !D.world.openWaterAt) return;
    livingFx.warnT -= dt;
    if (livingFx.warnT > 0) return;
    livingFx.warnT = 0.4;
    var i, a, wEl = run.form && !/^egg/.test(run.form) && D.fanElementOf ? D.fanElementOf(run.form) : "";
    if (wEl === "water" || wEl === "ice" || wEl === "wind") return;   /* Dec 2: these three get over it by themselves */
    for (i = 0; i < 8; i++) {
      a = (Math.PI * 2 * i) / 8;
      if (D.world.openWaterAt(run.x + Math.cos(a) * 22, run.y + Math.sin(a) * 22)) {
        livingFx.warned = true;
        showNoticeToast("Too deep to wade. Water slimes swim it, ice slimes freeze it, wind slimes leap it. Or find a ford", "is-season is-winter");
        return;
      }
    }
  }

  /* ---------- Biome wars (Nov 20, war-sim.js) ---------- */
  function biomeName(id) { var BD = D.biomes && D.biomes.DEFS; return (BD && BD[id] && BD[id].name) || id; }
  function warColor(id) { return (D.WAR && D.WAR.color && D.WAR.color[id]) || (id === "blight" ? "#9a40e0" : "#ffffff"); }
  function warEvent(e) {
    if (!run) return;
    var near, d;
    /* 17z33 (Isaac): what you're told about the war is only what touches your side (war-ui.js);
     * the bursts and banners on the ground are for anyone who's there to see them */
    if (D.warUi && D.warUi.onEvent) D.warUi.onEvent(e);
    if (e.type === "war.flip") {
      /* a guest's world learns it from the snapshot's territory too; this keeps it prompt */
      if (followsHost() && D.world && D.world.setOwner) D.world.setOwner(e.cx, e.cy, e.to);
      d = Math.sqrt((e.x - run.x) * (e.x - run.x) + (e.y - run.y) * (e.y - run.y));
      near = d < 1400;
      if (near) burst(e.x, e.y, warColor(e.to), 10, 160);
      return;
    }
    if (e.type === "war.skirmish") {
      addFloat(e.x, e.y - 20, biomeName(e.a) + " vs " + biomeName(e.b), "#ffd27a");
      if (e.ax != null) { battles.push({ side: e.a, x: e.ax, y: e.ay, t: run.time }, { side: e.b, x: e.bx, y: e.by, t: run.time }); if (battles.length > 24) battles.splice(0, battles.length - 24); }
      return;
    }
    if (e.type === "war.lord") {
      burst(e.x, e.y, warColor(e.side), 24, 260);
    }
  }
  /* A nest: a ring of woven twigs and data-grass, with eggs in it for as many as live there (up to
   * five drawn), speckled in the biome's colour. An alpha nest is ringed with stones; an empty one is
   * just the ring. */
  function drawNests() {
    if (!nestList || !nestList.length) return;
    var cs = camSpan(), i, n, x, y, k, a, eggs, c, r;
    ctx.save();
    for (i = 0; i < nestList.length; i++) {
      n = nestList[i]; x = n[0]; y = n[1];
      if (Math.abs(x - camX) > cs.w / 2 + 60 || Math.abs(y - camY) > cs.h / 2 + 60) continue;
      c = warColor(n[2]); r = n[5] === "alpha" ? 30 : 24;
      ctx.globalAlpha = 0.35; ctx.fillStyle = "#1a120a";
      ctx.beginPath(); ctx.ellipse(x, y + 3, r + 4, (r + 4) * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#4a3620"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2a1c10"; ctx.beginPath(); ctx.ellipse(x, y + 1, r * 0.66, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      /* twigs round the rim */
      ctx.strokeStyle = "#8a6a40"; ctx.lineWidth = 2;
      for (k = 0; k < 14; k++) {
        a = (Math.PI * 2 * k) / 14 + ph(x, k) * 0.3;
        ctx.beginPath();
        ctx.moveTo(Math.round(x + Math.cos(a) * r * 0.75), Math.round(y + Math.sin(a) * r * 0.36));
        ctx.lineTo(Math.round(x + Math.cos(a + 0.5) * r * 1.02), Math.round(y + Math.sin(a + 0.5) * r * 0.5));
        ctx.stroke();
      }
      ctx.fillStyle = c; ctx.globalAlpha = 0.7;
      for (k = 0; k < 6; k++) { a = ph(k, y) * Math.PI * 2; ctx.fillRect(Math.round(x + Math.cos(a) * r * 0.9), Math.round(y + Math.sin(a) * r * 0.44), 2, 2); }
      ctx.globalAlpha = 1;
      if (n[5] === "alpha") {
        ctx.fillStyle = "#8a8a94";
        for (k = 0; k < 5; k++) { a = (Math.PI * 2 * k) / 5 + 0.3; ctx.fillRect(Math.round(x + Math.cos(a) * (r + 7) - 3), Math.round(y + Math.sin(a) * (r + 7) * 0.5 - 4), 6, 5); }
      }
      eggs = Math.min(5, n[3]);
      for (k = 0; k < eggs; k++) {
        var ex = Math.round(x + (k - (eggs - 1) / 2) * 7), ey = Math.round(y - 3 + (k % 2) * 3);
        ctx.fillStyle = "#1a1410"; ctx.beginPath(); ctx.ellipse(ex, ey, 4, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f2ead6"; ctx.beginPath(); ctx.ellipse(ex, ey, 3, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c; ctx.fillRect(ex - 1, ey - 2, 2, 2); ctx.fillRect(ex + 1, ey + 1, 1, 1);
      }
    }
    ctx.restore();
  }
  /* ---------- PvP and allies that grow (Nov 20, pvp-sim.js) ---------- */
  function trustedList(tr) { var F = D.FACTIONS, out = [], k; if (!F || !tr) return out; for (k in tr) if (tr[k] >= F.trusted) out.push(k); return out; }
  /* the simulation's rule: both flags up; or each backed by some biome, and no biome backing both */
  function pvpFoe(o) {
    var A = trustedList(run && run.trust), B = trustedList(o && o.trust), i;
    if (o && o.hasKeeper && run && run.pvpFlag && o.pvpFlag) return true;
    if (!A.length || !B.length || !o.hasKeeper) return false;
    for (i = 0; i < A.length; i++) if (B.indexOf(A[i]) >= 0) return false;
    return true;
  }
  var pvpSeen = {};
  function pvpWatch() {
    var i, o, foe, name;
    if (!run || !run.others) return;
    for (i = 0; i < run.others.length; i++) {
      o = run.others[i]; foe = pvpFoe(o);
      if (foe && !pvpSeen[o.id]) {
        name = (online() && online().playerName && online().playerName(o.id)) || "Another player";
        showNoticeToast(name + " backs " + trustedList(o.trust).map(biomeName).join(" & ") + ". You're at war: your slimes will fight on sight", "is-season is-war");
        noticeToastTimer = 4.5;
      }
      pvpSeen[o.id] = foe;
    }
  }
  /* the PvP flag: up at once, down only after PVP.flagOff seconds (so it can't be dropped mid-fight) */
  function togglePvp() {
    if (!run || run.ended || !missionAuth || (state !== "playing")) return;
    var want = !(run.pvpFlag && !run.pvpOffAt);
    if (missionAuth.act) missionAuth.act({ type: "pvp.flag", id: missionLocalId, on: want });
    sfx("ui");
  }
  function pvpFlagEvent(e) {
    if (!run || e.id !== run.myId) {
      if (e.on && run && run.pvpFlag && !e.offAt) { showNoticeToast(((online() && online().playerName && online().playerName(e.id)) || "Another player") + " raised their PvP flag. Both flags are up: fight!", "is-season is-war"); noticeToastTimer = 3.5; }
      return;
    }
    if (e.on && !e.offAt) showNoticeToast("PvP flag up: any player with theirs up can fight you.", "is-season is-war");
    else if (e.on) showNoticeToast("Lowering your PvP flag: still up for " + Math.max(0, Math.round(e.offAt - run.time)) + " seconds.", "is-season is-war");
    else showNoticeToast("PvP flag down.", "is-season is-war");
    noticeToastTimer = 3;
  }
  function tickPvpChip() {
    /* 17z33: the emote chip, in a game with friends */
    var ec = $("hud-emote");
    if (ec) ec.hidden = !(run && !run.ended && state === "playing" && D.emotes && D.online && D.online.active && D.online.active());
    var c = el.hudPvp || $("hud-pvp");
    if (!c) return;
    var show = !!(run && !run.ended && (state === "playing") && D.PVP);
    c.hidden = !show;
    if (!show) return;
    c.textContent = run.pvpFlag ? (run.pvpOffAt ? "PvP lowering… " + Math.max(0, Math.ceil(run.pvpOffAt - run.time)) + "s" : "PvP ON" + kh("pvp")) : "PvP off" + kh("pvp");
    c.classList.toggle("is-urgent", !!run.pvpFlag);
  }
  /* crossed golden swords over a keeper whose PvP flag is up */
  function drawPvpFlag(x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(10,10,20,0.9)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 6, y + 6); ctx.lineTo(x + 6, y - 6); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x - 6, y - 6); ctx.stroke();
    ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 6, y + 6); ctx.lineTo(x + 6, y - 6); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x - 6, y - 6); ctx.stroke();
    ctx.fillStyle = "#c08a2a"; ctx.fillRect(x - 7, y + 3, 4, 2); ctx.fillRect(x + 3, y + 3, 4, 2);
    ctx.restore();
  }
  function drawPvpMark(o) {
    var x = Math.round(o.mx), y = Math.round(o.my - 54 + Math.sin(run.time * 4) * 1.5);
    ctx.save();
    ctx.globalAlpha = 0.6 + Math.sin(run.time * 6) * 0.2; ctx.strokeStyle = "#ff4a5a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(o.mx, o.my - 2, 22, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(10,10,20,0.9)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6); ctx.stroke();
    ctx.strokeStyle = "#ff6a6a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6); ctx.stroke();
    ctx.restore();
  }
  /* other keepers' profile names, under them, on a dark tag in their lobby colour (Nov 20) */
  /* 17z33: your magnet circle, faintly, while a drop is near it: what's inside comes to you */
  function drawMagnetRing() {
    if (!run || run.downed || state !== "playing") return;
    var PG = D.PACING || {}, mul = run.moveMul && run.moveMul[4] ? run.moveMul[4] / 100 : 1, R = (PG.magnetRadius || 50) * mul, i, o, near = 0, d;
    for (i = 0; i < orbs.length; i++) { o = orbs[i]; if (o.magnet) continue; d = Math.sqrt(dist2(o.x, o.y, run.x, run.y)); if (d < R * 2.6) near = Math.max(near, 1 - Math.max(0, d - R) / (R * 1.6)); }
    if (near <= 0) return;
    ctx.save();
    ctx.globalAlpha = 0.18 + 0.32 * near;
    ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -((run.time || 0) * 12) % 12;
    ctx.beginPath(); ctx.ellipse(run.x, run.y + 4, R, R * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  /* Versus, three or more in the arena (17z33): which opponent your partner is after, a word and a ring over it */
  /* the host is "local" in the sim and "h" on a guest's screen (online.js wid) */
  function sameId(a, b) { a = String(a); b = String(b); return a === b || (a === "h" && b === "local") || (a === "local" && b === "h"); }
  function drawVsAim() {
    var a = D.modesUi && D.modesUi.vsAim ? D.modesUi.vsAim() : null, i, o, x, y, gy, t = run.time || 0, R, k, ang, bob, label, lw;
    if (!a || !run.others) return;
    for (i = 0; i < run.others.length; i++) {
      o = run.others[i];
      if (!sameId(o.id, a.id)) continue;
      x = Math.round(o.mx); gy = Math.round(o.my) + 4; y = Math.round(budHeadY(o.form, o.my)) - 14;
      R = 30 + Math.sin(t * 5) * 2; bob = Math.abs(Math.sin(t * 5)) * 5;
      ctx.save();
      /* a thick ring on the ground round its feet, four brackets turning on it */
      ctx.lineWidth = 7; ctx.strokeStyle = "rgba(8,10,24,0.8)"; ctx.beginPath(); ctx.ellipse(x, gy, R, R * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = "#ff6a4a"; ctx.beginPath(); ctx.ellipse(x, gy, R, R * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = "#fff0e0";
      for (k = 0; k < 4; k++) { ang = t * 1.6 + k * Math.PI / 2; ctx.beginPath(); ctx.ellipse(x, gy, R + 6, (R + 6) * 0.42, 0, ang, ang + 0.5); ctx.stroke(); }
      /* a big arrow bobbing over its head, pointing down at it */
      y -= bob;
      ctx.fillStyle = "rgba(8,10,24,0.9)"; ctx.beginPath(); ctx.moveTo(x - 13, y - 16); ctx.lineTo(x + 13, y - 16); ctx.lineTo(x, y + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff6a4a"; ctx.beginPath(); ctx.moveTo(x - 9, y - 13); ctx.lineTo(x + 9, y - 13); ctx.lineTo(x, y - 2); ctx.closePath(); ctx.fill();
      /* and the word, in a box, so it reads over a busy fight */
      label = a.pick ? "YOUR TARGET" : "TARGET";
      ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      lw = Math.ceil(ctx.measureText(label).width) + 12;
      ctx.fillStyle = "rgba(8,10,24,0.88)"; ctx.fillRect(x - lw / 2, y - 37, lw, 18);
      ctx.fillStyle = "#ff6a4a"; ctx.fillRect(x - lw / 2, y - 37, lw, 2); ctx.fillRect(x - lw / 2, y - 21, lw, 2);
      ctx.fillStyle = "#fff0e0"; ctx.fillText(label, x, y - 23);
      ctx.restore();
    }
  }
  /* Open World with friends (17z33): over a fallen friend's partner, how long until it starts over as an egg,
   * as a ring that empties and the seconds in it, and what to do about it */
  /* the skill-pick shield (17z33, Isaac): a bubble round the keeper and partner while the cards are up, so
   * everyone can see they're out of it for now (they can't be hurt and don't attack) */
  function pmCol(r, g, b, a) {
    var gl = !!(ctx && ctx._r);
    return gl ? "rgba(" + Math.round(r * a) + "," + Math.round(g * a) + "," + Math.round(b * a) + "," + a + ")" : "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }
  function drawChoosingShields() {
    var i, o, list = [];
    if (run && run.choosing) list.push(run);
    for (i = 0; i < (run.others || []).length; i++) { o = run.others[i]; if (o.choosing) list.push(o); }
    for (i = 0; i < list.length; i++) {
      o = list[i];
      var cx = (o.x + o.mx) / 2, cy = (o.y + o.my) / 2 - 18, r = Math.max(46, Math.hypot(o.x - o.mx, o.y - o.my) / 2 + 38), tt = (run.time || 0) * 3 + i, k;
      ctx.save();
      /* plain see-through fills and rings (the GL canvas only does gradients on rectangles) */
      /* the GL canvas blends as premultiplied but doesn't premultiply plain colours, so a see-through colour
       * has to be handed over already multiplied by its alpha there (on a plain 2D canvas it's given as is) */
      ctx.fillStyle = pmCol(124, 220, 255, 0.12); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = pmCol(124, 220, 255, 0.28); ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = pmCol(190, 245, 255, 0.6 + 0.3 * Math.sin(tt)); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      /* a few hexagon glints round the rim */
      ctx.fillStyle = "rgba(220,250,255,0.8)";
      for (k = 0; k < 6; k++) { var a = tt * 0.4 + k * Math.PI / 3; ctx.fillRect(Math.round(cx + Math.cos(a) * r) - 2, Math.round(cy + Math.sin(a) * r) - 2, 4, 4); }
      ctx.font = "bold 11px Trebuchet MS, sans-serif"; ctx.textAlign = "center";
      var lab = o === run ? "Shielded: pick your skill" : "Picking a skill";
      var w = ctx.measureText(lab).width + 12;
      ctx.fillStyle = "rgba(8,14,30,0.82)"; ctx.fillRect(Math.round(cx - w / 2), Math.round(cy - r - 18), Math.round(w), 16);
      ctx.fillStyle = "#c8f4ff"; ctx.fillText(lab, cx, Math.round(cy - r - 6));
      ctx.restore();
    }
  }
  /* 17z33 (Isaac): every revive prompt names the button: "Hold E to revive Deke", "Hold Y ..." on a controller,
   * and on a touch screen the on-screen revive button */
  function holdReviveTxt(who) {
    var g = D.input && D.input.glyph ? D.input.glyph("interact") : "E";
    return (g ? "Hold " + g + " to revive" : "Hold the revive button to revive") + (who ? " " + who : "");
  }
  function drawDownTimers() {
    var i, o, x, y, left, full, T = D.DOWN_TIMER || { first: 45, more: 20 }, frac, lab, w;
    for (i = 0; i < (run.others || []).length; i++) {
      o = run.others[i];
      if (!o.downed || o.downLeft == null) continue;
      left = Math.max(0, o.downLeft); full = Math.max(left, o.downMax = Math.max(o.downMax || 0, left, T.first)); frac = full ? left / full : 0;
      x = Math.round(o.mx); y = Math.round(o.my - 58);
      ctx.save();
      ctx.lineWidth = 5; ctx.strokeStyle = "rgba(8,10,24,0.85)"; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = o.beingRevived ? "#ffe08a" : (left <= 5 ? "#ff6a5a" : "#7cf0c0"); ctx.beginPath(); ctx.arc(x, y, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
      ctx.fillStyle = "rgba(8,10,24,0.8)"; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 15px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = left <= 5 ? "#ffb0a8" : "#ffffff"; ctx.fillText(String(Math.ceil(left)), x, y + 1);
      ctx.textBaseline = "alphabetic"; ctx.font = "bold 12px Trebuchet MS, sans-serif";
      lab = o.beingRevived ? "Reviving... timer paused" : holdReviveTxt();
      w = ctx.measureText(lab).width + 12;
      ctx.fillStyle = "rgba(8,10,24,0.8)"; ctx.fillRect(Math.round(x - w / 2), y + 22, Math.round(w), 17);
      ctx.fillStyle = "#b8ffe0"; ctx.fillText(lab, x, y + 35);
      ctx.restore();
    }
  }
  var nameTags = [];
  function drawNameTags() {
    var i, t, lw, lx, ly;
    if (!nameTags.length) return;
    ctx.save();
    ctx.font = "bold 12px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    for (i = 0; i < nameTags.length; i++) {
      t = nameTags[i];
      lw = Math.ceil(ctx.measureText(t.label).width) + 12; lx = Math.round(t.x - lw / 2); ly = Math.round(t.y + 12);
      ctx.fillStyle = "rgba(8,10,24,0.72)"; ctx.fillRect(lx, ly, lw, 15);
      ctx.fillStyle = t.col; ctx.fillRect(lx, ly, 2, 15); ctx.fillRect(lx + lw - 2, ly, 2, 15);
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(8,10,24,0.85)"; ctx.strokeText(t.label, Math.round(t.x), ly + 12);
      ctx.fillStyle = t.col; ctx.fillText(t.label, Math.round(t.x), ly + 12);
    }
    ctx.restore();
  }
  /* 17z33: a war captain (warplay-sim.js): its side's standard on its back, and its rank over its head */
  /* ---------- Crowned slimes (data.js CROWNED): a gold crown sitting on a really big slime ---------- */
  var crownHeads = {};        /* enemy id -> where the top of its head was drawn this frame (sprites.js drawCrowned) */
  function crownUnit(b) { return Math.max(2, Math.round(b.w / 22)); }
  function crownHead(en, bigMul) {
    var hd = crownHeads[en._id], b;
    if (hd) return hd;
    b = D.sprites.crownedBox ? D.sprites.crownedBox(en.type, bigMul) : { top: (en.radius || 12) * 2.4, w: (en.radius || 12) * 2 };
    return { y: en.y - b.top, w: b.w };
  }
  /* the top of the crown above its feet: the health bar and the name sit over it (steady, not riding the gait) */
  function crownPeak(en, bigMul) {
    var b = D.sprites.crownedBox ? D.sprites.crownedBox(en.type, bigMul) : { top: (en.radius || 12) * 2.4, w: (en.radius || 12) * 2 };
    var hd = crownHeads[en._id], hh = hd && hd.hat && D.hats ? D.hats.heightOf("crown", hd.hat) : 0;
    return b.top * 1.1 + (hh || crownUnit(b) * 5);
  }
  function drawCrown(en, bigMul) {
    /* Dec 1 (Isaac: "it doesn't really look good on them... it moves with them and stays right where it should"):
     * the crown is a hat now (hats.js): a drawing on the slime's own pixel grid, pinned to the top of its head in
     * every frame, squashing and leaning with it and settling a beat behind. The old gold blocks are only
     * what is drawn until its picture has loaded. */
    var b = crownHead(en, bigMul), i;
    ctx.save();
    if (!(b.hat && D.hats && D.hats.draw(ctx, "crown", "e" + en._id, b.hat, run.time))) {
      var u = crownUnit(b), w = u * 9, h = u * 6;
      var x = Math.round(en.x - w / 2), y = Math.round(b.y - h + u * 1.6);
      ctx.fillStyle = "#3a2408";
      ctx.fillRect(x - 1, y + u * 3 - 1, w + 2, u * 3 + 2);
      for (i = 0; i < 3; i++) ctx.fillRect(x + i * u * 3.5 - 1, y - 1, u * 2 + 2, u * 3 + 2);
      ctx.fillStyle = "#ffcf3a";
      ctx.fillRect(x, y + u * 3, w, u * 3);
      for (i = 0; i < 3; i++) ctx.fillRect(x + i * u * 3.5, y + (i === 1 ? 0 : u), u * 2, u * 3);
    }
    var nm = (D.ENEMIES[en.type] && D.ENEMIES[en.type].name) || (D.SPECIES[en.type] && D.SPECIES[en.type].name) || "";
    ctx.font = "bold 12px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(10,8,20,0.85)"; ctx.fillStyle = "#ffd75a";
    var ny = Math.round(en.y - crownPeak(en, bigMul) - 22);
    ctx.strokeText("Crowned " + nm, en.x, ny); ctx.fillText("Crowned " + nm, en.x, ny);
    ctx.restore();
  }
  function drawCaptain(en) {
    var side = en.war || en.fac, col = warColor(side), sh = D.stageHeight ? D.stageHeight(en.type) : (en.radius || 12) * 2.6, f = en.facing < 0 ? 1 : -1;
    ctx.save();
    drawStandard(en.x + f * (en.radius || 12) * 0.7, en.y - sh * 0.25, col, run.time, en._id || 0, en.capt === 2);
    var lord = en.capt === 2, txt = biomeName(side) + (lord ? " Warlord" : " Captain"), y = Math.round(en.y - sh * 0.78 - 14);
    ctx.font = "bold " + (lord ? 15 : 11) + "px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(8,8,16,0.92)"; ctx.fillStyle = col;
    ctx.strokeText("\u2691 " + txt, en.x, y); ctx.fillText("\u2691 " + txt, en.x, y);
    ctx.restore();
  }
  /* ---------- nemeses (nemesis-sim.js) ---------- */
  var NEM_COL = ["#ff5a4a", "#ff3a6a", "#e04aff", "#ff8a1a", "#ffd23a", "#9aff4a", "#ffffff"];
  function nemCol(t) { return NEM_COL[Math.min(NEM_COL.length, Math.max(1, t)) - 1]; }
  function drawNemesis(en) {
    var t = en.nem || 1, col = nemCol(t), r = (en.radius || 12) * (1.3 + 0.08 * t), sh = (D.stageHeight ? D.stageHeight(en.type) : (en.radius || 12) * 2.6) * (en.nemScale || 1), y = Math.round(en.y - sh * 0.74 - 16), pulse = Math.sin(run.time * (3 + t)) * 0.5 + 0.5;
    ctx.save();
    /* a ring of its colour under it, and flames of it rising off it */
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.35 + pulse * 0.3; ctx.strokeStyle = col; ctx.lineWidth = 2 + Math.min(4, t * 0.6);
    ctx.beginPath(); ctx.ellipse(en.x, en.y + 2, r, r * 0.38, 0, 0, Math.PI * 2); ctx.stroke();
    if (!reducedFx && Math.random() < 0.25 + t * 0.05) addParticle(en.x + rand(-r * 0.7, r * 0.7), en.y - rand(0, (en.radius || 12) * 1.6), rand(-6, 6), rand(-40, -20), col, rand(0.4, 0.7), rand(2, 3 + t * 0.4), "glow", true, 0);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    /* the title, with a skull for each title it holds (up to five) */
    var txt = en.nemTitle || "Nemesis", sk = "", k;
    for (k = 0; k < Math.min(5, t); k++) sk += "\u2620";
    ctx.font = "bold " + (12 + Math.min(4, t)) + "px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(10,4,12,0.92)"; ctx.fillStyle = col;
    ctx.strokeText(txt, en.x, y); ctx.fillText(txt, en.x, y);
    ctx.font = "bold 9px sans-serif"; ctx.lineWidth = 3;
    ctx.strokeText(sk + "  Lv " + (en.lv || 1), en.x, y + 11); ctx.fillStyle = "#ffe0e0"; ctx.fillText(sk + "  Lv " + (en.lv || 1), en.x, y + 11);
    ctx.restore();
  }
  function nemesisEvent(e) {
    if (!run) return;
    var me = e.victim === run.myId || e.victim === missionLocalId || e.by === run.myId || e.by === missionLocalId, nm = spName(e.form);
    if (e.type === "nemesis.kill") {
      burst(e.x, e.y, nemCol(e.tier), 24, 220); shake = Math.max(shake, 10);
      var vName = e.victim != null && online() && online().playerName ? online().playerName(e.victim) : "";
      showNoticeToast(e.tier <= 1 && (e.kills || 1) <= 1
        ? (me ? "That " + nm + " remembers beating you. It grew stronger: watch for \u201c" + e.title + "\u201d, level " + e.lv + "."
              : (vName || "A friend") + "'s slime was beaten by a " + nm + ". It is now \u201c" + e.title + "\u201d, level " + e.lv + ".")
        : "\u201c" + e.title + "\u201d (" + nm + ") has beaten " + (me ? "you" : (vName || "another player")) + " too and grows: level " + e.lv + ".", "is-season is-war");
      noticeToastTimer = 5.5; sfx("hurt");
    } else if (e.type === "nemesis.rise") {
      burst(e.x, e.y, nemCol(e.tier), 30, 260);
      if (e.from !== e.form) addFloat(e.x, e.y - 40, spName(e.from) + " \u2192 " + nm + "!", nemCol(e.tier));
      if (e.tier > 1) { showNoticeToast("A nemesis rises: now a " + ((D.NEMESIS && D.NEMESIS.titles[Math.min(e.tier, D.NEMESIS.titles.length) - 1]) || "monster") + (e.from !== e.form ? ", and it morphed into " + nm : "") + ".", "is-season is-war"); noticeToastTimer = 4.5; }
    } else if (e.type === "nemesis.down") {
      burst(e.x, e.y, nemCol(e.tier), 40, 300); shake = Math.max(shake, 14);
      showNoticeToast((e.by === run.myId || e.by === missionLocalId ? "Revenge! You beat " : "Someone beat ") + "\u201c" + e.title + "\u201d." + (e.by === run.myId || e.by === missionLocalId ? " +" + e.bits + " Drops, and its XP is scattered around it." : ""), "is-season");
      noticeToastTimer = 5; sfx("level");
    }
  }
  /* Open World respawns, bounties, a first Emperor (modes-sim.js) */
  /* Dec 4 (Isaac: make the multiplayer feel more real): Most Wanted, the Sky Cache, turf news, the truce (net/rally-sim.js) */
  function sideName(k) { return (D.biomes && D.biomes.DEFS && D.biomes.DEFS[k] && D.biomes.DEFS[k].name) || k || "a side"; }
  function namesOf(list) { return !list || !list.length ? "" : list.length === 1 ? list[0] : list.slice(0, -1).join(", ") + " and " + list[list.length - 1]; }
  function rallyEvent(e) {
    if (!run) return;
    var me = e.id != null && (e.id === run.myId || e.id === missionLocalId), txt;
    if (e.type === "rally.wanted") {
      if (!e.id) return;
      showNoticeToast(me ? "You're out in front, so you're MOST WANTED: everyone can see you on the map, and there's a " + e.bits + " Drop price on your head that grows while you stay on top." :
        e.name + " is MOST WANTED: the leader, marked on your map. Beat them in PvP for the bounty.", "is-season is-war");
      noticeToastTimer = 5; sfx(me ? "sting" : "level");
    } else if (e.type === "rally.wanted.claimed") {
      showNoticeToast(me ? "You took down the Most Wanted " + e.fromName + "! +" + e.bits + " Drops." : (e.from === run.myId || e.from === missionLocalId) ? e.name + " took you down and claimed the " + e.bits + " Drop price on your head." :
        e.name + " took down the Most Wanted " + e.fromName + " for " + e.bits + " Drops.", "is-season is-war");
      noticeToastTimer = 5; if (me) sfx("level");
    } else if (e.type === "rally.cache.warn") {
      if (D.minimap && D.minimap.mark) D.minimap.mark("skycache", { x: e.x, y: e.y, color: "#ffe14a", label: "Sky Cache" });
      showNoticeToast("A Sky Cache is falling between you all in " + e.t + "s! It's on your map. First one to open it takes it.", "is-season");
      noticeToastTimer = 5; sfx("sting");
    } else if (e.type === "rally.cache.land") {
      burst(e.x, e.y, "#ffe14a", 24, 220); shake = Math.max(shake, 3);
    } else if (e.type === "rally.cache.won") {
      if (D.minimap && D.minimap.unmark) D.minimap.unmark("skycache");
      showNoticeToast(me ? "You got the Sky Cache! +" + e.bits + " Drops and " + e.xp + " XP." : e.name + " got to the Sky Cache first.", "is-season");
      noticeToastTimer = 4; if (me) sfx("level");
    } else if (e.type === "rally.turf") {
      txt = (e.names && e.names.length ? namesOf(e.names) + (e.names.length > 1 ? "'s side, " : "'s side, ") : "") + sideName(e.side);
      showNoticeToast(e.gone ? sideName(e.side) + " has been wiped off the map!" : txt + " now holds " + e.mark + "% of the land.", "is-season is-war");
      noticeToastTimer = 4.5;
    } else if (e.type === "rally.truce") {
      showNoticeToast(e.on ? "TRUCE: a world event is on, so players can't hurt each other until it's over. Team up!" : "The truce is over. Players can fight again.", "is-season");
      noticeToastTimer = 4.5;
    }
  }
  function drawWanted(o) {
    var x = Math.round(o.mx), y = Math.round(o.my - (o.bounty ? 84 : 70) + Math.sin(run.time * 3) * 1.5);
    ctx.save();
    ctx.font = "bold 10px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(10,10,20,0.9)"; ctx.fillStyle = "#ff5a3a";
    ctx.strokeText("\u2620 MOST WANTED", x, y); ctx.fillText("\u2620 MOST WANTED", x, y);
    ctx.restore();
  }
  function modeEvent(e) {
    if (!run) return;
    var me = e.id === run.myId || e.id === missionLocalId, who = (online() && online().playerName && online().playerName(e.id)) || "Another player";
    if (e.type === "respawn") {
      burst(e.x, e.y, "#ffe9a8", 16, 160);
      if (!me) return;
      camX = e.x; camY = e.y; run.ended = false;
      showNoticeToast("You fell, but you are not out. You are an egg again, back near the start where the land is gentle. Your stats kept" +
        (e.peak > 3 ? "; it earns extra XP until it is near level " + e.peak + " again." : "."), "is-season");
      noticeToastTimer = 6; sfx("level");
    } else if (e.type === "bounty.set") {
      showNoticeToast(me ? "You have beaten " + e.streak + " players in a row: there is a " + e.bits + " Bit bounty on your head!" : who + " is on a " + e.streak + " win streak: " + e.bits + " Bit bounty on them.", "is-season is-war");
      noticeToastTimer = 4.5;
    } else if (e.type === "bounty.claimed") {
      showNoticeToast(me ? "Bounty claimed! +" + e.bits + " Drops." : who + " claimed a " + e.bits + " Bit bounty.", "is-season is-war");
      noticeToastTimer = 4.5; if (me) sfx("level");
    } else if (e.type === "mode.emperor" && me) {
      showNoticeToast("Emperor reached at " + formatTime(e.at) + ". That time goes on the boards when the run ends.", "is-season");
      noticeToastTimer = 4;
    }
  }
  function drawBounty(o) {
    var x = Math.round(o.mx), y = Math.round(o.my - 70 + Math.sin(run.time * 3) * 1.5);
    ctx.save();
    ctx.font = "bold 10px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(10,10,20,0.9)"; ctx.fillStyle = "#ffd23a";
    ctx.strokeText("BOUNTY " + o.bounty, x, y); ctx.fillText("BOUNTY " + o.bounty, x, y);
    ctx.restore();
  }
  function pvpKoEvent(e) {
    if (!run) return;
    burst(e.x, e.y, "#ff6a6a", 18, 220);
    if (e.loser === run.myId) {
      showNoticeToast("Beaten by another player: you were knocked back home" + (e.bits ? " and lost " + e.bits + " Drops" : "") + ".", "is-season is-war");
      noticeToastTimer = 5; sfx("hurt");
    } else if (e.winner === run.myId) {
      showNoticeToast("You beat another player's slime!" + (e.bits ? " +" + e.bits + " Drops" : "") + (e.bounty ? " And the bounty on them: +" + e.bounty + "." : ""), "is-season is-war");
      noticeToastTimer = 4; sfx("level");
    }
  }
  /* Classic-RPG-style level tag beside the health bar: grey well below you (little XP), white near your
   * level, orange above, red far above (it hits hard) */
  function drawEnemyLevel(en, barX, barY, barH) {
    var L = D.LEVELS, d = (en.lv || 1) - (run.level || 1), col = d >= 6 ? "#ff5a5a" : (d >= 2 ? "#ffb04a" : (d >= -L.freeBelow ? "#f2f2f2" : "#8a90a0"));
    ctx.save();
    ctx.font = "bold 9px Trebuchet MS, sans-serif"; ctx.textAlign = "right"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(10,10,20,0.85)"; ctx.fillStyle = col;
    ctx.strokeText(String(en.lv), barX - 2, barY + barH + 1); ctx.fillText(String(en.lv), barX - 2, barY + barH + 1);
    ctx.restore();
  }
  /* Dec 4: an enemy that has grown from its kills (foe-grow-sim.js): gold chevrons over its health bar, one per 3 levels
   * grown (at least one), red once it's grown a lot */
  function drawFoeGrew(en, barX, barY, barW) {
    var n = Math.min(5, Math.max(1, Math.ceil(en.grew / 3))), i, x0 = Math.round(barX + barW / 2 - n * 4), y = barY - 5, col = en.grew >= 9 ? "#ff5a3a" : "#ffd04a";
    ctx.save();
    for (i = 0; i < n; i++) {
      var x = x0 + i * 8;
      ctx.fillStyle = "#1a1018"; ctx.beginPath(); ctx.moveTo(x - 1, y + 3); ctx.lineTo(x + 3.5, y - 2); ctx.lineTo(x + 8, y + 3); ctx.lineTo(x + 8, y + 5); ctx.lineTo(x + 3.5, y + 1); ctx.lineTo(x - 1, y + 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.lineTo(x + 3.5, y - 0.5); ctx.lineTo(x + 7, y + 3); ctx.lineTo(x + 7, y + 4); ctx.lineTo(x + 3.5, y + 1.5); ctx.lineTo(x, y + 4); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  /* an ally that has grown: its level in gold under its feet */
  function drawAllyLevel(en) {
    var t = "Lv " + en.alv, y = Math.round(en.y + 14);
    ctx.save();
    ctx.font = "bold 10px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(10,10,20,0.85)"; ctx.fillStyle = "#ffe27a";
    ctx.strokeText(t, en.x, y); ctx.fillText(t, en.x, y);
    ctx.restore();
  }


  /* ---------- Faction trust (Nov 20, faction-sim.js) ---------- */
  function trustsFac(fac) {
    if (run && fac && run.turf && run.turf.side === fac && !run.turf.free) return true;   /* 17z33: your side is at peace with you from the start */
    return !!(run && run.trust && D.FACTIONS && (run.trust[fac] || 0) >= D.FACTIONS.trusted);
  }
  /* ---- what the biomes say (Nov 21): tiny speech bubbles, one at a time ---- */
  var SAY = {
    warm: ["Thanks, friend!", "You're alright!", "Keep it up!", "Nice one!"],
    trusted: ["We trust you!", "Friend of ours!", "Pass in peace!"],
    allied: ["We've got your back!", "We fight with you!", "Together!"],
    cooling: ["Hmph...", "Don't forget us."],
    hostile: ["Traitor!", "You'll pay!", "Grrr!"],
    growl: ["Grrr!", "GRRR!", "Die!", "Attack!", "Rrrah!", "Get 'em!"]
  };
  var bubble = null, growlCd = 0, angry = {};
  function drawBubbles() { if (bubble && bubble.en && !bubble.en.dead) drawBubble(bubble.en); }
  function pickLine(kind) { var L = SAY[kind] || SAY.growl; return L[Math.floor(Math.random() * L.length)]; }
  function nearestOfBiome(fac, x, y, maxD) {
    var i, en, d, best = null, bd = maxD * maxD;
    for (i = 0; i < enemies.length; i++) {
      en = enemies[i];
      if (!en || en.dead || en.plague || en.nem || (fac && en.fac !== fac)) continue;
      d = dist2(en.x, en.y, x, y);
      if (d < bd) { bd = d; best = en; }
    }
    return best;
  }
  function say(en, kind, sec) {
    if (!en) return false;
    if (bubble && bubble.kind !== "growl" && kind === "growl" && bubble.t > 0) return false;   /* friends first */
    bubble = { id: en._id, text: pickLine(kind), kind: kind, t: sec || 2.4, max: sec || 2.4, fac: en.fac };
    return true;
  }
  function tickBubbles(dt) {
    if (bubble) { bubble.t -= dt; if (bubble.t <= 0) bubble = null; }
    growlCd = Math.max(0, growlCd - dt);
  }
  /* a herd has spotted you: they're angry (a little red sword for a while) and now and then one growls */
  function herdAlert(x, y) {
    var i, en, any = null;
    if (!run) return;
    for (i = 0; i < enemies.length; i++) {
      en = enemies[i];
      if (!en || en.dead || (en.fac && trustsFac(en.fac)) || dist2(en.x, en.y, x, y) > 160 * 160) continue;
      angry[en._id] = run.time + 9;
      if (!any || dist2(en.x, en.y, x, y) < dist2(any.x, any.y, x, y)) any = en;
    }
    if (any && growlCd <= 0 && Math.random() < 0.6 && dist2(any.x, any.y, run.x, run.y) < 700 * 700) { if (say(any, "growl", 1.6)) growlCd = 7; }
  }
  /* a little speech bubble over its head, in its biome's colour (friends) or angry red */
  function drawBubble(en) {
    var b = bubble, a, top, tw, w, h = 15, x, y, friend = b.kind !== "growl" && b.kind !== "hostile" && b.kind !== "cooling";
    a = Math.min(1, (b.max - b.t) / 0.15, b.t / 0.3);
    top = Math.round(en.y - (en.radius || 10) * 2 - (en.war ? 30 : 20) - 16 - (1 - Math.min(1, (b.max - b.t) / 0.2)) * 4);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = "bold 11px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    tw = ctx.measureText ? ctx.measureText(b.text).width : b.text.length * 6;
    w = Math.round(tw + 12); x = Math.round(en.x - w / 2); y = top;
    ctx.fillStyle = friend ? warColor(b.fac || en.fac) : "#ff4a3a";
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillRect(Math.round(en.x) - 3, y + h, 6, 3); ctx.fillRect(Math.round(en.x) - 1, y + h + 3, 2, 2);
    ctx.fillStyle = friend ? "#fffaf0" : "#2a0806";
    ctx.fillRect(x, y, w, h); ctx.fillRect(Math.round(en.x) - 2, y + h, 4, 2);
    ctx.fillStyle = friend ? "#2a1e10" : "#ff9a8a";
    ctx.fillText(b.text, Math.round(en.x), y + 11);
    ctx.restore();
  }
  /* angry at you: a small red sword over its head */
  function drawAngryMark(en) {
    var top = Math.round(en.y - (en.radius || 10) * 2 - (en.war ? 20 : 8)), x = Math.round(en.x - 3);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "rgba(10,10,20,0.85)"; ctx.fillRect(x - 1, top - 1, 8, 11);
    ctx.fillStyle = "#ff4a3a"; ctx.fillRect(x + 2, top, 2, 6);
    ctx.fillStyle = "#ffd0c0"; ctx.fillRect(x + 2, top, 1, 5);
    ctx.fillStyle = "#c8a040"; ctx.fillRect(x, top + 6, 6, 1); ctx.fillRect(x + 2, top + 7, 2, 2);
    ctx.restore();
  }
  D.talk = { herdAlert: function (x, y) { herdAlert(x, y); }, bubble: function () { return bubble; } };
  function trustEvent(e) {
    if (!run || e.id !== run.myId) return;
    var n = biomeName(e.fac);
    trustSig = "";                                   /* the meter redraws now */
    if (e.level === "warm" || e.level === "trusted" || e.level === "allied" || e.level === "cooling" || e.level === "hostile") {
      var who = nearestOfBiome(e.fac, run.x, run.y, 750);
      if (who) say(who, e.level, e.level === "warm" ? 2.4 : 3);
    }
    if (e.level === "warm") { showNoticeToast(n + " is warming to you", "is-season is-war"); noticeToastTimer = 2.5; return; }
    if (e.level === "trusted") showNoticeToast(n + " trusts you now: its slime leave you be, and your attacks pass over them", "is-season is-war");
    else if (e.level === "allied") showNoticeToast(n + " fights at your side! A few of its slime will rally to you", "is-season is-war");
    else if (e.level === "cooling") showNoticeToast(n + " no longer fights for you, but still trusts you", "is-season is-war");
    else if (e.level === "hostile") showNoticeToast(n + " has turned against you", "is-season is-war");
    noticeToastTimer = 4;
  }
  /* a friendly biome's slime: a small heart in its colour over it; one fighting for you also gets a ring */
  function drawFriendMark(en, alpha) {
    var c = warColor(en.fac), top = Math.round(en.y - (en.radius || 10) * 2 - (en.war ? 20 : 8)), x = Math.round(en.x - 4), mine = en.rally != null && en.rally === run.myId;
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    if (mine) {
      ctx.globalAlpha = 0.55 + Math.sin(run.time * 5 + en._id) * 0.15; ctx.strokeStyle = c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(en.x, en.y - 2, (en.radius || 10) + 6, ((en.radius || 10) + 6) * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "rgba(10,10,20,0.85)";
    ctx.fillRect(x - 1, top, 11, 7); ctx.fillRect(x + 1, top + 7, 7, 2); ctx.fillRect(x + 3, top + 9, 3, 1);
    ctx.fillStyle = c;
    ctx.fillRect(x, top + 1, 4, 4); ctx.fillRect(x + 5, top + 1, 4, 4); ctx.fillRect(x + 1, top + 5, 7, 2); ctx.fillRect(x + 3, top + 7, 3, 1);
    if (mine) { ctx.fillStyle = "#ffffff"; ctx.fillRect(x + 1, top + 2, 1, 1); ctx.fillRect(x + 6, top + 2, 1, 1); }
    ctx.restore();
  }
  /* the HUD strip: each biome you have any standing with, its trust, and whether it leaves you be or fights for you */
  var trustSig = "";
  /* Nov 21: a clear friendship meter per biome. Each biome you have any standing with, and the
   * one you are standing in: a status word, a bar with marks at Trusted and Allies, and how far
   * there is to go. */
  function trustStatus(k, t) {
    var F = D.FACTIONS;
    if (run.allied && run.allied[k]) return { cls: "is-ally", word: "Allies", next: "" };
    if (t >= F.trusted) return { cls: "is-trusted", word: "Trusted", next: Math.round(t) + "/" + F.max + " to allies" };
    if (F.warmAt && t >= F.warmAt) return { cls: "is-warm", word: "Friendly", next: Math.round(t) + "/" + F.trusted + " to trusted" };
    return { cls: "", word: "Neutral", next: Math.round(t) + "/" + F.trusted + " to trusted" };
  }
  function tickTrustHud() {
    var box = $("hud-trust"), F = D.FACTIONS, list = [], k, sig, html, i, t, st, here = null, b;
    if (!box || !F) return;
    if (!run || state !== "playing" || !run.trust || D.biomeInfoOff()) { if (!box.hidden) box.hidden = true; trustSig = ""; return; }
    b = D.world && D.world.biomeAt ? D.world.biomeAt(run.x, run.y) : null;
    here = b ? b.id : null;
    for (k in run.trust) if (run.trust[k] >= 1) list.push([k, run.trust[k]]);
    list.sort(function (a, c) { return c[1] - a[1]; });
    list = list.slice(0, 4);
    if (here && !list.some(function (q) { return q[0] === here; }) && list.length) list.push([here, run.trust[here] || 0]);
    sig = list.map(function (q) { return q[0] + Math.round(q[1]) + (run.allied && run.allied[q[0]] ? "A" : ""); }).join("|") + "@" + here;
    if (sig === trustSig) return;
    trustSig = sig;
    box.hidden = !list.length;
    html = list.length ? '<div class="trust-head">Biome friendship</div>' : "";
    for (i = 0; i < list.length; i++) {
      k = list[i][0]; t = list[i][1]; st = trustStatus(k, t);
      html += '<div class="trust-row ' + st.cls + (k === here ? " is-here" : "") + '" title="' + biomeName(k) + ": " + st.word + '">' +
        '<i style="background:' + warColor(k) + '"></i><b>' + biomeName(k) + '</b><u>' + (st.cls === "is-ally" ? "★ " : st.cls ? "♥ " : "") + st.word + '</u>' +
        '<span class="trust-bar"><span style="width:' + Math.round(100 * t / F.max) + '%;background:' + warColor(k) + '"></span>' +
        '<em style="left:' + Math.round(100 * F.trusted / F.max) + '%"></em>' + (F.warmAt ? '<em class="w" style="left:' + Math.round(100 * F.warmAt / F.max) + '%"></em>' : "") + '</span>' +
        (st.next ? '<small>' + st.next + '</small>' : '<small>they fight for you</small>') + "</div>";
    }
    box.innerHTML = html;
  }

  /* a soldier of a biome war: a small pennant in its biome's colour */
  function drawWarBanner(en) {
    var top = Math.round(en.y - (en.radius || 10) * 2 - 6), x = Math.round(en.x - 1), c = warColor(en.war), wave = Math.sin(run.time * 6 + en._id) * 1.5;
    ctx.save();
    ctx.fillStyle = "rgba(10,10,20,0.85)"; ctx.fillRect(x - 1, top - 1, 3, 14);
    ctx.fillStyle = "#e8e0d0"; ctx.fillRect(x, top, 1, 12);
    ctx.fillStyle = "rgba(10,10,20,0.85)";
    ctx.beginPath(); ctx.moveTo(x + 1, top - 1); ctx.lineTo(x + 11 + wave, top + 3); ctx.lineTo(x + 1, top + 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(x + 1, top); ctx.lineTo(x + 9 + wave, top + 3); ctx.lineTo(x + 1, top + 6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /* contested ground: a haze of the attacker's colour that thickens as the cell is about to fall,
   * with sparks crackling where the two sides meet */
  /* A contested border (17z33): a crisp line of pixel blocks along the edge the attacker is pushing
   * across, in its colour, brighter and denser as it gains ground, with sparks on it. It used to be
   * a soft glow twice the size of every contested cell; a few dozen of those piled up into a fog
   * that washed out the screen whenever the biomes fought near you. */
  /* 17z33 (Isaac: the war should be visible on the ground): a standard planted for each side where a border
   * battle forms up, for as long as the battle lasts. A pole, a swallow-tailed flag in the biome's colour
   * with its rune, rippling. */
  function drawStandard(x, y, col, t, seed, big) {
    /* chunky pixels like the sprites: u px a block. A pole with a gold cap, a swallow-tailed flag 6 blocks
     * long rippling in the wind, a white rune, and a shadow at its foot */
    var u = big ? 4 : 3, poleH = (big ? 15 : 12) * u, fx = Math.round(x), top = Math.round(y - poleH), j, r, wave, rows, tail, dk = "rgba(0,0,0,0.3)";
    ctx.globalAlpha = 0.4; ctx.fillStyle = "#000000"; ctx.fillRect(fx - 3 * u, Math.round(y) - u, 7 * u, 2 * u);
    ctx.globalAlpha = 1; ctx.fillStyle = "#1a120a"; ctx.fillRect(fx - 1, top - 1, u + 2, poleH + 2);
    ctx.fillStyle = "#6a4a2a"; ctx.fillRect(fx, top, u, poleH);
    ctx.fillStyle = "#ffd23a"; ctx.fillRect(fx - u, top - u, 3 * u, u);
    for (j = 0; j < 6; j++) {
      wave = Math.round(Math.sin(t * 4.5 + seed + j * 0.7) * (j / 5) * u * 0.9);
      tail = j >= 4 ? 1 : 0;                                     /* the swallow-tail notch at the end */
      rows = 4;
      for (r = 0; r < rows; r++) {
        if (tail && (r === 1 || r === 2) && j === 5) continue;
        ctx.fillStyle = "#1a120a"; ctx.fillRect(fx + u + j * u - 1, top + u + r * u + wave - 1, u + 2, u + 2);
      }
      for (r = 0; r < rows; r++) {
        if (tail && (r === 1 || r === 2) && j === 5) continue;
        ctx.fillStyle = r === rows - 1 ? dk : col; ctx.fillRect(fx + u + j * u, top + u + r * u + wave, u, u);
        if (r === rows - 1) { ctx.fillStyle = col; ctx.globalAlpha = 0.75; ctx.fillRect(fx + u + j * u, top + u + r * u + wave, u, u); ctx.globalAlpha = 1; }
      }
    }
    wave = Math.round(Math.sin(t * 4.5 + seed + 1.4) * 0.3 * u);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(fx + 3 * u, top + 2 * u + wave, u, u); ctx.fillRect(fx + 2 * u, top + 2 * u + wave, u, Math.max(1, u - 1));
  }
  /* 17z33: raids, outposts and caravans on the ground (warfront-sim.js). Shapes as well as colour. */
  function drawWarfront() {
    var F = run && run.wf, cs = camSpan(), t = run ? run.time || 0 : 0, i, o, x, y, k, a, col, me = D.turf && D.turf.state && D.turf.state() ? D.turf.state().side : null;
    if (!F || (D.biomeInfoOff && D.biomeInfoOff())) return;
    function seen(px, py, m) { return Math.abs(px - camX) < cs.w / 2 + m && Math.abs(py - camY) < cs.h / 2 + m; }
    ctx.save();
    /* an outpost: a ring of sharpened stakes, a tent, its side's flag; a ring fills while it's being taken */
    for (i = 0; i < (F.o || []).length; i++) {
      o = F.o[i]; x = o[0]; y = o[1]; if (!seen(x, y, 120)) continue;
      col = warColor(o[2]);
      ctx.globalAlpha = 0.35; ctx.fillStyle = "#2a1c10"; ctx.beginPath(); ctx.ellipse(x, y + 4, 74, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      for (k = 0; k < 18; k++) {
        a = (k / 18) * Math.PI * 2; if (k === 4 || k === 5) continue;               /* the gate, on the near side */
        var sx = x + Math.cos(a) * 70, sy = y + Math.sin(a) * 36;
        ctx.fillStyle = "#1a1008"; ctx.fillRect(Math.round(sx) - 4, Math.round(sy) - 20, 8, 22);
        ctx.fillStyle = "#8a5a2a"; ctx.fillRect(Math.round(sx) - 3, Math.round(sy) - 17, 6, 18);
        ctx.fillStyle = "#c89858"; ctx.beginPath(); ctx.moveTo(sx - 3, sy - 17); ctx.lineTo(sx, sy - 23); ctx.lineTo(sx + 3, sy - 17); ctx.fill();
      }
      /* the tent */
      ctx.fillStyle = "#1a1008"; ctx.beginPath(); ctx.moveTo(x - 26, y + 6); ctx.lineTo(x, y - 30); ctx.lineTo(x + 26, y + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#d8c8a0"; ctx.beginPath(); ctx.moveTo(x - 23, y + 4); ctx.lineTo(x, y - 27); ctx.lineTo(x + 23, y + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 23, y + 4); ctx.lineTo(x, y - 27); ctx.lineTo(x - 6, y + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2a1c10"; ctx.fillRect(x - 4, y - 8, 8, 12);
      /* its flag */
      ctx.fillStyle = "#1a1008"; ctx.fillRect(x + 30, y - 46, 4, 48); ctx.fillStyle = col; ctx.fillRect(x + 34, y - 45, 20, 12);
      ctx.fillStyle = "#1a1008"; ctx.fillRect(x + 34, y - 45, 20, 2);
      if (o[3] > 0) {
        ctx.lineWidth = 6; ctx.strokeStyle = "rgba(8,10,24,0.8)"; ctx.beginPath(); ctx.arc(x, y - 58, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 4; ctx.strokeStyle = o[5] ? warColor(o[5]) : "#ffd23a"; ctx.beginPath(); ctx.arc(x, y - 58, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * o[3] / 100); ctx.stroke();
      }
    }
    /* a raid: a red target ring on the ground where they landed, and crossed swords over it */
    for (i = 0; i < (F.r || []).length; i++) {
      o = F.r[i]; x = o[0]; y = o[1]; if (!seen(x, y, 260)) continue;
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 6); ctx.strokeStyle = o[2] === me ? "#ff3a2a" : warColor(o[3]); ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.ellipse(x, y, 230, 120, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.strokeStyle = "#1a1008"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 14, y - 74); ctx.lineTo(x + 14, y - 46); ctx.moveTo(x + 14, y - 74); ctx.lineTo(x - 14, y - 46); ctx.stroke();
      ctx.strokeStyle = "#dfe6f0"; ctx.lineWidth = 3; ctx.stroke();
    }
    /* a caravan: crates stacked over the cart, in its side's colour */
    for (i = 0; i < (F.c || []).length; i++) {
      o = F.c[i]; x = o[0]; y = o[1] - 52; if (!seen(x, y, 80)) continue;
      ctx.fillStyle = "#1a1008"; ctx.fillRect(x - 17, y - 9, 34, 20); ctx.fillRect(x - 9, y - 23, 18, 16);
      ctx.fillStyle = "#b8844a"; ctx.fillRect(x - 15, y - 7, 14, 16); ctx.fillRect(x + 1, y - 7, 14, 16); ctx.fillRect(x - 7, y - 21, 14, 13);
      ctx.fillStyle = "#7a5228"; ctx.fillRect(x - 15, y + 1, 30, 2); ctx.fillRect(x - 7, y - 15, 14, 2);
      ctx.fillStyle = warColor(o[2]); ctx.fillRect(x - 15, y - 7, 30, 3);
    }
    ctx.restore();
  }
  function drawWarGround() {
    if (!run || !D.world || !D.world.TERR) return;
    var T = (D.sprites && D.sprites.TILE) || 48, span = D.world.TERR * T, cs = camSpan(), i, f, x, y, k, NB = [[1, 0], [-1, 0], [0, 1], [0, -1]], ex, ey, t = run.time, j, horiz, def, b, a, age;
    ctx.save();
    /* trampled, churned ground along each contested edge: dark scuffs both sides of the line */
    for (i = 0; fronts && i < fronts.length; i++) {
      f = fronts[i]; x = (f[0] + 0.5) * span; y = (f[1] + 0.5) * span;
      if (Math.abs(x - camX) > cs.w / 2 + span || Math.abs(y - camY) > cs.h / 2 + span) continue;
      a = f[3] / 100; def = D.world.cellOwner(f[0], f[1]);
      for (k = 0; k < 4; k++) {
        if (D.world.cellOwner(f[0] + NB[k][0], f[1] + NB[k][1]) !== f[2]) continue;
        ex = x + NB[k][0] * span * 0.5; ey = y + NB[k][1] * span * 0.5; horiz = NB[k][1] !== 0;
        /* churned earth: dark blotches and hoof-and-claw scuffs in a band either side of the line */
        for (j = 0; j < 22; j++) {
          var al = (ph(j * 3 + f[0], f[1] * 7 + k) - 0.5) * span * 0.95, off = (ph(f[0] + j, k * 11 + f[1]) - 0.5) * 110, bw = 12 + Math.round(ph(j, k) * 16), bh = 6 + Math.round(ph(k, j) * 6);
          ctx.globalAlpha = 0.22 + 0.22 * a; ctx.fillStyle = j % 3 ? "#2a1c12" : "#4a3420";
          ctx.fillRect(Math.round((horiz ? ex + al : ex + off) - bw / 2), Math.round((horiz ? ey + off : ey + al) - bh / 2), bw, bh);
        }
        /* 17z33 (Isaac: "the flags planted along the border were kind of lame ... too many of them"): no more
         * standards along the line. A front shows as churned ground, and as the fighting itself: squads
         * meeting there all the time, and every biome's slime going for the other side's */
      }
    }
    /* where a battle formed up, for the length of the fight */
    for (i = battles.length - 1; i >= 0; i--) {
      b = battles[i]; age = t - b.t;
      if (age > (b.life || 50) || age < -1) { battles.splice(i, 1); continue; }
      /* (17z33: no standard planted where a battle forms up: the captains carry theirs) */
    }
    ctx.restore();
  }
  function drawFronts() {
    if (!fronts || !fronts.length || !D.world || !D.world.TERR) return;
    var T = (D.sprites && D.sprites.TILE) || 48, span = D.world.TERR * T, cs = camSpan(), i, f, x, y, k, a, c, NB = [[1, 0], [-1, 0], [0, 1], [0, -1]], ex, ey, t = run.time, j, n, step, along, px, py, horiz, on;
    ctx.save();
    for (i = 0; i < fronts.length; i++) {
      f = fronts[i]; x = (f[0] + 0.5) * span; y = (f[1] + 0.5) * span;
      if (Math.abs(x - camX) > cs.w / 2 + span || Math.abs(y - camY) > cs.h / 2 + span) continue;
      a = f[3] / 100; c = warColor(f[2]);
      for (k = 0; k < 4; k++) {
        if (D.world.cellOwner(f[0] + NB[k][0], f[1] + NB[k][1]) !== f[2]) continue;
        ex = x + NB[k][0] * span * 0.5; ey = y + NB[k][1] * span * 0.5;
        horiz = NB[k][1] !== 0;                       /* the shared edge runs left-right */
        /* the line: blocks every 16 px, marching slowly toward the defender; more of them lit as pressure builds */
        step = 16; n = Math.floor(span / step);
        ctx.fillStyle = c;
        for (j = 0; j < n; j++) {
          on = ph(j + f[0] * 7 + k, f[1] * 5 + Math.floor(t * 1.5)) < 0.35 + 0.6 * a;
          if (!on) continue;
          along = -span / 2 + (j + 0.5) * step;
          px = horiz ? ex + along : ex - NB[k][0] * 3;
          py = horiz ? ey - NB[k][1] * 3 : ey + along;
          ctx.globalAlpha = 0.28 + 0.42 * a;
          ctx.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);
        }
        for (var s2 = 0; s2 < 3; s2++) {
          if (ph(t * 7 + s2, f[0] * 3 + k) > 0.35 + 0.4 * (1 - a)) continue;
          ctx.globalAlpha = 0.5 + 0.5 * a; ctx.fillStyle = s2 ? c : "#ffffff";
          ctx.fillRect(Math.round(ex + (ph(s2, t * 3 + k) - 0.5) * span * (NB[k][1] ? 0.9 : 0.15)), Math.round(ey + (ph(t * 3 + k, s2) - 0.5) * span * (NB[k][0] ? 0.9 : 0.15)), 3, 3);
        }
      }
    }
    ctx.restore();
  }

  /* charred grass: a dark, ragged stain a tile wide, embers for the first seconds, fading as it grows back */
  function drawScorch() {
    if (!D.world || !D.world.burntInView) return;
    var span = camSpan(), list = D.world.burntInView(camX, camY, span.w, span.h), T = (D.sprites && D.sprites.TILE) || 48, i, b, a, k, t = run ? run.time : 0;
    if (!list.length) return;
    ctx.save();
    /* two passes, so the char blobs (one texture) and the specks (another) each go in one batch */
    ctx.fillStyle = "#1a110c";
    for (i = 0; i < list.length; i++) {
      b = list[i];
      a = Math.min(1, b.age / 0.5) * (b.state === 2 ? clamp(b.left / b.sprout, 0, 1) : 1);
      ctx.globalAlpha = 0.5 * a;
      for (k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(b.x + (ph(b.tx * 3 + k, b.ty) - 0.5) * T * 0.4, b.y + (ph(b.tx, b.ty * 3 + k) - 0.5) * T * 0.4, T * (0.42 + ph(b.tx + k, b.ty + 7) * 0.22), T * (0.32 + ph(b.tx + 9, b.ty + k) * 0.18), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (i = 0; i < list.length; i++) {
      b = list[i];
      a = Math.min(1, b.age / 0.5) * (b.state === 2 ? clamp(b.left / b.sprout, 0, 1) : 1);
      ctx.globalAlpha = 0.35 * a; ctx.fillStyle = "#6a5a50";
      for (k = 0; k < 4; k++) ctx.fillRect(Math.round(b.x + (ph(b.tx + k * 5, b.ty + 2) - 0.5) * T * 0.8), Math.round(b.y + (ph(b.tx + 3, b.ty + k * 5) - 0.5) * T * 0.7), 3, 2);
      if (b.age < 12 && b.state === 1) {
        for (k = 0; k < 3; k++) {
          if (Math.sin(t * (5 + k) + b.tx * 3 + b.ty + k * 2) < 0.2) continue;
          ctx.globalAlpha = (1 - b.age / 12) * 0.9; ctx.fillStyle = k % 2 ? "#ff8a2a" : "#ffd24a";
          ctx.fillRect(Math.round(b.x + (ph(b.tx + k, b.ty * 2) - 0.5) * T * 0.8), Math.round(b.y + (ph(b.tx * 2, b.ty + k) - 0.5) * T * 0.7), 2, 2);
        }
      }
    }
    ctx.restore();
  }

  /* ---- status effects: what is on the ground and what is on an enemy ---- */
  var ST = { burn: 1, freeze: 2, wet: 4, root: 8, shock: 16, bleed: 32, poison: 64, curse: 128, daze: 256, chill: 512, smoke: 1024, corrode: 2048, sticky: 4096, sour: 8192, gilded: 16384, dazzled: 32768 };
  var ST_LOOK = {
    burn: ["Burn!", "#ff8a2a"], freeze: ["Frozen!", "#bfe8ff"], wet: ["Soaked", "#4aa7ff"], root: ["Rooted", "#6fc24a"], shock: ["Shock!", "#ffe14a"],
    bleed: ["Bleed", "#e0464a"], poison: ["Poison", "#b06ad0"], curse: ["Cursed", "#a060d0"], daze: ["Dazed", "#ffe27a"], chill: ["Chilled", "#9ad8ff"], gust: ["Gust!", "#8fe0d0"],
    smoke: ["Smoked", "#9a9aa4"], corrode: ["Corroded", "#e0803a"], sticky: ["Sticky", "#ff8ac0"], sour: ["Sour!", "#c8f040"], gilded: ["Gilded", "#ffc830"], dazzled: ["Dazzled", "#a8e8ff"]
  };
  var ST_PIPS = [["wet", "#4aa7ff"], ["chill", "#bfe8ff"], ["root", "#6fc24a"], ["shock", "#ffe14a"], ["bleed", "#e0464a"], ["poison", "#b06ad0"], ["curse", "#a060d0"], ["daze", "#ffe27a"], ["smoke", "#8a8a94"], ["corrode", "#d0702a"], ["sticky", "#ff8ac0"], ["sour", "#b8e030"], ["gilded", "#ffc830"], ["dazzled", "#a8e8ff"]];
  var stFloatT = 0;
  function ph(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  /* Nov 21: only what is on screen, and all the flames in one additive pass at the end
   * (switching the blend mode or texture per patch broke the draw into hundreds of batches) */
  var fireList = [];
  function drawPatches() {
    var i, q, a, k, n, fx, fy, hgt, t = run ? run.time : 0, sq = 0.72, span = camSpan(), pad = 80;
    var vx0 = camX - span.w / 2 - pad, vx1 = camX + span.w / 2 + pad, vy0 = camY - span.h / 2 - pad, vy1 = camY + span.h / 2 + pad;
    fireList.length = 0;
    for (i = 0; i < patches.length; i++) {
      q = patches[i];
      if (q.x + q.r < vx0 || q.x - q.r > vx1 || q.y + q.r < vy0 || q.y - q.r > vy1) continue;
      a = Math.max(0, Math.min(1, q.t / 0.7, (q.max - q.t) / 0.2 + 0.25));
      ctx.save();
      if (q.kind === "wet") {
        ctx.globalAlpha = 0.34 * a; ctx.fillStyle = "#3f86e0";
        ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * sq, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.5 * a; ctx.strokeStyle = "#cfe8ff"; ctx.lineWidth = 2;
        for (k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(q.x + (ph(q.id, k) - 0.5) * q.r, q.y + (ph(q.id, k + 9) - 0.5) * q.r * sq, q.r * 0.22, q.r * 0.08, 0, Math.PI, Math.PI * 1.9); ctx.stroke(); }
      } else if (q.kind === "ice") {
        ctx.globalAlpha = 0.6 * a; ctx.fillStyle = "#c4ecff";
        ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * sq, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.85 * a; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
        for (k = 0; k < 4; k++) {
          fx = q.x + (ph(q.id, k) - 0.5) * q.r * 1.2; fy = q.y + (ph(q.id, k + 5) - 0.5) * q.r * sq;
          ctx.beginPath(); ctx.moveTo(fx - 8, fy - 3); ctx.lineTo(fx, fy); ctx.lineTo(fx + 7, fy - 5); ctx.moveTo(fx, fy); ctx.lineTo(fx + 2, fy + 6); ctx.stroke();
        }
        ctx.strokeStyle = "#8cc8ec"; ctx.lineWidth = 2; ctx.globalAlpha = 0.6 * a;
        ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * sq, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (q.kind === "goo") {
        ctx.globalAlpha = 0.6 * a; ctx.fillStyle = "#7c8a2c";
        ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * sq, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b8c84a";
        for (k = 0; k < 5; k++) {
          n = (t * 0.8 + ph(q.id, k)) % 1;
          ctx.globalAlpha = 0.7 * a * (1 - n);
          ctx.beginPath(); ctx.arc(q.x + (ph(q.id, k + 3) - 0.5) * q.r * 1.3, q.y + (ph(q.id, k + 7) - 0.5) * q.r * sq, 2 + n * 4, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        /* fire: scorched ground now, the tongues of flame after the loop */
        ctx.globalAlpha = 0.4 * a; ctx.fillStyle = "#24140c";
        ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * sq, 0, 0, Math.PI * 2); ctx.fill();
        fireList.push(q, a);
      }
      ctx.restore();
    }
    if (!fireList.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < fireList.length; i += 2) {
      q = fireList[i]; a = fireList[i + 1];
      {
        n = Math.max(5, Math.round(q.r / 4));
        for (k = 0; k < n; k++) {
          fx = q.x + (ph(q.id, k) - 0.5) * q.r * 1.7; fy = q.y + (ph(q.id, k + 31) - 0.5) * q.r * sq * 1.6;
          if ((fx - q.x) * (fx - q.x) / (q.r * q.r) + (fy - q.y) * (fy - q.y) / (q.r * q.r * sq * sq) > 1) continue;
          if (D.world.groundAt && D.world.groundAt(fx, fy) === "water") continue;     /* no flames on water */
          hgt = (9 + ph(q.id, k + 61) * 13) * (0.7 + 0.3 * Math.sin(t * 13 + k * 2.1)) * a;
          ctx.globalAlpha = 0.75 * a; ctx.fillStyle = "#ff6a1a";
          ctx.beginPath(); ctx.moveTo(fx - 4, fy); ctx.quadraticCurveTo(fx - 3 + Math.sin(t * 9 + k) * 2, fy - hgt * 0.6, fx + Math.sin(t * 7 + k) * 3, fy - hgt); ctx.quadraticCurveTo(fx + 4, fy - hgt * 0.5, fx + 4, fy); ctx.fill();
          ctx.globalAlpha = 0.8 * a; ctx.fillStyle = "#ffd24a";
          ctx.beginPath(); ctx.moveTo(fx - 2, fy); ctx.quadraticCurveTo(fx, fy - hgt * 0.4, fx + Math.sin(t * 7 + k) * 1.5, fy - hgt * 0.6); ctx.quadraticCurveTo(fx + 2, fy - hgt * 0.3, fx + 2, fy); ctx.fill();
        }
      }
    }
    ctx.restore();
  }
  /* the marks on one enemy: ice round a frozen one, flames on a burning one, small pips for the rest */
  function drawEnemyStatus(en, barX, barY) {
    var b = en.st | 0, r = en.radius || 12, t = run.time, k, n = 0, fx, hgt;
    if (!b) return;
    ctx.save();
    if (b & ST.freeze) {
      /* a block of ice: a cut-cornered slab, see-through, with a hard pale edge */
      var ix = en.x - r * 1.2, iy = en.y - r * 2.4, iw = r * 2.4, ih = r * 2.7, cut = Math.min(8, r * 0.5);
      ctx.beginPath(); ctx.moveTo(ix + cut, iy); ctx.lineTo(ix + iw - cut, iy); ctx.lineTo(ix + iw, iy + cut); ctx.lineTo(ix + iw, iy + ih - cut); ctx.lineTo(ix + iw - cut, iy + ih); ctx.lineTo(ix + cut, iy + ih); ctx.lineTo(ix, iy + ih - cut); ctx.lineTo(ix, iy + cut); ctx.closePath();
      ctx.globalAlpha = 0.36; ctx.fillStyle = "#7ecbff"; ctx.fill();
      ctx.globalAlpha = 0.85; ctx.strokeStyle = "#d8f2ff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.globalAlpha = 0.8; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ix + iw * 0.18, iy + ih * 0.3); ctx.lineTo(ix + iw * 0.4, iy + ih * 0.12); ctx.moveTo(ix + iw * 0.2, iy + ih * 0.5); ctx.lineTo(ix + iw * 0.3, iy + ih * 0.42); ctx.stroke();
    }
    if (b & ST.burn) {
      for (k = 0; k < 3; k++) {
        fx = en.x + (k - 1) * r * 0.75; hgt = (14 + r * 0.9) * (0.7 + 0.3 * Math.sin(t * 14 + k * 2 + en._id));
        var fb = en.y - r * 0.2 - (k === 1 ? r * 0.5 : 0), fw = 4 + r * 0.25;
        ctx.globalAlpha = 0.85; ctx.fillStyle = "#ff6a1a";
        ctx.beginPath(); ctx.moveTo(fx - fw, fb); ctx.quadraticCurveTo(fx - fw + Math.sin(t * 8 + k) * 2, fb - hgt * 0.6, fx + Math.sin(t * 7 + k) * 2, fb - hgt); ctx.quadraticCurveTo(fx + fw, fb - hgt * 0.4, fx + fw, fb); ctx.fill();
        ctx.fillStyle = "#ffd24a";
        ctx.beginPath(); ctx.moveTo(fx - fw * 0.5, fb); ctx.quadraticCurveTo(fx, fb - hgt * 0.4, fx + Math.sin(t * 7 + k), fb - hgt * 0.6); ctx.quadraticCurveTo(fx + fw * 0.5, fb - hgt * 0.3, fx + fw * 0.5, fb); ctx.fill();
      }
    }
    /* Dec 2 (Isaac: "I want it to look good"): every mark drawn on the slime itself, not only as a pip */
    var sd = (en._id || 0) * 1.7, j, a2, px, py;
    if (b & ST.poison) {                       /* sickly bubbles rising off it, a green sheen */
      for (j = 0; j < 4; j++) {          /* (Dec 5: the old small green disc gave way to the aura, drawPoisonGlow) */
        a2 = ((t * 0.9 + j * 0.27 + sd) % 1); px = en.x + Math.sin(j * 2.1 + sd) * r * 0.7; py = en.y - r * 0.3 - a2 * (r + 18);
        ctx.globalAlpha = 0.9 * (1 - a2); ctx.fillStyle = j % 2 ? "#b4f05a" : "#b06ad0";
        ctx.beginPath(); ctx.arc(px, py, 1.5 + (1 - a2) * 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(30,40,10,0.7)"; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    if (b & ST.shock) {                        /* crackling: short bright zigzags jumping round it */
      ctx.strokeStyle = "#fff6a0"; ctx.lineWidth = 2; ctx.globalAlpha = 0.95;
      for (j = 0; j < 3; j++) {
        if (((Math.floor(t * 20) + j * 3 + (en._id | 0)) % 4) === 0) continue;
        a2 = (Math.floor(t * 20) * 1.3 + j * 2.1 + sd) % (Math.PI * 2); px = en.x + Math.cos(a2) * r * 0.9; py = en.y - r * 0.7 + Math.sin(a2) * r * 0.7;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 5, py - 4); ctx.lineTo(px + 1, py - 7); ctx.lineTo(px + 7, py - 12); ctx.stroke();
      }
      ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 40); ctx.fillStyle = "#fff6a0"; ctx.beginPath(); ctx.ellipse(en.x, en.y - r * 0.7, r * 1.1, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (b & ST.wet) {                          /* drips running off it */
      ctx.fillStyle = "#6ac0ff";
      for (j = 0; j < 3; j++) { a2 = ((t * 1.4 + j * 0.33 + sd) % 1); ctx.globalAlpha = 0.9 * (1 - a2); ctx.fillRect(Math.round(en.x + (j - 1) * r * 0.6), Math.round(en.y - r * 0.6 + a2 * r * 0.9), 2, 3); }
    }
    if (b & ST.root) {                         /* vines wrapped round its foot */
      ctx.strokeStyle = "#4a9a2a"; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.95;
      for (j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(en.x, en.y - 2 - j * 4, r * (1.05 - j * 0.12), 3.5, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke(); }
      ctx.fillStyle = "#8ad04a"; for (j = 0; j < 4; j++) ctx.fillRect(Math.round(en.x - r + j * r * 0.65), Math.round(en.y - 6 - (j % 2) * 4), 3, 2);
    }
    if (b & ST.chill) {                        /* frost glittering on it */
      ctx.fillStyle = "#e8f8ff";
      for (j = 0; j < 5; j++) { if (((Math.floor(t * 8) + j) % 3) === 0) continue; ctx.globalAlpha = 0.9; px = en.x + Math.sin(j * 1.9 + sd) * r * 0.9; py = en.y - r * 0.4 - Math.abs(Math.cos(j * 1.3 + sd)) * r; ctx.fillRect(Math.round(px), Math.round(py) - 2, 1, 5); ctx.fillRect(Math.round(px) - 2, Math.round(py), 5, 1); }
    }
    if (b & ST.curse) {                        /* dark wisps curling up */
      for (j = 0; j < 3; j++) { a2 = ((t * 0.7 + j * 0.33 + sd) % 1); ctx.globalAlpha = 0.7 * (1 - a2); ctx.fillStyle = j % 2 ? "#6a2aa8" : "#a060d0"; ctx.beginPath(); ctx.arc(en.x + Math.sin(t * 3 + j * 2) * r * 0.6, en.y - r * 1.1 - a2 * 20, 3 + a2 * 3, 0, Math.PI * 2); ctx.fill(); }
    }
    if (b & ST.smoke) {                        /* Dec 3: smoked: grey puffs rolling off it, darker at the bottom */
      for (j = 0; j < 5; j++) {
        a2 = ((t * 0.55 + j * 0.2 + sd) % 1); px = en.x + Math.sin(j * 2.4 + sd + t * 0.8) * r * 0.8 + a2 * 6; py = en.y - r * 0.5 - a2 * (r + 22);
        var sr = Math.round(3 + a2 * 6 + (j % 2) * 2);
        ctx.globalAlpha = 0.62 * (1 - a2) + 0.1; ctx.fillStyle = "#2c2c32"; ctx.beginPath(); ctx.arc(Math.round(px) + 1, Math.round(py) + 1, sr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = j % 2 ? "#5a5a62" : "#6e6e76"; ctx.beginPath(); ctx.arc(Math.round(px), Math.round(py), sr - 1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#8e8e96"; ctx.fillRect(Math.round(px - sr * 0.5), Math.round(py - sr * 0.5), 2, 2);
      }
    }
    if (b & ST.corrode) {                      /* Dec 3: corroded: rust eating into its skin, flakes dropping off */
      for (j = 0; j < 7; j++) {
        px = en.x + Math.sin(j * 2.7 + sd) * r * 0.75; py = en.y - r * 0.25 - Math.abs(Math.cos(j * 1.9 + sd)) * r * 0.95;
        ctx.globalAlpha = 0.9; ctx.fillStyle = j % 3 === 0 ? "#7a3412" : (j % 3 === 1 ? "#b05a20" : "#d8803a");
        ctx.fillRect(Math.round(px) - 2, Math.round(py) - 1, 3 + (j % 2), 2 + (j % 3 === 0 ? 1 : 0));
      }
      for (j = 0; j < 3; j++) {
        a2 = ((t * 0.8 + j * 0.33 + sd) % 1); px = en.x + Math.sin(j * 3.1 + sd) * r * 0.6; py = en.y - r * 0.6 + a2 * (r * 0.6 + 6);
        ctx.globalAlpha = 0.9 * (1 - a2); ctx.fillStyle = j % 2 ? "#c8682a" : "#8a4018"; ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
      }
    }
    if (b & ST.sticky) {                       /* Dec 3: sticky: pink goo pooled round its foot, strands pulling as it moves */
      ctx.globalAlpha = 0.75; ctx.fillStyle = "#ff8ac0"; ctx.beginPath(); ctx.ellipse(en.x, en.y + 1, r * 1.15, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd0e4"; ctx.fillRect(Math.round(en.x - r * 0.6), Math.round(en.y - 1), 4, 2);
      for (j = 0; j < 3; j++) { a2 = ((t * 0.9 + j * 0.33 + sd) % 1); ctx.globalAlpha = 0.85; ctx.fillStyle = "#ff6aa8"; ctx.fillRect(Math.round(en.x + (j - 1) * r * 0.7), Math.round(en.y - r * 0.2 * (1 - a2)), 2, Math.round(3 + r * 0.25 * (1 - a2))); }
    }
    if (b & ST.gilded) {                       /* Dec 3: gilded: gold creeping up its body from the feet, a glint running over it */
      var gh = r * 1.6, gu = (t * 0.7 + sd) % 1;
      ctx.globalAlpha = 0.55; ctx.fillStyle = "#e0a020"; ctx.fillRect(Math.round(en.x - r), Math.round(en.y - gh * 0.55), Math.round(r * 2), Math.round(gh * 0.55));
      ctx.globalAlpha = 0.75; ctx.fillStyle = "#ffd860"; ctx.fillRect(Math.round(en.x - r), Math.round(en.y - gh * 0.55), Math.round(r * 2), 2);
      ctx.globalAlpha = 0.9; ctx.fillStyle = "#fff8d0"; ctx.fillRect(Math.round(en.x - r + gu * r * 2), Math.round(en.y - gh * 0.5), 2, Math.round(gh * 0.45));
    }
    if (b & ST.dazzled) {                      /* Dec 3: dazzled: glitter twinkling round its head */
      for (j = 0; j < 4; j++) {
        a2 = t * 2.2 + j * Math.PI / 2 + sd; px = en.x + Math.cos(a2) * r * 0.9; py = en.y - r * 1.5 + Math.sin(a2) * 3;
        var tw = 0.5 + 0.5 * Math.sin(t * 9 + j * 2); ctx.globalAlpha = 0.95 * tw; ctx.fillStyle = j % 2 ? "#a8e8ff" : "#fff2a0";
        ctx.fillRect(Math.round(px) - 2, Math.round(py), 5, 1); ctx.fillRect(Math.round(px), Math.round(py) - 2, 1, 5);
      }
    }
    if (b & ST.sour) {                         /* Dec 3: sour: fizz rising off it, little sugar sparks */
      for (j = 0; j < 4; j++) {
        a2 = ((t * 1.3 + j * 0.25 + sd) % 1); px = en.x + Math.sin(j * 2.3 + sd) * r * 0.7; py = en.y - r * 0.4 - a2 * (r + 16);
        ctx.globalAlpha = 0.9 * (1 - a2); ctx.strokeStyle = j % 2 ? "#c8f040" : "#fff27a"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(Math.round(px), Math.round(py), 1.5 + a2 * 2.5, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (b & ST.daze) {                         /* little stars going round its head */
      ctx.fillStyle = "#ffe27a";
      for (j = 0; j < 3; j++) { a2 = t * 4 + j * 2.09; px = en.x + Math.cos(a2) * r * 0.8; py = en.y - r * 2 - 4 + Math.sin(a2) * 3; ctx.globalAlpha = 0.95; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 3, 2, 6); ctx.fillRect(Math.round(px) - 3, Math.round(py) - 1, 6, 2); }
    }
    ctx.globalAlpha = 1;
    for (k = 0; k < ST_PIPS.length; k++) if (b & ST[ST_PIPS[k][0]]) {
      ctx.fillStyle = "rgba(8,10,24,0.85)"; ctx.fillRect(barX + n * 7 - 1, barY - 8, 7, 7);
      ctx.fillStyle = ST_PIPS[k][1]; ctx.fillRect(barX + n * 7, barY - 7, 5, 5);
      n++;
    }
    ctx.restore();
  }

  /* Water you can read without colour (Nov 21): wavy white ripple lines drift across every
   * open-water tile and now and then a glint flashes; lava swells with bubbles that pop.
   * Gravel never moves, so even in grey the water reads as water. */
  function wHash(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  /* 17z33 autumn: now and then a leaf comes off a tree in view, flutters down past the trunk, lies a
   * moment on the grass and fades. At most 40 at once; none with reduced effects. Only for looks. */
  var SWAY_TREE = { tree: 1, snowtree: 1 }, leaves = [], leafLast = 0;
  var LEAF_COL = ["#e07a2a", "#c84a1a", "#f0b030", "#a85a20", "#d89030"];
  function maybeLeaf(pr) {
    if (pr.kind !== "tree" || leaves.length >= 40 || state !== "playing" || Math.random() > 0.004) return;
    leaves.push({ x: pr.x + (Math.random() - 0.5) * 34, y: pr.y - 46 - Math.random() * 22, floor: pr.y + 2 + Math.random() * 14,
      vy: 16 + Math.random() * 12, ph: Math.random() * 6.28, col: LEAF_COL[(Math.random() * LEAF_COL.length) | 0], rest: 0 });
  }
  function drawLeaves() {
    var now = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000, dt = leafLast ? Math.min(0.05, now - leafLast) : 0, i, L, sx;
    leafLast = now;
    if (!leaves.length) return;
    if (state !== "playing") dt = 0;
    if (reducedFx || D.world.season !== "fall") { leaves.length = 0; return; }
    ctx.save();
    for (i = leaves.length - 1; i >= 0; i--) {
      L = leaves[i];
      if (L.y < L.floor) { L.y += L.vy * dt; L.ph += dt * 3.2; }
      else L.rest += dt;
      if (L.rest > 2) { leaves.splice(i, 1); continue; }
      sx = Math.sin(L.ph) * 7;
      ctx.globalAlpha = L.rest > 1.2 ? Math.max(0, 1 - (L.rest - 1.2) / 0.8) : 1;
      /* a leaf: a few pixels, turned with its flutter, with a dark edge under it so it shows on autumn grass */
      var lw = Math.cos(L.ph) > 0 || L.y >= L.floor ? 6 : 3, lh = lw === 6 ? 3 : 5, lx = Math.round(L.x + sx), ly = Math.round(L.y);
      ctx.fillStyle = "#2a160a"; ctx.fillRect(lx + 1, ly + 1, lw, lh);
      ctx.fillStyle = L.col; ctx.fillRect(lx, ly, lw, lh);
    }
    ctx.restore();
  }
  /* 17z33 each biome's own little particles, in the world (they stay where they are as you walk):
   *   Ember Crags   embers rising off the lava, flickering
   *   Freezeland    a light snowfall, drifting
   *   Native Forest fireflies at night, wandering and blinking
   *   Sludge Marsh  bubbles that rise in the water and pop
   * At most 90 at once; none with reduced effects. Looks only. */
  var motes = [], moteLast = 0, moteAcc = 0;
  function moteSpawn(span) {
    var x = camX + (Math.random() - 0.5) * span.w * 1.1, y = camY + (Math.random() - 0.5) * span.h * 1.1, b = D.world.biomeAt(x, y), id = b && b.id, dn, w, T, list;
    if (id === "snow") motes.push({ k: 0, x: x, y: y - span.h * 0.3, vx: -6 + Math.random() * 4, vy: 18 + Math.random() * 14, ph: Math.random() * 6.28, t: 0, life: 5 + Math.random() * 3 });
    else if (id === "forest" || id === "plains") {
      dn = D.seasons && D.seasons.dayInfo ? D.seasons.dayInfo(seasonTime()) : null;
      if (dn && dn.dark > 0.3 && (id === "forest" || Math.random() < 0.3) && D.world.season !== "winter") motes.push({ k: 1, x: x, y: y, vx: 0, vy: 0, ph: Math.random() * 6.28, t: 0, life: 6 + Math.random() * 5 });
    } else if (id === "volcano" || id === "swamp") {
      list = D.world.waterInView(camX, camY, span.w, span.h); T = (D.sprites && D.sprites.TILE) || 48;
      if (!list.length) return;
      w = list[(Math.random() * list.length) | 0];
      if (!w[3]) return;                                             /* inner tiles, so it starts on the liquid */
      x = (w[0] + 0.2 + Math.random() * 0.6) * T; y = (w[1] + 0.2 + Math.random() * 0.6) * T;
      b = D.world.biomeAt(x, y);
      if (w[2] === 2) motes.push({ k: 2, x: x, y: y, vx: (Math.random() - 0.5) * 8, vy: -(26 + Math.random() * 22), ph: Math.random() * 6.28, t: 0, life: 1.4 + Math.random() * 1.4 });
      else if (b && b.id === "swamp") motes.push({ k: 3, x: x, y: y, vx: 0, vy: 0, ph: 0, t: 0, life: 1.6 + Math.random() * 0.8 });
    }
  }
  function drawBiomeMotes() {
    var now = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000, dt = moteLast ? Math.min(0.05, now - moteLast) : 0, i, m, a, u, span, P = 3, gl;
    moteLast = now;
    if (reducedFx || !D.world || !D.world.biomeAt) { motes.length = 0; return; }
    if (state !== "playing") dt = 0;
    span = camSpan();
    moteAcc += dt * 26;                                       /* tries a second; most land in a biome with none */
    while (moteAcc >= 1) { moteAcc -= 1; if (motes.length < 90) moteSpawn(span); }
    if (!motes.length) return;
    ctx.save();
    for (i = motes.length - 1; i >= 0; i--) {
      m = motes[i]; m.t += dt;
      if (m.t > m.life || Math.abs(m.x - camX) > span.w || Math.abs(m.y - camY) > span.h) { motes.splice(i, 1); continue; }
      u = m.t / m.life;
      a = Math.min(1, m.t / 0.4, (m.life - m.t) / 0.6);
      if (m.k === 0) {                                        /* snowflake */
        m.ph += dt * 1.6; m.x += (m.vx + Math.sin(m.ph) * 8) * dt; m.y += m.vy * dt;
        /* a blue-grey shadow under it, so a flake still shows against snow */
        ctx.globalAlpha = 0.55 * a; ctx.fillStyle = "#6a88aa"; ctx.fillRect(Math.round(m.x) + 1, Math.round(m.y) + 2, P, P);
        ctx.globalAlpha = 0.9 * a; ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(m.x), Math.round(m.y), P, P);
      } else if (m.k === 1) {                                 /* firefly: wanders, blinks with a soft glow */
        m.ph += dt;
        m.x += Math.sin(m.ph * 0.9 + m.life) * 14 * dt; m.y += Math.cos(m.ph * 1.3) * 10 * dt;
        gl = Math.max(0, Math.sin(m.ph * 2.4)) * a;
        if (gl < 0.05) continue;
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.5 * gl; ctx.drawImage(glowSprite("#b8f040"), m.x - 12, m.y - 10, 24, 20);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = gl; ctx.fillStyle = "#f4ff9a"; ctx.fillRect(Math.round(m.x) - 1, Math.round(m.y) - 1, P, P);
      } else if (m.k === 2) {                                 /* ember: rises, drifts, flickers, cools from yellow to red */
        m.x += (m.vx + Math.sin(m.t * 5 + m.ph) * 6) * dt; m.y += m.vy * dt;
        ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(m.t * 23 + m.ph));
        ctx.fillStyle = u < 0.35 ? "#fff0a0" : (u < 0.7 ? "#ffb030" : "#e0501a");
        ctx.fillRect(Math.round(m.x), Math.round(m.y), u < 0.5 ? P : 2, u < 0.5 ? P : 2);
      } else {                                                /* marsh bubble: swells, then a ring pops */
        if (u < 0.8) {
          var rr = 1 + Math.round(u / 0.8 * 2);
          ctx.globalAlpha = 0.75 * a; ctx.fillStyle = "#c8e8a0";
          ctx.fillRect(Math.round(m.x - rr * P / 2), Math.round(m.y - rr * P / 2), rr * P, rr * P);
          ctx.fillStyle = "#2a3a18"; ctx.fillRect(Math.round(m.x - rr * P / 2), Math.round(m.y + rr * P / 2), rr * P, 2);
        } else {
          ctx.globalAlpha = (1 - (u - 0.8) / 0.2) * 0.8; ctx.strokeStyle = "#d8f0b0"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(m.x, m.y, 5 + (u - 0.8) * 40, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  function drawWaterFx() {
    if (!D.world || !D.world.waterInView) return;
    var span = camSpan(), list = D.world.waterInView(camX, camY, span.w, span.h), T = (D.sprites && D.sprites.TILE) || 48, P = T / 16;
    var t = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000, i, w, h1, h2, x0, y0, ph, a, ox, oy, k, r, u, lavaOn = 0;
    if (!list.length) return;
    ctx.save();
    for (i = 0; i < list.length; i++) {
      w = list[i];
      x0 = w[0] * T; y0 = w[1] * T;
      h1 = wHash(w[0], w[1]); h2 = wHash(w[1] + 77, w[0] - 31);
      if (w[2] === 2) { lavaOn = 1; continue; }
      /* 17z33: a ripple on some tiles only, a short soft line that drifts with the current and fades in and
       * out (a "~" on every tile read as wallpaper) */
      if (w[3] && h1 < 0.34) {
        ph = t * (0.3 + h1 * 0.25) + h2 * 6.28;
        a = Math.max(0, Math.sin(ph));
        if (a > 0.05) {
          oy = 3 + Math.floor(h2 * 10);
          ox = Math.floor((t * (3 + h2 * 3) + h1 * 40) % 16);
          ctx.globalAlpha = a * 0.32;
          ctx.fillStyle = "#e8fbff";
          ctx.fillRect(x0 + ox * P, y0 + oy * P, P * 3, P);
          ctx.globalAlpha = a * 0.16;
          ctx.fillRect(x0 + ((ox + 3) % 16) * P, y0 + (oy + 1) * P, P * 2, P);
        }
      }
      /* a glint, now and then */
      u = (t * 0.5 + h1 * 13) % 13;
      if (w[3] && u < 0.3) {
        ctx.globalAlpha = 1 - u / 0.35;
        ctx.fillStyle = "#ffffff";
        ox = x0 + (3 + Math.floor(h2 * 10)) * P; oy = y0 + (3 + Math.floor(h1 * 10)) * P;
        ctx.fillRect(ox, oy - P, P, P * 3); ctx.fillRect(ox - P, oy, P * 3, P);
      }
    }
    if (lavaOn) for (i = 0; i < list.length; i++) {
      w = list[i];
      if (w[2] !== 2) continue;
      x0 = w[0] * T; y0 = w[1] * T;
      h1 = wHash(w[0], w[1]); h2 = wHash(w[1] + 77, w[0] - 31);
      /* lots of little bubbles: each rises, swells a pixel or two and pops (edge tiles keep them
       * in the middle, clear of the bank) */
      for (k = 0; k < (w[3] ? 5 : 3); k++) {
        var hb = wHash(w[0] * 7 + k * 131, w[1] * 5 - k * 71), hc = wHash(w[1] * 3 + k * 53, w[0] * 11 + k * 17);
        var ub = (t / (0.9 + hb * 1.3) + hc) % 1, inset = w[3] ? 2 : 5;
        var bx = x0 + (inset + hb * (16 - inset * 2)) * P, by = y0 + (inset + hc * (16 - inset * 2)) * P;
        if (ub < 0.75) {
          var rb = Math.max(1, Math.round(1 + 1.6 * (ub / 0.75))) * P * 0.5;
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = "#2a0a02"; ctx.fillRect(Math.round(bx - rb - P * 0.5), Math.round(by - rb - P * 0.5), Math.round(rb * 2 + P), Math.round(rb * 2 + P));
          ctx.fillStyle = ub > 0.5 ? "#fff0a0" : "#ffc23a"; ctx.fillRect(Math.round(bx - rb), Math.round(by - rb), Math.round(rb * 2), Math.round(rb * 2));
        } else if (ub < 0.85) {
          ctx.globalAlpha = 1 - (ub - 0.75) / 0.1;
          ctx.fillStyle = "#ffe48a";
          ctx.fillRect(bx - P * 1.5, by, P, P); ctx.fillRect(bx + P * 0.5, by, P, P); ctx.fillRect(bx - P * 0.5, by - P, P, P);
        }
      }
      if (!w[3]) continue;
      u = (t / (2.2 + h1 * 1.6) + h2) % 1;               /* 0..1 through one bubble's life */
      ox = x0 + (4 + h2 * 8) * P; oy = y0 + (4 + h1 * 8) * P;
      if (u < 0.8) {
        r = (1 + 4 * (u / 0.8)) * P;
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#1a0602";
        ctx.beginPath(); ctx.arc(ox, oy, r + P, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffcf4a";
        ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff3b8";
        ctx.fillRect(ox - r * 0.5, oy - r * 0.5, P, P);
      } else {
        /* pop: a ring flying out */
        r = (5 + 6 * ((u - 0.8) / 0.2)) * P;
        ctx.globalAlpha = 1 - (u - 0.8) / 0.2;
        ctx.strokeStyle = "#ffe48a"; ctx.lineWidth = P;
        ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawWorld() {
    var span = camSpan();
    var vw = span.w, vh = span.h;
    if (D.world && D.world.drawGround) {
      D.world.drawGround(ctx, camX, camY, vw, vh);
      drawWaterFx();
      drawPuddles();
      drawNests();
      drawWarGround(); drawFronts(); drawWarfront();
      drawThinIce();
      drawPrints();
      groundFxFeed();
      if (D.groundFx && run && run.homes && run.homes.all) D.groundFx.drawLand(ctx, run.homes.all, camX, camY, vw, vh, D.homeUi && D.homeUi.strength);
      drawScorch();
      drawNestBed();
      drawPatches();
      if (D.attackFx && D.attackFx.drawGround) D.attackFx.drawGround(ctx);
      /* Dec 5 (Isaac: going over burnt spots, the trail went under them): the slime trail is laid over the ground's marks
       * (scorch, patches, lasting move marks), since the slime goes over them; debris lies on top of that */
      if (D.groundFx) D.groundFx.drawUnder(ctx, camX, camY, vw, vh);
      if (D.groundFx) D.groundFx.drawDebris(ctx, camX, camY, vw, vh);
      drawBoltWarns();
      drawFoeWarns();
      return;
    }
    var cell = (D.sprites && D.sprites.TILE) || 48;
    var x0 = camX - vw / 2 - cell;
    var y0 = camY - vh / 2 - cell;
    var x1 = camX + vw / 2 + cell;
    var y1 = camY + vh / 2 + cell;
    var ix, iy;
    for (ix = Math.floor(x0 / cell); ix <= Math.ceil(x1 / cell); ix++) {
      for (iy = Math.floor(y0 / cell); iy <= Math.ceil(y1 / cell); iy++) {
        D.sprites.drawTile(ctx, ix * cell, iy * cell, 0);
      }
    }
  }

  var gameHidden = false;
  function draw() {
    if (!ctx) return;
    /* 17z33 (Isaac: setup screen at 7 fps): on the menus the title scene covers the whole screen, but the
     * game canvas under it was still painting a full-screen sky and vignette every frame, which a laptop
     * graphics chip pays for twice. Skip it and hide the canvas until the menus are gone. */
    var covered = !!(D.titleScene && D.titleScene.covering && D.titleScene.covering());
    if (covered !== gameHidden && canvas) { gameHidden = covered; canvas.style.visibility = covered ? "hidden" : ""; }
    if (covered) return;
    var glr = D.gl && D.gl.renderer;
    var sx = 0, sy = 0;
    if (run && shake > 0 && !reducedFx) {
      sx = Math.round(rand(-shake, shake));
      sy = Math.round(rand(-shake, shake));
    }
    if (glr && glr.ok && !glr.lost) {
      glr.beginFrame({ zoom: 1, rot: 0, shakeX: 0, shakeY: 0 });
    } else if (ctx.isWebGL) {
      return;
    } else {
      /* No silent Canvas2D fallback on #game. If WebGL is down, skip the frame. */
      return;
    }
    ctx.imageSmoothingEnabled = false;
    try {
    if (state === "brawl" && D.brawl && D.brawl.draw) {
      D.brawl.draw(ctx, viewW, viewH);
      return;
    }
    var time = run ? run.time : titleTime;
    if (run && D.world && D.world.drawGround) {
      /* in a run the ground covers the whole screen, so the sky behind it was a full-screen
         layer nobody saw (17z33); the cleared frame is the same dark blue if a gap ever shows */
    } else if (D.sprites.drawParallax) {
      D.sprites.drawParallax(ctx, camX, camY, viewW, viewH, time, reducedFx);
    } else {
      ctx.fillStyle = D.PALETTE.bg0;
      ctx.fillRect(0, 0, viewW, viewH);
    }
    if (!run) {
      if (D.sprites.drawVignette) D.sprites.drawVignette(ctx, viewW, viewH, false, titleTime);
      return;
    }
    ctx.save();
    applyWorldCamera(ctx, camX, camY, sx, sy);
    worldShake[0] = sx; worldShake[1] = sy;
    drawWorld();
    var i, o, e, b, a, w, def, lv, ang, ox, oy, p;
    for (i = 0; i < orbs.length; i++) {
      o = orbs[i];
      if (D.sprites.drawPickup) {
        if (o.kind === "xp" && D.PACING && D.PACING.xpOrbScale) { ctx.save(); ctx.translate(o.x, o.y); ctx.scale(D.PACING.xpOrbScale, D.PACING.xpOrbScale); D.sprites.drawPickup(ctx, o.kind, 0, 0, run.time); ctx.restore(); }
        else D.sprites.drawPickup(ctx, o.kind, o.x, o.y, run.time);
      }
      else if (o.kind === "xp") D.sprites.drawXpOrb(ctx, o.x, o.y, run.time);
      else D.sprites.drawToy(ctx, o.x, o.y, run.time);
    }
    /* Enemies are y-sorted with props and the keeper / partner below. */
    for (i = 0; i < run.weapons.length; i++) {
      w = run.weapons[i];
      def = D.WEAPONS[w.id];
      if (!def) continue;
      lv = def.levels[Math.min(w.level, def.maxLevel) - 1];
      if (def.type === "aura") D.sprites.drawAura(ctx, run.mx, run.my, lv.radius, def.color, run.time, def);
      if (def.type === "orbit") {
        for (ox = 0; ox < lv.count; ox++) {
          /* orbs ride the shared run clock, the same as the sim that makes them hit */
          ang = run.time * (lv.spin || 2.4) + (Math.PI * 2 * ox) / lv.count;
          D.sprites.drawOrbitOrb(ctx, run.mx + Math.cos(ang) * lv.radius, run.my + Math.sin(ang) * lv.radius, lv.size, def.color, run.time, def, run.mx, run.my, ang, lv.radius);
        }
      }
    }
    for (i = 0; i < arcs.length; i++) {
      a = arcs[i];
      var arcX = run.mx, arcY = run.my, oi;
      if (a.ownerId && a.ownerId !== missionLocalId && run.others) {
        for (oi = 0; oi < run.others.length; oi++) if (run.others[oi].id === a.ownerId) { arcX = run.others[oi].mx; arcY = run.others[oi].my; }
      }
      D.sprites.drawArc(ctx, arcX, arcY, a.angle, a.range, a.arc, a.color, a.life / a.max, a);
    }
    for (i = 0; i < bullets.length; i++) {
      b = bullets[i];
      if (b.kind === "nova") D.sprites.drawNova(ctx, b, run.time);
      else D.sprites.drawProjectile(ctx, b, run.time);
    }
    var evoReady = false;
    var evRules = nextEvoRules(), ri, std = null;
    for (ri = 0; ri < evRules.length; ri++) if (evRules[ri].kind !== "neglect") { std = evRules[ri]; break; }
    if (std && evoStatus(std).ready) evoReady = true;
    var budFlash = run.budInvuln > 0 && Math.floor(run.budInvuln / D.PLAYER.invulnFlash) % 2 === 0;
    var keeperFlash = run.keeperInvuln > 0 && Math.floor(run.keeperInvuln / D.PLAYER.invulnFlash) % 2 === 0;
    var scale = 1;
    if (state === "evolution" && !evoCineOn) scale = 1 + (1 - evoTimer / 2.15) * 0.45;
    var slump = (run.faint > 0) ? 0.9 : 1;
    function paintBud() {
      if (isEggForm(run.form) && D.sprites.drawEgg) {
        var tense = run.hatchMax ? (1 - (run.hatchLeft || 0) / run.hatchMax) > 0.65 : false;
        var frameId = (D.SPECIES[run.form] && D.SPECIES[run.form].eggFrame) || "egg_08";
        D.sprites.drawEgg(ctx, frameId, run.mx, run.my, run.time, budFlash && state !== "evolution", tense);
      } else {
        if (run.burstLeft > 0 && run.burstForm) drawBurstAura(ctx, run.mx, run.my, run.burstForm, run.burstStyle, run.time);
        if (run.shiny) D.sprites.setShiny(true);
        var myLift = leapLift(missionLocalId);
        /* Dec 2: your own hop runs on its own clock. It starts from the crouch the moment you set off (not wherever
         * the world's clock happens to be), and when you stop in the air it finishes that hop instead of snapping down. */
        var myGo = run.budMoving && run.faint <= 0, myForm = run.burstForm || run.form;
        if (myGo && !myHop.on) { myHop.on = true; myHop.t0 = run.time; }
        if (!myGo && myHop.on) {
          var myP = D.sprites.hopPhase ? D.sprites.hopPhase(myForm, run.time - myHop.t0) : 0;
          if (!(myP > 0.2 && myP < 0.86) || run.faint > 0 || run.time - myHop.t0 < 0) myHop.on = false;
        }
        myHop.t = myHop.on ? Math.max(0.0001, run.time - myHop.t0) : run.time;
        /* Dec 3: what you wear from the Shop (store.js, wear.js): wings behind, the rest over it */
        var myWorn = D.store && D.store.worn && !(run.faint > 0) ? D.store.worn() : null, myWo = { moving: myGo, form: myForm };
        if (myWorn && D.wear) D.wear.before(ctx, myWorn, "me", run.time, myWo);
        oozeDraw("me", run.mx, run.my - myLift, function () { D.sprites.drawPartner(ctx, myForm, run.mx, run.my - myLift, run.mfacing || 1, scale * slump, myHop.t, budFlash && state !== "evolution", run.desperation && run.faint <= 0, myHop.on); });   /* Dec 4: through your own goo walls */
        /* Dec 1: what you wear on your head (store.js), pinned to the head of the frame just drawn */
        var myHat = myWorn && myWorn.head, myAn = myWorn && D.sprites.lastHatAnchor ? D.sprites.lastHatAnchor(run.mx, run.my - myLift) : null;
        if (D.groundFx) { var bAn = myAn || (D.sprites.lastHatAnchor ? D.sprites.lastHatAnchor(run.mx, run.my - myLift) : null); if (bAn) D.groundFx.drawBelly(ctx, "me", bAn); }   /* Dec 4: what it has slurped up, floating inside */
        if (myWorn && D.wear && myAn) D.wear.after(ctx, myWorn, "me", myAn, run.time, myWo);
        if (myHat && !(D.wear && D.wear.has(myHat)) && D.hats && myAn) D.hats.draw(ctx, myHat, "me", myAn, run.time);
        /* Dec 2: burns, freezes and the rest on your own slime (wild-moves-sim.js), drawn like on theirs */
        if (run.stb && !(run.faint > 0)) drawEnemyStatus({ x: run.mx, y: run.my - myLift, radius: Math.max(10, ((D.SPECIES[run.form] || {}).radius || 14) * 1.2), st: run.stb, _id: 7 }, run.mx - 14, run.my - myLift - 46);
        D.sprites.setShiny(false);
        if (state === "playing" && myHop.on && run.faint <= 0 && D.attackFx && D.sprites.footfall && D.sprites.footfall(run.form, myHop.t, frameStep, 0)) D.attackFx.dust(run.mx, run.my + 2, false);
      }
      var ngl = neglectState();
      if (ngl.tags.length && run.faint <= 0 && D.sprites.drawSweat) {
        D.sprites.drawSweat(ctx, run.mx + 14, run.my - 28, run.time);
      }
      if (run.faint > 0) {
        ctx.fillStyle = "rgba(192,160,255,0.9)";
        ctx.font = "bold 12px Trebuchet MS, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("FAINTED", run.mx, run.my + 10);
      }
      paintBudXp();
    }
    /* A small XP bar riding over the partner's head, so you can watch it
     * creep toward the next level without looking away from the fight. */
    function paintBudXp() {
      if (state === "evolution" || isEggForm(run.form) || !(run.xpNext > 0)) return;
      var h = (D.sprites.ensureHeight && D.sprites.ensureHeight(run.form)) || 40;
      /* Dec 2: a moving slime hops (sprites.js HOP), so its bars ride a little higher while it does, clear of its head */
      budBarUp += ((myHop.on && run.faint <= 0 ? 20 : 0) - budBarUp) * 0.15;
      var top = Math.round(run.my + 5 - clamp(h, 26, 84) - 15 - budBarUp);
      var w = 34, x0 = Math.round(run.mx - w / 2), r = clamp(run.xp / run.xpNext, 0, 1);
      var ready = pendingLevels > 0;
      /* its health, right under the XP: wider, and it turns from green to
       * amber to red as it empties (this replaced the "Pal" bar in the HUD) */
      var hw = 44, hx = Math.round(run.mx - hw / 2), hy = top + 6, hr = run.maxHp > 0 ? clamp(run.hp / run.maxHp, 0, 1) : 0, hfill = Math.max(hr > 0 ? 1 : 0, Math.round(hw * hr));
      var hcrit = hr < 0.25 || run.faint > 0, hblink = hcrit && (Math.floor(run.time * 6) & 1);
      ctx.fillStyle = hblink ? "rgba(120,16,16,0.95)" : "rgba(8,10,22,0.85)";
      ctx.fillRect(hx - 1, hy - 1, hw + 2, 7);
      ctx.fillStyle = "#3a1418";
      ctx.fillRect(hx, hy, hw, 5);
      if (hpLag == null || hpLag < hr || state !== "playing") hpLag = hr; else hpLag = Math.max(hr, hpLag - 0.012);
      if (hpLag > hr) { ctx.fillStyle = "#ffffff"; ctx.fillRect(hx + hfill, hy, Math.round(hw * hpLag) - hfill, 5); }   /* the chunk just lost */
      ctx.fillStyle = run.faint > 0 ? "#6a5a8a" : (hr > 0.5 ? "#4ad86a" : (hr > 0.25 ? "#f0c030" : "#f04a3a"));
      ctx.fillRect(hx, hy, hfill, 5);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(hx, hy, hfill, 1);
      ctx.fillStyle = "rgba(8,10,22,0.55)";
      ctx.fillRect(hx + Math.round(hw / 4), hy, 1, 5); ctx.fillRect(hx + Math.round(hw / 2), hy, 1, 5); ctx.fillRect(hx + Math.round(hw * 3 / 4), hy, 1, 5);
      ctx.fillStyle = "rgba(8,10,22,0.8)";
      ctx.fillRect(x0 - 1, top - 1, w + 2, 6);
      ctx.fillStyle = "#1c2a44";
      ctx.fillRect(x0, top, w, 4);
      ctx.fillStyle = ready ? "#ffe27a" : "#58d8ff";
      ctx.fillRect(x0, top, Math.max(r > 0 ? 1 : 0, Math.round(w * (ready ? 1 : r))), 4);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(x0, top, Math.max(r > 0 ? 1 : 0, Math.round(w * (ready ? 1 : r))), 1);
      ctx.font = "bold 9px Trebuchet MS, sans-serif";
      ctx.textAlign = "right";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(8,10,22,0.85)";
      ctx.strokeText("Lv" + (run.level || 1), x0 - 3, top + 5);
      ctx.fillStyle = "#e8f4ff";
      ctx.fillText("Lv" + (run.level || 1), x0 - 3, top + 5);
      ctx.textAlign = "left";
    }
    function paintKeeper() {
      if (run.pvpFlag) drawPvpFlag(Math.round(run.x), Math.round(run.y - 66));
      /* your own name under you (17z33): your profile name, never the projection's colour */
      var myInfo = online() && D.online.playerInfo && D.online.netId ? (D.online.playerInfo(D.online.netId()) || {}) : {};
      nameTags.push({ x: run.x, y: run.y, label: (D.profile && D.profile.name && D.profile.name()) || myInfo.name || "You", col: myInfo.color || "#ffd23a" });
      /* the keeper's own (slow) XP bar, in violet so it is not mistaken for the partner's */
      if (state !== "evolution" && run.keeperXpNext > 0 && D.KEEPER_LEVEL && !D.KEEPER_LEVEL.one && !isEggForm(run.form)) {   /* Dec 5: one level, one bar */
        var tw = 26, tx0 = Math.round(run.x - tw / 2), ty0 = Math.round(run.y - 50), tr = clamp((run.keeperXp || 0) / run.keeperXpNext, 0, 1), tp = run.statPoints > 0;
        ctx.fillStyle = "rgba(8,10,22,0.8)";
        ctx.fillRect(tx0 - 1, ty0 - 1, tw + 2, 5);
        ctx.fillStyle = "#2a2144";
        ctx.fillRect(tx0, ty0, tw, 3);
        ctx.fillStyle = tp ? "#ffe27a" : "#b48cff";
        ctx.fillRect(tx0, ty0, Math.max(tr > 0 ? 1 : 0, Math.round(tw * (tp ? 1 : tr))), 3);
        ctx.font = "bold 9px Trebuchet MS, sans-serif";
        ctx.textAlign = "right";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(8,10,22,0.85)";
        ctx.strokeText("Lv" + (run.keeperLevel || 1), tx0 - 3, ty0 + 4);
        ctx.fillStyle = "#e6d8ff";
        ctx.fillText("Lv" + (run.keeperLevel || 1), tx0 - 3, ty0 + 4);
        ctx.textAlign = "left";
      }
    }
    var actors = [], propList, pi;
    eTarget = interactWhat();
    function enqueue(yy, zz, fn) { actors.push({ y: yy, z: zz, draw: fn }); }
    nameTags.length = 0;
    /* 17z33: your home (home-ui.js) */
    if (D.homeUi && run && run.homes && run.homes.all) {                 /* 17z33b: every player's home */
      var hcs = camSpan();
      run.homes.all.forEach(function (hvw) {
        if (Math.abs(hvw.x - camX) < hcs.w / 2 + 160 && Math.abs(hvw.y - camY) < hcs.h / 2 + 160) enqueue(hvw.y, 2, function () { D.homeUi.drawWorld(ctx, hvw, run.time || 0); });
      });
    }
    if (D.world && D.world.propsInView) {
      propList = D.world.propsInView(camX, camY, camSpan().w, camSpan().h);
      var useNow = usableProp();
      for (pi = 0; pi < propList.length; pi++) {
        (function (pr) {
          enqueue(pr.y, 0, function () {
            var kind = pr.kind, spent = pr.key && D.world.isUsed(pr.key), sway = 0, gy, fadeA = 1;
            /* Nov 21: an opened chest doesn't stay in the way: it fades out in a second and is gone */
            if (spent && kind === "cache") {
              var opened = cacheFade[pr.key];
              if (opened == null || run.time - opened > CACHE_FADE) return;
              fadeA = 1 - (run.time - opened) / CACHE_FADE;
            }
            if (spent) kind += "_used";
            var burnSt = pr.tk && D.world.burnState ? D.world.burnState(pr.tk) : 0;
            if (burnSt) kind = (pr.tuft ? "tallgrass" : "meadow") + (burnSt === 1 ? "_burnt" : "_sprout");
            if (pr.grass && !burnSt) {
              /* tall grass rustles round whoever is wading through it */
              gy = pr.y - run.y;
              if (Math.abs(pr.x - run.x) < 30 && gy > -6 && gy < 34) sway = Math.sin(run.time * 22 + pr.x) * 1.6;
              gy = pr.y - run.my;
              if (!sway && Math.abs(pr.x - run.mx) < 30 && gy > -6 && gy < 34) sway = Math.sin(run.time * 22 + pr.x) * 1.6;
            }
            /* 17z33: the wind. Slow gusts roll across a field, so the grass leans together in a wave and
               settles (in whole screen pixels, so it stays crisp) */
            if ((pr.grass || pr.tuft) && !burnSt && !sway) {
              var wv = Math.sin((run.time || 0) * 1.3 - pr.x * 0.011 - pr.y * 0.005);
              sway = Math.round(wv > 0 ? wv * wv * 3 : wv * 0.6);
            }
            var fall = pr.fk && D.world.fallOf ? D.world.fallOf(pr.fk) : null;
            if (fall) { drawFallen(pr, kind, fall); return; }
            var fxk = pr.fk || pr.xk || (pr.tk ? "m" + pr.tk : null), tfx = fxk && D.world.treeFxOf ? D.world.treeFxOf(fxk) : null;
            if (tfx && (pr.fk ? drawTreeFx(pr, kind, tfx) : drawPropFx(pr, kind, tfx))) return;   /* Dec 5: the world answering an element */
            if (fadeA < 1) { ctx.save(); ctx.globalAlpha = Math.max(0, fadeA); }
            /* 17z33: trees lean with the same gusts as the grass, a little less (not cacti or dead trees) */
            var crown = 0;
            if (pr.fk && SWAY_TREE[pr.kind] && !reducedFx) {
              var tw = Math.sin((run.time || 0) * 1.3 - pr.x * 0.011 - pr.y * 0.005 - 0.6);
              crown = Math.round(tw > 0 ? tw * tw * 2.2 : tw * 0.6);
              if (D.world.season === "fall") maybeLeaf(pr);
            }
            /* Dec 4: trodden grass and flowers go flat and spring back up with a wobble (ground-fx.js) */
            var sq = (pr.grass || pr.tuft || /^meadow/.test(pr.kind)) && !burnSt && D.groundFx ? D.groundFx.squash(pr.x, pr.y) : 1;
            if (sq < 0.995 || sq > 1.005) {
              ctx.save(); ctx.translate(pr.x, pr.y); ctx.scale(1 + (1 - sq) * 0.4, sq); ctx.translate(-pr.x, -pr.y);
              if (D.sprites.drawProp) D.sprites.drawProp(ctx, kind, pr.x, pr.y, crown);
              ctx.restore();
            } else if (D.sprites.drawProp) D.sprites.drawProp(ctx, kind, pr.x + sway, pr.y, crown);
            if (fadeA < 1) ctx.restore();
            if (pr.kind === "spire" && !spent) {
              ctx.save();
              ctx.globalCompositeOperation = "lighter";
              ctx.globalAlpha = 0.22 + Math.sin(run.time * 3 + pr.x) * 0.1;
              ctx.fillStyle = "#b048f0";
              ctx.beginPath(); ctx.ellipse(pr.x, pr.y - 62, 15, 36, 0, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
            if (useNow && pr.key === useNow.key && eTarget === "prop") {
              var cCost = run.chestCost || 0, cPoor = pr.kind !== "spire" && cCost > (run.bits || 0);
              var label = (kh("interact") ? kh("interact").slice(1) + " " : "") + (pr.kind === "spire" ? "Break the pylon" : (cCost ? "Open: " + cCost + " Drops" : "Open"));
              ctx.save();
              ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
              ctx.strokeStyle = "rgba(8,10,24,0.9)"; ctx.fillStyle = pr.kind === "spire" ? "#e2b0ff" : (cPoor ? "#ff9a8a" : "#ffe07a");
              gy = pr.y - (pr.kind === "spire" ? 108 : 34);
              ctx.strokeText(label, pr.x, gy); ctx.fillText(label, pr.x, gy);
              ctx.restore();
            }
          });
        })(propList[pi]);
      }
    }
    for (i = 0; i < enemies.length; i++) {
      (function (en) {
        enqueue(en.y, 1, function () {
          /* bosses are drawn bigger than the rank and file so they read at a glance */
          var bigMul = en.crown ? ((D.CROWNED && D.CROWNED.look) || 2.2) : (en.lord ? BOSS_LOOK.lordScale : (en.emperor ? BOSS_LOOK.emperorScale : (en.boss ? BOSS_LOOK.bossScale : 1)));
          var drawEn = D.sprites.drawEnemy;
          if (en.crown && D.sprites.drawCrowned) {
            /* its gait (data.js CROWNED): on the surge it spreads out low and wide, then draws itself back up tall.
             * The rules move it on the same beat, so it travels as it spreads and pauses as it gathers. */
            var cwG = D.CROWNED || {}, cwS = Math.sin(run.time * (cwG.gait || 3) + (en._id || 0) * 1.7), cwL = cwG.lurch || 0.12;
            var cwX = 1 + (cwS > 0 ? cwL * cwS : cwL * 0.5 * cwS), cwY = 1 - (cwS > 0 ? cwL * 0.85 * cwS : cwL * 0.75 * cwS);
            drawEn = function (c2, type, x, y, t, fl, fac, sc, ph) { crownHeads[en._id] = D.sprites.drawCrowned(c2, type, x, y, t, fl, fac, sc, ph, cwX, cwY) || crownHeads[en._id]; };
          }
          if (en.nem) bigMul *= en.nemScale || 1;                                     /* a nemesis grows with every title */
          if (en.giant) bigMul *= en.giant;                                           /* Night Siege's giant night */
          if (D.dwarves && D.dwarves.kindOf(en.type)) drawEn = function (c2, type, x, y, t, fl, fac, sc) { D.dwarves.draw(c2, en, t, fl, sc); };   /* Dec 4: Night Siege's dwarves */
          var pk = D.hitFx ? D.hitFx.punchOf(en._id) : null;
          if (en.plague) drawPlagueGlow(en, bigMul);            /* Dec 4: the purple glow, under it */
          var poisoned = ((en.st | 0) & ST.poison) !== 0;
          if (poisoned) drawPoisonGlow(en, bigMul, false);       /* Dec 5: a green aura round a poisoned one */
          if (pk) {
            /* just hit: squashed, and leaning away from the blow (pivot at its feet) */
            ctx.save();
            ctx.translate(en.x + pk.ox, en.y + pk.oy);
            ctx.scale(1 + 0.16 * pk.k, 1 - 0.13 * pk.k);
            ctx.translate(-en.x, -en.y);
            drawEn(ctx, en.look || en.type, en.x, en.y, run.time, en.flash > 0 || pk.k > 0.45, en.facing, bigMul, en._id, undefined, plagueTint(en));
            ctx.restore();
          } else drawEn(ctx, en.look || en.type, en.x, en.y, run.time, en.flash > 0, en.facing, bigMul, en._id, undefined, plagueTint(en));
          if (en.look && en.lord && D.sprites.lastHatAnchor) { var lha = D.sprites.lastHatAnchor(en.x, en.y); en._top = lha ? lha.y : null; }   /* Dec 4: the top of a lord's head, for its bar */
          if (en.crown) drawCrown(en, bigMul);
          if (en.plague) drawPlagueMark(en, bigMul);
          if (en.raider) drawRaiderMark(en);
          if (en.zz) drawZzz(en);
          if (en.war) drawWarBanner(en);
          if (en.wh && !en.plague) drawWildHordeMark(en);
          if (en.hd) drawHordeMark(en);
          else if (en.fac && (en.rally != null || trustsFac(en.fac))) drawFriendMark(en);
          else if (en.fac && D.FACTIONS && D.FACTIONS.warmAt && run.trust && (run.trust[en.fac] || 0) >= D.FACTIONS.warmAt) drawFriendMark(en, 0.45);   /* warming to you: a faint heart */
          else if (angry[en._id] > run.time) drawAngryMark(en);
          if (bubble && bubble.id === en._id) bubble.en = en;     /* drawn in the late pass, over everything */
          if (en.alv > 1) drawAllyLevel(en);
          if (en.nem) drawNemesis(en);
          if (en.capt) drawCaptain(en);
          /* dust where feet land: every step for bosses, now and then for the pack */
          if (D.attackFx && D.sprites.footfall && !(D.ENEMIES[en.type] && (D.ENEMIES[en.type].fly || D.ENEMIES[en.type].dwarf)) && (bigMul > 1 || en._id % 3 === 0) &&
              D.sprites.footfall(en.type, run.time, frameStep, en._id)) D.attackFx.dust(en.x, en.y + 2, bigMul > 1);
          var barW = en.giant ? 60 : (en.crown ? 52 : (en.emperor ? 42 : (en.boss ? 34 : 24)));
          var barH = en.emperor || en.crown ? 6 : (en.boss ? 5 : 4);
          var barY = Math.round(en.y - en.radius * (en.boss && !en.emperor ? 1.25 : 1) - (en.emperor ? 22 : (en.boss ? 20 : 14)));
          if (en.crown) barY = Math.round(en.y - crownPeak(en, bigMul) - 14);
          if (en.lord && en.look && en._top != null) { barW = 64; barH = 6; barY = Math.round(Math.min(en._top, en.y - 40) - 12); }   /* Dec 4: over a lord's head, not across its face */
          var barX = Math.round(en.x - barW / 2);
          if (poisoned) drawPoisonGlow(en, bigMul, true);
          if (en.st) drawEnemyStatus(en, barX, barY);
          if (en.lv && D.LEVELS) drawEnemyLevel(en, barX, barY, barH);
          if (en.grew > 0) drawFoeGrew(en, barX, barY, barW);              /* Dec 4: it grew from its kills */
          if ((en.emperor || en.crown || en.boss || en.plague || (en.maxHp > 0 && en.hp < en.maxHp))) {
            ctx.fillStyle = "rgba(0,0,0,0.65)";
            ctx.fillRect(barX, barY, barW, barH);
            ctx.fillStyle = en.plague ? "#b05cff" : (en.emperor || en.crown ? "#ffb040" : (en.boss ? "#ff7a3a" : "#e05050"));
            ctx.fillRect(barX, barY, Math.round(barW * clamp(en.hp / en.maxHp, 0, 1)), barH);
          }
          if (en.giant) {
            /* Night Siege's giant: a word over its bar, not colour alone */
            ctx.save(); ctx.font = "bold 12px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(8,10,24,0.9)"; ctx.fillStyle = "#ffd0c0";
            ctx.strokeText("GIANT", en.x, barY - 14); ctx.fillText("GIANT", en.x, barY - 14);
            ctx.restore();
          }
          if (en.emperor) {
            var pulse = 0.72 + Math.sin(run.time * 6) * 0.28;
            ctx.save();
            ctx.globalAlpha = pulse;
            ctx.strokeStyle = "#ffb040";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(en.x, en.y - 4, en.radius + 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#ffb040";
            ctx.font = "bold 12px Trebuchet MS, sans-serif";
            ctx.textAlign = "center";
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(10,8,20,0.8)";
            var emperorLabel = "EMPEROR  " + (((D.ENEMIES[en.type] && D.ENEMIES[en.type].name) || (D.SPECIES[en.type] && D.SPECIES[en.type].name) || en.type));
            ctx.strokeText(emperorLabel, en.x, barY - 6);
            ctx.fillText(emperorLabel, en.x, barY - 6);
            ctx.restore();
          }
          if (en.lord) {
            ctx.save();
            ctx.fillStyle = "#ffe27a"; ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(10,8,20,0.85)";
            var lordLabel = "LORD  " + ((en.look && D.lordName && D.lordName(en.look)) || (D.ENEMIES[en.type] && D.ENEMIES[en.type].name) || (D.SPECIES[en.type] && D.SPECIES[en.type].name) || en.type);
            var lordY = en.look && en._top != null ? barY - 8 : en.y - en.radius * 2.4 - 22;
            ctx.strokeText(lordLabel, en.x, lordY);
            ctx.fillText(lordLabel, en.x, lordY);
            ctx.restore();
          }
          if (isCatchableMark(en)) {
            var cPulse = 0.65 + Math.sin(run.time * 8) * 0.35;
            ctx.save();
            ctx.globalAlpha = cPulse;
            ctx.strokeStyle = "#6ad0ff";
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 3]);
            ctx.beginPath();
            ctx.arc(en.x, en.y - 2, en.radius + 14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "#6ad0ff";
            ctx.font = "bold 11px Trebuchet MS, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("CATCH", en.x, en.y + en.radius + 16);
            ctx.restore();
          }
        });
      })(enemies[i]);
    }
    if (run.shops && run.shops.length) enqueue(1e9, 3, drawShopSigns);   /* Dec 5: the castle shops' signs, over everything */
    if (run.nest && run.nest.eggs) { run.nest.eggs.forEach(function (g, gi) { enqueue(g[1], 1, function () { drawNestEgg(g, gi); }); }); enqueue(run.nest.y - CASTLE_BACK, 1, drawSiegeCastle);   /* Dec 4: sorted by its base like anyone else: in front of what's behind it, behind what's in front */ enqueue(run.nest.y + 60, 3, drawNestLabel);
      if (run.nest.fences) { run.nest.fences.forEach(function (f, fi) { enqueue(f[1], 1, function () { drawFence(f, fi); }); }); enqueue(run.nest.y + 200, 3, drawFenceLabel); } }
    (run.catches || []).forEach(function (c) { enqueue(c[3], 1, function () { drawCatchSpot(c); }); });
    var nearChest = eTarget === "chest" ? chestInReach() : null;
    (run.spireChests || []).forEach(function (c) { enqueue(c[3], 1, function () { drawSpireChest(c, c === nearChest); }); });
    enqueue(run.my, 2, paintBud);
    enqueue(run.y, 2, paintKeeper);
    if (run.ally) {
      enqueue(run.ally.y, 2, function () {
        var flash = run.ally.invuln > 0 && Math.floor(run.ally.invuln / D.PLAYER.invulnFlash) % 2 === 0;
        if (D.sprites.drawPartner) {
          D.sprites.drawPartner(ctx, run.ally.form, run.ally.x, run.ally.y, run.ally.facing || 1, 1, run.time, flash, false, run.ally.moving);
        }
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(Math.round(run.ally.x - 12), Math.round(run.ally.y + 6), 24, 4);
        ctx.fillStyle = "#6ad0ff";
        ctx.fillRect(Math.round(run.ally.x - 12), Math.round(run.ally.y + 6), Math.round(24 * clamp(run.ally.hp / run.ally.maxHp, 0, 1)), 4);
        ctx.fillStyle = "rgba(106,208,255,0.95)";
        ctx.font = "bold 11px Trebuchet MS, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("ALLY", run.ally.x, run.ally.y + 18);
      });
    }
    (run.cpuMates || []).forEach(function (cm) {
      if (!cm || cm.hp <= 0) return;
      enqueue(cm.y, 2, function () {
        var flash = cm.invuln > 0 && Math.floor(cm.invuln / ((D.PLAYER && D.PLAYER.invulnFlash) || 0.1)) % 2 === 0;
        if (D.sprites && D.sprites.drawPartner) {
          D.sprites.drawPartner(ctx, cm.form, cm.x, cm.y, cm.facing || 1, 1, run.time, flash, false, cm.moving);
        }
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(Math.round(cm.x - 12), Math.round(cm.y + 6), 24, 4);
        ctx.fillStyle = cm.color || "#e060b0";
        ctx.fillRect(Math.round(cm.x - 12), Math.round(cm.y + 6), Math.round(24 * clamp(cm.hp / cm.maxHp, 0, 1)), 4);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.font = "bold 11px Trebuchet MS, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(cm.name || formNameSafe(cm.form), cm.x, cm.y + 18);
      });
    });
    /* Other players' keepers and partners (online). */
    (run.others || []).forEach(function (o) {
      if (!o || o.form == null) return;
      var info = (D.online && D.online.playerInfo && D.online.playerInfo(o.id)) || {};
      var col = info.color || "#6ad0ff";
      if (D.sprites && D.sprites.preloadSpecies && !seenEnemyTypes["o:" + o.form]) { seenEnemyTypes["o:" + o.form] = true; D.sprites.preloadSpecies(o.form, true); }
      enqueue(o.my, 2, function () {
        var mFlash = o.budInvuln > 0 && Math.floor(o.budInvuln / D.PLAYER.invulnFlash) % 2 === 0;
        if (isEggForm(o.form) && D.sprites.drawEgg) {
          D.sprites.drawEgg(ctx, (D.SPECIES[o.form] && D.SPECIES[o.form].eggFrame) || "egg_08", o.mx, o.my, run.time + 0.37, false, (o.hatchLeft || 0) < 6);
        } else if (D.sprites.drawPartner) {
          if (o.burstForm) drawBurstAura(ctx, o.mx, o.my, o.burstForm, o.burstStyle, run.time);
          if (o.shiny) D.sprites.setShiny(true);
          var oLift = leapLift(o.id);
          var oWorn = info && info.prof && info.prof.wr && D.store && D.store.validAll && !(o.faint > 0) ? D.store.validAll(info.prof.wr) : null, oWo = { moving: !!o.budMoving, form: o.burstForm || o.form };   /* a friend's wear */
          if (oWorn && D.wear) D.wear.before(ctx, oWorn, "p" + o.id, run.time, oWo);
          oozeDraw("p" + o.id, o.mx, o.my - oLift, function () { D.sprites.drawPartner(ctx, o.burstForm || o.form, o.mx, o.my - oLift, o.mfacing || 1, o.faint > 0 ? 0.9 : 1, run.time, mFlash, false, o.budMoving && !(o.faint > 0)); });
          var oHat = oWorn && oWorn.head, oAn = oWorn && D.sprites.lastHatAnchor ? D.sprites.lastHatAnchor(o.mx, o.my - oLift) : null;
          if (D.groundFx && !(o.faint > 0)) { var obAn = oAn || (D.sprites.lastHatAnchor ? D.sprites.lastHatAnchor(o.mx, o.my - oLift) : null); if (obAn) D.groundFx.drawBelly(ctx, "p" + o.id, obAn); }
          if (oWorn && D.wear && oAn) D.wear.after(ctx, oWorn, "p" + o.id, oAn, run.time, oWo);
          if (oHat && !(D.wear && D.wear.has(oHat)) && D.hats && oAn) D.hats.draw(ctx, oHat, "p" + o.id, oAn, run.time);
          if (o.stb && !(o.faint > 0)) drawEnemyStatus({ x: o.mx, y: o.my - oLift, radius: Math.max(10, ((D.SPECIES[o.form] || {}).radius || 14) * 1.2), st: o.stb, _id: 11 }, o.mx - 14, o.my - oLift - 46);
          D.sprites.setShiny(false);
          ctx.fillStyle = "rgba(0,0,0,0.55)";
          ctx.fillRect(Math.round(o.mx - 12), Math.round(o.my + 6), 24, 4);
          ctx.fillStyle = col;
          ctx.fillRect(Math.round(o.mx - 12), Math.round(o.my + 6), Math.round(24 * clamp((o.hp || 0) / (o.maxHp || 1), 0, 1)), 4);
          if (pvpFoe(o)) drawPvpMark(o);
          if (o.bounty) drawBounty(o);
          if (o.wanted) drawWanted(o);
        }
        if (o.faint > 0 || o.downed) {
          ctx.fillStyle = "rgba(192,160,255,0.9)";
          ctx.font = "bold 11px Trebuchet MS, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(o.downed ? "DOWN" : "FAINTED", o.mx, o.my + 20);
        }
      });
      if (o.hasKeeper === false) return;
      enqueue(o.y, 2, function () {
        var tFlash = o.keeperInvuln > 0 && Math.floor(o.keeperInvuln / D.PLAYER.invulnFlash) % 2 === 0;
        ctx.save();
        ctx.restore();
        if (o.pvpFlag) drawPvpFlag(Math.round(o.x), Math.round(o.y - 66));
        /* their profile name under them (drawn over grass and all: drawNameTags) */
        nameTags.push({ x: o.x, y: o.y, label: info.name || "Slime", col: col });
      });
    });
    if (run.merchant) {
      enqueue(run.merchant.y, 2, function () {
        /* Old Glop stands at 5/6 of the keeper's height on the field. */
        var mForm = run.merchant.form || "oldglop";
        var mTargetH = Math.round(56 * ((D.SHOP && D.SHOP.merchantHeightRatio) || 5 / 6));
        var mNativeH = (D.sprites.visualHeight && D.sprites.visualHeight(mForm)) || mTargetH;
        var mMul = mNativeH > 0 ? mTargetH / mNativeH : 1;
        if (D.sprites.drawPartner) {
          ctx.save();
          ctx.translate(Math.round(run.merchant.x), Math.round(run.merchant.y));
          ctx.scale(mMul, mMul);
          D.sprites.drawPartner(ctx, mForm, 0, 0, 1, 1, run.time, false, false, false);
          ctx.restore();
        }
        ctx.fillStyle = "rgba(255,224,128,0.95)";
        ctx.font = "bold 13px Trebuchet MS, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SHOP", run.merchant.x, run.merchant.y - mTargetH - 12);
        if (merchantInRange()) ctx.fillText("Q / tap Shop", run.merchant.x, run.merchant.y - mTargetH + 2);
      });
    }
    actors.sort(function (a, b) { return a.y === b.y ? a.z - b.z : a.y - b.y; });
    for (i = 0; i < actors.length; i++) actors[i].draw();
    if (D.groundFx) D.groundFx.drawOver(ctx);
    drawLeaves();
    drawBiomeMotes();
    if (run.captureFx) {
      var cf = run.captureFx;
      var u = 1 - Math.max(0, Math.min(cf.t, 0.85)) / 0.85;
      ctx.save();
      ctx.globalAlpha = 1 - u;
      ctx.strokeStyle = cf.ok ? "#6ad0ff" : "#ff8080";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cf.x, cf.y, 18 + u * 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = cf.ok ? "rgba(106,208,255,0.45)" : "rgba(255,128,128,0.45)";
      ctx.beginPath();
      ctx.arc(cf.x, cf.y, 8 + u * 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = cf.ok ? "#6ad0ff" : "#ff8080";
      ctx.font = "bold 16px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(cf.ok ? "CAPTURED!" : "BROKE FREE!", cf.x, cf.y - 62);
      ctx.restore();
    }
    drawMagnetRing();
    drawFocusMarker();
    drawGoMarker();
    drawStrikeMarker();
    drawAim();
    for (i = 0; i < particles.length; i++) pDraw(particles[i]);
    if (D.attackFx) D.attackFx.draw(ctx);
    drawFoeShots();
    drawArcs();
    drawBolts();
    drawLevelFx();
    if (D.hitFx) D.hitFx.draw(ctx);
    drawNameTags();
    drawDownTimers();
    drawChoosingShields();
    drawVsAim();
    for (i = 0; i < floats.length; i++) {
      var f = floats[i];
      var pop = 1 + Math.sin(Math.min(1, f.pop / 0.12) * Math.PI) * 0.28;
      ctx.globalAlpha = clamp(f.life / 0.25, 0, 1);
      ctx.fillStyle = f.color;
      ctx.font = "bold " + Math.round(14 * pop) + "px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(10,8,20,0.7)";
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }
    drawBubbles();                                   /* speech bubbles above everything in the world */
    ctx.restore();
    if (run && state !== "title") drawSeasonFx();
    if (run && run.nest && state !== "title") drawNestArrow();
    if (D.weather && run && run.weather && state === "playing") {
      D.weather.draw(ctx, viewW, viewH, run, time, reducedFx);
    }
    if (D.hitFx && run && state !== "title") D.hitFx.drawScreen(ctx, viewW, viewH);
    if (D.sprites.drawVignette) D.sprites.drawVignette(ctx, viewW, viewH, !!(run && run.desperation && state !== "title"), time);
    if (evoFlash > 0) {
      ctx.fillStyle = "rgba(255,248,220," + (evoFlash * 0.65).toFixed(3) + ")";
      ctx.fillRect(0, 0, viewW, viewH);
    }
    } finally {
      if (glr && glr.ok && !glr.lost) glr.endFrame();
    }
  }

  function pDraw(p) {
    var a = clamp(p.life / p.max, 0, 1);
    ctx.save();
    if (p.additive && !reducedFx) ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    if (p.type === "ripple") {
      ctx.globalAlpha = a * 0.75; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size, p.size * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (p.type === "ring") {
      ctx.globalAlpha = a * 0.7;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.type === "glow" || p.type === "trail") {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      var s = Math.max(2, Math.round(p.size));
      ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
    }
    ctx.restore();
  }

  function setBar(node, ratio, pulse, low) {
    if (!node) return;
    var i = node.querySelector("i");
    if (i) i.style.width = (clamp(ratio, 0, 1) * 100).toFixed(1) + "%";
    node.classList.toggle("is-pulse", !!pulse);
    node.classList.toggle("is-low", !!low);
  }

  function setHpReadout(numId, bar, cur, max, critical) {
    var n = $(numId);
    var c = Math.max(0, Math.round(cur || 0));
    var m = Math.max(0, Math.round(max || 0));
    if (n) n.textContent = c + "/" + m;
    if (bar) bar.classList.toggle("is-critical", !!critical);
  }

  function updateHudRevive() {
    var prompt = $("revive-prompt");
    var fill = $("revive-bar-fill");
    var label = $("revive-label");
    var btn = $("btn-revive");
    var R = D.partyRules;
    var held = D.input && D.input.isInteractHeld && D.input.isInteractHeld();
    var ctx = partyCtx();
    var eligible = false, text = "Hold to revive", progress = 0;
    if (run && R && state === "playing") {
      var reviver = { id: "local", x: run.x, y: run.y, mx: run.mx, my: run.my, keeperHp: run.keeperHp, keeperMaxHp: run.keeperMaxHp, hp: run.hp, maxHp: run.maxHp, faint: run.faint, downed: run.downed, hasKeeper: true, form: run.form, ref: run };
      if (R.soloSelfReviveEligible(reviver, ctx, D)) {
        eligible = true;
        text = "Hold to revive";
      } else if (R.isPartyMode(ctx)) {
        var tgt = R.pickTeammateTarget(reviver, ctx, D);
        if (tgt && R.teammateReviveEligible(reviver, tgt, ctx, D)) {
          eligible = true;
          text = "Hold to revive " + ((tgt.ref && tgt.ref.name) || tgt.form || "teammate");
        }
      }
      if (run.reviveHold && run.reviveHold.t != null) {
        var need = (R.cfg({ data: D }).hold) || 3;
        progress = Math.min(1, (run.reviveHold.t || 0) / need);
      } else if (reviveUi && reviveUi.progress) progress = reviveUi.progress;
      if (reviveUi && reviveUi.prompt) text = reviveUi.prompt;
      /* Online: pick a downed friend back up (the host counts the hold). */
      var netRev = online() && online().reviveUi && online().reviveUi();
      if (netRev) { eligible = true; text = netRev.text; progress = netRev.progress; }
    }
    if (/^Hold to revive/.test(text)) text = holdReviveTxt(text.replace(/^Hold to revive\s*/, ""));
    if (D.input && D.input.setReviveHoldEligible) D.input.setReviveHoldEligible(eligible);
    if (prompt) {
      prompt.hidden = !eligible;
      if (label) label.textContent = text;
      if (fill) fill.style.width = (progress * 100).toFixed(1) + "%";
    }
    if (btn) {
      var touch = D.input && (D.input.touchMode || (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0));
      btn.hidden = !(eligible && touch);
    }
  }

  /* ---------- Seasons ---------- */
  var seasonFlash = 0;
  function seasonTime() {
    if (!run) return 0;
    if (missionAuth && missionAuth.sim) return missionAuth.sim.time || 0;
    return run.time || 0;
  }
  function updateSeason() {
    if (!run || !D.seasons) return null;
    var si = D.seasons.info(seasonTime());
    if (D.world && D.world.setSeason) D.world.setSeason(si.id);
    if (D.world && D.world.setTime) D.world.setTime(seasonTime());
    if (run.seasonIdx == null) {
      run.seasonIdx = si.index;
    } else if (si.index !== run.seasonIdx) {
      run.seasonIdx = si.index;
      seasonFlash = 1;
      showNoticeToast("Year " + si.year + " — " + si.label + "! Enemies grow stronger" + (si.id === "winter" ? " · the rivers are freezing over" : (si.id === "spring" && si.index > 0 ? " · the ice is breaking up" : "")), "is-season is-" + si.id);
      sfx("level");
      if (el.hudSeason) {
        el.hudSeason.classList.remove("is-new");
        void el.hudSeason.offsetWidth;
        el.hudSeason.classList.add("is-new");
      }
    }
    if (el.hudSeason) {
      if (el.hudSeason.dataset.season !== si.id) el.hudSeason.dataset.season = si.id;
      if (el.hudSeasonYear) el.hudSeasonYear.textContent = "Year " + si.year;
      var dnow = D.seasons.dayInfo ? D.seasons.dayInfo(seasonTime()) : null;
      if (el.hudSeasonName) el.hudSeasonName.textContent = si.label + (dnow && dnow.id !== "day" ? " \u00b7 " + dnow.label : "");
      if (dnow && el.hudSeason.dataset.day !== dnow.id) el.hudSeason.dataset.day = dnow.id;
      if (dnow && state === "playing") {
        if (dnow.id === "night" && !run.nightOn) { run.nightOn = true; if (!isEggForm(run.form)) { showNoticeToast("Night falls. Wild slimes grow restless: faster, and quicker to notice you.", "is-night"); noticeToastTimer = 4; } }
        else if (dnow.id !== "night" && run.nightOn) { run.nightOn = false; showNoticeToast("Daybreak.", "is-dawn"); noticeToastTimer = 2.5; }
      }
      el.hudSeason.style.setProperty("--season-progress", (si.progress * 100).toFixed(1) + "%");
      el.hudSeason.title = si.label + " ends in " + formatTime(si.left);
    }
    return si;
  }
  /* Day and night (seasons.js dayInfo): a warm wash at dusk, a deep blue
   * one after dark, a pale one at dawn. After dark the hologram, the
   * partner and anything burning throw a little light of their own. */
  function toScreen(x, y) {
    var z = camZoom();
    return { x: (x - camX) * z + viewW / 2, y: (y - camY) * z + viewH / 2, z: z };
  }
  /* A soft pool of light. It used to be 4-8 stacked translucent ellipses per light, painted
   * every frame; with a field of burning grass at night that was a lot of overdraw. Now each
   * colour is baked once into a small radial-gradient sprite (uploaded once, Nov 21) and a
   * light is a single quad. Same look: bright core to about a fifth, fading to the edge. */
  var glowSprites = {};
  function glowSprite(col) {
    var c = glowSprites[col], g, gr;
    if (c) return c;
    c = document.createElement("canvas"); c.width = c.height = 64;
    g = c.getContext("2d");
    gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, col); gr.addColorStop(0.22, col);
    gr.addColorStop(0.6, D.seasons && D.seasons.rgba ? D.seasons.rgba(g, col, 0.45) : col);
    gr.addColorStop(1, D.seasons && D.seasons.rgba ? D.seasons.rgba(g, col, 0) : "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (glowSprites[col] = c);
  }
  function glow(x, y, r, col, a) {
    var p = toScreen(x, y), rr = r * p.z;
    if (p.x + rr < 0 || p.x - rr > viewW || p.y + rr < 0 || p.y - rr > viewH) return;
    ctx.globalAlpha = Math.min(1, a * 0.8);
    ctx.drawImage(glowSprite(col), p.x - rr, p.y - rr * 0.8, rr * 2, rr * 1.6);
  }
  /* under: washes to lay first (the season's grade), stacked with dusk / dawn / night into one pass */
  var worldShake = [0, 0];
  function drawDayNight(under) {
    if (!D.seasons.dayInfo) return;
    var d = D.seasons.dayInfo(seasonTime()), i, q, fl, wash = (under || []).slice();
    ctx.save();
    ctx.globalAlpha = 1;
    if (d.dusk > 0.01) wash.push(["#ff7a2a", 0.14 * d.dusk]);
    if (d.dawn > 0.01) wash.push(["#ffb4c8", 0.10 * d.dawn]);
    if (d.dark > 0.01) wash.push(["#050a2a", 0.46 * d.dark]);
    if (D.seasons.tintStack) D.seasons.tintStack(ctx, viewW, viewH, wash);
    else for (i = 0; i < wash.length; i++) { ctx.fillStyle = D.seasons.rgba(ctx, wash[i][0], wash[i][1]); ctx.fillRect(0, 0, viewW, viewH); }
    /* 17z33: emotes and pings (emotes.js), bright at night too */
    if (D.emotes) { ctx.save(); applyWorldCamera(ctx, camX, camY, worldShake[0], worldShake[1]); D.emotes.drawWorld(ctx, run, run.time || 0); ctx.restore(); }
    /* and the bright moves (fire, holy, lightning, ice) light the night the same way (17z33) */
    if (D.attackFx && D.attackFx.drawLights) {
      ctx.save(); applyWorldCamera(ctx, camX, camY, worldShake[0], worldShake[1]);
      D.attackFx.drawLights(ctx, d.dark || 0);
      ctx.restore();
    }
    if (d.dark > 0.01) {
      if (!reducedFx) {
        ctx.globalCompositeOperation = "lighter";
        ctx.imageSmoothingEnabled = true;
        glow(run.x, run.y - 22, 120, "#2a6a8a", 0.5 * d.dark);
        if (!run.faint) glow(run.mx, run.my - 14, 95, "#6a5030", 0.45 * d.dark);
        /* the nearest dozen fires light the dark; past that more glow adds nothing you'd see */
        var lit = 0;
        for (i = 0; i < patches.length && lit < 12; i++) {
          q = patches[i]; if (q.kind !== "fire") continue;
          if (Math.abs(q.x - camX) > viewW || Math.abs(q.y - camY) > viewH) continue;
          fl = 0.8 + Math.sin(run.time * 11 + q.id) * 0.2;
          glow(q.x, q.y - 6, q.r * 2.4, "#a84a10", 0.6 * d.dark * fl * Math.min(1, q.t / 0.6));
          lit++;
        }
      }
    }
    ctx.restore();
    if (skyFlash > 0) {
      ctx.save(); ctx.globalAlpha = 1;
      ctx.fillStyle = D.seasons.rgba(ctx, "#e6f0ff", 0.55 * skyFlash);
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }
  /* which piece of music fits this moment (audio.js) */
  var musicBossT = 0, musicBiome = { cur: null, want: null, t: 0 };
  function tickMusic(dt) {
    if (!D.audio) return;
    var sc = null, amb = 0, i, e, big = false, t, wid, si, dn;
    if (!run) musicBiome.cur = null;
    if (state === "title" || state === "keeper" || state === "setup" || state === "egg" || state === "lobby" || state === "join" || state === "cosmetics" || state === "lab") sc = state === "title" ? "title" : "town";
    else if (state === "brawl") sc = "boss";
    else if (state === "shop") sc = "town";
    else if (state === "gameover") sc = "rest";
    else if (!run) sc = null;
    else {
      for (i = 0; i < enemies.length; i++) { e = enemies[i]; if (!e.dead && (e.boss || e.emperor || (e.lord && e.hp < e.maxHp))) { big = true; break; } }
      if (big) musicBossT = 3; else if (musicBossT > 0) musicBossT -= dt;
      t = seasonTime();
      wid = run.weather && D.weather ? D.weather.canonicalId(run.weather.id) : "clear";
      /* 17z33 (Isaac): each biome its own music, picked from where you stand; a border has to be crossed for
       * a few seconds before the music changes, so walking along one doesn't flip it back and forth */
      dn = D.seasons && D.seasons.dayInfo ? D.seasons.dayInfo(t) : { dark: 0 };
      si = D.world && D.world.biomeAt ? D.world.biomeAt(run.x, run.y) : null;
      si = si && typeof si === "object" ? si.id : si;
      if (si && si !== musicBiome.want) { musicBiome.want = si; musicBiome.t = 0; }
      musicBiome.t += dt || 0;
      if (!musicBiome.cur || (musicBiome.want !== musicBiome.cur && musicBiome.t > 4)) musicBiome.cur = musicBiome.want;
      if (musicBossT > 0) sc = "boss";
      else if (run.mode === "siege") sc = "siege";
      else if (D.biomeInfoOff && D.biomeInfoOff()) sc = "boss";
      else if (wid === "eclipse") sc = "eclipse";
      else if (musicBiome.cur && D.audio.TRACKS[musicBiome.cur]) sc = musicBiome.cur + (dn.dark > 0.5 && D.audio.TRACKS[musicBiome.cur].night ? "_night" : "");
      else sc = "plains" + (dn.dark > 0.5 ? "_night" : "");
      if (D.weather && D.weather.wetness && run.weather) amb = D.weather.wetness(run);
    }
    D.audio.setScene(sc);
    D.audio.setAmbience("rain", state === "playing" || state === "paused" || state === "levelup" ? amb : 0);
  }
  /* 17z33: each biome has a mood: a light colour wash and, for the dark or hot places, a soft vignette.
   * It is sampled from the biomes across the screen and eased in over a couple of seconds, so walking
   * over a border fades from one to the next. Kept light so water, lava and paths keep their contrast. */
  var BIOME_MOOD = {
    plains:  { wash: ["#fff2c8", 0.035], vig: ["#0a1404", 0.10] },
    forest:  { wash: ["#1e6a38", 0.07], vig: ["#021208", 0.24] },
    swamp:   { wash: ["#6a8a2a", 0.09], vig: ["#060e02", 0.26] },
    desert:  { wash: ["#ffcc70", 0.08], vig: ["#3a2000", 0.10] },
    snow:    { wash: ["#a8d8ff", 0.08], vig: ["#0a1a3a", 0.10] },
    volcano: { wash: ["#ff5014", 0.09], vig: ["#2a0400", 0.34] },
    circuit: { wash: ["#20d8ff", 0.06], vig: ["#000c14", 0.22] },
    glitch:  { wash: ["#6a1aa8", 0.10], vig: ["#06000f", 0.36] }
  };
  var mood = { r: 0, g: 0, b: 0, a: 0, vr: 0, vg: 0, vb: 0, va: 0 }, vigCv = null;
  function hexTo(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function tickMood(dt) {
    var span = camSpan(), n = 0, t = { r: 0, g: 0, b: 0, a: 0, vr: 0, vg: 0, vb: 0, va: 0 }, i, j, b, m, c, k;
    if (!D.world.biomeAt) return;
    for (j = -1; j <= 1; j++) for (i = -2; i <= 2; i++) {
      b = D.world.biomeAt(camX + i * span.w * 0.22, camY + j * span.h * 0.3);
      m = b && BIOME_MOOD[b.id]; n++;
      if (!m) continue;
      c = hexTo(m.wash[0]); t.r += c[0] * m.wash[1]; t.g += c[1] * m.wash[1]; t.b += c[2] * m.wash[1]; t.a += m.wash[1];
      c = hexTo(m.vig[0]); t.vr += c[0] * m.vig[1]; t.vg += c[1] * m.vig[1]; t.vb += c[2] * m.vig[1]; t.va += m.vig[1];
    }
    /* premultiplied: colour sums carry their own weight, so a half-forest screen gets half the green */
    k = dt > 0 ? Math.min(1, dt * 0.8) : 1;
    if (!mood.init) { k = 1; mood.init = true; }
    ["r", "g", "b", "a", "vr", "vg", "vb", "va"].forEach(function (f) { mood[f] += (t[f] / n - mood[f]) * k; });
  }
  function moodWash() {
    if (mood.a < 0.003) return null;
    return ["#" + [mood.r, mood.g, mood.b].map(function (v) { v = Math.max(0, Math.min(255, Math.round(v / mood.a))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""), mood.a];
  }
  function drawBiomeShade() {   /* tinted on top of the plain vignette (sprites.drawVignette) */
    if (mood.va < 0.01 || reducedFx) return;
    if (!vigCv) {
      vigCv = document.createElement("canvas"); vigCv.width = vigCv.height = 128;
      var g = vigCv.getContext("2d"), gr = g.createRadialGradient(64, 64, 26, 64, 64, 92);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,1)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
    /* the sprite is white; tint it by drawing it as a mask over a fill is costly, so bake one per colour step */
    var col = [mood.vr / mood.va, mood.vg / mood.va, mood.vb / mood.va].map(function (v) { return Math.round(v / 8) * 8; }), key = col.join(","), cv = vigTints[key];
    if (!cv) {
      cv = document.createElement("canvas"); cv.width = cv.height = 128;
      var g2 = cv.getContext("2d");
      g2.drawImage(vigCv, 0, 0); g2.globalCompositeOperation = "source-in";
      g2.fillStyle = "rgb(" + key + ")"; g2.fillRect(0, 0, 128, 128);
      vigTints[key] = cv;
      if (Object.keys(vigTints).length > 40) vigTints = {};
    }
    ctx.save();
    ctx.globalAlpha = Math.min(0.5, mood.va);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(cv, -viewW * 0.04, -viewH * 0.04, viewW * 1.08, viewH * 1.08);
    ctx.restore();
  }
  var vigTints = {};
  var ambientLast = 0;
  function drawSeasonFx() {
    if (!run || !D.seasons || !D.world) return;
    var now = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
    var realDt = ambientLast ? Math.min(0.25, now - ambientLast) : 0;
    var dt = Math.min(0.05, realDt);
    ambientLast = now;
    if (state !== "playing") dt = 0;
    var sid = D.world.season;
    var grade = D.seasons.gradeOf ? D.seasons.gradeOf(sid) : null, under = [], mw;
    if (!D.seasons.tintStack) D.seasons.drawGrade(ctx, viewW, viewH, sid);
    tickMood(realDt);
    mw = moodWash();
    if (D.seasons.tintStack && grade) under.push(grade);
    if (D.seasons.tintStack && mw) under.push(mw);
    drawBiomeShade();
    drawDayNight(under.length ? under : null);
    D.seasons.drawAmbient(ctx, viewW, viewH, sid, dt, reducedFx);
    if (seasonFlash > 0) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = D.seasons.rgba(ctx, "#ffffff", seasonFlash * 0.55);
      ctx.fillRect(0, 0, viewW, viewH);
      seasonFlash = Math.max(0, seasonFlash - realDt * 1.2);
    }
  }

  /* ---------- Minimap ---------- */
  var MINI = {
    range: 1050,          /* world px from the keeper to the map edge */
    every: 0.066,
    last: 0,
    matCache: {},
    matCount: 0,
    terrain: null,
    tCenter: null,
    tSeason: null,
    events: {}
  };
  var MINI_GROUND = {
    spring: ["#4f8a3a", "#8a6840", "#2a8a98", "#6e8a4c"],
    summer: ["#6f9a3a", "#a08050", "#2aa0b0", "#8a9a50"],
    fall:   ["#a8702c", "#7a5434", "#2a6a78", "#b0783a"],
    winter: ["#dfe9ef", "#a9b4bd", "#9fd0e2", "#f0f6fa"]
  };
  function miniMat(tx, ty) {
    var k = tx + "," + ty;
    var v = MINI.matCache[k];
    if (v !== undefined) return v;
    v = (D.world && D.world.materialAt) ? D.world.materialAt(tx, ty) : 0;
    if (MINI.matCount > 60000) { MINI.matCache = {}; MINI.matCount = 0; }
    MINI.matCache[k] = v;
    MINI.matCount += 1;
    return v;
  }
  /* 17z33 (perf): the patch is built MINI_PAD tiles bigger all round and kept until you've walked that far
   * (it was rebuilt, ~2,800 tile lookups, every time you crossed one tile). Returns the canvas; MINI.tCx/tCy
   * is the tile at its centre */
  var MINI_PAD = 10, miniHex = {};
  function hex3(h) { var v = miniHex[h]; if (!v) v = miniHex[h] = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; return v; }
  function miniTerrain(ctrTx, ctrTy, halfTiles, season) {
    var tv = D.world.territoryVersion ? D.world.territoryVersion() : 0;
    if (MINI.terrain && MINI.tSeason === season && MINI.tTerr === tv && MINI.tHalf === halfTiles &&
        Math.abs(ctrTx - MINI.tCx) <= MINI_PAD && Math.abs(ctrTy - MINI.tCy) <= MINI_PAD) return MINI.terrain;
    MINI.tTerr = tv; MINI.tHalf = halfTiles; MINI.tCx = ctrTx; MINI.tCy = ctrTy;
    halfTiles += MINI_PAD;
    var size = halfTiles * 2 + 1;
    var c = MINI.terrain || document.createElement("canvas");
    if (c.width !== size) { c.width = size; c.height = size; }
    var g = c.getContext("2d");
    var img = g.createImageData(size, size);
    var pal = MINI_GROUND[season] || MINI_GROUND.spring;
    var rgb = pal.map(hex3);
    var x, y, m, col, i, bid, bcol, BD = D.biomes && D.biomes.DEFS;
    for (y = 0; y < size; y++) {
      for (x = 0; x < size; x++) {
        m = miniMat(ctrTx - halfTiles + x, ctrTy - halfTiles + y);
        col = rgb[m] || rgb[0];
        /* each biome has its own colours on the map; the green ones still follow the season */
        bid = D.world.biomeIdAt ? D.world.biomeIdAt(ctrTx - halfTiles + x, ctrTy - halfTiles + y) : "plains";
        if (bid !== "plains" && BD && BD[bid] && !(BD[bid].seasonal && season === "winter")) {
          bcol = BD[bid].mini[m] || BD[bid].mini[0];
          col = hex3(bcol);
        }
        i = (y * size + x) * 4;
        img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    MINI.terrain = c;
    MINI.tSeason = season;
    return c;
  }
  function drawMinimap(force) {
    var cv = el.minimap;
    if (!cv || !run) return;
    var now = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
    if (!force && now - MINI.last < MINI.every) return;
    MINI.last = now;
    var g = cv.getContext("2d");
    var W = cv.width, H = cv.height, cxm = W / 2, cym = H / 2;
    var R = MINI.range, k = (W / 2) / R;
    var ox = run.x, oy = run.y;
    var TILE = (D.sprites && D.sprites.TILE) || 48;
    var season = (D.world && D.world.season) || "spring";
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, W, H);
    /* Terrain: one pixel per tile, scaled up and offset for smooth scroll. */
    var halfTiles = Math.ceil(R / TILE) + 1;
    var ctrTx = Math.floor(ox / TILE), ctrTy = Math.floor(oy / TILE);
    var terr = miniTerrain(ctrTx, ctrTy, halfTiles, season);
    var tpx = TILE * k, th = halfTiles + MINI_PAD;
    var tx0 = cxm + ((MINI.tCx - th) * TILE - ox) * k;
    var ty0 = cym + ((MINI.tCy - th) * TILE - oy) * k;
    g.globalAlpha = 0.9;
    g.drawImage(terr, Math.round(tx0), Math.round(ty0), Math.round(terr.width * tpx), Math.round(terr.height * tpx));
    g.globalAlpha = 1;
    /* View rectangle */
    var span = camSpan();
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 1;
    g.strokeRect(Math.round(cxm + (camX - span.w / 2 - ox) * k) + 0.5, Math.round(cym + (camY - span.h / 2 - oy) * k) + 0.5, Math.round(span.w * k), Math.round(span.h * k));

    function pos(x, y) { return { x: cxm + (x - ox) * k, y: cym + (y - oy) * k }; }
    function inside(p, m) { return p.x >= m && p.y >= m && p.x <= W - m && p.y <= H - m; }
    function edge(p, m) {
      /* Clamp an off-map marker onto the border along its bearing. */
      var dx = p.x - cxm, dy = p.y - cym;
      var s = Math.max(Math.abs(dx) / (cxm - m), Math.abs(dy) / (cym - m), 1);
      return { x: cxm + dx / s, y: cym + dy / s, clamped: s > 1 };
    }
    function dot(p, r, col, ring) {
      g.fillStyle = col;
      g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
      if (ring) { g.strokeStyle = ring; g.lineWidth = 1.5; g.stroke(); }
    }
    function diamond(p, r, col, ring) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(p.x, p.y - r); g.lineTo(p.x + r, p.y); g.lineTo(p.x, p.y + r); g.lineTo(p.x - r, p.y);
      g.closePath(); g.fill();
      if (ring) { g.strokeStyle = ring; g.lineWidth = 1.5; g.stroke(); }
    }
    function square(p, r, col, ring) {
      g.fillStyle = col;
      g.fillRect(Math.round(p.x - r), Math.round(p.y - r), r * 2, r * 2);
      if (ring) { g.strokeStyle = ring; g.lineWidth = 1.5; g.strokeRect(Math.round(p.x - r) + 0.5, Math.round(p.y - r) + 0.5, r * 2 - 1, r * 2 - 1); }
    }
    var pulse = 0.5 + 0.5 * Math.sin(now * 6);
    var i, p, e, o, def, big = [];

    /* Regular enemies: faint red specks. */
    g.fillStyle = "rgba(255,90,90,0.7)";
    for (i = 0; i < enemies.length; i++) {
      e = enemies[i];
      if (!e || e.dead) continue;
      def = D.ENEMIES[e.type];
      if (e.emperor || e.crown || e.boss || (def && def.boss)) { big.push(e); continue; }
      p = pos(e.x, e.y);
      if (inside(p, 1)) g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
    }
    /* Drops */
    for (i = 0; i < orbs.length; i++) {
      o = orbs[i];
      if (o.kind === "xp" || o.kind === "bits") continue;
      p = pos(o.x, o.y);
      if (!inside(p, 2)) continue;
      if (o.kind === "heal") square(p, 2, "#7cf0c0");
      else square(p, 2, "#ffb0e0");
    }
    /* Custom events (D.minimap.mark) */
    var id, ev;
    for (id in MINI.events) {
      if (!Object.prototype.hasOwnProperty.call(MINI.events, id)) continue;
      ev = MINI.events[id];
      p = edge(pos(ev.x, ev.y), 6);
      g.globalAlpha = p.clamped ? 0.75 + 0.25 * pulse : 1;
      diamond(p, 5, ev.color || "#c080ff", "#1a1024");
      g.globalAlpha = 1;
    }
    /* Old Glop's shop */
    if (run.merchant) {
      p = edge(pos(run.merchant.x, run.merchant.y), 6);
      square(p, 4, "#ffd040", "#3a2400");
      g.fillStyle = "#3a2400"; g.font = "bold 8px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("$", p.x, p.y + 0.5);
    }
    /* Teammates: CPU mates, captured ally, other keepers */
    var mates = (run.cpuMates || []).slice();
    if (run.ally && run.ally.hp > 0) mates.push(run.ally);
    for (i = 0; i < mates.length; i++) {
      if (!mates[i] || mates[i].x == null) continue;
      p = edge(pos(mates[i].x, mates[i].y), 5);
      dot(p, 3.5, mates[i].color || "#6ad0ff", "#0a1420");
    }
    var others = run.others || [];
    for (i = 0; i < others.length; i++) {
      if (others[i].x == null) continue;
      p = edge(pos(others[i].x, others[i].y), 5);
      if (others[i].wanted) { g.globalAlpha = 0.6 + 0.4 * pulse; dot(p, 6 + pulse, "#ff5a3a", "#ffe14a"); g.globalAlpha = 1; }
      dot(p, 4, "#6ad0ff", "#ffffff");
    }
    /* nemeses: a big pulsing mark in their colour, pinned to the edge when off the map */
    var ni, nm2;
    for (ni = 0; nemList && ni < nemList.length; ni++) {
      nm2 = nemList[ni]; p = edge(pos(nm2[1], nm2[2]), 6);
      g.globalAlpha = 0.7 + 0.3 * pulse; dot(p, 4 + Math.min(3, nm2[3] * 0.5) + pulse, nemCol(nm2[3]), "#140408"); g.globalAlpha = 1;
    }
    /* infected slimes: purple marks, pinned to the edge when off the map */
    var vi, ve;
    for (vi = 0; vi < enemies.length; vi++) {
      ve = enemies[vi]; if (!ve || ve.dead || !ve.plague) continue;
      p = edge(pos(ve.x, ve.y), 5); g.globalAlpha = 0.75 + 0.25 * pulse; dot(p, 3.2, "#b05cff", "#1c0530"); g.globalAlpha = 1;
    }
    /* Egg Sense: the slimes your horde has room for, as yellow marks */
    if (D.items && D.items.fxOn("eggsense") && run.horde && run.horde.slots > run.horde.used) {
      var ei, en2;
      for (ei = 0; ei < enemies.length; ei++) {
        en2 = enemies[ei]; if (!en2 || en2.dead || en2.boss || en2.plague || en2.crown || en2.hd) continue;
        if (hordeCostOf(en2.type) <= run.horde.slots - run.horde.used && hordeRankOf(en2.type) <= hordeRankOf(run.form)) { p = edge(pos(en2.x, en2.y), 4); dot(p, 2.5, "#ffe24a", "#3a2c00"); }
      }
    }
    /* Bosses and Emperors: big, pulsing, pinned to the edge when off-map. */
    for (i = 0; i < big.length; i++) {
      e = big[i];
      p = edge(pos(e.x, e.y), 7);
      g.globalAlpha = 0.7 + 0.3 * pulse;
      if (e.crown) diamond(p, 5 + pulse * 1.5, "#ffd23a", "#ffffff");
      else if (e.emperor) diamond(p, 6 + pulse * 1.5, "#ff9a20", "#ffffff");
      else dot(p, 5 + pulse * 1.5, "#ff3030", "#ffffff");
      g.globalAlpha = 1;
    }
    /* Partner and keeper */
    if (run.mx != null) dot(pos(run.mx, run.my), 3, "#ffd200", "#3a2a00");
    g.save();
    g.translate(cxm, cym);
    var ang = run.aim != null ? run.aim : (run.facing >= 0 ? 0 : Math.PI);
    g.rotate(ang);
    g.fillStyle = "#ffffff";
    g.strokeStyle = "#0a0a14";
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -4); g.lineTo(-2, 0); g.lineTo(-4, 4); g.closePath();
    g.stroke(); g.fill();
    g.restore();
  }
  D.minimap = {
    /* Point-of-interest hook for future events: D.minimap.mark("egg-hunt", { x, y, color }). */
    mark: function (id, opts) { if (id == null || !opts) return; MINI.events[id] = { x: opts.x, y: opts.y, color: opts.color, label: opts.label }; },
    unmark: function (id) { delete MINI.events[id]; },
    clear: function () { MINI.events = {}; },
    redraw: function () { drawMinimap(true); }
  };

  function updateHud() {
    tickTrustHud();
    /* the pause menu's side and war map buttons: not in a mode without the biomes */
    var biOff = D.biomeInfoOff(), pbs = $("btn-side"), pbw = $("btn-warmap");
    if (pbs && pbs.hidden !== biOff) pbs.hidden = biOff;
    if (pbw && pbw.hidden !== biOff) pbw.hidden = biOff;
    tickPvpChip();
    if (run && state !== "title") {
      updateSeason();
      var mmHide = state === "brawl";
      if (el.minimapWrap && el.minimapWrap.hidden !== mmHide) el.minimapWrap.hidden = mmHide;
      if (!mmHide) drawMinimap(false);
    }
    if (!run) return;
    var keeperRatio = run.keeperMaxHp ? run.keeperHp / run.keeperMaxHp : 0;
    var budRatio = run.maxHp ? run.hp / run.maxHp : 0;
    if (el.barKeeper) setBar(el.barKeeper, keeperRatio, !!run.downed, keeperRatio < 0.3 || run.downed);
    setBar(el.barHp, budRatio, run.desperation, budRatio < 0.25 || run.faint > 0);
    setHpReadout("bar-num-keeper", el.barKeeper, run.keeperHp, run.keeperMaxHp, keeperRatio < 0.15 || run.downed);
    setHpReadout("bar-num-hp", el.barHp, run.hp, run.maxHp, budRatio < 0.15 || run.faint > 0);
    setBar(el.barXp, run.xp / run.xpNext, false, false);
    /* hover readouts: exact XP and how far along */
    var jx = Math.floor(run.xp || 0), jn = Math.max(1, Math.ceil(run.xpNext || 1)), jt = "Job XP  " + jx + " / " + jn + "  (" + Math.floor(100 * jx / jn) + "%)";
    var bx = Math.floor(run.keeperXp || 0), bn = Math.max(1, Math.ceil(run.keeperXpNext || 1)), bt = "Base XP  " + bx + " / " + bn + "  (" + Math.floor(100 * bx / bn) + "%)";
    if (el.barXp && el.barXp.parentNode.getAttribute("data-tip") !== jt) el.barXp.parentNode.setAttribute("data-tip", jt);
    if ($("skills-chip") && $("skills-chip").getAttribute("data-tip") !== jt) $("skills-chip").setAttribute("data-tip", jt);
    if ($("stats-chip") && $("stats-chip").getAttribute("data-tip") !== bt) $("stats-chip").setAttribute("data-tip", bt);
    if (el.carryRow) el.carryRow.hidden = true;
    if (el.hudBits) el.hudBits.textContent = (run.bits || 0) + " Drops";
    /* 17z33: Night Siege's wood, always in sight next to your Drops (it was only shown standing at a fence spot) */
    var wch = $("hud-wood");
    if (run.nest && run.nest.fences) {
      if (!wch && el.hudBits) { wch = document.createElement("div"); wch.className = "chip chip-wood chip-goo"; wch.id = "hud-wood"; el.hudBits.parentNode.insertBefore(wch, el.hudBits.nextSibling); }
      if (wch) { wch.hidden = false; var GG = D.SIEGE && D.SIEGE.fence && D.SIEGE.fence.goo, hh = run.nest && run.nest.heat ? (run.nest.heat[missionLocalId] || 0) : 0, wtx = myWood() + " Goo";
        /* Dec 4: how fast it's coming in: quick while you keep knocking dwarves out, a trickle in a lull */
        if (GG && GG.perKill != null) { var gEv = Math.max(GG.min, GG.every - GG.perNight * ((D.modesUi && D.modesUi.siegeState && (D.modesUi.siegeState() || {}).survived) || 0)), gSec = Math.round(gEv / (GG.trickle + GG.perKill * hh)); wtx += " \u00b7 +1/" + gSec + "s"; wch.classList.toggle("is-hot", hh >= 2); } if (wch.textContent !== wtx) wch.textContent = wtx; }
    } else if (wch) wch.hidden = true;
    var capT = captureTarget();
    var capOk = !!(capT && captureEligible(capT, false).ok && chargeReadyFor(capT));
    var catchTxt = catchHudText();
    if (el.btnCapture) {
      el.btnCapture.hidden = !myCatchInReach();
      el.btnCapture.disabled = false;
    }
    if (el.hudCapture) {
      el.hudCapture.hidden = !catchTxt;
      el.hudCapture.textContent = catchTxt;
      el.hudCapture.classList.toggle("is-ready", !!myCatchInReach());
    }
    renderBagRow();
    var clock = { text: formatTime(run.time), overtime: false };
    el.hudTimer.textContent = clock.text;
    el.hudTimer.classList.toggle("is-overtime", !!clock.overtime);
    if (el.hudWeather) {
      var wsnap = run.weather || (D.weather ? D.weather.snapshot(run) : null);
      var wid = wsnap && wsnap.id;
      var showW = !!(state === "playing" && wid && wid !== "clear");
      el.hudWeather.hidden = !showW;
      if (showW) {
        el.hudWeather.textContent = wsnap.label || wid;
        el.hudWeather.classList.toggle("is-eclipse", wid === "eclipse");
        el.hudWeather.classList.toggle("is-clayPlunge", wid === "clayPlunge");
        el.hudWeather.classList.toggle("is-rain", wid === "rain");
        el.hudWeather.classList.toggle("is-storm", wid === "storm");
      }
    }
    updateHudRevive();
    if (el.promptBar && D.input && D.input.applyGlyphs) {
      el.promptBar.hidden = !(state === "playing" || state === "shop" || state === "paused" || state === "brawl" || state === "levelup");
      var sendHint = el.promptBar.querySelector("[data-glyph=\"send\"]"); if (sendHint) sendHint.hidden = !!(run && run.mode === "siege");   /* Dec 5: no horde in Night Siege */
      D.input.applyGlyphs(el.promptBar);
    }
    el.hudLevel.textContent = "Lv " + run.level;
    el.hudKills.textContent = run.kills + " KOs";
    el.hudForm.textContent = D.SPECIES[run.form].name;
    var rules = nextEvoRules();
    var good = null, i;
    if (isEggForm(run.form)) {
      var left = Math.max(0, run.hatchLeft || 0);
      var frac = run.hatchMax ? 1 - (left / run.hatchMax) : 0;
      el.evoStrip.innerHTML = "<b>Hatching</b> — " + left.toFixed(1) + "s  ·  " + (left > ((D.HATCH && D.HATCH.enemyLead) || 1) ? "all quiet… for now" : "here they come!");
      el.evoStrip.classList.toggle("is-ready", frac >= 0.8 || left <= 3);
    } else if (!debug) {
      /* Evolutions are secret: no "Next" hint, no requirements. */
      if (el.evoStrip.innerHTML) el.evoStrip.innerHTML = "";
      el.evoStrip.classList.remove("is-ready");
    } else {
    good = D.closestBranch ? D.closestBranch(run.form, evoStats()) : null;
    if (!good && rules.length) {
      for (i = 0; i < rules.length; i++) if (rules[i].kind !== "neglect" && rules[i].kind !== "fallback") { good = rules[i]; break; }
    }
    if (!good) {
      el.evoStrip.innerHTML = "<b>Emperor form reached.</b> Keep fighting!";
      el.evoStrip.classList.remove("is-ready");
    } else {
      var st = evoStatus(good);
      var secret = D.isSecretBranch && D.isSecretBranch(good, evoStats()) && !st.ready;
      var target = secret ? "???" : ((D.SPECIES[good.to] && D.SPECIES[good.to].name) || good.to);
      var bits = st.parts.map(function (p) {
        return "<span class='" + (p.ok ? "ok" : "no") + "'>" + p.label + " " + p.val + (p.ok ? " ✓" : "") + "</span>";
      }).join(" · ");
      el.evoStrip.innerHTML = "<b>Next: " + target + "</b> — " + bits;
      el.evoStrip.classList.toggle("is-ready", st.ready);
    }
    }
    var ngl = neglectState(), tags = ngl.tags.slice();   /* Dec 4: no happiness, so no mood: only what's going on right now */
    if (run.desperation && run.faint <= 0) tags.push("Desperation");
    if (run.atkBoost > 0) tags.push("Power +" + Math.round(run.atkBoost) + "s");
    var moodTxt = tags.join(" · ");
    if (el.moodStrip.textContent !== moodTxt) el.moodStrip.textContent = moodTxt;
    el.moodStrip.hidden = !moodTxt;
    if (el.lootStrip) {                                                   /* Dec 3: what this run's chests gave you */
      var lootTxt = lootLine();
      if (el.lootStrip.textContent !== lootTxt) el.lootStrip.textContent = lootTxt;
      el.lootStrip.hidden = !lootTxt;
    }
    el.despBanner.classList.toggle("is-on", run.desperation && state === "playing");
    el.vignette.classList.toggle("is-on", run.desperation && (state === "playing" || state === "levelup"));
    if (el.secretVeil) {
      var mir = !!(run.windows && run.windows.miracle && run.windows.miracle.open);
      var omen = !!(run.windows && run.windows.omen && run.windows.omen.open);
      el.secretVeil.classList.toggle("is-miracle", mir);
      el.secretVeil.classList.toggle("is-omen", omen && !mir);
    }
    if (D.rarity && D.rarity.renderDebug) D.rarity.renderDebug(el.tierDebug, run, evoStats(), save);
  }

  function renderPause() {
    if (!run) return;
    el.pauseForm.textContent = D.SPECIES[run.form].name + " · " + D.rank(D.SPECIES[run.form].stage) + " · " + formatTime(run.time);
    var rules = nextEvoRules();
    var i, st, rule, secret, name, kindLabel;
    /* portrait, tags and the four headline numbers */
    var cv = $("pause-cv"), tags = $("pause-tags"), tiles = $("pause-tiles"), EL = D.ELEMENTS, elx = EL && EL.elementOf(run.form), atx = EL && EL.attributeOf(run.form), sh, g, k, th = "";
    if (cv) {
      g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
      try {
        if (run.shiny) D.sprites.setShiny(true);
        sh = D.sprites.getSheet(run.form, "idle", 0, false);
        D.sprites.setShiny(false);
        if (sh && sh.width) { k = Math.min((cv.width - 8) / sh.width, (cv.height - 8) / sh.height); g.drawImage(sh, Math.round((cv.width - sh.width * k) / 2), Math.round(cv.height - 4 - sh.height * k), Math.round(sh.width * k), Math.round(sh.height * k)); }
      } catch (e2) { D.sprites.setShiny(false); }
    }
    if (tags) {
      if (elx) th += "<span class='pause-tag' style='border-color:" + EL.COLORS[elx] + ";color:" + EL.COLORS[elx] + "'>" + EL.NAMES[elx] + "</span>";
      if (atx && atx !== "None" && atx !== "Unknown") th += "<span class='pause-tag'>" + atx + "</span>";
      if (run.shiny) th += "<span class='pause-tag is-shiny'>\u2726 Shiny" + (run.shinyBoost ? " +" + Math.round(run.shinyBoost * 1000) / 10 + "%" : "") + "</span>";
      var pb = D.world && D.world.biomeAt ? D.world.biomeAt(run.x, run.y) : null;
      if (pb) th += "<span class='pause-tag'>" + pb.name + "</span>";
      tags.innerHTML = th;
    }
    function tile(v, l) { return "<div class='pause-tile'><b>" + v + "</b><span>" + l + "</span></div>"; }
    if (tiles) tiles.innerHTML = (D.KEEPER_LEVEL && D.KEEPER_LEVEL.one ? tile(run.level || 1, "Level") : tile(run.level || 1, "Job level") + tile(run.keeperLevel || 1, "Base level")) + tile(run.kills || 0, "KOs") + tile(run.bits || 0, "Drops");
    function meter(label, v, cls, note) {
      return "<div class='pause-meter'><span>" + label + "</span><div class='pause-track'><i class='" + cls + "' style='width:" + Math.round(clamp(v, 0, 100)) + "%'></i></div><b>" + Math.round(v) + (note ? " <small>" + note + "</small>" : "") + "</b></div>";
    }
    var html = run.desperation ? "<div class='pause-small'>Desperate!</div>" : "";
    if (!debug) rules = [];
    else if (!rules.length) html += "<div class='ok'>Final form reached.</div>";
    else html += "<div class='evo-list-label'>Possible next forms (debug)</div>";
    for (i = 0; i < rules.length; i++) {
      rule = rules[i];
      if (rule.kind === "fallback") continue;
      st = evoStatus(rule);
      secret = D.isSecretBranch && D.isSecretBranch(rule, evoStats()) && !st.ready;
      name = secret ? "???" : ((D.SPECIES[rule.to] && D.SPECIES[rule.to].name) || rule.to);
      kindLabel = rule.kind === "neglect" ? "Neglect: " : rule.kind === "recover" ? "Recovery: " : (secret ? "Secret: " : "Morph to ");
      html += "<div class='evo-branch" + (secret ? " is-secret" : "") + (st.ready ? " is-ready" : "") + "'><b>" + kindLabel + name + "</b>" +
        (secret ? " <span class='no'>???</span>" : " — " + st.parts.map(function (p) { return "<span class='" + (p.ok ? "ok" : "no") + "'>" + p.label + (p.ok ? " ✓" : "") + "</span>"; }).join(" · ") +
        (st.ready ? " <span class='ok'>READY</span>" : "")) + "</div>";
    }
    html += "<div class='pause-small'>Care mistakes " + (run.careMistakes || 0) + "  \u00b7  Faints " + (run.faints || 0) + "</div>";
    el.pauseCare.innerHTML = html;
    if (D.pauseSheet) D.pauseSheet.render($("pause-sheet"), run);   /* 17z33: the cheat sheet (pause-sheet.js) */
    renderPauseExtra();
    var fxBtn = $("btn-fx");
    if (fxBtn) fxBtn.textContent = reducedFx ? "Effects: Reduced" : "Effects: Full";
  }

  function renderTitle() {
    var logo = $("title-logo");
    if (logo && D.titleScene && D.titleScene.paintLogo && D.titleScene.paintLogo(logo)) {
      /* painted by js/title-scene.js */
    } else if (logo && D.sprites.drawLogo) {
      if (logo.width !== 720) { logo.width = 720; logo.height = 140; }
      var lctx = logo.getContext("2d");
      lctx.imageSmoothingEnabled = false;
      lctx.clearRect(0, 0, logo.width, logo.height);
      D.sprites.drawWord(lctx, "SLIME", 36, 30, 6, "#7fd42a", 1);
      D.sprites.drawWord(lctx, "TIME", 36 + 6 * 6 * 5 + 30, 30, 6, "#f0c020", 1);
    }
    var row = el.starterRow;
    if (row) {
      row.innerHTML = "";
      row.classList.add("is-hidden");
    }
    renderPartyOption();
    return;
    D.STARTERS.forEach(function (id) {
      var sp = D.SPECIES[id];
      var unlocked = isUnlocked(id);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "starter" + (id === selectedStarter ? " is-selected" : "") + (unlocked ? "" : " is-locked");
      btn.dataset.id = id;
      var cv = document.createElement("canvas");
      cv.width = 192;
      cv.height = 160;
      cv.style.width = "192px";
      cv.style.height = "160px";
      cv.className = "pixelated";
      btn.appendChild(cv);
      var name = document.createElement("div");
      name.className = "name";
      name.textContent = unlocked ? sp.name : "???";
      btn.appendChild(name);
      var stage = document.createElement("div");
      stage.className = "stage";
      stage.textContent = unlocked ? D.rank(sp.stage) : "Locked";
      btn.appendChild(stage);
      if (!unlocked) {
        var lock = document.createElement("div");
        lock.className = "lock";
        lock.textContent = "🔒";
        btn.appendChild(lock);
        var hint = document.createElement("div");
        hint.className = "hint";
        hint.textContent = sp.unlockHint || "Locked";
        btn.appendChild(hint);
      } else {
        var hint2 = document.createElement("div");
        hint2.className = "hint";
        hint2.textContent = "Starts with " + (D.WEAPONS[sp.startWeapon] ? D.WEAPONS[sp.startWeapon].name : "a basic attack");
        btn.appendChild(hint2);
      }
      btn.addEventListener("click", function () {
        if (!unlocked) { sfx("ui"); return; }
        selectedStarter = id;
        renderTitle();
        sfx("ui");
      });
      row.appendChild(btn);
      var c = cv.getContext("2d");
      c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, 192, 160);
      if (unlocked) D.sprites.drawPartner(c, id, 96, 130, 1, 2.2, performance.now() / 1000, false, false, false);
      else if (D.sprites.drawSilhouette) D.sprites.drawSilhouette(c, id, 96, 130, 2.2);
      else {
        c.fillStyle = "#1a2840";
        c.beginPath();
        c.ellipse(96, 90, 28, 40, 0, 0, Math.PI * 2);
        c.fill();
      }
    });
  }

  function isKnownKeeper(id) {
    var list, i;
    if (!id) return false;
    if (D.sprites && D.sprites.getKeeperList) {
      list = D.sprites.getKeeperList();
      for (i = 0; i < list.length; i++) if (list[i].id === id) return true;
    }
    return false;
  }

  function renderCabinet() {
    var grid = $("cosmetics-grid");
    if (!grid || !D.cosmetics) return;
    var bitsEl = $("cosmetics-bits");
    if (bitsEl) bitsEl.textContent = D.cosmetics.currencyName() + " " + D.cosmetics.bits();
    var html = "", kinds = ["title", "slimepod"], ki, list, i, it, owned, eq, cls, price;
    for (ki = 0; ki < kinds.length; ki++) {
      html += "<h3 class='cosmetics-kind'>" + (kinds[ki] === "slimepod" ? "Slimepod" : "Titles") + "</h3>";
      html += "<div class='cosmetics-row'>";
      list = D.cosmetics.catalog({ kind: kinds[ki] });
      for (i = 0; i < list.length; i++) {
        it = list[i];
        owned = D.cosmetics.isUnlocked(it.id);
        eq = D.cosmetics.equipped(it.kind) === it.id;
        cls = "cosmetics-card" + (owned ? " is-owned" : "") + (eq ? " is-equipped" : "") + (it.legendary ? " is-legendary" : "");
        price = it.legendary ? (owned ? "Found" : "Not for sale") : it.earn ? (owned ? "Earned" : "\ud83d\udd12 " + it.earn) : it.rank ? (owned ? "Earned" : "Rank " + it.rank) : (it.price ? (it.price + " Goo Coins") : "Free");
        html += "<button type='button' class='" + cls + "' data-cid='" + it.id + "'>";
        if (it.col) html += "<i class='cos-dv' style='--a:" + it.col[0] + ";--b:" + it.col[1] + "'></i>";
        html += "<strong>" + it.name + "</strong>";
        html += "<span class='sub'>" + it.desc + "</span>";
        html += "<span class='cosmetics-price'>" + price + (eq ? " · Equipped" : (owned && !it.legendary ? " · Equip" : "")) + "</span>";
        html += "</button>";
      }
      html += "</div>";
    }
    grid.innerHTML = html;
    var btns = grid.querySelectorAll(".cosmetics-card"), b;
    for (i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function (ev) {
        var id = ev.currentTarget.getAttribute("data-cid");
        var rec = D.cosmetics.item(id);
        if (!rec) return;
        if (D.cosmetics.isUnlocked(id)) {
          D.cosmetics.equip(id);
        } else if (rec.earn) {
          showNoticeToast("Earned, not sold: " + rec.earn);
        } else if (rec.rank) {
          showNoticeToast("Reach Rank " + rec.rank + " to earn this.");
        } else if (!rec.legendary) {
          var r = D.cosmetics.buyAndEquip(id);
          if (!r.ok && r.reason === "broke") showNoticeToast("Need " + rec.price + " Goo Coins");
        } else {
          showNoticeToast("This one isn't sold.");
        }
        renderCabinet();
        renderPartyOption();
        if (D.cosmetics.applyDom) D.cosmetics.applyDom();
      });
    }
  }

  function persistSettings() {
    if (!D.storage) return;
    D.storage.saveSettings({ reducedFx: reducedFx, selectedKeeper: selectedKeeper, selectedEgg: selectedEgg, cpuBots: selectedCpuBots, mode: selectedMode, perfHud: !!(D.perfHud && D.perfHud.isOn()) });
  }

  function setCpuBots(n) {
    var max = (D.BRAWL_CFG && D.BRAWL_CFG.botCountMax != null) ? D.BRAWL_CFG.botCountMax : 5;
    selectedCpuBots = Math.max(0, Math.min(max, n | 0));
    persistSettings();
    renderPartyOption();
    return selectedCpuBots;
  }

  function renderPartyOption() {
    var n = $("cpu-count");
    if (n) n.textContent = String(selectedCpuBots);
    var you = $("party-you-name");
    if (you) {
      var title = (D.cosmetics && D.cosmetics.titleLabel && D.cosmetics.titleLabel()) || "";
      you.textContent = title ? ("You · " + title) : "You";
    }
    var bitsChip = $("title-goocoins");
    if (bitsChip && D.cosmetics) bitsChip.textContent = D.cosmetics.currencyName() + " " + D.cosmetics.bits();
    var wrap = $("party-cpu");
    if (wrap) {
      wrap.setAttribute("data-count", String(selectedCpuBots));
      wrap.classList.toggle("is-solo", selectedCpuBots === 0);
    }
    var minus = $("btn-cpu-minus");
    var plus = $("btn-cpu-plus");
    if (minus) minus.disabled = selectedCpuBots <= 0;
    if (plus) plus.disabled = selectedCpuBots >= ((D.BRAWL_CFG && D.BRAWL_CFG.botCountMax) || 5);
  }

  function syncPreviewCanvas(cv) {
    var fallback = cv.width || 240;
    var w = Math.max(1, Math.round(cv.clientWidth || fallback));
    var h = Math.max(1, Math.round(cv.clientHeight || fallback));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    return { w: w, h: h };
  }

  function previewDrawScale(nativeH, cv, minS, maxS, nativeW) {
    var pad = Math.max(10, Math.round(cv.height * 0.06));
    var fit = (cv.height - pad) / Math.max(1, nativeH);
    /* 17z33: and side to side, so a wide one isn't cut off (Porbi after hatching) */
    if (nativeW > nativeH * 1.25) fit = Math.min(fit, cv.width * 0.8 / nativeW);   /* only the truly wide ones: the frames carry some empty space at the sides */
    var s = Math.min(fit, maxS);
    s = Math.floor(s * 2 + 0.0001) / 2;
    if (s < minS && fit >= minS) s = minS;
    if (s < 1) s = Math.max(1, Math.floor(fit * 2) / 2);
    return s;
  }

  function paintPreviewScaled(ctx, w, h, scale, drawAtOrigin) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(w / 2), Math.round(h - Math.max(8, h * 0.06)));
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;
    drawAtOrigin(ctx);
    ctx.restore();
  }

    function renderKeeperSelect() {
    var row = el.keeperRow || $("keeper-row");
    if (!row) return;
    row.innerHTML = "";
    var list = (D.sprites && D.sprites.getKeeperList) ? D.sprites.getKeeperList() : [
      { id: "junior", name: "Junior" },
      { id: "takumi", name: "Takumi" },
      { id: "minori", name: "Minori" }
    ];
    if (!isKnownKeeper(selectedKeeper)) selectedKeeper = list[0].id;
    list.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keeper-card" + (t.id === selectedKeeper ? " is-selected" : "");
      btn.dataset.id = t.id;
      var cv = document.createElement("canvas");
      cv.width = 240;
      cv.height = 240;
      cv.className = "pixelated preview-cv";
      btn.appendChild(cv);
      var name = document.createElement("div");
      name.className = "name";
      name.textContent = t.name;                    /* the colour; the character's name is the profile name */
      btn.appendChild(name);
      btn.addEventListener("click", function () {
        selectedKeeper = t.id;
        persistSettings();
        paintKeeperSelection();
        sfx("ui");
      });
      row.appendChild(btn);
    });
    var who = D.profile && D.profile.name && D.profile.name(), sub = row.parentNode && row.parentNode.querySelector(".sub");
    if (sub) sub.textContent = (who ? who + ", pick" : "Pick") + " your egg.";
    paintKeeperPreviews();
  }

  function paintKeeperSelection() {
    var row = el.keeperRow || $("keeper-row");
    if (!row) return;
    var cards = row.querySelectorAll(".keeper-card");
    var i;
    for (i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("is-selected", cards[i].dataset.id === selectedKeeper);
    }
  }

  function paintKeeperPreviews() {
    if (state !== "keeper") return;
    var row = el.keeperRow || $("keeper-row");
    if (!row || !D.sprites || !D.sprites.drawKeeper) return;
    var cards = row.querySelectorAll(".keeper-card");
    var i, cv, c, id, size, scale;
    for (i = 0; i < cards.length; i++) {
      cv = cards[i].querySelector("canvas");
      if (!cv) continue;
      id = cards[i].dataset.id;
      size = syncPreviewCanvas(cv);
      c = cv.getContext("2d");
      c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, size.w, size.h);
      scale = previewDrawScale(56, cv, 3, 4);
      paintPreviewScaled(c, size.w, size.h, scale, function (ctx) {
        D.sprites.drawKeeper(ctx, 0, 0, 1, titleTime, false, false, false, "down", id);
      });
    }
  }

  function confirmKeeperAndStart() {
    persistSettings();
    setState("egg");
  }

  function isEggUnlocked(eggDef) {
    if (!eggDef) return false;
    return eggState(eggDef).open;
  }

  function renderEggSelect() {
    var row = el.eggRow || $("egg-row");
    if (!row) return;
    row.innerHTML = "";
    var list = pickerEggs();
    list.forEach(function (egg) {
      var unlocked = isEggUnlocked(egg);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keeper-card egg-card" + (egg.id === selectedEgg ? " is-selected" : "") + (unlocked ? "" : " is-locked");
      btn.dataset.id = egg.id;
      var cv = document.createElement("canvas");
      cv.width = 240;
      cv.height = 240;
      cv.className = "pixelated preview-cv";
      btn.appendChild(cv);
      var name = document.createElement("div");
      name.className = "name";
      name.textContent = unlocked ? egg.name : "???";
      btn.appendChild(name);
      var from = document.createElement("div");
      from.className = "from";
      from.textContent = unlocked ? (egg.blurb || "Egg") : ((D.SPECIES[egg.unlockId] && D.SPECIES[egg.unlockId].unlockHint) || "Locked");
      btn.appendChild(from);
      if (!unlocked) {
        var lock = document.createElement("div");
        lock.className = "lock";
        lock.textContent = "🔒";
        btn.appendChild(lock);
      }
      btn.addEventListener("click", function () {
        if (!unlocked) { sfx("ui"); return; }
        /* every click shuffles that egg's shell pattern */
        if (D.sprites.rollEggPattern) D.sprites.rollEggPattern(egg.frame);
        selectedEgg = egg.id;
        persistSettings();
        paintEggSelection();
        sfx("ui");
      });
      row.appendChild(btn);
    });
    /* Random option */
    var randBtn = document.createElement("button");
    randBtn.type = "button";
    randBtn.className = "keeper-card egg-card" + (selectedEgg === "random" ? " is-selected" : "");
    randBtn.dataset.id = "random";
    var rcv = document.createElement("canvas");
    rcv.width = 240;
    rcv.height = 240;
    rcv.className = "pixelated preview-cv";
    randBtn.appendChild(rcv);
    var rname = document.createElement("div");
    rname.className = "name";
    rname.textContent = "Random Egg";
    randBtn.appendChild(rname);
    var rfrom = document.createElement("div");
    rfrom.className = "from";
    rfrom.textContent = "A surprise from your unlocked Egg.";
    randBtn.appendChild(rfrom);
    randBtn.addEventListener("click", function () {
      selectedEgg = "random";
      persistSettings();
      paintEggSelection();
      sfx("ui");
    });
    row.appendChild(randBtn);
    paintEggPreviews();
  }

  function paintEggSelection() {
    var row = el.eggRow || $("egg-row");
    if (!row) return;
    var cards = row.querySelectorAll(".egg-card");
    var i;
    for (i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("is-selected", cards[i].dataset.id === selectedEgg);
    }
  }

  function paintEggPreviews() {
    if (state !== "egg") return;
    var row = el.eggRow || $("egg-row");
    if (!row || !D.sprites || !D.sprites.drawEgg) return;
    var cards = row.querySelectorAll(".egg-card");
    var eggs = pickerEggs();
    var i, cv, c, id, def, frame, unlockedEggs, pick, size, scale;
    unlockedEggs = eggs.filter(isEggUnlocked);
    for (i = 0; i < cards.length; i++) {
      cv = cards[i].querySelector("canvas");
      if (!cv) continue;
      id = cards[i].dataset.id;
      size = syncPreviewCanvas(cv);
      c = cv.getContext("2d");
      c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, size.w, size.h);
      scale = previewDrawScale(30, cv, 4, 7);
      if (id === "random") {
        pick = unlockedEggs.length ? unlockedEggs[Math.floor(titleTime / 0.7) % unlockedEggs.length] : eggs[0];
        frame = pick && pick.frame;
      } else {
        def = null;
        eggs.forEach(function (e) { if (e.id === id) def = e; });
        if (def && !isEggUnlocked(def)) {
          paintPreviewScaled(c, size.w, size.h, scale, function (ctx) {
            ctx.fillStyle = "#1a2840";
            ctx.beginPath();
            ctx.ellipse(0, -16, 10, 14, 0, 0, Math.PI * 2);
            ctx.fill();
          });
          continue;
        }
        frame = def && def.frame;
      }
      if (frame) {
        paintPreviewScaled(c, size.w, size.h, scale, function (ctx) {
          D.sprites.drawEgg(ctx, frame, 0, 0, titleTime, false, false);
        });
      }
    }
  }

  function resolveEggPick() {
    var eggs = pickerEggs();
    var unlocked = eggs.filter(isEggUnlocked);
    if (selectedEgg === "random") {
      /* a random egg: any one you have opened (Dec 2: eggs are earned now, so not the locked ones), and any shell */
      if (D.sprites.rollEggPattern) D.sprites.rollEggPattern();
      if (!unlocked.length) return "clear";
      return lineFromEgg(unlocked[(Math.random() * unlocked.length) | 0].id);
    }
    var i;
    seedFor = null;
    for (i = 0; i < eggs.length; i++) {
      if (eggs[i].id === selectedEgg && isEggUnlocked(eggs[i])) return lineFromEgg(selectedEgg);
      /* Dec 3: a locked egg, picked with one of its Element Seeds (lab.js): the seed is used when the run starts */
      if (eggs[i].id === selectedEgg && eggs[i].element && !eggs[i].premium && D.lab && D.lab.seedCount && D.lab.seedCount(eggs[i].element) > 0) { seedFor = eggs[i].element; return lineFromEgg(selectedEgg); }
    }
    return unlocked.length ? lineFromEgg(unlocked[0].id) : "clear";
  }

  function modeDef(id) { var l = (D.MODES && D.MODES.list) || [], i; if (D.MODES && D.MODES.off && D.MODES.off[id]) return null; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }   /* Dec 2: a mode on hold (MODES.off) cannot be picked */
  function guestNow() { return !!(D.online && D.online.isGuest && D.online.isGuest()); }
  var seedFor = null;
  function confirmEggAndStart() {
    if (D.titleScene && D.titleScene.blockStart && D.titleScene.blockStart()) { sfx("ui"); return; }
    var line = resolveEggPick();
    if (seedFor && D.lab && D.lab.useSeed && D.lab.useSeed(seedFor)) {
      showNoticeToast("Used a " + D.lab.seedName(seedFor) + ": this run starts as " + (((D.CLEAR || {}).names || {})[seedFor] || seedFor) + "." + (D.lab.seedCount(seedFor) ? " " + D.lab.seedCount(seedFor) + " left." : ""));
      seedFor = null;
    }
    selectedStarter = line;
    persistSettings();
    /* Online: picking an egg leads to the lobby (or straight into a game
     * that is already running) instead of a solo run. */
    if (D.online && D.online.interceptStart && D.online.interceptStart(line, selectedKeeper)) return;
    startRun(line, selectedKeeper);
  }

  /* ---------- Menu focus ---------- */
  function visibleChoices() {
    var screen = document.querySelector(".screen.is-on");
    if (!screen) return [];
    return Array.prototype.slice.call(screen.querySelectorAll(".card, .starter:not(.is-locked), .keeper-card:not(.is-locked), .egg-card:not(.is-locked), button.btn, button.shop-tab, button.shop-row, button.bank-card:not(.is-empty), button.bag-chip, button.hub-tile, button.hub-face"))
      .filter(function (n) { return n.getClientRects().length > 0 && !n.disabled; });
  }

  function focusMenu(offset) {
    menuItems = visibleChoices();
    if (!menuItems.length) return;
    if (typeof offset === "number") menuIndex = (menuIndex + offset + menuItems.length) % menuItems.length;
    else {
      menuIndex = 0;
      for (var i = 0; i < menuItems.length; i++) {
        if (state === "keeper" && menuItems[i].classList.contains("keeper-card") && menuItems[i].dataset.id === selectedKeeper) {
          menuIndex = i;
          break;
        }
        if (state === "egg" && menuItems[i].classList.contains("egg-card") && menuItems[i].dataset.id === selectedEgg) {
          menuIndex = i;
          break;
        }
        if (menuItems[i].id === "btn-start" || menuItems[i].id === "hub-m-story" || menuItems[i].id === "btn-setup-start" || menuItems[i].classList.contains("card") || menuItems[i].id === "btn-resume" || menuItems[i].id === "btn-retry") {
          menuIndex = i;
          break;
        }
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll(".is-selected"), function (n) { if (menuItems.indexOf(n) < 0 && /^BUTTON$/.test(n.tagName)) n.classList.remove("is-selected"); });
    menuItems.forEach(function (n, i) { n.classList.toggle("is-selected", i === menuIndex); });
    var it = menuItems[menuIndex];
    if (it && it.dataset && it.dataset.id && !it.classList.contains("is-locked")) {
      if (it.classList.contains("starter")) selectedStarter = it.dataset.id;
      if (it.classList.contains("keeper-card") && !it.classList.contains("egg-card")) {
        selectedKeeper = it.dataset.id;
        paintKeeperSelection();
      }
      if (it.classList.contains("egg-card")) {
        selectedEgg = it.dataset.id;
        paintEggSelection();
      }
    }
  }

  function confirmMenu() {
    if (state === "playing") return;
    menuItems = visibleChoices();
    var it = menuItems[menuIndex] || menuItems[0];
    if (state === "keeper") {
      if (it && it.id === "btn-keeper-back") { it.click(); return; }
      confirmKeeperAndStart();
      return;
    }
    if (state === "egg") { setState("title"); return; }       /* the egg screen is a gallery now: confirming leaves it */
    if (it) it.click();
  }

  /* ---------- Debug ---------- */
  function speciesRoster() {
    var ids = [], id;
    for (id in D.SPECIES) {
      if (!Object.prototype.hasOwnProperty.call(D.SPECIES, id)) continue;
      if (D.SPECIES[id].stage === "Egg") continue;
      ids.push(id);
    }
    ids.sort();
    return ids;
  }

  function forceSpecies(id, withCinema) {
    if (!run || !id) return false;
    id = D.resolveSpeciesId ? D.resolveSpeciesId(id) : id;
    if (!D.SPECIES[id]) return false;
    preloadForm(id);
    if (withCinema && state === "playing") {
      beginEvolution({ to: id, kind: "debug" });
      return true;
    }
    applyForm(id, "debug");
    run.evoLock = 1.2;
    updateHud();
    return true;
  }

  function cycleSpecies(dir) {
    if (!run) return null;
    var ids = speciesRoster();
    var i = ids.indexOf(run.form);
    if (i < 0) i = 0;
    else i = (i + (dir || 1) + ids.length) % ids.length;
    forceSpecies(ids[i], false);
    addFloat(run.mx, run.my - 36, D.SPECIES[ids[i]].name, "#ffe080");
    return ids[i];
  }

  function showBranchEval() {
    if (!run || !debug) return [];                     /* dev only: it lists evolution requirements, which stay hidden */
    var list = nextEvoRules();
    var stats = evoStats();
    var picked = D.pickEvolution ? D.pickEvolution(run.form, stats) : null;
    var lines = [], i, b, st, nm;
    lines.push("From " + ((D.SPECIES[run.form] && D.SPECIES[run.form].name) || run.form) +
      "  lv" + run.level);
    for (i = 0; i < list.length; i++) {
      b = list[i];
      st = evoStatus(b);
      nm = (D.SPECIES[b.to] && D.SPECIES[b.to].name) || b.to;
      lines.push((picked && picked.to === b.to && picked.kind === b.kind ? "→ " : "  ") +
        b.kind + " " + nm + (st.ready ? " READY" : "") +
        " [" + st.parts.map(function (p) { return p.label + ":" + p.val; }).join(", ") + "]");
    }
    if (el.debugEvoLog) {
      el.debugEvoLog.hidden = false;
      el.debugEvoLog.textContent = lines.join("\n");
    }
    try { console.log(lines.join("\n")); } catch (err) {}
    return list;
  }

  function debugAction(name) {
    if (!debug || !run || (state !== "playing" && name !== "xp")) {
      if (!(debug && run && state === "playing")) {
        if (!(debug && run && name === "evo" && state === "playing")) {
          if (!(debug && run && state === "playing")) {
            /* still allow during playing only */
          }
        }
      }
    }
    if (missionAuth && !missionAuth.allowDebugIntents) return;
    if (!debug || !run || run.ended) return;
    if (name === "bits" || name === "shop" || name === "capture" || name === "charge" || name === "overtime" || name === "healorb" || name === "weatherEclipse" || name === "weatherMeteor" || name === "weatherRain" || name === "weatherStorm" || name === "weatherClear") {
      /* allowed from shop, ranch, or playing */
    } else if (state !== "playing" && name !== "hp") return;
    if (name === "xp") {
      run.xp += run.xpNext;
      tryLevel();
    } else if (name === "hp") {
      run.hp = run.maxHp;
      run.keeperHp = run.keeperMaxHp;
      run.faint = 0;
    } else if (name === "hurt") {
      run.keeperHp = run.keeperMaxHp * 0.2;
    } else if (name === "hurtbud") {
      run.hp = run.maxHp * 0.2;
    } else if (name === "evo") {
      var list = nextEvoRules();
      var rule = D.closestBranch ? D.closestBranch(run.form, evoStats()) : null;
      var i, cond;
      if (!rule) {
        for (i = 0; i < list.length; i++) if (list[i].kind === "standard" || list[i].existingGate) { rule = list[i]; break; }
      }
      if (!rule) return;
      cond = rule.conditions || rule;
      if (cond.minLevel) { run.level = Math.max(run.level, cond.minLevel); run.xpNext = xpNeeded(run.level); }
      run.fullness = D.CARE.fullnessMax;
      if (cond.minHpRatio) run.hp = Math.max(run.hp, run.maxHp * cond.minHpRatio + 1);
      run.faint = 0;
      if (D.rarity && D.rarity.debugSatisfy) D.rarity.debugSatisfy(run, rule);
      if (state === "playing") checkEvolution();
    } else if (name === "cycle") {
      cycleSpecies(1);
    } else if (name === "cycleback") {
      cycleSpecies(-1);
    } else if (name === "eval") {
      showBranchEval();
    } else if (name === "hatch") {
      doHatch();
    } else if (name === "seedling" || name === "training" || name === "knight" || name === "baron") {
      forceLineStage(name);
    } else if (name === "bits") {
      grantBits(100);
      addFloat(run.x, run.y - 28, "+100 Drops", "#ffe080");
      if (state === "shop") renderShop();
    } else if (name === "shop") {
      openShop();
    } else if (name === "capture") {
      tryCapture({ force: true });
    } else if (name === "charge") {
      fillCaptureCharge();
      addFloat(run.x, run.y - 28, "Capture charge filled", "#6ad0ff");
    } else if (name === "brawl") {
      startBrawl();
    } else if (name === "overtime") {
      var limit = (D.BATTLE_CFG && D.BATTLE_CFG.duration) || 600;
      run.time = Math.max(run.time, limit + 8);
      addFloat(run.x, run.y - 28, "Overtime", "#ff6060");
    } else if (name === "healorb") {
      spawnOrb("heal", run.x + 40, run.y - 10, 1);
    } else if (name === "weatherEclipse") {
      forceWeather("eclipse");
    } else if (name === "weatherMeteor") {
      forceWeather("clayPlunge");
    } else if (name === "weatherRain") {
      forceWeather("rain");
    } else if (name === "weatherStorm") {
      forceWeather("storm");
    } else if (name === "weatherClear") {
      forceWeather("clear");
    }
    updateHud();
  }


  function partnerW(form) { try { return D.sprites && D.sprites.visualWidth ? D.sprites.visualWidth(form) || 0 : 0; } catch (e) { return 0; } }

  function evoFormHeight(form) {
    if (isEggForm(form)) return 30;
    if (D.sprites && D.sprites.visualHeight) {
      var h = D.sprites.visualHeight(form);
      if (h > 0) return h;
    }
    var sp = D.SPECIES[form];
    return (sp && sp.base && sp.base.radius) ? sp.base.radius * 3 : 54;
  }

  function paintEvoSprite(cv, form, t, flash, hidden) {
    if (!cv || !D.sprites) return;
    var size = syncPreviewCanvas(cv);
    var ctx = cv.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size.w, size.h);
    if (hidden || !form) return;
    var nativeH = evoFormHeight(form);
    var scale = previewDrawScale(nativeH, cv, 1, 8, isEggForm(form) ? 0 : partnerW(form));
    var eggFrame = D.SPECIES[form] && D.SPECIES[form].eggFrame;
    if (isEggForm(form) && D.sprites.drawEgg) {
      paintPreviewScaled(ctx, size.w, size.h, scale, function (c0) {
        D.sprites.drawEgg(c0, eggFrame, 0, 0, t, !!flash, false);
      });
      return;
    }
    if (D.sprites.drawPartner) {
      /* Draw at in-game size (scale 1), then nearest-neighbor upscale to fill the portrait. */
      paintPreviewScaled(ctx, size.w, size.h, scale, function (c0) {
        D.sprites.drawPartner(c0, form, 0, 0, 1, 1, t, !!flash, false, false);
      });
    }
  }

  function paintEvoPortraits() {
    if (state !== "evolution" || !evoInfo) return;
    if (evoCineOn) { evoCineT += 1 / 60; if (D.evoCine) D.evoCine.draw(((D.EVO_CINE && D.EVO_CINE.secs) || 4.8) - (evoTimer || 0), titleTime); return; }
    var elapsed = 2.15 - (evoTimer || 0);
    var flashAmt = 0;
    var u;
    if (elapsed > 0.32 && elapsed < 0.85) {
      u = (elapsed - 0.32) / 0.53;
      flashAmt = u < 0.35 ? u / 0.35 : 1 - (u - 0.35) / 0.65;
      if (flashAmt < 0) flashAmt = 0;
    }
    if (el.evoPopFlash) el.evoPopFlash.style.opacity = String(flashAmt);
    var showTo = elapsed >= 0.45;
    var toFlash = elapsed >= 0.4 && elapsed < 0.7;
    if (el.evoToSide) el.evoToSide.classList.toggle("is-flashing", toFlash);
    paintEvoSprite(el.evoFromCv, evoInfo.from, titleTime, false, false);
    paintEvoSprite(el.evoToCv, evoInfo.to, titleTime, toFlash, !showTo);
  }

  /* ---------- Loop ---------- */
  function frame(now) {
    /* 17z33: a phone's battery saver (phone.js) draws 30 frames a second */
    if (D.frameCap && lastT && now - lastT < 1000 / D.frameCap - 3) { requestAnimationFrame(frame); return; }
    var workT0 = (typeof performance !== "undefined" && performance.now) ? performance.now() : 0;
    var dt = lastT ? (now - lastT) / 1000 : 0;
    lastT = now;
    perfTick(dt);
    if (dt > 0.05) dt = 0.05;
    titleTime += dt;
    if (state === "keeper") paintKeeperPreviews();
    if (D.hub) D.hub.tick(dt, state);
    if (state === "egg") paintEggPreviews();
    if (state === "evolution") paintEvoPortraits();
    if (state === "shop") paintShopGlop();
    fpsFrames += 1;
    fpsAccum += dt;
    if (fpsAccum >= 1) { fps = fpsFrames / fpsAccum; fpsFrames = 0; fpsAccum = 0; }
    tickEvoOffer(dt);
    tickElemOffer();
    tickDna(dt);
    tickBiome(dt);
    tickWarAudio(dt);
    tickBurst(dt);
    tickMoveBar();
    tickBubbles(dt);
    tickLevelWindow(dt);
    tickLevelFx(state === "playing" ? dt : 0);
    tickBolts(state === "playing" ? dt : 0);
    tickFoeMoves(state === "playing" ? dt : 0);
    tickMusic(dt);
    tickAllyChip();
    tickShiny(dt);
    tickShinyMoment(dt);
    if (D.profile) D.profile.tick(run, state);
    if (D.meta) D.meta.tick(run, state, enemies);
    if (D.turf) D.turf.tick(dt);
    if (D.worldEvents) D.worldEvents.tick(dt);
    if (D.modesUi) D.modesUi.tick(dt);
    if (D.inventoryUi) D.inventoryUi.tick();
    if (D.warUi) D.warUi.tick(dt);
    if (D.chat) D.chat.tick(dt);
    if (state === "playing" && run) forecastTick();
    tickStats();
    tickSkills();
    /* hitstop: on a critical, a kill or a heavy blow the fight holds still for a few
     * hundredths of a second (solo only: online the clock belongs to everyone) */
    var held = false;
    if (D.hitFx) {
      D.hitFx.update(dt);
      held = state === "playing" && !online() && D.hitFx.stopping(dt);
    }
    if (state === "playing" && run && !run.ended) {
      if (!held) updatePlaying(dt);
    } else if (state === "brawl" && D.brawl && D.brawl.update) {
      D.brawl.update(dt);
    } else {
      D.input.poll();
      if (run && !run.ended && missionAuth && online() && (state === "levelup" || state === "paused" || state === "shop" || state === "evolution")) onlineIdle(dt);
    }
    if (state === "evolution") {
      evoTimer -= dt;
      if (run) {
        updateFx(dt);
        if (evoTimer <= 0) {
          setState("playing");
          resumeAfterIntermission();
        }
      }
    } else if (run && (state === "playing" || state === "levelup" || state === "paused")) {
      if (state === "playing" && !held) updateFx(dt);
    }
    if (noticeToastTimer > 0 && state !== "playing") tickNoticeToast(dt);
    if (run && (state === "playing" || state === "levelup" || state === "paused" || state === "evolution" || state === "shop")) updateHud();
    draw();
    if (D.perfHud && D.perfHud.isOn()) D.perfHud.frame(now, performance.now() - workT0);
    requestAnimationFrame(frame);
  }

  /* Keeping up on any machine (Nov 16, reworked 17z33). The frame is fill-rate
   * bound: almost all of its cost is pixels, not game logic. So when frames run
   * slow for a while the picture is drawn at a lower resolution and stretched
   * with crisp pixels (PERF.q). It used to step down and never come back, so
   * one storm or a burst of lightning fires left the game blurry for the rest
   * of the session. Now:
   *  - it only steps down after two slow stretches in a row (~5 s), not one spike
   *  - with a real graphics card it never goes below 75%
   *  - once frames are comfortably fast again it steps back up; if that
   *    turns out too much, it waits longer before trying again
   * A browser drawing without the graphics card still starts low and is told so once. */
  var PERF = { q: 1, steps: [1, 0.75, 0.55, 0.4], i: 0, acc: 0, n: 0, wait: 3, soft: false, told: false,
    slowMs: 30, fastMs: 19, slowRuns: 0, fastRuns: 0, floor: 1, upT: 0, backoff: 1 };
  function perfProbe() {
    try {
      var gl = D.gl && D.gl.renderer && D.gl.renderer.gl, ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
      var name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "") : "";
      PERF.name = name;
      var soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
      /* the browser's own word for it: a context that refuses to start when it would be slow */
      if (!soft && typeof document !== "undefined") {
        try { var tc = document.createElement("canvas"); if (!tc.getContext("webgl", { failIfMajorPerformanceCaveat: true }) && tc.getContext("webgl")) soft = true; } catch (e2) {}
      }
      if (soft) { PERF.soft = true; PERF.i = 2; PERF.q = PERF.steps[2]; PERF.floor = PERF.steps.length - 1; }
    } catch (e) {}
    /* 17z33: Pause > Graphics help always there; the window itself decides when to open by itself (gpu-help.js) */
    if ($("btn-gpu-help")) $("btn-gpu-help").style.display = "";
    if (D.gpuHelp) D.gpuHelp.maybeShow(PERF.soft);
  }
  function perfSet(i) {
    PERF.i = i; PERF.q = PERF.steps[i]; PERF.wait = 3;
    PERF.acc = PERF.n = 0; PERF.slowRuns = PERF.fastRuns = 0;
    resize();
  }
  function perfTick(rawDt) {
    var ts = touchSimple(); if (ts !== PERF.touch) { PERF.touch = ts; resize(); }   /* Dec 4: switching to or from touch changes the drawing size */
    if (state !== "playing") { PERF.acc = PERF.n = 0; return; }
    if (PERF.soft && !PERF.told && state === "playing") {
      PERF.told = true;
      showNoticeToast("This browser is drawing without your graphics card, so the game is running in low detail. Pause > Graphics help shows how to turn it on.");
      noticeToastTimer = 9;
    }
    if (PERF.upT > 0) PERF.upT -= rawDt;
    if (PERF.wait > 0) { PERF.wait -= rawDt; return; }
    if (rawDt > 0.5) return;                      /* a tab switch or a hitch, not a slow machine */
    PERF.acc += rawDt; PERF.n += 1;
    if (PERF.n < 90) return;
    var avg = (PERF.acc / PERF.n) * 1000;
    PERF.acc = PERF.n = 0;
    if (avg > (touchSimple() ? 24 : PERF.slowMs)) {                  /* Dec 4: on a phone, step down sooner (below ~42 fps) */
      PERF.fastRuns = 0;
      PERF.slowRuns += 1;
      if (PERF.slowRuns >= 2 && PERF.i < PERF.floor) {
        if (PERF.upT > 0) PERF.backoff = Math.min(8, PERF.backoff * 2);   /* we just stepped up and it was too much */
        perfSet(PERF.i + 1);
      }
    } else if (avg < PERF.fastMs && PERF.i > 0) {
      PERF.slowRuns = 0;
      PERF.fastRuns += 1;
      /* ~10 s of easy frames, longer each time stepping up didn't hold */
      if (PERF.fastRuns >= 4 * PERF.backoff && !(PERF.soft && PERF.i <= 2)) {
        perfSet(PERF.i - 1);
        PERF.upT = 20;
      }
    } else {
      PERF.slowRuns = 0;
      PERF.fastRuns = 0;
    }
  }
  D.perf = PERF;

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, touchSimple() ? 1.5 : 2) * PERF.q;   /* Dec 4: a phone draws 1.5x at most: pixel art doesn't need more, and the GPU does far less */
    canvas.width = Math.max(1, Math.floor(viewW * dpr));
    canvas.height = Math.max(1, Math.floor(viewH * dpr));
    canvas.style.width = viewW + "px";
    canvas.style.height = viewH + "px";
    /* drawn smaller than the screen: stretch it with crisp pixels, not a blur */
    canvas.style.imageRendering = canvas.width < viewW * (window.devicePixelRatio || 1) - 1 ? "pixelated" : "auto";
    /* crisp zoom steps for this screen's pixel density (input.js) */
    if (D.input && D.input.setPixelDensity) D.input.setPixelDensity(Math.min(window.devicePixelRatio || 1, 2));
    if (D.sprites && D.sprites.setViewSize) D.sprites.setViewSize(viewW, viewH);
    if (D.gl && D.gl.renderer && D.gl.renderer.resize) D.gl.renderer.resize(viewW, viewH, dpr);
    if (state === "shop") updateShopScrollHint();
  }

  function togglePause() {
    if (state === "playing") setState("paused");
    else if (state === "paused") setState("playing");
  }

  function stampHudIcons() {
    var map = { hp: "bar-label-hp", xp: "bar-label-xp", };
    var name, node, ico, img;
    for (name in map) {
      node = $(map[name]) || document.querySelector('[data-ico="' + name + '"]');
      ico = D.sprites.getIcon && D.sprites.getIcon(name);
      if (!node || !ico) continue;
      if (node.querySelector("img")) continue;
      img = document.createElement("img");
      img.src = ico.toDataURL();
      img.alt = "";
      img.width = 24;
      img.height = 24;
      img.className = "hud-ico";
      node.insertBefore(img, node.firstChild);
    }
  }

  function showWebGLUnsupported(reason) {
    var box = $("webgl-unsupported");
    var why = $("webgl-unsupported-reason");
    if (why && reason) why.textContent = reason;
    if (box) box.hidden = false;
  }

  function boot() {
    canvas = $("game");
    ctx = null;
    if (D.gl && D.gl.attach) {
      D.gl.renderer = D.gl.attach(canvas, { viewW: viewW, viewH: viewH });
    }
    if (!D.gl || !D.gl.renderer || !D.gl.renderer.ok) {
      showWebGLUnsupported((D.gl && D.gl.renderer && D.gl.renderer.reason) || "WebGL is not available in this browser.");
    } else {
      ctx = D.gl.renderer.ctx;
      canvas.addEventListener("webglcontextlost", function () {
        var r = $("webgl-restore");
        if (r) r.hidden = false;
      });
      canvas.addEventListener("webglcontextrestored", function () {
        var r = $("webgl-restore");
        if (r) r.hidden = true;
        if (D.gl && D.gl.renderer) {
          ctx = D.gl.renderer.ctx;
          resize();
        }
      });
    }
    el = {
      hud: $("hud"),
      barKeeper: $("bar-keeper"),
      barHp: $("bar-hp"),
      carryRow: $("carry-row"),
      barXp: $("bar-xp"),
      hudTimer: $("hud-timer"),
      minimap: $("minimap"),
      minimapWrap: $("minimap-wrap"),
      hudSeason: $("hud-season"),
      hudSeasonYear: $("hud-season-year"),
      hudSeasonName: $("hud-season-name"),
      hudWeather: $("hud-weather"),
      promptBar: $("prompt-bar"),
      farmScreen: $("farm-screen"),
      hudLevel: $("hud-level"),
      hudKills: $("hud-kills"),
      hudCapture: $("hud-capture"),
      hudForm: $("hud-form"),
      hudBits: $("hud-bits"),
      bagRow: $("bag-row"),
      btnCapture: $("btn-capture"),
      shopScreen: $("shop-screen"),
      cosmeticsScreen: $("cosmetics-screen"),
      pauseExtra: $("pause-extra"),
      evoStrip: $("evo-strip"),
      moodStrip: $("mood-strip"),
      lootStrip: $("loot-strip"),
      despBanner: $("desperation-banner"),
      vignette: $("vignette"),
      title: $("title-screen"),
      keeperScreen: $("keeper-screen"),
      keeperRow: $("keeper-row"),
      eggScreen: $("egg-screen"),
      eggRow: $("egg-row"),
      levelup: $("levelup-screen"),
      pause: $("pause-screen"),
      evoScreen: $("evolution-screen"),
      gameover: $("gameover-screen"),
      starterRow: $("starter-row"),
      levelupCards: $("levelup-cards"),
      levelupSub: $("levelup-sub"),
      pauseForm: $("pause-form"),
      pauseCare: $("pause-care"),
      evoFrom: $("evo-from"),
      evoTo: $("evo-to"),
      evoFromCv: $("evo-from-cv"),
      evoToCv: $("evo-to-cv"),
      evoToSide: $("evo-to-side"),
      evoPopFlash: $("evo-pop-flash"),
      debugEvoLog: $("debug-evo-log"),
      evoNote: $("evo-note"),
      goTitle: $("go-title"),
      goSub: $("go-sub"),
      goUnlock: $("go-unlock"),
      goSummary: $("go-summary"),
      debug: $("debug-panel"),
      joystick: $("joystick"),
      help: $("help-box"),
      tierDebug: $("tier-debug"),
      secretVeil: $("secret-veil"),
      brawlScreen: $("brawl-screen")
    };

    var params = {};
    try {
      var q = (location.search || "").replace(/^\?/, "").split("&");
      var i, p;
      for (i = 0; i < q.length; i++) {
        p = q[i].split("=");
        if (p[0]) params[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || "1");
      }
    } catch (e) {}
    /* Locked: only the developer passcode (js/devlock.js) turns this on. */
    debug = !!(D.devLock && D.devLock.allowDebug(params.debug));
    cleanHud = params.hud === "clean" || params.hud === "0" || params.hidepanel === "1" || params.hide === "1";
    if (params.seed) D._shotSeed = (parseInt(params.seed, 10) || 1) >>> 0;
    if (D.rarity && D.rarity.setDebugEnabled) {
      D.rarity.setDebugEnabled(debug && (params.tiers === "1" || params.tiers === "true" || params.tierdebug === "1"));
    }

    loadSave();
    perfProbe();
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    D.input.setup();
    D.input.bindJoystick($("joystick"), $("joy-base"), $("joy-knob"));
    if (navigator.maxTouchPoints > 0) $("joystick").classList.add("is-forced");
    (function bindReviveButton() {
      var btn = $("btn-revive");
      if (!btn || !D.input || !D.input.setTouchReviveHeld) return;
      function on(e) { e.preventDefault(); D.input.setTouchReviveHeld(true); btn.classList.add("is-held"); }
      function off() { D.input.setTouchReviveHeld(false); btn.classList.remove("is-held"); }
      btn.addEventListener("pointerdown", on);
      window.addEventListener("pointerup", off);
      window.addEventListener("pointercancel", off);
    })();

    D.input.on("confirm", function () {
      if (state === "brawl" && D.brawl) { D.brawl.confirm(); return; }
      confirmMenu();
    });
    D.input.on("back", function () {
      if (state === "brawl" && D.brawl) { D.brawl.back(); return; }
      if (state === "paused") setState("playing");
      else if (state === "shop") closeShop();
      else if (state === "keeper") { if (D.online && D.online.cancelSetup) D.online.cancelSetup(); setState("title"); }
      else if (state === "egg") setState("keeper");
      else if (state === "lobby" || state === "join") { if (D.online && D.online.leave) D.online.leave("back"); setState("title"); }
      else if (state === "gameover") { if (D.online && D.online.leave) D.online.leave("title"); setState("title"); run = null; }
    });
    D.input.on("pause", function () {
      if (state === "brawl" && D.brawl) { D.brawl.togglePause(); return; }
      /* 17z33 (Isaac): Escape with the skill cards up closes them (and drops the shield) instead of pausing */
      if (state === "playing" && levelWin.t > 0 && skillsUi.open) { toggleSkills(false); return; }
      togglePause();
    });
    D.input.on("nav", function (dir) {
      if (state === "brawl" && D.brawl) { D.brawl.nav(dir); return; }
      if (state !== "playing") focusMenu(dir);
    });
    D.input.on("zoom", function (z) {
      if (state !== "playing") return;
      showNoticeToast("Zoom " + Math.round(z.zoom * 100) + "%" + (z.sharp ? "  \u00b7  pixel-sharp" : "  \u00b7  wide view (a little soft)"));
      noticeToastTimer = 1.2;
    });
    D.input.on("capture", function () { if (state === "playing") tryCapture(); });
    D.input.on("dash", function () { doDash(); });   /* Dec 5: Shift */
    D.input.on("useMedicine", function () { if (state === "playing" && !(skillsUi.open && D.REROLL && D.REROLL.on && run && (statPickOn() || (run.skillPoints > 0 && run.skillOffer && run.skillOffer.length)))) doBurst(); });   /* Dec 4: R rerolls while the level-up cards are open */
    if ($("burst-chip")) $("burst-chip").addEventListener("click", function () { doBurst(); });
    /* E is the one interact key: the shop, a pylon or cache, a slime you can
     * catch, a DNA partner, in that order, whichever is in reach. (C and J
     * still work for catching and DNA; nothing on screen mentions them.) */
    D.input.on("interact", function () { interactNow(); });
    function interactNow() {
      var ct;
      if (state !== "playing") return;
      if (fenceSpotInRange() < 0 && !smashedEggNear() && merchantInRange()) { openShop(); return; }   /* (Dec 5: a wall spot, or a smashed egg right by you, comes before the castle's shop) */
      /* Night Siege: hold to put up a wall. Dec 5 (Isaac: "hold E, nothing happens"): the wall spots sit inside the reach
       * for rebuilding an egg, so once an egg had been smashed E always went to the egg (and failed without Drops). The
       * spot you're standing at comes first now; the egg is for when you're not at a spot. */
      var fsp = fenceSpotInRange(); if (fsp >= 0) { startFenceBuild(fsp); return; }
      if (nestRepairInRange()) { tryNestRepair(); return; }      /* Night Siege: rebuild a smashed egg */
      if (usableProp()) { tryUseProp(); return; }
      if (missionAuth && chestInReach()) { tryOpenChest(); return; }   /* a pylon's chest (17z33) */
      if (missionAuth && myCatchInReach()) { tryCapture(); return; }   /* a slime you beat, lying there to be caught (17z33) */
      if (!dnaBox && dnaMate()) { dnaAsk(); return; }
      if (!missionAuth) { ct = captureTarget(); if (ct) tryCapture({ enemy: ct }); }
    }

    /* ---- controller: the buttons a run needs, and steering the small windows ---- */
    function padPopup() {
      if (state !== "playing") return null;
      var b;
      if (dnaBox && (b = $("dna-box")) && !b.hidden) return b;
      if (elemOfferShown() && (b = $("elem-offer")) && !b.hidden) return b;
      if (evoOfferShown() && (b = $("evo-offer")) && !b.hidden) return b;
      if ((b = $("skills-panel")) && !b.hidden) return b;
      if ((b = $("stats-panel")) && !b.hidden) return b;
      return null;
    }
    function padButtons(box) {
      return Array.prototype.filter.call(box.querySelectorAll("button"), function (n) {
        return !n.hidden && !n.disabled && n.offsetParent !== null && !/close$/.test(n.id || "");
      });
    }
    function padMark(box, step) {
      var list = padButtons(box), i = +(box.getAttribute("data-pad") || 0);
      if (!list.length) return null;
      if (box.getAttribute("data-pad") == null || list.indexOf(box._padSel) < 0) i = 0;
      else i = (list.indexOf(box._padSel) + (step || 0) + list.length) % list.length;
      list.forEach(function (n, k) { n.classList.toggle("is-padsel", k === i); });
      box.setAttribute("data-pad", i);
      box._padSel = list[i];
      return list[i];
    }
    function padClose(box) {
      if (!box) return;
      if (box.id === "dna-box") dnaPick(-1);
      else if (box.id === "evo-offer") answerEvoOffer(false);
      else if (box.id === "skills-panel") toggleSkills(false);
      else if (box.id === "stats-panel") toggleStats(false);
    }
    function padActive() { return D.input.lastSource === "gamepad"; }
    D.input.on("nav", function (dir) {
      var box;
      if (!padActive() || !(box = padPopup())) return;
      padMark(box, dir);
    });
    D.input.on("confirm", function () {
      var box, b;
      if (!padActive() || !(box = padPopup())) return;
      b = box._padSel && box.contains(box._padSel) ? box._padSel : padMark(box, 0);
      if (b) { b.click(); sfx("ui"); }
      setTimeout(function () { var bx = padPopup(); if (bx) padMark(bx, 0); }, 60);
    });
    D.input.on("back", function () {
      var box;
      if (!padActive() || !(box = padPopup())) return;
      padClose(box);
    });
    D.input.on("padButton", function (b) {
      if (state !== "playing") return;
      if (b === "rb") doBurst();
      else if (b === "select") { if (skillsActive()) toggleSkills(); }
      else if (b === "r3") { if (statsActive()) toggleStats(); }
      else if (b === "l3") togglePvp();
      else if (b === "rt") sendPartnerAtAim();
    });
    setInterval(function () {
      var box = padActive() ? padPopup() : null;
      D.input.padMenu = !!box;
      if (box && !(box._padSel && box.contains(box._padSel) && box._padSel.offsetParent)) padMark(box, 0);
      if (!box) Array.prototype.forEach.call(document.querySelectorAll(".is-padsel"), function (n) { n.classList.remove("is-padsel"); });
    }, 120);

    /* ---- what the phone buttons need to know, and what they do ---- */
    D.hud = {
      act: function (what) {
        if (what === "burst") doBurst();
        else if (what === "skills") { if (skillsActive()) toggleSkills(); }
        else if (what === "stats") { if (statsActive()) toggleStats(); }
        else if (what === "inv") { if (D.inventoryUi) D.inventoryUi.toggle(); }
        else if (what === "pvp") togglePvp();
        else if (what === "interact") interactNow();
      },
      info: function () {
        var o = { on: !!(run && !run.ended && state === "playing"), egg: true }, ct, T;
        if (!o.on) return o;
        o.egg = isEggForm(run.form);
        T = myUlt();
        o.burstName = T ? T.name : "Warp";
        o.burstPct = run.burstLeft > 0 ? Math.round(100 * run.burstLeft / ((D.BURST && D.BURST.time) || 1)) : Math.floor(run.burst || 0);
        o.burstLive = run.burstLeft > 0;
        o.burstOn = !!D.BURST && !o.egg;
        o.act = fenceSpotInRange() >= 0 ? "Build" : merchantInRange() ? "Shop" : nestRepairInRange() ? "Fix egg" : usableProp() ? "Use" : null;
        if (!o.act) { ct = captureTarget(); if (ct && chargeReadyFor(ct)) o.act = "Catch"; }
        if (!o.act && !dnaBox && dnaMate()) o.act = "DNA";
        o.down = !!(run.downed || run.faint > 0);
        o.pvp = !!D.PVP;
        o.pvpUp = !!run.pvpFlag;
        return o;
      }
    };
    /* 17z33: the morph cinema can be skipped once it has started (click, tap, Space, Enter or Escape) */
    window.addEventListener("keydown", function (ev) {
      if (!evoCineOn || state !== "evolution") return;
      if (ev.key === " " || ev.key === "Enter" || ev.key === "Escape") { skipEvoCine(); ev.preventDefault(); ev.stopImmediatePropagation(); }
    }, true);
    window.addEventListener("pointerdown", function (ev) {
      if (!evoCineOn || state !== "evolution") return;
      skipEvoCine(); ev.preventDefault(); ev.stopImmediatePropagation();
    }, true);
    window.addEventListener("keydown", function (ev) {
      if (ev.repeat || state !== "playing") return;
      var tg = ev.target && ev.target.tagName;
      if (tg === "INPUT" || tg === "TEXTAREA") return;
      if (!dnaBox && skillsUi.open && (ev.key === "r" || ev.key === "R") && run && (statPickOn() || (run.skillPoints > 0 && run.skillOffer && run.skillOffer.length)) && D.REROLL && D.REROLL.on) { doReroll(); ev.preventDefault(); ev.stopImmediatePropagation(); return; }
      if (!dnaBox && skillsUi.open && statPickOn() && STAT_KEYS.indexOf(ev.key) >= 0 && run.statOffer[STAT_KEYS.indexOf(ev.key)]) {   /* Dec 4: the stat picks */
        pickStat(run.statOffer[STAT_KEYS.indexOf(ev.key)]); ev.preventDefault(); ev.stopImmediatePropagation(); return;
      }
      if (!dnaBox && skillsUi.open && skillsUi.cards && ev.key >= "1" && ev.key <= "9" && skillsUi.cards[+ev.key - 1]) {
        addSkill(skillsUi.cards[+ev.key - 1]); ev.preventDefault(); ev.stopImmediatePropagation(); return;
      }
      if (dnaBox) {
        if (ev.key >= "1" && ev.key <= "9") { dnaPick(+ev.key - 1); ev.preventDefault(); ev.stopImmediatePropagation(); }
        else if (ev.key === "n" || ev.key === "N" || ev.key === "Escape") { dnaPick(-1); ev.preventDefault(); ev.stopImmediatePropagation(); }
      }
    }, true);
    if ($("dna-hint")) $("dna-hint").addEventListener("click", function () { dnaAsk(); });
    /* F3: the performance readout (perf-hud.js), anywhere in the game */
    window.addEventListener("keydown", function (ev) {
      if (ev.repeat || ev.key !== "F3" || !D.perfHud) return;
      ev.preventDefault();
      D.perfHud.toggle();
    });
    window.addEventListener("keydown", function (ev) {
      if (!elemOfferShown() || ev.repeat || !/^[1-9]$/.test(ev.key)) return;
      if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName || "")) return;
      if (run.branchOffer) { if (ev.key === "1" || ev.key === "2") { pickBranch(ev.key === "1" ? "stay" : "go"); ev.preventDefault(); ev.stopPropagation(); } return; }
      var els = (D.CLEAR && D.CLEAR.elements) || [], k = +ev.key - 1;
      if (els[k]) { pickElement(els[k]); ev.preventDefault(); ev.stopPropagation(); }
    }, true);
    window.addEventListener("keydown", function (ev) {
      if (!evoOfferShown() || ev.repeat) return;
      if (ev.key === "y" || ev.key === "Y") answerEvoOffer(true);
      else if (ev.key === "n" || ev.key === "N") answerEvoOffer(false);
    });
    window.addEventListener("keydown", function (ev) {
      if (ev.repeat || !(ev.key === "t" || ev.key === "T")) return;
      if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName || "")) return;
      if (statsActive()) toggleStats();
    });
    /* 17z33: Report a bug (bug-report.js) */
    ["btn-pause-bug", "btn-go-bug"].forEach(function (id) { if ($(id)) $(id).addEventListener("click", function () { if (D.bugReport) D.bugReport.open(); }); });
    if ($("hud-emote")) $("hud-emote").addEventListener("click", function () { if (D.emotes) D.emotes.open(); });
    window.addEventListener("keydown", function (ev) {
      if (ev.repeat || debug || !(ev.key === "v" || ev.key === "V")) return;
      if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName || "")) return;
      togglePvp();
    });
    if ($("hud-pvp")) $("hud-pvp").addEventListener("click", function () { togglePvp(); });
    /* Dec 4: Z: choose your element from what your Clear Slime has soaked up */
    window.addEventListener("keydown", function (ev) {
      if (ev.repeat || debug || ev.key !== "z") return;
      if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName || "")) return;
      openElementMenu();
    });
    if ($("soak-chip")) $("soak-chip").addEventListener("click", function () { openElementMenu(); });
    if ($("elem-offer-later")) $("elem-offer-later").addEventListener("click", function () { declineElement(); });
    window.addEventListener("keydown", function (ev) {
      if (ev.repeat || !(ev.key === "k" || ev.key === "K")) return;
      if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName || "")) return;
      if (skillsActive()) toggleSkills();
    });
    if ($("skills-chip")) $("skills-chip").addEventListener("click", function () { toggleSkills(); });
    if ($("skills-close")) $("skills-close").addEventListener("click", function () { toggleSkills(false); });
    if ($("stats-chip")) $("stats-chip").addEventListener("click", function () { toggleStats(); });
    if ($("stats-close")) $("stats-close").addEventListener("click", function () { toggleStats(false); });
    if ($("btn-evo-yes")) $("btn-evo-yes").addEventListener("click", function () { answerEvoOffer(true); });
    if ($("btn-evo-no")) $("btn-evo-no").addEventListener("click", function () { answerEvoOffer(false); });
    D.input.on("menu", function () {
      if (state === "playing") setState("paused");
      else if (state === "paused") setState("playing");
      else if (state === "shop") closeShop();
    });
    D.input.on("source", function () {
      if (D.input && D.input.applyGlyphs) D.input.applyGlyphs();
      if (el.promptBar) {
        el.promptBar.setAttribute("data-source", D.input.lastSource);
      }
    });

    if (D.brawl && D.brawl.install) {
      D.brawl.install({
        sfx: sfx,
        isEggForm: isEggForm,
        onDone: function (m) {
          if (state === "brawl") setState("playing");
          if (m && m.skipped) addFloat(run.x, run.y - 28, "Brawl skipped — no challengers", "#ffe080");
          resumeAfterIntermission();
        },
        onSkip: function () {
          if (state === "brawl") setState("playing");
          if (run) addFloat(run.x, run.y - 28, "Brawl skipped — no challengers", "#ffe080");
          resumeAfterIntermission();
        }
      });
    }
    /* in a brawl, as on the map (Nov 21): your slime attacks by itself; a click or tap on a
     * fighter sends it after that one, on open ground it moves there (to get away) */
    window.addEventListener("pointerdown", function (e) {
      if (state !== "brawl" || !D.brawl || !D.brawl.clickAt || !e.target || e.target.id !== "game") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      var m = D.brawl.get && D.brawl.get();
      if (!m || m.phase !== "fight" || !m.localFights) return;
      var r = e.target.getBoundingClientRect(), gest = (D.input && D.input.camera) || { zoom: 1, rot: 0 }, w;
      var ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (D.gl && D.gl.screenToWorld) w = D.gl.screenToWorld(ptr, { x: m.camX, y: m.camY, viewW: r.width, viewH: r.height, zoom: gest.zoom || 1, rot: gest.rot || 0 });
      else w = { x: m.camX + (ptr.x - r.width / 2), y: m.camY + (ptr.y - r.height / 2) };
      D.brawl.clickAt(w.x, w.y);
    });
    if ($("brawl-atk")) {
      $("brawl-atk").addEventListener("click", function (e) {
        e.preventDefault();
        if (D.brawl && D.brawl.queueAttack) D.brawl.queueAttack();
      });
    }
    if ($("btn-brawl-resume")) {
      $("btn-brawl-resume").addEventListener("click", function () {
        if (D.brawl) D.brawl.togglePause();
      });
    }
    if ($("btn-brawl-skip")) {
      $("btn-brawl-skip").addEventListener("click", function () {
        if (D.brawl && D.brawl.get && D.brawl.get()) {
          var m = D.brawl.get();
          if (D.brawl.forcePhase) D.brawl.forcePhase("result");
          else if (D.brawl.finish) D.brawl.finish();
        }
      });
    }

    if ($("btn-cpu-minus")) $("btn-cpu-minus").addEventListener("click", function () { setCpuBots(selectedCpuBots - 1); sfx("ui"); });
    if ($("btn-cpu-plus")) $("btn-cpu-plus").addEventListener("click", function () { setCpuBots(selectedCpuBots + 1); sfx("ui"); });
    if ($("btn-cabinet")) $("btn-cabinet").addEventListener("click", function () { setState("cosmetics"); sfx("ui"); });
    if ($("btn-log")) $("btn-log").addEventListener("click", function () { if (D.evoLog) D.evoLog.open(); sfx("ui"); });
    if ($("btn-pause-log")) $("btn-pause-log").addEventListener("click", function () { if (D.evoLog) D.evoLog.open(); sfx("ui"); });
    if ($("btn-cosmetics-back")) $("btn-cosmetics-back").addEventListener("click", function () { setState("title"); sfx("ui"); });
    $("btn-start").addEventListener("click", function () {
      if (!isUnlocked(selectedStarter)) return;
      setState("keeper");
    });
    if ($("btn-shop-close")) $("btn-shop-close").addEventListener("click", function () { closeShop(); });
    if ($("btn-capture")) $("btn-capture").addEventListener("click", function () { if (state === "playing") tryCapture(); });
    /* 17z33: the war map, from the pause menu (it opens over the game, which carries on) or the side meter */
    if ($("btn-warmap")) $("btn-warmap").addEventListener("click", function () { if (state === "paused" && $("btn-resume")) $("btn-resume").click(); if (D.warUi) D.warUi.toggle(true); });
    if ($("hud-side")) { $("hud-side").style.cursor = "pointer"; $("hud-side").addEventListener("click", function () { if (D.warUi) D.warUi.toggle(); }); }
    if ($("btn-keeper-start")) {
      $("btn-keeper-start").addEventListener("click", function () { confirmKeeperAndStart(); });
    }
    if ($("btn-keeper-back")) {
      $("btn-keeper-back").addEventListener("click", function () { setState("title"); });
    }
    if ($("btn-egg-start")) {
      $("btn-egg-start").addEventListener("click", function () { confirmEggAndStart(); });
    }
    if ($("btn-egg-all")) {
      /* every egg at once (egg-grid.js); the hill picker follows what you choose */
      $("btn-egg-all").addEventListener("click", function () { if (D.eggGrid) D.eggGrid.open({ onPick: function (id) { if (D.titleScene && D.titleScene.syncEgg) D.titleScene.syncEgg(); renderEggSelect(); } }); });
    }
    if ($("btn-egg-back")) {
      $("btn-egg-back").addEventListener("click", function () { setState("title"); });
    }
    $("btn-help").addEventListener("click", function () {
      helpOn = !helpOn;
      el.help.hidden = !helpOn;
    });
    $("btn-pause").addEventListener("click", togglePause);
    $("btn-resume").addEventListener("click", function () { setState("playing"); });
    $("btn-quit").addEventListener("click", function () { if (D.online && D.online.leave) D.online.leave("quit"); endRun(); setState("title"); run = null; });
    $("btn-retry").addEventListener("click", function () {
      /* Online: back to the lobby together instead of a private restart. */
      if (D.online && D.online.afterRun && D.online.afterRun()) { run = null; return; }
      var s = run ? run.starter : selectedStarter;
      startRun(s);
    });
    $("btn-title").addEventListener("click", function () { if (D.online && D.online.leave) D.online.leave("title"); setState("title"); run = null; });
    $("btn-mute").addEventListener("click", function () {
      muted = !muted;
      if (D.audio) D.audio.setMuted(muted);
      $("btn-mute").textContent = muted ? "\u2715" : "\u266a";
      $("btn-mute").title = muted ? "Sound is off" : "Sound is on";
    });
    if ($("btn-music")) {
      var paintMusic = function () { var on = !D.audio || D.audio.musicOn(); $("btn-music").classList.toggle("is-off", !on); $("btn-music").title = on ? "Music is on" : "Music is off"; };
      paintMusic();
      $("btn-music").addEventListener("click", function () { if (D.audio) D.audio.setMusic(!D.audio.musicOn()); paintMusic(); });
    }
    if ($("btn-side") && D.turf) $("btn-side").addEventListener("click", function () {
      /* back to the run, then the messenger asks again */
      if (state === "paused" && $("btn-resume")) $("btn-resume").click();
      D.turf.ask(); sfx("ui");
    });
    if ($("btn-gpu-help") && D.gpuHelp) $("btn-gpu-help").addEventListener("click", function () { D.gpuHelp.show(); sfx("ui"); });
    if ($("btn-perf") && D.perfHud) {
      var paintPerfBtn = function () { $("btn-perf").textContent = D.perfHud.isOn() ? "Performance: On" : "Performance: Off"; };
      D.perfHud.onChange = function () { paintPerfBtn(); persistSettings(); };
      $("btn-perf").addEventListener("click", function () { D.perfHud.toggle(); sfx("ui"); });
      paintPerfBtn();
    }
    if ($("btn-fx")) {
      $("btn-fx").addEventListener("click", function () {
        reducedFx = !reducedFx;
        D.reducedFx = reducedFx;
        persistSettings();
        $("btn-fx").textContent = reducedFx ? "Effects: Reduced" : "Effects: Full";
        sfx("ui");
      });
    }

    var dbgBtns = el.debug.querySelectorAll("button[data-dbg]");
    var bi;
    for (bi = 0; bi < dbgBtns.length; bi++) {
      dbgBtns[bi].addEventListener("click", (function (n) {
        return function () { debugAction(n); };
      })(dbgBtns[bi].getAttribute("data-dbg")));
    }

    if ($("btn-hide-debug")) {
      $("btn-hide-debug").addEventListener("click", function () { setCleanHud(true); });
    }

    /* Debug keys: F food, H happy, X xp, E meet evo, K hurt, U hide panel */
    window.addEventListener("keydown", function (ev) {
      if (!debug) return;
      if (ev.key === "u" || ev.key === "U") { setCleanHud(!cleanHud); return; }
      if (ev.key === "X") debugAction("xp");
      if (ev.key === "E") debugAction("evo");
      if (ev.key === "y" || ev.key === "Y") debugAction("hatch");
      if (ev.key === "1") debugAction("seedling");
      if (ev.key === "2") debugAction("training");
      if (ev.key === "3") debugAction("knight");
      if (ev.key === "4") debugAction("baron");
      if (ev.key === "K") debugAction("hurt");
      if (ev.key === "M") debugAction("hurtbud");
      if (ev.key === "]" || ev.key === ".") debugAction("cycle");
      if (ev.key === "[" || ev.key === ",") debugAction("cycleback");
      if (ev.key === "b" || ev.key === "B") debugAction("eval");
      if (ev.key === "=" || ev.key === "$" || ev.key === "+") debugAction("bits");
      if (ev.key === "o" || ev.key === "O") debugAction("shop");
      if (ev.key === "v" || ev.key === "V") debugAction("capture");
      if (ev.key === "n" || ev.key === "N") debugAction("charge");
      if (ev.key === "j" || ev.key === "J") debugAction("brawl");
      if (ev.key === "L") debugAction("overtime");
      if (ev.key === "T") debugAction("healorb");
      if (ev.key === "Z") debugAction("farmdue");
    });

    function finishBoot() {
      stampHudIcons();
      setState("title");
      requestAnimationFrame(frame);
    }
    var bootP = loadSave();
    if (D.storage) {
      bootP = bootP.then(function () { return D.storage.loadSettings(); }).then(function (s) {
        if (s && s.reducedFx) { reducedFx = true; D.reducedFx = true; }
        if (s && s.perfHud && D.perfHud && !D.perfHud.isOn()) D.perfHud.set(true);
        if (s && s.selectedKeeper && isKnownKeeper(s.selectedKeeper)) selectedKeeper = s.selectedKeeper;
        if (s && s.selectedEgg) selectedEgg = s.selectedEgg;
        if (s && s.mode && modeDef(s.mode)) selectedMode = s.mode;
        if (s && s.cpuBots != null) selectedCpuBots = Math.max(0, Math.min(((D.BRAWL_CFG && D.BRAWL_CFG.botCountMax) || 5), s.cpuBots | 0));
        renderPartyOption();
      });
      if (D.cosmetics && D.cosmetics.load) {
        bootP = Promise.resolve(bootP).then(function () { return D.cosmetics.load(); }).then(function () {
          renderPartyOption();
          if (D.cosmetics.applyDom) D.cosmetics.applyDom();
          if (D.cosmetics.onChange) D.cosmetics.onChange(function () { renderPartyOption(); });
        });
      }
    }
    if (D.sprites && D.sprites.loadOfficial) {
      bootP = Promise.resolve(bootP).then(function () { return D.sprites.loadOfficial(); });
    }
    if (D.sprites && D.sprites.loadKeeper) {
      bootP = Promise.resolve(bootP).then(function () { return D.sprites.loadKeeper(); });
    }
    if (D.sprites && D.sprites.loadEggs) {
      bootP = Promise.resolve(bootP).then(function () { return D.sprites.loadEggs(); });
    }
    Promise.resolve(bootP).then(finishBoot).catch(finishBoot);
  }

  D.state = state;
  D.uiSfx = function (name) { sfx(name); };
  /* Narrow bridge for js/net/online.js (online play). */
  D.bridge = {
    getAuth: function () { return missionAuth; },
    setAuth: function (auth, localId) {
      missionAuth = auth;
      D.missionAuth = auth;
      if (localId) missionLocalId = localId;
      missionEvents = [];
      holdAuthEvents(auth);
    },
    localId: function () { return missionLocalId; },
    account: function () { return missionAccount(); },
    persist: function (acc) {
      if (D.cosmetics && D.cosmetics.applyAuthoritative) D.cosmetics.applyAuthoritative(acc);
      applyAuthoritativeAccount(acc);
    },
    view: function () { return { w: viewW, h: viewH }; },
    toast: function (text, cls) { showNoticeToast(text, cls); },
    float: function (x, y, text, color) { addFloat(x, y, text, color); },
    endRun: function () { endRun(); },
    dropRun: function () { run = null; missionAuth = null; D.missionAuth = null; },
    pushEvents: function (list) { if (list && list.length) Array.prototype.push.apply(missionEvents, list); },
    selected: function () { return { keeper: selectedKeeper, egg: selectedEgg, starter: selectedStarter }; },
    isDebug: function () { return debug; }
  };
  D.getRun = function () { return run; };
  /* 17z33 (Isaac): Night Siege isn't about the biomes, so nothing on screen about them there: no "Entering ...",
   * no side, standing or war map, no war news. (The war itself is already off there: siege-sim noWar.) */
  var NO_BIOME_INFO = { siege: 1, versus: 1, duel: 1 };
  D.biomeInfoOff = function () { return !!(run && NO_BIOME_INFO[run.mode]); };
  /* 17z33: the war map and war alerts (war-ui.js) read the fronts and beaten lords the host sends */
  D.warHud = { battles: function () { return battles; }, fronts: function () { return fronts; }, lordsDown: function () { return lordsDown; }, toast: function (t, c) { showNoticeToast(t, c); }, name: biomeName, color: warColor };
  if (D.hitFx) D.hitFx.attach({ particle: addParticle, reduced: function () { return reducedFx; } });
  /* for the profile card */
  D.setKeeper = function (id) { if (isKnownKeeper(id)) selectedKeeper = id; };
  D.saveInfo = function () {
    var n = 0, i, list = pickerEggs();
    for (i = 0; i < list.length; i++) if (eggState(list[i]).open) n += 1;
    var mt = {}, k;
    for (k in (save.memories || {})) if (save.memories[k] && save.memories[k].tier) mt[k] = save.memories[k].tier;
    return { eggs: n, eggsTotal: list.length, bestTime: save.bestTime || 0, bestForm: save.bestForm || "", memTiers: mt };
  };
  D.getState = function () { return state; };
  D.localSimId = function () { return missionLocalId; };
  D.cursorWorld = function () { var p = D.input && D.input.pointer; return p && p.inCanvas && run ? screenToWorldPt(p) : null; };
  D.noticeToast = function (t, c) { if (state === "playing") { showNoticeToast(t, c); noticeToastTimer = 4; } };
  D.debugAction = debugAction;
  D.startRun = startRun;
  D.getMissionAuth = function () { return missionAuth; };
  /* tell the simulation something on this player's behalf (host, solo, or a guest's stand-in) */
  /* dev console: DBH.wevForce("outbreak" | "surge" | "rampage") starts a world event now (host only, event-sim.js) */
  D.wevForce = function (kind) { return !!(missionAuth && missionAuth.sim && missionAuth.sim.wevForce && missionAuth.sim.wevForce(kind)); };
  D.useBagItem = function (id) { return useBagItem(id); };
  D.simAct = function (intent) { if (!missionAuth || !intent) return null; intent.id = missionLocalId; return missionAuth.act(intent); };
  D.startBrawl = startBrawl;
  D.maybeStartBrawl = maybeStartBrawl;
  D.resumeAfterIntermission = resumeAfterIntermission;
  D.ensureSession = ensureSession;
  D.getSession = function () { return run && run.session; };
  D.getBrawl = function () { return D.brawl && D.brawl.get ? D.brawl.get() : null; };
  D.getSelectedKeeper = function () { return selectedKeeper; };
  D.setSelectedKeeper = function (id) { if (isKnownKeeper(id)) selectedKeeper = id; };
  D.getSelectedEgg = function () { return selectedEgg; };
  /* what js/hub.js reads and sets: the same choices the old menus made */
  function menuEggs() {
    var list = pickerEggs(), out = [], i, d, st, firstOpen = null, kinds, FL = D.FLAVORS || {};
    for (i = 0; i < list.length; i++) {
      d = list[i]; st = eggState(d);
      if (st.open && !firstOpen) firstOpen = d;
      kinds = (d.siblings || []).map(function (s) { var x = eggDefOf(s); return x && x.flavor && FL[x.flavor] ? FL[x.flavor] : null; }).filter(Boolean);
      out.push({ id: d.id, name: d.name, frame: d.frame, locked: !st.open, hatch: d.hatch, kinds: kinds.length, element: d.element || null, premium: d.premium || null, seedCore: !!d.seedCore,
        seeds: !st.open && d.element && !d.premium && D.lab && D.lab.seedCount ? D.lab.seedCount(d.element) : 0,
        blurb: st.open ? (kinds.length > 1 ? "Hatches one of " + kinds.length + " " + (d.element || "") + " slimes, at random: " + kinds.map(function (f) { return f.name + " (" + f.says + ")"; }).join(", ") + "." : (d.blurb || ""))
          : "Locked. Start as a Clear Slime and take " + (((D.CLEAR || {}).names || {})[d.element] || "this element") + " at level 5 to open it for good." });
    }
    out.push({ id: "random", name: "Random egg", frame: firstOpen ? firstOpen.frame : "egg_08", random: true, locked: false, blurb: "A surprise: any egg you have opened." });
    return out;
  }
  D.menu = { focus: function () { focusMenu(); },
    go: function (s) { setState(s); sfx("ui"); },
    start: function () { confirmEggAndStart(); },
    name: function () { return (D.profile && D.profile.name && D.profile.name()) || ""; },
    keeper: function () { return selectedKeeper; },
    setKeeper: function (id) { if (isKnownKeeper(id)) { selectedKeeper = id; persistSettings(); } },
    egg: function () { return selectedEgg; },
    setEgg: function (id) { selectedEgg = id; persistSettings(); },
    eggs: menuEggs,
    /* what you've raised so far (rarity.js noteDiscovery): species reached and morphs taken, for the egg grid's paths */
    discoveries: function () { return (save && save.discoveries) || { species: {}, edges: {} }; },
    eggFrame: function () { var l = menuEggs(), i; for (i = 0; i < l.length; i++) if (l[i].id === selectedEgg) return l[i].frame; return l.length ? l[0].frame : "egg_08"; },
    cpu: function () { return selectedCpuBots; },
    mode: function () { return selectedMode; },
    modes: function () { return (D.MODES && (D.MODES.shown || D.MODES.list)) || []; },
    setMode: function (id) { if (modeDef(id)) { selectedMode = id; persistSettings(); } return selectedMode; },
    setCpu: function (n) { return setCpuBots(n); },
    cpuMax: function () { return (D.BRAWL_CFG && D.BRAWL_CFG.botCountMax != null) ? D.BRAWL_CFG.botCountMax : 5; },
    online: function () { return !!online(); },
    eggsSeen: function () { save.hub = save.hub || {}; save.hub.eggsSeen = D.saveInfo().eggs; writeSave(); },
    /* three forms of your egg's line for the Discoveries tile: shown if you have reached them, shadows if not */
    route: function () {
      var L = lineStages(selectedEgg === "random" ? "plub" : selectedEgg), seen = (save.discoveries && save.discoveries.species) || {};
      return [L.training, L.knight, L.baron].map(function (id) { return { id: id, seen: !!seen[id] }; });
    },
    memoryText: memoryText,
    gear: function () { return D.items ? D.items.summary() : []; },
    info: function () {
      var i = D.saveInfo(), h = save.hub || {};
      return { eggs: i.eggs, eggsTotal: i.eggsTotal, eggsSeen: h.eggsSeen == null ? i.eggs : h.eggsSeen, bits: D.cosmetics && D.cosmetics.bits ? D.cosmetics.bits() : 0 };
    }
  };
  D.setSelectedEgg = function (id) { selectedEgg = id; };
  D.getCpuBots = function () { return selectedCpuBots; };
  D.setCpuBots = setCpuBots;
  D.doHatch = doHatch;
  D.grantUnlock = grantUnlock;
  D.forceLineStage = forceLineStage;
  D.forceSpecies = forceSpecies;
  D.forceWeather = forceWeather;
  D.getWeather = function () { return run && run.weather; };
  D.cycleSpecies = cycleSpecies;
  D.evaluateBranches = showBranchEval;
  D.evoStats = evoStats;
  D.checkEvolution = checkEvolution;
  D.isEggForm = isEggForm;
  D.isDebug = function () { return debug; };
  D.setCleanHud = setCleanHud;
  D.isCleanHud = function () { return cleanHud; };
  D.debugClearEnemies = function () { enemies.length = 0; if (missionAuth && missionAuth.sim) missionAuth.sim.enemies.length = 0; };
  D.openShop = openShop;
  D.closeShop = closeShop;
  D.buyShopItem = buyShopItem;
  D.tryCapture = tryCapture;
  D.fillCaptureCharge = fillCaptureCharge;
  D.setCaptureKills = function (n) { var v = setCaptureKills(n); updateHud(); if (state === "shop") renderShop(); return v; };
  D.getCaptureKills = captureKills;
  D.chargeReadyFor = chargeReadyFor;
  D.addToBag = function (id, n) { if (!run) return 0; addToBag(id, n); updateHud(); return bagCount(id); };
  D.bagCount = bagCount;
  D.giveBits = function (n) { if (!run) return 0; grantBits(n == null ? 100 : n); if (state === "shop") renderShop(); updateHud(); return run.bits; };
  D.getBank = function () { return (save.vault || []).slice(); };
  D.getSave = function () { return save; };
  D.swapAlly = swapAlly;
  D.useItem = useBagItem;
  D.spawnAlly = spawnAlly;
  D.clearFx = function () { floats.length = 0; particles.length = 0; if (D.attackFx) D.attackFx.clear(); };
  D.setState = setState;
  D.clearLevelUp = function () {
    pendingLevels = 0;
    if (state === "levelup") setState("playing");
  };
  D.step = function (seconds) {
    var left = seconds == null ? 0.05 : seconds;
    var n;
    if (state === "playing" && run && !run.ended) {
      while (left > 0) {
        n = Math.min(0.05, left);
        updatePlaying(n);
        left -= n;
      }
    } else if (state === "brawl" && D.brawl && D.brawl.update) {
      while (left > 0) {
        n = Math.min(0.05, left);
        D.brawl.update(n);
        left -= n;
      }
    }
    draw();
    updateHud();
    return run ? run.time : 0;
  };
  D.redraw = function () { draw(); updateHud(); };
  D.getEnemies = function () { return enemies.slice(); };
  D.getBullets = function () { return bullets.slice(); };
  function spawnDebugEnemy(type, x, y, opts) {
    opts = opts || {};
    if (!run) return null;
    var def = D.ENEMIES[type];
    var sp = D.SPECIES[type] || {};
    if (!def && !sp.id && !sp.name) return null;
    var cfg = D.EMPEROR_SPAWN || {};
    var fieldEmperor = !!opts.fieldEmperor;
    var baseHp = (def && def.hp) || 16;
    var hpMul = fieldEmperor ? (cfg.hpMul != null ? cfg.hpMul : 8) : 1;
    var px = x != null ? x : run.x + 48;
    var py = y != null ? y : run.y;
    var e = {
      _id: nextId++,
      type: type,
      x: px,
      y: py,
      hp: baseHp * hpMul,
      maxHp: baseHp * hpMul,
      facing: px < run.x ? 1 : -1,
      flash: 0,
      hitCd: 0,
      hitCdM: 0,
      slow: 1,
      slowTime: 0,
      radius: (def && def.radius) || actorRad(type) || 12,
      dead: false,
      emperor: fieldEmperor,
      dmgMul: fieldEmperor ? (cfg.dmgMul != null ? cfg.dmgMul : 1.45) : 1
    };
    if (opts.hpRatio != null) e.hp = Math.max(1, e.maxHp * opts.hpRatio);
    enemies.push(e);
    if (D.sprites && D.sprites.preloadSpecies) D.sprites.preloadSpecies(type, true);
    return e;
  }
  D.debugSpawn = function (type, x, y, opts) { return spawnDebugEnemy(type, x, y, opts); };
  /* testers: put an ordinary wild slime near you (dx, dy from where you stand) */
  D.debugWild = function (type, dx, dy) { var s = missionAuth && missionAuth.sim; if (!s || !run) return null; return s.spawnEnemy(type || "plub", { keepType: true, x: run.x + (dx || 0), y: run.y + (dy || 0) }); };
  /* testers: jump to a Job level with a skill point in hand (to try a fork of the element fan: 10, 20, 30) */
  D.debugJobLevel = function (n) {
    var s = missionAuth && missionAuth.sim, p = s && (s.player(s.localId) || s.players[0]);
    if (!p) return null;
    p.level = Math.max(1, n | 0); p.xp = 0; p.xpNext = s._xpNeeded(p.level); p.skillPoints = (p.skillPoints || 0) + 1; p.skillOffer = null;
    s._stampSkills(p); s._rollOffer(p);
    return { level: p.level, offer: p.skillOffer, skills: p.skills };
  };
  /* testers: put a Crowned slime (data.js CROWNED) beside you */
  D.debugWildHorde = function (dx, dy, n) { var s = missionAuth && missionAuth.sim; if (!s || !run) return null; if (!s.enemies.some(function (e) { return !e.dead; })) s.spawnEnemy("plubi", { keepType: true, quiet: true, x: run.x + 2000, y: run.y }); var H = s._spawnWildHorde({ x: run.x + (dx == null ? 320 : dx), y: run.y + (dy || 0) }, null, n); return H ? H.n : 0; };
  D.debugHorde = function (n, type) { var s = missionAuth && missionAuth.sim, p = s && s.player(missionLocalId), i, out = []; if (!p) return null; p.hordeSlots = Math.max(p.hordeSlots || 0, n || 3); for (i = 0; i < (n || 3); i++) out.push(s._hordeJoin(p, type || "plubi", run.x + 40 + i * 20, run.y + (i % 2 ? 30 : -30))); return out.length; };
  D.debugCrown = function (type, dx) { var s = missionAuth && missionAuth.sim; if (!s || !run) return null; return s.spawnEnemy(type || "plubar", { crown: true, keepType: true, x: run.x + (dx == null ? 150 : dx), y: run.y }); };
  D.setView = function (x, y) {
    if (run) { run.x = x; run.y = y; }
    camX = x; camY = y;
  };
  D.getCam = function () { return { x: camX, y: camY, w: viewW, h: viewH, zoom: camZoom(), rot: camRot(), seed: run && run.worldSeed }; };
  D.getFps = function () { return fps; };
  D.glInfo = function () { return (D.gl && D.gl.renderer && D.gl.renderer.info) ? D.gl.renderer.info() : { ok: false, webgl: false, fullFrameBlit: false }; };
  Object.defineProperty(D, "reducedFx", { get: function () { return reducedFx; }, set: function (v) { reducedFx = !!v; } });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window);
