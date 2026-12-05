/* Chests (Dec 3, Isaac: Megabonk's chests: "every time you pick it up, it costs more").
 *
 * The caches on the map (data.js TERRAIN.cache, world.js) cost Drops to open now. Each chest you open
 * makes your next one dearer. Inside is one item for this run (data.js LOOT.list), picked by rarity;
 * the same item again stacks. Items work like gear: _gear (mission-sim.js) folds p.loot in, so they
 * reach damage, attack speed, move speed, health, pickup reach, crits, guard, regen, XP and the horde.
 * Opening one: progression.js "prop.use".
 */
(function (root) {
  "use strict";
  function install(MissionSim) {
    function cfg(sim) { return sim.data && sim.data.LOOT; }

    /* what this player's next chest costs */
    MissionSim.prototype._chestCost = function (p) {
      var L = cfg(this), C = (L && L.cost) || {}, n = (p && p.chestN) || 0, r = C.round || 5;
      var v = (C.base || 15) * Math.pow(C.grow || 1.4, n);
      return Math.min(C.max || 900, Math.max(r, Math.round(v / r) * r));
    };

    /* pick an item: a rarity by odds, then one of that rarity */
    MissionSim.prototype._lootRoll = function (p) {
      var L = cfg(this), O = L.odds || { common: 1 }, k, tot = 0, roll, pick = "common", pool, i, self = this;
      /* Dec 3: home pickups only while you have a home that can still take them */
      function fits(it) {
        if (!it.home) return true;
        var h = p && self._homeOf ? self._homeOf(p) : null, U = self.data.HOME && self.data.HOME.up && self.data.HOME.up[it.home];
        return !!(h && h.alive && U && h.up && h.up[it.home] < U.max);
      }
      for (k in O) tot += O[k];
      roll = this.rng() * tot;
      for (k in O) { roll -= O[k]; if (roll < 0) { pick = k; break; } }
      pool = [];
      for (i = 0; i < L.list.length; i++) if (L.list[i].rarity === pick && fits(L.list[i])) pool.push(L.list[i]);
      if (!pool.length) pool = L.list.filter(function (it) { return !it.home; });
      return pool[Math.floor(this.rng() * pool.length) % pool.length];
    };

    /* pay for and open a chest: { ok, item, n, cost } or { ok:false, reason } */
    MissionSim.prototype._chestOpen = function (p, x, y) {
      var L = cfg(this), cost, it;
      if (!L || !L.list || !L.list.length) return { ok: true, free: true };
      cost = this._chestCost(p);
      if ((p.bits || 0) < cost) return { ok: false, reason: "Needs " + cost + " Drops", cost: cost };
      this.spendBits(p.id, cost);
      p.chestN = (p.chestN || 0) + 1;
      it = this._lootRoll(p);
      if (it.home && this._homeUp) {                               /* a pickup for your home: it goes there */
        var hu = this._homeUp(p, it.home);
        if (!hu.ok) it = this._lootRoll(null);                     /* (couldn't: something for you instead) */
      }
      p.loot = p.loot || {};
      p.loot[it.id] = (p.loot[it.id] || 0) + 1;
      p._gearMods = null; p._statsKey = null;                    /* _gear and the stats pick it up */
      this.emit({ type: "loot.get", id: p.id, item: it.id, n: p.loot[it.id], cost: cost, next: this._chestCost(p), x: x, y: y });
      return { ok: true, item: it.id, n: p.loot[it.id], cost: cost };
    };

    /* fold a player's chest items into gear mods (called from _gear) */
    MissionSim.prototype._lootFx = function (p) {
      var L = cfg(this), out = [], id, i, n;
      if (!L || !p || !p.loot) return out;
      for (id in p.loot) {
        n = p.loot[id] | 0;
        for (i = 0; i < L.list.length; i++) if (L.list[i].id === id) { while (n-- > 0) out.push(L.list[i].fx || {}); break; }
      }
      return out;
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installLoot = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
