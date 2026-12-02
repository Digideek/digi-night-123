/* The biome war, part 4: things to do at the front (17z33; data.js WARFRONT). Isaac: "make it more immersive,
 * more important and dynamic". Runs on the host like the rest of the war, only where a keeper has picked a side.
 *
 *   Raids. Now and then a neighbouring enemy drops a squad (led by a captain) deep in your side's land near you.
 *   Drive them off in time and it pays; if enough of them are still standing on the spot when time runs out,
 *   that patch of land goes over to them.
 *
 *   Outposts. Little camps on the borders near you, held by whoever owns the ground, with a few guards. Beat the
 *   guards and stand in the camp for a few seconds: the camp and the ground round it go over to your side, and
 *   your side's slime move in to guard it. An outpost makes its side push harder on the borders near it.
 *
 *   Caravans. Slow, tough supply carts with escorts crossing the land near you: your side's (see it through) or
 *   an enemy's (stop it). One that gets through makes its side push harder for a while.
 *
 * Soldiers on these jobs are marked (e.raid, e.post, e.cart, e.esc) and steered here (_warAct is wrapped).
 * Screens get `wf` in the snapshot; events: war.raid, war.post, war.caravan (war-ui.js tells your side only).
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;
    var NB4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    MissionSim.prototype._wfCfg = function () { return this.data && this.data.WARFRONT; };
    function on(sim) { var W = sim._wfCfg(), w = sim.data.world; return !!(W && w && w.cellOwner && w.setOwner && w.TILE && w.TILE() && !sim.noWar && sim._warType && sim._warSquad); }
    function span(sim) { var w = sim.data.world; return w.TERR * w.TILE(); }
    function sidedPlayers(sim) { return sim.players.filter(function (p) { return p.hasKeeper !== false && p.side && !p.free && !p.away; }); }
    function alive(sim, key, id) { var n = [], i, e; for (i = 0; i < sim.enemies.length; i++) { e = sim.enemies[i]; if (!e.dead && e[key] === id) n.push(e); } return n; }
    function pay(sim, p, P, why) { if (!p || !P) return; p.bits = (p.bits || 0) + (P.bits || 0); if (sim._warMerit) sim._warMerit(p, P.merit || 0, why); }
    function flip(sim, cx, cy, to) {
      var w = sim.data.world, from = w.cellOwner(cx, cy), sp = span(sim), x = (cx + 0.5) * sp, y = (cy + 0.5) * sp;
      if (from === to || (cx === 0 && cy === 0)) return false;
      if (!w.setOwner(cx, cy, to)) return false;
      sim.emit({ type: "war.flip", cx: cx, cy: cy, from: from, to: to, x: Math.round(x), y: Math.round(y) });
      if (sim._warFlip) sim._warFlip(to, x, y);
      return true;
    }
    /* the enemy side pressing on `side` near a cell: the neighbour that owns the most cells bordering it there */
    function foeOf(sim, side, pcx, pcy, R) {
      var w = sim.data.world, cnt = {}, cx, cy, j, o, best = null, bn = 0;
      for (cy = pcy - R; cy <= pcy + R; cy++) for (cx = pcx - R; cx <= pcx + R; cx++) {
        if (w.cellOwner(cx, cy) !== side) continue;
        for (j = 0; j < 4; j++) { o = w.cellOwner(cx + NB4[j][0], cy + NB4[j][1]); if (o && o !== side) cnt[o] = (cnt[o] || 0) + 1; }
      }
      for (o in cnt) if (cnt[o] > bn) { bn = cnt[o]; best = o; }
      return best;
    }
    function deep(sim, cx, cy, side) {
      var w = sim.data.world, a, b;
      for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) if (w.cellOwner(cx + a, cy + b) !== side) return false;
      return true;
    }
    /* what's about at this time of the run (the war keeps it; before its first tick, ask) */
    function wave(sim) { return sim._warWave || (sim._wave ? sim._wave(sim.time) : null); }
    function spot(sim, x, y) { return sim._snap ? sim._snap(x, y, 12, 260) : { x: x, y: y }; }

    /* ---------- raids ---------- */
    MissionSim.prototype._wfRaidStart = function (p) {
      var C = this._wfCfg().raid, w = this.data.world, sp = span(this), pcx = Math.floor(p.x / sp), pcy = Math.floor(p.y / sp), side = p.side;
      var foe = foeOf(this, side, pcx, pcy, 16), cands = [], cx, cy, d, pick, s, t, n0, made, i, R;
      if (!foe) return false;
      for (cy = pcy - C.far; cy <= pcy + C.far; cy++) for (cx = pcx - C.far; cx <= pcx + C.far; cx++) {
        d = Math.max(Math.abs(cx - pcx), Math.abs(cy - pcy));
        if (d < C.near || (cx === 0 && cy === 0) || w.cellOwner(cx, cy) !== side || !deep(this, cx, cy, side)) continue;
        cands.push([cx, cy]);
      }
      if (!cands.length) return false;
      pick = cands[(this.rng() * cands.length) | 0];
      s = spot(this, (pick[0] + 0.5) * sp, (pick[1] + 0.5) * sp);
      t = this._warType(foe, wave(this), s.x, s.y);
      if (!t) return false;
      n0 = this.enemies.length;
      made = this._warSquad(foe, t, s.x, s.y, C.size[0] + ((this.rng() * (C.size[1] - C.size[0] + 1)) | 0));
      if (!made) return false;
      R = { id: ++this._wfId, side: side, from: foe, cx: pick[0], cy: pick[1], x: s.x, y: s.y, until: this.time + C.secs, n: made };
      for (i = n0; i < this.enemies.length; i++) { this.enemies[i].raid = R.id; this.enemies[i].holdT = 0; }
      if (this._warMakeCaptain && this.enemies[n0]) this._warMakeCaptain(this.enemies[n0]);
      this._wf.raids.push(R);
      this.emit({ type: "war.raid", st: "start", side: side, from: foe, x: Math.round(s.x), y: Math.round(s.y), secs: C.secs });
      return true;
    };
    MissionSim.prototype._wfRaidTick = function (R) {
      var C = this._wfCfg().raid, left = alive(this, "raid", R.id), i, j, near = 0, k, w = this.data.world, n, p;
      for (i = 0; i < left.length; i++) if (dist2(left[i].x, left[i].y, R.x, R.y) < C.holdR * C.holdR) near++;
      R.alive = left.length;
      if (left.length && this.time < R.until) return false;
      if (!left.length || near < C.loseAt) {
        /* driven off: everyone on the defending side who was there shares the pay */
        for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.side === R.side && !p.free && p.hasKeeper !== false && dist2(p.x, p.y, R.x, R.y) < C.payR * C.payR) pay(this, p, C.pay, "raid"); }
        this.emit({ type: "war.raid", st: "won", side: R.side, from: R.from, x: Math.round(R.x), y: Math.round(R.y) });
      } else {
        /* they held the spot: it and the ground next to it go over to them */
        n = flip(this, R.cx, R.cy, R.from) ? 1 : 0;
        for (j = 0; j < 4 && n < C.flips; j++) if (w.cellOwner(R.cx + NB4[j][0], R.cy + NB4[j][1]) === R.side && flip(this, R.cx + NB4[j][0], R.cy + NB4[j][1], R.from)) n++;
        this.emit({ type: "war.raid", st: "lost", side: R.side, from: R.from, x: Math.round(R.x), y: Math.round(R.y), cells: n });
      }
      for (k = 0; k < left.length; k++) left[k].raid = 0;          /* what's left of them carries on as ordinary soldiers */
      return true;
    };

    /* ---------- outposts ---------- */
    MissionSim.prototype._wfPostMake = function (p) {
      var C = this._wfCfg().post, w = this.data.world, sp = span(this), pcx = Math.floor(p.x / sp), pcy = Math.floor(p.y / sp), cands = [], k, q, cx, cy, d, o, s, i, ok;
      for (k in this._front || {}) {
        q = k.split(","); cx = +q[0]; cy = +q[1];
        d = Math.max(Math.abs(cx - pcx), Math.abs(cy - pcy));
        if (d < C.near || d > C.far || (cx === 0 && cy === 0)) continue;
        ok = true;
        for (i = 0; i < this._wf.posts.length && ok; i++) if (Math.max(Math.abs(this._wf.posts[i].cx - cx), Math.abs(this._wf.posts[i].cy - cy)) < C.apart) ok = false;
        if (ok) cands.push([cx, cy]);
      }
      if (!cands.length) return false;
      q = cands[(this.rng() * cands.length) | 0]; o = w.cellOwner(q[0], q[1]);
      if (!o) return false;
      s = spot(this, (q[0] + 0.5) * sp, (q[1] + 0.5) * sp);
      var P = { id: ++this._wfId, cx: q[0], cy: q[1], x: s.x, y: s.y, side: o, prog: 0, by: null, rearm: 0 };
      this._wf.posts.push(P);
      this._wfGuard(P, C.guards);
      this.emit({ type: "war.post", st: "new", side: o, x: Math.round(s.x), y: Math.round(s.y) });
      return true;
    };
    MissionSim.prototype._wfGuard = function (P, n) {
      var t = this._warType(P.side, wave(this), P.x, P.y), n0 = this.enemies.length, i;
      if (!t) return;
      this._warSquad(P.side, t, P.x, P.y, n);
      for (i = n0; i < this.enemies.length; i++) { this.enemies[i].post = P.id; this.enemies[i].holdT = 0; }
    };
    MissionSim.prototype._wfPostTick = function (P, step) {
      var C = this._wfCfg().post, w = this.data.world, own = w.cellOwner(P.cx, P.cy), g, i, p, cap = null, j, by = {};
      /* the war moved the border under it: it's whoever owns the ground now, and their guards come later */
      if (own !== P.side) { g = alive(this, "post", P.id); for (i = 0; i < g.length; i++) g[i].post = 0; P.side = own; P.prog = 0; P.rearm = this.time + C.rearm; }
      g = alive(this, "post", P.id); P.guards = g.length;
      if (g.length) { P.prog = Math.max(0, P.prog - step / C.secs); return false; }
      /* no guards: a keeper of another side standing in the camp takes it */
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (!p.side || p.free || p.side === P.side || p.downed || p.atFarm || p.hasKeeper === false) continue;
        if (dist2(p.x, p.y, P.x, P.y) < C.capR * C.capR) { cap = cap || p.side; by[p.id] = 1; }
      }
      if (cap) {
        P.by = cap; P.prog = Math.min(1, P.prog + step / C.secs);
        if (P.prog >= 1) {
          var from = P.side, n = 0;
          if (flip(this, P.cx, P.cy, cap)) n++;
          for (j = 0; j < 4; j++) if (w.cellOwner(P.cx + NB4[j][0], P.cy + NB4[j][1]) === from && flip(this, P.cx + NB4[j][0], P.cy + NB4[j][1], cap)) n++;
          for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.side === cap && dist2(p.x, p.y, P.x, P.y) < C.payR * C.payR) pay(this, p, C.pay, "post"); }
          P.side = cap; P.prog = 0; P.by = null; P.rearm = this.time + C.rearm;
          this._wfGuard(P, C.newGuards);
          this.emit({ type: "war.post", st: "taken", side: cap, from: from, x: Math.round(P.x), y: Math.round(P.y), cells: n });
        }
        return false;
      }
      P.by = null; P.prog = Math.max(0, P.prog - step / C.secs);
      /* a quiet camp gets its guards back once nobody's watching */
      if (this.time >= P.rearm && !this.players.some(function (q) { return dist2(q.x, q.y, P.x, P.y) < C.quiet * C.quiet; })) { this._wfGuard(P, C.guards); P.rearm = this.time + C.rearm; }
      return false;
    };

    /* ---------- caravans ---------- */
    MissionSim.prototype._wfCarStart = function (p) {
      var C = this._wfCfg().caravan, w = this.data.world, sp = span(this), pcx = Math.floor(p.x / sp), pcy = Math.floor(p.y / sp), S, foe, tries, a, L, ax, ay, bx, by, off, s, t, cart, n0, i, made;
      foe = foeOf(this, p.side, pcx, pcy, 16);
      S = (foe && this.rng() < C.enemyShare) ? foe : p.side;
      if (S !== p.side) {
        /* an enemy's caravan crosses its own land nearest you */
        var best = null, bd = 1e9, cx, cy, dd;
        for (cy = pcy - 10; cy <= pcy + 10; cy++) for (cx = pcx - 10; cx <= pcx + 10; cx++) if (w.cellOwner(cx, cy) === S) { dd = (cx - pcx) * (cx - pcx) + (cy - pcy) * (cy - pcy); if (dd < bd) { bd = dd; best = [cx, cy]; } }
        if (!best) return false;
        var ux = best[0] - pcx, uy = best[1] - pcy, ul = Math.sqrt(ux * ux + uy * uy) || 1;
        pcx = Math.round(best[0] + ux / ul * 3); pcy = Math.round(best[1] + uy / ul * 3);   /* a little way into it */
      }
      for (tries = 0; tries < 24; tries++) {
        a = this.rng() * Math.PI * 2; L = C.len[0] + this.rng() * (C.len[1] - C.len[0]); off = (this.rng() - 0.5) * 4;
        ax = Math.round(pcx - Math.cos(a) * L / 2 - Math.sin(a) * off); ay = Math.round(pcy - Math.sin(a) * L / 2 + Math.cos(a) * off);
        bx = Math.round(pcx + Math.cos(a) * L / 2 - Math.sin(a) * off); by = Math.round(pcy + Math.sin(a) * L / 2 + Math.cos(a) * off);
        if (w.cellOwner(ax, ay) === S && w.cellOwner(bx, by) === S && !(ax === 0 && ay === 0)) break;
      }
      if (tries >= 24) return false;
      s = spot(this, (ax + 0.5) * sp, (ay + 0.5) * sp);
      var dst = spot(this, (bx + 0.5) * sp, (by + 0.5) * sp);
      t = this._warType(S, wave(this), s.x, s.y);
      if (!t) return false;
      cart = this.spawnEnemy(t, { x: s.x, y: s.y, keepType: true });
      if (!cart) return false;
      var K = { id: ++this._wfId, side: S, x0: s.x, y0: s.y, tx: dst.x, ty: dst.y, until: this.time + C.maxSecs, cart: cart._id, near: {} };
      cart.war = S; cart.cart = K.id; cart.maxHp = cart.hp = Math.round(cart.maxHp * C.hpMul); cart.spdMul = C.speed; cart.radius = (cart.radius || 10) * 1.12; cart.wx = s.x; cart.wy = s.y;
      n0 = this.enemies.length; made = this._warSquad(S, t, s.x, s.y, C.escorts);
      for (i = n0; i < this.enemies.length; i++) { this.enemies[i].esc = K.id; this.enemies[i].holdT = 0; }
      this._wf.cars.push(K);
      this.emit({ type: "war.caravan", st: "go", side: S, x: Math.round(s.x), y: Math.round(s.y), tx: Math.round(dst.x), ty: Math.round(dst.y) });
      return true;
    };
    MissionSim.prototype._wfCarTick = function (K, step) {
      var C = this._wfCfg().caravan, cart = null, i, p, e, esc;
      for (i = 0; i < this.enemies.length; i++) { e = this.enemies[i]; if (e._id === K.cart && !e.dead) { cart = e; break; } }
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (cart && p.side === K.side && dist2(p.x, p.y, cart.x, cart.y) < C.escortR * C.escortR) K.near[p.id] = (K.near[p.id] || 0) + step; }
      K.t = (K.t || 0) + step;
      esc = alive(this, "esc", K.id);
      if (!cart) {
        /* stopped: whoever is against that side and was there gets paid */
        for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.side && !p.free && p.side !== K.side && dist2(p.x, p.y, K.lx || K.x0, K.ly || K.y0) < C.payR * C.payR) pay(this, p, C.raidPay, "caravan"); }
        this.emit({ type: "war.caravan", st: "lost", side: K.side, x: Math.round(K.lx || K.x0), y: Math.round(K.ly || K.y0) });
        for (i = 0; i < esc.length; i++) esc[i].esc = 0;
        return true;
      }
      K.lx = cart.x; K.ly = cart.y; K.hp = cart.hp / cart.maxHp;
      if (dist2(cart.x, cart.y, K.tx, K.ty) < C.arriveR * C.arriveR) {
        this._wf.supply[K.side] = this.time + C.bonusSecs;
        for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.side === K.side && (K.near[p.id] || 0) >= K.t * C.escortShare) pay(this, p, C.escortPay, "caravan"); }
        this.emit({ type: "war.caravan", st: "in", side: K.side, x: Math.round(cart.x), y: Math.round(cart.y), secs: C.bonusSecs });
        cart.dead = true; cart.quiet = true;
        for (i = 0; i < esc.length; i++) esc[i].esc = 0;
        return true;
      }
      if (this.time > K.until) { cart.cart = 0; for (i = 0; i < esc.length; i++) esc[i].esc = 0; return true; }   /* lost its way: it's just a soldier now */
      return false;
    };

    /* ---------- steering the soldiers on these jobs ---------- */
    var act0 = MissionSim.prototype._warAct;
    function foeNear(sim, e, R) {
      var i, o, d, best = null, bd = R * R;
      for (i = 0; i < sim.enemies.length; i++) { o = sim.enemies[i]; if (o === e || o.dead || !o.war || o.war === e.war || o.cart) continue; d = dist2(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; } }
      return best;
    }
    function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
    MissionSim.prototype._warAct = function (e, closest, dt) {
      var W = this._warCfg(), t, h, o;
      if (!this._wf || !(e.raid || e.post || e.cart || e.esc)) return act0.call(this, e, closest, dt);
      if (e.cart) {
        /* the cart never fights: it keeps on to where it's going */
        t = find(this._wf.cars, e.cart);
        if (!t) { e.cart = 0; return act0.call(this, e, closest, dt); }
        return { x: t.tx, y: t.ty, wander: true };
      }
      if (e.warAngry) return null;
      if (closest < W.aggro * W.aggro || e.warHit) { e.warAngry = true; this.emit({ type: "fx", k: "alert", x: e.x, y: e.y - (e.radius || 10) - 10 }); return null; }
      o = foeNear(this, e, W.seek);
      if (o) return o;
      h = ((e._id * 2654435761) >>> 0) % 360 * Math.PI / 180;
      if (e.raid) { t = find(this._wf.raids, e.raid); if (!t) { e.raid = 0; return act0.call(this, e, closest, dt); } return { x: t.x + Math.cos(h) * 50, y: t.y + Math.sin(h) * 40, wander: true, idle: dist2(e.x, e.y, t.x, t.y) < 90 * 90 }; }
      if (e.post) { t = find(this._wf.posts, e.post); if (!t) { e.post = 0; return act0.call(this, e, closest, dt); } return { x: t.x + Math.cos(h) * 46, y: t.y + Math.sin(h) * 34, wander: true, idle: dist2(e.x, e.y, t.x, t.y) < 80 * 80 }; }
      if (e.esc) {
        var cart = null, i; t = find(this._wf.cars, e.esc);
        if (t) for (i = 0; i < this.enemies.length; i++) if (this.enemies[i]._id === t.cart && !this.enemies[i].dead) cart = this.enemies[i];
        if (!cart) { e.esc = 0; return act0.call(this, e, closest, dt); }
        return { x: cart.x + Math.cos(h) * 40, y: cart.y + Math.sin(h) * 30, wander: true };
      }
      return act0.call(this, e, closest, dt);
    };
    /* outposts and supplies make a side push harder */
    var str0 = MissionSim.prototype._warStrength;
    MissionSim.prototype._warStrength = function (side, x, y) {
      var s = str0.call(this, side, x, y), F = this._wf, C = this._wfCfg(), i, P, R;
      if (!F || !C) return s;
      if (F.supply[side] > this.time) s *= C.caravan.bonusMul;
      R = C.post.reach * span(this);
      for (i = 0; i < F.posts.length; i++) { P = F.posts[i]; if (P.side === side && dist2(P.x, P.y, x, y) < R * R) { s *= C.post.pushMul; break; } }
      return s;
    };

    /* ---------- the rival takes a side (17z33) ----------
     * Once a keeper has picked a side, the rival joins the enemy that presses that side hardest near them. It roams
     * the borders between the two, and where it's on the field near a border its side pushes harder. If its side is
     * wiped out, or a keeper comes over to it, it picks again. Beating it also pays war merit. */
    MissionSim.prototype._rivalPickSide = function () {
      var rv = this.rival, C = this._wfCfg(), list, p, sp, foe;
      if (!rv || rv.none || !on(this) || !C.rival) return;
      list = sidedPlayers(this); if (!list.length) return;
      p = list[0]; sp = span(this);
      if (rv.side && rv.side !== p.side && this.data.world.cellOwner && this._rivalSideAlive(rv.side)) return;
      foe = foeOf(this, p.side, Math.floor(p.x / sp), Math.floor(p.y / sp), 18);
      if (!foe || foe === rv.side) return;
      rv.side = foe; rv.vs = p.side;
      this.emit({ type: "rival.side", name: rv.name, side: foe, vs: p.side });
    };
    MissionSim.prototype._rivalSideAlive = function (side) {
      var w = this.data.world, cx, cy, sp = span(this), p = sidedPlayers(this)[0], pcx = p ? Math.floor(p.x / sp) : 0, pcy = p ? Math.floor(p.y / sp) : 0;
      for (cy = pcy - 20; cy <= pcy + 20; cy += 2) for (cx = pcx - 20; cx <= pcx + 20; cx += 2) if (w.cellOwner(cx, cy) === side) return true;
      return false;
    };
    /* its roaming base: a border between its side and yours, near you */
    var home0 = MissionSim.prototype._rivalHome;
    if (home0) MissionSim.prototype._rivalHome = function (rv, fresh) {
      var moved = home0.call(this, rv, fresh), w = this.data.world, sp, best = null, bd = 1e18, k, q, cx, cy, d, i, p, list;
      if (!moved || !rv.side || !on(this) || !this._front) return moved;
      list = sidedPlayers(this); if (!list.length) return moved;
      p = list[0]; sp = span(this);
      for (k in this._front) {
        q = k.split(","); cx = +q[0]; cy = +q[1];
        var own = w.cellOwner(cx, cy), att = this._front[k].att;
        if (!((own === rv.side && att === p.side) || (own === p.side && att === rv.side))) continue;
        d = ((cx + 0.5) * sp - p.x) * ((cx + 0.5) * sp - p.x) + ((cy + 0.5) * sp - p.y) * ((cy + 0.5) * sp - p.y);
        if (d > 900 * 900 && d < bd) { bd = d; best = [cx, cy]; }     /* not on top of you: it comes from the front */
      }
      if (best) { rv.hx = (best[0] + 0.5) * sp; rv.hy = (best[1] + 0.5) * sp; }
      return moved;
    };
    var down0 = MissionSim.prototype._rivalDown;
    if (down0) MissionSim.prototype._rivalDown = function (e, owner) {
      var rv = this.rival, p = owner && this.player(owner.id), C = this._wfCfg();
      down0.call(this, e, owner);
      if (rv && rv.side && p && p.side && p.side !== rv.side && C && C.rival && this._warMerit) this._warMerit(p, C.rival.merit, "rival");
    };
    var view0 = MissionSim.prototype._rivalView;
    if (view0) MissionSim.prototype._rivalView = function () { var v = view0.call(this); if (v && this.rival && this.rival.side) v.side = this.rival.side; return v; };
    /* where it's out on the field near a border, its side pushes harder */
    var str1 = MissionSim.prototype._warStrength;
    MissionSim.prototype._warStrength = function (side, x, y) {
      var s = str1.call(this, side, x, y), rv = this.rival, C = this._wfCfg(), R;
      if (rv && !rv.none && rv.side === side && rv.eid != null && rv.state !== "down" && rv.state !== "farm" && C && C.rival) {
        R = C.rival.reach * span(this);
        if (dist2(rv.x, rv.y, x, y) < R * R) s *= C.rival.pushMul;
      }
      return s;
    };

    /* ---------- the war chronicle (17z33) ----------
     * Everything the war announces goes through emit; the notable parts are written down here for the end of the
     * run: land won and lost (counted, per side), raids, outposts, caravans, rank-ups, lords falling, who rules,
     * the Last Stand, the rival's side. Sent to the screens only when it changes (snapshot `chron`). */
    var KEEP = { "war.raid": 1, "war.post": 1, "war.caravan": 1, "war.rank": 1, "war.dom": 1, "war.finale": 1, "lord.down": 1, "rival.side": 1, "rival.down": 1 };
    var emit0 = MissionSim.prototype.emit;
    MissionSim.prototype.emit = function (ev) {
      var t = ev && ev.type, C;
      if (t && (t === "war.flip" || KEEP[t]) && !this.noWar) {
        C = this._chronLog || (this._chronLog = { g: {}, l: {}, ev: [], v: 0 });
        if (t === "war.flip") { if (ev.to) C.g[ev.to] = (C.g[ev.to] || 0) + 1; if (ev.from) C.l[ev.from] = (C.l[ev.from] || 0) + 1; }
        else if (!(t === "war.raid" && ev.st === "start") && !(t === "war.post" && ev.st === "new") && !(t === "war.caravan" && ev.st === "go")) {
          C.ev.push([Math.round(this.time), t, ev.st || "", ev.side || ev.biome || null, ev.from || ev.foe || ev.vs || ev.was || null, ev.id != null ? ev.id : (ev.by != null ? ev.by : null), ev.name || ev.tier || ev.cells || null]);
          if (C.ev.length > 60) C.ev.splice(0, C.ev.length - 60);
        }
        C.v++;
      }
      return emit0.call(this, ev);
    };
    MissionSim.prototype._chronOut = function (full) {
      var C = this._chronLog;
      if (!C || (!full && this._chronSent === C.v && this.time - (this._chronAt || 0) < 5)) return undefined;   /* on change, and every 5 s besides */
      this._chronSent = C.v; this._chronAt = this.time;
      return { g: C.g, l: C.l, ev: C.ev };
    };

    /* ---------- the clock ---------- */
    MissionSim.prototype._updateWarfront = function (dt) {
      if (!on(this)) return;
      var C = this._wfCfg(), F = this._wf || (this._wf = { raids: [], posts: [], cars: [], supply: {}, next: {} }), step = 0.5, i, p, list, sides = {}, s, k, sp;
      this._wfId = this._wfId || 0;
      this._wfT = (this._wfT || 0) - dt;
      if (this._wfT > 0) return;
      this._wfT = step;
      for (i = F.raids.length - 1; i >= 0; i--) if (this._wfRaidTick(F.raids[i])) F.raids.splice(i, 1);
      for (i = F.cars.length - 1; i >= 0; i--) if (this._wfCarTick(F.cars[i], step)) F.cars.splice(i, 1);
      sp = span(this);
      for (i = F.posts.length - 1; i >= 0; i--) {
        this._wfPostTick(F.posts[i], step);
        /* a camp nobody is anywhere near any more is packed up */
        var P = F.posts[i];
        if (!this.players.some(function (q) { return dist2(q.x, q.y, P.x, P.y) < C.post.forget * sp * C.post.forget * sp; })) {
          alive(this, "post", P.id).forEach(function (g) { g.post = 0; });
          F.posts.splice(i, 1);
        }
      }
      if (this.rival && !this.rival.none) this._rivalPickSide();
      if (this.time < C.from) return;
      list = sidedPlayers(this);
      for (i = 0; i < list.length; i++) {
        p = list[i]; if (p.atFarm || p.downed) continue;
        s = p.side; if (sides[s]) continue; sides[s] = 1;
        k = F.next[s] || (F.next[s] = { raid: this.time + C.raid.first, post: this.time + 20, car: this.time + C.caravan.first });
        if (this.time >= k.raid && !F.raids.some(function (r) { return r.side === s; })) { this._wfRaidStart(p); k.raid = this.time + C.raid.every[0] + this.rng() * (C.raid.every[1] - C.raid.every[0]); }
        if (this.time >= k.post) { if (F.posts.filter(function (q) { return dist2(q.x, q.y, p.x, p.y) < C.post.far * sp * C.post.far * sp; }).length < C.post.max) this._wfPostMake(p); k.post = this.time + C.post.every; }
        if (this.time >= k.car && F.cars.length < C.caravan.max) { this._wfCarStart(p); k.car = this.time + C.caravan.every[0] + this.rng() * (C.caravan.every[1] - C.caravan.every[0]); }
      }
    };
    /* what the screens need */
    MissionSim.prototype._wfOut = function () {
      var F = this._wf, t = this.time, i, e, cars = [];
      if (!F) return null;
      for (i = 0; i < F.cars.length; i++) cars.push([Math.round(F.cars[i].lx || F.cars[i].x0), Math.round(F.cars[i].ly || F.cars[i].y0), F.cars[i].side, Math.round(F.cars[i].tx), Math.round(F.cars[i].ty), Math.round((F.cars[i].hp == null ? 1 : F.cars[i].hp) * 100)]);
      var sup = {}; for (e in F.supply) if (F.supply[e] > t) sup[e] = Math.round(F.supply[e] - t);
      return {
        r: F.raids.map(function (r) { return [Math.round(r.x), Math.round(r.y), r.side, r.from, Math.max(0, Math.round(r.until - t)), r.alive == null ? r.n : r.alive]; }),
        o: F.posts.map(function (q) { return [Math.round(q.x), Math.round(q.y), q.side, Math.round(q.prog * 100), q.guards || 0, q.by || null]; }),
        c: cars, s: sup
      };
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installWarfront = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
