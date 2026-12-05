/* Slime Time — the Clear Slime's own moves (Dec 4, Isaac: "the clear line should focus... mainly on physical attacks,
 * so like agility attacks, straight attacks, critical attacks... make some physical moves that it can spec into, spend
 * its skill points on"; "I like all five of those moves... put them all in with their own animations").
 *
 * A Clear Slime has no element, so no element fan (moves.js MOVE_FAN). Instead it can put its skill points into these,
 * all physical (they grow with Strength and come round faster with Agility/Dexterity, like claws and bites):
 *   Body Slam   a straight, heavy hit on whatever is in front: wide, slow, knocks enemies flying
 *   Quickstep   an agility dash: a streak of afterimages slices through a line of enemies
 *   Rebound     it bounces from one enemy to the next, hitting each one
 *   Flurry      a burst of rapid little jabs, and much quicker as it levels
 *   Weak Spot   a passive (skill-tree.js CLEAR_PASSIVES): every few hits is a sure critical
 * They are open from the start (no forks). Learned ones stay if the slime later takes an element.
 * Drawn by clear-fx.js. */
(function (root) {
  var D = root.DBH; if (!D || !D.WEAPONS || !D.MOVE_META) return;
  var W = D.WEAPONS, META = D.MOVE_META;
  var COL = "#e8f4ff", GLOW = "#ffffff";
  var MOVES = {
    bodySlam: { name: "Body Slam", type: "arc", summary: "Throws its whole body forward in one heavy slam. Hits everything in front of it and knocks it flying.",
      levels: [
        { damage: 26, cooldown: 1.5, range: 54, arc: 1.6, duration: 0.22, knockback: 150 },
        { damage: 34, cooldown: 1.42, range: 58, arc: 1.7, duration: 0.22, knockback: 165 },
        { damage: 44, cooldown: 1.34, range: 62, arc: 1.8, duration: 0.23, knockback: 180 },
        { damage: 56, cooldown: 1.26, range: 66, arc: 1.9, duration: 0.24, knockback: 200 },
        { damage: 72, cooldown: 1.18, range: 72, arc: 2.0, duration: 0.25, knockback: 220 }] },
    quickstep: { name: "Quickstep", type: "beam", summary: "Darts forward faster than the eye: a streak of afterimages slices through every enemy in a line.",
      levels: [
        { damage: 20, cooldown: 1.6, range: 130, width: 18, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 30 },
        { damage: 27, cooldown: 1.5, range: 145, width: 19, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 32 },
        { damage: 36, cooldown: 1.4, range: 160, width: 20, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 34 },
        { damage: 47, cooldown: 1.28, range: 175, width: 22, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 36 },
        { damage: 62, cooldown: 1.15, range: 190, width: 24, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 40 }] },
    rebound: { name: "Rebound", type: "chain", summary: "Bounces off one enemy and onto the next, and the next, hitting each one on the way.",
      levels: [
        { damage: 14, cooldown: 1.5, range: 150, hops: 3, jump: 100, knockback: 40 },
        { damage: 18, cooldown: 1.42, range: 160, hops: 3, jump: 108, knockback: 44 },
        { damage: 23, cooldown: 1.32, range: 170, hops: 4, jump: 116, knockback: 48 },
        { damage: 29, cooldown: 1.22, range: 180, hops: 5, jump: 124, knockback: 52 },
        { damage: 37, cooldown: 1.1, range: 190, hops: 6, jump: 130, knockback: 56 }] },
    flurry: { name: "Flurry", type: "arc", summary: "A blur of rapid little jabs at whatever is closest. Each level makes them come faster.",
      levels: [
        { damage: 6, cooldown: 0.42, range: 42, arc: 0.8, duration: 0.1, knockback: 12 },
        { damage: 7, cooldown: 0.34, range: 45, arc: 0.85, duration: 0.1, knockback: 12 },
        { damage: 9, cooldown: 0.28, range: 48, arc: 0.9, duration: 0.1, knockback: 13 },
        { damage: 11, cooldown: 0.23, range: 51, arc: 0.95, duration: 0.1, knockback: 14 },
        { damage: 14, cooldown: 0.19, range: 54, arc: 1.0, duration: 0.1, knockback: 15 }] }
  };
  /* Dec 4: the qz forms' moves (qz-line.js) */
  var QZ_MOVES = {
    meteorRain: { name: "Meteor Rain", type: "strike", qz: 1, drop: "fall", summary: "Crystals rain down out of the sky on its target and shatter where they land.",
      levels: [
        { damage: 22, cooldown: 1.6, range: 220, explode: 30, delay: 0.5, gap: 0.12, count: 3, per: 6, ring: 0, pattern: "", scatter: 50, knockback: 50 },
        { damage: 32, cooldown: 1.5, range: 230, explode: 32, delay: 0.5, gap: 0.12, count: 3, per: 6, ring: 0, pattern: "", scatter: 56, knockback: 56 },
        { damage: 46, cooldown: 1.4, range: 240, explode: 34, delay: 0.5, gap: 0.11, count: 4, per: 6, ring: 0, pattern: "", scatter: 64, knockback: 62 },
        { damage: 64, cooldown: 1.28, range: 250, explode: 37, delay: 0.5, gap: 0.1, count: 5, per: 6, ring: 0, pattern: "", scatter: 72, knockback: 70 },
        { damage: 88, cooldown: 1.15, range: 260, explode: 40, delay: 0.5, gap: 0.1, count: 6, per: 6, ring: 0, pattern: "", scatter: 80, knockback: 80 }] },
    crystalGleam: { name: "Crystal Gleam", type: "beam", qz: 1, summary: "Gathers the light in its crystal and fires it as a rainbow-coloured ray through everything in a line.",
      levels: [
        { damage: 26, cooldown: 1.7, range: 210, width: 14, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 30 },
        { damage: 38, cooldown: 1.58, range: 225, width: 15, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 35 },
        { damage: 54, cooldown: 1.45, range: 240, width: 16, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 40 },
        { damage: 78, cooldown: 1.3, range: 255, width: 18, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 45 },
        { damage: 110, cooldown: 1.15, range: 270, width: 20, cone: 0, pulses: 1, gap: 0.14, fork: 0, twin: 0, knockback: 50 }] },
    shardHalo: { name: "Shard Halo", type: "orbit", qz: 1, summary: "Its floating shards spin out round it and slice anything that comes too close.",
      levels: [
        { damage: 10, cooldown: 0.3, count: 3, radius: 50, size: 8, spin: 2.6 },
        { damage: 13, cooldown: 0.28, count: 4, radius: 54, size: 8, spin: 2.8 },
        { damage: 17, cooldown: 0.26, count: 4, radius: 58, size: 9, spin: 3.0 },
        { damage: 21, cooldown: 0.24, count: 5, radius: 62, size: 9, spin: 3.2 },
        { damage: 26, cooldown: 0.22, count: 6, radius: 66, size: 10, spin: 3.4 }] }
  };
  Object.keys(QZ_MOVES).forEach(function (id) {
    var m = QZ_MOVES[id];
    if (W[id]) return;
    W[id] = { id: id, name: m.name, type: m.type, maxLevel: m.levels.length, qz: 1, clear: 1, drop: m.drop, color: "#d8c8ff", glow: "#ffffff",
      summary: m.summary, lookName: m.name, lookText: m.summary, levels: m.levels };
    META[id] = { slot: "special", tier: 0 };
    if (D.SLIME_MOVE_TEXT) D.SLIME_MOVE_TEXT[id] = [m.name, m.summary];
  });
  D.QZ_MOVES = Object.keys(QZ_MOVES);
  var ids = [];
  Object.keys(MOVES).forEach(function (id) {
    var m = MOVES[id];
    if (W[id]) return;
    W[id] = { id: id, name: m.name, type: m.type, maxLevel: m.levels.length, phys: 1, clear: 1, color: COL, glow: GLOW,
      summary: m.summary, lookName: m.name, lookText: m.summary, levels: m.levels };
    META[id] = { slot: "special", tier: 0 };
    if (D.SLIME_MOVE_TEXT) D.SLIME_MOVE_TEXT[id] = [m.name, m.summary];
    ids.push(id);
  });
  /* a Clear Slime (no element) is offered these as well as its Plain Spurt */
  var chain0 = D.moveChain;
  if (chain0 && !chain0._clear) {
    D.moveChain = function (form) {
      var out = chain0.apply(this, arguments);
      var qz = D.QZ && D.QZ.is(form);
      if (qz) {   /* a qz form: its own moves */
        out = { family: "qz", element: "none", stage: out ? out.stage : 5, primary: [{ id: "plainSpurt", tier: 0 }], melee: [], aura: [], orbit: [], special: [], tech: [] };
        D.QZ_MOVES.forEach(function (id) { out.special.push({ id: id, tier: 0, fork: 0 }); });
      }
      if (out && out.element === "none") ids.forEach(function (id) { out.special.push({ id: id, tier: 0, fork: 0 }); });
      return out;
    };
    D.moveChain._clear = true;
  }
  var fe0 = D.fanElementOf;
  if (fe0 && !fe0._qz) { D.fanElementOf = function (form) { return D.QZ && D.QZ.is(form) ? "none" : fe0.apply(this, arguments); }; D.fanElementOf._qz = true; }
  D.CLEAR_MOVES = { ids: ids, qz: D.QZ_MOVES, is: function (id) { return !!(id && W[id] && W[id].clear); },
    /* Weak Spot: every `every(level)` hits is a sure critical (8 at level 1, down to 3 at level 10) */
    weakSpotEvery: function (lv) { return Math.max(3, 8 - Math.floor(((lv || 1) - 1) * 5 / 9)); } };
})(typeof window !== "undefined" ? window : globalThis);
