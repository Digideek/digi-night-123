/* Slime Time — keepers playing against and alongside each other (Dec 4, Isaac: "how can we make the multiplayer feel more
 * real in survival mode... more streamlined and dynamic"). Settings: data.js RALLY. Only in a Survival run with
 * RALLY.players or more keepers. The host decides everything; every screen hears it as rally.* events (game.js).
 *   Most Wanted  the leading keeper is marked on every minimap with a price on their head that grows while they stay on
 *                top; beat them in PvP and it's yours (on top of the streak bounty, modes-sim.js)
 *   Sky Cache    a chest falls from the sky between the keepers; first to open it takes it
 *   Turf news    everyone hears when a side passes a quarter, half or three quarters of the land, or is wiped out,
 *                with the names of the keepers on it
 *   Truce        while a world event is live (event-sim.js) keepers can't hurt each other: there's a common enemy */
(function (root) {
  "use strict";

  function install(MissionSim, h) {
    var dist2 = h.dist2;
    function cfg(sim) { return sim.data && sim.data.RALLY; }
    function survival(sim) { var m = sim._mode ? sim._mode() : (sim.runMode || "survival"); return !m || m === "survival" || m === "open" || m === "ranked" || m === "weekly"; }

    MissionSim.prototype._rallyKeepers = function () {
      var out = [], i, p;
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.hasKeeper && !p.away && p.kind !== "cpu") out.push(p); }
      return out;
    };
    MissionSim.prototype._rallyOn = function () {
      var R = cfg(this);
      return !!(R && survival(this) && !this.noEvents && this._rallyKeepers().length >= R.players);
    };

    MissionSim.prototype._updateRally = function (dt) {
      var R = cfg(this);
      if (!R || this.phase !== "playing" || this.runOver) return;
      this._rallyTruce();
      if (!this._rallyOn()) { this._rallyClearWanted(); return; }
      this._rallyWanted(dt);
      this._rallyCache(dt);
      this._rallyTurf(dt);
    };

    /* ---- Most Wanted ---- */
    MissionSim.prototype._rallyClearWanted = function () {
      for (var i = 0; i < this.players.length; i++) if (this.players[i].wanted) { this.players[i].wanted = false; this.players[i].wantedAt = 0; }
    };
    MissionSim.prototype._rallyBounty = function (p) {
      var W = cfg(this).wanted;
      return p && p.wanted ? Math.round(Math.min(W.max, W.base + W.perMin * Math.max(0, this.time - (p.wantedAt || this.time)) / 60)) : 0;
    };
    MissionSim.prototype._rallyWanted = function (dt) {
      var W = cfg(this).wanted, ks = this._rallyKeepers(), best = null, i, p, was = null;
      this._wantT = (this._wantT == null ? 20 : this._wantT) - dt;
      if (this._wantT > 0) return;
      this._wantT = W.every;
      for (i = 0; i < ks.length; i++) {
        p = ks[i];
        if (p.wanted) was = p;
        if (!best || (p.level || 1) > (best.level || 1) || ((p.level || 1) === (best.level || 1) && (p.kills || 0) > (best.kills || 0))) best = p;
      }
      /* a tie at the top: no one stands out yet */
      for (i = 0; i < ks.length; i++) if (ks[i] !== best && (ks[i].level || 1) === (best.level || 1) && (ks[i].kills || 0) === (best.kills || 0)) best = null;
      if (best === was) return;
      if (was) { was.wanted = false; was.wantedAt = 0; }
      if (best) { best.wanted = true; best.wantedAt = this.time; }
      this.emit({ type: "rally.wanted", id: best ? best.id : null, name: best ? (best.name || "A keeper") : null, was: was ? was.id : null, bits: best ? this._rallyBounty(best) : 0 });
    };
    /* beaten in PvP (modes-sim.js _bountyOnKo): the price on a Most Wanted head goes to whoever beat them */
    var bounty0 = MissionSim.prototype._bountyOnKo;
    MissionSim.prototype._bountyOnKo = function (win, lose) {
      var r = bounty0 ? bounty0.apply(this, arguments) : 0, take;
      if (win && lose && lose.wanted && cfg(this)) {
        take = this._rallyBounty(lose);
        win.bits = (win.bits || 0) + take;
        lose.wanted = false; lose.wantedAt = 0; this._wantT = 5;
        this.emit({ type: "rally.wanted.claimed", id: win.id, name: win.name || "A keeper", from: lose.id, fromName: lose.name || "a keeper", bits: take });
      }
      return r;
    };

    /* ---- Sky Cache ---- */
    MissionSim.prototype._rallyCache = function (dt) {
      var C = cfg(this).cache, ks = this._rallyKeepers(), x = 0, y = 0, i, c, s;
      if (this._cacheAt == null) this._cacheAt = this.time + C.first[0] + this.rng() * (C.first[1] - C.first[0]);
      if (this._cacheDrop) {
        if (this.time >= this._cacheDrop.at) {
          this.spireChests = this.spireChests || [];
          this._chestN = (this._chestN || 0) + 1;
          c = { id: this._chestN, tier: "gold", x: this._cacheDrop.x, y: this._cacheDrop.y, key: "sky" + this._chestN, sky: 1 };
          this.spireChests.push(c);
          this.emit({ type: "rally.cache.land", x: c.x, y: c.y });
          this.emit({ type: "fx", k: "boom", x: c.x, y: c.y, r: 60, a: -Math.PI / 2 });
          this._cacheDrop = null;
          this._cacheAt = this.time + C.every[0] + this.rng() * (C.every[1] - C.every[0]);
        }
        return;
      }
      if (this.time < this._cacheAt || this.wev) return;
      for (i = 0; (this.spireChests || []).length && i < this.spireChests.length; i++) if (this.spireChests[i].sky) return;   /* the last one is still there */
      /* between them all: the middle of the keepers, nudged onto open ground */
      for (i = 0; i < ks.length; i++) { x += ks[i].mx; y += ks[i].my; }
      x /= ks.length; y /= ks.length;
      s = this._snap ? this._snap(x, y, 16, 260) : { x: x, y: y };
      this._cacheDrop = { x: Math.round(s.x), y: Math.round(s.y), at: this.time + C.warn };
      this.emit({ type: "rally.cache.warn", x: this._cacheDrop.x, y: this._cacheDrop.y, t: C.warn });
    };
    var take0 = MissionSim.prototype._takeChest;
    MissionSim.prototype._takeChest = function (p, want) {
      var c = take0.apply(this, arguments), C = cfg(this), bits, xp;
      if (c && c.sky && C) {
        bits = Math.round(C.cache.bits[0] + this.rng() * (C.cache.bits[1] - C.cache.bits[0]));
        xp = Math.round(this._xpNeeded(p.level || 1) * C.cache.xp);
        p.bits = (p.bits || 0) + bits; p.xp = (p.xp || 0) + xp; if (this._tryLevel) this._tryLevel(p);
        this.emit({ type: "rally.cache.won", id: p.id, name: p.name || "A keeper", bits: bits, xp: xp, x: c.x, y: c.y });
      }
      return c;
    };

    /* ---- Turf news ---- */
    MissionSim.prototype._rallyTurf = function (dt) {
      var T = cfg(this).turf, c, k, share, was, i, m, names, ks;
      this._turfT = (this._turfT == null ? T.every : this._turfT) - dt;
      if (this._turfT > 0 || !this._domCensus) return;
      this._turfT = T.every;
      c = this._domCensus(); if (!c || !c.total) return;
      this._turfWas = this._turfWas || {};
      ks = this._rallyKeepers();
      for (k in Object.assign({}, this._turfWas, c.by)) {
        share = (c.by[k] || 0) / c.total; was = this._turfWas[k];
        names = []; for (i = 0; i < ks.length; i++) if (ks[i].side === k) names.push(ks[i].name || "A keeper");
        if (was != null) {
          for (i = 0; i < T.marks.length; i++) {
            m = T.marks[i];
            if (was < m && share >= m) this.emit({ type: "rally.turf", side: k, share: Math.round(share * 100), mark: Math.round(m * 100), names: names });
          }
          if (was > 0 && share <= 0) this.emit({ type: "rally.turf", side: k, share: 0, gone: 1, names: names });
        }
        this._turfWas[k] = share;
      }
    };

    /* ---- Truce ---- */
    MissionSim.prototype._rallyTruce = function () {
      var R = cfg(this), on = !!(R && R.truce && this.wev && this.wev.phase === "live");
      if (on !== !!this.truce) { this.truce = on; this.emit({ type: "rally.truce", on: on, name: on && this.wev ? this.wev.kind : null }); }
    };
    var foes0 = MissionSim.prototype._pvpFoes;
    MissionSim.prototype._pvpFoes = function (a, b) {
      if (this.truce) return false;
      return foes0 ? foes0.apply(this, arguments) : false;
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installRally = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
