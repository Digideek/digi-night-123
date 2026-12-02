/* Slime Time: a fresh start.
 * Progress from before the game became Slime Time does not carry over. The first time this version opens in a browser
 * it clears what the old version stored there (the login, the music switch and the two display switches stay), and
 * leaves a mark so it never does it again. The servers do the same for account saves and the leaderboards. */
(function (root) {
  "use strict";
  var MARK = "dbh_era", ERA = "2";
  var KEEP = { dn_account: 1, dn_music_on: 1, dbh_reduced_fx: 1, dbh_gpu_help_off: 1, dbh_gpu_help_seen: 1 };
  var s, i, k, gone = [];
  (root.DBH = root.DBH || {}).era = { MARK: MARK, ERA: ERA, ok: function (save) { return !!(save && save[MARK] === ERA); } };
  try { s = root.localStorage; } catch (e) { s = null; }
  if (!s) return;
  try {
    if (s.getItem(MARK) === ERA) return;
    for (i = 0; i < s.length; i++) { k = s.key(i); if (/^(dbh|dn)_/.test(k) && !KEEP[k]) gone.push(k); }
    for (i = 0; i < gone.length; i++) s.removeItem(gone[i]);
    s.setItem(MARK, ERA);
  } catch (e) {}
})(typeof window !== "undefined" ? window : this);
