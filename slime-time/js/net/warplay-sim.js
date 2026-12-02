/* The biome war, played (17z33; data.js WARPLAY). Isaac: "make the biome war more visible, more integrated and
 * more important". This is the integrated part, on the host like the rest of the world:
 *
 *   War merit and ranks. Fighting for your side earns merit: beating its enemies near its land, captains,
 *   lords, orders carried out, ground your side takes near you. Ranks (Recruit .. Warlord) each add a perk.
 *   Merit is for the side you're on: change sides and it starts again.
 *
 *   Captains. Every border battle's squads are led by a captain: tougher, bigger, a standard on its back.
 *   Beating one breaks that side at that front (it counts as a heavy loss there) and pays well.
 *
 *   Orders. Your side sends you one job at a time: break a front (beat so many of the enemy there), hold the
 *   line (stand on a border it's losing while its enemy throws a squad at you; while you're there the push
 *   against it nearly stops), take out a captain (a battle breaks out near you), or topple a lord. Each pays
 *   Drops, merit and trust. Run out of time and nothing is lost but the pay.
 *
 *   Your land pays. Kills on your side's land drop extra Drops (more from Soldier up), and extra XP for a
 *   Warlord. A Soldier can buy their side's War Standard from Old Glop (progression.js): two of its slime
 *   fight beside you for a while.
 *
 * What a screen needs goes out on each player as `war` (mission-sim.js snapshot); events: war.rank,
 * war.quest (offer / done / fail), war.merit.
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;

    MissionSim.prototype._wpCfg = function () { return this.data && this.data.WARPLAY; };
    MissionSim.prototype._warRankIx = function (m) {
      var R = this._wpCfg().ranks, i, r = 0;
      for (i = 0; i < R.length; i++) if (m >= R[i].at) r = i;
      return r;
    };
    /* the player's war record, kept to the side they're on now */
    MissionSim.prototype._warRec = function (p) {
      if (!p) return null;
      var w = p.war || (p.war = { side: null, m: 0, r: 0, q: null, next: 0 });
      if (w.side !== (p.side || null)) {
        if (w.q) this.emit({ type: "war.quest", id: p.id, st: "fail", k: w.q.k, why: "side" });
        w.side = p.side || null; w.m = 0; w.r = 0; w.q = null;
        w.next = this.time + this._wpCfg().quests.firstAt;
      }
      return w;
    };
    MissionSim.prototype._warRank = function (p) { var w = p && p.war; return w && w.side && w.side === p.side ? w.r : -1; };
    MissionSim.prototype._warMerit = function (p, amt, why) {
      var W = this._wpCfg(), w, was, R;
      if (!W || !p || !p.side || p.free || !(amt > 0)) return;
      w = this._warRec(p); was = w.r;
      w.m = Math.round((w.m + amt) * 10) / 10;
      w.r = this._warRankIx(w.m);
      if (w.r > was) {
        R = W.ranks[w.r];
        this.emit({ type: "war.rank", id: p.id, r: w.r, name: R.name, perk: R.perk, side: p.side });
      }
    };

    /* does p's side hold ground within R cells of (x, y)? */
    MissionSim.prototype._warNearSide = function (p, x, y, R) {
      var w = this.data.world, c, cx, cy;
      if (!p || !p.side || !w || !w.cellOf || !w.cellOwner) return false;
      c = w.cellOf(x, y); R = R == null ? 3 : R;
      for (cy = c.cy - R; cy <= c.cy + R; cy++) for (cx = c.cx - R; cx <= c.cx + R; cx++) if (w.cellOwner(cx, cy) === p.side) return true;
      return false;
    };
    MissionSim.prototype._warOnSide = function (p, x, y) {
      var w = this.data.world, c;
      if (!p || !p.side || !w || !w.cellOf || !w.cellOwner) return false;
      c = w.cellOf(x, y);
      return w.cellOwner(c.cx, c.cy) === p.side;
    };
    /* the enemy of p's side: a slime of any other biome */
    MissionSim.prototype._warFoe = function (p, e) {
      var fac = this._factionOf ? this._factionOf(e) : null;
      return !!(p && p.side && !p.free && fac && fac !== p.side);
    };

    /* ---- perks ---- */
    MissionSim.prototype._warDmgMul = function (owner, e) {
      var W = this._wpCfg(), p = owner && owner.id != null ? this.player(owner.id) : null;
      if (!W || !p || this._warRank(p) < 3 || !this._warFoe(p, e)) return 1;
      return 1 + W.captainDmg;
    };
    MissionSim.prototype._warRally = function (p) { var r = this._warRank(p); return (r >= 2 ? 1 : 0) + (r >= 5 ? 1 : 0); };
    MissionSim.prototype._warWeight = function (owner, e) {
      var W = this._wpCfg(), p = owner && owner.id != null ? this.player(owner.id) : null;
      return W && p && this._warRank(p) >= 4 && this._warFoe(p, e) ? W.generalWar : 1;
    };

    /* ---- a kill: merit, your land's pay, orders ---- */
    MissionSim.prototype._warKill = function (p, e) {
      var W = this._wpCfg(), F = this.data.FACTIONS, w, def, sw, bits, extra, onLand, r, q, k;
      if (!W || !p || !p.side || p.free) return;
      w = this._warRec(p); r = w.r;
      def = this._enemies()[e.type] || {};
      if (this._warFoe(p, e)) {
        if (this._warNearSide(p, e.x, e.y, 3)) {
          sw = this._trustStageW ? this._trustStageW(e) : 1;
          this._warMerit(p, W.merit.kill * sw, "kill");
        }
        if (e.capt) this._warMerit(p, W.merit.captain, "captain");
        if (e.lord) this._warMerit(p, W.merit.lord, "lord");
      }
      /* your land pays: extra Drops (and XP for a Warlord) for what you beat on it */
      onLand = this._warOnSide(p, e.x, e.y);
      if (onLand) {
        bits = this.data.bitsForEnemy ? this.data.bitsForEnemy(def) : 3;
        extra = bits * (W.landBits + (r >= 1 ? W.soldierBits : 0));
        if (extra >= 0.5 || this.rng() < extra) this._spawnOrb("bits", e.x + (this.rng() - 0.5) * 24, e.y + (this.rng() - 0.5) * 18, Math.max(1, Math.round(extra)));
        if (r >= 5) this._spawnOrb("xp", e.x, e.y, Math.max(1, Math.round((def.xp || 6) * W.warlordXp * ((this.data.LEVELS && this.data.LEVELS.xpMul) || 1))));
      }
      if (e.capt) {
        this._spawnOrb("bits", e.x, e.y + 8, W.captain.bits);
        for (k = 0; k < 3; k++) this._spawnOrb("xp", e.x + (k - 1) * 22, e.y - 6, Math.max(1, Math.round((def.xp || 6) * W.captain.xpMul / 3 * ((this.data.LEVELS && this.data.LEVELS.xpMul) || 1))));
      }
      /* orders */
      q = w.q;
      if (q && q.k === "breakFront" && this._factionOf(e) === q.foe && dist2(e.x, e.y, q.x, q.y) < q.rad * q.rad) { q.have++; if (q.have >= q.need) this._warQuestDone(p); else this._warQuestTell(p); }
      else if (q && q.k === "captain" && e._id === q.capId) this._warQuestDone(p);
    };
    /* anyone beating a lord counts for the order to topple it (friends can help) */
    MissionSim.prototype._warLordDown = function (e) {
      var i, p, q;
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; q = p.war && p.war.q; if (q && q.k === "lord" && q.lair === e.lairKey) this._warQuestDone(p); }
    };
    /* a cell changed hands: the keepers of the side that took it, near it, earn a little */
    MissionSim.prototype._warFlip = function (to, x, y) {
      var W = this._wpCfg(), w = this.data.world, i, p, near;
      if (!W || !w) return;
      near = W.merit.flipNear * w.TERR * w.TILE();
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (p.side === to && !p.free && p.hasKeeper !== false && dist2(p.x, p.y, x, y) < near * near) this._warMerit(p, W.merit.flip, "flip");
      }
    };

    /* ---- captains ---- */
    MissionSim.prototype._warMakeCaptain = function (e) {
      var C = this._wpCfg() && this._wpCfg().captain;
      if (!C || !e) return e;
      e.capt = 1; e.maxHp = e.hp = Math.round(e.maxHp * C.hpMul); e.dmgMul = (e.dmgMul || 1) * C.dmgMul; e.radius = (e.radius || 10) * C.size;
      return e;
    };

    /* ---- orders ---- */
    MissionSim.prototype._warQuestTell = function (p) {
      var q = p.war.q;
      this.emit({ type: "war.quest", id: p.id, st: "progress", k: q.k, have: q.have, need: q.need });
    };
    MissionSim.prototype._warQuestPay = function (p, Q) {
      var W = this._wpCfg(), yr = Math.floor(this.time / ((this.data.SEASONS_CFG && this.data.SEASONS_CFG.lengthSec || 486) * 4)), mul = 1 + yr * W.quests.bitsPerYear;
      if (this._warRank(p) >= 2) mul *= 1 + W.sergeantQuest;
      return Math.round(Q.bits * mul);
    };
    MissionSim.prototype._warQuestDone = function (p) {
      var W = this._wpCfg(), w = p.war, q = w && w.q, Q, bits;
      if (!q) return;
      Q = W.quests.kinds[q.k]; bits = this._warQuestPay(p, Q);
      p.bits = (p.bits || 0) + bits;
      if (this._trustAdd && p.side) this._trustAdd(p, p.side, Q.trust);
      w.q = null; w.next = this.time + W.quests.gap[0] + this.rng() * (W.quests.gap[1] - W.quests.gap[0]);
      this.emit({ type: "war.quest", id: p.id, st: "done", k: q.k, bits: bits, merit: Q.merit, foe: q.foe || null });
      this._warMerit(p, Q.merit, "quest");
    };
    MissionSim.prototype._warQuestFail = function (p, why) {
      var W = this._wpCfg(), w = p.war, q = w && w.q;
      if (!q) return;
      w.q = null; w.next = this.time + W.quests.gap[0] + this.rng() * (W.quests.gap[1] - W.quests.gap[0]);
      this.emit({ type: "war.quest", id: p.id, st: "fail", k: q.k, why: why || "time", foe: q.foe || null });
    };
    /* the fronts p's side has near p: [{cx, cy, att, def, p, x, y, dx, dy}] */
    MissionSim.prototype._warSideFronts = function (p, reach) {
      var w = this.data.world, span = w.TERR * w.TILE(), out = [], k, rec, pr, cx, cy, def, x, y, j, NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (k in this._front || {}) {
        rec = this._front[k]; pr = k.split(","); cx = +pr[0]; cy = +pr[1];
        def = w.cellOwner(cx, cy);
        if (rec.att !== p.side && def !== p.side) continue;
        x = (cx + 0.5) * span; y = (cy + 0.5) * span;
        if (dist2(x, y, p.x, p.y) > reach * reach) continue;
        for (j = 0; j < 4; j++) if (w.cellOwner(cx + NB[j][0], cy + NB[j][1]) === rec.att) break;
        if (j === 4) continue;
        out.push({ cx: cx, cy: cy, att: rec.att, def: def, p: rec.p, x: x, y: y, dx: NB[j][0], dy: NB[j][1] });
      }
      out.sort(function (a, b) { return (a.cx - b.cx) || (a.cy - b.cy); });
      return out;
    };
    MissionSim.prototype._warQuestOffer = function (p) {
      var W = this._wpCfg(), Q = W.quests, K = Q.kinds, w = p.war, fr = this._warSideFronts(p, Q.near), opts = [], f, q, i, best, bd, d, lairs, l;
      var dangerA = fr.filter(function (o) { return o.def === p.side; }), pushB = fr.filter(function (o) { return o.att === p.side; });
      if (fr.length) opts.push("breakFront");
      if (dangerA.length) opts.push("hold");
      if (fr.length && this._warSquad) opts.push("captain");
      /* now and then, or when there's no front near: a lord of another biome within reach */
      lairs = (this.data.world.lairsNear ? this.data.world.lairsNear(p.x, p.y, K.lord.reach) : []).filter(function (o) { return o.biome !== p.side && !(this.lairs && this.lairs[o.key] === "dead"); }, this);
      if (lairs.length && (!opts.length || this.rng() < K.lord.chance)) opts = ["lord"];
      if (!opts.length) { w.next = this.time + 15; return; }
      var kind = opts[(this.rng() * opts.length) | 0];
      /* the nearest suitable front */
      function nearest(list) { var b = null, bd2 = 1e18, j, dd; for (j = 0; j < list.length; j++) { dd = dist2(list[j].x, list[j].y, p.x, p.y); if (dd < bd2) { bd2 = dd; b = list[j]; } } return b; }
      if (kind === "breakFront") {
        f = nearest(fr);
        q = { k: kind, foe: f.att === p.side ? f.def : f.att, x: f.x, y: f.y, have: 0, need: K.breakFront.kills, rad: K.breakFront.radius, until: this.time + K.breakFront.sec };
      } else if (kind === "hold") {
        f = nearest(dangerA);
        q = { k: kind, foe: f.att, x: f.x, y: f.y, cx: f.cx, cy: f.cy, have: 0, need: K.hold.secs, rad: K.hold.radius, until: this.time + K.hold.sec, wave: false };
      } else if (kind === "captain") {
        f = nearest(fr);
        var foe = f.att === p.side ? f.def : f.att, b = this._warBattle({ cx: f.cx, cy: f.cy, a: f.def, b: f.att, dx: f.dx, dy: f.dy }, this._warWave, true);
        if (!b) { w.next = this.time + 10; return; }
        q = { k: kind, foe: foe, x: b.x, y: b.y, capId: f.att === foe ? b.capB : b.capA, until: this.time + K.captain.sec };
        if (!q.capId) { w.next = this.time + 10; return; }
      } else {
        best = null; bd = 1e18;
        for (i = 0; i < lairs.length; i++) { l = lairs[i]; d = dist2(l.x, l.y, p.x, p.y); if (d < bd) { bd = d; best = l; } }
        q = { k: "lord", foe: best.biome, x: best.x, y: best.y, lair: best.key, until: this.time + K.lord.sec };
      }
      w.q = q;
      this.emit({ type: "war.quest", id: p.id, st: "offer", k: q.k, foe: q.foe, x: Math.round(q.x), y: Math.round(q.y), need: q.need || 0, sec: Math.round(q.until - this.time), bits: this._warQuestPay(p, K[q.k]) });
    };
    /* while someone holds the line here, the push against their side nearly stops (war-sim.js asks) */
    MissionSim.prototype._warHeld = function (cx, cy, def) {
      var i, p, q;
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i]; q = p.war && p.war.q;
        if (q && q.k === "hold" && q.cx === cx && q.cy === cy && p.side === def && q.here) return true;
      }
      return false;
    };
    MissionSim.prototype._updateWarplay = function (dt) {
      var W = this._wpCfg(), i, p, w, q, K;
      if (!W || this.noWar) return;
      this._wpT = (this._wpT || 0) - dt;
      if (this._wpT > 0) return;
      var step = 0.5; this._wpT = step;
      K = W.quests.kinds;
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (!p.hasKeeper && p.hasKeeper !== undefined) continue;
        w = this._warRec(p);
        if (!p.side || p.free) continue;
        q = w.q;
        if (!q) { if (this.time >= w.next && !p.atFarm && !p.downed) this._warQuestOffer(p); continue; }
        if (this.time > q.until) { this._warQuestFail(p, "time"); continue; }
        if (q.k === "hold") {
          q.here = !p.downed && !p.atFarm && dist2(p.x, p.y, q.x, q.y) < q.rad * q.rad;
          if (q.here && !q.wave) {
            /* the enemy comes for whoever is holding its way */
            q.wave = true;
            var span = this.data.world.TERR * this.data.world.TILE(), t = this._warType ? this._warType(q.foe, this._warWave, q.x, q.y) : null, made, j, e2;
            if (t) {
              var before = this.enemies.length;
              this._warSquad(q.foe, t, q.x + (this.rng() - 0.5) * span * 0.6, q.y + (this.rng() - 0.5) * span * 0.6, 3);
              for (j = before; j < this.enemies.length; j++) { e2 = this.enemies[j]; e2.warAngry = true; if (j === before) this._warMakeCaptain(e2); }
            }
          }
          if (q.here) {
            var had = Math.floor(q.have);
            q.have = Math.min(q.need, q.have + step);
            if (Math.floor(q.have) !== had && Math.floor(q.have) % 10 === 0) this._warQuestTell(p);
            if (q.have >= q.need) this._warQuestDone(p);
          }
        }
      }
    };
    /* a border battle: a squad each side, each led by a captain (war-sim.js skirmishes, and the captain order) */
    MissionSim.prototype._warBattle = function (pick, wave, forOrder) {
      var w = this.data.world, span = w.TERR * w.TILE(), W = this._warCfg();
      var zx = (pick.cx + 0.5 + pick.dx * 0.5) * span, zy = (pick.cy + 0.5 + pick.dy * 0.5) * span;
      var ta = this._warType(pick.a, wave, zx, zy), tb = this._warType(pick.b, wave, zx, zy);
      if (!ta || !tb) return null;
      var mx = zx, my = zy, back = span * 0.45, size = W.squad[0] + Math.floor(this.rng() * (W.squad[1] - W.squad[0] + 1));
      var n0 = this.enemies.length, ida = this._warSquad(pick.a, ta, mx - pick.dx * back, my - pick.dy * back, size), n1 = this.enemies.length;
      var idb = this._warSquad(pick.b, tb, mx + pick.dx * back, my + pick.dy * back, size), n2 = this.enemies.length;
      var capA = n1 > n0 ? this._warMakeCaptain(this.enemies[n0]) : null, capB = n2 > n1 ? this._warMakeCaptain(this.enemies[n1]) : null;
      if (ida + idb) this.emit({ type: "war.skirmish", a: pick.a, b: pick.b, x: Math.round(mx), y: Math.round(my), order: forOrder ? 1 : 0,
        ax: Math.round(mx - pick.dx * back), ay: Math.round(my - pick.dy * back), bx: Math.round(mx + pick.dx * back), by: Math.round(my + pick.dy * back) });
      return { x: mx, y: my, capA: capA ? capA._id : null, capB: capB ? capB._id : null };
    };
    /* what a player's screen shows */
    MissionSim.prototype._warOut = function (p) {
      var w = p && p.war, q;
      if (!w || !w.side || w.side !== p.side) return null;
      q = w.q;
      return { m: Math.round(w.m), r: w.r, q: q ? { k: q.k, foe: q.foe || null, x: Math.round(q.x), y: Math.round(q.y), have: Math.floor(q.have || 0), need: q.need || 0, left: Math.max(0, Math.round(q.until - this.time)), here: q.here ? 1 : 0 } : null };
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installWarplay = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
