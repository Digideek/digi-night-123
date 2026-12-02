/* Your home biome (17z33, Isaac: "it doesn't feel like the game revolves around your biome ... I want all of that,
 * and the option to start biomeless, a freelancer running amok"). data.js HOME. On the host, like the war.
 *
 *   The choice   run.home (setup screen): a biome, "free" (freelance), or nothing (old rules: pick a side later).
 *                Online, every player picks their own (17z33b); players who pick the same biome share one home.
 *                A home's guards never fight the team, and the team's biomes never raid each other.
 *   Home         your side's home stands in its land as near the start as it can, and you start there. Its land
 *                round it is the land that counts (the turf census, the gate, the score).
 *   Respawns     while it stands, a fallen partner starts over as an egg at home (alone in Open World too).
 *                Once it falls there are none: alone, the next fall ends the run. In a one-life mode, losing
 *                your home ends the run.
 *   The ranch     goes with it: no ranch once your home has fallen.
 *   Raids        the war comes to you. From `raid.first` s the strongest biome bordering your land sends squads
 *                at your home, bigger as time goes on, a captain at the head later. Raiders standing at it
 *                wear it down; it mends itself when none are about.
 *   Guards       a couple of your side's slimes stand guard, and the Hatchery slimes you stationed there
 *                (run.guardian) with them: tougher the further you raised it. How it did goes home with it.
 *   Land power   on your side's land your partner hits harder and earns more XP; deep in enemy land, weaker.
 *   The gate     your partner can't reach King (or Emperor) until your side holds enough of the land round home.
 *   Score        every minute counts your side's share of that land (land-minutes) on the boards.
 *   Freelance    no home, no side: every biome is out for you (trust never builds), and every kill pays more
 *                XP and Drops. Old respawn rules.
 * Snapshot: `home` (where it is, its health, raids coming). Events: home.set, home.raid, home.hit, home.fall,
 * home.guardian, evo.land. */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;
    function C(sim) { return sim.data && sim.data.HOME; }
    function W(sim) { return sim.data && sim.data.world; }
    function span(sim) { var w = W(sim); return w.TERR * w.TILE(); }
    function modeOk(sim) { var H = C(sim); return !!(H && H.modes.indexOf(sim._mode ? sim._mode() : "open") >= 0); }

    function cleanGuard(sim, g) {
      if (!g || !g.form || !sim.data.SPECIES || !sim.data.SPECIES[g.form]) return null;
      return { form: g.form, stage: Math.max(1, Math.min(4, g.stage | 0)), pers: typeof g.pers === "string" ? g.pers.slice(0, 12) : null, name: String(g.name || "").slice(0, 20) };
    }
    function validPick(sim, c) { var BD = sim.data.biomes && sim.data.biomes.DEFS; return c === "free" || !!(c && BD && BD[c]) ? c : null; }
    /* the host's own pick (bootstrap). 17z33b (Isaac): online, every player picks their own home; a friend whose
     * game sent none takes the host's. */
    MissionSim.prototype.setHomeChoice = function (choice, guardian) {
      var H = C(this);
      this.homeChoice = null; this.home = null; this.homes = []; this.freelance = false; this.homeGuardianSpec = null; this._homeOn = false;
      if (!H || !modeOk(this)) return null;
      this._homeOn = true;
      choice = validPick(this, choice);
      if (!choice) { this._homeOn = false; return null; }
      if (choice === "free") this.freelance = true; else this.homeChoice = choice;
      this.homeGuardianSpec = choice !== "free" ? cleanGuard(this, guardian) : null;
      return choice;
    };
    /* a player's pick: their own, or the host's */
    MissionSim.prototype._homePickOf = function (p) {
      var own = validPick(this, p && p.homePick);
      if (own) return own;
      return this.freelance ? "free" : this.homeChoice;
    };
    MissionSim.prototype._homeBySide = function (side) {
      var i, hs = this.homes || [];
      for (i = 0; i < hs.length; i++) if (hs[i].side === side) return hs[i];
      return null;
    };
    /* the home a player fights for (none for a freelancer, or before they've settled in) */
    MissionSim.prototype._homeOf = function (p) { return p && !p.free && p.homeSide ? this._homeBySide(p.homeSide) : null; };
    /* where a home goes: the nearest of the side's cells to the start, among those its own land surrounds most */
    MissionSim.prototype._placeHome = function (side) {
      var w = W(this), r, x, y, o, found = null, best = null, bs = -1, k, n, sp, spot, R = 34;
      side = side || this.homeChoice;
      if (!w || !w.cellOwner || !side) return null;
      if (this._homeBySide(side)) return this._homeBySide(side);
      for (r = 0; r <= R && found == null; r++) for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) {
        if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue;
        if (w.cellOwner(x, y) === side) { found = r; }
      }
      if (found == null) return null;
      for (r = found; r <= found + 2; r++) for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) {
        if (Math.max(Math.abs(x), Math.abs(y)) !== r || w.cellOwner(x, y) !== side) continue;
        n = 0; for (k = -1; k <= 1; k++) for (o = -1; o <= 1; o++) if (w.cellOwner(x + o, y + k) === side) n++;
        n -= (r - found) * 1.5;
        if (n > bs) { bs = n; best = { cx: x, cy: y }; }
      }
      sp = span(this);
      spot = w.nearestWalkable ? w.nearestWalkable((best.cx + 0.5) * sp, (best.cy + 0.5) * sp, sp * 0.45, 10, 0) : { x: (best.cx + 0.5) * sp, y: (best.cy + 0.5) * sp };
      if (!spot) spot = { x: (best.cx + 0.5) * sp, y: (best.cy + 0.5) * sp };
      var H = C(this);
      var h = { side: side, x: Math.round(spot.x), y: Math.round(spot.y), cx: best.cx, cy: best.cy, hp: H.home.hp, max: H.home.hp, alive: true,
        raidAt: H.raid.first, raids: 0, raiding: 0, warned: false, hitT: 0, fellAt: null, guardT: 2, share: 0, shareT: 0, raidFrom: null,
        who: [], gq: [], gs: [] };
      this.homes = this.homes || [];
      this.homes.push(h);
      if (!this.home) this.home = h;                        /* the first one (the host's, usually): old callers */
      h.start = this._homeShare(h);                         /* what it held at the start: the gate asks for more than that */
      return h;
    };
    /* each player settles in once (the host at the start, a friend when they join) */
    MissionSim.prototype._homeJoin = function (p) {
      var pick, h, g;
      if (!p || p._homeDone || p.hasKeeper === false) return;
      pick = this._homePickOf(p);
      if (!pick) return;
      p._homeDone = true;
      if (pick === "free") { p.free = true; p.side = null; p.homeSide = null; this.emit({ type: "home.set", id: p.id, free: true }); return; }
      h = this._homeBySide(pick) || this._placeHome(pick);
      if (!h) { p._homeDone = false; return; }
      p.side = h.side; p.free = false; p.homeSide = h.side;
      if (h.who.indexOf(p.id) < 0) h.who.push(p.id);
      /* their stationed Hatchery slimes comes along (the host's from the setup; a friend's from their card) */
      g = p.kind === "client" ? cleanGuard(this, p.homeGuard) : (this.homeGuardianSpec || cleanGuard(this, p.homeGuard));
      if (g && !h.gs.some(function (q) { return q.o === p.id; })) h.gq.push({ o: p.id, spec: g });
      if (!p._homeMoved) {
        p._homeMoved = true;
        var s = this._snap ? this._snap(h.x + 60, h.y + 70, 12, 260) : { x: h.x + 60, y: h.y + 70 };
        p.x = s.x; p.y = s.y; p.mx = s.x + 26; p.my = s.y + 6;
      }
      this.emit({ type: "home.set", id: p.id, side: h.side, x: h.x, y: h.y });
    };

    /* ---------- the start, the respawns ---------- */
    var zone0 = MissionSim.prototype._startZone;
    if (zone0) MissionSim.prototype._startZone = function (x, y) {
      var z = zone0.call(this, x, y), hs = this.homes || [], i;
      if (x != null) for (i = 0; i < hs.length; i++) z = Math.max(z, zone0.call(this, x - hs[i].x, y - hs[i].y));   /* the land round each home stays gentle too */
      return z;
    };
    var spawnHome0 = MissionSim.prototype._spawnHome;
    MissionSim.prototype._spawnHome = function (p) {
      var h = this._homeOf(p);
      if (h && h.alive) return { x: h.x, y: h.y, own: true };
      return spawnHome0 ? spawnHome0.call(this, p) : { x: 0, y: 0 };
    };
    var fall0 = MissionSim.prototype._fall;
    MissionSim.prototype._fall = function (p) {
      var h = this._homeOf(p), m = this._mode ? this._mode() : "open", humans = 0, i;
      if (h && h.alive && m === "open") {
        for (i = 0; i < this.players.length; i++) if (this.players[i].hasKeeper !== false) humans++;
        if (!this.coop || humans < 2) { this.emit({ type: "home.respawn", id: p.id }); return this._respawn(p); }   /* alone: home takes you back */
      }
      return fall0 ? fall0.call(this, p) : false;
    };

    /* ---------- land ---------- */
    MissionSim.prototype._landTag = function (p) {
      var w = W(this), H = C(this), side = p && p.side, c, o, key, k, j, R;
      if (!w || !w.cellOf || !side || p.free || !this.homes || !this.homes.length) return "n";
      c = w.cellOf(p.mx != null ? p.mx : p.x, p.my != null ? p.my : p.y); key = c.cx + "," + c.cy + side;
      if (p._landKey === key) return p._landTagV;
      o = w.cellOwner(c.cx, c.cy);
      if (o === side) p._landTagV = "own";
      else {
        R = H.land.deep; p._landTagV = "deep";
        for (j = -R; j <= R && p._landTagV === "deep"; j++) for (k = -R; k <= R; k++) if (w.cellOwner(c.cx + k, c.cy + j) === side) { p._landTagV = "edge"; break; }
      }
      p._landKey = key;
      return p._landTagV;
    };
    MissionSim.prototype._landDmg = function (p) { var H = C(this), t = this._landTag(p); return t === "own" ? H.land.dmg : (t === "deep" ? H.land.deepDmg : 1); };
    MissionSim.prototype._landXp = function (p) {
      var H = C(this);
      if (!H || !p) return 1;
      if (this._homeOn && p.free) return H.free.xp;
      return this._landTag(p) === "own" ? H.land.xp : 1;
    };
    /* the share of the land round home your side holds (cached a few seconds) */
    MissionSim.prototype._homeShare = function (h) {
      h = h || this.home; var w = W(this), H = C(this), R, x, y, n = 0, mine = 0;
      if (!h || !w || !w.cellOwner) return 0;
      if (this.time - h.shareT < 3 && h.shareT) return h.share;
      R = H.radius;
      for (y = -R; y <= R; y++) for (x = -R; x <= R; x++) { if (x * x + y * y > R * R) continue; n++; if (w.cellOwner(h.cx + x, h.cy + y) === h.side) mine++; }
      h.share = n ? mine / n : 0; h.shareT = this.time;
      return h.share;
    };
    /* the share of the land round home a stage needs: more than your side held at the start */
    MissionSim.prototype._homeNeed = function (st, h) {
      h = h || this.home; var H = C(this), m = H && H.gate[st];
      if (!h || m == null || typeof m !== "number") return null;
      return Math.min(H.gate.cap[st] || 1, Math.max(0.05, (h.start || 0) * m));
    };
    /* may it morph to this? (progression.js _pickEvo is wrapped below) */
    MissionSim.prototype._homeGate = function (p, to) {
      var H = C(this), h = this._homeOf(p), sp = this.data.SPECIES && this.data.SPECIES[to], st, need;
      if (!H || !h || !sp) return true;
      st = sp.stageKey || sp.stage; need = this._homeNeed(st, h);
      if (need == null) return true;
      return this._homeShare(h) >= need;
    };

    /* ---------- once a tick ---------- */
    MissionSim.prototype._updateHome = function (dt) {
      var H = C(this), i, hs;
      if (!H || !this._homeOn || this.phase !== "playing") return;
      for (i = 0; i < this.players.length; i++) this._homeJoin(this.players[i]);
      hs = this.homes || [];
      for (i = 0; i < hs.length; i++) if (hs[i].alive) this._updateOneHome(hs[i], dt);
    };
    MissionSim.prototype._updateOneHome = function (h, dt) {
      var H = C(this), i, e, p, d, near = 0, any = false, R2, R;
      /* land-minutes for the score */
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.homeSide === h.side && !p.free) p.landMin = (p.landMin || 0) + this._homeShare(h) * dt / 60; }
      /* raids */
      h.raidAt -= dt;
      if (!h.warned && h.raidAt <= H.raid.warn && h.raidAt > 0) { h.warned = true; h.raidFrom = this._homeFoe(h); this.emit({ type: "home.raid", side: h.side, soon: Math.round(h.raidAt), from: h.raidFrom, x: h.x, y: h.y }); }
      if (h.raidAt <= 0) this._homeRaid(h);
      /* raiders at the walls (only the ones sent at this home); the mending */
      R2 = H.home.reach * H.home.reach; R = H.home.calm * H.home.calm;
      var yr = Math.floor(this.time / ((((this.data.SEASONS_CFG || {}).lengthSec) || 486) * 4)), dmg = H.raid.dmg * (1 + yr * H.raid.perYear);
      for (i = 0; i < this.enemies.length; i++) {
        e = this.enemies[i]; if (e.dead || !e.homeRaid || e.raidOn !== h.side) continue;
        d = dist2(e.x, e.y, h.x, h.y);
        if (d < R2) { near++; h.hp -= dmg * (e.capt ? 2 : 1) * dt; }
        if (d < R) any = true;
      }
      h.raiding = near;
      if (h.hp <= 0) { this._homeFall(h); return; }
      if (!any) h.hp = Math.min(h.max, h.hp + H.home.regen * dt);
      if (near) { h.hitT -= dt; if (h.hitT <= 0) { h.hitT = 4; this.emit({ type: "home.hit", side: h.side, hp: Math.round(h.hp), max: h.max, n: near }); } }
      /* guards */
      h.guardT -= dt;
      if (h.guardT <= 0) { h.guardT = H.guards.every; this._homeGuards(h); }
    };
    /* the enemy pushing hardest on a home's land: the neighbour owning most cells along its border. Never a
     * friend's home side when there's anyone else: the team's biomes don't raid each other. */
    MissionSim.prototype._homeFoe = function (h) {
      h = h || this.home;
      var w = W(this), cnt = {}, x, y, j, o, best = null, bn = 0, NB = [[1, 0], [-1, 0], [0, 1], [0, -1]], BD = this.data.biomes && this.data.biomes.DEFS, R = 10, mates = {}, hs = this.homes || [];
      for (j = 0; j < hs.length; j++) mates[hs[j].side] = 1;
      for (y = h.cy - R; y <= h.cy + R; y++) for (x = h.cx - R; x <= h.cx + R; x++) {
        if (w.cellOwner(x, y) !== h.side) continue;
        for (j = 0; j < 4; j++) { o = w.cellOwner(x + NB[j][0], y + NB[j][1]); if (o && o !== h.side && !mates[o]) cnt[o] = (cnt[o] || 0) + 1; }
      }
      for (o in cnt) if (cnt[o] > bn) { bn = cnt[o]; best = o; }
      if (!best && BD) {
        var all = Object.keys(BD).filter(function (q) { return q !== h.side && !mates[q]; });
        if (!all.length) all = Object.keys(BD).filter(function (q) { return q !== h.side; });
        best = all[(this.rng() * all.length) | 0];
      }
      return best;
    };
    MissionSim.prototype._homeRaid = function (h) {
      h = h || this.home;
      var H = C(this), foe = h.raidFrom || this._homeFoe(h), w = W(this), a, d, x, y, t, n, made = 0, i, e, best = null, bd = 1e18, cx, cy, sp = span(this);
      h.raidFrom = null; h.warned = false;
      h.raidAt = H.raid.every[0] + this.rng() * (H.raid.every[1] - H.raid.every[0]);
      if (!foe || !this._warType) return;
      /* they come from their own land: its nearest cell to home */
      for (cy = h.cy - 12; cy <= h.cy + 12; cy++) for (cx = h.cx - 12; cx <= h.cx + 12; cx++) if (w.cellOwner(cx, cy) === foe) { d = (cx - h.cx) * (cx - h.cx) + (cy - h.cy) * (cy - h.cy); if (d < bd) { bd = d; best = [cx, cy]; } }
      a = best ? Math.atan2((best[1] + 0.5) * sp - h.y, (best[0] + 0.5) * sp - h.x) : this.rng() * Math.PI * 2;
      d = 900 + this.rng() * 200; x = h.x + Math.cos(a) * d; y = h.y + Math.sin(a) * d;
      n = Math.min(H.raid.max, H.raid.base + Math.floor(this.time / 60 / H.raid.perMin));
      t = this._warType(foe, this._wave(this.time), x, y);
      if (!t) return;
      for (i = 0; i < n; i++) {
        var s = this._snap(x + (this.rng() - 0.5) * 140, y + (this.rng() - 0.5) * 140, 12, 220);
        e = this.spawnEnemy(i === 0 ? t : (this._warType(foe, this._wave(this.time), x, y) || t), { x: s.x, y: s.y, keepType: true });
        if (!e) continue;
        e.war = foe; e.wx = h.x; e.wy = h.y; e.homeRaid = 1; e.raidOn = h.side; e.vCd = this.rng() * 0.6;
        if (i === 0 && this.time >= H.raid.captainAt) { e.capt = 1; e.maxHp = e.hp = Math.round(e.maxHp * 2.4); e.dmgMul = (e.dmgMul || 1) * 1.3; e.radius = (e.radius || 10) * 1.2; }
        made++;
      }
      h.raids++;
      this.emit({ type: "home.raid", side: h.side, from: foe, n: made, x: Math.round(x), y: Math.round(y), hx: h.x, hy: h.y, capt: this.time >= H.raid.captainAt });
    };
    MissionSim.prototype._homeGuards = function (h) {
      h = h || this.home;
      var H = C(this), n = 0, i, e, t, s, G = H.guards, q;
      for (i = 0; i < this.enemies.length; i++) { e = this.enemies[i]; if (!e.dead && e.homeGuard && !e.hatchGuard && e.guardOf === h.side) n++; }
      for (; n < G.n; n++) {
        t = this._warType(h.side, this._wave(this.time), h.x, h.y); if (!t) break;
        s = this._snap(h.x + (this.rng() - 0.5) * 160, h.y + (this.rng() - 0.5) * 160, 12, 200);
        e = this.spawnEnemy(t, { x: s.x, y: s.y, keepType: true }); if (!e) break;
        e.war = h.side; e.wx = h.x; e.wy = h.y; e.homeGuard = 1; e.guardOf = h.side;
      }
      /* the stationed Hatchery slimes, once each */
      while (h.gq.length) {
        q = h.gq.shift();
        s = this._snap(h.x - 50 + h.gs.length * 34, h.y + 40, 12, 200);
        e = this.spawnEnemy(q.spec.form, { x: s.x, y: s.y, keepType: true });
        if (!e) continue;
        var st = q.spec.stage - 1;
        e.war = h.side; e.wx = h.x; e.wy = h.y; e.homeGuard = 1; e.hatchGuard = 1; e.guardOf = h.side; e.gName = q.spec.name; e.gOwner = q.o;
        e.maxHp = e.hp = Math.round(e.maxHp * G.hatch.hpMul[st]); e.dmgMul = (e.dmgMul || 1) * G.hatch.dmgMul[st];
        if (q.spec.pers === "brave") e.dmgMul *= 1.08;
        h.gs.push({ o: q.o, id: e._id, form: q.spec.form, kills: 0, down: false });
        this.emit({ type: "home.guardian", up: true, o: q.o, form: q.spec.form, x: e.x, y: e.y });
      }
    };
    /* a home falls: its people lose their restarts and their ranch. In a one-life mode they're out: alone, the run
     * ends; 17z33b (Isaac: "your own home falling should be the only thing that ends it") with friends, only the
     * players of that home are out (down for good, no reviving), and the rest play on. */
    MissionSim.prototype._homeFall = function (h) {
      h = h || this.home;
      var i, e, p, humans = 0, anyUp = false, outN = 0;
      h.alive = false; h.hp = 0; h.fellAt = this.time;
      for (i = 0; i < this.enemies.length; i++) { e = this.enemies[i]; if (e.homeRaid && e.raidOn === h.side) { e.homeRaid = 0; } }
      this.emit({ type: "home.fall", side: h.side, x: h.x, y: h.y });
      if (!(this._oneLife && this._oneLife()) || this.runOver) return;
      for (i = 0; i < this.players.length; i++) if (this.players[i].hasKeeper !== false && !this.players[i].away) humans++;
      if (!this.coop || humans < 2) { this.runOver = true; this.emit({ type: "runOver", reason: "home" }); return; }
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (p.hasKeeper === false || p.free || p.homeSide !== h.side) continue;
        p.homeOut = true; p.downed = true; p.faint = 999; p.budMoving = false; p.budTarget = null; p.downLeft = null; outN++;
        this.emit({ type: "home.out", id: p.id, side: h.side });
      }
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.hasKeeper !== false && !p.downed && !p.away) anyUp = true; }
      if (!anyUp) { this.runOver = true; this.emit({ type: "runOver", reason: "home" }); }
    };
    /* raiders and guards on their jobs */
    var act0 = MissionSim.prototype._warAct;
    MissionSim.prototype._warAct = function (e, closest, dt) {
      var H = C(this), i, o, near = false, h = null;
      if (e.homeRaid || e.homeGuard) h = this._homeBySide(e.homeRaid ? e.raidOn : e.guardOf);
      if (h && e.homeRaid && h.alive && !e.warAngry) {
        /* a guard in the way gets fought; otherwise straight for the home */
        for (i = 0; i < this.enemies.length; i++) { o = this.enemies[i]; if (!o.dead && o.homeGuard && dist2(o.x, o.y, e.x, e.y) < 170 * 170) { near = true; break; } }
        if (!near) return { x: h.x + ((e._id % 5) - 2) * 18, y: h.y + ((e._id % 3) - 1) * 18 };
      }
      if (h && e.homeGuard && dist2(e.x, e.y, h.x, h.y) > H.guards.leash * H.guards.leash) return { x: h.x, y: h.y };
      return act0 ? act0.call(this, e, closest, dt) : null;
    };
    /* a player's stationed one: how it did */
    MissionSim.prototype._homeReport = function (id) {
      var hs = this.homes || [], i, j, g, h;
      for (i = 0; i < hs.length; i++) for (j = 0; j < hs[i].gs.length; j++) {
        g = hs[i].gs[j]; h = hs[i];
        if (id == null || g.o === id) return { form: g.form, kills: g.kills || 0, fell: !!g.down, homeFell: !h.alive, raids: h.raids };
      }
      return null;
    };
    /* raiders beaten near a guardian while it stands count for it; a guardian knocked out says so */
    MissionSim.prototype._homeKillNote = function (e) {
      var hs = this.homes || [], i, j, g, o, k;
      if (!e) return;
      for (i = 0; i < hs.length; i++) for (j = 0; j < hs[i].gs.length; j++) {
        g = hs[i].gs[j];
        if (e._id === g.id) { g.down = true; this.emit({ type: "home.guardian", up: false, o: g.o, form: g.form, x: e.x, y: e.y }); continue; }
        if (!e.homeRaid || e.raidOn !== hs[i].side || g.down) continue;
        for (k = 0; k < this.enemies.length; k++) { o = this.enemies[k]; if (o._id === g.id && !o.dead && dist2(o.x, o.y, e.x, e.y) < 320 * 320) { g.kills++; break; } }
      }
    };
    /* the snapshot: every home, and whose is whose */
    MissionSim.prototype._homeView = function () {
      var hs = this.homes || [], all = [], of = {}, i, h, p, self = this;
      if (!this._homeOn) return null;
      for (i = 0; i < hs.length; i++) {
        h = hs[i];
        all.push({ side: h.side, x: h.x, y: h.y, hp: Math.round(h.hp), max: h.max, alive: h.alive ? 1 : 0, raid: Math.max(0, Math.round(h.raidAt)), raiding: h.raiding,
          share: Math.round(self._homeShare(h) * 1000) / 1000, who: h.who.slice(0, 6),
          gs: h.gs.map(function (g) { return { o: g.o, f: g.form, k: g.kills, d: g.down ? 1 : 0 }; }) });
      }
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p._homeDone) of[p.id] = p.free ? "free" : p.homeSide; }
      var out = []; for (i = 0; i < this.players.length; i++) if (this.players[i].homeOut) out.push(this.players[i].id);
      return { all: all, of: of, out: out };
    };
  }
  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installHome = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
