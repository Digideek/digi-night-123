/* Faction trust (Nov 20; data.js FACTIONS).
 *
 * Every biome keeps a trust meter for each keeper, 0 to 100. Nobody picks a
 * side at the start: trust is earned, and lost, in the run.
 *
 *   Kill a biome's slime, and every biome bordering that spot gains trust
 *   (you are fighting their enemy at the front); the biome you killed it from
 *   loses some. A boss or a lord counts for more.
 *   Hit a biome's slime and it loses a little trust, more if it trusted you.
 *   Trust you stop earning fades back toward nothing after a minute.
 *
 *   TRUSTED (40+): that biome's slime leave you and your partner alone, your
 *   partner doesn't go for them, and your shots and blasts pass through them.
 *   To attack one on purpose, click it: that hits, and costs a lot of trust.
 *   ALLIED (100, and it holds until it falls below `allyHold`): a few of its
 *   slime near you rally to you (cap `rallyCap`), follow you about and go for
 *   anything hostile to you that comes near.
 *
 * One biome at a time (17z33): only your side (turf.js; Pause > Your side) earns
 * your trust, and with no side yet the first biome you help becomes it. Picking
 * another side drops the old one to neutral (progression.js "side.pick"); a free
 * agent ("just survive") makes no friends at all. Kill your own side's slime
 * and its trust drains away until it is hostile again. Infected slimes, field Emperors and pylon bosses
 * belong to no biome: they are always hostile.
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;

    MissionSim.prototype._facCfg = function () { return this.data && this.data.FACTIONS; };

    /* which biome a wild slime fights for (null: nobody's) */
    MissionSim.prototype._factionOf = function (e) {
      var BI = this.data.biomes;
      if (!e || e.plague || e.emperor || e.spire) return null;
      if (e.war) return e.war;
      if (e.fac) return e.fac;
      if (e.lord) return e.lairBiome || null;
      return BI && BI.homeOf ? BI.homeOf(e.type) : null;
    };
    MissionSim.prototype._trustOf = function (p, fac) { return (p && p.trust && fac && p.trust[fac]) || 0; };
    MissionSim.prototype._trusts = function (p, fac) {
      var F = this._facCfg();
      /* 17z33 (Isaac: "when you pick a group to side with, they're passive and you can't hit them"): your own
       * side is at peace with you from the moment you join it, whatever its trust */
      if (p && fac && p.side === fac && !p.free) return true;
      return !!(F && fac && p && this._trustOf(p, fac) >= F.trusted);
    };
    MissionSim.prototype._allied = function (p, fac) { return !!(p && p.allied && fac && p.allied[fac]); };
    /* does this player's side leave that slime alone? (a clicked one is fair game) */
    MissionSim.prototype._spares = function (ownerId, e) {
      if (ownerId == null || !e) return false;
      var p = this.player(ownerId);
      if (!p) return false;
      if (e.homeGuard && p.hasKeeper !== false) return true;           /* home-sim.js: any player's home guards are the team's */
      if (e.horde != null) return true;                               /* Dec 1: nobody's shots hurt a keeper's horde (horde-sim.js) */
      if (e.stdUntil && e.rally != null) return true;               /* 17z33: a War Standard's helpers fight for you: nobody's target */
      if (p.side && !p.free && this._factionOf(e) === p.side) return true;   /* 17z33: your own side can't be hit at all, clicked or not */
      if (p.focusId === e._id) return false;
      return this._trusts(p, this._factionOf(e));
    };

    MissionSim.prototype._trustAdd = function (p, fac, amt) {
      var F = this._facCfg(), was, now, lvl;
      if (!F || !p || !fac || !amt) return;
      p.trust = p.trust || {}; p.trustT = p.trustT || {}; p.allied = p.allied || {};
      was = p.trust[fac] || 0;
      now = Math.max(0, Math.min(F.max, was + amt));
      p.trust[fac] = Math.round(now * 10) / 10;
      if (amt > 0) p.trustT[fac] = this.time;
      if (!p.allied[fac] && now >= F.max) { p.allied[fac] = true; lvl = "allied"; }
      else if (p.allied[fac] && now < F.allyHold) { delete p.allied[fac]; lvl = now >= F.trusted ? "cooling" : "hostile"; }
      else if (was < F.trusted && now >= F.trusted) lvl = "trusted";
      else if (was >= F.trusted && now < F.trusted) lvl = "hostile";
      else if (F.warmAt && was < F.warmAt && now >= F.warmAt) lvl = "warm";       /* it's starting to like you (Nov 21) */
      if (lvl) this.emit({ type: "trust", id: p.id, fac: fac, level: lvl, value: Math.round(now) });
    };

    /* a kill: the biomes bordering this spot are glad, its own biome is not */
    MissionSim.prototype._trustKill = function (p, e, share) {
      var F = this._facCfg(), w = this.data.world, fac = this._factionOf(e), big, seen = {}, c, cx, cy, b, R;
      if (!F || !p || !fac) return;
      share = share == null ? 1 : share;
      big = e.lord ? F.lordMul : (e.boss ? F.bossMul : 1);
      this._trustAdd(p, fac, -F.killLoss * big * share);
      if (!w || !w.cellOf || !w.cellOwner) return;
      c = w.cellOf(e.x, e.y); R = F.frontCells;
      for (cy = c.cy - R; cy <= c.cy + R; cy++) for (cx = c.cx - R; cx <= c.cx + R; cx++) {
        b = w.cellOwner(cx, cy);
        if (b && b !== fac && b !== "blight") seen[b] = (seen[b] || 0) + 1;
      }
      /* the biome holding most of the ground round the kill goes first: with no side picked, when two
       * are won over by the same kill, that one is the one that becomes your side */
      Object.keys(seen).sort(function (x, y) { return seen[y] - seen[x] || (x < y ? -1 : 1); }).forEach(function (k) { this._trustEarn(p, k, F.killGain * big * share * this._trustStageW(e)); }, this);
    };
    /* how much a kill of this one is worth, by stage (data.js FACTIONS.stageWeight) */
    MissionSim.prototype._trustStageW = function (e) {
      var F = this._facCfg(), d = this._enemies()[e.type], sd = d && d.stageDisplay, W = F.stageWeight;
      if (!W || !sd) return 1;
      return W[sd] != null ? W[sd] : 1;
    };
    /* trust earned (not lost): less near the top, and no more than perMinute in any minute */
    MissionSim.prototype._trustEarn = function (p, fac, amt) {
      var F = this._facCfg(), now = this._trustOf(p, fac), win, room;
      if (!(amt > 0)) return;
      /* one friend at a time (17z33): only your side earns your trust. A free agent ("just survive")
       * makes no friends. With no side picked, every biome you help warms to you, and the first
       * one you win over all the way (to trusted) becomes your side; the rest go back to neutral. */
      if (p.free) return;
      if (p.side && p.side !== fac) return;
      if (F.topKeep != null) amt *= 1 - (1 - F.topKeep) * Math.min(1, now / F.max);
      if (F.perMinute) {
        p.trustWin = p.trustWin || {};
        win = p.trustWin[fac];
        if (!win || this.time - win.t >= 60) win = p.trustWin[fac] = { t: this.time, got: 0 };
        room = F.perMinute - win.got;
        if (room <= 0) return;
        amt = Math.min(amt, room);
        win.got += amt;
      }
      this._trustAdd(p, fac, amt);
      if (!p.side && this._trustOf(p, fac) >= F.trusted) {
        var k;
        p.side = fac;
        for (k in p.trust) if (k !== fac && p.trust[k] > 0) { p.trust[k] = 0; if (p.allied) delete p.allied[k]; this.emit({ type: "trust", id: p.id, fac: k, level: "neutral", value: 0 }); }
        this.emit({ type: "side.auto", id: p.id, side: fac });
      }
    };
    /* a hit that landed: a little trust lost, more from a biome that trusted you (rate-limited) */
    MissionSim.prototype._trustHit = function (p, e) {
      var F = this._facCfg(), fac = this._factionOf(e), k;
      if (!F || !p || !fac) return;
      p.trustHitT = p.trustHitT || {};
      k = fac;
      if ((p.trustHitT[k] || -9) > this.time - F.hitEvery) return;
      p.trustHitT[k] = this.time;
      this._trustAdd(p, fac, -(this._trusts(p, fac) ? F.hitLossTrusted : F.hitLoss));
    };

    /* fading, and the rally of an allied biome's slime */
    MissionSim.prototype._updateFactions = function (dt) {
      var F = this._facCfg(), i, j, p, fac, e, n, cand, d, best, bd;
      if (!F) return;
      this._facT = (this._facT || 0) - dt;
      if (this._facT > 0) return;
      var step = F.tick; this._facT = step;
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (!p.trust) continue;
        for (fac in p.trust) if (p.trust[fac] > 0 && this.time - ((p.trustT && p.trustT[fac]) || 0) > F.fadeAfter) this._trustAdd(p, fac, -F.fade * step);
      }
      /* release helpers who are no longer welcome or were left behind */
      for (j = 0; j < this.enemies.length; j++) {
        e = this.enemies[j];
        if (!e.rally || e.dead || e.horde != null) continue;        /* a horde slime stays: horde-sim.js */
        p = this.player(e.rally);
        /* 17z33: a War Standard's allies stay for their time, allied or not (warplay-sim.js / progression.js) */
        if (e.stdUntil) { if (this.time > e.stdUntil || !p) { e.rally = null; e.stdUntil = 0; e.dead = true; this.emit({ type: "fx", k: "rally", x: Math.round(e.x), y: Math.round(e.y), fac: this._factionOf(e) }); } continue; }
        if (!p || !this._allied(p, this._factionOf(e)) || dist2(e.x, e.y, p.x, p.y) > F.rallyLeave * F.rallyLeave) e.rally = null;
      }
      /* call new ones: the nearest of the allied biomes' slime, up to the cap */
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (!p.hasKeeper || !p.allied) continue;
        n = 0;
        for (j = 0; j < this.enemies.length; j++) if (this.enemies[j].rally === p.id && !this.enemies[j].dead && this.enemies[j].horde == null) n++;
        while (n < F.rallyCap + (this._warRally ? this._warRally(p) : 0)) {   /* 17z33: Sergeant and Warlord rally one more each */
          best = null; bd = F.rallyReach * F.rallyReach;
          for (j = 0; j < this.enemies.length; j++) {
            cand = this.enemies[j];
            if (cand.dead || cand.rally || cand.lord || cand.boss || !this._allied(p, this._factionOf(cand))) continue;
            d = dist2(cand.x, cand.y, p.x, p.y);
            if (d < bd) { bd = d; best = cand; }
          }
          if (!best) break;
          best.rally = p.id; best.rallyOff = (n - 1) * 0.9;
          this.emit({ type: "fx", k: "rally", x: Math.round(best.x), y: Math.round(best.y - (best.radius || 10) - 8), fac: this._factionOf(best) });
          n++;
        }
      }
    };
    /* A rallied slime: goes for whatever is hostile to its keeper near them, else keeps close.
     * Returns a bite target like the wild ones (plague-sim.js _wildBite). */
    MissionSim.prototype._rallyAct = function (e, dt) {
      var F = this._facCfg(), p = this.player(e.rally), i, o, d, best = null, bd = F.guard * F.guard, a;
      if (!p) { e.rally = null; return null; }
      e.vCd = Math.max(0, (e.vCd || 0) - dt);
      if (e.horde != null && (p.atFarm || p.away)) return { x: e.x, y: e.y, wander: true, idle: true };   /* the horde waits where it is while its keeper is at the ranch */
      /* Dec 2 (horde tuning): badly hurt, a follower falls back to its keeper's side and mends (horde-sim.js
       * _updateHorde) before it goes back in, instead of fighting to the death. HORDE.retreat / mend / back */
      var HH = this.data.HORDE;
      if (e.horde != null && HH && HH.retreat) {
        if (!e.mending && e.hp < e.maxHp * HH.retreat) { e.mending = true; e.hFoe = 0; this.emit({ type: "horde.mend", id: p.id, eid: e._id }); }
        if (e.mending) {
          a = (e.rallyOff || 0) + Math.PI * 0.75;
          return { x: p.x + Math.cos(a) * 40, y: p.y + Math.sin(a) * 28, wander: true, idle: dist2(e.x, e.y, p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 28) < 24 * 24 };
        }
      }
      /* Dec 2 (Isaac: "that same clicking will make your swarm attack that"): the slime you clicked is the horde's
       * target, near you or not, for as long as it stands and is within HORDE.send of you */
      if (e.horde != null && p.focusId != null) {
        o = this._enemyById(p.focusId); d = (this.data.HORDE && this.data.HORDE.send) || 900;
        if (o && !o.dead && o.horde == null && !this._spares(p.id, o) && dist2(p.x, p.y, o.x, o.y) < d * d) return o;
      }
      for (i = 0; i < this.enemies.length; i++) {
        o = this.enemies[i];
        if (o === e || o.dead || o.rally === p.id || o.horde != null || (e.horde == null && this._trusts(p, this._factionOf(o)))) continue;
        if (e.horde != null && this._spares(p.id, o)) continue;       /* the horde leaves alone what its keeper's shots would */
        d = dist2(p.x, p.y, o.x, o.y);
        if (d < bd) { bd = d; best = o; }
      }
      if (best) return best;
      a = (e.rallyOff || 0) + Math.PI * 0.75;
      var rx = 70, ry = 45;
      if (e.horde != null) { var HR = (this.data.HORDE && this.data.HORDE.ring) || [86, 58], hx = Math.max(0, (e.hordeN || 0) - 3); rx = HR[0] + 9 * hx; ry = HR[1] + 6 * hx; }   /* the horde keeps a little off its keeper, and a bigger one stands in a wider ring */
      return { x: p.x + Math.cos(a) * rx, y: p.y + Math.sin(a) * ry, wander: true, idle: dist2(e.x, e.y, p.x + Math.cos(a) * rx, p.y + Math.sin(a) * ry) < 30 * 30 };
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installFactions = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
