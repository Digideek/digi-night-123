/* Slime Time — hard evolution (Nov 13).
 *
 * 1. Stage gates. Every evolution OUT of a stage needs a minimum battle
 *    time spent in the current form AND a minimum level, on top of the
 *    branch's own (secret) requirements. Seedling: 2 min, Squire: 5 min,
 *    and it keeps climbing. Ranch visits and brawls do not count.
 * 2. Held-back routes (below). Dec 4: the diet and vegetable routes went with feeding.
 *
 * Load order: after evolution-tree.js, species-catalog.js, rarity.js and
 * evo-stat-gates.js, so this wrapper sits outermost.
 */
(function (global) {
  "use strict";

  var D = global.DBH = global.DBH || {};
  var TREE = D.EVO_TREE || global.EVO_TREE || null;

  /* Dec 5 (Isaac: "the first three morphs came pretty quick... make them five levels apart, every time"): a morph every
   * five levels: Squire at 5, Knight at 10, Baron at 15, King at 20; the Emperor stays at 28 (and after 30 minutes of run).
   * Was 3, 8, 14, 20, 28. (No route's own level is above these, so these are the levels.) */
  var STAGE_GATES = {
    "Seedling I":   { minFormTime: 120,  minLevel: 5 },
    "Seedling II":  { minFormTime: 300,  minLevel: 10 },
    /* minRunTime (Nov 20): the run must have gone on this long first, so an Emperor is never under an hour */
    "Knight":   { minFormTime: 480,  minLevel: 15, minRunTime: 600 },
    "Warden":    { minFormTime: 600,  minLevel: 20, minRunTime: 1500 },
    "Baron": { minFormTime: 720,  minLevel: 20, minRunTime: 1800 },
    "King": { minFormTime: 900,  minLevel: 28, minRunTime: 3600 },   /* Dec 5 (Isaac): the Emperor stays at 28 */
    "Emperor":     { minFormTime: 1200, minLevel: 30 },
    "Emperor+":    { minFormTime: 1500, minLevel: 35 }
  };

  function stageOf(id) {
    var sp = TREE && TREE.species && TREE.species[id];
    return sp ? sp.stage : null;
  }

  function gateFor(fromId) {
    return STAGE_GATES[stageOf(fromId)] || null;
  }

  /* Dec 4 (Isaac, b174: "make it level only"): morphing goes on level. Health, time in the form, how long the run
   * has gone and the hidden stat caps no longer count. Routes with something special of their own (knockouts of a
   * kind, getting knocked out, an item, a partner, a hold, a secret mood or hour) keep that one thing on top of level.
   * One time rule stays (Isaac, Dec 4): the final morph, King to Emperor, needs the run to be FINAL_RUN_TIME old. */
  var LEVEL_ONLY = true;
  var FINAL_RUN_TIME = 1800;   /* 30 minutes */
  function levelOnlyStats(stats) {
    if (!LEVEL_ONLY || !stats || stats._levelOnly) return stats;
    var s = {}, k;
    for (k in stats) if (Object.prototype.hasOwnProperty.call(stats, k)) s[k] = stats[k];
    s.hpRatio = 1;
    s.formTime = null;
    s._runTime = stats.runTime;
    s.runTime = null;
    s.debugBypassCaps = true;
    s._levelOnly = true;
    return s;
  }

  function stageGateMet(stats) {
    if (!stats || stats.ignoreStageGate) return true;
    var g = STAGE_GATES[stats._fromStage];
    if (!g) return true;
    if ((stats.level || 0) < g.minLevel) return false;
    if (LEVEL_ONLY) return !(stats._fromStage === "King" && stats._runTime != null && stats._runTime < FINAL_RUN_TIME);
    /* Older callers that do not track time in form are not blocked by time. */
    if (stats.formTime != null && stats.formTime < g.minFormTime) return false;
    if (g.minRunTime && stats.runTime != null && stats.runTime < g.minRunTime) return false;
    return true;
  }

  var inner = null;
  function conditionsMetWrapped(cond, stats) {
    stats = levelOnlyStats(stats || {});
    if (!stageGateMet(stats)) return false;
    /* held-back routes: only for a partner that was told "not yet" in this form */
    if (cond && cond.minHolds != null && (stats.formHolds || 0) < cond.minHolds) return false;
    return inner ? inner(cond, stats) : true;
  }

  /* ---------- Vegetable routes ---------- */
  function standardOf(fromId) {
    var list = (TREE.branches[fromId] || []), i, best = null;
    for (i = 0; i < list.length; i++) {
      if (list[i].kind === "standard" && (!best || list[i].existingGate)) best = list[i];
    }
    return best || list[0] || null;
  }
  function baseConds(fromId) {
    var std = standardOf(fromId), c = (std && std.conditions) || {}, out = {}, k;
    var keep = ["minLevel", "minHpRatio"];
    for (k = 0; k < keep.length; k++) if (c[keep[k]] != null) out[keep[k]] = c[keep[k]];
    return out;
  }
  function idsAtStage(stage) {
    var out = [], id;
    for (id in TREE.species) if (Object.prototype.hasOwnProperty.call(TREE.species, id) && TREE.species[id].stage === stage) out.push(id);
    return out;
  }
  /* ---------- Held-back routes ----------
   * Secret, like the rest. A partner kept in its form past the first offer
   * can turn into something it otherwise never would. Checked ahead of the
   * ordinary special routes. */
  var HOLD_ROUTES = [
    ["plubel", "pom", 1], ["plub", "pomar", 1], ["nimb", "halmor", 1],
    ["plubar", "porboom", 1], ["nimbor", "morbaro", 1], ["pluboom", "pomorus", 2]
  ];
  function addHoldRoutes() {
    var i, r, list, n = 0;
    for (i = 0; i < HOLD_ROUTES.length; i++) {
      r = HOLD_ROUTES[i];
      if (!TREE.species[r[0]] || !TREE.species[r[1]]) continue;
      list = TREE.branches[r[0]] = TREE.branches[r[0]] || [];
      var cond = baseConds(r[0]);
      cond.minHolds = r[2];
      list.push({ from: r[0], to: r[1], kind: "special", priority: 66, conditions: cond, held: true, diet: true, secret: true, note: "held-back route" });   /* "diet" = checked with the other added routes */
      n += 1;
    }
    return n;
  }

  var routesAdded = 0;   /* Dec 4: the vegetable routes went with feeding */

  var installed = false;
  function install() {
    if (installed) return api;
    TREE = D.EVO_TREE || global.EVO_TREE || TREE;
    if (!TREE) return api;
    inner = TREE.conditionsMet;
    TREE.conditionsMet = conditionsMetWrapped;
    addHoldRoutes();
    if (D.pickEvolution && !D.pickEvolution._hard) {
      var orig = D.pickEvolution;
      var wrapped = function (fromId, stats) {
        var s = {}, k;
        stats = stats || {};
        for (k in stats) if (Object.prototype.hasOwnProperty.call(stats, k)) s[k] = stats[k];
        s._fromStage = stageOf(fromId);
        s = levelOnlyStats(s);
        var picked = orig(fromId, s);
        /* The catalog's existing-gate preference does not know diet keys,
         * so check the diet routes directly. They outrank standard / food /
         * fallback picks but not warp, warden, fusion, mode or dark. */
        var list = (TREE.branches[fromId] || []), i, best = null;
        for (i = 0; i < list.length; i++) {
          if (!list[i].diet) continue;
          if (!TREE.conditionsMet(list[i].conditions, s)) continue;
          if (!best || (list[i].priority || 0) > (best.priority || 0)) best = list[i];
        }
        if (best && (!picked || (picked.priority || 0) <= (best.priority || 0))) return best;
        return picked;
      };
      wrapped._hard = true;
      D.pickEvolution = wrapped;
    }
    installed = true;
    return api;
  }

  var api = {
    STAGE_GATES: STAGE_GATES,
    get levelOnly() { return LEVEL_ONLY; },
    FINAL_RUN_TIME: FINAL_RUN_TIME,
    gateFor: gateFor,
    stageOf: stageOf,
    install: install,
    get routesAdded() { return routesAdded; }
  };
  D.evoHard = api;
  install();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
