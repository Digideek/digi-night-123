/* Slime Time — every move makes a sound of its element (Dec 3, Isaac: "work on every element... water sound kind of
 * like water droppy... ice sound like freezing ice... a freezing snap... and so on").
 *
 * The sounds themselves are made in audio.js (MV: water drips and splashes, ice tings and snaps, fire whoomps and
 * crackles, earth thunks, wind whooshes, lightning zaps, poison blorps, dark swells, light chimes, Metal's exhaust
 * bangs and rust clangs). This file listens to the same fx events the effects are drawn from (attack-fx.js event) and
 * picks the sound: which element the move is, and what just happened (fired, hit, a blast, a beam, a landing...).
 *
 * So a big fight is not a wall of noise: one sound of a kind per element at most every SAME seconds, no more than
 * PER_TENTH sounds in any tenth of a second, and moves further from your slime are quieter.
 */
(function (global) {
  "use strict";
  var D = global.DBH; if (!D) return;
  var SAME = { slots: 0.2, slotsWin: 0.2, slotsBust: 0.2, invest: 0.2, investCrit: 0.2, jackpot: 0.15, heal: 0.3, cast: 0.07, hit: 0.06, big: 0.12, beam: 0.12, drop: 0.2, chain: 0.15, slash: 0.08, set: 0.2, snap: 0.1 }, PER_TENTH = 5;
  var last = {}, recent = [];
  var SKIP_CAST = { beam: 1, burst: 1, strike: 1, chain: 1, nova: 1 };     /* these make their own sound a moment later */
  function now() { return (global.performance && global.performance.now ? global.performance.now() : Date.now()) / 1000; }
  function elOf(w) {
    if (!w) return "bubble";
    if (D.METAL_MOVES && D.METAL_MOVES.side[w]) return D.METAL_MOVES.side[w];
    if (D.GUMMY_MOVES && D.GUMMY_MOVES.side[w]) return D.GUMMY_MOVES.side[w];
    if (D.GOLD_MOVES && D.GOLD_MOVES.side[w]) return D.GOLD_MOVES.side[w];
    var e = D.ELEMENTS && D.ELEMENTS.moveElement ? D.ELEMENTS.moveElement(w) : null, st;
    if (e) return e;
    st = D.attackFx && D.attackFx.styleOf ? D.attackFx.styleOf(w, null) : null;
    return (st && st.fam) || "bubble";
  }
  function kindOf(e, def) {
    var k = e.k;
    if (k === "cast") { if (def && SKIP_CAST[def.type]) return null; return def && def.type === "mine" ? "set" : "cast"; }
    if (k === "hit") return "hit";
    if (k === "burst") return "big";
    if (k === "beam") return "beam";
    if (k === "drop") return "drop";
    if (k === "boom") return def && def.type === "mine" ? "snap" : "big";
    if (k === "chain") return "chain";
    if (k === "slash") return "slash";
    if (k === "support") return e.aura ? null : "heal";
    if (k === "jackpot") return "jackpot";
    if (k === "slots") return e.hit === "skull" ? "slotsBust" : e.hit ? "slotsWin" : "slots";   /* Dec 3: the reels spin, then win or bust */
    if (k === "invest") return e.crit ? "investCrit" : "invest";                         /* Dec 3: a Jackpot move rolled JACKPOT */          /* Dec 3: a Sweet move looking after the horde */
    return null;
  }
  function loudness(e) {
    var run = D.getRun && D.getRun(), x, y, d;
    if (!run || e.x == null) return 1;
    x = run.mx != null ? run.mx : run.x; y = run.my != null ? run.my : run.y;
    if (x == null) return 1;
    d = Math.sqrt((e.x - x) * (e.x - x) + (e.y - y) * (e.y - y));
    return Math.max(0.12, Math.min(1, 1 - (d - 260) / 640));
  }
  function play(e) {
    if (!e || !e.w || !D.audio || !D.audio.sfx || D.moveSoundsOff) return;
    var def = D.WEAPONS && D.WEAPONS[e.w], k = kindOf(e, def), el, key, t, v;
    if (!k) return;
    el = elOf(e.w); key = el + k; t = now();
    if (last[key] && t - last[key] < (SAME[k] || 0.08)) return;
    while (recent.length && t - recent[0] > 0.1) recent.shift();
    if (recent.length >= PER_TENTH) return;
    v = loudness(e); if (v <= 0.12 && k !== "big") return;
    last[key] = t; recent.push(t);
    D.audio.sfx("mv", { el: el, k: k, v: v, w: e.w });
  }
  function install() {
    var FX = D.attackFx;
    if (!FX || !FX.event || FX._sound) return !!(FX && FX._sound);
    var o = FX.event;
    FX.event = function (e) { try { play(e); } catch (x) {} return o.apply(this, arguments); };
    FX._sound = 1;
    return true;
  }
  if (!install() && global.addEventListener) global.addEventListener("DOMContentLoaded", install);
  D.moveSounds = { install: install, elementOf: elOf };
})(typeof window !== "undefined" ? window : this);
