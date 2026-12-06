/* The horde (Dec 1, Isaac): slimes you have recruited, following you about and fighting for you.
 *
 * A follower is an ordinary wild slime in sim.enemies with `horde` set to its keeper's id. It also carries
 * `rally`, so everything a slime rallied to you already does (faction-sim.js _rallyAct: go for what is
 * hostile near the keeper, otherwise keep close; pvp-sim.js: learn from kills) works for it unchanged.
 * What is different, all in this file:
 *   - it never drifts off: it is yours until it falls (and is brought back if you outrun it);
 *   - wild slimes fight back at it (feud-sim.js _feudSide gives it a side of its own), so it can be lost;
 *   - what it defeats counts as its keeper's (XP, drops, and a slime to recruit);
 *   - it takes up slots by its rank (data.js HORDE.cost), and your slots are bought with status points.
 * Rules and numbers: data.js HORDE. Getting one: mission-sim.js _catchSpot + progression.js capture.
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;
    function cfg(sim) { return sim.data && sim.data.HORDE; }

    /* 0 Seedling I ... 5 Emperor */
    MissionSim.prototype._hordeRank = function (type) {
      if (this._plagueStage) return this._plagueStage(type);
      return 2;
    };
    MissionSim.prototype._hordeCost = function (type) {
      var H = cfg(this), r = this._hordeRank(type);
      return (H && H.cost[Math.max(0, Math.min(H.cost.length - 1, r))]) || 1;
    };
    /* a horde card's level (skill-tree.js HORDE_PASSIVES): hs Small Fry, hb Big Bruisers, ht Thick Skins, hr Room for More */
    MissionSim.prototype._hordeCard = function (p, id) { return (p && p.skills && p.skills[id]) || 0; };
    /* Dec 3: Gummy is the crowd slime (data.js HORDE.crowd): everyone else tops out at 3 slots, 4 with Room for More */
    MissionSim.prototype._hordeEl = function (p) { var f = p && (p.burstForm || p.form); return f && this.data.fanElementOf && !(this._isEgg && this._isEgg(f)) ? this.data.fanElementOf(f) : null; };
    MissionSim.prototype._hordeCrowd = function (p) { var H = cfg(this); return !!(H && H.crowd && H.crowd[this._hordeEl(p)]); };
    MissionSim.prototype._hordeSide = function (p, sd) {
      var G = this.data.GUMMY_MOVES, w = (p && p.weapons) || [], i;
      if (!G || !this._hordeCrowd(p)) return false;
      for (i = 0; i < w.length; i++) if (G.side[w[i].id] === sd) return true;
      if (p.skills) for (i in p.skills) if (G.side[i] === sd && p.skills[i] > 0) return true;
      return false;
    };
    MissionSim.prototype._hordeSweet = function (p) { return this._hordeSide(p, "sweet"); };
    MissionSim.prototype._hordeMaxBuy = function (p) { var H = cfg(this); return !H ? 0 : this._hordeCrowd(p) ? H.maxSlots : (H.baseSlots || H.maxSlots); };
    MissionSim.prototype._hordeSlots = function (p) {
      if (!p) return 0;
      var H = cfg(this), b = Math.min(p.hordeSlots || 0, this._hordeMaxBuy(p)), c = b > 0 ? this._hordeCard(p, "hr") : 0;
      if (H && !this._hordeCrowd(p) && H.baseCard != null) c = Math.min(c, H.baseCard);
      if (H && H.sourLess && this._hordeSide(p, "sour")) return Math.max(0, b + c - H.sourLess);    /* Dec 3: Sour Gummy, one fewer */
      return b + c;
    };
    MissionSim.prototype._hordeList = function (p) {
      var out = [], i, e;
      if (!p) return out;
      for (i = 0; i < this.enemies.length; i++) { e = this.enemies[i]; if (!e.dead && e.horde === p.id) out.push(e); }
      return out;
    };
    MissionSim.prototype._hordeUsed = function (p) {
      var L = this._hordeList(p), n = 0, i;
      for (i = 0; i < L.length; i++) n += L[i].hordeCost || 1;
      return n;
    };
    MissionSim.prototype._hordeFree = function (p) { return this._hordeSlots(p) - this._hordeUsed(p); };
    /* what the next slot costs in status points, or null when there are no more to buy */
    MissionSim.prototype._hordeSlotCost = function (p) {
      var H = cfg(this), n = (p && p.hordeSlots) || 0;
      if (!H || n >= this._hordeMaxBuy(p)) return null;
      return H.slotCost[Math.min(n, H.slotCost.length - 1)];
    };

    /* may this keeper take that fallen slime into the horde? "" when yes, else why not */
    MissionSim.prototype._hordeWhyNot = function (p, e) {
      var H = cfg(this), def = this._enemies()[e.type] || {}, m = this._mode ? this._mode() : "", cost;
      if (!H || !p || p.hasKeeper === false || p.kind === "cpu" || m === "versus" || m === "duel" || m === "siege") return "off";   /* Dec 5 (Isaac): no capturing in Night Siege: just you and your team */
      if (def.boss || e.boss || e.emperor || e.lord || e.crown || e.giant || e.plague || e.nem || e.nemesis || e.nemLead != null || e.raider || e.spire || e.wev || e.pvpOf || e.horde != null || e.stdUntil || e.homeGuard || e.siege || e.cart) return "special";
      if (this._isEgg && this._isEgg(p.form)) return "egg";
      if (this._hordeRank(e.type) > this._hordeRank(p.form)) return "rank";
      if (H.emperorRank != null && this._hordeRank(e.type) >= H.emperorRank && !this._hordeSweet(p)) return "rank";    /* Dec 3: only a Sweet Gummy leads an Emperor */
      cost = this._hordeCost(e.type);
      if (this._hordeFree(p) < cost) return "room";
      return "";
    };

    /* it gets up and joins */
    MissionSim.prototype._hordeJoin = function (p, type, x, y) {
      var H = cfg(this), e, tough;
      if (!H || !p) return null;
      e = this.spawnEnemy ? this.spawnEnemy(type, { x: x, y: y, keepType: true, quiet: true, siegeOk: true }) : null;
      if (!e) return null;
      tough = H.hpMul * (1 + H.tough * this._hordeCard(p, "ht"));
      e.horde = p.id; e.rally = p.id; e.hordeCost = this._hordeCost(e.type); e.hordeTough = this._hordeCard(p, "ht");
      e.maxHp = Math.round(e.maxHp * tough); e.hp = e.maxHp;
      e.pack = null; e.z0 = null; e.zz = 0; e.feud = null; e.vCd = 0.6;
      e.x = x; e.y = y;
      this._hordeOrder(p);
      this.emit({ type: "horde.join", id: p.id, form: e.type, enemyId: e._id, cost: e.hordeCost, x: Math.round(x), y: Math.round(y), used: this._hordeUsed(p), slots: this._hordeSlots(p) });
      return e;
    };
    /* spread them round the keeper */
    MissionSim.prototype._hordeOrder = function (p) {
      var L = this._hordeList(p), i;
      for (i = 0; i < L.length; i++) { L[i].rallyOff = (Math.PI * 2 * i) / Math.max(1, L.length); L[i].hordeN = L.length; }
    };
    /* how hard one of them hits, next to a wild one of its kind */
    MissionSim.prototype._hordeDmg = function (e) {
      var H = cfg(this), p = e && e.horde != null ? this.player(e.horde) : null;
      if (!H || !p) return 1;
      return (e.sweetT > 0 ? (e.sweetMul || 1) : 1) * H.dmgMul * (this._gear ? this._gear(p).horde || 1 : 1) * (1 + ((e.hordeCost || 1) <= 1 ? H.small * this._hordeCard(p, "hs") : H.big * this._hordeCard(p, "hb")));
    };
    /* Dec 3 (Isaac: "some of your abilities should be able to heal, buff and bolster your slimes"): a Sweet move that
     * looks after the horde (gummy-moves.js def.support) heals the keeper's followers within reach and has them hit
     * harder for a while. An aura (Cotton Candy Cloud) does it, a little at a time, to those inside it. */
    MissionSim.prototype._sweetSupport = function (p, def, lv) {
      var S = def.support, r = S.aura ? (lv.radius || 70) : (S.r || 180), i, e, n = 0, pts = [];
      for (i = 0; i < this.enemies.length; i++) {
        e = this.enemies[i];
        if (e.dead || e.horde !== p.id || dist2(e.x, e.y, p.x, p.y) > r * r) continue;
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * (S.heal || 0));
        e.sweetT = Math.max(e.sweetT || 0, S.time || 4); e.sweetMul = Math.max(e.sweetT > 0 ? (e.sweetMul || 1) : 1, S.buff || 1);
        if (n < 12) pts.push(Math.round(e.x), Math.round(e.y));
        n++;
      }
      /* Dec 3 (Isaac: "use my buffs and heals on other players if I want"): friends close by get them too, at half
       * strength (HORDE.friendShare), never someone you're fighting. Their own slime is healed and hits harder. */
      var H = cfg(this), share = (H && H.friendShare) || 0.5, q, qx, qy;
      for (i = 0; i < this.players.length; i++) {
        q = this.players[i];
        if (!q || q === p || q.hp <= 0 || q.away || q.atFarm || q.kind === "cpu" || (this._isEgg && this._isEgg(q.form))) continue;
        if ((this._pvpFoes && this._pvpFoes(p, q)) || (this._feudFoes && this._feudFoes(p, q))) continue;
        qx = q.mx != null ? q.mx : q.x; qy = q.my != null ? q.my : q.y;
        if (dist2(qx, qy, p.mx != null ? p.mx : p.x, p.my != null ? p.my : p.y) > r * r) continue;
        if (q.maxHp) q.hp = Math.min(q.maxHp, q.hp + q.maxHp * (S.heal || 0) * share);
        q.sweetUntil = Math.max(q.sweetUntil || 0, this.time + (S.time || 4)); q.sweetMul = 1 + ((S.buff || 1) - 1) * share;
        if (pts.length < 24) pts.push(Math.round(qx), Math.round(qy));
        n++;
      }
      if (!S.aura || n) this.emit({ type: "fx", k: "support", w: def.id, x: Math.round(p.x), y: Math.round(p.y), r: r, pts: pts, aura: !!S.aura });
      return n;
    };
    /* a follower's kill is its keeper's */
    MissionSim.prototype._hordeOwner = function (owner) {
      var k;
      if (!owner || !owner.wild || owner.by == null) return null;
      k = this._enemyById(owner.by);
      return k && k.horde != null && this.player(k.horde) ? { id: k.horde, horde: k._id } : null;
    };
    MissionSim.prototype._hordeFell = function (e) {
      var p = this.player(e.horde);
      this.emit({ type: "horde.lost", id: e.horde, form: e.type, x: Math.round(e.x), y: Math.round(e.y) });
      e._hordeGone = true;
      if (p) this._hordeDirty = true;
    };
    /* let one go: it wanders off, and its slots are free */
    MissionSim.prototype._hordeRelease = function (p, e) {
      if (!p || !e || e.dead || e.horde !== p.id) return false;
      e.horde = null; e.rally = null; e.hordeCost = 0; e.dead = true; e.hp = 0;
      this.emit({ type: "horde.left", id: p.id, form: e.type, x: Math.round(e.x), y: Math.round(e.y) });
      this._hordeOrder(p);
      return true;
    };

    MissionSim.prototype._updateHorde = function (dt) {
      var H = cfg(this), i, e, p, a, c, any = false, tough;
      if (!H) return;
      this._hordeT = (this._hordeT || 0) - dt;
      if (this._hordeT > 0 && !this._hordeDirty) return;
      this._hordeT = 0.5;
      for (i = 0; i < this.enemies.length; i++) {
        e = this.enemies[i];
        if (e.dead || e.horde == null) continue;
        if (e.sweetT > 0) e.sweetT -= 0.5;            /* a Sweet buff wears off (this runs every half second) */
        p = this.player(e.horde);
        if (!p) { e.dead = true; e.hp = 0; continue; }                 /* its keeper left the game */
        any = true;
        e.rally = p.id;
        /* a Thick Skins card taken after it joined */
        tough = this._hordeCard(p, "ht");
        if (tough > (e.hordeTough || 0)) {
          a = (1 + H.tough * tough) / (1 + H.tough * (e.hordeTough || 0));
          e.maxHp = Math.round(e.maxHp * a); e.hp = Math.min(e.maxHp, Math.round(e.hp * a)); e.hordeTough = tough;
        }
        /* Dec 2 (horde tuning): every follower heals a little all the time, and one that has fallen back to mend
         * heals fast, going back in once it is nearly whole (faction-sim.js _rallyAct) */
        if (e.hp < e.maxHp) {
          e.hp = Math.min(e.maxHp, e.hp + e.maxHp * ((e.mending ? H.mend : 0) + (H.regen || 0)) * 0.5);
          if (e.mending && e.hp >= e.maxHp * (H.back || 0.9)) e.mending = false;
        } else e.mending = false;
        /* Dec 2: an ice follower by water freezes it round itself and ahead (toward you): a bridge the rest can use */
        this._hordeIce(e, p);
        /* left behind (a gate, a dash across the map, the ranch): back to the keeper's side */
        if (!p.atFarm && !p.away && dist2(e.x, e.y, p.x, p.y) > H.leash * H.leash) {
          a = (e.rallyOff || 0) + Math.PI * 0.75;
          c = this._snap ? this._snap(p.x + Math.cos(a) * H.ring[0], p.y + Math.sin(a) * H.ring[1], 12, 160) : { x: p.x + Math.cos(a) * H.ring[0], y: p.y + Math.sin(a) * H.ring[1] };
          e.x = c.x; e.y = c.y; e.kvx = 0; e.kvy = 0; e.feud = null;
          this.emit({ type: "fx", k: "rally", x: Math.round(e.x), y: Math.round(e.y), fac: this._factionOf ? this._factionOf(e) : null });
        }
      }
      if (this._hordeDirty || any) { for (i = 0; i < this.players.length; i++) this._hordeOrder(this.players[i]); }
      this._hordeDirty = false;
    };

    MissionSim.prototype._hordeIce = function (e, p) {
      var C = this.data.CROSSING, W = this.data.WATER_WAYS, w = this.data.world, dx, dy, l, ax, ay;
      if (!C || !W || !w || !w.waterNear || !this.data.fanElementOf || this.data.fanElementOf(e.type) !== "ice") return false;
      if (!w.waterNear(e.x, e.y, W.ice.r + C.iceAhead + 10)) return false;
      dx = p.x - e.x; dy = p.y - e.y; l = Math.sqrt(dx * dx + dy * dy) || 1;
      ax = e.x + dx / l * C.iceAhead; ay = e.y + dy / l * C.iceAhead;
      this._freezeWater(e.x, e.y, C.iceR || W.ice.r, this.time + W.ice.sec);         /* a bridge wide enough for a big slime behind it */
      this._freezeWater(ax, ay, C.iceR || W.ice.r, this.time + W.ice.sec);
      return true;
    };

    /* ---------- wild hordes (data.js WILD_HORDE): a band of wild slimes that roams as one ---------- */
    function wcfg(sim) { return sim.data && sim.data.WILD_HORDE; }
    /* its own dice, so nothing else in a run rolls differently */
    MissionSim.prototype._whRoll = function () {
      var s = this._whSeed = ((this._whSeed == null ? 0x2f6b1c39 : this._whSeed) + 0x6D2B79F5) | 0, t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    MissionSim.prototype._wildHordeOf = function (e) { return (this.wildHordes && e.wh != null && this.wildHordes[e.wh]) || null; };
    MissionSim.prototype._whPlain = function (e, d) {
      return !!d && !(d.boss || e.boss || e.emperor || e.lord || e.plague || e.nem || e.nemesis || e.nemLead != null || e.raider || e.spire || e.war || e.siege || e.rally || e.homeGuard || e.crown || e.giant || e.horde != null || e.wh != null || e.pvpOf || e.cart || e.wev);
    };
    /* gather one: `at` {x, y} to say where (tests, the tester), else out of sight of a keeper */
    MissionSim.prototype._spawnWildHorde = function (at, kinds, n) {
      var W = wcfg(this), defs = this._enemies(), i, e, d, pool = [], seen = {}, p0, a, c, id, H, made = 0, rng0, k, off, rr, self = this;
      if (!W) return null;
      if (!kinds) {
        for (i = 0; i < this.enemies.length; i++) {
          e = this.enemies[i]; d = defs[e.type];
          if (e.dead || !this._whPlain(e, d)) continue;
          if (!seen[e.type]) { seen[e.type] = 1; pool.push(e.type); }
        }
        if (!pool.length) return null;
        pool.sort(); kinds = [];
        for (i = 0; i < (W.kinds || 2) && pool.length; i++) kinds.push(pool.splice((this._whRoll() * pool.length) | 0, 1)[0]);
      }
      if (!at) {
        p0 = this.player(this.localId) || this.players[0];
        if (this.players.length > 1) p0 = this.players[(this._whRoll() * this.players.length) | 0] || p0;
        if (!p0 || p0.atFarm || p0.away) return null;
        a = this._whRoll() * Math.PI * 2;
        c = this._snap ? this._snap(p0.x + Math.cos(a) * W.spawnAt, p0.y + Math.sin(a) * W.spawnAt, 12, 300) : { x: p0.x + Math.cos(a) * W.spawnAt, y: p0.y + Math.sin(a) * W.spawnAt };
        if (!c || (this._startZone && this._startZone(c.x, c.y))) return null;        /* the start stays gentle */
        for (i = 0; i < this.players.length; i++) if (dist2(c.x, c.y, this.players[i].x, this.players[i].y) < W.spawnAt * W.spawnAt * 0.6) return null;   /* never in plain sight */
        at = c;
      }
      n = n || (W.size[0] + ((this._whRoll() * (W.size[1] - W.size[0] + 1)) | 0));
      this.wildHordes = this.wildHordes || {};
      id = this._whN = (this._whN || 0) + 1;
      H = this.wildHordes[id] = { id: id, x: at.x, y: at.y, wx: at.x, wy: at.y, wT: 0, awake: false, seenT: 0, born: this.time, n: 0, hit: false };
      rng0 = this.rng; this.rng = function () { return self._whRoll(); };           /* its members are levelled with its dice too */
      try {
        for (k = 0; k < n; k++) {
          rr = k === 0 ? 0 : W.ring * (1 + Math.floor((k - 1) / 6));
          a = (Math.PI * 2 * (k - 1)) / Math.min(6, Math.max(1, n - 1)) + Math.floor((k - 1) / 6) * 0.5;
          off = { x: Math.cos(a) * rr * 1.25, y: Math.sin(a) * rr * 0.85 };
          c = this._snap ? this._snap(at.x + off.x, at.y + off.y, 10, 120) : { x: at.x + off.x, y: at.y + off.y };
          e = this.spawnEnemy(kinds[k % kinds.length], { x: c.x, y: c.y, keepType: true, quiet: true });
          if (!e) continue;
          e.wh = id; e.ox = off.x; e.oy = off.y; e.pack = null; e.zz = 0; e.z0 = null; e.homeX = c.x; e.homeY = c.y;
          made++;
        }
      } finally { this.rng = rng0; }
      if (!made) { delete this.wildHordes[id]; return null; }
      H.n = made; H.size = made;
      this.lastWildHordeAt = this.time;
      this.emit({ type: "whorde.spawn", n: made, hordeId: id, x: Math.round(at.x), y: Math.round(at.y), kinds: kinds });
      return H;
    };
    MissionSim.prototype._updateWildHordes = function (dt) {
      var W = wcfg(this), L = this.wildHordes, id, H, i, e, p, n, sx, sy, near, d, alive = 0, a, r, c, l, st, m = this._mode ? this._mode() : "";
      if (!W || m === "versus" || m === "duel") return;
      if (L) for (id in L) {
        H = L[id]; n = 0; sx = 0; sy = 0;
        for (i = 0; i < this.enemies.length; i++) { e = this.enemies[i]; if (!e.dead && e.wh === H.id) { n++; sx += e.x; sy += e.y; } }
        if (!n) {
          /* the last of it is down (or it wandered off) */
          if (H.fell) this._whDown(H);
          delete L[id]; continue;
        }
        alive++; H.n = n;
        near = Infinity;
        for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.atFarm || p.away) continue; d = dist2(sx / n, sy / n, p.x, p.y); if (d < near) near = d; }
        if (near > W.leave * W.leave && near !== Infinity) {            /* left far behind: gone */
          for (i = 0; i < this.enemies.length; i++) { e = this.enemies[i]; if (!e.dead && e.wh === H.id) e.dead = true; }
          delete L[id]; alive--; continue;
        }
        if (H.awake) {
          if (near < W.forget * W.forget) H.seenT = this.time;
          if (this.time - H.seenT > W.calm) { H.awake = false; H.x = sx / n; H.y = sy / n; H.wT = 0; }   /* shaken off: it gathers up where it stands */
          continue;
        }
        /* roaming: the middle of it walks from leg to leg, and everyone keeps their place round it */
        H.wT -= dt;
        if (H.wT <= 0 || dist2(H.x, H.y, H.wx, H.wy) < 40 * 40) {
          H.wT = W.legSec[0] + this._whRoll() * (W.legSec[1] - W.legSec[0]);
          a = this._whRoll() * Math.PI * 2; r = W.roam * (0.5 + this._whRoll() * 0.5);
          c = this._snap ? this._snap(H.x + Math.cos(a) * r, H.y + Math.sin(a) * r, 12, 200) : { x: H.x + Math.cos(a) * r, y: H.y + Math.sin(a) * r };
          if (c && !(this._startZone && this._startZone(c.x, c.y) >= 2)) { H.wx = c.x; H.wy = c.y; }
        }
        /* no faster than its stragglers: it waits when the band is strung out behind it */
        if (dist2(H.x, H.y, sx / n, sy / n) < 90 * 90) {
          l = Math.sqrt(dist2(H.x, H.y, H.wx, H.wy)) || 1; st = Math.min(l, (W.walk || 34) * dt);
          H.x += (H.wx - H.x) / l * st; H.y += (H.wy - H.y) / l * st;
        }
      }
      /* a new one, now and then */
      if (this.time < W.firstAt) return;
      this._whAcc = (this._whAcc || 0) + dt;
      if (this._whAcc < W.every) return;
      this._whAcc = 0;
      if (alive >= W.maxAlive) return;
      if (this.lastWildHordeAt != null && this.time - this.lastWildHordeAt < W.cooldown) return;
      if (this._whRoll() > W.chance) return;
      p = this.player(this.localId) || this.players[0];
      if (p && this._startZone && this._startZone(p.x, p.y)) return;
      this._spawnWildHorde();
    };
    /* one of them noticed a keeper's side, or was hit by it: the whole band comes */
    MissionSim.prototype._whWake = function (H, e) {
      if (!H || H.awake) return;
      H.awake = true; H.seenT = this.time;
      this.emit({ type: "fx", k: "alert", x: e.x, y: e.y - (e.radius || 10) - 10 });
      this.emit({ type: "whorde.wake", hordeId: H.id, n: H.n, x: Math.round(e.x), y: Math.round(e.y) });
    };
    /* a member fell to a keeper's side: remembered, so the last one pays out */
    MissionSim.prototype._whFell = function (e, p) {
      var H = this._wildHordeOf(e);
      if (!H) return;
      H.fell = true; H.lastX = e.x; H.lastY = e.y; H.by = p ? p.id : null; H.lastType = e.type;
    };
    MissionSim.prototype._whDown = function (H) {
      var W = wcfg(this), def = this._enemies()[H.lastType] || { xp: 12 }, i, a, n = W.xpOrbs || 6;
      for (i = 0; i < n; i++) { a = (Math.PI * 2 * i) / n; this._spawnOrb("xp", H.lastX + Math.cos(a) * 30, H.lastY + Math.sin(a) * 22, Math.max(1, Math.round((def.xp || 12) * (W.xpMul || 1.2)))); }
      this._spawnOrb("bits", H.lastX, H.lastY + 10, W.bits || 30);
      this.emit({ type: "whorde.down", id: H.by, hordeId: H.id, size: H.size, x: Math.round(H.lastX), y: Math.round(H.lastY) });
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installHorde = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
