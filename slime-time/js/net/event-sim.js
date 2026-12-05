/* event-sim.js (17z33): rare world events everybody on the map can team up on.
 *
 * At the start of a run the host rolls how many happen (data.js WORLD_EVENTS.roll): most runs
 * none, some one, now and then two, at random times (window) at least `gap` seconds apart.
 * Each one is announced to every player `warn` seconds before it starts, with where it is.
 *
 *   outbreak  a Patient Zero: an infected slime (plague-sim.js) built far tougher than the rest,
 *             with two carriers. Beat it in time. Ignore it and it slips away, leaving the
 *             slime round it infected.
 *   surge     a Gloom rift opens: land round it turns to the Glitch biome every few seconds,
 *             spreading outward, and a Surge Lord comes out of it. Beat the Surge Lord in time and
 *             the land goes back to whoever held it; run out of time and the Glitch keeps it.
 *   rampage   a field Emperor on the rampage. Bring it down before it moves on.
 *
 * Everybody wins together: when the boss falls, every keeper in the run is paid, whatever side
 * they are on (full pay if they were near it at any point, half if they never came). Its health
 * grows with the number of keepers. The host decides everything; guests only see the events
 * (wev.warn / wev.start / wev.state / wev.end, drawn by js/world-events.js). */
(function (root) {
  "use strict";

  function install(MissionSim, h) {
    var dist2 = h.dist2;
    /* the roll has its own random numbers, so it does not shift anything else in the run */
    function rng32(seed) {
      var a = seed >>> 0;
      return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    var NAMES = { outbreak: "Blight outbreak", surge: "Gloom surge", rampage: "Rampaging Emperor", blight: "Blight Fall" };
    /* Blight Fall needs company (Dec 4): never on the solo roll */
    function soloKinds(C) { return C.kinds.filter(function (k) { return k !== "blight"; }); }

    MissionSim.prototype._wevCfg = function () { return this.data && this.data.WORLD_EVENTS; };

    /* how many and when: decided once per run */
    MissionSim.prototype._wevPlan = function () {
      var C = this._wevCfg(), r = rng32((this.seed ^ 0x5EED17) >>> 0), n = 0, x = r(), i, t, at = [], kinds = soloKinds(C), k, ok, tries;
      if (x >= C.roll[0]) n = x < C.roll[0] + C.roll[1] ? 1 : 2;
      for (i = 0; i < n; i++) {
        for (tries = 0; tries < 30; tries++) {
          t = C.window[0] + r() * (C.window[1] - C.window[0]);
          ok = true;
          for (k = 0; k < at.length; k++) if (Math.abs(at[k].t - t) < C.gap) ok = false;
          if (ok) break;
        }
        if (ok) at.push({ t: Math.round(t), kind: kinds[(r() * kinds.length) | 0] });
      }
      at.sort(function (a, b) { return a.t - b.t; });
      return at;
    };

    MissionSim.prototype._wevHere = function () {
      var out = [], i, p;
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.hasKeeper !== false && !p.away && p.kind !== "cpu") out.push(p); }
      return out;
    };

    /* somewhere a little way off from one of the keepers, out of the start zone */
    MissionSim.prototype._wevSpot = function (r) {
      var C = this._wevCfg(), who = this._wevHere(), p = who[(r() * who.length) | 0] || this.players[0], i, a, d, x, y, s;
      if (!p) return null;
      for (i = 0; i < 24; i++) {
        a = r() * Math.PI * 2; d = C.dist[0] + r() * (C.dist[1] - C.dist[0]) + i * 60;
        x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d;
        if (this._startZone && this._startZone(x, y)) continue;
        s = this._snap(x, y, 16, 300);
        if (s) return { x: Math.round(s.x), y: Math.round(s.y) };
      }
      return { x: Math.round(p.x + C.dist[1]), y: Math.round(p.y) };
    };

    MissionSim.prototype._wevPack = function (ev) {
      return { kind: ev.kind, name: NAMES[ev.kind], x: ev.x, y: ev.y, left: Math.max(0, Math.round((ev.phase === "warn" ? ev.liveAt : ev.until) - this.time)), phase: ev.phase,
        hp: ev.boss ? Math.max(0, Math.round(100 * ev.boss.hp / ev.boss.maxHp)) : 100, bossType: ev.boss ? ev.boss.type : null, n: ev.n,
        blight: ev.kind === "blight" ? { n: ev.count || 0, land: ev.land || 0 } : null };
    };

    /* the host's tick (mission-sim.js _updateSpawns) */
    MissionSim.prototype._updateWev = function (dt) {
      var C = this._wevCfg(), ev, i, p, near2, who;
      if (!C || this.noEvents) return;
      if (!this._wevSched) { this._wevSched = this._wevPlan(); this._wevN = 0; this._wevR = rng32((this.seed ^ 0xE7E47) >>> 0); }
      ev = this.wev;
      if (!ev) this._wevTogether();
      if (!ev) {
        var next = this._wevSched[0];
        if (!next || this.time < next.t - C.warn) return;
        this._wevSched.shift();
        this._wevStart(next.kind);
        return;
      }
      ev.stateT = (ev.stateT || 0) - dt;
      if (ev.phase === "warn") {
        if (this.time >= ev.liveAt) this._wevGo(ev);
        else if (ev.stateT <= 0) { ev.stateT = 1; this.emit(Object.assign({ type: "wev.state" }, this._wevPack(ev))); }
        return;
      }
      /* who has come to help */
      near2 = C.near * C.near; who = this._wevHere();
      if (ev.boss && !ev.boss.dead) { ev.x = Math.round(ev.boss.x); ev.y = Math.round(ev.boss.y); }
      for (i = 0; i < who.length; i++) { p = who[i]; if (dist2(p.x, p.y, ev.x, ev.y) < near2 || dist2(p.mx, p.my, ev.x, ev.y) < near2) ev.came[p.id] = 1; }
      if (ev.kind === "surge") this._wevSurge(ev, dt);
      if (ev.kind === "blight") { this._wevBlight(ev, dt); return; }
      /* it went missing without being beaten (it should not): call it off, nobody loses anything */
      if (!ev.boss || (ev.boss.dead && !ev.won) || this.enemies.indexOf(ev.boss) < 0) { if (!ev.won) return this._wevEnd(ev, false, "gone"); }
      if (this.time >= ev.until) return this._wevEnd(ev, false);
      if (ev.stateT <= 0) { ev.stateT = 1; this.emit(Object.assign({ type: "wev.state" }, this._wevPack(ev))); }
    };

    /* friends in the run (17z33): keep the next event on a timer instead of the rare roll */
    MissionSim.prototype._wevTogether = function () {
      var T = this._wevCfg().together, n = this._wevHere().length, r = this._wevR, at, kinds = this._wevCfg().kinds;
      if (!T || n < T.players) { this._wevTogAt = null; return; }
      if (this._wevTogAt == null) {
        /* the first one with company comes soon; after an event, a while after it ended */
        at = this.time + T.first[0] + r() * (T.first[1] - T.first[0]);
        if (this._wevLastEnd != null) at = Math.max(at, this._wevLastEnd + T.every[0] + r() * (T.every[1] - T.every[0]));
        this._wevTogAt = Math.round(at);
      }
      /* something on the rare roll comes sooner anyway: leave it */
      if (this._wevSched[0] && this._wevSched[0].t <= this._wevTogAt) return;
      if (this.time >= this._wevTogAt - this._wevCfg().warn) {
        var Bm = this._wevCfg().blight, pickK = kinds[(r() * kinds.length) | 0];
        /* Blight Fall: never before minTime into the run (Dec 4); too early, and something else comes instead */
        if (pickK === "blight" && Bm && this.time + this._wevCfg().warn < Bm.minTime) pickK = kinds.filter(function (k) { return k !== "blight"; })[(r() * (kinds.length - 1)) | 0];
        this._wevSched.unshift({ t: this.time + this._wevCfg().warn, kind: pickK });
        this._wevTogAt = null;
      }
    };

    MissionSim.prototype._wevStart = function (kind) {
      var C = this._wevCfg(), r = this._wevR, spot = this._wevSpot(r);
      if (!spot) return;
      this._wevN = (this._wevN || 0) + 1;
      this.wev = { kind: kind, n: this._wevN, x: spot.x, y: spot.y, phase: "warn", liveAt: this.time + C.warn, until: this.time + C.warn + C.dur[kind], came: {}, cells: null, boss: null };
      this.emit(Object.assign({ type: "wev.warn" }, this._wevPack(this.wev)));
    };

    MissionSim.prototype._wevHp = function () {
      var C = this._wevCfg();
      return 1 + C.hpPer * Math.max(0, this._wevHere().length - 1);
    };

    /* a slime of the right stage for the time, from a pool (null: anything not a boss) */
    MissionSim.prototype._wevType = function (stages, home) {
      var defs = this._enemies(), BI = this.data.biomes, pool = [], k;
      for (k in defs) {
        if (!defs[k] || defs[k].boss || stages.indexOf(defs[k].stageDisplay) < 0) continue;
        if (home && !(BI && BI.homeOf && BI.homeOf(k) === home)) continue;
        pool.push(k);
      }
      if (!pool.length && home) return this._wevType(stages, null);
      pool.sort();
      return pool.length ? pool[(this._wevR() * pool.length) | 0] : null;
    };

    MissionSim.prototype._wevGo = function (ev) {
      var C = this._wevCfg(), min = this.time / 60, mul = this._wevHp(), e = null, type, i, c, a;
      ev.phase = "live";
      if (ev.kind === "outbreak") {
        type = this._wevType(min >= C.outbreak.ultAt ? ["Full (King)"] : ["Grown (Baron)"], null);
        e = type ? this.spawnEnemy(type, { keepType: true, quiet: true, x: ev.x, y: ev.y }) : null;
        if (e && this._infect) this._infect(e, null);
        if (e) {
          e.hp = e.maxHp = e.maxHp * C.outbreak.hpMul * mul; e.dmgMul = (e.dmgMul || 1) * C.outbreak.dmgMul;
          e.radius = (e.radius || 12) * 1.25; e.zero = 1;
          /* and two it has already given it to */
          for (i = 0; i < C.outbreak.carriers; i++) {
            a = (Math.PI * 2 * i) / C.outbreak.carriers;
            c = this.spawnEnemy(type, { keepType: true, quiet: true, x: ev.x + Math.cos(a) * 70, y: ev.y + Math.sin(a) * 50 });
            if (c && this._infect) this._infect(c, e);
          }
        }
      } else if (ev.kind === "blight") {
        /* the Blight Mother lands with her brood round her (Dec 4) */
        var B = C.blight;
        type = (this.data.ENEMIES && this.data.ENEMIES.broodmother) ? "broodmother" : this._wevType(["Full (King)"], null);   /* the Brood Mother (broodmother.js) */
        e = type ? this.spawnEnemy(type, { keepType: true, quiet: true, paidOk: true, x: ev.x, y: ev.y }) : null;   /* paidOk: she is never wild, but she is allowed here */
        if (e && this._infect) this._infect(e, null);
        if (e) {
          e.hp = e.maxHp = e.maxHp * B.hpMul * mul; e.dmgMul = (e.dmgMul || 1) * B.dmgMul; e.radius = (e.radius || 12) * B.size; e.zero = 1; e.blight = ev.n;
          var bt = this._wevType(min >= 20 ? ["Full (King)", "Grown (Baron)"] : ["Grown (Baron)"], null);
          for (i = 0; i < B.pack; i++) {
            a = (Math.PI * 2 * i) / B.pack;
            c = bt ? this.spawnEnemy(bt, { keepType: true, quiet: true, x: ev.x + Math.cos(a) * 110, y: ev.y + Math.sin(a) * 80 }) : null;
            if (c && this._infect && this._infect(c, e)) c.blight = ev.n;
          }
          ev.count = B.pack + 1; ev.share = 0; ev.cells = {}; ev.landT = 0;
          this.emit({ type: "fx", k: "boom", x: ev.x, y: ev.y, r: 120, a: -Math.PI / 2 });
        }
      } else if (ev.kind === "surge") {
        type = this._wevType(min >= C.surge.emperorAt ? ["King (Emperor)"] : ["Full (King)"], "glitch");
        e = type ? this.spawnEnemy(type, { keepType: true, boss: true, quiet: true, x: ev.x, y: ev.y }) : null;
        if (e) { e.hp = e.maxHp = e.maxHp * C.surge.hpMul * mul; e.spdMul = (e.spdMul || 1) * C.surge.spdMul; }
        ev.cells = {}; ev.ring = 0; ev.flipT = 0;
      } else {
        type = this._pickEmperorType(this.data.EMPEROR_SPAWN || {});
        e = type ? this.spawnEnemy(type, { fieldEmperor: true, quiet: true, x: ev.x, y: ev.y }) : null;
        if (e) { e.hp = e.maxHp = e.maxHp * C.rampage.hpMul * mul; e.spdMul = (e.spdMul || 1) * C.rampage.spdMul; }
      }
      if (!e) { this.wev = null; this.emit({ type: "wev.end", kind: ev.kind, name: NAMES[ev.kind], n: ev.n, won: false, why: "gone", x: ev.x, y: ev.y }); return; }
      e.wev = ev.n;
      ev.boss = e;
      ev.stateT = 0;
      this.emit(Object.assign({ type: "wev.start" }, this._wevPack(ev)));
    };

    /* Blight Fall (Dec 4): it spreads fast and turns the land it crosses into the Blight; wipe out every Blight slime to
     * win (the land goes back). No limit and no clock: it never ends the run by itself */
    MissionSim.prototype._wevBlight = function (ev, dt) {
      var B = this._wevCfg().blight, w = this.data.world, i, j, e, o, best, bd, d, r2 = B.sporeR * B.sporeR, n = 0, landNow, c, k, had, span;
      ev.landT = (ev.landT || 0) - dt; landNow = ev.landT <= 0; if (landNow) ev.landT = B.landEvery;
      var canLand = !!(w && w.cellOf && w.cellOwner && w.setOwner && w.TILE && w.TILE());
      span = canLand ? w.TERR * w.TILE() : 0;
      for (i = 0; i < this.enemies.length; i++) {
        e = this.enemies[i];
        if (e.dead) continue;
        if (landNow && canLand && !e.plague && !e.boss && !e.lord && !e.siege && !e.dwarf && e.horde == null && !e.rally) {
          /* a healthy wild slime on Blight land can catch it */
          c = w.cellOf(e.x, e.y);
          if (w.cellOwner(c.cx, c.cy) === "blight" && this.rng() < B.landCatch && this._infect && this._infect(e, ev.boss)) { e.blight = ev.n; e.blightAt = this.time; n++; continue; }
        }
        if (e.blight !== ev.n || !e.plague) continue;
        n++;
        /* where it goes, the land turns */
        if (landNow && canLand) {
          c = w.cellOf(e.x, e.y); k = c.cx + "," + c.cy; had = w.cellOwner(c.cx, c.cy);
          if (had !== "blight" && !(this._startZone && this._startZone((c.cx + 0.5) * span, (c.cy + 0.5) * span) >= 2) && w.setOwner(c.cx, c.cy, "blight")) {
            if (!(k in ev.cells)) ev.cells[k] = had;
            this.emit({ type: "war.flip", cx: c.cx, cy: c.cy, from: had, to: "blight", x: Math.round((c.cx + 0.5) * span), y: Math.round((c.cy + 0.5) * span) });
          }
        }
        if (e.blightAt != null && this.time - e.blightAt < B.mature) continue;     /* just caught: not spreading yet */
        e.blT = (e.blT == null ? B.spore[0] : e.blT) - dt;
        if (e.blT > 0) continue;
        e.blT = B.spore[0] + this.rng() * (B.spore[1] - B.spore[0]);
        best = null; bd = r2;
        for (j = 0; j < this.enemies.length; j++) {
          o = this.enemies[j];
          if (o === e || o.dead || o.plague || o.boss || o.emperor || o.lord || o.spire || o.horde != null || o.rally || o.siege || o.dwarf) continue;
          d = dist2(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; }
        }
        this.emit({ type: "fx", k: "spores", x: Math.round(e.x), y: Math.round(e.y - (e.radius || 12)), r: B.sporeR, blight: 1 });
        if (best && this.rng() < B.chance && this._infect && this._infect(best, e)) { best.blight = ev.n; best.blightAt = this.time; n++; this.emit({ type: "plague.spread", enemyId: best._id, enemyType: best.type, x: Math.round(best.x), y: Math.round(best.y), by: e._id }); }
      }
      ev.count = n; ev.land = Object.keys(ev.cells || {}).length;
      if (ev.boss && !ev.boss.dead) { ev.x = Math.round(ev.boss.x); ev.y = Math.round(ev.boss.y); }
      if (n <= 0) { ev.won = true; return this._wevEnd(ev, true); }
      if (ev.stateT <= 0) { ev.stateT = 1; this.emit(Object.assign({ type: "wev.state" }, this._wevPack(ev))); }
    };

    /* the Gloom spreads out from the rift, a ring at a time */
    MissionSim.prototype._wevSurge = function (ev, dt) {
      var C = this._wevCfg().surge, w = this.data.world, span, rcx, rcy, cx, cy, k, list = [], i, j, had, n = 0;
      if (!w || !w.cellOwner || !w.setOwner || !w.TILE || !w.TILE()) return;
      ev.flipT -= dt;
      if (ev.flipT > 0) return;
      ev.flipT = C.every;
      span = w.TERR * w.TILE();
      if (ev.rcx == null) { ev.rcx = Math.floor(ev.x / span); ev.rcy = Math.floor(ev.y / span); }
      rcx = ev.rcx; rcy = ev.rcy;
      for (j = 0; j <= ev.ring; j++) {
        for (cy = rcy - j; cy <= rcy + j; cy++) for (cx = rcx - j; cx <= rcx + j; cx++) {
          if (Math.max(Math.abs(cx - rcx), Math.abs(cy - rcy)) !== j) continue;
          k = cx + "," + cy;
          if (w.cellOwner(cx, cy) !== "glitch") list.push([cx, cy, k]);
        }
        if (list.length) break;
      }
      if (!list.length) { if (ev.ring < C.maxRing) ev.ring++; return; }
      for (i = 0; i < list.length && n < C.perStep; i++) {
        cx = list[i][0]; cy = list[i][1]; k = list[i][2];
        if (this._startZone && this._startZone((cx + 0.5) * span, (cy + 0.5) * span) >= 2) continue;   /* the cradle round the start stays as it is */
        had = w.cellOwner(cx, cy);
        if (w.setOwner(cx, cy, "glitch")) {
          if (!(k in ev.cells)) ev.cells[k] = had;
          n++;
          this.emit({ type: "war.flip", cx: cx, cy: cy, from: had, to: "glitch", x: Math.round((cx + 0.5) * span), y: Math.round((cy + 0.5) * span) });
        }
      }
      if (n < C.perStep && ev.ring < C.maxRing) ev.ring++;
    };

    /* its boss is down (mission-sim.js kill) */
    MissionSim.prototype._wevDown = function (e) {
      var ev = this.wev;
      if (!ev || e.wev !== ev.n || ev.phase !== "live") return;
      if (ev.kind === "blight") return;            /* Blight Fall is only over when every Blight slime is */
      ev.won = true;
      this._wevEnd(ev, true);
    };

    MissionSim.prototype._wevEnd = function (ev, won, why) {
      var C = this._wevCfg(), pay = {}, who = this._wevHere(), i, p, full, xp, bits, k, w = this.data.world, back = 0, sp, e, d, nInf = 0, crew = 1, came = 0;
      this.wev = null;
      this._wevLastEnd = this.time; this._wevTogAt = null;
      if (ev.kind === "blight") for (i = 0; i < this.enemies.length; i++) if (this.enemies[i].blight === ev.n) this.enemies[i].blight = null;
      /* the crew bonus: more pay for everyone the more keepers turned up */
      for (k in ev.came) came++;
      if (C.together && came > 1) crew = 1 + Math.min(C.together.crewMax, C.together.crew * (came - 1));
      if (ev.kind === "blight" && C.blight) crew *= C.blight.payMul;
      if (won) {
        for (i = 0; i < who.length; i++) {
          p = who[i]; full = !!ev.came[p.id];
          xp = Math.round(this._xpNeeded(p.level || 1) * C.reward.xp * (full ? 1 : C.reward.away) * crew);
          bits = Math.round(C.reward.bits * (1 + (this.time / 60) * C.reward.bitsPerMin) * (full ? 1 : C.reward.away) * crew);
          p.xp = (p.xp || 0) + xp; this._tryLevel(p);
          this._keeperXp(p, xp * C.reward.keeper);
          p.bits = (p.bits || 0) + bits;
          p.wevWins = (p.wevWins || 0) + 1;
          pay[p.id] = { xp: xp, bits: bits, full: full };
        }
        if (ev.kind === "blight" && ev.cells && w && w.cellOwner) {
          for (k in ev.cells) { sp = k.split(","); if (w.cellOwner(+sp[0], +sp[1]) === "blight" && w.setOwner(+sp[0], +sp[1], ev.cells[k])) { back++; this.emit({ type: "war.flip", cx: +sp[0], cy: +sp[1], from: "blight", to: ev.cells[k] }); } }
        }
        if (ev.kind === "surge" && ev.cells && w && w.cellOwner) {
          for (k in ev.cells) { sp = k.split(","); if (w.cellOwner(+sp[0], +sp[1]) === "glitch" && w.setOwner(+sp[0], +sp[1], ev.cells[k])) { back++; this.emit({ type: "war.flip", cx: +sp[0], cy: +sp[1], from: "glitch", to: ev.cells[k], x: Math.round((+sp[0] + 0.5) * w.TERR * w.TILE()), y: Math.round((+sp[1] + 0.5) * w.TERR * w.TILE()) }); } }
        }
      } else if (why !== "gone") {
        e = ev.boss;
        if (ev.kind === "outbreak" && e && !e.dead) {
          /* it slips away, leaving the blight behind it */
          for (i = 0; i < this.enemies.length && nInf < C.outbreak.leaves; i++) {
            d = this.enemies[i];
            if (d === e || d.dead || d.plague) continue;
            if (dist2(d.x, d.y, e.x, e.y) < C.outbreak.leaveR * C.outbreak.leaveR && this._infect && this._infect(d, e)) nInf++;
          }
        }
        if (e && !e.dead && ev.kind !== "surge") { e.dead = true; e.hp = 0; this.emit({ type: "fx", k: "poof", x: e.x, y: e.y }); }
        if (e && !e.dead && ev.kind === "surge") { e.wev = null; }     /* the Surge Lord stays, an ordinary boss now */
      }
      this.emit({ type: "wev.end", kind: ev.kind, name: NAMES[ev.kind], n: ev.n, won: !!won, why: why || null, x: ev.x, y: ev.y, pay: pay, crew: came, back: back, held: ev.cells ? Object.keys(ev.cells).length - back : 0, infected: nInf });
    };

    /* for tests and the dev console: start one now (host only) */
    MissionSim.prototype.wevForce = function (kind) {
      if (this.wev) return false;
      if (!this._wevSched) { this._wevSched = []; this._wevN = 0; this._wevR = rng32((this.seed ^ 0xE7E47) >>> 0); }
      this._wevStart(NAMES[kind] ? kind : "outbreak");
      return true;
    };
    MissionSim.prototype._wevPlanFor = function (seed) { var s = this.seed; this.seed = seed; var p = this._wevPlan(); this.seed = s; return p; };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installWorldEvents = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
