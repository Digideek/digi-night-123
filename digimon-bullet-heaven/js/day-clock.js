/* Digi Night — the day clock, in one place.
 *
 * A day is DAY_SECONDS of battle time. periodOfCycle names the part of the
 * day from how far through it the run is (0..1); periodOfHour does the same
 * from a wall-clock hour. Used by rarity.js (evolution), net/rarity-sim.js
 * (the host's copy of the same rules) and seasons.js (the sky, the night).
 * These used to be written out separately in each of those files.
 */
(function (global) {
  "use strict";
  var D = (global.DBH = global.DBH || {});

  /* 17z33 (Isaac): days and nights are longer and follow the seasons. A day is now a whole season (486 s, was
   * 243 s, two a season), so every season is one dawn, one day, one dusk and one night, and how much of it
   * is night depends on the season: winter's nights are longer than its days, summer's days longer than its
   * nights, spring and autumn about even (NIGHT_SHARE: the part of the day that is full night).
   * Night Siege keeps its own short, fixed day (seasons.js useMode sets `fixed`). */
  var DAY_SECONDS = 486;
  var SEASON_ORDER = ["spring", "summer", "fall", "winter"];
  var NIGHT_SHARE = { spring: 0.40, summer: 0.25, fall: 0.44, winter: 0.60 };
  var DAWN_END = 0.06, DUSK_LEN = 0.10, LIFT_AT = 0.965;
  /* where dusk and night begin in a day of this season (0..1 of the day) */
  function shapeOf(season) {
    var share = NIGHT_SHARE[season] != null ? NIGHT_SHARE[season] : 0.4, nightAt;
    /* 17z33: a ruling biome can lengthen (or shorten) the nights (warend-sim.js; every screen sets it from the snapshot) */
    if (api.domNight && api.domNight[season]) share = Math.max(0.12, Math.min(0.75, share + api.domNight[season]));
    nightAt = 0.9975 - share;
    return { season: season, share: share, dawnEnd: DAWN_END, duskAt: nightAt - DUSK_LEN, nightAt: nightAt, liftAt: LIFT_AT };
  }
  function seasonAt(time) { return SEASON_ORDER[Math.floor(Math.max(0, time || 0) / api.DAY_SECONDS) % 4]; }

  function periodOfHour(hour) {
    hour = ((hour % 24) + 24) % 24;
    if (hour >= 5 && hour < 7) return "dawn";
    if (hour >= 7 && hour < 11) return "morning";
    if (hour >= 11 && hour < 16) return "midday";
    if (hour >= 16 && hour < 19) return "dusk";
    return "night";
  }

  /* with a season: that season's dawn / morning / midday / dusk / night; without one, the old fixed day */
  function periodOfCycle(frac, season) {
    frac = ((frac % 1) + 1) % 1;
    if (season && NIGHT_SHARE[season] != null) {
      var sh = shapeOf(season);
      if (frac < sh.dawnEnd) return "dawn";
      if (frac < sh.dawnEnd + (sh.duskAt - sh.dawnEnd) * 0.55) return "morning";
      if (frac >= 0.9825) return "dawn";                  /* the dark lifts just before the day turns over (seasons.js) */
      if (frac < sh.duskAt) return "midday";
      if (frac < sh.nightAt - 0.015) return "dusk";       /* night from when the sky is half dark, the same moment seasons.js calls it */
      return "night";
    }
    if (frac < 0.12) return "dawn";
    if (frac < 0.38) return "morning";
    if (frac < 0.58) return "midday";
    if (frac < 0.76) return "dusk";
    return "night";
  }

  /* the part of the day at this battle time, by the same clock the sky uses */
  function periodAt(time) {
    var c = (Math.max(0, time || 0) / api.DAY_SECONDS) % 1;
    return api.fixed ? periodOfCycle(c) : periodOfCycle(c, seasonAt(time));
  }

  var api = { DAY_SECONDS: DAY_SECONDS, DUSK_AT: 0.58, NIGHT_AT: 0.76, fixed: false, periodOfHour: periodOfHour, periodOfCycle: periodOfCycle,
    periodAt: periodAt, shapeOf: shapeOf, seasonAt: seasonAt, NIGHT_SHARE: NIGHT_SHARE, SEASON_ORDER: SEASON_ORDER };
  D.dayClock = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
