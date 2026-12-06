/* Wild slimes use their element's moves (Dec 2, Isaac: "make the wild slimes use the move fans").
 *
 * Until now a wild slime could only bite. Now many of them also carry one move from the fan of their own
 * element (moves.js MOVE_FAN / FAN_STARTER), picked by how grown they are:
 *   Seedlings   their element's starter move (Scorch Lob, Mist Plop, ...)
 *   Knight      one of the element's two first-fork moves
 *   Baron       one of its four second-fork moves
 *   Lord, Emperor  one of its twelve last-fork moves
 * While it is coming for a player's slime and that slime is in reach, it uses the move every few seconds.
 * Every move becomes one of three shapes, all of which you can see coming and step out of:
 *   shot   a glob flies at where you were when it fired (projectiles, beams, chains, missiles, boomerangs)
 *   ring   it swells, then everything round it is hit (bursts, novas, auras, orbits, swipes)
 *   drop   a mark appears under you, then it comes down there (strikes, mines)
 * Damage is a share of the slime's own bite (so waves, nights, weather and levels scale it as they do bites),
 * times its element against yours (elements.js: fire hurts an ice slime more, water shrugs it off).
 * Only players' slimes are aimed at. Rules and numbers: data.js WILD_MOVES.
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;
    function cfg(sim) { return sim.data && sim.data.WILD_MOVES; }
    var SHAPE = { projectile: "shot", missile: "shot", beam: "shot", chain: "shot", boomerang: "shot",
                  burst: "ring", nova: "ring", aura: "ring", orbit: "ring", arc: "ring", strike: "drop", mine: "drop" };

    /* the move a wild slime of this kind carries, or null. Picked once, when it first comes for someone. */
    MissionSim.prototype._wildMoveFor = function (e) {
      var D = this.data, W = cfg(this), st, el, fan, list = [], i, j, roll;
      if (!W || !D.fanElementOf || !D.MOVE_FAN || !D.moveStageIdx) return null;
      st = D.moveStageIdx(e.type);
      if (st == null || st < 0) return null;
      roll = this.rng();
      if (roll >= (W.chance[Math.min(st, W.chance.length - 1)] || 0)) return null;
      el = D.fanElementOf(e.type); fan = D.MOVE_FAN[el];
      if (!fan) return null;
      if (st <= 1) { if (D.FAN_STARTER && D.FAN_STARTER[el]) list.push(D.FAN_STARTER[el]); }
      else if (st === 2) for (i = 0; i < fan.length; i++) list.push(fan[i][0]);
      else if (st === 3) { for (i = 0; i < fan.length; i++) for (j = 0; j < fan[i][1].length; j++) list.push(fan[i][1][j][0]); }
      else { for (i = 0; i < fan.length; i++) for (j = 0; j < fan[i][1].length; j++) list = list.concat(fan[i][1][j][1]); }
      list = list.filter(function (id) { return D.WEAPONS && D.WEAPONS[id]; });
      return list.length ? list[Math.floor(this.rng() * list.length) % list.length] : null;
    };

    /* called from the enemy loop while a plain wild slime is coming for a player (mission-sim.js _updateEnemies) */
    MissionSim.prototype._wildMove = function (e, dmg, tKey, dt) {
      var W = cfg(this), D = this.data, p, def, shape, d, n, id, col, el, a, sp, dm, r;
      if (!W || !W.on || e.horde != null || e.rally || e.nemesis || e.siege || e.war || e.homeGuard) return;
      if (e.mvT == null) { e.mv = this._wildMoveFor(e); e.mvT = W.first[0] + this.rng() * (W.first[1] - W.first[0]); }
      if (!e.mv) return;
      e.mvT -= dt;
      if (e.mvT > 0) return;
      id = String(tKey).slice(2); p = this.player(id) || this.player(+id);
      if (!p || p.atFarm || p.downed || p.faint > 0 || !(p.hp > 0) || this._isEgg(p.form)) { e.mvT = 0.5; return; }
      def = D.WEAPONS[e.mv]; shape = SHAPE[(def && def.type) || "projectile"] || "shot";
      d = Math.sqrt(dist2(e.x, e.y, p.mx, p.my));
      r = shape === "ring" ? W.ring.r : W.reach;
      if (d > r + (shape === "ring" ? 6 : 0) || d < (shape === "shot" ? W.minReach : 0)) { e.mvT = 0.25; return; }
      /* no more than WILD_MOVES.perSec moves a second across the whole world, so a crowd cannot bury you */
      this._wmBudget = Math.min(W.perSec, (this._wmBudget == null ? W.perSec : this._wmBudget) + (this.time - (this._wmT || this.time)) * W.perSec);
      this._wmT = this.time;
      if (this._wmBudget < 1) { e.mvT = 0.3 + this.rng() * 0.4; return; }
      this._wmBudget -= 1;
      e.mvT = (W.cd[0] + this.rng() * (W.cd[1] - W.cd[0])) * (e.mvCdMul || 1);   /* Dec 4: a grown one uses it more often */
      el = D.fanElementOf ? D.fanElementOf(e.type) : null;
      col = (def && def.color) || "#e8e0d0";
      dm = dmg * W.dmgMul * (shape === "shot" ? 1 : W.bigMul) * (this._dmgGap ? this._dmgGap(e, p) : 1);
      this._foeShots = this._foeShots || [];
      this._fsN = (this._fsN || 0) + 1;
      if (shape === "shot") {
        n = { x: e.x, y: e.y - (e.radius || 10) * 0.6 }; a = Math.atan2(p.my - 10 - n.y, p.mx - n.x); sp = W.speed;
        this._foeShots.push({ n: this._fsN, kind: "shot", x: n.x, y: n.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: (W.reach + 40) / sp, r: W.shotR, dmg: dm, w: e.mv, type: e.type, hit: e.hit || 0, el: el, eid: e._id });
        this.emit({ type: "fx", k: "fshot", n: this._fsN, x: Math.round(n.x), y: Math.round(n.y), vx: Math.round(Math.cos(a) * sp), vy: Math.round(Math.sin(a) * sp), t: +((W.reach + 40) / sp).toFixed(2), col: col, r: W.shotR, w: e.mv });
      } else {
        n = shape === "ring" ? { x: e.x, y: e.y, r: W.ring.r, t: W.ring.warn } : { x: p.mx, y: p.my, r: W.drop.r, t: W.drop.warn };
        this._foeShots.push({ n: this._fsN, kind: shape, x: n.x, y: n.y, r: n.r, t: n.t, dmg: dm, w: e.mv, type: e.type, hit: e.hit || 0, el: el, eid: e._id });
        this.emit({ type: "fx", k: "fwarn", n: this._fsN, x: Math.round(n.x), y: Math.round(n.y), r: n.r, t: n.t, col: col, ring: shape === "ring" ? 1 : 0, w: e.mv, eid: shape === "ring" ? e._id : undefined });
      }
      e.cast = 0.35;                 /* a beat of wind-up for the screen to show */
      this.emit({ type: "wmove", eid: e._id, w: e.mv, x: Math.round(e.x), y: Math.round(e.y) });
    };

    /* one hit from a wild move on a player's slime: its element against yours, then the usual dodges (hurtBud) */
    MissionSim.prototype._foeShotHit = function (s, p) {
      var E = this.data.ELEMENTS, m = 1, v;
      if (E && E.elementMul) m = E.elementMul(E.elementOf(s.type), E.elementOf(p.form));
      v = E && E.verdict ? E.verdict(m) : null;
      if (v) this.emit({ type: "fx", k: v, x: Math.round(p.mx), y: Math.round(p.my - 18), id: p.id });
      var hpWas = p.hp;
      this.hurtBud(p, s.dmg * m, { type: s.type, hit: s.hit, w: s.w, eid: s.eid });   /* eid: who shot it (Dec 4, foe-grow-sim.js) */
      if (p.hp < hpWas) this._markYou(p, s);                 /* it landed (not dodged): its element may leave a mark */
      if (s.mark && p.hp < hpWas) {                           /* Dec 4: a dwarf's slam holds you (dwarf-sim.js) */
        p.st = p.st || {}; p.st[s.mark] = { t: Math.max(s.markT || 1, p.st[s.mark] ? p.st[s.mark].t : 0), dps: 0 };
        this.emit({ type: "fx", k: "st", s: s.mark, x: Math.round(p.mx), y: Math.round(p.my - 26), id: p.id });
      }
    };

    /* Dec 2 (Isaac: burn, freeze, poison, shock...): a wild move's element on YOUR slime (data.js STATUS.onYou).
     * Shorter than on them, and a freeze leaves you unfreezable for a few seconds, so you are never frozen in place. */
    var YOU = { fire: "burn", magma: "burn", ice: "freeze", water: "wet", earth: "root", poison: "poison", wind: "gust", lightning: "shock", light: "daze", dark: "curse" };
    MissionSim.prototype._markYou = function (p, s) {
      var S = this.data.STATUS, O = S && S.onYou, name = YOU[s.el], fork, pw, ch, t, dx, dy, l, src;
      if (!O || !name) return;
      fork = this._moveFork ? this._moveFork(s.w) : 0; pw = (S.power && S.power[fork]) || 1;
      ch = Math.min(0.85, (s.kind === "shot" ? O.shot : O.big) * pw);
      if (this.rng() >= ch) return;
      p.st = p.st || {};
      if (name === "freeze" && (p.freezeGuard || 0) > this.time) name = "chill";
      if (name === "gust") {
        src = s.eid != null && this._enemyById ? this._enemyById(s.eid) : null;
        dx = p.mx - (src ? src.x : s.x - (s.vx || 0)); dy = p.my - (src ? src.y : s.y - (s.vy || 0)); l = Math.sqrt(dx * dx + dy * dy) || 1;
        var push = this._slide ? this._slide(p.x, p.y, dx / l * O.knock, dy / l * O.knock, 10) : { x: p.x + dx / l * O.knock, y: p.y + dy / l * O.knock };
        p.x = push.x; p.y = push.y; if (this._direct && this._direct(p)) { p.mx = p.x; p.my = p.y; }
        this.emit({ type: "fx", k: "st", s: "gust", x: Math.round(p.mx), y: Math.round(p.my - 26) });
        return;
      }
      t = (O[name] || 2) * Math.sqrt(pw);
      p.st[name] = { t: Math.max(t, p.st[name] ? p.st[name].t : 0), dps: (name === "burn" || name === "poison") ? Math.max(s.dmg * O.dps * pw, p.st[name] ? p.st[name].dps || 0 : 0) : 0 };
      if (name === "freeze") p.freezeGuard = this.time + t + O.freezeGuard;
      if (name === "freeze" || name === "shock") p.stStun = true; else if (S.slow[name]) p.stSlow = (p.stSlow || 1) * S.slow[name];
      this.emit({ type: "fx", k: "st", s: name, x: Math.round(p.mx), y: Math.round(p.my - 26), id: p.id });
    };
    /* Dec 2: fire and magma melt ice bridges under them, and fall in (data.js CROSSING.melt / dunk / held) */
    MissionSim.prototype._meltBridges = function (dt) {
      var C = this.data.CROSSING, w = this.data.world, i, p, e, el, n, at;
      if (!C || !C.melt || !w || !w.thawAt || !w.openWaterAt || !this.data.fanElementOf) return;
      this._meltT = (this._meltT || 0) - dt;
      if (this._meltT > 0) return;
      this._meltT = 0.1;
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (p.atFarm || p.faint > 0 || p.leap || this._isEgg(p.form)) continue;
        el = this.data.fanElementOf(p.burstForm || p.form);
        if (!C.lavaProof[el]) continue;
        if (!w.thawAt(p.mx, p.my, C.melt)) continue;
        this._steam(Math.round(p.mx), Math.round(p.my - 8));
        if (!w.openWaterAt(p.mx, p.my)) continue;
        if (p.hp > 1) p.hp = Math.max(1, p.hp - p.maxHp * C.dunk);
        p.st = p.st || {}; p.st.doused = { t: C.held }; p.st.wet = { t: 4 }; p.stStun = true;
        p.st.burn && delete p.st.burn;
        at = this._snap(p.x, p.y, 10, 320, 3);
        this.emit({ type: "fx", k: "dunk", x: Math.round(p.mx), y: Math.round(p.my), id: p.id });
        p.x = at.x; p.y = at.y; if (this._direct && this._direct(p)) { p.mx = p.x; p.my = p.y; }
      }
      for (i = 0; i < this.enemies.length; i++) {
        e = this.enemies[i];
        if (e.dead || e._lodIdle) continue;
        el = this.data.fanElementOf(e.type);
        if (!C.lavaProof[el] || (this._crossFor && this._crossFor(e) === 2)) continue;     /* a flying one is above it all */
        if (!w.thawAt(e.x, e.y, C.melt)) continue;
        this._steam(Math.round(e.x), Math.round(e.y - 8));
        if (!w.openWaterAt(e.x, e.y)) continue;
        e.hp = Math.max(1, e.hp - e.maxHp * C.dunk);
        this._setStatus(e, "wet", 4, { quiet: true }); this._setStatus(e, "stun", C.held, { quiet: true });
        if (e.st && e.st.burn) delete e.st.burn;
        this.emit({ type: "fx", k: "dunk", x: Math.round(e.x), y: Math.round(e.y) });
        at = this._snap(e.x, e.y, Math.max(4, (e.radius || 10) * 0.6), 320, 3);
        e.x = at.x; e.y = at.y; e.kvx = 0; e.kvy = 0;
      }
    };
    /* the marks on players' slimes tick: burns and poison take a little (never the last point), the rest slow or hold */
    MissionSim.prototype._tickPlayerStatus = function (dt) {
      var S = this.data.STATUS, i, p, k, s, slow, stun, any;
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (!p.st) { p.stSlow = 1; p.stStun = false; continue; }
        slow = 1; stun = false; any = false;
        for (k in p.st) {
          s = p.st[k]; s.t -= dt;
          if (s.t <= 0 || p.faint > 0 || p.atFarm) { delete p.st[k]; continue; }
          any = true;
          if (s.dps && p.hp > 1) p.hp = Math.max(1, p.hp - s.dps * dt);
          if (S.slow[k]) slow *= S.slow[k];
          if (k === "freeze" || k === "shock" || k === "doused") stun = true;
        }
        p.stSlow = slow; p.stStun = stun;
        if (!any) p.st = null;
      }
    };

    MissionSim.prototype._updateFoeShots = function (dt) {
      var L = this._foeShots, i, j, s, p, rr, hitAny, ex;
      if (!L || !L.length) return;
      for (i = L.length - 1; i >= 0; i--) {
        s = L[i];
        if (s.kind === "shot") {
          s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; hitAny = false;
          if (s.el && this._treeShot) this._treeShot(s, s.el);           /* Dec 5: an enemy's element works on the world too (world.js treeHit) */
          for (j = 0; j < this.players.length && !hitAny; j++) {
            p = this.players[j];
            if (p.atFarm || p.faint > 0 || !(p.hp > 0) || this._isEgg(p.form)) continue;
            rr = s.r + this._actorRad(p.form) * 0.8;
            if (dist2(s.x, s.y, p.mx, p.my - 8) < rr * rr) {
              this._foeShotHit(s, p); hitAny = true;
              this.emit({ type: "fx", k: "fhit", n: s.n, x: Math.round(s.x), y: Math.round(s.y), el: s.el });
            }
          }
          /* Dec 4: a crossbow bolt aimed at an egg (dwarf-sim.js _dwarfAtEgg) */
          if (!hitAny && s.egg != null && this.siege && this.siege.nest) {
            var eg = this.siege.nest.eggs[s.egg], eR = (this.data.SIEGE && this.data.SIEGE.nest && this.data.SIEGE.nest.eggR) || 13;
            if (eg && eg.hp > 0 && dist2(s.x, s.y, eg.x, eg.y - 8) < (s.r + eR) * (s.r + eR)) {
              hitAny = true; if (this._siegeEggHurt) this._siegeEggHurt(s.egg, s.dmg, s);
              this.emit({ type: "fx", k: "fhit", n: s.n, x: Math.round(s.x), y: Math.round(s.y), el: null });
            }
          }
          if (hitAny || s.life <= 0) L.splice(i, 1);
        } else {
          s.t -= dt;
          if (s.kind === "ring" && s.eid != null) { ex = this._enemyById ? this._enemyById(s.eid) : null; if (!ex || ex.dead) { L.splice(i, 1); continue; } s.x = ex.x; s.y = ex.y; }   /* it falls with its slime */
          if (s.t > 0) continue;
          for (j = 0; j < this.players.length; j++) {
            p = this.players[j];
            if (p.atFarm || p.faint > 0 || !(p.hp > 0) || this._isEgg(p.form)) continue;
            rr = s.r + this._actorRad(p.form) * 0.5;
            if (dist2(s.x, s.y, p.mx, p.my) < rr * rr) this._foeShotHit(s, p);
          }
          this.emit({ type: "fx", k: "fland", n: s.n, x: Math.round(s.x), y: Math.round(s.y), r: s.r, el: s.el });
          if (s.el && this._treeArea) this._treeArea(s.x, s.y, s.r || 30, s.el);   /* Dec 5 */
          L.splice(i, 1);
        }
      }
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installWildMoves = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
