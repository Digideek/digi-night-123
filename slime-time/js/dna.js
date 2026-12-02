/* Merge morph (Nov 16): two keepers, two partners, one moment.
 *
 * Two players whose partners are the two halves of a pair stand close
 * together. One presses J (and picks a result if the pair has more than
 * one); the other gets a prompt, picks their own result and accepts, or
 * declines. Nothing happens without both. Each partner becomes the form
 * its own keeper picked.
 *
 * It still has to be earned: both partners need the pair's level and time
 * in their current form (DNA.gates, by the stage of the two halves).
 *
 * If a DNA partner is knocked down it drops back to the form it had before;
 * the other one keeps its DNA form. Morphing onward from a DNA form
 * makes it permanent.
 *
 * A pair is only offered when both halves and at least one result are in
 * the roster, so the entries marked "needs art" switch themselves on the
 * day those sprites are added.
 */
(function (root) {
  "use strict";
  var D = root.DBH || (root.DBH = {});
  var PAIRS = [
    { a: "morbar", b: "gelan", to: ["morboom", "geloom"] },
    { a: "porbar", b: "pumor", to: ["porbolm"] },
    { a: "embar", b: "melor", to: ["embaro"] },
    { a: "morbar", b: "morbor", to: ["pomoom", "morboom"] },
  ];
  var CFG = {
    range: 110,            /* how close the two partners must be */
    answerRange: 220,      /* they may drift a little while the other decides */
    offerTime: 15,         /* seconds the prompt stays up */
    retry: 12,             /* seconds before the same keeper can ask again after a no */
    gates: {               /* by stage of the two halves: level and seconds in the current form */
      Baron: { level: 16, time: 300 },
      Warden: { level: 16, time: 300 },
      King: { level: 24, time: 480 },
      Emperor: { level: 30, time: 600 }
    }
  };
  function has(id) { return !!(D.SPECIES && D.SPECIES[id]); }
  function results(pair) { return pair.to.filter(has); }
  /* the pair two forms make, or null */
  function find(fa, fb) {
    var i, p;
    for (i = 0; i < PAIRS.length; i++) {
      p = PAIRS[i];
      if (((p.a === fa && p.b === fb) || (p.a === fb && p.b === fa)) && results(p).length) return p;
    }
    return null;
  }
  function gateFor(form) {
    var sp = D.SPECIES && D.SPECIES[form], k = sp && (sp.stageKey || sp.stage);
    return CFG.gates[k] || CFG.gates.Baron;
  }
  /* live pairs, for docs and tests */
  function active() { return PAIRS.filter(function (p) { return has(p.a) && has(p.b) && results(p).length; }); }
  D.DNA = { PAIRS: PAIRS, CFG: CFG, find: find, results: results, gateFor: gateFor, active: active };
  if (typeof module !== "undefined" && module.exports) module.exports = D.DNA;
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
