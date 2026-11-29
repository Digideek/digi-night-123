/* The biome war, and what it changes (17z33; data.js WAREND). Isaac: "make it more important".
 *
 *   Rule. Every few seconds the land that decides the war (the disc round the start, turf.js) is counted.
 *   The biome holding the most of it, with enough of it and far enough ahead, rules; holding half, it rules
 *   outright. A ruling biome bends the world its way (WAREND.fx): the weather's odds (seasons.js / weather.js
 *   ask _wxBias), how long the nights run (day-clock.js domNight, which every screen sets from the snapshot),
 *   and its own strength in its season (war-sim.js _warStrength asks _domStrength). Half as much while it
 *   only rules.
 *
 *   The Last Stand. When the leader holds WAREND.finale.at of that land, the biggest biome left makes a last
 *   stand: its Warlord (a huge native, a captain's standard on its back) and its army come out at its border
 *   nearest the start, and every tamer is told and gets a marker. Beat the Warlord in time and that biome
 *   caves in (a huge loss over a wide area); run out of time and it surges back for a while. Everyone who
 *   hurt the Warlord shares the Bits whatever their side; the leader's side earns merit for winning it, the
 *   defenders' side for holding it. Once a run for each leader.
 *
 *   Turf decides where rivals come back. In a run with players on different sides, a tamer whose partner
 *   starts over (Open World) hatches on the nearest land of their own side, not in the middle of a rival
 *   side's land (modes-sim.js _respawn asks _spawnHome). The farm gate at the start closes to a tamer whose
 *   rivals hold the start, as long as they have a gate of their own (farm-gates.js).
 */
(function (root) {
  "use strict";
  function install(MissionSim, U) {
    var dist2 = U.dist2;

    MissionSim.prototype._endCfg = function () { return this.data && this.data.WAREND; };
    function seasonOf(sim) { var SN = sim.data.seasons; return SN && SN.info ? SN.info(sim.time).id : "spring"; }

    /* the land that decides the war, by holder */
    MissionSim.prototype._domCensus = function () {
      var w = this.data.world, R = (this.data.TURF && this.data.TURF.radius) || 12, x, y, o, by = {}, tot = 0;
      if (!w || !w.cellOwner) return null;
      for (y = -R; y <= R; y++) for (x = -R; x <= R; x++) { if (x * x + y * y > R * R) continue; o = w.cellOwner(x, y); by[o] = (by[o] || 0) + 1; tot++; }
      return { by: by, total: tot };
    };
    /* how strongly the ruler's fx apply: 0 none, 0.5 rules, 1 rules outright */
    MissionSim.prototype._domK = function () { var d = this.dom; return !d || !d.side ? 0 : (d.tier >= 2 ? 1 : 0.5); };
    function scaled(m, k) { return 1 + (m - 1) * k; }
    MissionSim.prototype._wxBias = function () {
      var E = this._endCfg(), d = this.dom, k = this._domK(), fx, out = {}, id;
      if (!E || !k) return null;
      fx = E.fx[d.side]; if (!fx || !fx.weather) return null;
      for (id in fx.weather) out[id] = scaled(fx.weather[id], k);
      return out;
    };
    MissionSim.prototype._domStrength = function (side) {
      var E = this._endCfg(), d = this.dom, k = this._domK(), fx, m = 1, s;
      if (E && k && d.side === side) { fx = E.fx[side]; s = fx && fx.strength && fx.strength[seasonOf(this)]; if (s) m *= scaled(s, k); }
      if (this._surge && this._surge.side === side && this.time < this._surge.until) m *= this._surge.mul;
      return m;
    };
    /* night lengths for every screen (day-clock.js), from a ruler: { season: added share of the day } */
    MissionSim.domNight = function (data, dom) {
      var E = data && data.WAREND, fx, k, out = null, s;
      if (!E || !dom || !dom.side || !dom.tier) return null;
      fx = E.fx[dom.side]; k = dom.tier >= 2 ? 1 : 0.5;
      if (!fx || !fx.night) return null;
      out = {}; for (s in fx.night) out[s] = fx.night[s] * k;
      return out;
    };

    MissionSim.prototype._updateWarEnd = function (dt) {
      var E = this._endCfg(), c, list = [], k, lead, second, tier = 0, was = this.dom || null, i;
      if (!E || this.noWar || this.phase !== "playing") return;
      this._endT = (this._endT || 0) - dt;
      if (this._fin) this._finaleTick(dt);
      if (this._endT > 0) return;
      this._endT = E.every;
      c = this._domCensus(); if (!c || !c.total) return;
      for (k in c.by) list.push([k, c.by[k] / c.total]);
      list.sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); });
      lead = list[0]; second = list[1] || [null, 0];
      if (lead[1] >= E.full) tier = 2; else if (lead[1] >= E.rule && lead[1] - second[1] >= E.lead) tier = 1;
      this.dom = tier ? { side: lead[0], tier: tier, share: Math.round(lead[1] * 100) / 100 } : null;
      if ((was ? was.side + was.tier : "") !== (this.dom ? this.dom.side + this.dom.tier : "")) {
        this.emit({ type: "war.dom", side: this.dom ? this.dom.side : null, tier: tier, was: was ? was.side : null, share: Math.round(lead[1] * 100) });
      }
      if (this.data.dayClock) this.data.dayClock.domNight = MissionSim.domNight(this.data, this.dom);
      /* the Last Stand */
      this._finDone = this._finDone || {};
      if (!this._fin && lead[1] >= E.finale.at && !this._finDone[lead[0]] && second[0] && second[1] > 0) this._finaleStart(lead[0], second[0]);
    };

    /* ---- the Last Stand ---- */
    MissionSim.prototype._finaleStart = function (leader, foe) {
      var E = this._endCfg().finale, w = this.data.world, span = w.TERR * w.TILE(), R = (this.data.TURF && this.data.TURF.radius) || 14, best = null, bd = 1e18, x, y, d, j, NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      /* its border nearest the start */
      for (y = -R - 4; y <= R + 4; y++) for (x = -R - 4; x <= R + 4; x++) {
        if (w.cellOwner(x, y) !== foe) continue;
        for (j = 0; j < 4; j++) if (w.cellOwner(x + NB[j][0], y + NB[j][1]) === leader) break;
        if (j === 4) continue;
        d = x * x + y * y; if (d < bd) { bd = d; best = { cx: x, cy: y }; }
      }
      if (!best) return;
      var cx = (best.cx + 0.5) * span, cy = (best.cy + 0.5) * span, s = this._snap(cx, cy, 30, 400);
      var type = this._finaleType(foe);
      if (!type) return;
      var boss = this.spawnEnemy(type, { x: s.x, y: s.y, boss: true, keepType: true, quiet: true });
      if (!boss) return;
      /* sized off a lord of this year (data.js LORD): twice one, and more for every tamer in the run */
      var n = this.players.filter(function (p) { return p.hasTamer !== false; }).length || 1, L = this.data.LORD || { hpMul: 2.6, hpPerYear: 0.6 }, yr = this._yearNow();
      boss.maxHp = boss.hp = Math.round(boss.maxHp * L.hpMul * (1 + L.hpPerYear * yr) * E.hpMul * (1 + E.hpPerPlayer * (n - 1)));
      boss.dmgMul = (boss.dmgMul || 1) * E.dmgMul; boss.radius = (boss.radius || 12) * E.size;
      boss.war = foe; boss.warAngry = true; boss.finale = 1; boss.capt = 2; boss.lv = (boss.lv || 1) + 5; boss.finHit = {};
      var i, t, before;
      for (i = 0; i < E.squads; i++) {
        t = this._warType(foe, this._warWave, s.x, s.y); if (!t) continue;
        before = this.enemies.length;
        this._warSquad(foe, t, s.x + (i ? 1 : -1) * 220, s.y + (this.rng() - 0.5) * 160, E.squad);
        if (this.enemies.length > before && this._warMakeCaptain) this._warMakeCaptain(this.enemies[before]);
      }
      this._finDone[leader] = true;
      this._fin = { leader: leader, foe: foe, id: boss._id, x: s.x, y: s.y, until: this.time + E.sec, type: type };
      this.emit({ type: "war.finale", st: "start", side: leader, foe: foe, x: Math.round(s.x), y: Math.round(s.y), sec: E.sec, form: type });
    };
    MissionSim.prototype._yearNow = function () { var S = this.data.SEASONS_CFG || {}; return Math.floor(this.time / (((S.lengthSec || 486) * 4) || 1944)); };
    /* a native of that biome at this year's lord stage (data.js LORD.stages), or the nearest stage below it */
    MissionSim.prototype._finaleType = function (foe) {
      var defs = this._enemies(), BI = this.data.biomes, LS = (this.data.LORD && this.data.LORD.stages) || ["Adult (Champion)", "Perfect (Ultimate)", "Ultimate (Mega)"], order = LS.slice(0, Math.min(LS.length, this._yearNow() + 1)).reverse(), i, k, list;
      for (i = 0; i < order.length; i++) {
        list = [];
        for (k in defs) if (defs[k] && defs[k].stageDisplay === order[i] && !defs[k].fly && BI.homeOf(k) === foe) list.push(k);
        list.sort();
        if (list.length) return list[(this.rng() * list.length) | 0];
      }
      return null;
    };
    MissionSim.prototype._finaleTick = function () {
      var F = this._fin, E = this._endCfg().finale, boss = null, i;
      for (i = 0; i < this.enemies.length; i++) if (this.enemies[i]._id === F.id) { boss = this.enemies[i]; break; }
      if (boss && !boss.dead && boss.hp > 0) { F.x = boss.x; F.y = boss.y; F.hp = boss.hp; F.maxHp = boss.maxHp; }
      if (!boss || boss.dead || boss.hp <= 0) return this._finaleEnd(true, boss);
      if (this.time > F.until) return this._finaleEnd(false, boss);
    };
    MissionSim.prototype._finaleEnd = function (won, boss) {
      var F = this._fin, E = this._endCfg().finale, i, p, got = [], hit = (boss && boss.finHit) || {}, bits, yr = Math.floor(this.time / (((this.data.SEASONS_CFG && this.data.SEASONS_CFG.lengthSec) || 486) * 4)), W = this._warCfg();
      this._fin = null;
      bits = Math.round(E.bits * (1 + 0.5 * yr));
      if (won) {
        /* that biome caves in round here */
        this._warDead = this._warDead || [];
        this._warDead.push({ side: F.foe, x: F.x, y: F.y, t: this.time, w: E.collapse, lord: true });
        for (i = 0; i < E.orbs; i++) this._spawnOrb("xp", F.x + Math.cos(i) * 40, F.y + Math.sin(i) * 30, 40 + yr * 30);
      } else {
        /* it held: it surges back; the Warlord and its army go home */
        this._surge = { side: F.foe, until: this.time + E.surgeSec, mul: E.surge };
        for (i = 0; i < this.enemies.length; i++) if (this.enemies[i]._id === F.id || (this.enemies[i].war === F.foe && this.enemies[i].warAngry)) this.enemies[i].dead = true;
      }
      for (i = 0; i < this.players.length; i++) {
        p = this.players[i];
        if (p.hasTamer === false) continue;
        var helped = hit[p.id] || dist2(p.x, p.y, F.x, F.y) < E.reach * E.reach;
        if (!helped) continue;
        /* the spoils to all who fought; merit to the side that got its way */
        if (won || p.side === F.foe) { p.bits = (p.bits || 0) + bits; got.push(p.id); }
        if (this._warMerit && ((won && p.side === F.leader) || (!won && p.side === F.foe))) this._warMerit(p, E.merit, "finale");
      }
      this.emit({ type: "war.finale", st: won ? "won" : "lost", side: F.leader, foe: F.foe, x: Math.round(F.x), y: Math.round(F.y), bits: bits, got: got });
    };
    /* who has hurt the Warlord (mission-sim.js, every hit) */
    MissionSim.prototype._finaleHit = function (e, owner) { if (e.finHit && owner && owner.id != null) e.finHit[owner.id] = 1; };

    /* ---- turf decides where rivals come back ---- */
    /* the sides other players in this run are on (that aren't p's) */
    MissionSim.prototype._rivalSides = function (p) {
      var out = {}, i, q;
      for (i = 0; i < this.players.length; i++) { q = this.players[i]; if (q !== p && q.side && !q.free && q.side !== p.side && q.hasTamer !== false) out[q.side] = 1; }
      return out;
    };
    /* where p's partner starts over: the start, unless a rival player's side holds it; then the nearest land of
     * p's own side (or failing that, the nearest land no rival holds) */
    MissionSim.prototype._spawnHome = function (p) {
      var w = this.data.world, riv = this._rivalSides(p), span, r, x, y, o, R = 16, fallback = null;
      if (!w || !w.cellOwner || !Object.keys(riv).length || !riv[w.cellOwner(0, 0)]) return { x: 0, y: 0 };
      span = w.TERR * w.TILE();
      for (r = 1; r <= R; r++) for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) {
        if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue;
        o = w.cellOwner(x, y);
        if (!(p.side && o === p.side) && (fallback || riv[o])) continue;
        /* 17z33: never back into a pocket with no way out (water one side, cliffs the other) */
        var spot = w.nearestWalkable ? w.nearestWalkable((x + 0.5) * span, (y + 0.5) * span, span * 0.45, 10, 0) : { x: (x + 0.5) * span, y: (y + 0.5) * span };
        if (w.hasWayOut && !w.hasWayOut(spot.x, spot.y, 20)) continue;
        if (p.side && o === p.side) return { x: spot.x, y: spot.y, own: true };
        fallback = { x: spot.x, y: spot.y };
      }
      return fallback || { x: 0, y: 0 };
    };
    MissionSim.prototype._warEndOut = function () {
      var F = this._fin;
      return { dom: this.dom || null, fin: F ? { side: F.leader, foe: F.foe, x: Math.round(F.x), y: Math.round(F.y), left: Math.max(0, Math.round(F.until - this.time)), hp: F.hp ? Math.round(F.hp / F.maxHp * 100) : 100, form: F.type } : null };
    };
  }

  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installWarEnd = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
