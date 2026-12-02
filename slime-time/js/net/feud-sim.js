/* Slime Time: every slime against every other biome (17z33, Isaac: "I want everything to fight everything if
 * they're not from the same biome. Blight slimes attack everything else, everything attacks blight slime ... the
 * nemesis attacks any slimes that aren't of its biome ... instead of them just bypassing each other and going
 * straight for me"). data.js FEUD has the numbers.
 *
 * A slime's side is its biome: where it lives (biomes.js homeOf), the side it fights for at a front, a lord's
 * own land, the rival's chosen side. An infected slime is on nobody's side: everything fights it and it fights
 * everything. Two slimes of different sides that come within `notice` of each other fight, biting on contact,
 * a little softer than they bite you (`dmgMul`), so a fight lasts long enough to watch. The winner is a veteran:
 * it heals some and grows a little tougher with each kill (`vet`), and nothing is dropped for you.
 *
 * You still come first once you're close: a slime within `focus` of a keeper or partner goes for them as
 * before, so a crowd on you stays a crowd on you (the game is no easier to survive); out on the field they
 * brawl among themselves. A slime bitten by another turns on it at once.
 *
 * Not in Night Siege or Versus (the attackers and the rivals there have one job), and not for the slime
 * with minds of their own: allies fighting at your side, the rival, a nemesis and its herd, infected ones,
 * the soldiers of a war battle (they have their own rules in war-sim.js and use sideOf for who's an enemy).
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;
    function cfg(sim) { return sim.data && sim.data.FEUD; }

    /* which side a slime is on, or null for one that takes no part */
    MissionSim.prototype._feudSide = function (e) {
      if (e && !e.dead && e.horde != null) { var hk = this.player(e.horde); return hk && (hk.atFarm || hk.away) ? null : "!horde"; }   /* Dec 1: a keeper's horde is a side of its own: the wild ones go for it (but leave it be while its keeper is at the ranch) */
      if (!e || e.dead || e.pvpOf || e.cart || e.siege || e.rally || e.spire) return null;
      if (e.plague) return "!blight";
      if (e.rival) { var rv = this.rival; return (rv && rv.side) || (this.data.biomes && this.data.biomes.homeOf ? this.data.biomes.homeOf(e.type) : null); }
      var f = this._factionOf ? this._factionOf(e) : null;
      if (f) return f;
      return this.data.biomes && this.data.biomes.homeOf ? this.data.biomes.homeOf(e.type) : null;
    };
    MissionSim.prototype._feudOn = function () { var F = cfg(this); return !!F && !this.noPlague && !this.noWar; };
    /* would these two fight? */
    MissionSim.prototype._feudFoes = function (a, b) {
      if (a === b || !a || !b || a.dead || b.dead) return false;
      if (a.wh != null && a.wh === b.wh) return false;               /* Dec 1: one wild horde, whatever kinds are in it (horde-sim.js) */
      var sa = this._feudSide(a), sb = this._feudSide(b);
      if (!sa || !sb) return false;
      if (sa === "!blight" && sb === "!blight") return false;      /* the infected don't eat each other */
      if (a.nemLead != null && (a.nemLead === b._id || a.nemLead === b.nemLead)) return false;
      if (b.nemLead != null && b.nemLead === a._id) return false;
      return sa !== sb;
    };

    /* a grid of who's where, built once a tick, so finding a neighbour is cheap */
    MissionSim.prototype._feudGrid = function () {
      var F = cfg(this), G = this._fg, i, e, k, c = F.cell;
      if (G && G.t === this.time) return G;
      G = this._fg = { t: this.time, m: {} };
      for (i = 0; i < this.enemies.length; i++) {
        e = this.enemies[i];
        if (e.dead || !this._feudSide(e)) continue;
        k = Math.floor(e.x / c) + "," + Math.floor(e.y / c);
        (G.m[k] || (G.m[k] = [])).push(e);
      }
      return G;
    };
    MissionSim.prototype._feudScan = function (e, r) {
      var F = cfg(this), G = this._feudGrid(), c = F.cell, cx = Math.floor(e.x / c), cy = Math.floor(e.y / c), n = Math.ceil(r / c), x, y, L, i, o, d, best = null, bd = r * r;
      for (y = cy - n; y <= cy + n; y++) for (x = cx - n; x <= cx + n; x++) {
        L = G.m[x + "," + y]; if (!L) continue;
        for (i = 0; i < L.length; i++) {
          o = L[i];
          if (o === e || o.dead) continue;
          d = dist2(e.x, e.y, o.x, o.y);
          if (d < bd && this._feudFoes(e, o)) { bd = d; best = o; }
        }
      }
      return best;
    };

    /* an ordinary wild slime's turn (from the enemy loop, when nothing else is steering it):
     * a slime of another side to fight, or null to carry on as usual */
    MissionSim.prototype._feudAct = function (e, closest, dt) {
      var F = cfg(this), foe = null, d;
      e._feuding = false;
      if (!this._feudOn() || !this._feudSide(e)) return null;
      e.vCd = Math.max(0, (e.vCd || 0) - dt);
      if (e.feud != null) {
        foe = this._enemyById(e.feud);
        if (!foe || foe.dead || dist2(e.x, e.y, foe.x, foe.y) > F.leash * F.leash || !this._feudFoes(e, foe)) { foe = null; e.feud = null; }
      }
      e.fT = (e.fT || 0) - dt;
      if (!foe && e.fT <= 0) {
        e.fT = F.scan * (0.75 + this.rng() * 0.5);
        foe = this._feudScan(e, F.notice);
        e.feud = foe ? foe._id : null;
      }
      if (!foe) return null;
      /* a keeper's side close by comes first */
      d = dist2(e.x, e.y, foe.x, foe.y);
      if (closest < F.focus * F.focus && closest < d && !(foe.horde != null && (e.hFoe || 0) > this.time)) return null;   /* Dec 1: bitten by a horde slime, it turns on that one for a while, keeper or no keeper */
      e._feuding = true;
      return foe;
    };
    /* bitten by another slime: it turns on that one */
    MissionSim.prototype._feudHit = function (t, by) {
      if (!t || !by || t.dead || !this._feudOn() || !this._feudFoes(t, by)) return;
      t.feud = by._id; t.fT = cfg(this).scan;
      if (by.horde != null) t.hFoe = this.time + 3;
      if (t.pack && this.packs && this.packs[t.pack] && !this.packs[t.pack].awake) { /* its herd stays as it was: it's one fight, not you */ }
    };
    /* it won: it heals some and gets a little tougher, up to a point */
    MissionSim.prototype._feudVet = function (k) {
      var V = cfg(this) && cfg(this).vet;
      if (!V || !k || k.dead || k.rival || k.plague || k.rally) return;
      k.hp = Math.min(k.maxHp, k.hp + k.maxHp * V.heal);
      if ((k.vet || 0) >= V.max) return;
      k.vet = (k.vet || 0) + 1;
      k.maxHp *= 1 + V.hp; k.hp *= 1 + V.hp;
      k.dmgMul = (k.dmgMul || 1) * (1 + V.dmg);
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installFeud = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
