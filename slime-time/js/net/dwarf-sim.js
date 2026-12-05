/* Night Siege's dwarves (Dec 4, Isaac: "maybe not slime is the enemy in Night Siege... dwarves... neutral element...
 * axes, bows... just running up and trying to kill you... give them a move set... two or three... kind of annoying and
 * constantly get tougher as the waves go on and more of them").
 *
 * Night Siege has no slimes to fight now. Every attacker is a dwarf (data.js ENEMIES dw_axe / dw_xbow / dw_hammer):
 *   Ironbeard (axe)       chops up close; throws his axe from further off; from night 2 spins it round when you crowd him
 *   Bolter (crossbow)     holds off about `keep` away and shoots bolts; from night 3 looses three at once
 *   Guard (war hammer)    slow and tough; smashes up close; slams the ground under you, which holds you in place
 * Their numbers are the night's (data.js SIEGE.dwarves: health, bite, XP, level) times their own share, so each night
 * they are tougher, and there are more of them (siege-sim.js _siegeWave). By day, scouts come at you (_dwarfDay), so
 * there is something to level up on.
 * Moves use the same shots and warnings as the wild slimes' moves (wild-moves-sim.js _foeShots): you see them coming.
 * They have no element: their hits are never strong or weak against your slime.
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;
    function cfg(sim) { return sim.data.SIEGE && sim.data.SIEGE.dwarves; }
    function at(a, n) { return a[Math.max(0, Math.min(a.length - 1, n - 1))]; }
    MissionSim.prototype._isDwarf = function (type) { var d = this._enemies()[type]; return !!(d && d.dwarf); };

    /* which dwarf comes on a night: by the night's mix (axe, crossbow, hammer). role: "boss", "giant" or "volley" */
    MissionSim.prototype._dwarfType = function (night, role) {
      var W = cfg(this), mix, k = ["dw_axe", "dw_xbow", "dw_hammer"], i, sum = 0, r;
      if (!W) return null;
      if (role && W[role]) return W[role];
      mix = at(W.mix, night);
      for (i = 0; i < mix.length; i++) sum += mix[i];
      r = this.rng() * sum;
      for (i = 0; i < mix.length; i++) { r -= mix[i]; if (r < 0) return k[i]; }
      return k[0];
    };
    /* its numbers for the night (called once it has been spawned) */
    MissionSim.prototype._dwarfStats = function (e, night) {
      var W = cfg(this), def = this._enemies()[e.type], past;
      if (!W || !def) return;
      e.dwarf = def.dwarf;
      e.hp = e.maxHp = Math.max(1, Math.round(at(W.hp, night) * (def.hpK || 1)));
      e.dmgMul = at(W.dmg, night) * (def.dmgK || 1) / Math.max(1, def.damage || 1);
      e.xpMul = at(W.xp, night) * (def.xpK || 1) / Math.max(1, def.xp || 1);
      past = Math.max(0, night - W.lv.length);
      e.lv = at(W.lv, night) + past * 4;
      if (def.keep) e.dwKeep = def.keep;
      e.dmT = {}; e.dmG = 0.8 + this.rng() * 1.2;
    };

    /* a dwarf's moves (called from the enemy loop, mission-sim.js _updateEnemies, every tick for every dwarf) */
    MissionSim.prototype._dwarfMove = function (e, dmg, dt) {
      var def = this._enemies()[e.type], mv = def && def.moves, night = e.siege || 1, i, j, m, p, best = null, bd = 1e18, d, ok, k, a, a0, n, sp, s;
      if (!mv || !mv.length || e.dead || (e.st && (e.st.freeze || e.st.stun))) return;
      for (k in e.dmT) if (e.dmT[k] > 0) e.dmT[k] -= dt;
      e.dmG -= dt;
      if (e.dmG > 0) return;
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (p.atFarm || p.downed || p.faint > 0 || !(p.hp > 0) || this._isEgg(p.form)) continue;
        d = dist2(e.x, e.y, p.mx, p.my); if (d < bd) { bd = d; best = p; }
      }
      if (!best) { e.dmG = 0.5; return; }
      d = Math.sqrt(bd); p = best;
      /* not too many at once across the field, so a crowd can't bury you */
      var W = cfg(this) || {};
      this._dwBud = Math.min(W.perSec || 6, (this._dwBud == null ? (W.perSec || 6) : this._dwBud) + (this.time - (this._dwT || this.time)) * (W.perSec || 6));
      this._dwT = this.time;
      for (j = 0; j < mv.length; j++) {
        m = mv[j];
        if ((m.from || 1) > night || (e.dmT[m.id] || 0) > 0) continue;
        ok = d >= m.reach[0] && d <= m.reach[1];
        if (!ok) continue;
        if (this._dwBud < 1) { e.dmG = 0.3; return; }
        this._dwBud -= 1;
        e.dmT[m.id] = (m.cd[0] + this.rng() * (m.cd[1] - m.cd[0])) * (e.mvCdMul || 1);
        e.dmG = 1.1 + this.rng() * 0.6;              /* a beat between any two of its moves */
        this._foeShots = this._foeShots || [];
        var dm = dmg * m.dmg * (this._dmgGap ? this._dmgGap(e, p) : 1);
        if (m.shape === "shot") {
          n = m.n || 1; a0 = Math.atan2(p.my - 10 - (e.y - (e.radius || 12) * 0.6), p.mx - e.x); sp = m.speed;
          for (i = 0; i < n; i++) {
            a = a0 + (n > 1 ? (i - (n - 1) / 2) * (m.spread || 0.2) : 0);
            s = { x: e.x, y: e.y - (e.radius || 12) * 0.6 };
            this._fsN = (this._fsN || 0) + 1;
            this._foeShots.push({ n: this._fsN, kind: "shot", x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: (m.reach[1] + 50) / sp, r: m.r, dmg: dm, w: m.id, type: e.type, hit: e.hit || 0, el: null, eid: e._id });
            this.emit({ type: "fx", k: "fshot", n: this._fsN, x: Math.round(s.x), y: Math.round(s.y), vx: Math.round(Math.cos(a) * sp), vy: Math.round(Math.sin(a) * sp), t: +((m.reach[1] + 50) / sp).toFixed(2), col: m.look === "axe" ? "#c8ccd8" : "#a8742c", r: m.r, w: m.id, look: m.look });
          }
        } else {
          s = m.shape === "ring" ? { x: e.x, y: e.y } : { x: p.mx, y: p.my };
          this._fsN = (this._fsN || 0) + 1;
          this._foeShots.push({ n: this._fsN, kind: m.shape, x: s.x, y: s.y, r: m.r, t: m.warn, dmg: dm, w: m.id, type: e.type, hit: e.hit || 0, el: null, eid: e._id, mark: m.mark || null, markT: m.markT || 0 });
          this.emit({ type: "fx", k: "fwarn", n: this._fsN, x: Math.round(s.x), y: Math.round(s.y), r: m.r, t: m.warn, col: m.shape === "ring" ? "#ffb86a" : "#d8dce4", ring: m.shape === "ring" ? 1 : 0, w: m.id, eid: m.shape === "ring" ? e._id : undefined });
        }
        e.cast = m.shape === "shot" ? 0.35 : (m.warn || 0.6);
        e.castMv = m.id;
        this.emit({ type: "wmove", eid: e._id, w: m.id, x: Math.round(e.x), y: Math.round(e.y) });
        return;
      }
      e.dmG = 0.25;
    };

    /* a crossbowman holds off and shoots: where it wants to stand, given where it's after (ax, ay). null: walk up as usual */
    MissionSim.prototype._dwarfKeep = function (e, ax, ay) {
      var dx = e.x - ax, dy = e.y - ay, L = Math.sqrt(dx * dx + dy * dy) || 1, K = e.dwKeep;
      if (!K || L > K * 1.15) return null;
      return { x: ax + dx / L * K, y: ay + dy / L * K, idle: L > K * 0.85, wander: 1 };
    };

    /* going for the eggs: stand off at `keep` from the nearest one and shoot it, over any fence (its Bolt move's timing) */
    MissionSim.prototype._dwarfAtEgg = function (e, idx, g, dt) {
      var def = this._enemies()[e.type], m = def && def.moves && def.moves[0], spot = this._dwarfKeep(e, g.x, g.y), d, a, sp, s;
      e.egShot = (e.egShot == null ? 0.6 + this.rng() : e.egShot) - dt;
      d = Math.sqrt(dist2(e.x, e.y, g.x, g.y));
      if (m && e.egShot <= 0 && d <= m.reach[1] * 0.9) {
        e.egShot = (m.cd[0] + this.rng() * (m.cd[1] - m.cd[0])) * (e.mvCdMul || 1);
        a = Math.atan2(g.y - 8 - (e.y - (e.radius || 12) * 0.6), g.x - e.x); sp = m.speed;
        s = { x: e.x, y: e.y - (e.radius || 12) * 0.6 };
        this._foeShots = this._foeShots || []; this._fsN = (this._fsN || 0) + 1;
        var W = this.data.SIEGE, N = W && W.nest, dmg = ((def.damage || 4) * (e.dmgMul || 1)) * m.dmg * ((N && N.biteMul) || 1);
        this._foeShots.push({ n: this._fsN, kind: "shot", x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: (d + 40) / sp, r: m.r, dmg: dmg, w: m.id, type: e.type, hit: 0, el: null, eid: e._id, egg: idx });
        this.emit({ type: "fx", k: "fshot", n: this._fsN, x: Math.round(s.x), y: Math.round(s.y), vx: Math.round(Math.cos(a) * sp), vy: Math.round(Math.sin(a) * sp), t: +((d + 40) / sp).toFixed(2), col: "#a8742c", r: m.r, w: m.id, look: m.look });
        e.cast = 0.35; this.emit({ type: "wmove", eid: e._id, w: m.id, x: Math.round(e.x), y: Math.round(e.y) });
      }
      return spot || { x: g.x, y: g.y, wander: 1 };
    };

    /* by day: a few scouts come at you, so there is something to level up on (data.js SIEGE.dwarves.day) */
    MissionSim.prototype._dwarfDay = function (dt, night, c) {
      var W = cfg(this), DY = W && W.day, up, live = 0, i, e, p, a, d, s, type, cap;
      if (!DY || c < DY.from) return;
      this._dwDayT = (this._dwDayT || 0) - dt;
      if (this._dwDayT > 0) return;
      this._dwDayT = DY.every;
      up = this._siegeUp(); if (!up.length) return;
      for (i = 0; i < this.enemies.length; i++) if (this.enemies[i].scout && !this.enemies[i].dead) live++;
      cap = Math.min(DY.max, DY.cap + DY.perNight * (night - 1)) * (1 + 0.4 * (up.length - 1));
      if (live >= cap) return;
      p = up[(this.rng() * up.length) | 0];
      a = this.rng() * Math.PI * 2; d = DY.ring[0] + this.rng() * (DY.ring[1] - DY.ring[0]);
      s = this._snap(p.mx + Math.cos(a) * d, p.my + Math.sin(a) * d, 12, 200);
      type = this._dwarfType(night);
      e = this.spawnEnemy(type, { keepType: true, quiet: true, x: s.x, y: s.y, cx: p.mx, cy: p.my, dwarf: true });
      if (!e) return;
      e.siege = night; e.scout = 1;
      this._dwarfStats(e, night);
    };
  }
  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installDwarves = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
