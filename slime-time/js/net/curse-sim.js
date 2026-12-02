/* Curses (17z33, Isaac: run modifiers). Optional handicaps the host picks on the setup screen (js/curses.js),
 * each one making the whole world harder for a bigger rank-XP and Goo Coin pay at the end (data.js CURSES).
 * They only ever make things harder. The sim keeps them in this.curses (from run.curses, bootstrapFromRun),
 * and sends them in every snapshot so a friend's game knows (and pays them the same bonus).
 *
 *   swift   wild slimes move faster          tough   they have more health
 *   fierce  they hit harder                   glass   your partner has less max health
 *   hungry  the belly empties faster          nofarm  the ranch is closed for the run
 *   closed  Old Glop's shop never comes
 */
(function (root) {
  "use strict";
  function install(MissionSim) {
    function def(sim, id) { var L = (sim.data && sim.data.CURSES) || [], i; for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
    MissionSim.prototype._cursed = function (id) { return !!(this.curses && this.curses.indexOf(id) >= 0); };
    /* the curse's strength (its `k`), or 1 when it isn't on */
    MissionSim.prototype._curseK = function (id) { if (!this._cursed(id)) return 1; var d = def(this, id); return d && d.k != null ? d.k : 1; };
    MissionSim.prototype.setCurses = function (list) {
      var L = (this.data && this.data.CURSES) || [], ok = {}, i;
      for (i = 0; i < L.length; i++) ok[L[i].id] = 1;
      this.curses = (list || []).filter(function (c) { return ok[c]; }).slice(0, L.length);
      if (!this.curses.length) this.curses = null;
      return this.curses;
    };
    var spawn = MissionSim.prototype.spawnEnemy;
    MissionSim.prototype.spawnEnemy = function (type, flags) {
      var e = spawn.call(this, type, flags);
      if (e && this.curses) {
        if (this._cursed("swift")) e.spdMul = (e.spdMul || 1) * this._curseK("swift");
        if (this._cursed("tough")) { e.hp *= this._curseK("tough"); e.maxHp *= this._curseK("tough"); }
        if (this._cursed("fierce")) e.dmgMul = (e.dmgMul || 1) * this._curseK("fierce");
      }
      return e;
    };
    /* called at the end of _stats, on a freshly built stats object */
    MissionSim.prototype._curseStats = function (s) {
      if (s && this.curses && this._cursed("glass")) s.allyMaxHp = (s.allyMaxHp || 1) * this._curseK("glass");
    };
    var merch = MissionSim.prototype._updateMerchant;
    if (merch) MissionSim.prototype._updateMerchant = function () {
      if (this._cursed("closed")) { this.merchant = null; return; }
      return merch.apply(this, arguments);
    };
  }
  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installCurses = install; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
