/* Elements (Nov 16). No gear: a slime's element is what it is, and its
 * moves carry that element.
 *
 * Two layers multiply together on every hit, both ways (partner on enemy,
 * enemy on partner):
 *
 *   Attribute triangle   Pure > Blight > Wild > Pure
 *                        with the edge x1.2, against it x0.85.
 *                        Free / Unknown / None are neutral.
 *
 *   Element table        ten elements (the move families).
 *                        Strong x1.5. If the defender's element is strong
 *                        against yours, your hit is resisted x0.75.
 *                        Same element x0.5.
 *
 *     fire    beats ice, nature, machine
 *     ice     beats wind, nature, water
 *     water   beats fire, machine
 *     nature  beats water, slime
 *     wind    beats beast, slime
 *     machine beats beast, wind, ice
 *     beast   beats nature, dark
 *     slime   beats machine, fire, holy
 *     dark    beats holy, beast
 *     holy    beats dark, slime      (dark/holy and slime/holy hurt each other)
 *
 * Plain Spurt and Headbutt have no element (only the triangle applies).
 * A total of x1.2 or more floats "Weak!", x0.85 or less floats "Resist".
 */
(function (root) {
  "use strict";
  var D = root.DBH || null;
  var CFG = { strong: 1.5, resist: 0.75, same: 0.5, attrEdge: 1.2, attrBehind: 0.85, weakFloat: 1.2, resistFloat: 0.85, floatGap: 0.7 };
  var ORDER = ["fire", "ice", "water", "nature", "wind", "machine", "beast", "slime", "dark", "holy", "magma"];
  var NAMES = { fire: "Fire", ice: "Ice", water: "Water", nature: "Nature", wind: "Wind", machine: "Machine", beast: "Beast", slime: "Slime", dark: "Dark", holy: "Holy", magma: "Magma" };
  var COLORS = { fire: "#ff8a2a", ice: "#7ecbff", water: "#4aa7ff", nature: "#6fc24a", wind: "#8fe0d0", machine: "#9aa7b8", beast: "#d0a060", slime: "#8a9a3a", dark: "#a060d0", holy: "#ffe27a", magma: "#ff5a10" };
  var BEATS = {
    fire: ["ice", "nature", "machine"],
    ice: ["wind", "nature", "water"],
    water: ["fire", "machine", "magma"],
    nature: ["water", "slime"],
    wind: ["beast", "slime", "magma"],
    machine: ["beast", "wind", "ice", "metal"],
    beast: ["nature", "dark"],
    slime: ["machine", "fire", "holy"],
    dark: ["holy", "beast"],
    holy: ["dark", "slime"],
    magma: ["ice", "dark", "metal"],           /* Dec 2: fire's heavy branch melts ice and lights up the dark; water puts it out, wind cools it */
    metal: ["ice", "nature"]                   /* Dec 3: Metal (bought) shatters ice and cuts through earth; lightning and magma get through it */
  };
  var ATTR_BEATS = { Pure: "Plague", Plague: "Feral", Feral: "Pure" };
  var NEUTRAL_MOVES = { plainSpurt: 1, headbutt: 1, bouncySpatter: 1, squishPuddle: 1, jiggleSkip: 1, plainFlop: 1 };

  function beats(a, b) { return !!(BEATS[a] && BEATS[a].indexOf(b) >= 0); }
  /* element of the attack against element of the defender */
  function elementMul(atk, def) {
    if (!atk || !def || !BEATS[atk] || !BEATS[def]) return 1;
    if (beats(atk, def)) return CFG.strong;
    if (atk === def) return CFG.same;
    if (beats(def, atk)) return CFG.resist;
    return 1;
  }
  function attrMul(a, d) {
    if (!a || !d) return 1;
    if (ATTR_BEATS[a] === d) return CFG.attrEdge;
    if (ATTR_BEATS[d] === a) return CFG.attrBehind;
    return 1;
  }
  function weakTo(el) { return ORDER.filter(function (o) { return beats(o, el); }); }

  /* --- lookups that need the game's data --- */
  var moveEl = null;
  function buildMoves() {
    var F = D && D.MOVE_FAMILIES, L = D && D.MOVE_LINES, k, i, ln;
    moveEl = {};
    if (!F) return;
    function put(id, fam) { if (id && !NEUTRAL_MOVES[id]) moveEl[id] = fam; }
    function putLine(id, fam) { if (id && !NEUTRAL_MOVES[id] && !moveEl[id]) moveEl[id] = fam; }   /* a shared move keeps its first owner's element */
    for (k in L || {}) {
      ln = L[k];
      for (i = 0; i < 6; i++) { putLine(ln.primary[i], ln.family); putLine(ln.melee[i], ln.family); }
      putLine(ln.aura, ln.family); putLine(ln.orbit, ln.family); putLine(ln.special, ln.family);
      /* signature sets (17z33): the line's element unless the move says otherwise (Magma Lob is fire) */
      for (i = 0; i < (ln.sigs || []).length; i++) put(ln.sigs[i], (D.SIG_LOOK && D.SIG_LOOK[ln.sigs[i]] && D.SIG_LOOK[ln.sigs[i]].el) || ln.family);
    }
    for (k in F) put(F[k].special, k);
    /* a family's own moves always carry that family's element */
    for (k in F) for (i = 0; i < F[k].ids.length; i++) put(F[k].ids[i], k);
    /* Dec 3: Metal's moves (metal-moves.js): Exhaust moves smoke, Rust moves corrode (data.js STATUS.exhaust / rust) */
    if (D.METAL_MOVES) for (k in D.METAL_MOVES.side) moveEl[k] = D.METAL_MOVES.side[k];
    if (D.GUMMY_MOVES) for (k in D.GUMMY_MOVES.side) moveEl[k] = D.GUMMY_MOVES.side[k];
    if (D.GOLD_MOVES) for (k in D.GOLD_MOVES.side) moveEl[k] = D.GOLD_MOVES.side[k];            /* Dec 3: Midas gilds, Jackpot dazzles */      /* Dec 3: Sweet moves stick, Sour moves sting */
  }
  function node(id) {
    var T = root.EVO_TREE;
    return (T && T.species && T.species[id]) || null;
  }
  var elCache = {}, attrCache = {};
  /* the element of a slime (partner form or enemy kind) */
  function elementOf(id) {
    if (!id || !D) return null;
    if (elCache[id] !== undefined) return elCache[id];
    var sp = D.SPECIES && D.SPECIES[id], out = null;
    if (sp && (sp.hatchTo || sp.clear)) out = null;
    else if (D.ENEMIES && D.ENEMIES[id] && D.ENEMIES[id].dwarf) out = null;   /* Dec 4: Night Siege's dwarves are neutral */         /* eggs, and the Clear Slime: no element, so nothing is strong or weak against it */
    else if (D.moveFamilyOf) out = D.moveFamilyOf(id);
    return (elCache[id] = out);
  }
  function attributeOf(id) {
    if (!id || !D) return null;
    if (attrCache[id] !== undefined) return attrCache[id];
    var sp = D.SPECIES && D.SPECIES[id], en = D.ENEMIES && D.ENEMIES[id], n = node(id);
    return (attrCache[id] = (sp && sp.attribute) || (en && en.attribute) || (n && n.attribute) || null);
  }
  function moveElement(wid, attackerId) {
    if (!moveEl) buildMoves();
    if (wid && NEUTRAL_MOVES[wid]) return null;
    if (wid && moveEl[wid]) return moveEl[wid];
    return elementOf(attackerId);
  }
  /* Total multiplier for a hit. wid may be null (a plain body hit: the
   * attacker's own element). */
  function mult(wid, attackerId, defenderId) {
    return elementMul(moveElement(wid, attackerId), elementOf(defenderId)) * attrMul(attributeOf(attackerId), attributeOf(defenderId));
  }
  function verdict(m) { return m >= CFG.weakFloat ? "weak" : (m <= CFG.resistFloat ? "resist" : null); }

  var api = { CFG: CFG, ORDER: ORDER, NAMES: NAMES, COLORS: COLORS, BEATS: BEATS, ATTR_BEATS: ATTR_BEATS,
    elementMul: elementMul, attrMul: attrMul, weakTo: weakTo, elementOf: elementOf, attributeOf: attributeOf,
    moveElement: moveElement, mult: mult, verdict: verdict };
  if (D) D.ELEMENTS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
