/* Enemies grow from their kills (Dec 4, Isaac: "I want the enemies to be alive, I want them to level up as they kill
 * things, and I want them to also increase stats... some of them might be able to use their stats and skills to their
 * advantage and be stronger than you"). Numbers: data.js FOE_GROW.
 *
 * Whoever lands the blow that knocks something out (your slime, a slime at your side, another wild slime, a Night Siege
 * egg) gets XP; enough of it and it levels up (its level shows over it), raises a stat with the same tiers as your
 * picks, and its move comes round a little faster. It leans to what suits it. Called from mission-sim.js hurtBud (your
 * slime), plague-sim.js _wildKill (wild against wild, your horde) and siege-sim.js _siegeEggHurt (an egg).
 */
(function (root) {
  "use strict";
  function install(MissionSim) {
    var ORDER = ["str", "agi", "vit", "int", "dex", "luk"];
    function cfg(sim) { var G = sim.data && sim.data.FOE_GROW; return G && G.on ? G : null; }
    /* who did it: an enemy, or the enemy behind a shot (its eid) */
    MissionSim.prototype._foeOf = function (from) {
      if (!from) return null;
      if (from._id != null && from.type && !from.dead) return from;
      if (from.eid != null && this._enemyById) { var e = this._enemyById(from.eid); return e && !e.dead ? e : null; }
      if (from.by != null && this._enemyById) { var b = this._enemyById(from.by); return b && !b.dead ? b : null; }
      return null;
    };
    /* what suits it: a stat it leans to */
    function leanOf(sim, e) {
      var def = sim._enemies()[e.type] || {}, r = def.role, best = null, k;
      if (def.dwarf === "xbow") return "dex";
      if (def.dwarf === "hammer") return "vit";
      if (def.dwarf === "axe") return "str";
      if (r === "swarm") return "agi";
      if (r === "bruiser" || r === "tank") return sim.rng() < 0.5 ? "str" : "vit";
      if (e.fs) for (k in e.fs) if (!best || e.fs[k] > e.fs[best]) best = k;
      return best;
    }
    MissionSim.prototype._foeGrow = function (e, kind, victim) {
      var G = cfg(this), SP = this.data.STAT_PICKS, gain, need, offer, s, amt, T, sum = 0, r, i, P;
      if (!G || !e || e.dead || e.rally || e.horde != null) return;   /* yours (horde, allies) grow their own ways */
      gain = G.xp[kind] || 1;
      if (victim && victim.boss) gain *= 3;
      e.gx = (e.gx || 0) + gain;
      while (!G.max || (e.grew || 0) < G.max) {
        need = G.need + G.needPer * (e.grew || 0);
        if (e.gx < need) break;
        e.gx -= need;
        e.grew = (e.grew || 0) + 1; e.lv = (e.lv || 1) + 1;
        /* a stat: four at random, or what suits it */
        offer = ORDER.slice(); for (i = offer.length - 1; i > 0; i--) { var j = Math.floor(this.rng() * (i + 1)); var tmp = offer[i]; offer[i] = offer[j]; offer[j] = tmp; } offer = offer.slice(0, (SP && SP.count) || 4);
        s = leanOf(this, e);
        if (!s || offer.indexOf(s) < 0 || this.rng() >= G.lean) s = offer[0];
        T = SP && SP.tiers; amt = 1;
        if (T && T.length) { for (i = 0; i < T.length; i++) sum += T[i].w; r = this.rng() * sum; for (i = 0; i < T.length; i++) { r -= T[i].w; if (r < 0) { amt = T[i].raise; break; } } sum = 0; }
        e.fs = e.fs || {}; e.fs[s] = (e.fs[s] || 0) + amt;
        P = G.per;
        if (s === "str" || s === "int") e.dmgMul = (e.dmgMul || 1) * (1 + P[s] * amt);
        else if (s === "vit") { e.maxHp = Math.round(e.maxHp * (1 + P.vit * amt)); }
        else if (s === "agi") { e.spdMul = (e.spdMul || 1) * (1 + P.agi * amt); e.flee = (e.flee || 0) + P.agiFlee * amt; }
        else if (s === "dex") e.hit = (e.hit || 0) + P.dex * amt;
        else if (s === "luk") e.crit = (e.crit || 0) + P.luk * amt;
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * G.heal);                         /* a level-up picks it up a bit */
        e.mvCdMul = Math.max(G.moveCdMin, (e.mvCdMul || 1) * (1 - G.moveCd));    /* and its move comes round faster */
        this.emit({ type: "fx", k: "foelv", id: e._id, x: Math.round(e.x), y: Math.round(e.y - (e.radius || 10) - 14), lv: e.lv, grew: e.grew, stat: s, amt: amt });
      }
    };
    /* its luck: a critical hit on your slime (mission-sim.js hurtBud) */
    MissionSim.prototype._foeCrit = function (from, p) {
      var G = cfg(this), e = this._foeOf(from);
      if (!G || !e || !(e.crit > 0) || this.rng() * 100 >= e.crit) return 1;
      this.emit({ type: "fx", k: "foecrit", x: Math.round(p.mx), y: Math.round(p.my - 30), id: p.id });
      return G.critMul;
    };
  }
  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installFoeGrow = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
