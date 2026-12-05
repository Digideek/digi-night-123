/* Slime Time — infected slimes (data.js BLIGHT has the numbers and what they mean).
 *
 * A wild slime carrying a blight. It is an ordinary entry in `enemies`
 * with `blight` set, so your moves, statuses and numbers work on it like on
 * anything else; what is different is who it fights:
 *
 *   1. a keeper's side, if one is in sight (then it behaves like any enemy);
 *   2. otherwise the nearest wild slimes in sight that is not infected;
 *   3. otherwise the nearest infected one in sight;
 *   4. otherwise it roams.
 *
 * What it kills feeds it: enough and it morphs where it stands. From
 * Baron up, a wild slime that survives its hit may catch the blight.
 * A partner cannot catch it, and an infected slime cannot be caught
 * (progression.js). Wild slimes it hits fight back for a few seconds.
 *
 * Installed onto MissionSim by mission-sim.js.
 */
(function (root) {
  "use strict";

  function install(MissionSim, U) {
    var dist2 = U.dist2;
    var STAGE = { "Seedling I": 0, "Seedling II (Squire)": 1, "Young (Knight)": 2, "Grown (Baron)": 3, "Warden": 3, "Full (King)": 4, "King (Emperor)": 5, "King (Emperor+)": 5 };

    MissionSim.prototype._plagueStage = function (type) {
      var d = this._enemies()[type];
      return d && STAGE[d.stageDisplay] != null ? STAGE[d.stageDisplay] : 2;
    };
    MissionSim.prototype._plagueCount = function (own) {
      var i, e, n = 0;
      for (i = 0; i < this.enemies.length; i++) { e = this.enemies[i]; if (e.plague && !e.dead && (!own || !e.plague.caught)) n++; }
      return n;
    };
    /* may it be bitten, and may it catch the blight: the rank and file only */
    function plain(e) { return e && !e.dead && !e.boss && !e.emperor && !e.lord && !e.spire; }

    /* give it the blight. `from` is the one it caught it from (none: it wandered in with it). */
    MissionSim.prototype._infect = function (e, from) {
      var V = this.data.PLAGUE, m;
      if (!V || !plain(e) || e.plague) return false;
      m = from ? V.caught : V;
      e.plague = { fed: 0, caught: !!from, cd: 0, lookT: 0, tid: null, wT: 0, wx: e.x, wy: e.y };
      e.pack = null; e.fodder = false; e.foe = null; e.foeT = 0;
      e.hp *= m.hpMul; e.maxHp *= m.hpMul;
      e.dmgMul = (e.dmgMul || 1) * m.dmgMul;
      e.vSpd = m.spdMul;
      this.emit({ type: "plague.infect", enemyId: e._id, enemyType: e.type, x: e.x, y: e.y, caught: !!from });
      return true;
    };

    /* one wanders in from off screen now and then */
    MissionSim.prototype._updatePlague = function (dt) {
      var V = this.data.PLAGUE, defs, k, i, row, stages, pool, type, e;
      if (!V || this.noPlague) return;
      if (V.spores) this._plagueSpores(dt);
      if (this._plagueAt == null) this._plagueAt = V.firstAt;
      if (this.time < this._plagueAt) return;
      if (!this._spawnsOpen() || this._plagueCount(true) >= V.wild || this._plagueCount() >= V.cap) { this._plagueAt = this.time + 5; return; }
      var vh = this.player(this.localId) || this.players[0];
      if (vh && (vh.level || 1) < 10 && this._startZone && this._startZone(vh.x, vh.y) >= 2) { this._plagueAt = this.time + 10; return; }   /* not on a young partner in the Sprout zone round the start */
      stages = V.stageAt[0][1];
      for (i = 0; i < V.stageAt.length; i++) { row = V.stageAt[i]; if (this.time / 60 >= row[0]) stages = row[1]; }
      defs = this._enemies(); pool = [];
      for (k in defs) if (defs[k] && !defs[k].boss && stages.indexOf(defs[k].stageDisplay) >= 0) pool.push(k);
      pool.sort();
      this._plagueAt = this.time + V.every[0] + this.rng() * (V.every[1] - V.every[0]);
      if (!pool.length) return;
      type = pool[(this.rng() * pool.length) | 0];
      e = this.spawnEnemy(type, { keepType: true, quiet: true });
      if (e && this._infect(e, null)) this.emit({ type: "plague.spawn", enemyId: e._id, enemyType: e.type, x: e.x, y: e.y });
    };

    /* Dec 4: a big infected one (stage >= spreadFrom) puffs out spores now and then: the nearest healthy wild slime in
       reach catches it. A puff shows on screen either way. */
    MissionSim.prototype._plagueSpores = function (dt) {
      var V = this.data.PLAGUE, S = V.spores, i, j, e, o, best, bd, d, r2 = S.r * S.r;
      for (i = 0; i < this.enemies.length; i++) {
        e = this.enemies[i];
        if (e.dead || !e.plague || this._plagueStage(e.type) < V.spreadFrom) continue;
        if (e.plague.spT == null) e.plague.spT = S.every[0] + this.rng() * (S.every[1] - S.every[0]);
        e.plague.spT -= dt;
        if (e.plague.spT > 0) continue;
        e.plague.spT = S.every[0] + this.rng() * (S.every[1] - S.every[0]);
        best = null; bd = r2;
        if (this._plagueCount() < V.cap) for (j = 0; j < this.enemies.length; j++) {
          o = this.enemies[j];
          if (o === e || o.dead || o.plague || o.boss || o.emperor || o.lord || o.spire || o.horde != null || o.rally || o.siege) continue;
          d = dist2(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; }
        }
        this.emit({ type: "fx", k: "spores", x: Math.round(e.x), y: Math.round(e.y - (e.radius || 12)), r: S.r });
        if (best && this._infect(best, e)) this.emit({ type: "plague.spread", enemyId: best._id, enemyType: best.type, x: Math.round(best.x), y: Math.round(best.y), by: e._id });
      }
    };

    /* Who it goes for. null: a keeper's side is in sight (`closest` is the squared distance to
     * the nearest of them), so the ordinary enemy rules take it from here. */
    MissionSim.prototype._plagueTarget = function (e, closest, dt) {
      var V = this.data.PLAGUE, v = e.plague, s2 = V.sight * V.sight, i, o, d, best = null, bd = 1e15, sick = null, sd = 1e15, far = 1e15, p, t;
      v.cd = Math.max(0, v.cd - dt);
      if (closest <= s2) { v.tid = null; return null; }
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.hasKeeper && !p.away) far = Math.min(far, dist2(e.x, e.y, p.x, p.y)); }
      if (far < 1e15 && far > V.forgetAt * V.forgetAt) { e.dead = true; return null; }   /* left far behind: quietly gone */
      v.lookT -= dt;
      t = v.tid != null ? this._enemyById(v.tid) : null;
      if (t && (t.dead || dist2(e.x, e.y, t.x, t.y) > s2 * 1.5)) t = null;
      if (!t || v.lookT <= 0) {
        v.lookT = 0.4;
        for (i = 0; i < this.enemies.length; i++) {
          o = this.enemies[i];
          if (o === e || !plain(o)) continue;
          d = dist2(e.x, e.y, o.x, o.y);
          if (d > s2) continue;
          if (o.plague) { if (d < sd) { sd = d; sick = o; } }
          else if (d < bd) { bd = d; best = o; }
        }
        t = best || sick;
        v.tid = t ? t._id : null;
      }
      if (t) return t;
      /* nothing in sight: roam, drifting toward the nearest keeper so it turns up again */
      v.wT -= dt;
      if (v.wT <= 0 || dist2(e.x, e.y, v.wx, v.wy) < 400) {
        var a = this.rng() * Math.PI * 2, r = 120 + this.rng() * 220, hx = e.x, hy = e.y, hd = 1e15;
        for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (!p.hasKeeper || p.away) continue; d = dist2(e.x, e.y, p.x, p.y); if (d < hd) { hd = d; hx = p.x; hy = p.y; } }
        if (hd < 1e15 && hd > 700 * 700) { hd = Math.sqrt(hd); hx = e.x + (hx - e.x) / hd * 260; hy = e.y + (hy - e.y) / hd * 260; } else { hx = e.x; hy = e.y; }
        v.wT = 2 + this.rng() * 2.5; v.wx = hx + Math.cos(a) * r; v.wy = hy + Math.sin(a) * r;
      }
      return { x: v.wx, y: v.wy, wander: true, idle: false };
    };

    /* a wild slime turns on the one that hit it, for a while */
    MissionSim.prototype._wildFoe = function (e, dt) {
      var f;
      e.foeT -= dt;
      e.vCd = Math.max(0, (e.vCd || 0) - dt);
      f = e.foe != null ? this._enemyById(e.foe) : null;
      if (!f || f.dead || !f.plague || dist2(e.x, e.y, f.x, f.y) > 320 * 320) { e.foeT = 0; e.foe = null; return null; }
      return f;
    };

    /* one wild slime hits another on contact */
    MissionSim.prototype._wildBite = function (e, t, dmg, dt) {
      var V = this.data.PLAGUE, v = e.plague, reach = (e.radius || 10) + (t.radius || 10) + 7, cd = v ? v.cd : (e.vCd || 0), dx, dy, l, was;
      if (cd > 0 || t.dead || dist2(e.x, e.y, t.x, t.y) > reach * reach) return;
      if (v) { v.cd = V.biteCd; dmg *= V.wildMul; } else e.vCd = V.biteCd;
      dx = t.x - e.x; dy = t.y - e.y; l = Math.sqrt(dx * dx + dy * dy) || 1;
      was = t.plague;
      this.hurtEnemy(t, dmg, dx / l, dy / l, 70, { wild: true, by: e._id }, 1);
      if (!t.dead && this._feudHit) this._feudHit(t, e);             /* 17z33: it turns on whoever bit it (feud-sim.js) */
      if (t.dead || !v) return;
      /* it lived: it fights back, and from Baron up it may have caught it */
      if (!t.plague) { t.foe = e._id; t.foeT = V.fightBack; }
      if (!was && this._plagueStage(e.type) >= V.spreadFrom && this._plagueCount() < V.cap && this.rng() < V.spreadChance) this._infect(t, e);
    };

    /* a kill between wild slimes: nothing dropped, and it feeds an infected killer */
    MissionSim.prototype._wildKill = function (e, owner) {
      var k = owner.by != null ? this._enemyById(owner.by) : null;
      if (e.dead) return;
      if (this._warLossOf) this._warLossOf(e);
      if (this._nestLoss) this._nestLoss(e);
      /* a kill by a slime fighting at a keeper's side counts toward that keeper's standing, at half */
      if (k && k.rally && this._trustKill) this._trustKill(this.player(k.rally), e, 0.5);
      if (k && k.rally && this._allyXp) this._allyXp(k, (e.boss || e.lord) ? 4 : 1);   /* its own kill teaches it most */
      if (k && !k.dead && this._foeGrow) this._foeGrow(k, e.horde != null || e.rally ? "ally" : "wild", e);   /* Dec 4: it grows from the kill (foe-grow-sim.js) */
      e.dead = true; e.hp = 0;
      this.emit({ type: "kill", enemyId: e._id, enemyType: e.type, x: e.x, y: e.y, killer: "wild", boss: false, big: false, r: e.radius || 10, hp: Math.round(e.maxHp), plague: e.plague ? 1 : 0 });
      if (k && !k.dead && k.plague) this._plagueFed(k);
      else if (k && !k.dead && this._feudVet) this._feudVet(k);                              /* 17z33: the winner of a fight between biomes */
      if (k && !k.dead && k.nemesis && this._nemesisFed) this._nemesisFed(k, e);           /* nemesis-sim.js */
      else if (k && !k.dead && k.nemLead != null && this._nemesisFed) { var L = this._enemyById(k.nemLead); if (L && !L.dead) this._nemesisFed(L, e); }   /* its herd feeds it too */
    };

    MissionSim.prototype._plagueNext = function (type) {
      var defs = this._enemies(), T = this.data.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null), n = this._burstForm(type), list, i, opts = [];
      if (n && n !== type && defs[n]) return n;
      list = (T && T.branches && T.branches[type]) || [];
      for (i = 0; i < list.length; i++) if (list[i].to && defs[list[i].to] && this._plagueStage(list[i].to) > this._plagueStage(type)) opts.push(list[i].to);
      opts.sort();
      return opts.length ? opts[(this.rng() * opts.length) | 0] : null;
    };

    MissionSim.prototype._plagueFed = function (e) {
      var V = this.data.PLAGUE, v = e.plague, st = this._plagueStage(e.type), need = V.grow[Math.min(st, V.grow.length - 1)], next, defs, a, b, PC, ratio, from;
      v.fed += 1;
      e.hp = Math.min(e.maxHp, e.hp + e.maxHp * V.feedHeal);
      if (st >= 5 || v.fed < need) return;
      next = this._plagueNext(e.type);
      v.fed = 0;
      if (!next) { e.maxHp *= 1.25; e.hp = e.maxHp; return; }     /* nowhere to go: it just gets tougher */
      defs = this._enemies(); a = defs[e.type] || {}; b = defs[next] || {};
      PC = (this.data.PACING && this.data.PACING.stageHp) || {};
      ratio = ((b.hp || 100) * (PC[b.stageDisplay] || 1)) / Math.max(1, (a.hp || 100) * (PC[a.stageDisplay] || 1));
      from = e.type;
      e.type = next;
      e.radius = this._actorRad(next);
      e.maxHp *= Math.max(1.4, ratio); e.hp = e.maxHp;
      e.lv = b.lv || e.lv; e.flee = b.flee || e.flee || 0; e.hit = b.hit || e.hit || 0;
      this.emit({ type: "plague.evolve", enemyId: e._id, from: from, form: next, x: e.x, y: e.y });
    };

    /* you beat one: it pays over what its kind drops */
    MissionSim.prototype._plaguePay = function (e) {
      var P = this.data.PLAGUE && this.data.PLAGUE.pay, def = this._enemies()[e.type] || { xp: 10 }, i, a;
      if (!P) return;
      for (i = 0; i < P.xpOrbs; i++) { a = (Math.PI * 2 * i) / P.xpOrbs; this._spawnOrb("xp", e.x + Math.cos(a) * 26, e.y + Math.sin(a) * 20, Math.max(1, Math.round((def.xp || 10) * P.xpMul))); }
      this._spawnOrb("bits", e.x, e.y + 8, P.bits);
    };
  }

  if (typeof module === "object" && module.exports) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installPlague = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
