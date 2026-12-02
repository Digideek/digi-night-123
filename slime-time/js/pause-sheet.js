/* Slime Time: the cheat sheet on the pause screen (17z33, Isaac). Everything about the run in one place:
 *   Partner  health, the keeper's health, status points, the six stats, points waiting to be spent
 *   Moves    what's equipped, each with its icon and level
 *   Run      the mode, your side in the turf war, the curses, the season, the rival
 *   Goals    the mode's goal, today's daily quests, the Slimepedia
 * Like the rest of the game it never says how to morph: no requirements, no next forms, no hints. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function bar(v, max, col) { var p = max > 0 ? Math.max(0, Math.min(100, Math.round(v / max * 100))) : 0; return "<span class='ps-bar'><i style='width:" + p + "%;background:" + col + "'></i></span>"; }
  function modeName(id) { var l = (D.MODES && D.MODES.list) || [], i; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i].name; return id === "open" || !id ? "Open World" : id; }
  function render(box, run) {
    if (!box || !run) return;
    var h = "", RO = D.roStats || D.RO, at = run.attrs || {}, bo = run.attrBonus || {}, ORDER = ["str", "agi", "vit", "int", "dex", "luk"], NM = { str: "STR", agi: "AGI", vit: "VIT", int: "INT", dex: "DEX", luk: "LUK" }, i, k, w, def;
    /* ---- partner ---- */
    h += "<section class='ps-card'><h4>Partner</h4>" +
      "<div class='ps-row'><span>Partner HP</span>" + bar(run.hp || 0, run.maxHp || 1, "#7ce07a") + "<b>" + Math.round(run.hp || 0) + " / " + Math.round(run.maxHp || 0) + "</b></div>" +
      "<div class='ps-row'><span>Keeper HP</span>" + bar(run.keeperHp || 0, run.keeperMaxHp || 1, "#3ae0ff") + "<b>" + Math.round(run.keeperHp || 0) + " / " + Math.round(run.keeperMaxHp || 0) + "</b></div>" +
      "<div class='ps-stats'>";
    for (i = 0; i < ORDER.length; i++) { k = ORDER[i]; h += "<div><small>" + NM[k] + "</small><b>" + ((at[k] || 1) + (bo[k] || 0)) + "</b></div>"; }
    h += "</div><div class='ps-note'>" + (run.statPoints ? "<em>" + run.statPoints + " status point" + (run.statPoints > 1 ? "s" : "") + " to spend [T]</em>" : "No status points waiting") +
      (run.skillPoints ? "  ·  <em>" + run.skillPoints + " skill point" + (run.skillPoints > 1 ? "s" : "") + " [K]</em>" : "") + "</div></section>";
    /* ---- moves ---- */
    h += "<section class='ps-card'><h4>Moves</h4><div class='ps-moves'>";
    w = run.weapons || [];
    if (!w.length) h += "<div class='ps-note'>No moves yet.</div>";
    for (i = 0; i < w.length && i < 9; i++) {
      def = (D.WEAPONS && D.WEAPONS[w[i].id]) || { name: w[i].id };
      h += "<div class='ps-move" + (i >= (run.equipN || w.length) ? " is-off" : "") + "'><canvas width='32' height='32' data-ico='" + esc(w[i].id) + "'></canvas><b>" + esc(def.name) + "</b><em>Lv " + (w[i].skill || w[i].level || 1) + "</em></div>";
    }
    h += "</div></section>";
    /* ---- the run ---- */
    var t = D.turf && D.turf.state ? D.turf.state() : null, side = t && t.side && D.biomes && D.biomes.DEFS[t.side];
    h += "<section class='ps-card'><h4>This run</h4>" +
      "<div class='ps-kv'><span>Mode</span><b>" + esc(modeName(run.mode)) + "</b></div>" +
      "<div class='ps-kv'><span>Your side</span><b>" + (side ? esc(side.name) + (t.share != null ? " (" + Math.round(t.share * 100) + "% of the land)" : "") : "None yet") + "</b></div>" +
      (run.rival ? "<div class='ps-kv'><span>Rival</span><b>" + esc(run.rival.name || "Rival") + "  ·  you " + (run.rival.wins || 0) + ", them " + (run.rival.losses || 0) + "</b></div>" : "") +
      (run.homeView ? "<div class='ps-kv'><span>Home</span><b>" + (run.homeView.free ? "Freelance" : esc((D.biomes && D.biomes.DEFS[run.homeView.side] || {}).name || run.homeView.side) + (run.homeView.alive ? "  \u00b7  " + Math.round(100 * run.homeView.hp / run.homeView.max) + "% health" : "  \u00b7  fallen")) + "</b></div>" : "") +
      "<div class='ps-kv'><span>Curses</span><b>" + (run.curses && run.curses.length && D.curses ? esc(D.curses.names(run.curses).join(", ")) + " <em>+" + Math.round(D.curses.bonus(run.curses) * 100) + "%</em>" : "None") + "</b></div>" +
      "</section>";
    /* ---- goals ---- */
    h += "<section class='ps-card'><h4>Goals</h4>";
    var ms = D.modesUi && D.modesUi.state ? D.modesUi.state(run) : null;
    if (ms && ms.story && !ms.story.done && ms.story.goal) h += "<div class='ps-goal is-main'><b>Story " + (ms.story.n + 1) + "/" + ms.story.of + "</b><span>" + esc(ms.story.goal) + "</span></div>";
    if (ms && ms.siege) h += "<div class='ps-goal is-main'><b>Night Siege</b><span>Keep the nest's eggs safe. Nights held: " + (ms.siege.survived || 0) + "</span></div>";
    if (D.daily && D.daily.today) {
      D.daily.today().quests.forEach(function (q) {
        h += "<div class='ps-goal" + (q.done ? " is-done" : "") + "'><b>" + (q.done ? "✔ " : "") + esc(q.text) + "</b>" + bar(q.n, q.goal, q.done ? "#7ce07a" : "#ffd23a") + "<small>" + q.n + "/" + q.goal + "</small></div>";
      });
    }
    if (D.slimepedia && D.slimepedia.totals) { var tt = D.slimepedia.totals(); h += "<div class='ps-kv'><span>Slimepedia</span><b>" + tt.seen + " of " + tt.n + " seen</b></div>"; }
    h += "</section>";
    box.innerHTML = h;
    Array.prototype.forEach.call(box.querySelectorAll("canvas[data-ico]"), function (cv) {
      var ico = D.sprites && D.sprites.getIcon && D.sprites.getIcon(cv.getAttribute("data-ico"));
      if (ico && D.moveIcons && D.moveIcons.paint) D.moveIcons.paint(cv, ico, 32);
      else if (ico) { var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(ico, 0, 0, 32, 32); }
    });
  }
  D.pauseSheet = { render: render };
})(typeof window !== "undefined" ? window : this);
